<script lang="ts">
	import { ArrowUpRight, Check, ChevronLeft, ChevronRight, X } from '@lucide/svelte';
	import type { ArtistPreset } from '$lib/types';

	interface Props {
		artist: ArtistPreset;
		selected: boolean;
		onSelect: (name: string) => void;
		onClose: () => void;
	}

	let { artist, selected, onSelect, onClose }: Props = $props();

	let zoomedIndex = $state<number | null>(null);
	let failedUrls = $state<Record<string, boolean>>({});

	let visibleWorks = $derived(
		(artist.artworks ?? []).filter((w) => !failedUrls[w.url])
	);

	let activeWork = $derived(
		zoomedIndex !== null && visibleWorks[zoomedIndex] ? visibleWorks[zoomedIndex] : null
	);

	function prevWork() {
		if (zoomedIndex === null || visibleWorks.length === 0) return;
		zoomedIndex = (zoomedIndex - 1 + visibleWorks.length) % visibleWorks.length;
	}

	function nextWork() {
		if (zoomedIndex === null || visibleWorks.length === 0) return;
		zoomedIndex = (zoomedIndex + 1) % visibleWorks.length;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			if (zoomedIndex !== null) {
				zoomedIndex = null;
			} else {
				onClose();
			}
		} else if (zoomedIndex !== null && e.key === 'ArrowLeft') {
			e.preventDefault();
			prevWork();
		} else if (zoomedIndex !== null && e.key === 'ArrowRight') {
			e.preventDefault();
			nextWork();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div
	class="fixed inset-0 z-50 flex items-center justify-center bg-[#23211E]/75 p-4"
	role="dialog"
	aria-modal="true"
	aria-label="{artist.name} selected works"
	tabindex="-1"
	onclick={(e) => {
		if (e.target === e.currentTarget) onClose();
	}}
	onkeydown={(e) => {
		if (e.key === 'Escape') onClose();
	}}
>
	<div class="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-6">
		<div class="flex items-start justify-between gap-4">
			<div>
				<div class="flex flex-wrap items-baseline gap-2.5">
					<h2 class="select-text text-2xl font-bold text-[#23211E]">{artist.name}</h2>
					<span class="text-xs font-medium text-[#736C61]">
						{visibleWorks.length} selected works
					</span>
				</div>
				<p class="mt-1 text-sm text-[#4E4942]">{artist.processCue}</p>
			</div>
			<button
				type="button"
				onclick={onClose}
				class="rounded-lg p-1.5 text-[#4E4942] hover:bg-[#F2ECE2]"
				aria-label="Close"
			>
				<X class="h-5 w-5" />
			</button>
		</div>

		{#if activeWork && zoomedIndex !== null}
			<div class="mt-5">
				<div class="relative overflow-hidden rounded-xl bg-[#23211E]">
					<img
						src={activeWork.url}
						alt={activeWork.caption}
						referrerpolicy="no-referrer"
						class="max-h-[60vh] w-full object-contain"
					/>
					{#if visibleWorks.length > 1}
						<button
							type="button"
							onclick={prevWork}
							aria-label="Previous artwork"
							class="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#23211E]/75 p-2 text-[#FFFDF9] hover:bg-[#23211E]"
						>
							<ChevronLeft class="h-5 w-5" />
						</button>
						<button
							type="button"
							onclick={nextWork}
							aria-label="Next artwork"
							class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#23211E]/75 p-2 text-[#FFFDF9] hover:bg-[#23211E]"
						>
							<ChevronRight class="h-5 w-5" />
						</button>
					{/if}
				</div>

				<div class="mt-3 flex flex-wrap items-center justify-between gap-3">
					<p class="text-sm text-[#23211E]">
						<span class="font-semibold text-[#736C61]">
							{zoomedIndex + 1} / {visibleWorks.length}
						</span>
						<span class="ml-2">{activeWork.caption}</span>
					</p>
					<button
						type="button"
						onclick={() => (zoomedIndex = null)}
						class="btn-secondary py-1.5 text-xs"
					>
						Back to gallery
					</button>
				</div>

				{#if visibleWorks.length > 1}
					<div class="mt-3 flex gap-2 overflow-x-auto pb-1">
						{#each visibleWorks as thumb, i}
							<button
								type="button"
								onclick={() => (zoomedIndex = i)}
								aria-label="View artwork {i + 1}"
								class="h-14 w-18 shrink-0 overflow-hidden rounded-lg border-2 p-0 transition-opacity {i === zoomedIndex
									? 'border-[#23211E] opacity-100'
									: 'border-transparent opacity-60 hover:opacity-100'}"
							>
								<img
									src={thumb.url}
									alt={thumb.caption}
									referrerpolicy="no-referrer"
									class="h-full w-full object-cover"
								/>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{:else}
			<div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each visibleWorks as work, i}
					<figure class="m-0 overflow-hidden rounded-xl border border-[#E3DBCD] bg-[#FAF6F0]">
						<button
							type="button"
							onclick={() => (zoomedIndex = i)}
							class="block w-full cursor-zoom-in border-0 bg-[#23211E] p-0"
							aria-label="Zoom {work.caption}"
						>
							<img
								src={work.url}
								alt={work.caption}
								referrerpolicy="no-referrer"
								loading="lazy"
								onerror={() => (failedUrls = { ...failedUrls, [work.url]: true })}
								class="aspect-[4/3] w-full object-cover transition-transform duration-200 hover:scale-103"
							/>
						</button>
						<figcaption class="px-3 py-2 text-xs leading-snug text-[#4E4942]">
							{work.caption}
						</figcaption>
					</figure>
				{/each}
			</div>

			{#if artist.studyNotes && artist.studyNotes.length > 0}
				<div class="mt-5 border-t border-[#E3DBCD] pt-4">
					<h3 class="font-sans text-xs font-semibold text-[#736C61]">What to study in Stage 5</h3>
					<ul class="mt-2 space-y-1.5 text-sm text-[#23211E]">
						{#each artist.studyNotes as note}
							<li class="flex items-start gap-2">
								<Check class="mt-0.5 h-4 w-4 shrink-0 text-[#276E4B]" />
								<span>{note}</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		{/if}

		<div class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3DBCD] pt-4">
			<a
				href="https://www.google.com/search?tbm=isch&q={encodeURIComponent(`${artist.name} comic art ink drawing`)}"
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex items-center gap-1 text-xs font-semibold text-[#4E4942] no-underline hover:text-[#2B59C3]"
			>
				More works on Google Images
				<ArrowUpRight class="h-3.5 w-3.5" />
			</a>

			<div class="flex items-center gap-2">
				<button type="button" onclick={onClose} class="btn-secondary text-sm">Close</button>
				<button
					type="button"
					onclick={() => {
						onSelect(artist.name);
						onClose();
					}}
					class="btn-primary text-sm"
				>
					{selected ? `Selected: ${artist.name}` : `Study ${artist.name}`}
				</button>
			</div>
		</div>
	</div>
</div>
