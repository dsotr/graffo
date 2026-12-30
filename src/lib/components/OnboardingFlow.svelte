<script lang="ts">
	import ArtistGalleryModal from '$lib/components/ArtistGalleryModal.svelte';
	import { ARTIST_PRESETS, FOCUS_PRESETS, MEDIUM_OPTIONS } from '$lib/data/curriculum';
	import { progressStore } from '$lib/stores/progress.svelte';
	import type { ArtistPreset, DrawingMedium, SkillLevel } from '$lib/types';

	interface Props {
		mode?: 'onboarding' | 'new-cycle' | 'edit';
		onDone?: () => void;
	}

	let { mode = 'onboarding', onDone }: Props = $props();

	let medium = $state<DrawingMedium>('graphite');
	let focusTopic = $state(FOCUS_PRESETS[0].topic);
	let artistInspiration = $state(ARTIST_PRESETS[0].name);
	let previewArtist = $state<ArtistPreset | null>(null);
	let fastTrack = $state(false);
	let skillLevel = $state<SkillLevel>(progressStore.state.skillLevel);

	$effect(() => {
		if (mode === 'edit') {
			medium = progressStore.state.activeCycle.medium;
			focusTopic = progressStore.state.activeCycle.focusTopic;
			artistInspiration = progressStore.state.activeCycle.artistInspiration;
			fastTrack = progressStore.state.activeCycle.fastTrack;
		} else if (mode === 'new-cycle') {
			medium = progressStore.state.activeCycle.medium;
			fastTrack = true;
		}
	});

	let nextCycleNumber = $derived(
		mode === 'new-cycle'
			? progressStore.state.activeCycle.cycleNumber + 1
			: progressStore.state.activeCycle.cycleNumber
	);

	function submitCycle(event: Event) {
		event.preventDefault();
		const config = {
			medium,
			focusTopic: focusTopic.trim() || FOCUS_PRESETS[0].topic,
			artistInspiration: artistInspiration.trim() || ARTIST_PRESETS[0].name,
			fastTrack
		};

		if (mode === 'onboarding') {
			progressStore.startInitialCycle(config, skillLevel);
		} else if (mode === 'new-cycle') {
			progressStore.startNextCycle(config);
		} else {
			progressStore.updateActiveCycle(config);
		}
		onDone?.();
	}
</script>

