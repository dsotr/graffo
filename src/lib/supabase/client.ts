import { env } from '$env/dynamic/public';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
	return Boolean(env.PUBLIC_SUPABASE_URL?.trim() && env.PUBLIC_SUPABASE_ANON_KEY?.trim());
}

export function getSupabaseClient(): SupabaseClient | null {
	if (!isSupabaseConfigured()) return null;
	if (!cachedClient) {
		cachedClient = createClient(
			env.PUBLIC_SUPABASE_URL!.trim(),
			env.PUBLIC_SUPABASE_ANON_KEY!.trim(),
			{
				auth: {
					persistSession: true,
					autoRefreshToken: true,
					detectSessionInUrl: true
				}
			}
		);
	}
	return cachedClient;
}
