<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { BookOpen, Cloud, Compass, Flame, LogIn, LogOut } from '@lucide/svelte';
	import GraffoMascot from '$lib/components/GraffoMascot.svelte';
	import { APP_NAME, BUILD_LABEL } from '$lib/buildInfo';
	import { authStore } from '$lib/stores/auth.svelte';
	import { progressStore } from '$lib/stores/progress.svelte';
	import { sketchbookStore } from '$lib/stores/sketchbook.svelte';

	let { children } = $props();

	let menuOpen = $state(false);
	let avatarFailed = $state(false);
	let menuContainer = $state<HTMLDivElement | null>(null);

	onMount(() => {
		sketchbookStore.load();
		authStore.onAuthorized((userId) => {
			void progressStore.syncWithCloud(userId);
			void sketchbookStore.syncWithCloud(userId);
		});
		void authStore.init();
	});

	let isMinimalRoute = $derived(
		page.url.pathname.startsWith('/lesson/') || page.url.pathname.startsWith('/capture/')
	);
	let currentPath = $derived(page.url.pathname);

	let avatarUrl = $derived.by(() => {
		const meta = authStore.user?.user_metadata as Record<string, unknown> | undefined;
		const url = meta?.avatar_url ?? meta?.picture;
		return typeof url === 'string' && url.length > 0 ? url : null;
	});

	let userName = $derived.by(() => {
		const meta = authStore.user?.user_metadata as Record<string, unknown> | undefined;
		const name = meta?.full_name ?? meta?.name;
		return typeof name === 'string' && name.trim().length > 0
			? name.trim()
			: (authStore.user?.email ?? 'Account');
	});

	let userInitial = $derived(userName.charAt(0).toUpperCase());

	let syncLabel = $derived.by(() => {
		if (!authStore.configured || !authStore.user) return 'Saved on this device';
		if (authStore.allowed === false) return 'Local only (beta invite required for sync)';
		if (authStore.syncStatus === 'syncing') return 'Syncing…';
		if (authStore.syncStatus === 'error') return 'Sync paused, saved locally';
		return `Synced as ${authStore.user.email ?? 'member'}`;
	});

	$effect(() => {
		// Reset avatar error state when user changes
		void avatarUrl;
		avatarFailed = false;
	});

	function handleWindowClick(event: MouseEvent) {
		if (!menuOpen || !menuContainer) return;
		if (!menuContainer.contains(event.target as Node)) {
			menuOpen = false;
		}
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) {
			menuOpen = false;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleWindowKeydown} />

