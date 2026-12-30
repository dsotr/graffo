<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { Camera, Check, Loader2, Upload } from '@lucide/svelte';
	import GraffoMascot from '$lib/components/GraffoMascot.svelte';
	import { compressImageFile } from '$lib/stores/sketchbook.svelte';
	import { getSupabaseClient } from '$lib/supabase/client';

	let token = $derived(page.params.token ?? '');

	let captureState = $state<'checking' | 'ready' | 'uploading' | 'sent' | 'invalid'>('checking');
	let errorMsg = $state<string | null>(null);
	let previewUrl = $state<string | null>(null);

	onMount(async () => {
		const supabase = getSupabaseClient();
		if (!supabase || !token) {
			captureState = 'invalid';
			errorMsg = 'This capture link is not available.';
			return;
		}

		const { data, error } = await supabase.rpc('graffo_check_capture_session', { p_token: token });
		if (error || !Array.isArray(data) || data.length === 0) {
			captureState = 'invalid';
			errorMsg = 'This capture link has expired. Generate a new QR code on your desktop.';
			return;
		}

		const session = data[0] as { status: string };
		if (session.status !== 'pending') {
			captureState = 'sent';
			return;
		}

		captureState = 'ready';
	});

	async function handleFileSelected(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		const supabase = getSupabaseClient();
		if (!supabase) return;

		captureState = 'uploading';
		errorMsg = null;

		try {
			const dataUrl = await compressImageFile(file, 1200);
			previewUrl = dataUrl;

			const { data, error } = await supabase.rpc('graffo_submit_capture_session', {
				p_token: token,
				p_image_data_url: dataUrl
			});

			if (error || !data) {
				throw new Error('Could not send photo. The link may have expired.');
			}

			captureState = 'sent';
		} catch (err) {
			captureState = 'ready';
			errorMsg = err instanceof Error ? err.message : 'Upload failed. Try again.';
		} finally {
			input.value = '';
		}
	}
</script>

<svelte:head>
	<title>Send Photo · Graffo</title>
</svelte:head>

<div class="mx-auto flex min-h-[75vh] max-w-md flex-col items-center justify-center px-4 text-center">
	<GraffoMascot size={52} mood={captureState === 'sent' ? 'celebrating' : 'happy'} />

	{#if captureState === 'checking'}
		<div class="mt-4 flex items-center gap-2 text-sm text-[#4E4942]">
			<Loader2 class="h-4 w-4 animate-spin text-[#2B59C3]" />
			<span>Connecting to your desktop…</span>
		</div>
	{:else if captureState === 'invalid'}
		<h1 class="mt-4 text-xl font-bold text-[#23211E]">Link expired</h1>
		<p class="mt-2 text-sm text-[#4E4942]">{errorMsg}</p>
	{:else if captureState === 'sent'}
		<div class="mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF5EE] text-[#276E4B]">
			<Check class="h-5 w-5" />
		</div>
		<h1 class="mt-3 text-xl font-bold text-[#23211E]">Sent to your desktop</h1>
		<p class="mt-1 text-sm text-[#4E4942]">
			Your sketch is ready on your computer. You can close this tab.
		</p>
		{#if previewUrl}
			<img
				src={previewUrl}
				alt="Uploaded sketch preview"
				class="mt-5 max-h-60 rounded-xl border border-[#E3DBCD] object-contain"
			/>
		{/if}
	{:else}
		<h1 class="mt-4 text-xl font-bold text-[#23211E]">Photograph your sketchbook</h1>
		<p class="mt-2 text-sm text-[#4E4942]">
			Hold your phone flat above the page in even light. It will appear automatically on your
			desktop.
		</p>

		{#if errorMsg}
			<p class="mt-3 text-xs font-medium text-[#C94A38]">{errorMsg}</p>
		{/if}

		<div class="mt-6 flex w-full flex-col gap-3">
			<label class="btn-primary w-full cursor-pointer py-3.5 text-sm">
				{#if captureState === 'uploading'}
					<Loader2 class="h-4 w-4 animate-spin" />
					<span>Sending photo…</span>
				{:else}
					<Camera class="h-4 w-4" />
					<span>Take photo</span>
				{/if}
				<input
					type="file"
					accept="image/*"
					capture="environment"
					disabled={captureState === 'uploading'}
					onchange={handleFileSelected}
					class="sr-only"
				/>
			</label>

			<label class="btn-secondary w-full cursor-pointer py-3 text-sm">
				<Upload class="h-4 w-4" />
				<span>Choose from library</span>
				<input
					type="file"
					accept="image/*"
					disabled={captureState === 'uploading'}
					onchange={handleFileSelected}
					class="sr-only"
				/>
			</label>
		</div>
	{/if}
</div>
