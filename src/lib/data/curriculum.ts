import { ARTIST_CURATED_WORKS } from '$lib/data/artistWorks';
import type {
	ArtistPreset,
	CycleConfig,
	DiagnosticQuestion,
	DrawingMedium,
	Lesson,
	Unit
} from '$lib/types';

export const MEDIUM_OPTIONS: { id: DrawingMedium; label: string; tip: string }[] = [
	{
		id: 'graphite',
		label: 'Graphite Pencil (HB / 2B)',
		tip: 'Best all-rounder for light construction + darker final silhouettes.'
	},
	{
		id: 'ballpoint',
		label: 'Ballpoint Pen',
		tip: 'Zero erasing—forces bold, committed strokes and instant confidence.'
	},
	{
		id: 'charcoal',
		label: 'Charcoal Pencil',
		tip: 'Rich darks and expressive big-shape blocking.'
	},
	{
		id: 'digital-1brush',
		label: 'Single Digital Brush',
		tip: 'One app, one round brush—eliminate tool-switching paralysis.'
	}
];

export const FOCUS_PRESETS: { topic: string; category: string }[] = [
	{ topic: 'Expressive Character Noses', category: 'Characters' },
	{ topic: 'Fantasy Knight Helmets', category: 'Fantasy' },
	{ topic: 'Sports Car Wheels & Hoods', category: 'Vehicles' },
	{ topic: 'Cozy Café Props & Mugs', category: 'Props' },
	{ topic: 'Stylized Hands & Fists', category: 'Anatomy' },
	{ topic: 'Ancient Stone Pillars & Ruins', category: 'Environments' }
];

