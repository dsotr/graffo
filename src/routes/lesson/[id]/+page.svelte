<script lang="ts">
	import { onDestroy } from 'svelte';
	import { page } from '$app/state';
	import {
		ArrowRight,
		Check,
		Eye,
		EyeOff,
		Loader2,
		Pause,
		Play,
		RotateCcw,
		X
	} from '@lucide/svelte';
	import CameraCapture from '$lib/components/CameraCapture.svelte';
	import GraffoMascot from '$lib/components/GraffoMascot.svelte';
	import Interactive3DViewer from '$lib/components/Interactive3DViewer.svelte';
	import VisualDiagram from '$lib/components/VisualDiagram.svelte';
	import { analyzeDrawingPhoto } from '$lib/cv/evaluator';
	import type { CvAnalysisResult } from '$lib/cv/types';
	import { getLessonById } from '$lib/data/curriculum';
	import { authStore } from '$lib/stores/auth.svelte';
	import { progressStore } from '$lib/stores/progress.svelte';
	import { sketchbookStore } from '$lib/stores/sketchbook.svelte';
	import type { DrawingSubmission, PaperWorkoutStep } from '$lib/types';

	interface AiCritique {
		score: number;
		summary: string;
		strengths: string[];
		improvements: string[];
		nextStep: string;
	}

	let lessonId = $derived(page.params.id ?? '');
	let lookup = $derived(getLessonById(lessonId, progressStore.units));

	let stepIndex = $state(0);
	let finished = $state(false);
	let earnedScore = $state(100);

	// Eye-quiz state
	let selectedOptionId = $state<string | null>(null);
	let quizChecked = $state(false);
	let quizResults = $state<Record<string, boolean>>({});

	// Paper-workout states
	let activeStageIdx = $state(0);
	let completedSets = $state(0);
	let memoryHidden = $state(false);
	let checkedItems = $state<Record<string, boolean>>({});
	let capturedImageUrl = $state<string | null>(null);
	let overlayOpacity = $state(25);
	let viewMode = $state<'photo' | 'cv-overlay'>('photo');
	let reflectionNote = $state('');
	let analyzing = $state(false);
	let cvResult = $state<CvAnalysisResult | null>(null);
	let aiLoading = $state(false);
	let aiCritique = $state<AiCritique | null>(null);
	let aiError = $state<string | null>(null);
	let aiRemaining = $state<number | null>(null);

	// Countdown timer
	let timerRemainingSec = $state(0);
	let timerRunning = $state(false);
	let timerHandle: ReturnType<typeof setInterval> | null = null;

	function stopTimer() {
		if (timerHandle) {
			clearInterval(timerHandle);
			timerHandle = null;
		}
		timerRunning = false;
	}

	onDestroy(() => stopTimer());

	let currentStep = $derived(lookup ? lookup.lesson.steps[stepIndex] : undefined);

	$effect(() => {
		const step = currentStep;
		stopTimer();
		selectedOptionId = null;
		quizChecked = false;
		activeStageIdx = 0;
		completedSets = 0;
		memoryHidden = false;
		checkedItems = {};
		capturedImageUrl = null;
		cvResult = null;
		analyzing = false;
		aiLoading = false;
		aiCritique = null;
		aiError = null;
		viewMode = 'photo';
		reflectionNote = '';
		if (step && step.kind === 'paper-workout') {
			timerRemainingSec = step.durationMinutes * 60;
		}
	});

	function toggleTimer() {
		if (timerRunning) {
			stopTimer();
			return;
		}
		if (timerRemainingSec <= 0 && currentStep?.kind === 'paper-workout') {
			timerRemainingSec = currentStep.durationMinutes * 60;
		}
		timerRunning = true;
		timerHandle = setInterval(() => {
			if (timerRemainingSec > 0) {
				timerRemainingSec -= 1;
			} else {
				stopTimer();
			}
		}, 1000);
	}

	function resetTimer(step: PaperWorkoutStep) {
		stopTimer();
		timerRemainingSec = step.durationMinutes * 60;
	}

	async function requestAiCritique() {
		if (!capturedImageUrl || !lookup || currentStep?.kind !== 'paper-workout') return;
		const token = authStore.accessToken;
		if (!token) {
			aiError = 'Sign in required for AI critique.';
			return;
		}
		aiLoading = true;
		aiError = null;
		try {
			const res = await fetch('/api/evaluate', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`
				},
				body: JSON.stringify({
					imageDataUrl: capturedImageUrl,
					lessonTitle: lookup.lesson.title,
					prompt: currentStep.instructions.join(' '),
					drillType: currentStep.analyzer,
					checklist: currentStep.checklist,
					cycleFocus: progressStore.state.activeCycle.focusTopic,
					artistInspiration: progressStore.state.activeCycle.artistInspiration
				})
			});
			const payload = (await res.json()) as {
				evaluation?: AiCritique;
				remainingToday?: number;
				error?: string;
			};
			if (!res.ok || !payload.evaluation) {
				aiError = payload.error ?? 'Could not run AI critique.';
				return;
			}
			aiCritique = payload.evaluation;
			if (typeof payload.remainingToday === 'number') {
				aiRemaining = payload.remainingToday;
			}
		} catch {
			aiError = 'Network error while requesting AI critique.';
		} finally {
			aiLoading = false;
		}
	}

	function formatTime(sec: number): string {
		const m = Math.floor(sec / 60);
		const s = sec % 60;
		return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
	}

	async function handleCapturedPhoto(dataUrl: string) {
		capturedImageUrl = dataUrl;
		cvResult = null;
		aiCritique = null;
		aiError = null;
		viewMode = 'photo';

		if (currentStep?.kind === 'paper-workout') {
			analyzing = true;
			try {
				cvResult = await analyzeDrawingPhoto(dataUrl, currentStep.analyzer);
				if (cvResult.annotatedDataUrl) {
					viewMode = 'cv-overlay';
				}
			} finally {
				analyzing = false;
			}
		}
	}

	function checkQuiz() {
		if (!currentStep || currentStep.kind !== 'eye-quiz' || !selectedOptionId) return;
		quizChecked = true;
		const correct = selectedOptionId === currentStep.correctOptionId;
		quizResults = { ...quizResults, [currentStep.id]: correct };
	}

	async function advanceStep() {
		if (!lookup || !currentStep) return;

		if (currentStep.kind === 'paper-workout') {
			const passedList = currentStep.checklist.filter((_, i) => checkedItems[String(i)]);
			const checklistRatio =
				currentStep.checklist.length > 0 ? passedList.length / currentStep.checklist.length : 1;
			const checklistScore = Math.max(55, Math.round(checklistRatio * 100));
			const workoutScore = cvResult
				? Math.round(cvResult.score * 0.6 + checklistScore * 0.4)
				: checklistScore;

			if (capturedImageUrl) {
				const submission: DrawingSubmission = {
					id: `${lookup.lesson.id}-${Date.now()}`,
					cycleNumber: progressStore.state.activeCycle.cycleNumber,
					focusTopic: progressStore.state.activeCycle.focusTopic,
					lessonId: lookup.lesson.id,
					unitId: lookup.unit.id,
					stepId: currentStep.id,
					source: 'paper-photo',
					imageDataUrl: capturedImageUrl,
					createdAt: new Date().toISOString(),
					evalMode: cvResult ? 'opencv' : 'self-check',
					score: workoutScore,
					checklistPassed: passedList,
					notes: reflectionNote.trim() || undefined
				};
				await sketchbookStore.save(submission);
			}
			earnedScore = workoutScore;
		}

		if (stepIndex < lookup.lesson.steps.length - 1) {
			stepIndex += 1;
		} else {
			const quizVals = Object.values(quizResults);
			const quizAvg =
				quizVals.length > 0
					? Math.round((quizVals.filter(Boolean).length / quizVals.length) * 100)
					: earnedScore;
			const finalScore = Math.round((quizAvg + earnedScore) / 2);
			earnedScore = finalScore;
			progressStore.completeLesson(lookup.lesson.id, finalScore);
			finished = true;
		}
	}
</script>

<svelte:head>
	<title>{lookup ? lookup.lesson.title : 'Session'}</title>
</svelte:head>

{#if !lookup}
	<div class="mx-auto max-w-lg rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-8 text-center">
		<h1 class="text-2xl font-bold">Session not found</h1>
		<a href="/" class="btn-primary mt-5 text-sm no-underline">Back to roadmap</a>
	</div>
{:else if finished}
	<section class="mx-auto max-w-lg rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-8 text-center">
		<div class="flex justify-center">
			<GraffoMascot size={76} mood="celebrating" />
		</div>
		<h1 class="mt-4 text-2xl font-bold text-[#23211E]">{lookup.lesson.title} completed</h1>

		<div class="mt-6 flex items-center justify-center gap-8 text-sm tabular-nums text-[#4E4942]">
			<div>
				<div class="text-xl font-bold text-[#23211E]">+{lookup.lesson.xpReward} XP</div>
				<div class="text-xs text-[#736C61]">Earned</div>
			</div>
			<div>
				<div class="text-xl font-bold text-[#23211E]">{progressStore.state.streakCount}</div>
				<div class="text-xs text-[#736C61]">Day streak</div>
			</div>
			<div>
				<div class="text-xl font-bold text-[#276E4B]">{earnedScore}%</div>
				<div class="text-xs text-[#736C61]">Score</div>
			</div>
		</div>

		<div class="mt-7 flex items-center justify-center gap-3">
			<a href="/sketchbook" class="btn-secondary text-sm no-underline">Open sketchbook</a>
			<a href="/" class="btn-primary text-sm no-underline">
				Continue roadmap
				<ArrowRight class="h-4 w-4" />
			</a>
		</div>
	</section>
{:else if currentStep}
	<div class="mx-auto max-w-2xl">
		<!-- Minimal Top Bar -->
		<div class="mb-5 flex items-center gap-3">
			<a
				href="/"
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#4E4942] hover:bg-[#F2ECE2]"
				aria-label="Back to roadmap"
			>
				<X class="h-5 w-5" />
			</a>

			<div class="flex-1">
				<div class="flex items-center justify-between text-xs font-medium text-[#736C61]">
					<span>Stage {lookup.unit.number}</span>
					{#if lookup.lesson.steps.length > 1}
						<span class="tabular-nums">{stepIndex + 1} of {lookup.lesson.steps.length}</span>
					{/if}
				</div>
				<div class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E7DFD2]">
					<div
						class="h-full rounded-full bg-[#2B59C3] transition-all duration-300"
						style="width: {((stepIndex + 1) / lookup.lesson.steps.length) * 100}%"
					></div>
				</div>
			</div>
		</div>

		<div class="rounded-2xl border border-[#E3DBCD] bg-[#FFFDF9] p-5 sm:p-7">
			{#if currentStep.kind === 'concept'}
				<h1 class="text-2xl font-bold text-[#23211E]">{currentStep.title}</h1>
				<p class="mt-2 text-sm leading-relaxed text-[#4E4942]">{currentStep.summary}</p>
				<VisualDiagram id={currentStep.diagram} class="mt-5" />

				<ul class="mt-5 space-y-2 text-sm text-[#23211E]">
					{#each currentStep.bullets as bullet}
						<li class="flex items-start gap-2">
							<Check class="mt-0.5 h-4 w-4 shrink-0 text-[#276E4B]" />
							<span>{bullet}</span>
						</li>
					{/each}
				</ul>

				<div class="mt-6 flex justify-end">
					<button type="button" onclick={advanceStep} class="btn-primary text-sm">
						Continue
						<ArrowRight class="h-4 w-4" />
					</button>
				</div>
			{:else if currentStep.kind === 'eye-quiz'}
				<h1 class="text-xl font-bold text-[#23211E] sm:text-2xl">{currentStep.title}</h1>
				<p class="mt-1.5 text-sm text-[#4E4942]">{currentStep.prompt}</p>

				{#if currentStep.diagram}
					<VisualDiagram id={currentStep.diagram} class="mt-4" />
				{/if}

				<div class="mt-5 space-y-2">
					{#each currentStep.options as opt}
						{@const isSelected = selectedOptionId === opt.id}
						{@const isCorrect = opt.id === currentStep.correctOptionId}
						<button
							type="button"
							disabled={quizChecked}
							onclick={() => (selectedOptionId = opt.id)}
							class="flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors {quizChecked
								? isCorrect
									? 'border-[#276E4B] bg-[#E9F4EE] text-[#1D5438]'
									: isSelected
										? 'border-[#C94A38] bg-[#FBECE9] text-[#9A3324]'
										: 'border-[#E3DBCD] bg-[#FAF6F0] text-[#736C61]'
								: isSelected
									? 'border-[#2B59C3] bg-[#EEF3FC] text-[#1F4499]'
									: 'border-[#E3DBCD] bg-[#FFFDF9] text-[#23211E] hover:bg-[#FAF6F0]'}"
						>
							<span>{opt.label}</span>
							{#if quizChecked && isCorrect}
								<Check class="h-4 w-4 shrink-0 text-[#276E4B]" />
							{/if}
						</button>
					{/each}
				</div>

				{#if quizChecked}
					<p class="mt-4 rounded-xl bg-[#FAF6F0] p-3.5 text-sm text-[#4E4942]">
						{currentStep.explanation}
					</p>
				{/if}

				<div class="mt-6 flex justify-end">
					{#if !quizChecked}
						<button
							type="button"
							disabled={!selectedOptionId}
							onclick={checkQuiz}
							class="btn-primary text-sm"
						>
							Check answer
						</button>
					{:else}
						<button type="button" onclick={advanceStep} class="btn-primary text-sm">
							Start drawing
							<ArrowRight class="h-4 w-4" />
						</button>
					{/if}
				</div>
			{:else}
				<!-- Paper Workout Header + Inline Timer -->
				<div class="flex flex-wrap items-center justify-between gap-3">
					<h1 class="text-2xl font-bold text-[#23211E]">{currentStep.title}</h1>

					<div class="flex items-center gap-1 rounded-xl bg-[#FAF6F0] px-2.5 py-1.5 text-sm tabular-nums text-[#23211E]">
						<span class="mr-1 font-semibold">{formatTime(timerRemainingSec)}</span>
						<button
							type="button"
							onclick={toggleTimer}
							class="rounded-md p-1 text-[#23211E] hover:bg-[#E7DFD2]"
							aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
						>
							{#if timerRunning}
								<Pause class="h-3.5 w-3.5" />
							{:else}
								<Play class="h-3.5 w-3.5" />
							{/if}
						</button>
						<button
							type="button"
							onclick={() => resetTimer(currentStep)}
							class="rounded-md p-1 text-[#736C61] hover:bg-[#E7DFD2]"
							aria-label="Reset timer"
						>
							<RotateCcw class="h-3.5 w-3.5" />
						</button>
					</div>
				</div>

				<!-- Dominant Visual Reference -->
				<div class="mt-4">
					{#if currentStep.format === 'memory-rotation' && currentStep.form3d}
						{#if memoryHidden}
							<div class="flex h-60 flex-col items-center justify-center rounded-xl bg-[#FAF6F0] p-6 text-center">
								<EyeOff class="h-6 w-6 text-[#736C61]" />
								<p class="mt-2 font-semibold text-[#23211E]">
									Reference hidden. Draw it rotated 45° on paper.
								</p>
								<button
									type="button"
									onclick={() => (memoryHidden = false)}
									class="btn-secondary mt-4 py-1.5 text-xs"
								>
									<Eye class="h-3.5 w-3.5" />
									Reveal reference
								</button>
							</div>
						{:else}
							<Interactive3DViewer form={currentStep.form3d} />
							<div class="mt-2 flex justify-end">
								<button
									type="button"
									onclick={() => (memoryHidden = true)}
									class="btn-secondary py-1.5 text-xs"
								>
									<EyeOff class="h-3.5 w-3.5" />
									Hide reference
								</button>
							</div>
						{/if}
					{:else if currentStep.form3d}
						<Interactive3DViewer form={currentStep.form3d} />
					{:else if currentStep.illustrationUrl}
						<img
							src={currentStep.illustrationUrl}
							alt="{currentStep.title} reference"
							class="aspect-[16/9] w-full rounded-xl object-cover"
						/>
					{:else}
						<VisualDiagram id={currentStep.diagram} />
					{/if}
				</div>

				<!-- Rep Counter (when multi-angle / sprint) -->
				{#if currentStep.setsCount && currentStep.setsCount > 1}
					<div class="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
						<div class="flex items-center gap-1.5">
							<span class="font-semibold text-[#4E4942]">Repetitions</span>
							{#each Array.from({ length: currentStep.setsCount }) as _, i}
								<button
									type="button"
									onclick={() => (completedSets = i + 1 === completedSets ? i : i + 1)}
									class="h-6 w-6 rounded-md font-semibold tabular-nums transition-colors {i <
									completedSets
										? 'bg-[#276E4B] text-[#FFFDF9]'
										: 'bg-[#F2ECE2] text-[#4E4942] hover:bg-[#E7DFD2]'}"
									aria-label="Mark repetition {i + 1}"
								>
									{i + 1}
								</button>
							{/each}
						</div>
						<span class="tabular-nums text-[#736C61]">
							{completedSets} of {currentStep.setsCount} done
						</span>
					</div>
				{/if}

				<!-- Instructions or 3-Stage Tabs -->
				{#if currentStep.format === 'guided-stages' && currentStep.stages && currentStep.stages.length > 0}
					{@const stage = currentStep.stages[activeStageIdx]}
					<div class="mt-5 border-t border-[#E3DBCD] pt-4">
						<div class="flex flex-wrap gap-1.5">
							{#each currentStep.stages as s, idx}
								<button
									type="button"
									onclick={() => (activeStageIdx = idx)}
									class="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors {activeStageIdx ===
									idx
										? 'bg-[#23211E] text-[#FFFDF9]'
										: 'bg-[#F2ECE2] text-[#4E4942] hover:bg-[#E7DFD2]'}"
								>
									{s.label}
								</button>
							{/each}
						</div>
						<p class="mt-3 text-sm font-medium text-[#23211E]">{stage.instruction}</p>
						<p class="mt-1 text-xs text-[#736C61]">{stage.pencilTip}</p>
					</div>
				{:else}
					<ol class="mt-5 space-y-2 border-t border-[#E3DBCD] pt-4 text-sm text-[#23211E]">
						{#each currentStep.instructions as line, idx}
							<li class="flex items-start gap-2.5">
								<span class="mt-0.5 text-xs font-bold tabular-nums text-[#736C61]">
									{idx + 1}.
								</span>
								<span class="leading-relaxed">{line}</span>
							</li>
						{/each}
					</ol>
				{/if}

				<!-- Photo Capture & Drawing Check (Flat section, no nested bordered box) -->
				<div class="mt-6 border-t border-[#E3DBCD] pt-5">
					<h2 class="font-sans text-sm font-semibold text-[#23211E]">
						Check your drawing
					</h2>
					<div class="mt-3">
						<CameraCapture
							diagram={currentStep.diagram}
							{lessonId}
							hasPhoto={Boolean(capturedImageUrl)}
							onCapture={handleCapturedPhoto}
						/>
					</div>

					{#if capturedImageUrl}
						<div class="mt-4 space-y-3">
							{#if cvResult?.annotatedDataUrl}
								<div class="flex items-center gap-1.5">
									<button
										type="button"
										onclick={() => (viewMode = 'cv-overlay')}
										class="rounded-lg px-2.5 py-1 text-xs font-semibold {viewMode === 'cv-overlay'
											? 'bg-[#23211E] text-[#FFFDF9]'
											: 'bg-[#F2ECE2] text-[#4E4942]'}"
									>
										Detected lines
									</button>
									<button
										type="button"
										onclick={() => (viewMode = 'photo')}
										class="rounded-lg px-2.5 py-1 text-xs font-semibold {viewMode === 'photo'
											? 'bg-[#23211E] text-[#FFFDF9]'
											: 'bg-[#F2ECE2] text-[#4E4942]'}"
									>
										Original photo
									</button>
								</div>
							{/if}

							<div class="relative overflow-hidden rounded-xl bg-[#23211E]">
								<img
									src={viewMode === 'cv-overlay' && cvResult?.annotatedDataUrl
										? cvResult.annotatedDataUrl
										: capturedImageUrl}
									alt="Your captured drawing"
									class="max-h-72 w-full object-contain"
								/>
								{#if viewMode === 'photo'}
									<div
										class="pointer-events-none absolute inset-0 flex items-center justify-center"
										style="opacity: {overlayOpacity / 100}"
									>
										<VisualDiagram id={currentStep.diagram} class="border-0 bg-transparent" />
									</div>
								{/if}
							</div>

							{#if viewMode === 'photo'}
								<label class="flex items-center gap-3 text-xs text-[#4E4942]">
									<span class="shrink-0">Guide overlay</span>
									<input
										type="range"
										min="0"
										max="75"
										bind:value={overlayOpacity}
										class="flex-1 accent-[#2B59C3]"
									/>
									<span class="w-8 text-right tabular-nums">{overlayOpacity}%</span>
								</label>
							{/if}

							{#if analyzing}
								<div class="flex items-center gap-2 text-xs font-medium text-[#4E4942]">
									<Loader2 class="h-4 w-4 animate-spin text-[#2B59C3]" />
									<span>Analyzing drawing…</span>
								</div>
							{:else if cvResult}
								<div class="rounded-xl bg-[#FAF6F0] p-4">
									<div class="flex items-baseline justify-between gap-2">
										<span class="text-sm font-semibold text-[#23211E]">{cvResult.summary}</span>
										<span class="text-sm font-bold tabular-nums text-[#276E4B]">
											{cvResult.score}/100
										</span>
									</div>

									<div class="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs">
										{#each cvResult.metrics as metric}
											<div>
												<span class="text-[#736C61]">{metric.label}: </span>
												<span class="font-semibold text-[#23211E]">{metric.value}</span>
											</div>
										{/each}
									</div>

									{#if cvResult.tips.length > 0}
										<p class="mt-2.5 text-xs text-[#4E4942]">{cvResult.tips[0]}</p>
									{/if}
								</div>
							{/if}

							{#if authStore.isAuthorized}
								<div class="rounded-xl border border-[#E3DBCD] bg-[#FFFDF9] p-4">
									<div class="flex flex-wrap items-center justify-between gap-2">
										<div>
											<p class="text-sm font-semibold text-[#23211E]">Coach critique (beta)</p>
											<p class="text-xs text-[#736C61]">
												Structural feedback on 3D form, silhouette, and proportions.
												{#if aiRemaining !== null}
													{aiRemaining} left today.
												{/if}
											</p>
										</div>
										<button
											type="button"
											disabled={aiLoading}
											onclick={requestAiCritique}
											class="btn-secondary py-1.5 text-xs"
										>
											{#if aiLoading}
												<Loader2 class="h-3.5 w-3.5 animate-spin" />
												Reviewing…
											{:else}
												{aiCritique ? 'Re-run critique' : 'Get AI critique'}
											{/if}
										</button>
									</div>

									{#if aiError}
										<p class="mt-2.5 text-xs font-medium text-[#C94A38]">{aiError}</p>
									{/if}

									{#if aiCritique}
										<div class="mt-3 space-y-2.5 border-t border-[#E3DBCD] pt-3 text-xs text-[#23211E]">
											<div class="flex items-baseline justify-between gap-2">
												<span class="font-semibold">{aiCritique.summary}</span>
												<span class="font-bold tabular-nums text-[#2B59C3]">
													{aiCritique.score}/100
												</span>
											</div>

											{#if aiCritique.strengths.length > 0}
												<div>
													<p class="font-semibold text-[#276E4B]">Working well</p>
													<ul class="mt-1 list-disc space-y-0.5 pl-4 text-[#4E4942]">
														{#each aiCritique.strengths as item}
															<li>{item}</li>
														{/each}
													</ul>
												</div>
											{/if}

											{#if aiCritique.improvements.length > 0}
												<div>
													<p class="font-semibold text-[#23211E]">Focus next</p>
													<ul class="mt-1 list-disc space-y-0.5 pl-4 text-[#4E4942]">
														{#each aiCritique.improvements as item}
															<li>{item}</li>
														{/each}
													</ul>
												</div>
											{/if}

											<p class="rounded-lg bg-[#FAF6F0] px-3 py-2 text-[#23211E]">
												<span class="font-semibold">Next 5-min drill: </span>{aiCritique.nextStep}
											</p>
										</div>
									{/if}
								</div>
							{/if}
						</div>
					{/if}
				</div>

				<!-- Self-Check -->
				<div class="mt-6 border-t border-[#E3DBCD] pt-5">
					<h2 class="font-sans text-sm font-semibold text-[#23211E]">Self-check</h2>
					<div class="mt-2.5 space-y-2">
						{#each currentStep.checklist as item, idx}
							{@const key = String(idx)}
							{@const checked = Boolean(checkedItems[key])}
							<label class="flex cursor-pointer items-start gap-2.5 text-sm text-[#23211E]">
								<input
									type="checkbox"
									checked={checked}
									onchange={(e) =>
										(checkedItems = {
											...checkedItems,
											[key]: (e.currentTarget as HTMLInputElement).checked
										})}
									class="mt-1 h-4 w-4 accent-[#276E4B]"
								/>
								<span class={checked ? 'text-[#276E4B]' : ''}>{item}</span>
							</label>
						{/each}
					</div>

					<label for="session-note" class="mt-4 block text-xs font-semibold text-[#4E4942]">
						Notes (optional)
					</label>
					<textarea
						id="session-note"
						bind:value={reflectionNote}
						rows="2"
						placeholder="What improved or felt difficult?"
						class="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FFFDF9] p-3 text-sm text-[#23211E] placeholder:text-[#9B9285]"
					></textarea>
				</div>

				<div class="mt-6 flex justify-end">
					<button type="button" onclick={advanceStep} class="btn-primary text-sm">
						{stepIndex < lookup.lesson.steps.length - 1 ? 'Next drill' : 'Finish session'}
						<ArrowRight class="h-4 w-4" />
					</button>
				</div>
			{/if}
		</div>
	</div>
{/if}
