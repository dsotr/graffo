import { browser } from '$app/environment';
import { getSupabaseClient, isSupabaseConfigured } from '$lib/supabase/client';
import type { Session, User } from '@supabase/supabase-js';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

class AuthStore {
	configured = $state(isSupabaseConfigured());
	loading = $state(false);
	user = $state<User | null>(null);
	session = $state<Session | null>(null);
	allowed = $state<boolean | null>(null);
	syncStatus = $state<SyncStatus>('idle');
	error = $state<string | null>(null);

	private initialized = false;
	private onReadyCallbacks: Array<(userId: string) => void> = [];

	onAuthorized(cb: (userId: string) => void) {
		this.onReadyCallbacks.push(cb);
		if (this.user && this.allowed) {
			cb(this.user.id);
		}
	}

	async init() {
		if (!browser || this.initialized) return;
		this.initialized = true;
		this.configured = isSupabaseConfigured();

		const supabase = getSupabaseClient();
		if (!supabase) return;

		this.loading = true;
		try {
			const { data } = await supabase.auth.getSession();
			await this.applySession(data.session ?? null);

			supabase.auth.onAuthStateChange((_event, nextSession) => {
				void this.applySession(nextSession);
			});
		} catch (err) {
			this.error = err instanceof Error ? err.message : 'Failed to initialize authentication';
		} finally {
			this.loading = false;
		}
	}

	private async applySession(nextSession: Session | null) {
		this.session = nextSession;
		this.user = nextSession?.user ?? null;
		this.error = null;

		if (!this.user) {
			this.allowed = null;
			this.syncStatus = 'idle';
			return;
		}

		const supabase = getSupabaseClient();
		if (!supabase) return;

		const { data, error } = await supabase.rpc('graffo_is_allowed');
		if (error) {
			this.allowed = false;
			this.error = 'Could not verify beta access.';
			return;
		}

		this.allowed = Boolean(data);
		if (this.allowed && this.user) {
			for (const cb of this.onReadyCallbacks) {
				cb(this.user.id);
			}
		}
	}

	async signInWithGoogle() {
		const supabase = getSupabaseClient();
		if (!supabase || !browser) return;
		this.error = null;
		const { error } = await supabase.auth.signInWithOAuth({
			provider: 'google',
			options: {
				redirectTo: window.location.origin
			}
		});
		if (error) {
			this.error = error.message;
		}
	}

	async signOut() {
		const supabase = getSupabaseClient();
		if (!supabase) return;
		await supabase.auth.signOut();
		this.session = null;
		this.user = null;
		this.allowed = null;
		this.syncStatus = 'idle';
	}

	get isAuthorized(): boolean {
		return Boolean(this.user && this.allowed);
	}

	get accessToken(): string | null {
		return this.session?.access_token ?? null;
	}
}

export const authStore = new AuthStore();
