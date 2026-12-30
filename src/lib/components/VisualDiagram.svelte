<script lang="ts">
	import type { DiagramId } from '$lib/types';

	interface Props {
		id: DiagramId;
		class?: string;
	}

	let { id, class: className = '' }: Props = $props();
</script>

<div
	class="flex items-center justify-center rounded-2xl border border-[#DFD6C7] bg-[#FAF6F0] p-4 {className}"
>
	<svg
		viewBox="0 0 320 180"
		class="h-auto w-full max-w-[340px]"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		role="img"
		aria-label="Drawing instruction diagram: {id}"
	>
		{#if id === 'ghosted-lines'}
			<circle cx="48" cy="48" r="4" fill="#2B59C3" />
			<circle cx="272" cy="48" r="4" fill="#2B59C3" />
			<line x1="48" y1="48" x2="272" y2="48" stroke="#23211E" stroke-width="2.6" stroke-linecap="round" />
			<text x="160" y="34" text-anchor="middle" fill="#2F7D57" font-size="11" font-weight="700">
				Confident single pass (shoulder)
			</text>

			<circle cx="48" cy="126" r="4" fill="#E05A47" />
			<circle cx="272" cy="126" r="4" fill="#E05A47" />
			<path
				d="M48 126 Q76 118 102 130 T158 123 T214 132 T272 126"
				stroke="#E05A47"
				stroke-width="2"
				stroke-dasharray="5 3"
				stroke-linecap="round"
			/>
			<text x="160" y="154" text-anchor="middle" fill="#E05A47" font-size="11" font-weight="700">
				Avoid chicken-scratching from the wrist
			</text>
		{:else if id === 'ellipse-axis'}
			<!-- Cylinder with minor axis -->
			<line x1="160" y1="18" x2="160" y2="162" stroke="#2B59C3" stroke-width="1.8" stroke-dasharray="5 4" />
			<ellipse cx="160" cy="48" rx="64" ry="20" stroke="#23211E" stroke-width="2.4" fill="#FFFDF9" />
			<ellipse cx="160" cy="132" rx="64" ry="24" stroke="#23211E" stroke-width="2.4" fill="none" />
			<line x1="96" y1="48" x2="96" y2="132" stroke="#23211E" stroke-width="2.4" />
			<line x1="224" y1="48" x2="224" y2="132" stroke="#23211E" stroke-width="2.4" />
			<!-- Major axis -->
			<line x1="88" y1="48" x2="232" y2="48" stroke="#D99B26" stroke-width="1.5" stroke-dasharray="3 3" />
			<rect x="160" y="38" width="10" height="10" stroke="#2B59C3" stroke-width="1.5" />
			<text x="242" y="52" fill="#D99B26" font-size="10" font-weight="700">90°</text>
			<text x="168" y="28" fill="#2B59C3" font-size="10" font-weight="700">Minor Axis</text>
		{:else if id === 'planes-horizon'}
			<line x1="16" y1="78" x2="304" y2="78" stroke="#2B59C3" stroke-width="1.8" stroke-dasharray="6 4" />
			<text x="252" y="70" fill="#2B59C3" font-size="10" font-weight="700">Horizon / Eye Level</text>
			<!-- Plane above horizon (see underside) -->
			<polygon points="86,26 176,26 196,54 66,54" fill="#EAF0FB" stroke="#23211E" stroke-width="2.2" />
			<text x="131" y="44" text-anchor="middle" fill="#23211E" font-size="10" font-weight="700">Underside visible</text>
			<!-- Plane below horizon (see top) -->
			<polygon points="94,104 226,104 252,150 68,150" fill="#FDF5E3" stroke="#23211E" stroke-width="2.2" />
			<text x="160" y="131" text-anchor="middle" fill="#23211E" font-size="10" font-weight="700">Top face visible</text>
		{:else if id === 'box-1pt'}
			<line x1="16" y1="42" x2="304" y2="42" stroke="#2B59C3" stroke-width="1.5" stroke-dasharray="5 4" />
			<circle cx="160" cy="42" r="4.5" fill="#E05A47" />
			<text x="160" y="28" text-anchor="middle" fill="#E05A47" font-size="10" font-weight="700">VP</text>
			<!-- Convergence rays -->
			<line x1="160" y1="42" x2="96" y2="96" stroke="#2B59C3" stroke-width="1.2" opacity="0.55" />
			<line x1="160" y1="42" x2="216" y2="96" stroke="#2B59C3" stroke-width="1.2" opacity="0.55" />
			<!-- Box -->
			<polygon points="116,78 196,78 216,96 96,96" fill="#FDF5E3" stroke="#23211E" stroke-width="2.2" />
			<rect x="96" y="96" width="120" height="58" fill="#FFFDF9" stroke="#23211E" stroke-width="2.4" />
		{:else if id === 'box-2pt'}
			<line x1="12" y1="54" x2="308" y2="54" stroke="#2B59C3" stroke-width="1.4" stroke-dasharray="5 4" />
			<circle cx="24" cy="54" r="4" fill="#E05A47" />
			<circle cx="296" cy="54" r="4" fill="#E05A47" />
			<text x="24" y="42" text-anchor="middle" fill="#E05A47" font-size="10" font-weight="700">VP1</text>
			<text x="296" y="42" text-anchor="middle" fill="#E05A47" font-size="10" font-weight="700">VP2</text>
			<!-- Guides -->
			<line x1="24" y1="54" x2="160" y2="102" stroke="#2B59C3" stroke-width="1" opacity="0.45" />
			<line x1="296" y1="54" x2="160" y2="102" stroke="#2B59C3" stroke-width="1" opacity="0.45" />
			<line x1="24" y1="54" x2="160" y2="156" stroke="#2B59C3" stroke-width="1" opacity="0.45" />
			<line x1="296" y1="54" x2="160" y2="156" stroke="#2B59C3" stroke-width="1" opacity="0.45" />
			<!-- Box faces -->
			<polygon points="160,72 222,86 160,102 98,86" fill="#FDF5E3" stroke="#23211E" stroke-width="2.2" />
			<polygon points="98,86 160,102 160,156 98,132" fill="#FFFDF9" stroke="#23211E" stroke-width="2.2" />
			<polygon points="160,102 222,86 222,132 160,156" fill="#EFE7DA" stroke="#23211E" stroke-width="2.2" />
		{:else if id === 'box-2pt-error'}
			<!-- Left box: correct convergence; Right box: diverging error -->
			<text x="84" y="24" text-anchor="middle" fill="#23211E" font-size="11" font-weight="800">Box A</text>
			<polygon points="84,48 134,62 84,78 34,62" fill="#EAF0FB" stroke="#23211E" stroke-width="2.2" />
			<polygon points="34,62 84,78 84,138 34,116" fill="#FFFDF9" stroke="#23211E" stroke-width="2.2" />
			<polygon points="84,78 134,62 134,116 84,138" fill="#EFE7DA" stroke="#23211E" stroke-width="2.2" />

			<text x="236" y="24" text-anchor="middle" fill="#23211E" font-size="11" font-weight="800">Box B</text>
			<!-- Diverging back edges -->
			<polygon points="236,42 294,64 236,78 178,64" fill="#FCECE9" stroke="#23211E" stroke-width="2.2" />
			<polygon points="178,64 236,78 236,138 172,136" fill="#FFFDF9" stroke="#23211E" stroke-width="2.2" />
			<polygon points="236,78 294,64 300,136 236,138" fill="#EFE7DA" stroke="#23211E" stroke-width="2.2" />
		{:else if id === 'cylinder-3d'}
			<ellipse cx="160" cy="44" rx="54" ry="16" fill="#FDF5E3" stroke="#23211E" stroke-width="2.3" />
			<path d="M106 44 V134 A54 22 0 0 0 214 134 V44" fill="#FFFDF9" stroke="#23211E" stroke-width="2.3" />
			<ellipse cx="160" cy="134" rx="54" ry="22" stroke="#23211E" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.45" />
			<path d="M106 90 A54 19 0 0 0 214 90" stroke="#2B59C3" stroke-width="1.8" stroke-dasharray="4 3" />
			<text x="226" y="94" fill="#2B59C3" font-size="10" font-weight="700">Wider ellipse</text>
			<text x="226" y="106" fill="#2B59C3" font-size="10" font-weight="700">further down</text>
		{:else if id === 'sphere-cross'}
			<circle cx="160" cy="90" r="62" fill="#FFFDF9" stroke="#23211E" stroke-width="2.5" />
			<ellipse cx="160" cy="90" rx="62" ry="20" stroke="#2B59C3" stroke-width="2" />
			<ellipse cx="160" cy="90" rx="22" ry="62" stroke="#E05A47" stroke-width="2" />
			<circle cx="144" cy="70" r="3.5" fill="#23211E" />
		{:else if id === 'taper-bend'}
			<!-- Tapered + bent cylinder -->
			<path
				d="M68 140 Q94 84 148 52 L176 66 Q134 94 126 146 Z"
				fill="#FDF5E3"
				stroke="#23211E"
				stroke-width="2.3"
				stroke-linejoin="round"
			/>
			<ellipse cx="162" cy="59" rx="16" ry="8" transform="rotate(26 162 59)" fill="#FFFDF9" stroke="#23211E" stroke-width="2" />
			<ellipse cx="97" cy="143" rx="30" ry="11" fill="#EFE7DA" stroke="#23211E" stroke-width="2" />
			<!-- Center spine -->
			<path d="M97 143 Q112 92 162 59" stroke="#2B59C3" stroke-width="2" stroke-dasharray="4 3" />
			<text x="218" y="88" fill="#2B59C3" font-size="11" font-weight="700">Bend + Taper</text>
			<text x="218" y="104" fill="#655F56" font-size="10">Follow the spine</text>
		{:else if id === 'carve-round'}
			<!-- Carved box -->
			<polygon points="100,46 184,32 232,56 148,72" fill="#FDF5E3" stroke="#23211E" stroke-width="2.2" />
			<polygon points="100,46 148,72 148,142 100,116" fill="#FFFDF9" stroke="#23211E" stroke-width="2.2" />
			<polygon points="148,72 232,56 232,124 148,142" fill="#EFE7DA" stroke="#23211E" stroke-width="2.2" />
			<!-- Carved notch -->
			<polygon points="148,72 192,64 192,98 148,106" fill="#EAF0FB" stroke="#2B59C3" stroke-width="2.2" />
			<line x1="148" y1="106" x2="170" y2="92" stroke="#2B59C3" stroke-width="1.8" />
			<line x1="170" y1="92" x2="192" y2="98" stroke="#2B59C3" stroke-width="1.8" />
		{:else if id === 'organic-bean' || id === 'contour-wrap'}
			<path
				d="M116 44 C156 26, 212 46, 206 90 C200 132, 168 156, 128 148 C88 140, 86 102, 102 82 C110 72, 92 54, 116 44 Z"
				fill="#FFFDF9"
				stroke="#23211E"
				stroke-width="2.5"
			/>
			<path d="M106 62 Q156 76 202 68" stroke="#2B59C3" stroke-width="2" />
			<path d="M98 96 Q150 116 204 102" stroke="#2B59C3" stroke-width="2" />
			<path d="M106 128 Q144 142 184 134" stroke="#2B59C3" stroke-width="2" />
			<path d="M150 38 Q162 94 144 150" stroke="#E05A47" stroke-width="1.8" stroke-dasharray="4 3" />
		{:else if id === 'form-combo-mug'}
			<!-- Cylinder mug + bent tube handle -->
			<ellipse cx="144" cy="48" rx="46" ry="14" fill="#FDF5E3" stroke="#23211E" stroke-width="2.4" />
			<path d="M98 48 V134 A46 16 0 0 0 190 134 V48" fill="#FFFDF9" stroke="#23211E" stroke-width="2.4" />
			<path
				d="M190 66 C228 66, 228 120, 190 120"
				stroke="#2B59C3"
				stroke-width="11"
				stroke-linecap="round"
				opacity="0.22"
			/>
			<path
				d="M190 64 C232 64, 232 122, 190 122"
				stroke="#23211E"
				stroke-width="2.4"
				fill="none"
			/>
			<path
				d="M190 76 C216 76, 216 110, 190 110"
				stroke="#23211E"
				stroke-width="2.2"
				fill="none"
			/>
			<text x="242" y="96" fill="#2B59C3" font-size="10" font-weight="700">Cylinder +</text>
			<text x="242" y="109" fill="#2B59C3" font-size="10" font-weight="700">Bent Tube</text>
		{:else if id === 'form-combo-hammer'}
			<!-- Handle (tapered box/cylinder) + head (carved box) -->
			<polygon points="116,42 204,42 218,56 204,76 116,76" fill="#EFE7DA" stroke="#23211E" stroke-width="2.4" />
			<rect x="148" y="76" width="22" height="82" rx="4" fill="#FDF5E3" stroke="#23211E" stroke-width="2.4" />
			<line x1="148" y1="116" x2="170" y2="116" stroke="#2B59C3" stroke-width="1.8" stroke-dasharray="3 3" />
			<text x="58" y="62" fill="#2B59C3" font-size="10" font-weight="700">Carved Box</text>
			<text x="184" y="126" fill="#2F7D57" font-size="10" font-weight="700">Tapered Cylinder</text>
		{:else if id === 'value-scale'}
			{#each [0, 1, 2, 3, 4] as step}
				{@const shades = ['#FFFDF9', '#DDD7CD', '#A8A095', '#686259', '#23211E']}
				<rect
					x={36 + step * 50}
					y="52"
					width="46"
					height="68"
					rx="6"
					fill={shades[step]}
					stroke="#23211E"
					stroke-width="2"
				/>
				<text
					x={59 + step * 50}
					y="140"
					text-anchor="middle"
					fill="#23211E"
					font-size="11"
					font-weight="700"
				>
					V{step + 1}
				</text>
			{/each}
		{:else if id === 'sphere-light'}
			<!-- Light source arrow -->
			<circle cx="52" cy="36" r="10" fill="#D99B26" />
			<path d="M68 48 L96 68" stroke="#D99B26" stroke-width="2.5" stroke-linecap="round" />
			<!-- Cast shadow -->
			<ellipse cx="206" cy="144" rx="56" ry="14" fill="#23211E" opacity="0.22" />
			<!-- Sphere -->
			<defs>
				<radialGradient id="sphereGrad" cx="35%" cy="32%" r="68%">
					<stop offset="0%" stop-color="#FFFDF9" />
					<stop offset="52%" stop-color="#D7CFC2" />
					<stop offset="76%" stop-color="#4A453F" />
					<stop offset="100%" stop-color="#767067" />
				</radialGradient>
			</defs>
			<circle cx="154" cy="92" r="52" fill="url(#sphereGrad)" stroke="#23211E" stroke-width="2.4" />
			<text x="228" y="72" fill="#23211E" font-size="10" font-weight="700">Terminator</text>
			<line x1="222" y1="70" x2="184" y2="86" stroke="#E05A47" stroke-width="1.8" />
			<text x="230" y="132" fill="#655F56" font-size="10" font-weight="700">Cast Shadow</text>
		{:else if id === 'head-loomis-box'}
			<!-- Simplified Loomis sphere + jaw wedge -->
			<circle cx="156" cy="76" r="44" fill="#FFFDF9" stroke="#23211E" stroke-width="2.4" />
			<path d="M118 96 L142 146 L176 144 L196 96" fill="#FDF5E3" stroke="#23211E" stroke-width="2.4" stroke-linejoin="round" />
			<ellipse cx="182" cy="78" rx="14" ry="26" stroke="#2B59C3" stroke-width="2" />
			<path d="M114 78 Q154 88 182 80" stroke="#E05A47" stroke-width="2" />
			<path d="M150 32 Q160 88 156 146" stroke="#E05A47" stroke-width="2" />
			<text x="218" y="64" fill="#2B59C3" font-size="10" font-weight="700">Side Plane</text>
			<text x="218" y="88" fill="#E05A47" font-size="10" font-weight="700">Brow &amp; Center</text>
		{:else}
			<!-- imagination-rotate -->
			<rect x="44" y="56" width="64" height="64" rx="6" fill="#FFFDF9" stroke="#23211E" stroke-width="2.3" />
			<text x="76" y="140" text-anchor="middle" fill="#655F56" font-size="10" font-weight="700">Reference (Front)</text>
			<path d="M126 88 H168 M160 80 L168 88 L160 96" stroke="#2B59C3" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
			<polygon points="228,44 274,60 228,76 182,60" fill="#FDF5E3" stroke="#23211E" stroke-width="2.2" />
			<polygon points="182,60 228,76 228,128 182,110" fill="#FFFDF9" stroke="#23211E" stroke-width="2.2" />
			<polygon points="228,76 274,60 274,110 228,128" fill="#EFE7DA" stroke="#23211E" stroke-width="2.2" />
			<text x="228" y="146" text-anchor="middle" fill="#2B59C3" font-size="10" font-weight="700">Redrawn (3/4 Imagined)</text>
		{/if}
	</svg>
</div>
