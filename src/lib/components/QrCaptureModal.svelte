<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import QRCode from 'qrcode';
	import { Check, Loader2, Smartphone, X } from '@lucide/svelte';
	import { authStore } from '$lib/stores/auth.svelte';
	import { getSupabaseClient } from '$lib/supabase/client';
	import type { RealtimeChannel } from '@supabase/supabase-js';

	interface Props {
		lessonId: string;
		onReceive: (dataUrl: string) => void;
		onClose: () => void;
	}

	let { lessonId, onReceive, onClose }: Props = $props();

	let qrDataUrl = $state<string | null>(null);
	let captureUrl = $state<string>('');
	let status = $state<'creating' | 'waiting' | 'received' | 'error'>('creating');
	let errorMessage = $state<string | null>(null);

	let channel: RealtimeChannel | null = null;
	let pollTimer: ReturnType<typeof setInterval> | null = null;
	let handled = false;

	function cleanup() {
		if (pollTimer) {
			clearInterval(pollTimer);
			pollTimer = null;
		}
		const supabase = getSupabaseClient();
		if (channel && supabase) {
			void supabase.removeChannel(channel);
			channel = null;
		}
	}

	function deliverPhoto(dataUrl: string) {
		if (handled) return;
		handled = true;
		status = 'received';
		cleanup();
		setTimeout(() => {
			onReceive(dataUrl);
			onClose();
		}, 350);
	}

	function generateToken(): string {
		const bytes = new Uint8Array(18);
		crypto.getRandomValues(bytes);
		return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
	}

	onMount(async () => {
		const supabase = getSupabaseClient();
		const userId = authStore.user?.id;
		if (!supabase || !userId || !authStore.isAuthorized) {
			status = 'error';
			errorMessage = 'Sign in with an authorized account to use phone QR handoff.';
			return;
		}

		try {
			const token = generateToken();
			const expiresAt = new Date(Date.now() + 10 * 60_000).toISOString();

			const { error } = await supabase.from('graffo_capture_sessions').insert({
				token,
				user_id: userId,
				lesson_id: lessonId,
				status: 'pending',
				expires_at: expiresAt
			});

			if (error) throw new Error(error.message);

			captureUrl = `${window.location.origin}/capture/${token}`;
			qrDataUrl = await QRCode.toDataURL(captureUrl, {
				width: 240,
				margin: 1,
				color: { dark: '#23211E', light: '#FFFDF9' }
			});
			status = 'waiting';

			channel = supabase
				.channel(`capture:${token}`)
				.on(
					'postgres_changes',
					{
						event: 'UPDATE',
						schema: 'public',
						table: 'graffo_capture_sessions',
						filter: `token=eq.${token}`
					},
					(payload) => {
						const row = payload.new as { status?: string; image_data_url?: string };
						if (row.status === 'uploaded' && row.image_data_url) {
							deliverPhoto(row.image_data_url);
						}
					}
				)
				.subscribe();

			// Gentle fallback poll in case Realtime websocket drops
			pollTimer = setInterval(async () => {
				if (handled) return;
				const { data } = await supabase
					.from('graffo_capture_sessions')
					.select('status, image_data_url')
					.eq('token', token)
					.maybeSingle();
				if (data?.status === 'uploaded' && data.image_data_url) {
					deliverPhoto(data.image_data_url as string);
				}
			}, 4000);
		} catch (err) {
			status = 'error';
			errorMessage = err instanceof Error ? err.message : 'Could not start phone session.';
		}
	});

	onDestroy(cleanup);
</script>

<div
	class="fixed inset-0 z-50 flex items-center justify-center bg-[#23211E]/70 p-4"
	role="dialog"
	aria-modal="true"
	aria-label="Capture photo from phone"
	tabindex="-1"
	onclick={(e) => {
		if (e.target === e.currentTarget) onClose();
	}}
	onkeydown={(e) => {
		if (e.key === 'Escape') onClose();
	}}
>
	<div class="w-full max-w-sm rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-6">
		<div class="flex items-start justify-between gap-3">
			<div class="flex items-center gap-2">
				<Smartphone class="h-5 w-5 text-[#2B59C3]" />
				<h3 class="text-lg font-bold text-[#23211E]">Capture with your phone</h3>
			</div>
			<button
				type="button"
				onclick={onClose}
				class="rounded-lg p-1 text-[#4E4942] hover:bg-[#F2ECE2]"
				aria-label="Close"
			>
				<X class="h-4 w-4" />
			</button>
		</div>

		{#if status === 'creating'}
			<div class="flex flex-col items-center justify-center py-10 text-sm text-[#4E4942]">
				<Loader2 class="h-6 w-6 animate-spin text-[#2B59C3]" />
				<p class="mt-2">Preparing QR code…</p>
			</div>
		{:else if status === 'error'}
			<p class="mt-4 text-sm text-[#C94A38]">{errorMessage}</p>
		{:else if status === 'received'}
			<div class="flex flex-col items-center justify-center py-10 text-sm font-semibold text-[#276E4B]">
				<Check class="h-7 w-7" />
				<p class="mt-2">Photo received!</p>
			</div>
		{:else}
			<p class="mt-2 text-xs leading-relaxed text-[#4E4942]">
				Scan this code with your phone camera. No login needed on the phone. Expires in 10 minutes.
			</p>

			{#if qrDataUrl}
				<div class="mt-4 flex justify-center rounded-xl border border-[#E3DBCD] bg-[#FFFDF9] p-4">
					<img src={qrDataUrl} alt="Phone capture QR code" class="h-52 w-52" />
				</div>
			{/if}

			<div class="mt-4 flex items-center justify-center gap-2 text-xs text-[#736C61]">
				<Loader2 class="h-3.5 w-3.5 animate-spin text-[#2B59C3]" />
				<span>Waiting for photo…</span>
			</div>
		{/if}
	</div>
</div>
