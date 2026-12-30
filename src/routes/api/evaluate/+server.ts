import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getGeminiApiKey, getServiceSupabase } from '$lib/supabase/server';

const DAILY_LIMIT = 10;
const GEMINI_MODEL = 'gemini-2.5-flash';

export interface AiCritiqueResponse {
	score: number;
	summary: string;
	strengths: string[];
	improvements: string[];
	nextStep: string;
}

interface EvaluatePayload {
	imageDataUrl?: string;
	lessonTitle?: string;
	prompt?: string;
	drillType?: string;
	checklist?: string[];
	cycleFocus?: string;
	artistInspiration?: string;
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
	const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
	if (!match) return null;
	return { mimeType: match[1], base64: match[2] };
}

function todayUtcIso(): string {
	return new Date().toISOString().slice(0, 10);
}

export const POST: RequestHandler = async ({ request }) => {
	const supabase = getServiceSupabase();
	const geminiKey = getGeminiApiKey();

	if (!supabase || !geminiKey) {
		return json(
			{ error: 'AI critique is not configured on this server yet.' },
			{ status: 503 }
		);
	}

	const authHeader = request.headers.get('authorization') ?? '';
	const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
	if (!token) {
		return json({ error: 'Sign in required for AI critique.' }, { status: 401 });
	}

	// Verify Supabase JWT
	const { data: userData, error: userErr } = await supabase.auth.getUser(token);
	if (userErr || !userData.user?.email) {
		return json({ error: 'Invalid or expired session.' }, { status: 401 });
	}

	const userId = userData.user.id;
	const userEmail = userData.user.email.toLowerCase();

	// Verify closed-beta allow-list
	const { data: allowedRow } = await supabase
		.from('graffo_allowed_users')
		.select('email')
		.ilike('email', userEmail)
		.maybeSingle();

	if (!allowedRow) {
		return json({ error: 'Closed beta access required for AI critique.' }, { status: 403 });
	}

	// Check per-user daily quota
	const today = todayUtcIso();
	const { data: usageRow } = await supabase
		.from('graffo_ai_usage_daily')
		.select('count')
		.eq('user_id', userId)
		.eq('usage_date', today)
		.maybeSingle();

	const usedToday = usageRow?.count ?? 0;
	if (usedToday >= DAILY_LIMIT) {
		return json(
			{
				error: `Daily AI critique limit (${DAILY_LIMIT}/day) reached. Try again tomorrow.`,
				remainingToday: 0,
				dailyLimit: DAILY_LIMIT
			},
			{ status: 429 }
		);
	}

	// Parse request payload
	let body: EvaluatePayload;
	try {
		body = (await request.json()) as EvaluatePayload;
	} catch {
		return json({ error: 'Invalid JSON payload.' }, { status: 400 });
	}

	if (!body.imageDataUrl) {
		return json({ error: 'Missing imageDataUrl.' }, { status: 400 });
	}

	const parsed = parseDataUrl(body.imageDataUrl);
	if (!parsed || parsed.base64.length > 5_000_000) {
		return json({ error: 'Invalid or oversized image.' }, { status: 400 });
	}

	const systemInstruction = [
		'You are a concise, encouraging ArtWod-style drawing coach evaluating a student photo of a paper sketch.',
		'Prioritize 3D form construction, perspective convergence, silhouette clarity, proportions, and value grouping over surface polish.',
		'Return strictly valid JSON with keys:',
		'- score: integer from 40 to 100',
		'- summary: 1 crisp sentence summarizing the drawing',
		'- strengths: array of 2 short concrete observations of what works well',
		'- improvements: array of 2 short structural areas to improve',
		'- nextStep: 1 specific 5-minute drill to do on the next page'
	].join('\n');

	const userPrompt = [
		`Lesson: ${body.lessonTitle ?? 'Drawing practice'}`,
		body.cycleFocus ? `Cycle micro-focus: ${body.cycleFocus}` : '',
		body.artistInspiration ? `Artist study inspiration: ${body.artistInspiration}` : '',
		body.prompt ? `Assignment: ${body.prompt}` : '',
		body.checklist?.length ? `Self-check goals: ${body.checklist.join('; ')}` : ''
	]
		.filter(Boolean)
		.join('\n');

	try {
		const geminiRes = await fetch(
			`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(geminiKey)}`,
			{
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					systemInstruction: { parts: [{ text: systemInstruction }] },
					contents: [
						{
							role: 'user',
							parts: [
								{ text: userPrompt },
								{ inlineData: { mimeType: parsed.mimeType, data: parsed.base64 } }
							]
						}
					],
					generationConfig: {
						responseMimeType: 'application/json',
						temperature: 0.3,
						maxOutputTokens: 512
					}
				})
			}
		);

		if (!geminiRes.ok) {
			return json({ error: 'Vision model request failed. Try again shortly.' }, { status: 502 });
		}

		const geminiJson = (await geminiRes.json()) as {
			candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
		};
		const rawText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
		const parsedCritique = JSON.parse(rawText) as Partial<AiCritiqueResponse>;

		const evaluation: AiCritiqueResponse = {
			score: Math.min(100, Math.max(40, Math.round(Number(parsedCritique.score) || 75))),
			summary:
				typeof parsedCritique.summary === 'string' && parsedCritique.summary.trim()
					? parsedCritique.summary.trim()
					: 'Solid structural effort on paper.',
			strengths: Array.isArray(parsedCritique.strengths)
				? parsedCritique.strengths.filter((s): s is string => typeof s === 'string').slice(0, 3)
				: [],
			improvements: Array.isArray(parsedCritique.improvements)
				? parsedCritique.improvements.filter((s): s is string => typeof s === 'string').slice(0, 3)
				: [],
			nextStep:
				typeof parsedCritique.nextStep === 'string' && parsedCritique.nextStep.trim()
					? parsedCritique.nextStep.trim()
					: 'Redraw the same subject 20% faster focusing on the largest 3D masses first.'
		};

		// Increment daily usage counter
		await supabase.from('graffo_ai_usage_daily').upsert(
			{
				user_id: userId,
				usage_date: today,
				count: usedToday + 1
			},
			{ onConflict: 'user_id,usage_date' }
		);

		return json({
			evaluation,
			remainingToday: Math.max(0, DAILY_LIMIT - (usedToday + 1)),
			dailyLimit: DAILY_LIMIT
		});
	} catch {
		return json({ error: 'Could not parse AI critique response.' }, { status: 502 });
	}
};