const RAW_ARTIST_PRESETS: ArtistPreset[] = [
	{
		name: 'Moebius',
		slug: 'moebius',
		processCue: 'Clean ligne claire ink outlines, delicate hatching, and airy open space.',
		imageUrl: '/illustrations/artists/moebius.jpg'
	},
	{
		name: 'Enrique Breccia',
		slug: 'enrique-breccia',
		processCue: 'Sculptural ink chiaroscuro and lush earthy watercolor washes in historical adventure.',
		imageUrl: '/illustrations/artists/enrique-breccia.jpg'
	},
	{
		name: 'Peter Han',
		slug: 'peter-han',
		processCue: 'Direct felt-tip ink dynamic sketching, confident cross-contours, and toned-paper marker values.',
		imageUrl: '/illustrations/artists/peter-han.jpg'
	},
	{
		name: 'Milo Manara',
		slug: 'manara',
		processCue: 'Fluid, lyrical dip-pen contours and classical anatomical grace.',
		imageUrl: '/illustrations/artists/manara.jpg'
	},
	{
		name: 'Frank Miller',
		slug: 'frank-miller',
		processCue: 'Stark pure black-and-white graphic noir with razor-sharp shadow shapes.',
		imageUrl: '/illustrations/artists/frank-miller.jpg'
	},
	{
		name: 'Kim Jung Gi',
		slug: 'kim-jung-gi',
		processCue: 'Dynamic curvilinear perspective and fearless brush-pen construction from memory.',
		imageUrl: '/illustrations/artists/kim-jung-gi.jpg'
	},
	{
		name: 'Mike Mignola',
		slug: 'mike-mignola',
		processCue: 'Angular graphic shadow shapes and bold architectural silhouette economy.',
		imageUrl: '/illustrations/artists/mike-mignola.jpg'
	},
	{
		name: 'Hugo Pratt',
		slug: 'hugo-pratt',
		processCue: 'Economical expressive brush shorthand with crisp black-and-white atmosphere.',
		imageUrl: '/illustrations/artists/hugo-pratt.jpg'
	},
	{
		name: 'Katsuhiro Otomo',
		slug: 'otomo',
		processCue: 'Ultra-precise architectural and mechanical pen construction.',
		imageUrl: '/illustrations/artists/otomo.jpg'
	},
	{
		name: 'Daniel Simon',
		slug: 'daniel-simon',
		processCue: 'Sleek industrial vehicle design with sweeping perspective curves.',
		imageUrl: '/illustrations/artists/daniel-simon.jpg'
	},
	{
		name: 'Studio Ghibli',
		slug: 'studio-ghibli',
		processCue: 'Warm watercolor light paired with solid, gentle pencil structure.',
		imageUrl: '/illustrations/artists/studio-ghibli.jpg'
	},
	{
		name: 'Sergio Toppi',
		slug: 'sergio-toppi',
		processCue: 'Monumental decorative cross-hatching, bold ink drapery, and dramatic white space.',
		imageUrl: '/illustrations/artists/sergio-toppi.jpg'
	},
	{
		name: 'Andrea Pazienza',
		slug: 'andrea-pazienza',
		processCue: 'Electric gestural pen-and-wash energy with expressive exaggeration.',
		imageUrl: '/illustrations/artists/andrea-pazienza.jpg'
	},
	{
		name: 'Syd Mead',
		slug: 'syd-mead',
		processCue: 'Retro-futuristic industrial perspective, gleaming forms, and architectural scale.',
		imageUrl: '/illustrations/artists/syd-mead.jpg'
	},
	{
		name: 'Takehiko Inoue',
		slug: 'takehiko-inoue',
		processCue: 'Expressive sumi-e brush ink and fluid anatomical line weight.',
		imageUrl: '/illustrations/artists/takehiko-inoue.jpg'
	},
	{
		name: 'Frank Frazetta',
		slug: 'frank-frazetta',
		processCue: 'Dynamic heroic silhouettes, painterly brushwork, and dramatic chiaroscuro.',
		imageUrl: '/illustrations/artists/frank-frazetta.jpg'
	},
	{
		name: 'Gipi',
		slug: 'gipi',
		processCue: 'Fragile poetic ink outlines paired with atmospheric watercolor washes.',
		imageUrl: '/illustrations/artists/gipi.jpg'
	},
	{
		name: 'Alphonse Mucha',
		slug: 'alphonse-mucha',
		processCue: 'Flowing Art Nouveau organic rhythms, contour weight, and decorative framing.',
		imageUrl: '/illustrations/artists/alphonse-mucha.jpg'
	},
	{
		name: 'Kentaro Miura',
		slug: 'kentaro-miura',
		processCue: 'Monumental dark-fantasy dip-pen cross-hatching and dense textural depth.',
		imageUrl: '/illustrations/artists/kentaro-miura.jpg'
	},
	{
		name: 'Enki Bilal',
		slug: 'enki-bilal',
		processCue: 'Muted slate-and-ochre pastel chalk brushwork over gritty architectural ink.',
		imageUrl: '/illustrations/artists/enki-bilal.jpg'
	},
	{
		name: 'Norman Rockwell',
		slug: 'norman-rockwell',
		processCue: 'Storytelling composition, expressive gesture, and disciplined value hierarchy.',
		imageUrl: '/illustrations/artists/norman-rockwell.jpg'
	}
];

export const ARTIST_PRESETS: ArtistPreset[] = RAW_ARTIST_PRESETS.map((artist) => ({
	...artist,
	artworks: ARTIST_CURATED_WORKS[artist.slug]?.artworks ?? [],
	studyNotes: ARTIST_CURATED_WORKS[artist.slug]?.studyNotes ?? []
}));

export function findArtistPreset(name: string): ArtistPreset | undefined {
	const needle = name.trim().toLowerCase();
	return ARTIST_PRESETS.find((a) => a.name.toLowerCase() === needle);
}

export function mediumLabel(medium: DrawingMedium): string {
	return MEDIUM_OPTIONS.find((m) => m.id === medium)?.label ?? 'Graphite Pencil';
}

