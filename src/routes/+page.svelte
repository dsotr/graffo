<script lang="ts">
	import { ArrowRight, Check, Lock } from '@lucide/svelte';
	import OnboardingFlow from '$lib/components/OnboardingFlow.svelte';
	import { getLessonById, mediumLabel } from '$lib/data/curriculum';
	import { isLessonRusty, progressStore } from '$lib/stores/progress.svelte';

	let cycleModal = $state<'none' | 'edit' | 'new-cycle'>('none');

	let units = $derived(progressStore.units);
	let cycle = $derived(progressStore.state.activeCycle);

	let nextLesson = $derived.by(() => {
		for (const unit of units) {
			if (!progressStore.isUnitUnlocked(unit.id)) continue;
			for (const lesson of unit.lessons) {
				if (!progressStore.state.progress[lesson.id]) {
					return { unit, lesson };
				}
			}
		}
		return units[0] ? { unit: units[0], lesson: units[0].lessons[0] } : null;
	});

	let rustyLessons = $derived(
		progressStore.rustyLessonIds
			.map((id) => getLessonById(id, units))
			.filter((x): x is NonNullable<typeof x> => Boolean(x))
	);
</script>

<svelte:head>
	<title>Graffo</title>
</svelte:head>

{#if !progressStore.state.onboarded}
	<OnboardingFlow mode="onboarding" />
{:else if cycleModal !== 'none'}
	<OnboardingFlow mode={cycleModal} onDone={() => (cycleModal = 'none')} />
{:else}
	<!-- Active Cycle Summary & Dominant Next Action -->
	<section class="mb-8">
		<div class="flex flex-wrap items-baseline justify-between gap-3">
			<div>
				<h1 class="text-2xl font-bold text-[#23211E] sm:text-3xl">
					Cycle {cycle.cycleNumber}: {cycle.focusTopic}
				</h1>
				<p class="mt-1 text-sm text-[#736C61]">
					{mediumLabel(cycle.medium)}, studying {cycle.artistInspiration}
				</p>
			</div>

			<div class="flex items-center gap-2 text-sm">
				<button
					type="button"
					onclick={() => (cycleModal = 'edit')}
					class="rounded-lg px-2.5 py-1.5 font-medium text-[#4E4942] hover:bg-[#F2ECE2]"
				>
					Edit cycle
				</button>
				<button
					type="button"
					onclick={() => (cycleModal = 'new-cycle')}
					class="btn-secondary py-1.5 text-sm"
				>
					New cycle
				</button>
			</div>
		</div>

		{#if progressStore.isCycleComplete}
			<div
				class="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-5"
			>
				<div>
					<p class="font-semibold text-[#23211E]">
						Cycle {cycle.cycleNumber} finished
					</p>
					<p class="mt-0.5 text-sm text-[#736C61]">
						Start Cycle {cycle.cycleNumber + 1} with a new focus topic.
					</p>
				</div>
				<button type="button" onclick={() => (cycleModal = 'new-cycle')} class="btn-primary text-sm">
					Start Cycle {cycle.cycleNumber + 1}
				</button>
			</div>
		{:else if nextLesson}
			<div
				class="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-5"
			>
				<div class="min-w-0 flex-1">
					<p class="text-xs font-semibold text-[#2B59C3]">
						Next session, Stage {nextLesson.unit.number}
					</p>
					<h2 class="mt-0.5 font-sans text-lg font-bold text-[#23211E]">
						{nextLesson.lesson.title}
					</h2>
					<p class="mt-0.5 text-sm text-[#4E4942]">{nextLesson.lesson.subtitle}</p>
				</div>

				<a href="/lesson/{nextLesson.lesson.id}" class="btn-primary shrink-0 text-sm no-underline">
					Start drawing
					<ArrowRight class="h-4 w-4" />
				</a>
			</div>
		{/if}

		{#if rustyLessons.length > 0}
			<div class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FBF3E0] px-4 py-3 text-sm">
				<span class="font-medium text-[#23211E]">
					{rustyLessons.length} completed {rustyLessons.length === 1 ? 'session needs' : 'sessions need'} a quick refresh.
				</span>
				<a
					href="/lesson/{rustyLessons[0].lesson.id}"
					class="font-semibold text-[#2B59C3] no-underline hover:underline"
				>
					Refresh {rustyLessons[0].lesson.title}
				</a>
			</div>
		{/if}
	</section>

	<!-- Clean 6-Stage Spiral List (No nested card borders) -->
	<div class="space-y-10">
		{#each units as unit}
			{@const unlocked = progressStore.isUnitUnlocked(unit.id)}

			<section>
				<div class="flex flex-col gap-4 pb-4 sm:flex-row sm:items-end sm:justify-between">
					<div class="min-w-0 flex-1">
						<div class="flex items-baseline gap-2.5">
							<span class="text-xs font-semibold text-[#736C61]">Stage {unit.number}</span>
							{#if !unlocked}
								<button
									type="button"
									onclick={() => progressStore.unlockUnit(unit.id)}
									class="text-xs font-semibold text-[#2B59C3] hover:underline"
								>
									Unlock now
								</button>
							{/if}
						</div>
						<h2 class="mt-0.5 text-xl font-bold text-[#23211E]">{unit.title}</h2>
						<p class="mt-1 text-sm text-[#4E4942]">{unit.description}</p>
					</div>

					<img
						src={unit.illustrationUrl}
						alt="{unit.title} reference sketch"
						loading="lazy"
						class="aspect-[16/9] w-full shrink-0 rounded-xl border border-[#E3DBCD] object-cover sm:w-72 {unlocked
							? ''
							: 'opacity-55 grayscale-[30%]'}"
					/>
				</div>

				<div class="divide-y divide-[#E3DBCD] overflow-hidden rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9]">
					{#each unit.lessons as lesson}
						{@const prog = progressStore.state.progress[lesson.id]}
						{@const completed = Boolean(prog)}
						{@const rusty = isLessonRusty(prog)}

						{#if unlocked}
							<a
								href="/lesson/{lesson.id}"
								class="group flex items-center justify-between gap-4 px-5 py-4 no-underline transition-colors hover:bg-[#FAF6F0]"
							>
								<div class="flex min-w-0 items-center gap-3.5">
									<span
										class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold {completed
											? 'bg-[#E9F4EE] text-[#276E4B]'
											: 'bg-[#F2ECE2] text-[#4E4942]'}"
									>
										{#if completed}
											<Check class="h-4 w-4" />
										{:else}
											{lesson.order}
										{/if}
									</span>

									<div class="min-w-0">
										<div class="flex flex-wrap items-center gap-2">
											<span class="font-semibold text-[#23211E] group-hover:text-[#2B59C3]">
												{lesson.title}
											</span>
											{#if rusty}
												<span class="rounded-md bg-[#FBF3E0] px-1.5 py-0.5 text-xs font-semibold text-[#94630B]">
													Needs refresh
												</span>
											{/if}
										</div>
										<p class="mt-0.5 text-sm text-[#736C61]">{lesson.subtitle}</p>
									</div>
								</div>

								<div class="flex shrink-0 items-center gap-4 text-xs font-medium tabular-nums text-[#736C61]">
									<span class="hidden sm:inline">{lesson.estimatedMinutes} min</span>
									{#if prog}
										<span class="text-[#276E4B]">{prog.bestScore}%</span>
									{/if}
									<ArrowRight class="h-4 w-4 text-[#9B9285] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2B59C3]" />
								</div>
							</a>
						{:else}
							<div class="flex items-center justify-between gap-4 px-5 py-4 opacity-55">
								<div class="flex min-w-0 items-center gap-3.5">
									<span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2ECE2] text-[#736C61]">
										<Lock class="h-3.5 w-3.5" />
									</span>
									<div class="min-w-0">
										<div class="font-semibold text-[#4E4942]">{lesson.title}</div>
										<p class="mt-0.5 text-sm text-[#736C61]">{lesson.subtitle}</p>
									</div>
								</div>
								<span class="hidden shrink-0 text-xs tabular-nums text-[#736C61] sm:inline">
									{lesson.estimatedMinutes} min
								</span>
							</div>
						{/if}
					{/each}
				</div>
			</section>
		{/each}
	</div>
{/if}