<section class="mx-auto max-w-4xl">
	<form
		onsubmit={submitCycle}
		class="rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-6 sm:p-8"
	>
		<h1 class="text-2xl font-bold text-[#23211E] sm:text-3xl">
			{#if mode === 'new-cycle'}
				Start Cycle {nextCycleNumber}
			{:else if mode === 'edit'}
				Edit Cycle {nextCycleNumber}
			{:else}
				Set up Cycle 1
			{/if}
		</h1>

		<!-- 1. Medium -->
		<fieldset class="mt-6 border-0 p-0">
			<legend class="text-sm font-semibold text-[#23211E]">Drawing medium</legend>
			<div class="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
				{#each MEDIUM_OPTIONS as opt}
					<button
						type="button"
						onclick={() => (medium = opt.id)}
						title={opt.tip}
						class="rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors {medium ===
						opt.id
							? 'border-[#2B59C3] bg-[#EEF3FC] text-[#1F4499]'
							: 'border-[#E3DBCD] bg-[#FAF6F0] text-[#23211E] hover:bg-[#F2ECE2]'}"
					>
						{opt.label}
					</button>
				{/each}
			</div>
		</fieldset>

		<!-- 2. Focus topic -->
		<div class="mt-6">
			<label for="focus-topic" class="block text-sm font-semibold text-[#23211E]">
				Project focus
			</label>
			<input
				id="focus-topic"
				type="text"
				bind:value={focusTopic}
				placeholder="e.g. Dwarf noses, Knight helmets, Sports car wheels"
				class="mt-2 w-full rounded-xl border border-[#CFC4B2] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#23211E] placeholder:text-[#9B9285]"
			/>
			<div class="mt-2 flex flex-wrap gap-1.5">
				{#each FOCUS_PRESETS as preset}
					<button
						type="button"
						onclick={() => (focusTopic = preset.topic)}
						class="rounded-lg px-2.5 py-1 text-xs font-medium transition-colors {focusTopic ===
						preset.topic
							? 'bg-[#23211E] text-[#FFFDF9]'
							: 'bg-[#F2ECE2] text-[#4E4942] hover:bg-[#E7DFD2]'}"
					>
						{preset.topic}
					</button>
				{/each}
			</div>
		</div>

		<!-- 3. Artist inspiration (visual style grid) -->
		<div class="mt-6">
			<label for="artist-inspiration" class="block text-sm font-semibold text-[#23211E]">
				Artist to study in Stage 5
			</label>
			<input
				id="artist-inspiration"
				type="text"
				bind:value={artistInspiration}
				placeholder="e.g. Moebius, Alberto Breccia, Milo Manara, Frank Miller"
				class="mt-2 w-full rounded-xl border border-[#CFC4B2] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#23211E] placeholder:text-[#9B9285]"
			/>
			<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
				{#each ARTIST_PRESETS as artist}
					{@const selected = artistInspiration.trim().toLowerCase() === artist.name.toLowerCase()}
					<div
						role="button"
						tabindex="0"
						onclick={() => {
							if (typeof window !== 'undefined' && window.getSelection()?.toString()) return;
							artistInspiration = artist.name;
							previewArtist = artist;
						}}
						onkeydown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								artistInspiration = artist.name;
								previewArtist = artist;
							}
						}}
						class="group cursor-pointer overflow-hidden rounded-xl border text-left transition-colors {selected
							? 'border-[#2B59C3] bg-[#EEF3FC]'
							: 'border-[#E3DBCD] bg-[#FAF6F0] hover:border-[#CFC4B2]'}"
					>
						<div class="aspect-[4/3] w-full overflow-hidden bg-[#23211E]">
							<img
								src={artist.imageUrl}
								alt="{artist.name} visual style study"
								loading="lazy"
								class="h-full w-full object-cover transition-transform duration-200 group-hover:scale-103"
							/>
						</div>
						<div class="select-text px-3.5 py-2.5">
							<div
								class="cursor-text text-base font-semibold {selected
									? 'text-[#1F4499]'
									: 'text-[#23211E]'}"
							>
								{artist.name}
							</div>
							<p class="mt-0.5 cursor-text text-xs text-[#736C61]">{artist.processCue}</p>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<!-- Fast track toggle -->
		<div class="mt-6 border-t border-[#E3DBCD] pt-4">
			<label
				class="flex cursor-pointer items-center gap-2.5 text-sm text-[#23211E]"
				title="Skip Stages 1 and 2 (simple forms and manipulation) and start directly at Real-World Deconstruction"
			>
				<input type="checkbox" bind:checked={fastTrack} class="h-4 w-4 accent-[#2B59C3]" />
				<span>Skip Stages 1 and 2 (4-stage fast cycle)</span>
			</label>
		</div>

		<div class="mt-6 flex items-center justify-end gap-3">
			{#if mode !== 'onboarding' && onDone}
				<button type="button" onclick={onDone} class="btn-secondary text-sm">Cancel</button>
			{/if}
			<button type="submit" class="btn-primary text-sm">
				{#if mode === 'new-cycle'}
					Start Cycle {nextCycleNumber}
				{:else if mode === 'edit'}
					Save cycle
				{:else}
					Start Cycle 1
				{/if}
			</button>
		</div>
	</form>
</section>

{#if previewArtist}
	<ArtistGalleryModal
		artist={previewArtist}
		selected={artistInspiration.trim().toLowerCase() === previewArtist.name.toLowerCase()}
		onSelect={(name) => (artistInspiration = name)}
		onClose={() => (previewArtist = null)}
	/>
{/if}