export const DEFAULT_CYCLE: CycleConfig = {
	cycleNumber: 1,
	medium: 'graphite',
	focusTopic: 'Fantasy Knight Helmets',
	artistInspiration: 'Moebius',
	fastTrack: false,
	startedAt: '2026-12-30T00:00:00.000Z'
};

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
	{
		id: 'diag-1',
		prompt: 'When drawing a cylinder in perspective, how should the ellipse minor axis relate to the cylinder spine?',
		diagram: 'ellipse-axis',
		options: [
			{ id: 'a', label: 'Aligned along the cylinder spine (90° to the major axis)' },
			{ id: 'b', label: 'Always strictly vertical on the page' },
			{ id: 'c', label: 'Parallel to the horizon line regardless of tilt' }
		],
		correctOptionId: 'a',
		weight: 1
	},
	{
		id: 'diag-2',
		prompt: 'Look at Box A and Box B. Which box has structurally valid 2-point perspective convergence?',
		diagram: 'box-2pt-error',
		options: [
			{ id: 'a', label: 'Box A — receding edges converge toward the horizon' },
			{ id: 'b', label: 'Box B — back edges expand outward for depth' },
			{ id: 'c', label: 'Both are equally valid in 2-point perspective' }
		],
		correctOptionId: 'a',
		weight: 2
	},
	{
		id: 'diag-3',
		prompt: 'What separates the light side from the core shadow on a lit 3D sphere?',
		diagram: 'sphere-light',
		options: [
			{ id: 'a', label: 'The terminator line where light rays become tangent to the form' },
			{ id: 'b', label: 'The cast shadow edge on the ground plane' },
			{ id: 'c', label: 'The outer silhouette outline of the circle' }
		],
		correctOptionId: 'a',
		weight: 2
	},
	{
		id: 'diag-4',
		prompt: 'In ArtWod’s spiral cycle, how should you study an artist you admire?',
		diagram: 'imagination-rotate',
		options: [
			{ id: 'a', label: 'Take visual notes on their process/shapes, then apply them to your own design' },
			{ id: 'b', label: 'Copy their illustration stroke-for-stroke without analyzing the forms' },
			{ id: 'c', label: 'Skip fundamentals and jump straight to color rendering' }
		],
		correctOptionId: 'a',
		weight: 2
	}
];

/**
 * Builds the 6-Stage ArtWod Spiral Cycle dynamically personalized to the user's
 * chosen medium, micro-focus project, and artist inspiration.
 * Stages are self-paced (2-3 quick pencil workouts each) — not locked to 7 calendar days.
 */
