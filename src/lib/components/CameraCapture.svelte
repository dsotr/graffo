<script lang="ts">
	import { onDestroy } from 'svelte';
	import { Camera, Eye, EyeOff, Smartphone, Upload, VideoOff } from '@lucide/svelte';
	import QrCaptureModal from '$lib/components/QrCaptureModal.svelte';
	import VisualDiagram from '$lib/components/VisualDiagram.svelte';
	import { authStore } from '$lib/stores/auth.svelte';
	import { compressImageFile } from '$lib/stores/sketchbook.svelte';
	import type { DiagramId } from '$lib/types';

	interface Props {
		diagram: DiagramId;
		onCapture: (dataUrl: string) => void;
		hasPhoto?: boolean;
		lessonId?: string;
	}

	let { diagram, onCapture, hasPhoto = false, lessonId }: Props = $props();

	let cameraActive = $state(false);
	let showQrModal = $state(false);
	let cameraError = $state<string | null>(null);
	let showGhostGuide = $state(true);
	let compressing = $state(false);

	let videoEl = $state<HTMLVideoElement | null>(null);
	let stream: MediaStream | null = null;

	function stopCamera() {
		if (stream) {
			for (const track of stream.getTracks()) track.stop();
			stream = null;
		}
		cameraActive = false;
	}

	onDestroy(() => stopCamera());

	async function startCamera() {
		cameraError = null;
		if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
			cameraError = 'Camera is unavailable in this browser. Upload a photo instead.';
			return;
		}
		try {
			stream = await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: { ideal: 'environment' },
					width: { ideal: 1280 },
					height: { ideal: 960 }
				},
				audio: false
			});
			cameraActive = true;
			queueMicrotask(() => {
				if (videoEl && stream) {
					videoEl.srcObject = stream;
					videoEl.play().catch(() => {});
				}
			});
		} catch {
			cameraError = 'Camera access was blocked. Upload a photo instead.';
			stopCamera();
		}
	}

	function snapFromCamera() {
		if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return;
		const maxDim = 1200;
		const scale = Math.min(1, maxDim / Math.max(videoEl.videoWidth, videoEl.videoHeight));
		const w = Math.max(1, Math.round(videoEl.videoWidth * scale));
		const h = Math.max(1, Math.round(videoEl.videoHeight * scale));

		const canvas = document.createElement('canvas');
		canvas.width = w;
		canvas.height = h;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.drawImage(videoEl, 0, 0, w, h);

		const webp = canvas.toDataURL('image/webp', 0.84);
		const dataUrl = webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.86);
		stopCamera();
		onCapture(dataUrl);
	}

	async function handleFileUpload(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		compressing = true;
		try {
			const dataUrl = await compressImageFile(file);
			stopCamera();
			onCapture(dataUrl);
		} finally {
			compressing = false;
			input.value = '';
		}
	}
</script>

<div class="space-y-3">
	<div class="flex flex-wrap items-center gap-2">
		{#if !cameraActive}
			<button type="button" onclick={startCamera} class="btn-secondary py-2 text-sm">
				<Camera class="h-4 w-4" />
				{hasPhoto ? 'Retake photo' : 'Take photo'}
			</button>
		{:else}
			<button type="button" onclick={stopCamera} class="btn-secondary py-2 text-sm">
				<VideoOff class="h-4 w-4" />
				Close camera
			</button>
		{/if}

		<label class="btn-secondary cursor-pointer py-2 text-sm">
			<Upload class="h-4 w-4" />
			<span>{compressing ? 'Processing…' : 'Upload photo'}</span>
			<input
				type="file"
				accept="image/*"
				capture="environment"
				onchange={handleFileUpload}
				class="sr-only"
			/>
		</label>

		{#if authStore.isAuthorized && lessonId}
			<button
				type="button"
				onclick={() => {
					stopCamera();
					showQrModal = true;
				}}
				class="btn-secondary py-2 text-sm"
			>
				<Smartphone class="h-4 w-4" />
				Use phone (QR)
			</button>
		{/if}
	</div>

	{#if cameraError}
		<p class="text-xs font-medium text-[#C94A38]">{cameraError}</p>
	{/if}

	{#if cameraActive}
		<div class="relative overflow-hidden rounded-xl bg-[#161513]">
			<video
				bind:this={videoEl}
				playsinline
				muted
				class="aspect-[4/3] w-full object-cover"
			></video>

			<div class="pointer-events-none absolute inset-4 rounded-lg border border-dashed border-[#FFFDF9]/70"></div>

			{#if showGhostGuide}
				<div class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-25">
					<VisualDiagram id={diagram} class="border-0 bg-transparent" />
				</div>
			{/if}

			<div class="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
				<button
					type="button"
					onclick={() => (showGhostGuide = !showGhostGuide)}
					class="inline-flex items-center gap-1.5 rounded-lg bg-[#23211E]/80 px-3 py-2 text-xs font-semibold text-[#FFFDF9]"
				>
					{#if showGhostGuide}
						<EyeOff class="h-3.5 w-3.5" />
						Hide guide
					{:else}
						<Eye class="h-3.5 w-3.5" />
						Show guide
					{/if}
				</button>

				<button
					type="button"
					onclick={snapFromCamera}
					class="inline-flex items-center gap-1.5 rounded-lg bg-[#FFFDF9] px-4 py-2 text-xs font-bold text-[#23211E]"
				>
					<Camera class="h-4 w-4" />
					Capture
				</button>
			</div>
		</div>
	{/if}

	{#if showQrModal && lessonId}
		<QrCaptureModal
			{lessonId}
			onReceive={(dataUrl) => onCapture(dataUrl)}
			onClose={() => (showQrModal = false)}
		/>
	{/if}
</div>
