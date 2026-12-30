import type { ArtistArtwork } from '$lib/types';

export interface ArtistCuratedMeta {
	artworks: ArtistArtwork[];
	studyNotes: string[];
}

export const ARTIST_CURATED_WORKS: Record<string, ArtistCuratedMeta> = {
	moebius: {
		artworks: [
			{
				url: 'https://i.redd.it/r1qe6jvbruu71.jpg',
				caption: 'Crystal monument and sky: fine parallel hatching and crisp geometric planes'
			},
			{
				url: 'https://seattleartistleague.com/wp-content/uploads/2020/08/Jean-Giraud2-2000x1430.jpg',
				caption: 'Clean ligne claire outlines paired with open pastel color fields'
			},
			{
				url: 'https://diterlizzi.com/home/wp-content/uploads/2012/03/Chap34.jpg',
				caption: 'Hovering craft and desert stippling: weightless silhouette and cast shadow'
			},
			{
				url: 'https://www.liberdistri.com/img/p/1/2/8/5/9/12859.jpg',
				caption: 'Arzach study: expansive negative space framing one tiny focal rider'
			},
			{
				url: 'https://cdn.prod.website-files.com/655b88560f63bd649e49c511/66b65ffc4671e4187b1086ec_6650e486f2224b5d97971301_Art_of_Jean_Giraud_Moebius_1.jpeg',
				caption: 'Sci-fi architecture: layered depth planes built from crisp uniform ink lines'
			},
			{
				url: 'https://res.cloudinary.com/cook-becker/image/fetch/q_auto:best,f_auto,w_1920,g_center/https://candb.com/site/candb/images/article/Moebiushome.jpg',
				caption: 'Floating city horizon: delicate mechanical detail balanced by calm sky'
			},
			{
				url: 'https://i.redd.it/wc18whzbruu71.jpg',
				caption: 'Botanical alien forms: organic contour rhythm with minimal cross-hatching'
			},
			{
				url: 'https://www.liberdistri.com/img/p/1/2/8/6/3/12863.jpg',
				caption: 'Character costume sheet: clean drapery folds and effortless silhouette clarity'
			}
		],
		studyNotes: [
			'Keep outer contours even and crisp; reserve hatching for small directional clusters.',
			'Leave large calm empty areas so detailed focal shapes breathe.',
			'Use stippling and short parallel ticks to suggest texture without heavy black fills.'
		]
	},
	'enrique-breccia': {
		artworks: [
			{
				url: 'https://imageapi.cambiaste.com/api/lotto/immagine/188161.jpg',
				caption: 'Lope de Aguirre: atmospheric jungle depth built from stark foreground silhouettes and warm washes'
			},
			{
				url: 'https://acdn-us.mitiendanube.com/stores/002/578/414/products/lopedeaguirre-a-21798bce1f20111aa717337884518346-640-0.webp',
				caption: 'Lope de Aguirre (La Aventura): weathered wooden riverboat perspective paired with rugged character planes'
			},
			{
				url: 'https://cloud10.todocoleccion.online/comics/tc/2023/02/02/23/390199414_483587134_tcimg_440F7946.jpg',
				caption: 'Lope de Aguirre: sculptural face planes, heavy cast shadows under hats, and bold expression'
			},
			{
				url: 'https://media.mutualart.com/Images/2018_12/03/04/043235439/f7498a61-eec7-41c9-bb43-5ebed4f4e343_570.Jpeg',
				caption: 'Lope de Aguirre: dramatic chiaroscuro close-ups emerging from deep black ink shadows'
			},
			{
				url: 'https://api.finarte.it/api/lotto/immagine/123171',
				caption: 'Alvar Mayor (1970s original ink): crisp black-and-white contrast and monumental cliff scale'
			},
			{
				url: 'https://api.finarte.it/api/lotto/immagine/155243',
				caption: 'Alvar Mayor original page: fearless ink spotting and dynamic diagonal action staging'
			},
			{
				url: 'https://parigibooks.cdn.bibliopolis.com/pictures/27566.jpg?auto=webp&v=1469161508',
				caption: 'Alvar Mayor (La leggenda di Eldorado): iconic dark foreground silhouettes against a luminous sky'
			},
			{
				url: 'https://altercomics.net/wp-content/uploads/2026/09/Producto-824x1030.jpeg',
				caption: 'Alvar Mayor watercolor study: sweeping cloak volume and warm-vs-cool color harmony'
			},
			{
				url: 'https://media.mutualart.com/Images/2022_04/13/13/130716884/9438fcb1-6b0f-4f68-b8e5-9e13a0f18eb3_570.Jpeg',
				caption: 'Swamp Thing original ink: dense organic creature forms framed by razor-black gutters'
			},
			{
				url: 'https://media.mutualart.com/Images/2022_10/03/14/144951427/enrique-breccia-tex---capitan-jack-P3ORA-570.Jpeg',
				caption: 'Tex (Capitan Jack): crisp western chiaroscuro and expressive directional pen hatching'
			}
		],
		studyNotes: [
			'Carve rugged facial planes with strong cast shadows under brows, noses, and hat brims.',
			'Anchor lush watercolor washes with decisive, graphic black ink silhouettes in the foreground.',
			'Contrast crowded textural terrain (jungle, timber, stone) against bright open sky shapes.'
		]
	},
	'peter-han': {
		artworks: [
			{
				url: 'https://www.liberdistri.com/img/p/3/8/0/5/3805.jpg',
				caption: 'Dynamic Bible: drawing through rock fish and chimp skull using simple 3D volumes'
			},
			{
				url: 'https://www.liberdistri.com/img/p/3/8/0/6/3806.jpg',
				caption: 'Form intersections: combining boxes, cylinders, cones, and spheres cleanly in space'
			},
			{
				url: 'https://www.liberdistri.com/img/p/3/8/0/7/3807.jpg',
				caption: '3D ribbons and directional arrows: wrapping planes through perspective space'
			},
			{
				url: 'https://www.liberdistri.com/img/p/3/8/0/8/3808.jpg',
				caption: '4-point and 5-point perspective: locking classic car ellipses onto curved grids'
			},
			{
				url: 'https://www.liberdistri.com/img/p/3/8/0/9/3809.jpg',
				caption: 'Rendering surfaces: sharp glossy reflection edges vs. soft matte shadow transitions'
			},
			{
				url: 'https://www.liberdistri.com/img/p/1/9/6/6/8/19668.jpg',
				caption: 'Animal anatomy study: simplifying skulls and skeletons into structural building blocks'
			},
			{
				url: 'https://www.liberdistri.com/img/p/1/9/6/6/4/19664.jpg',
				caption: 'From simple blocks to complex scene: building a tank and street from isometric boxes'
			},
			{
				url: 'https://www.liberdistri.com/img/ybc_blog/post/thumb/1-2026-02-27-Actu-LD---Preco-Dynamic-bible.jpg',
				caption: 'Dynamic Bible study sheets: insect proportions, vehicle forms, and direct ink mileage'
			},
			{
				url: 'https://i.ytimg.com/vi/Ik362zDRzmw/sddefault.jpg',
				caption: 'Direct felt-tip ink sketching: confident contour weight and drapery rhythm without erasing'
			}
		],
		studyNotes: [
			'Draw straight in felt-tip pen with zero erasing so every construction stroke is deliberate.',
			'Always draw through hidden back edges and wrap cross-contours around every 3D volume.',
			'Push stronger line weight and contrast on foreground overlaps to separate depth instantly.'
		]
	},
	manara: {
		artworks: [
			{
				url: 'https://worldcomicbookreview.com/wp-content/uploads/2025/01/image-10.jpg',
				caption: 'Caravaggio: monumental Renaissance perspective and fluid figure staging'
			},
			{
				url: 'https://the-comics-journal.sfo3.digitaloceanspaces.com/wp-content/uploads/2026/03/IMG_1781-720x954.jpeg',
				caption: 'Studio workshop: graceful dip-pen contour economy and hand gestures'
			},
			{
				url: 'https://the-comics-journal.sfo3.digitaloceanspaces.com/wp-content/uploads/2026/03/IMG_1783-720x977.jpeg',
				caption: 'Historical Rome street scene: clean architectural depth behind fluid figures'
			},
			{
				url: 'https://the-comics-journal.sfo3.digitaloceanspaces.com/wp-content/uploads/2026/03/IMG_1775-720x977.jpeg',
				caption: 'Dynamic tavern composition: expressive posture and crisp ink drapery'
			},
			{
				url: 'https://theslingsandarrows.com/wp-content/uploads/2020/04/Caravaggio-int-scaled.jpg',
				caption: 'Caravaggio interior spread: theatrical lighting balanced with clean contours'
			},
			{
				url: 'https://cdn.sanity.io/images/cxgd3urn/production/4485318d9d92e087fa1b831dfcfb0e21b506dfb5-793x700.jpg?rect=51,142,693,416&w=1200&h=720&q=85&fit=crop&auto=format',
				caption: 'Painterly chiaroscuro balanced with razor-clean Italian ink linework'
			},
			{
				url: 'https://cdn.ecommercedns.uk/files/4/247674/7/59735077/mmtheape-l.jpg',
				caption: 'The Ape: rhythmic drapery lines and dynamic anatomical silhouette'
			},
			{
				url: 'https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1747358335i/220642341.jpg',
				caption: 'Editorial cover composition: sweeping diagonal rhythm and clean line weight'
			},
			{
				url: 'https://www.fantagraphics.com/cdn/shop/files/Caravaggio_MiloManara_Book2_3D_800x.jpg?v=1733950000',
				caption: 'Caravaggio Vol. 2: dramatic spotlight contrast with delicate pen detail'
			}
		],
		studyNotes: [
			'Draw long, uninterrupted, tapering contour lines that describe anatomy with minimal ink.',
			'Contrast crisp foreground figure contours against softer atmospheric architectural backgrounds.',
			'Pay special attention to expressive hand silhouettes and flowing cloth folds.'
		]
	},
	'frank-miller': {
		artworks: [
			{
				url: 'https://parigibooks.cdn.bibliopolis.com/pictures/35579.jpg?auto=webp&v=1669935169',
				caption: 'Sin City original splash: stark pure black and white with zero gray midtones'
			},
			{
				url: 'https://www.illustrationhistory.org/images/uploads/Sin2.jpg',
				caption: 'Diagonal white rain slashes carving a figure purely out of black ink'
			},
			{
				url: 'https://media.artsper.com/artwork/1737114_1_m.jpg',
				caption: 'Marv in snow: graphic negative-space storytelling'
			},
			{
				url: 'https://smbhax.com/stuff/121017e17d109thresh.png',
				caption: 'High-contrast portrait: single shadow plane defines the entire 3D face'
			},
			{
				url: 'https://www.abramsbooks.com/cover_images/8/9781419776618_s3.jpg',
				caption: 'Iconic graphic silhouette: bold angular ink strokes and stark white space'
			},
			{
				url: 'https://i0.wp.com/www.printmag.com/wp-content/uploads/2017/12/2a34d8_1c72ca6353034394a041b3453f9e5937mv2.jpg?resize=800%2C1699&quality=89&ssl=1',
				caption: 'Vertical noir staging: dramatic spotlight framing and geometric shadows'
			},
			{
				url: 'https://the-comics-journal.sfo3.digitaloceanspaces.com/wp-content/uploads/2026/09/IMG_8941-768x1138.jpeg',
				caption: 'Expressive brush energy: chunky angular anatomy and kinetic rhythm'
			},
			{
				url: 'https://www.illustrationhistory.org/images/uploads/Miller2.jpg',
				caption: 'Rain-soaked street silhouette: pure value design driving visual tension'
			},
			{
				url: 'https://i.ebayimg.com/images/g/ad0AAOSwTwxmw3Wk/s-l1200.jpg',
				caption: 'Dark Knight ink study: monumental cape silhouette and brutal planar forms'
			},
			{
				url: 'https://assets-prd.ignimgs.com/2022/05/21/thegeek-fm-exclusive-1653104961065.jpg',
				caption: 'Stark rooftop composition: crisp black foreground anchoring the sky'
			}
		],
		studyNotes: [
			'Eliminate midtones completely: force every plane to belong to either pure white or pure black.',
			'Design the negative white space as carefully as the black ink.',
			'Use stark directional angles (rain, blinds, coat lapels) to drive eye flow.'
		]
	},
	'kim-jung-gi': {
		artworks: [
			{
				url: 'https://www.liberdistri.com/img/p/7/0/8/3/7083.jpg',
				caption: 'Sketchbook 2022: fearless direct brush-pen ink and overlapping props'
			},
			{
				url: 'https://media.juxtapoz.com/media/k2/galleries/61275/JuxtapozKimJungGi007.jpg',
				caption: 'Crowded diner: curvilinear perspective anchoring characters and furniture'
			},
			{
				url: 'https://www.sessions.edu/wp-content/uploads/06102020-%E2%80%93-artworks-2.jpg',
				caption: 'Boat scene: complex stacked 3D volumes held together by crisp line weight'
			},
			{
				url: 'https://practicedrawingthis.com/content/blog/2024-02-02-005.jpg',
				caption: 'Rotational form breakdown: studying simple shapes from every angle'
			},
			{
				url: 'https://kylebamberfmp2019.wordpress.com/wp-content/uploads/2019/05/kim-jung-gi-sketchbook-2018-pages-24-25.jpg',
				caption: 'Double-page sketchbook spread: effortless foreshortening and crowd depth'
			},
			{
				url: 'https://preview.redd.it/untitled-from-the-2013-sketchbook-kim-jung-gi-illustration-v0-et0xf7tz9r3i1.jpeg?width=640&crop=smart&auto=webp&s=d2e76f6eaad5d0ef101c38626c2021ad9fc9e1d7',
				caption: '2013 Sketchbook ink: direct brush-pen volume with zero underdrawing'
			},
			{
				url: 'https://i.ytimg.com/vi/uNtmdB6N5Qo/maxresdefault.jpg',
				caption: 'Live mural drawing: wide-angle 5-point perspective built from intuition'
			},
			{
				url: 'https://i.ytimg.com/vi/aoqu5SEFqRI/maxresdefault.jpg',
				caption: 'Dynamic vehicle and figure interaction: crisp foreground-to-background overlap'
			}
		],
		studyNotes: [
			'Anchor every object to a unified perspective grid before committing ink.',
			'Use thicker brush strokes on foreground overlaps to separate crowded depth layers.',
			'Draw simple objects from 10 angles until you can rotate them from memory.'
		]
	},
	'mike-mignola': {
		artworks: [
			{
				url: 'https://whitehotmagazine.com//UserFiles/image/f/4/03a5c006cb031cf54a8fdcc467041e9e.jpg',
				caption: 'Hellboy original ink: bold triangular silhouette resting on heavy black masses'
			},
			{
				url: 'https://cdn.artcld.com/img/w_1920,c_fit/ao5d4l5ekkq3e6tvwm3z.jpg',
				caption: 'Architectural minimalism: crisp geometric shadows and wide open sky'
			},
			{
				url: 'https://spart.b-cdn.net/Images/Category_2/subcat_81/180521022432cb1E7ufIQJ.jpg',
				caption: 'B.P.R.D. ensemble: angular straight-vs-curve planar simplification'
			},
			{
				url: 'https://www.galeriebd.com/wp-content/uploads/2024/11/181_Mignola_Hellboy_BPRD_Planche_BD_dessins_originaux_comic_art-copie-450x618.jpg',
				caption: 'Loose ink wash study: sculpting a face with 3 sharp shadow shapes'
			},
			{
				url: 'https://www.galeriebd.com/wp-content/uploads/2024/11/180_Mignola_Hellboy_BPRD_Planche_BD_dessins_originaux_comic_art-copie.jpg',
				caption: 'Original Hellboy page: quiet negative space alternating with stark black blocks'
			},
			{
				url: 'https://stuartngbooks.com/cdn/shop/files/940B167F-5F0A-4150-B7A3-E29223CFE0C2.jpg?v=1763243755&width=720',
				caption: 'Gothic stone ruins: chiseled planar shapes with zero unnecessary linework'
			},
			{
				url: 'https://www.galeriebd.com/wp-content/uploads/2024/11/134_Mike_Mignola_Hellboy_Planche_BD_Dessins_originaux_comic_art-copie.jpg',
				caption: 'Sequential pacing: graphic silhouettes guiding the eye panel to panel'
			},
			{
				url: 'https://i0.wp.com/halcyonrealms.com/blogpics/hellinkmmab15.jpg?resize=750%2C1000&ssl=1',
				caption: 'Hellboy in Hell: bold graphic shadow shapes framing expressive posture'
			},
			{
				url: 'https://tri-stateoriginalart.com/wp-content/uploads/2020/05/mignola-hellboy-ink-drawing.jpg',
				caption: 'Original brush-and-ink portrait: angular jaw and iconic silhouette economy'
			}
		],
		studyNotes: [
			'Replace soft rounded curves with chiseled, angular straight-line breaks.',
			'Push at least 40% of the composition into flat, graphic black shadows.',
			'Keep faces and props iconic by removing every unnecessary interior line.'
		]
	},
	'hugo-pratt': {
		artworks: [
			{
				url: 'https://i.etsystatic.com/14637890/r/il/1750d1/4624402246/il_570xN.4624402246_3w80.jpg',
				caption: 'Corto Maltese on the veranda: economical brush ink and crisp light balance'
			},
			{
				url: 'https://api.finarte.it/api/lotto/immagine/204588',
				caption: 'Tango (1985) original strip: minimal expressive strokes with wash accents'
			},
			{
				url: 'https://www.passion-estampes.com/toiles-BD/corto-maltese/toile-pratt-corto-marin-100x70-ac.jpg',
				caption: 'Corto on the dune: bold black coat silhouette against pure white sky'
			},
			{
				url: 'https://substackcdn.com/image/fetch/$s_!_jkl!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Faf5ac25d-2292-48c4-93a4-2085da46a69a_1347x1600.jpeg',
				caption: 'Gulls and reflections: suggesting water with 6 confident horizontal bars'
			},
			{
				url: 'https://cortomaltese.com/en/wp-content/uploads/sites/1/Oceans_7-1.jpg',
				caption: 'Open sea watercolor: luminous washes anchored by minimal ink contours'
			},
			{
				url: 'https://external-preview.redd.it/corto-maltese-watercolor-sketches-by-hugo-pratt-v0-xwU4COF-p4Ju7qVBevB0yvtYX9In1iFZAgGo2vXUhnE.jpeg?auto=webp&s=72aecfc8d97bc1a66f951a3312b8101b349484dd',
				caption: 'Watercolor travel sketch: loose color harmonies over crisp ink gesture'
			},
			{
				url: 'https://i.etsystatic.com/14637890/r/il/9a59f2/4678442263/il_fullxfull.4678442263_hkp1.jpg',
				caption: 'Venetian lagoon: stark black shadows and sunlit paper carrying the mood'
			},
			{
				url: 'https://www.cong-pratt.com/wp-content/uploads/2026/01/Hugo-Pratt-Corto-Maltese-06-1600x1017-1-1024x651.jpg',
				caption: 'Maritime horizon: sweeping horizontal composition and bold brush economy'
			},
			{
				url: 'https://www.passion-estampes.com/toiles-BD/corto-maltese/toile-corto-maltese-regard2-70x100.jpg',
				caption: 'Close-up portrait: 5 decisive ink shapes defining shadow and gaze'
			},
			{
				url: 'https://www.passion-estampes.com/img/variantes/pigmentaire-pratt-corto-maltese-paris-n.jpg',
				caption: 'Paris night walk: crisp white gaps carving form inside dark ink'
			}
		],
		studyNotes: [
			'Suggest whole environments (sea, dunes, shadows) with the fewest possible brush strokes.',
			'Leave crisp white gaps inside black silhouettes to define folds and collars.',
			'Trust the viewer’s eye to complete implied edges.'
		]
	},
	otomo: {
		artworks: [
			{
				url: 'https://i.redd.it/fuym2ujweau31.jpg',
				caption: 'Akira Neo-Tokyo spread: monumental 1-point and 2-point architectural scale'
			},
			{
				url: 'https://i.redd.it/01hsex4p2fca1.jpg',
				caption: 'Motorcycle slide and helmet: crisp mechanical ellipses and speed-line clarity'
			},
			{
				url: 'https://i.redd.it/rw9m3l4p2fca1.jpg',
				caption: 'Mechanical density contrasted against ultra-clean, quiet panel space'
			},
			{
				url: 'https://i.redd.it/wv9su2jmq05g1.png',
				caption: 'Expressive hands and drapery anchored in solid 3D perspective'
			},
			{
				url: 'https://socks-studio.com/img/blog/otomo-domu-01.jpeg',
				caption: 'Domu apartment blocks: disciplined architectural perspective and cast shadows'
			},
			{
				url: 'https://i0.wp.com/halcyonrealms.com/blogpics/domucw13.jpg?resize=750%2C500&ssl=1',
				caption: 'Domu concrete wall impact: radiating perspective cracks and spatial force'
			},
			{
				url: 'https://goodokbad.com/assets/images/books/domu_01.jpg',
				caption: 'Urban housing geometry: razor-sharp boxes establishing massive scale'
			},
			{
				url: 'https://goodokbad.com/assets/images/books/domu_05.jpg',
				caption: 'Interior action staging: everyday props drawn with architectural precision'
			},
			{
				url: 'https://i0.wp.com/halcyonrealms.com/blogpics/domubig13.jpg?resize=750%2C500&ssl=1',
				caption: 'High-angle cityscape: complex overlapping volumes with clear focal contrast'
			},
			{
				url: 'https://paulgravett.com/articles2/article_images/OtomoGengaHandSmall.jpg',
				caption: 'Original Genga pencil work: clean structural planes and crisp line weight'
			}
		],
		studyNotes: [
			'Build every mechanical or architectural mass from razor-accurate boxes and ellipses first.',
			'Contrast dense detail clusters against wide, clean empty planes.',
			'Use disciplined perspective grids to create massive sense of scale.'
		]
	},
	'daniel-simon': {
		artworks: [
			{
				url: 'https://chapter.digital/wp-content/uploads/2025/04/TimelessRacer_Sketch-500x292.jpg',
				caption: 'Timeless Racer concept sheet: side orthographic views paired with 3/4 perspective'
			},
			{
				url: 'https://sixtysixmag.com/wp-content/uploads/SS04-daniel-simon-automotive-design-06.jpg',
				caption: 'Cosmic Motors top-down: symmetrical Big-Medium-Small mechanical rhythm'
			},
			{
				url: 'https://i0.wp.com/www.formtrends.com/wp-content/uploads/2015/01/daniel-simon_tron-lightrunner-drawing.jpg?ssl=1',
				caption: 'TRON Light Runner sketch: wheel ellipses locked onto crisp perspective axles'
			},
			{
				url: 'https://i0.wp.com/www.formtrends.com/wp-content/uploads/2015/01/daniel-simon_tron-lightbuggy-drawing.jpg?ssl=1',
				caption: 'Light Buggy drawing: dynamic 3/4 chassis silhouette with sleek panel cuts'
			},
			{
				url: 'https://images.dwell.com/photos-6140979017886072832/6197301323316912128-large/concept-vehicle-from-cosmic-motors-by-daniel-simon.jpg',
				caption: 'Cosmic Motors hero vehicle: sweeping aerodynamic flow and crisp highlights'
			},
			{
				url: 'https://chapter.digital/wp-content/uploads/2025/04/TRON-LEGACY-Light-Cycle_Design-by-DanielSimon_Sketch02_5000px-500x280.jpg',
				caption: 'TRON Light Cycle sketch: rider ergonomics integrated into pure cylinder wheels'
			},
			{
				url: 'https://i0.wp.com/www.formtrends.com/wp-content/uploads/2015/01/daniel-simon_tron-lightjet-drawing.jpg?ssl=1',
				caption: 'Light Jet concept: razor-clean fuselage symmetry and wing foreshortening'
			},
			{
				url: 'https://preview.redd.it/cosmic-motors-by-daniel-simon-is-a-book-full-a-spaceships-v0-x752f0lkni0f1.jpg?width=1920&format=pjpg&auto=webp&s=3513f3179b36dbe97ab634a1a96778b2bc8e45ef',
				caption: 'Cosmic Motors racer: sculpted 3D surface curvature and graphic racing stripes'
			},
			{
				url: 'https://preview.redd.it/cosmic-motors-by-daniel-simon-is-a-book-full-a-spaceships-v0-tiil0qmbni0f1.jpg?width=1920&format=pjpg&auto=webp&s=c127804ff802c96499752f656c9549baba89b98c',
				caption: 'Spacecraft hull study: industrial panel hierarchy and scale cues'
			}
		],
		studyNotes: [
			'Always lock wheel ellipses onto shared perspective axles before sculpting body panels.',
			'Design long sweeping primary curves first, then cut sharp secondary panel seams.',
			'Sketch small side-view thumbnails beside your 3/4 view to verify proportions.'
		]
	},
	'studio-ghibli': {
		artworks: [
			{
				url: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjIWsR6VwxnGskbiD2tKLutI95J3SRNIwuMfds58FN8Dn7D1_wYlDAKuLijE4bbfdCTqtlUCx_EodmCE-3UkbVUFfr2HAGW0tE36e5_LNK-hYibwdPF-Vj1xTozUhL3mnQMyIfGCMwd6iyn/s1600/spirited_away_sketch.jpg',
				caption: 'Hayao Miyazaki watercolor sketch: gentle pencil structure under transparent wash'
			},
			{
				url: 'https://images.squarespace-cdn.com/content/v1/5ec686197f8b2976074846c2/1618893513883-UF90RI8GS4YPSANQGQBV/Feature+1.png',
				caption: 'Howl’s Moving Castle imageboard: whimsical mechanical forms on organic volume'
			},
			{
				url: 'https://ik.vrs.gd/grafill/tr:f-auto,q-85,w-2000,f-jpg,q-80,c-at_max_enlarge/images/Faggrupper/2026/Anime-Landscapes/The-Boy-and-the-Heron_Scene-799_The-Forest_Kosuke-Hayashi.jpg?ik-t=1829054635&ik-s=10f1254938b93d74f8a943b6f94695722b5af9a8',
				caption: 'Hand-painted forest roots: layered depth through warm light and cool shadows'
			},
			{
				url: 'https://images.squarespace-cdn.com/content/v1/548fcc9de4b06a282a4d2f1c/48b13609-c05e-4f5f-a9c3-32724b6f81d1/hayao+miyazaki',
				caption: 'Miyazaki flying machine watercolor: playful mechanical proportions and open sky'
			},
			{
				url: 'https://cdn.shopify.com/s/files/1/0261/7291/5805/files/9781797243870.jpg?v=1795201975',
				caption: 'Ghibli background plate: big readable foliage clusters and atmospheric depth'
			},
			{
				url: 'https://prettypuddles.wordpress.com/wp-content/uploads/2012/10/nausicaa-post-006-400x289.jpg',
				caption: 'Nausicaa watercolor study: warm ink outlines with luminous botanical washes'
			},
			{
				url: 'https://images.squarespace-cdn.com/content/v1/548fcc9de4b06a282a4d2f1c/77a34c6a-d0fe-4090-b1c2-4933fad615a7/hayao+miyazaki',
				caption: 'Character and vehicle imageboard: human-scale warmth in mechanical shapes'
			},
			{
				url: 'https://images.booksense.com/images/674/182/9781452182674.jpg',
				caption: 'Layered pastoral hillside: clear foreground, midground, and background values'
			},
			{
				url: 'https://images.booksense.com/images/258/171/9781452171258.jpg',
				caption: 'Architectural charm: slightly organic lines softening roofs and stonework'
			}
		],
		studyNotes: [
			'Keep pencil construction warm, human, and slightly organic rather than stiffly mechanical.',
			'Group foliage and clouds into big readable 3D puffs before adding individual leaves.',
			'Separate foreground, midground, and background clearly by value contrast.'
		]
	},
	'sergio-toppi': {
		artworks: [
			{
				url: 'https://www.magnetic-press.com/wp-content/uploads/2019/06/00_SM.jpg',
				caption: 'Collected Toppi: monumental graphic silhouette and intricate parallel hatching'
			},
			{
				url: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/hostedimages/1380419842i/832698.jpg',
				caption: 'Sharaz-De: sweeping ribbon rhythms unifying figures and architecture'
			},
			{
				url: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/hostedimages/1380419842i/832700.jpg',
				caption: 'Dramatic negative white space balanced against dense hatched cliff terrain'
			},
			{
				url: 'https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1698753861i/7716394.jpg',
				caption: 'Sharaz-De cover: ornamental texture wrapping solid anatomical planes'
			},
			{
				url: 'https://www.liberdistri.com/4436-large_default/toppi-sharaz-de.jpg',
				caption: 'Desert monoliths: stark vertical framing broken by soaring ink silhouettes'
			},
			{
				url: 'https://www.liberdistri.com/4435-large_default/toppi-sharaz-de.jpg',
				caption: 'Raptor and portraits: layered scale juxtaposing dense feathers and open white'
			},
			{
				url: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/hostedimages/1380419842i/832701._SY540_.jpg',
				caption: 'Iblis rising from the desert: sweeping cloud hatching dwarfing one tiny traveler'
			},
			{
				url: 'https://www.liberdistri.com/4433-large_default/toppi-sharaz-de.jpg',
				caption: 'Panel-breaking montage: geometric circles and bold black shadows uniting faces'
			},
			{
				url: 'https://www.magnetic-press.com/wp-content/uploads/2019/06/Faust.jpg',
				caption: 'Faust: expressive ink characters stepping right out of the panel border'
			},
			{
				url: 'https://www.danielmaghen.com/sites/default/files/styles/9_5_max_575px/public/medias/image/2026-07/toppi.jpg?itok=6KytcDJI',
				caption: 'Original color plate: watercolor texture layered over razor-sharp pen structure'
			}
		],
		studyNotes: [
			'Let directional hatching follow the 3D planes of drapery, faces, and stone.',
			'Break out of rigid frames: weave foreground shapes directly into empty white space.',
			'Balance hyper-textured ornamental areas against completely blank paper.'
		]
	},
	'andrea-pazienza': {
		artworks: [
			{
				url: 'https://assets.culturabologna.it/1941ef61-5072-4cf5-8e04-74eab765a9dc-pazwebsm-00.jpg/658e92357ddaf83a37526e47323880e7e339b4c0.jpg',
				caption: 'Pentothal: electric expressive ink hatching and fearless character caricature'
			},
			{
				url: 'https://www.pixartprinting.co.uk/blog/wp-content/uploads/2022/12/A_PAZIENZA86.jpg',
				caption: 'Color portrait study: intense gaze and expressive sculptural shading'
			},
			{
				url: 'https://api.finarte.it/api/lotto/immagine/111564',
				caption: 'Pentothal (1977) original page: razor-clean ink staging and comic timing'
			},
			{
				url: 'https://api.finarte.it/api/lotto/immagine/84426',
				caption: 'Zanardi Medievale (1988): bold architectural perspective and vibrant color'
			},
			{
				url: 'https://api.finarte.it/api/lotto/immagine/84429/0/300.jpg',
				caption: 'Original 1977 ink page: kinetic overlapping compositions and facial energy'
			},
			{
				url: 'https://preview.redd.it/pompeo-by-andrea-pazienza-review-v0-lt5hz2gihiu51.png?width=918&format=png&auto=webp&s=6fb944438683c099e7908319fa24f753391e8e3c',
				caption: 'Pompeo: raw black-and-white brush tension and explosive speed lines'
			},
			{
				url: 'https://preview.redd.it/pompeo-by-andrea-pazienza-review-v0-jxatoj8mhiu51.jpg?width=1500&format=pjpg&auto=webp&s=1548e6bef8b8198d009c212517ad5282b1e17d6e',
				caption: 'Pompeo figure gesture: exaggerated angular posture and jagged panel framing'
			},
			{
				url: 'https://www.tecnografica.net/upload/75765-1astarte-3cucciolataweb-5484-1200x1200.webp',
				caption: 'Astarte ink plate: crisp organic contours and dense patterned textures'
			},
			{
				url: 'https://preview.redd.it/pompeo-by-andrea-pazienza-review-v0-om1wxxdchiu51.jpg?width=903&format=pjpg&auto=webp&s=f954132e4530ba9cced5bf6f0099ff1d053fd2f9',
				caption: 'Gli Ultimi Giorni di Pompeo: iconic ink portrait with directional hatching'
			},
			{
				url: 'https://fumettologica.it/wp-content/uploads/2026/05/pentothal.webp',
				caption: 'Iconic Pentothal silhouette: bold shape exaggeration and vibrant color pop'
			}
		],
		studyNotes: [
			'Push facial features and posture past realism to amplify emotion and rhythm.',
			'Embrace fast, energetic directional hatching that feels alive rather than polished.',
			'Mix tight anatomical landmarks (eyes, noses, hands) with loose kinetic clothing lines.'
		]
	},
	'syd-mead': {
		artworks: [
			{
				url: 'https://d2tmthzm7jp200.cloudfront.net/images/attachments/000/012/986/original/sydMead_00.jpeg?1781019148',
				caption: 'Futuristic vehicle: crisp perspective plane reflections and wet-surface lighting'
			},
			{
				url: 'https://i0.wp.com/artdepartmental.com/wp-content/uploads/2019/11/maxresdefault-1.jpg?fit=1280%2C720&ssl=1',
				caption: 'Desert transport plaza: sleek wheel shrouds and warm-vs-cool light contrast'
			},
			{
				url: 'https://i.redd.it/vr7cuadie0661.jpg',
				caption: 'Blade Runner street: monumental 2-point perspective and wet asphalt reflections'
			},
			{
				url: 'https://www.syfy.com/sites/syfy/files/styles/scale_1280/public/2019/03/blade_runner_hero.png',
				caption: 'Spinner rear view: industrial mass grounded by human scale figures'
			},
			{
				url: 'https://i.redd.it/d3ob3d6qyttg1.jpeg',
				caption: 'Spinner cockpit interior: layered instrument planes in tight perspective'
			},
			{
				url: 'https://preview.redd.it/c-1980-blade-runner-concept-art-by-syd-mead-v0-sig5nfakw2j21.jpg?auto=webp&s=d1a2aac4b3416dacf11de8ef30081ff462df2a05',
				caption: 'Deckard apartment interior: dense functional storytelling in crisp gouache'
			},
			{
				url: 'https://www.freightwaves.com/wp-content/uploads/2019/05/Mead-389.jpg',
				caption: 'Marker and ink concept sketch: confident perspective construction lines left visible'
			},
			{
				url: 'https://www.teslarati.com/wp-content/uploads/2019/12/sydmeadfuturistic2.jpg',
				caption: 'Emergency 20 vehicle: dramatic night lighting and sleek reflective hull planes'
			},
			{
				url: 'https://www.liberdistri.com/img/p/1/3/1/8/4/13184.jpg',
				caption: 'Blade Runner vehicle sheet: orthographic turnarounds beside perspective studies'
			},
			{
				url: 'https://cdn.prod.website-files.com/66f107aea7d5e384e6b18e57/6759efdaf987bd98a40257b7_2462.001%20Megacoach%20flat.webp',
				caption: 'Megacoach profile: bold wheel proportions and mirror-like chrome reflections'
			}
		],
		studyNotes: [
			'Use human figures as scale anchors right beside large vehicles and architecture.',
			'Show reflective surfaces by echoing the horizon line and sky value across curved planes.',
			'Build every futuristic silhouette from clean, logical industrial proportions.'
		]
	},
	'takehiko-inoue': {
		artworks: [
			{
				url: 'https://i.redd.it/0xlbkcvdawx41.jpg',
				caption: 'Vagabond brush ink: explosive thick-to-thin calligraphy strokes and motion'
			},
			{
				url: 'https://i.redd.it/r8dvhwsxwzl21.jpg',
				caption: 'Musashi ink portrait (1998): expressive dry-brush cape and subtle face planes'
			},
			{
				url: 'https://images.squarespace-cdn.com/content/v1/642fe9d50ff3d476932fc101/d34afe72-9718-4ad1-93f1-b1be18f03cd8/salary1.jpg',
				caption: 'Forest portrait: delicate fine pen facial contours against bold black robe'
			},
			{
				url: 'https://images.squarespace-cdn.com/content/v1/642fe9d50ff3d476932fc101/1749641536759-9WV8DDRW6N6U3ESA42YO/salary1+%285%29.jpg',
				caption: 'Close-up gaze: disciplined directional pen hatching sculpting brow and nose'
			},
			{
				url: 'https://i.redd.it/qdhih7gnqs9z.jpg',
				caption: 'Dynamic back-view figure: weight, balance, and sweeping cloth folds'
			},
			{
				url: 'https://i.redd.it/tqmy289u4t671.jpg',
				caption: 'Samurai posture study: stark ink contrast and expressive hand gesture'
			},
			{
				url: 'https://i.redd.it/7cyemvkrf6jb1.png',
				caption: 'Musashi and aura: contrasting calm figure proportions against wild ink rhythm'
			},
			{
				url: 'https://i.ebayimg.com/images/g/Lt4AAeSwfu9pR9li/s-l1200.jpg',
				caption: 'Water and Sumi artbooks: luminous watercolor paired with raw brush calligraphy'
			},
			{
				url: 'https://yt3.ggpht.com/CChKIW6Qs8sGAWMXs91WKNFsZhaQ3c4KDJ1VuJGah0L3YAa00Nxukje6gtlM1mADDef_OB8G28esXA=s511-c-fcrop64=1,228f0000dd70ffff-nd-v1',
				caption: 'Musashi portrait evolution: shifting from clean pen lines to raw brush texture'
			}
		],
		studyNotes: [
			'Vary stroke pressure dramatically: heavy expressive brush on shadow turns, delicate hairlines on lit edges.',
			'Feel the weight distribution and center of gravity before drawing drapery folds.',
			'Let dry-brush texture suggest grit, hair, and speed without over-rendering.'
		]
	},
	'frank-frazetta': {
		artworks: [
			{
				url: 'https://upload.wikimedia.org/wikipedia/en/b/b7/DeathDealer.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original',
				caption: 'Death Dealer (1973): iconic backlit silhouette against a glowing golden halo'
			},
			{
				url: 'https://www.joopiter.com/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2Ftq3cyaylborl%2FRY5GMbCE1IInTMghMeP4t%2F145db35341a6730b632fd876870b2dc7%2FFrazetta-Marketing8.png%3Fw%3D2500%26h%3D2500&w=3840&q=75',
				caption: 'Death Dealer II: monumental triangular composition and dramatic dark value mass'
			},
			{
				url: 'https://thehotbid.com/wp-content/uploads/2018/07/sold-1792500-world-auction-record-frank-frazetta-death-dealer-6-pa.jpeg',
				caption: 'Death Dealer VI: sweeping S-curve energy uniting rider, horse, and serpent'
			},
			{
				url: 'https://i.ebayimg.com/images/g/L2YAAeSwkcZo0sz0/s-l1200.jpg',
				caption: 'Heroic summit composition: stark sky value opening straight behind the focal figure'
			},
			{
				url: 'https://www.sideshow.com/cdn-cgi/image/quality=90,f=auto/https://www.sideshow.com/storage/product-images/501161U/death-dealer-iii_frank-frazetta_feature.jpg',
				caption: 'Death Dealer III: fiery rim light carving armor planes out of deep shadow'
			},
			{
				url: 'https://www.sideshow.com/cdn-cgi/image/quality=90,f=auto/https://www.sideshow.com/storage/product-images/502260U/the-encounter_frank-frazetta_feature.jpg',
				caption: 'The Encounter: bold heroic weight and crisp foreground vs. background separation'
			},
			{
				url: 'https://i.etsystatic.com/49302731/r/il/228f52/7357669351/il_570xN.7357669351_ky3v.jpg',
				caption: 'Dynamic diagonal silhouette and fiery rim lighting against dark shadow masses'
			},
			{
				url: 'https://i.etsystatic.com/49302731/r/il/f1b396/6111094066/il_570xN.6111094066_qigk.jpg',
				caption: 'Classic pyramid staging: unmistakable value hierarchy even at thumbnail size'
			},
			{
				url: 'https://www.joopiter.com/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2Ftq3cyaylborl%2F7i3papXVv8v4mvmE7nEdZh%2Fbe41259769a0623261b21137ac1925d1%2FFrazetta-Marketing9.png%3Fw%3D2500%26h%3D2500&w=3840&q=75',
				caption: 'Brushwork close-up: lost edges inside shadows paired with crisp focal highlights'
			}
		],
		studyNotes: [
			'Design the entire composition as a bold, readable silhouette before adding anatomy.',
			'Lose edges inside shadow masses so the viewer’s eye snaps to the crisp lit focal point.',
			'Use strong triangular and S-curve action lines to create dramatic weight and tension.'
		]
	},
	gipi: {
		artworks: [
			{
				url: 'https://api.finarte.it/api/lotto/immagine/99174/0/800.jpg',
				caption: 'Pirati (2009): fragile, expressive ink contours and poetic character silhouettes'
			},
			{
				url: 'https://api.finarte.it/api/lotto/immagine/123575',
				caption: 'Watercolor landscape: atmospheric warmth built from 3 loose translucent washes'
			},
			{
				url: 'https://api.finarte.it/api/lotto/immagine/111825/0/800.jpg',
				caption: 'S. (2006) original page: delicate white space and understated human posture'
			},
			{
				url: 'https://www.comicscenter.net/uploads/images/expos_les_grandes_expositions/s.jpg',
				caption: 'S. cover painting: sunlit watercolor terrain framing quiet human scale'
			},
			{
				url: 'https://hypercritic.org/wp-content/uploads/2022/07/cover.jpg',
				caption: 'Unastoria portrait: raw vulnerable gaze emerging from dark atmospheric wash'
			},
			{
				url: 'https://cdn.comicarttracker.com/lc/_28/425083.jpg',
				caption: 'Original watercolor comic plate: stark horizontal pacing and luminous sky'
			},
			{
				url: 'https://hypercritic.org/wp-content/uploads/2022/07/92-scaled.jpg',
				caption: 'Unastoria sequence: muted ink-and-wash tonal shifts building quiet tension'
			},
			{
				url: 'https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1317065392i/666976.jpg',
				caption: 'Notes for a War Story: expressive character scale against bold shadow masses'
			},
			{
				url: 'https://m.media-amazon.com/images/S/compressed.photo.goodreads.com/books/1539865651i/9663057.jpg',
				caption: 'S. book edition: quiet negative space and delicate human scale'
			}
		],
		studyNotes: [
			'Allow slightly vulnerable, imperfect ink lines: honest observation beats sterile polish.',
			'Let big, simple light-and-shadow washes carry emotion while keeping details minimal.',
			'Observe everyday human posture and quiet awkwardness rather than heroic poses.'
		]
	},
	'alphonse-mucha': {
		artworks: [
			{
				url: 'https://images.photowall.com/products/54135/alphonse-mucha-art-noveau.jpg?h=699&q=85',
				caption: 'Circular halo framing: bold outer contour line separating figure from ornament'
			},
			{
				url: 'https://i.ebayimg.com/images/g/CHIAAOSwDKFm6C~i/s-l1200.jpg',
				caption: 'Job poster (1896): rhythmic whiplash hair curves and disciplined line-weight hierarchy'
			},
			{
				url: 'https://assets.capsuleauctions.com/media/cropped-images/cropped-images/Monte%20Carlo%20blog-0-0-0-0-1737735715-0-0-0-0-1737738637.jpg',
				caption: 'Monaco-Monte Carlo: harmonious organic drapery flowing into decorative geometry'
			},
			{
				url: 'https://i.ebayimg.com/images/g/KZsAAOSwrxBfeHF4/s-l1200.jpg',
				caption: 'F. Champenois (1898): soft pastel figure framed by crisp botanical arches'
			},
			{
				url: 'https://i.etsystatic.com/10721357/r/il/053b5a/1490727776/il_570xN.1490727776_mhfx.jpg',
				caption: 'Topaz: warm golden harmony and graceful hand-to-chin gesture'
			},
			{
				url: 'https://i.ebayimg.com/images/g/t2AAAOSwk65mpOK4/s-l1200.jpg',
				caption: 'Bieres de la Meuse: sweeping red drapery uniting portrait and typography'
			},
			{
				url: 'https://i.ebayimg.com/images/g/T-IAAOSwIU1feIBs/s-l1200.jpg',
				caption: 'Savonnerie de Bagnolet: intricate crown geometry balancing a clean profile'
			},
			{
				url: 'https://i.etsystatic.com/7690569/r/il/f587a5/3129284328/il_570xN.3129284328_koqk.jpg',
				caption: 'Autumn study: soft drapery folds contrasted against crisp vine contours'
			},
			{
				url: 'https://i.etsystatic.com/29723593/r/il/ae6ce2/3566715794/il_570xN.3566715794_oq3a.jpg',
				caption: 'Sarah Bernhardt posters: tall vertical rhythm and bold outer silhouette'
			}
		],
		studyNotes: [
			'Use a bold, confident outer outline around the primary silhouette and thinner lines inside.',
			'Group complex strands (hair, drapery, botanicals) into sweeping ribbon-like S-curves.',
			'Balance ornate decorative borders against calm, clean faces and hands.'
		]
	},
	'kentaro-miura': {
		artworks: [
			{
				url: 'https://i.redd.it/uunfj42mlui31.jpg',
				caption: 'Berserk: monumental sword and cloak silhouette against pure open white space'
			},
			{
				url: 'https://i.redd.it/rfl7p5vwu5e91.jpg',
				caption: 'Dense cross-hatched armor planes sculpting dramatic dark chiaroscuro'
			},
			{
				url: 'https://i.redd.it/x0shflq3j2171.jpg',
				caption: 'The Eclipse: radial compositional focus leading straight to a stark black orb'
			},
			{
				url: 'https://i.redd.it/a30pwkspieu31.png',
				caption: 'Organic creature anatomy layered with crisp geometric crystal forms'
			},
			{
				url: 'https://images.squarespace-cdn.com/content/v1/58fd82dbbf629ab224f81b68/1585124407212-R62F2HTQ456FJ3Y3D9JJ/Berserk-Manga.jpg',
				caption: 'Guts in motion: razor-sharp speed lines and gleaming metallic ink highlights'
			},
			{
				url: 'https://i.redd.it/86gk5tb9x19x.jpg',
				caption: 'Guts color ink sketch: directional pen hatching defining bicep and gauntlet planes'
			},
			{
				url: 'https://i.ebayimg.com/images/g/kNoAAOSwsSlnK1qW/s-l1200.jpg',
				caption: 'Original exhibition manuscript: raw ink density and cast-shadow grounding'
			},
			{
				url: 'https://i.redd.it/27q4ninxf6kd1.jpg',
				caption: 'Berserker armor study: layered directional cross-hatching wrapping 3D plates'
			}
		],
		studyNotes: [
			'Never hatch randomly: wrap every cross-hatching layer cleanly around the 3D form.',
			'Anchor ultra-dense texture with clear, unmistakable dark vs. light value shapes.',
			'Use sweeping directional lines and focal contrast to guide the eye through complex scenes.'
		]
	},
	'enki-bilal': {
		artworks: [
			{
				url: 'https://www.brokenfrontier.com/wp-content/uploads/2013/11/Bilal650-3.jpg',
				caption: 'Futuristic taxi: chalky slate-gray atmosphere with crisp gritty ink structure'
			},
			{
				url: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhjabE37dv4uH48Soa1qlhaz3qM90_5PW-dkKLaAR7tI55lvLIKp-ZqZqziKNqtyBktGK_SRXoTSXCd57OhuLtTM5vq7jaKbns3gv-S3iNHqrLHpODicw4kS734VohFCa-TdjUGH6qPjynOUxrmJ1CmKz3gZA-70llKOPQwcfs8SFkWUOdf20I6/s4104/enki-bilal-la-feria-de-los-inmortales.jpg',
				caption: 'La Foire aux Immortels: weathered stone architecture and crisp mechanical suit'
			},
			{
				url: 'https://inkandimage.wordpress.com/wp-content/uploads/2019/06/sjxi8yey.png?w=873',
				caption: 'Nikopol Trilogy portrait: cool blue-slate palette with sharp chalk accents'
			},
			{
				url: 'https://paulgravett.com/articles2/article_images/BilalPortraitSMall.jpg',
				caption: 'Dry pastel brushwork slicing across sharp architectural head planes'
			},
			{
				url: 'https://storage.googleapis.com/datas-gazette-prod/prod/medias/mediatheque/192554.jpg',
				caption: 'Pastel and ink portrait: cool slate skin tones punctuated by warm color accents'
			},
			{
				url: 'https://api.finarte.it/api/lotto/immagine/119736/0/800.jpg',
				caption: 'Animal’z (2009): quiet graphite and charcoal staging across weathered landscapes'
			},
			{
				url: 'https://www.passion-estampes.com/deco/affiches/bilal/affiche-bilal-little-bangkok-100x50.jpg',
				caption: 'Little Bangkok: atmospheric perspective blending foreground grit into misty city'
			},
			{
				url: 'https://cdn.prod.website-files.com/655b88560f63bd649e49c511/686405b53af5d4107305a7a1_NIKOPOL_PREVIEW4-768x1020.jpg',
				caption: 'Nikopol action page: bold red color accents punctuating cool gray compositions'
			},
			{
				url: 'https://www.passion-estampes.com/deco2/bilal/pigmentaire-enki-bilal-guerriere.jpg',
				caption: 'La Guerriere: heavy painterly ink armor with expressive dry-brush texture'
			},
			{
				url: 'https://amaninparisblog.wordpress.com/wp-content/uploads/2013/10/pa100298-1199x1600.jpg',
				caption: 'Exhibition painting: weathered cylindrical forms and stark melancholic mood'
			}
		],
		studyNotes: [
			'Keep the palette restrained (cool grays, slates, weathered whites) with one small warm accent.',
			'Draw angular, slightly weathered architectural planes before softening them with chalky shading.',
			'Use diagonal dry-brush streaks to unify background atmosphere and figure.'
		]
	},
	'norman-rockwell': {
		artworks: [
			{
				url: 'https://www.saturdayeveningpost.com/wp-content/uploads/satevepost/RockwellTripleSelfPortrait900-495x495.jpg',
				caption: 'Triple Self-Portrait: playful storytelling silhouette against pure white space'
			},
			{
				url: 'https://www.saturdayeveningpost.com/wp-content/uploads/satevepost/COV-ND25-800-609-423x573.jpg',
				caption: 'Freedom from Want: radial gaze lines guiding the eye straight to the centerpiece'
			},
			{
				url: 'https://americanillustration.org/wp-content/uploads/2015/12/Young-Valedictorian-NR_cropped.jpg',
				caption: 'Young Valedictorian: masterful spotlight value hierarchy framing one focal subject'
			},
			{
				url: 'https://i.ebayimg.com/images/g/NmEAAOSw2Mpka6IY/s-l1200.jpg',
				caption: 'Girl with Shopkeeper: rich storytelling props anchored in crystal-clear perspective'
			},
			{
				url: 'https://i.etsystatic.com/10456565/r/il/699786/3506297429/il_fullxfull.3506297429_9jsi.jpg',
				caption: 'Playing Party Games: unmistakable profile silhouettes and comic body language'
			},
			{
				url: 'https://uploads8.wikiart.org/images/norman-rockwell/saturday-evening-post-july1937.jpg!Large.jpg',
				caption: 'July 1937 cover: dynamic diagonal stride balanced by a cluster of antique props'
			},
			{
				url: 'https://i.etsystatic.com/6361980/r/il/ea453b/5569146848/il_570xN.5569146848_oebh.jpg',
				caption: 'Springtime (1935): circular sky framing an expressive arched figure silhouette'
			},
			{
				url: 'https://i.etsystatic.com/10456565/r/il/1afd94/6233932705/il_fullxfull.6233932705_okfb.jpg',
				caption: 'Recitation (1919): three distinct character gestures telling the whole story at once'
			},
			{
				url: 'https://i.ebayimg.com/images/g/DD8AAOSwpMtmNBlK/s-l1200.jpg',
				caption: 'The Optometrist (1956): side-profile staging and subtle storytelling props'
			},
			{
				url: 'https://uploads3.wikiart.org/00313/images/norman-rokvell/47.png!Large.png',
				caption: 'Christmas Homecoming (1944): crowded station unified by clear focal color and light'
			}
		],
		studyNotes: [
			'Design the full story in a clear value thumbnail so the focal point pops instantly.',
			'Make every prop and secondary character point back toward the main narrative beat.',
			'Exaggerate subtle body language (tilted heads, hands, weight shift) to read from across the room.'
		]
	}
};