export function buildCycleUnits(cycle: CycleConfig = DEFAULT_CYCLE): Unit[] {
	const focus = cycle.focusTopic.trim() || 'Fantasy Knight Helmets';
	const artist = cycle.artistInspiration.trim() || 'your favorite artist';
	const artistPreset = findArtistPreset(artist);
	const stage5Image = artistPreset?.imageUrl ?? '/illustrations/u6-lighting.jpg';
	const medium = mediumLabel(cycle.medium);

	const allStages: Unit[] = [
		{
			id: 'stage-1-simple-forms',
			number: 1,
			title: 'Intuitive Simple Forms',
			artwodPillar: `Stage 1 · ${medium}`,
			description:
				'Ditch stiff ruler grids. Rotate boxes, cylinders, and spheres intuitively in 1pt & 2pt perspective—even staging them like characters in a mini-scene.',
			accent: 'cobalt',
			illustrationUrl: '/illustrations/u2-structuralization.jpg',
			recommendedStartFor: 'beginner',
			lessons: [
				{
					id: 's1-l1-intuitive-boxes',
					unitId: 'stage-1-simple-forms',
					order: 1,
					title: 'Intuitive Rotating Boxes',
					subtitle: 'Spin the 3D box and sketch 5 freehand rotations with zero rulers.',
					estimatedMinutes: 5,
					xpReward: 45,
					steps: [
						{
							id: 's1-l1-w1',
							kind: 'paper-workout',
							format: 'studio-3d',
							goalTag: 'Live 3D · Intuitive Form',
							title: '5 Freehand Rotating Boxes',
							durationMinutes: 5,
							setsCount: 5,
							form3d: 'box',
							illustrationUrl: '/illustrations/u2-structuralization.jpg',
							diagram: 'box-2pt',
							analyzer: 'perspective-convergence',
							instructions: [
								`Grab your ${medium} only—stick to this one tool for the entire cycle.`,
								'Hit New Angle on the 3D box and draw it intuitively without plotting distant vanishing points.',
								'Draw lightly through the hidden back corner (toggle X-Ray to check!) and repeat 5 times.'
							],
							checklist: [
								'Drawn intuitively without a ruler or rigid perspective grid',
								'Receding edge pairs narrow gently (none fan outward)',
								'Hidden x-ray back corner makes every box feel solid'
							]
						}
					]
				},
				{
					id: 's1-l2-cylinders-scene',
					unitId: 'stage-1-simple-forms',
					order: 2,
					title: 'Forms as Characters in a Scene',
					subtitle: 'Stage boxes & cylinders interacting on one ground plane.',
					estimatedMinutes: 6,
					xpReward: 55,
					steps: [
						{
							id: 's1-l2-w1',
							kind: 'paper-workout',
							format: 'studio-3d',
							goalTag: 'Live 3D · Spatial Play',
							title: 'Mini-Scene with Primitives',
							durationMinutes: 6,
							setsCount: 3,
							form3d: 'cylinder',
							illustrationUrl: '/illustrations/u1-lines-planes.jpg',
							diagram: 'cylinder-3d',
							analyzer: 'ellipse-accuracy',
							instructions: [
								'Rotate the 3D cylinder to feel how its ellipses widen further from the horizon.',
								'Sketch a playful mini-scene on paper where 3 boxes and 3 cylinders act like characters (tall hero, leaning sidekick, resting block) sharing one horizon line.',
								'Keep it loose and intuitive—zero details, pure 3D presence.'
							],
							checklist: [
								'All primitives share a believable eye level / ground plane',
								'Cylinder ellipses align cleanly to their tilted center spines',
								'Foreground forms overlap background forms clearly'
							]
						}
					]
				}
			]
		},
		{
			id: 'stage-2-manipulation',
			number: 2,
			title: 'Playful Form Manipulation',
			artwodPillar: 'Stage 2 · Stretch, Carve & Design',
			description:
				'Have fun with simple forms: warp, taper, bend, and carve primitives—and use Big–Medium–Small proportions to make a simple cylinder look iconic.',
			accent: 'ochre',
			illustrationUrl: '/illustrations/u3-manipulation.jpg',
			recommendedStartFor: 'beginner',
			lessons: [
				{
					id: 's2-l1-warp-bend',
					unitId: 'stage-2-manipulation',
					order: 1,
					title: 'Warp, Taper & Bend',
					subtitle: 'Turn rigid cylinders into expressive bent & tapered silhouettes.',
					estimatedMinutes: 5,
					xpReward: 50,
					steps: [
						{
							id: 's2-l1-w1',
							kind: 'paper-workout',
							format: 'studio-3d',
							goalTag: 'Live 3D · Manipulation',
							title: '4 Expressive Bent Tubes',
							durationMinutes: 5,
							setsCount: 4,
							form3d: 'taper-tube',
							illustrationUrl: '/illustrations/u3-manipulation.jpg',
							diagram: 'taper-bend',
							analyzer: 'proportion-bounds',
							instructions: [
								'Rotate the 3D tapered tube to see how cross-section ellipses stay perpendicular to the curved spine.',
								'Draw 4 playful warped/bent tubes on paper—make one chunky, one whip-thin, and one twisting toward you.',
								'Add 2–3 wrapping contour rings to sell the bend.'
							],
							checklist: [
								'Every tube starts from a confident curved spine',
								'Ellipses smoothly taper without sudden pinching',
								'Overlaps clearly tell which end points toward the viewer'
							]
						}
					]
				},
				{
					id: 's2-l2-design-pillar',
					unitId: 'stage-2-manipulation',
					order: 2,
					title: 'Make a Cylinder Interesting (B–M–S)',
					subtitle: 'Design 3 cool pillars or props using Big–Medium–Small contrast.',
					estimatedMinutes: 6,
					xpReward: 60,
					steps: [
						{
							id: 's2-l2-w1',
							kind: 'paper-workout',
							format: 'studio-3d',
							goalTag: 'Design Thinking · Paper',
							title: '3 Designed Pillars / Blocks',
							durationMinutes: 6,
							setsCount: 3,
							form3d: 'carved-block',
							illustrationUrl: '/illustrations/u3-manipulation.jpg',
							diagram: 'carve-round',
							analyzer: 'perspective-convergence',
							instructions: [
								'Use the 3D carved block for perspective cues, then invent 3 distinct pillar or prop designs on paper using ONLY stacked/carved boxes and cylinders.',
								'Apply Big–Medium–Small ratios (avoid equal 50/50 splits!) so each silhouette looks intentionally designed.',
								'Keep carved inner notches aligned to the parent form’s perspective.'
							],
							checklist: [
								'Each design has clear Big, Medium, and Small shape contrast',
								'Carved recesses obey the same perspective as the main block',
								'All 3 designs have noticeably different silhouettes'
							]
						}
					]
				}
			]
		},
		{
			id: 'stage-3-observation',
			number: 3,
			title: 'Real-World Deconstruction',
			artwodPillar: 'Stage 3 · Observe & Simplify',
			description:
				'Look at objects right on your desk or around the room. Throw rendering and color out the window—distill real things into Stage 1–2 forms.',
			accent: 'sage',
			illustrationUrl: '/illustrations/u5-combinations.jpg',
			recommendedStartFor: 'intermediate',
			lessons: [
				{
					id: 's3-l1-desk-object',
					unitId: 'stage-3-observation',
					order: 1,
					title: 'Deconstruct a Desk Object',
					subtitle: 'Pick a mug, sharpener, bottle, or lamp near you and break it into 3D primitives.',
					estimatedMinutes: 6,
					xpReward: 55,
					steps: [
						{
							id: 's3-l1-w1',
							kind: 'paper-workout',
							format: 'studio-3d',
							goalTag: 'Observation · Zero Detail',
							title: 'Real Object → Simple Forms',
							durationMinutes: 6,
							setsCount: 2,
							form3d: 'mug',
							illustrationUrl: '/illustrations/u5-combinations.jpg',
							diagram: 'form-combo-mug',
							analyzer: 'proportion-bounds',
							instructions: [
								'Grab any real object within arm’s reach (mug, stapler, headphones, sharpener) and place it on your desk.',
								'Ignore logos, color, and surface texture completely. Distill it into boxes, cylinders, and bent tubes with clean intersection seams.',
								'Turn the object 60° on your desk and deconstruct it a second time from the new angle.'
							],
							checklist: [
								'Zero surface rendering—pure 3D primitive construction',
								'Attachment seams wrap cleanly onto the parent form',
								'Second angle keeps the exact same proportions as the first'
							]
						}
					]
				},
				{
					id: 's3-l2-organic-observation',
					unitId: 'stage-3-observation',
					order: 2,
					title: 'Deconstruct an Organic Subject',
					subtitle: 'Simplify a fruit, plant, shoe, or pet photo into wrapped soft volumes.',
					estimatedMinutes: 6,
					xpReward: 60,
					steps: [
						{
							id: 's3-l2-w1',
							kind: 'paper-workout',
							format: 'guided-stages',
							goalTag: '3-Stage Observation',
							title: 'Organic Form Simplification',
							durationMinutes: 6,
							illustrationUrl: '/illustrations/u4-organic.jpg',
							diagram: 'organic-bean',
							analyzer: 'proportion-bounds',
							instructions: [
								'Observe a soft organic object (fruit, shoe, pillow, or animal photo) and reduce it to 1–3 overlapping 3D volumes.'
							],
							stages: [
								{
									label: '1 · Big Gesture Mass',
									instruction: 'Block the largest 1–2 soft volumes lightly, capturing tilt and stretch vs. pinch.',
									pencilTip: 'Squint at the object so small details disappear.'
								},
								{
									label: '2 · Center & Contours',
									instruction: 'Wrap a center-front line and 2–3 contour rings to lock the 3D angle.',
									pencilTip: 'Hook contour lines subtly around the outer edge.'
								},
								{
									label: '3 · Clean Overlaps',
									instruction: 'Darken only the T-intersections and outer silhouette—stop before shading.',
									pencilTip: 'If it reads clearly in 3D with just lines, you nailed Stage 3.'
								}
							],
							checklist: [
								'Reduced to 1–3 clear overlapping 3D volumes',
								'Wrapping contours prove the object’s tilt in space',
								'Resisted the urge to render texture or color'
							]
						}
					]
				}
			]
		},
		{
			id: 'stage-4-micro-focus',
			number: 4,
			title: `Micro-Focus: ${focus}`,
			artwodPillar: 'Stage 4 · Deep Technical Study',
			description: `Laser-focus on ONE specific slice of your dream goal—${focus}. Simplify it with Stage 1–2 forms first, then study its real technical structure & proportions.`,
			accent: 'coral',
			illustrationUrl: '/illustrations/u7-imagination.jpg',
			recommendedStartFor: 'intermediate',
			lessons: [
				{
					id: 's4-l1-simplify-focus',
					unitId: 'stage-4-micro-focus',
					order: 1,
					title: `Simplify ${focus}`,
					subtitle: 'Break your chosen micro-focus down into pure manipulated boxes, wedges, and cylinders.',
					estimatedMinutes: 7,
					xpReward: 65,
					steps: [
						{
							id: 's4-l1-w1',
							kind: 'paper-workout',
							format: 'guided-stages',
							goalTag: `Cycle #${cycle.cycleNumber} · Micro-Focus`,
							title: `Primitive Breakdown: ${focus}`,
							durationMinutes: 7,
							illustrationUrl: '/illustrations/u7-imagination.jpg',
							diagram: 'head-loomis-box',
							analyzer: 'proportion-bounds',
							instructions: [
								`Pull up 2–3 real-world photo references of ${focus} and simplify them into Stage 1–2 primitives.`
							],
							stages: [
								{
									label: '1 · Enclosing Primitive',
									instruction: `Fit ${focus} inside the simplest possible box, wedge, or cylinder in 3/4 view.`,
									pencilTip: 'Don’t draw the whole character/scene—ONLY this micro-focus.'
								},
								{
									label: '2 · Major Sub-Forms',
									instruction: `Carve or attach the 2–3 key secondary planes/volumes that define ${focus}.`,
									pencilTip: 'Check height-to-width ratios carefully against your reference.'
								},
								{
									label: '3 · Technical Callouts',
									instruction: 'Write 2 tiny margin notes on your paper about the proportions or landmark angles you discovered.',
									pencilTip: 'Short visual notes make technical structure stick permanently.'
								}
							],
							checklist: [
								`Stayed laser-focused solely on ${focus} (no distractions)`,
								'Underlying primitive structure reads cleanly before details',
								'Jotted down at least 1–2 proportion or plane landmarks on the page'
							]
						}
					]
				},
				{
					id: 's4-l2-angles-focus',
					unitId: 'stage-4-micro-focus',
					order: 2,
					title: `3 Angles of ${focus}`,
					subtitle: 'Study front, side, and 3/4 views to lock the 3D blueprint in your head.',
					estimatedMinutes: 7,
					xpReward: 70,
					steps: [
						{
							id: 's4-l2-w1',
							kind: 'paper-workout',
							format: 'studio-3d',
							goalTag: 'Technical Turnaround',
							title: `3-Angle Study: ${focus}`,
							durationMinutes: 7,
							setsCount: 3,
							form3d: 'head-mannequin',
							illustrationUrl: '/illustrations/u7-imagination.jpg',
							diagram: 'head-loomis-box',
							analyzer: 'proportion-bounds',
							instructions: [
								'Use the 3D mannequin to test dramatic camera tilts (low angle, eye level, high 3/4).',
								`Draw ${focus} from 3 distinct angles on one sheet, keeping key landmarks aligned across all three views.`,
								'Keep construction lines visible so you can spot any structural weak points immediately.'
							],
							checklist: [
								'All 3 angles clearly depict the same 3D structure',
								'Major plane changes stay consistent across front, side, and 3/4 views',
								'Drawn cleanly with your single cycle medium'
							]
						}
					]
				}
			]
		},
		{
			id: 'stage-5-emulation',
			number: 5,
			title: `Artist Emulation: ${artist}`,
			artwodPillar: 'Stage 5 · Visual Notes, Not Copies',
			description: `Study how ${artist} simplifies shapes, controls line weight, and groups shadows. Take visual notes—then apply their process to your own ${focus}.`,
			accent: 'cobalt',
			illustrationUrl: stage5Image,
			recommendedStartFor: 'advanced',
			lessons: [
				{
					id: 's5-l1-visual-notes',
					unitId: 'stage-5-emulation',
					order: 1,
					title: `Visual Notes on ${artist}`,
					subtitle: 'Analyze their shape language, line weight, and value grouping without copying 1:1.',
					estimatedMinutes: 6,
					xpReward: 65,
					steps: [
						{
							id: 's5-l1-w1',
							kind: 'paper-workout',
							format: 'guided-stages',
							goalTag: 'Process Analysis · Paper',
							title: `Style Breakdown Page: ${artist}`,
							durationMinutes: 6,
							illustrationUrl: stage5Image,
							diagram: 'value-scale',
							analyzer: 'value-distribution',
							instructions: [
								`Open 2–3 artworks by ${artist} and fill half a sketchbook page with analytical visual notes—NOT a stroke-for-stroke copy.`
							],
							stages: [
								{
									label: '1 · Shape Language',
									instruction: `Notice how ${artist} uses straights vs. curves and Big–Medium–Small shapes. Sketch 3 tiny thumbnail shapes.`,
									pencilTip: 'Look for repeated rhythms—sharp corners vs. flowing arcs.'
								},
								{
									label: '2 · Line & Shadow Grouping',
									instruction: `Where does ${artist} put thick dark accents, and where do they leave clean open light? Note their 2-value shadow pattern.`,
									pencilTip: 'Squint at their work to see the pure dark vs. light graphic design.'
								},
								{
									label: '3 · 3 Process Takeaways',
									instruction: 'Write 3 bullet cues in your sketchbook margin that you will apply in the next exercise.',
									pencilTip: 'Example: "Heavy shadow on underside + sharp straight outer bevels."'
								}
							],
							checklist: [
								'Focused on analytical visual notes rather than copying an image 1:1',
								'Identified concrete shape-language or line-weight habits',
								'Wrote 3 clear takeaways to apply to your own drawing'
							]
						}
					]
				},
				{
					id: 's5-l2-emulate-focus',
					unitId: 'stage-5-emulation',
					order: 2,
					title: `Emulate ${artist} on ${focus}`,
					subtitle: `Apply your visual notes to draw your own original ${focus} in their process.`,
					estimatedMinutes: 8,
					xpReward: 75,
					steps: [
						{
							id: 's5-l2-w1',
							kind: 'paper-workout',
							format: 'studio-3d',
							goalTag: 'Applied Emulation',
							title: `Your ${focus} × ${artist} Process`,
							durationMinutes: 8,
							form3d: 'sphere-lit',
							illustrationUrl: '/illustrations/u6-lighting.jpg',
							diagram: 'sphere-light',
							analyzer: 'value-distribution',
							instructions: [
								'Use the 3D Light Studio to pick a crisp directional light angle for your study.',
								`Construct your own ${focus} using your Stage 4 technical blueprint—then finish the line weight and shadow grouping using your ${artist} visual notes.`,
								'Keep your light family and shadow family cleanly separated.'
							],
							checklist: [
								`Solid Stage 4 3D construction underneath the ${artist}-inspired finish`,
								'Applied at least 2 of your visual notes (shape rhythm, line weight, or shadow grouping)',
								'Clean separation between light and shadow families'
							]
						}
					]
				}
			]
		},
		{
			id: 'stage-6-imagination',
			number: 6,
			title: `Imagination Project: ${focus}`,
			artwodPillar: `Stage 6 · Cycle #${cycle.cycleNumber} Finale`,
			description: `Put away references and prove your new skill! Rotate ${focus} in your mind and create a concrete original piece from imagination—then start Cycle #${cycle.cycleNumber + 1}.`,
			accent: 'ochre',
			illustrationUrl: '/illustrations/u7-imagination.jpg',
			recommendedStartFor: 'advanced',
			lessons: [
				{
					id: 's6-l1-memory-rotation',
					unitId: 'stage-6-imagination',
					order: 1,
					title: 'Memory & Rotation Warm-Up',
					subtitle: 'Study a 3D form, hide it behind the curtain, and redraw it rotated 45°.',
					estimatedMinutes: 6,
					xpReward: 70,
					steps: [
						{
							id: 's6-l1-w1',
							kind: 'paper-workout',
							format: 'memory-rotation',
							goalTag: 'Imagination Activation',
							title: 'Study → Hide → Redraw Rotated 45°',
							durationMinutes: 6,
							memoryStudySeconds: 20,
							form3d: 'carved-block',
							illustrationUrl: '/illustrations/u7-imagination.jpg',
							diagram: 'imagination-rotate',
							analyzer: 'proportion-bounds',
							instructions: [
								'Inspect the 3D form for 20 seconds and memorize its primitive proportions.',
								'Click "Hide Reference & Draw from Memory" so you cannot copy 2D outlines.',
								'Reconstruct the form on paper rotated ~45° to a new angle, then click Reveal to check your 3D mental model!'
							],
							checklist: [
								'Kept proportions steady after rotating in your head',
								'Invented hidden side planes consistently in perspective',
								'Warm-up unlocked spatial confidence for the final project'
							]
						}
					]
				},
				{
					id: 's6-l2-cycle-project',
					unitId: 'stage-6-imagination',
					order: 2,
					title: `Cycle #${cycle.cycleNumber} Project: ${focus}`,
					subtitle: `Your concrete Cycle Finale—design 2–3 original variations of ${focus} purely from imagination.`,
					estimatedMinutes: 10,
					xpReward: 130,
					isCapstone: true,
					steps: [
						{
							id: 's6-l2-w1',
							kind: 'paper-workout',
							format: 'capstone',
							goalTag: `Cycle #${cycle.cycleNumber} Capstone Project`,
							title: `Original ${focus} from Imagination`,
							durationMinutes: 10,
							illustrationUrl: '/illustrations/u7-imagination.jpg',
							diagram: 'imagination-rotate',
							analyzer: 'capstone-ai',
							isCapstone: true,
							instructions: [
								`Close all reference tabs! Using only your ${medium}, design 2–3 original variations (or one hero piece) of ${focus} from an imagined 3/4 angle.`,
								'Work in clean stages: 1) Intuitive 3D primitives → 2) Playful manipulation & Big–Medium–Small → 3) Stage 4 technical structure → 4) Confident line weight & 2-value shadow pass.',
								'Snap your finished sheet to archive this Cycle Project in your Sketchbook Portfolio!'
							],
							checklist: [
								'Drawn purely from imagination using solid 3D construction',
								`Shows clear skill jump compared to the start of Cycle #${cycle.cycleNumber}`,
								'Clean silhouette, readable perspective, and confident pencil finish'
							]
						}
					]
				}
			]
		}
	];

	return cycle.fastTrack ? allStages.slice(2) : allStages;
}

export const CURRICULUM_UNITS: Unit[] = buildCycleUnits(DEFAULT_CYCLE);

export function getAllLessons(units: Unit[] = CURRICULUM_UNITS): Lesson[] {
	return units.flatMap((unit) => unit.lessons);
}

export function getUnitById(unitId: string, units: Unit[] = CURRICULUM_UNITS): Unit | undefined {
	return units.find((u) => u.id === unitId);
}

export function getLessonById(
	lessonId: string,
	units: Unit[] = CURRICULUM_UNITS
): { unit: Unit; lesson: Lesson } | undefined {
	for (const unit of units) {
		const lesson = unit.lessons.find((l) => l.id === lessonId);
		if (lesson) return { unit, lesson };
	}
	return undefined;
}