<div class="flex min-h-screen flex-col">
	{#if !isMinimalRoute}
		<header class="sticky top-0 z-30 border-b border-[#E3DBCD] bg-[#FAF6F0]/95 backdrop-blur-sm">
			<div class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
				<div class="flex items-center gap-6">
					<a href="/" class="flex items-center gap-2 text-[#23211E] no-underline">
						<GraffoMascot size={32} mood="happy" />
						<span class="font-display text-lg font-bold tracking-tight">{APP_NAME}</span>
					</a>

					<nav class="hidden items-center gap-1 sm:flex" aria-label="Main navigation">
						<a
							href="/"
							class="rounded-lg px-3 py-1.5 text-sm font-semibold no-underline transition-colors {currentPath ===
							'/'
								? 'bg-[#EEF3FC] text-[#2B59C3]'
								: 'text-[#4E4942] hover:bg-[#F2ECE2]'}"
						>
							Roadmap
						</a>
						<a
							href="/sketchbook"
							class="rounded-lg px-3 py-1.5 text-sm font-semibold no-underline transition-colors {currentPath.startsWith(
								'/sketchbook'
							)
								? 'bg-[#EEF3FC] text-[#2B59C3]'
								: 'text-[#4E4942] hover:bg-[#F2ECE2]'}"
						>
							Sketchbook
						</a>
					</nav>
				</div>

				<div class="flex items-center gap-4 text-sm font-semibold tabular-nums text-[#4E4942]">
					<span
						class="inline-flex items-center gap-1"
						title="Daily drawing streak ({progressStore.state.streakFreezes} freeze available)"
					>
						<Flame
							class="h-4 w-4 {progressStore.state.streakCount > 0
								? 'text-[#C94A38]'
								: 'text-[#9B9285]'}"
						/>
						{progressStore.state.streakCount}
					</span>
					<span title="Total XP earned">{progressStore.state.xp} XP</span>

					{#if authStore.configured}
						{#if authStore.user}
							<div class="relative" bind:this={menuContainer}>
								<button
									type="button"
									onclick={() => (menuOpen = !menuOpen)}
									aria-haspopup="menu"
									aria-expanded={menuOpen}
									aria-label="Account menu"
									class="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[#D4C9B6] bg-[#23211E] text-xs font-bold text-[#FFFDF9] transition-opacity hover:opacity-90"
								>
									{#if avatarUrl && !avatarFailed}
										<img
											src={avatarUrl}
											alt={userName}
											referrerpolicy="no-referrer"
											onerror={() => (avatarFailed = true)}
											class="h-full w-full object-cover"
										/>
									{:else}
										<span>{userInitial}</span>
									{/if}
								</button>

								{#if menuOpen}
									<div
										role="menu"
										class="absolute right-0 mt-2 w-60 rounded-xl border border-[#E3DBCD] bg-[#FFFDF9] p-1.5 shadow-sm"
									>
										<div class="border-b border-[#E3DBCD] px-3 py-2">
											<p class="truncate text-sm font-semibold text-[#23211E]">{userName}</p>
											{#if authStore.user.email}
												<p class="truncate text-xs font-normal text-[#736C61]">
													{authStore.user.email}
												</p>
											{/if}
										</div>
										<button
											type="button"
											role="menuitem"
											onclick={() => {
												menuOpen = false;
												void authStore.signOut();
											}}
											class="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#23211E] hover:bg-[#F2ECE2]"
										>
											<LogOut class="h-4 w-4 text-[#736C61]" />
											<span>Sign out</span>
										</button>
									</div>
								{/if}
							</div>
						{:else}
							<button
								type="button"
								onclick={() => authStore.signInWithGoogle()}
								class="inline-flex items-center gap-1.5 rounded-lg border border-[#D4C9B6] bg-[#FFFDF9] px-2.5 py-1 text-xs font-semibold text-[#23211E] hover:bg-[#F2ECE2]"
							>
								<LogIn class="h-3.5 w-3.5" />
								<span>Sign in</span>
							</button>
						{/if}
					{/if}
				</div>
			</div>
		</header>

		{#if authStore.user && authStore.allowed === false}
			<div class="border-b border-[#E3DBCD] bg-[#FDF6E8]">
				<div
					class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-[#6B4A10]"
				>
					<span>
						Cloud sync and AI critique are currently in closed beta. Your drawings still save locally
						on this device.
					</span>
					<button
						type="button"
						onclick={() => authStore.signOut()}
						class="font-semibold underline"
					>
						Sign out
					</button>
				</div>
			</div>
		{/if}
	{/if}

	<main class="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 sm:pb-12">
		{@render children()}
	</main>

	{#if !isMinimalRoute}
		<footer class="border-t border-[#E3DBCD] pb-20 pt-4 sm:pb-5">
			<div
				class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 text-xs text-[#736C61]"
			>
				<span class="inline-flex items-center gap-1.5">
					{#if authStore.isAuthorized}
						<Cloud class="h-3.5 w-3.5 text-[#276E4B]" />
					{/if}
					{syncLabel}
				</span>
				<span class="tabular-nums">{BUILD_LABEL}</span>
			</div>
		</footer>

		<nav
			class="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[#E3DBCD] bg-[#FFFDF9] px-4 py-2 sm:hidden"
			aria-label="Mobile navigation"
		>
			<a
				href="/"
				class="flex flex-col items-center gap-0.5 px-5 py-1 text-xs font-semibold no-underline {currentPath ===
				'/'
					? 'text-[#2B59C3]'
					: 'text-[#736C61]'}"
			>
				<Compass class="h-5 w-5" />
				<span>Roadmap</span>
			</a>
			<a
				href="/sketchbook"
				class="flex flex-col items-center gap-0.5 px-5 py-1 text-xs font-semibold no-underline {currentPath.startsWith(
					'/sketchbook'
				)
					? 'text-[#2B59C3]'
					: 'text-[#736C61]'}"
			>
				<BookOpen class="h-5 w-5" />
				<span>Sketchbook</span>
			</a>
		</nav>
	{/if}
</div>
