import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function getServiceSupabase(): SupabaseClient | null {
	const url = publicEnv.PUBLIC_SUPABASE_URL?.trim();
	const serviceKey = privateEnv.SUPABASE_SERVICE_ROLE_KEY?.trim();
	if (!url || !serviceKey) return null;

	return createClient(url, serviceKey, {
		auth: {
			persistSession: false,
			autoRefreshToken: false
		}
	});
}

export function getGeminiApiKey(): string | null {
	const key = privateEnv.GEMINI_API_KEY?.trim();
	return key && key.length > 0 ? key : null;
}
