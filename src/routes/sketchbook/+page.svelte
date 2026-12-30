<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Check, X } from '@lucide/svelte';
	import { getLessonById, mediumLabel } from '$lib/data/curriculum';
	import { progressStore } from '$lib/stores/progress.svelte';
	import { sketchbookStore } from '$lib/stores/sketchbook.svelte';
	import type { DrawingSubmission } from '$lib/types';

	let activeEntry = $state<DrawingSubmission | null>(null);
	let confirmingDelete = $state(false);

	let units = $derived(progressStore.units);
	let selectedUnit = $derived(page.url.searchParams.get('stage') ?? 'all');

	let filteredEntries = $derived(
		selectedUnit === 'all'
			? sketchbookStore.entries
			: sketchbookStore.entries.filter((e) => e.unitId === selectedUnit)
	);

	function selectStage(stageId: string) {
		const url = new URL(page.url);
		if (stageId === 'all') {
			url.searchParams.delete('stage');
		} else {
			url.searchParams.set('stage', stageId);
		}
		goto(url.toString(), { replaceState: true, keepFocus: true, noScroll: true });
	}

	function formatDate(iso: string): string {
		return new Date(iso).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	}

	async function confirmDelete(id: string) {
		await sketchbookStore.remove(id);
		activeEntry = null;
		confirmingDelete = false;
	}
</script>

<svelte:head>
	<title>Sketchbook</title>
</svelte:head>

<section>
	<h1 class="text-2xl font-bold text-[#23211E] sm:text-3xl">Sketchbook</h1>

	<!-- Completed Cycles (hidden if none) -->
	{#if progressStore.state.completedCycles.length > 0}
		<div class="mt-6">
			<h2 class="font-sans text-sm font-semibold text-[#4E4942]">Completed cycles</h2>
			<div class="mt-2 divide-y divide-[#E3DBCD] rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9]">
				{#each progressStore.state.completedCycles as c}
					<div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
						<div>
							<span class="font-semibold text-[#23211E]">
								Cycle {c.cycleNumber}: {c.focusTopic}
							</span>
							<span class="ml-2 text-xs text-[#736C61]">{mediumLabel(c.medium)}</span>
						</div>
						<span class="text-xs tabular-nums text-[#736C61]">{formatDate(c.completedAt)}</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<!-- URL-synced stage filter -->
	{#if sketchbookStore.entries.length > 0}
		<div class="mt-6 flex flex-wrap gap-1.5">
			<button
				type="button"
				onclick={() => selectStage('all')}
				class="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors {selectedUnit === 'all'
					? 'bg-[#23211E] text-[#FFFDF9]'
					: 'bg-[#F2ECE2] text-[#4E4942] hover:bg-[#E7DFD2]'}"
			>
				All stages
			</button>
			{#each units as unit}
				<button
					type="button"
					onclick={() => selectStage(unit.id)}
					class="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors {selectedUnit ===
					unit.id
						? 'bg-[#23211E] text-[#FFFDF9]'
						: 'bg-[#F2ECE2] text-[#4E4942] hover:bg-[#E7DFD2]'}"
				>
					Stage {unit.number}
				</button>
			{/each}
		</div>
	{/if}

	{#if filteredEntries.length === 0}
		<div class="mt-6 rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-8 text-center">
			<h2 class="text-lg font-bold text-[#23211E]">No drawings saved yet</h2>
			<p class="mx-auto mt-1.5 max-w-md text-sm text-[#736C61]">
				Capture your paper page at the end of a session to track how your linework and 3D forms
				improve across cycles.
			</p>
			<a href="/" class="btn-primary mt-5 text-sm no-underline">
				Go to Cycle {progressStore.state.activeCycle.cycleNumber}
			</a>
		</div>
	{:else}
		<div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each filteredEntries as entry}
				{@const info = getLessonById(entry.lessonId, units)}
				<article class="overflow-hidden rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9]">
					<button
						type="button"
						onclick={() => {
							activeEntry = entry;
							confirmingDelete = false;
						}}
						class="block w-full cursor-pointer border-0 bg-transparent p-0 text-left"
					>
						<div class="aspect-[4/3] w-full overflow-hidden bg-[#23211E]">
							<img
								src={entry.imageDataUrl}
								alt={info?.lesson.title ?? 'Drawing'}
								class="h-full w-full object-cover"
							/>
						</div>
						<div class="p-4">
							<div class="flex items-baseline justify-between gap-2">
								<h3 class="font-sans text-sm font-semibold text-[#23211E]">
									{info?.lesson.title ?? entry.lessonId}
								</h3>
								<span class="text-xs font-semibold tabular-nums text-[#276E4B]">
									{entry.score}%
								</span>
							</div>
							<div class="mt-1 flex items-center justify-between text-xs text-[#736C61]">
								<span>{entry.focusTopic ?? ''}</span>
								<span class="tabular-nums">{formatDate(entry.createdAt)}</span>
							</div>
						</div>
					</button>
				</article>
			{/each}
		</div>
	{/if}
</section>

<!-- Detail Dialog -->
{#if activeEntry}
	{@const info = getLessonById(activeEntry.lessonId, units)}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-[#23211E]/70 p-4"
		role="dialog"
		aria-modal="true"
		aria-label="Drawing detail"
	>
		<div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-6">
			<div class="flex items-start justify-between gap-3">
				<div>
					<h2 class="text-xl font-bold text-[#23211E]">
						{info?.lesson.title ?? activeEntry.lessonId}
					</h2>
					<p class="mt-0.5 text-xs text-[#736C61]">
						{formatDate(activeEntry.createdAt)}, score {activeEntry.score}%
					</p>
				</div>
				<button
					type="button"
					onclick={() => (activeEntry = null)}
					class="rounded-lg p-1.5 text-[#4E4942] hover:bg-[#F2ECE2]"
					aria-label="Close"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<div class="mt-4 overflow-hidden rounded-xl bg-[#23211E]">
				<img
					src={activeEntry.imageDataUrl}
					alt={info?.lesson.title ?? 'Drawing'}
					class="max-h-[52vh] w-full object-contain"
				/>
			</div>

			{#if activeEntry.checklistPassed.length > 0}
				<ul class="mt-4 space-y-1.5 text-xs text-[#23211E]">
					{#each activeEntry.checklistPassed as item}
						<li class="flex items-start gap-2">
							<Check class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#276E4B]" />
							<span>{item}</span>
						</li>
					{/each}
				</ul>
			{/if}

			{#if activeEntry.notes}
				<p class="mt-4 text-sm text-[#4E4942]">{activeEntry.notes}</p>
			{/if}

			<div class="mt-5 flex items-center justify-between border-t border-[#E3DBCD] pt-4">
				{#if confirmingDelete}
					<div class="flex items-center gap-2">
						<button
							type="button"
							onclick={() => activeEntry && confirmDelete(activeEntry.id)}
							class="rounded-lg bg-[#C94A38] px-3 py-1.5 text-xs font-semibold text-[#FFFDF9]"
						>
							Confirm delete
						</button>
						<button
							type="button"
							onclick={() => (confirmingDelete = false)}
							class="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#4E4942] hover:bg-[#F2ECE2]"
						>
							Cancel
						</button>
					</div>
				{:else}
					<button
						type="button"
						onclick={() => (confirmingDelete = true)}
						class="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#736C61] hover:bg-[#F2ECE2] hover:text-[#23211E]"
					>
						Delete drawing
					</button>
				{/if}

				<a href="/lesson/{activeEntry.lessonId}" class="btn-secondary py-1.5 text-xs no-underline">
					Practice again
				</a>
			</div>
		</div>
	</div>
{/if}
