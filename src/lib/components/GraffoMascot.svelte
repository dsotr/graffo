<script lang="ts">
	interface Props {
		mood?: 'happy' | 'encouraging' | 'thinking' | 'celebrating';
		size?: number;
		class?: string;
	}

	let { mood = 'happy', size = 64, class: className = '' }: Props = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 96 96"
	fill="none"
	xmlns="http://www.w3.org/2000/svg"
	class={className}
	aria-label="Graffo pencil mascot"
	role="img"
>
	<!-- Soft paper shadow -->
	<ellipse cx="48" cy="88" rx="20" ry="4.5" fill="#23211E" opacity="0.1" />

	<!-- Pencil body (warm ochre wood) -->
	<g transform={mood === 'celebrating' ? 'rotate(-6 48 48)' : 'rotate(-10 48 48)'}>
		<!-- Eraser cap -->
		<rect
			x="34"
			y="10"
			width="28"
			height="11"
			rx="5"
			fill="#E05A47"
			stroke="#23211E"
			stroke-width="2.6"
		/>
		<!-- Ferrule -->
		<rect
			x="34"
			y="18"
			width="28"
			height="7"
			fill="#EFE7DA"
			stroke="#23211E"
			stroke-width="2.6"
		/>
		<line x1="39" y1="21.5" x2="57" y2="21.5" stroke="#23211E" stroke-width="1.6" stroke-linecap="round" />

		<!-- Hexagonal ochre barrel -->
		<path
			d="M34 25 H62 V62 L48 82 L34 62 Z"
			fill="#E9AF3B"
			stroke="#23211E"
			stroke-width="2.6"
			stroke-linejoin="round"
		/>
		<!-- Subtle center facet -->
		<path d="M42 25 V61 L48 64 L54 61 V25" fill="#F2C057" opacity="0.7" />
		<line x1="42" y1="25" x2="42" y2="61" stroke="#23211E" stroke-width="1.3" opacity="0.25" />
		<line x1="54" y1="25" x2="54" y2="61" stroke="#23211E" stroke-width="1.3" opacity="0.25" />

		<!-- Sharpened wood cone -->
		<path
			d="M34 62 Q41 66 48 63 Q55 66 62 62 L48 82 Z"
			fill="#F5E1C2"
			stroke="#23211E"
			stroke-width="2.4"
			stroke-linejoin="round"
		/>
		<!-- Graphite tip -->
		<path d="M43.5 75.5 L48 82 L52.5 75.5 Q48 77 43.5 75.5 Z" fill="#23211E" />

		<!-- Expressive eyes & mouth -->
		{#if mood === 'celebrating'}
			<path d="M40 41 Q43 37 46 41" stroke="#23211E" stroke-width="2.5" stroke-linecap="round" />
			<path d="M50 41 Q53 37 56 41" stroke="#23211E" stroke-width="2.5" stroke-linecap="round" />
			<path
				d="M43 48 Q48 54 53 48"
				stroke="#23211E"
				stroke-width="2.5"
				stroke-linecap="round"
				fill="none"
			/>
		{:else if mood === 'thinking'}
			<circle cx="43" cy="41" r="2.4" fill="#23211E" />
			<circle cx="53" cy="41" r="2.4" fill="#23211E" />
			<line x1="44" y1="49" x2="52" y2="48" stroke="#23211E" stroke-width="2.4" stroke-linecap="round" />
			<path d="M51 35 L56 36.5" stroke="#23211E" stroke-width="2" stroke-linecap="round" />
		{:else if mood === 'encouraging'}
			<circle cx="43" cy="41" r="2.4" fill="#23211E" />
			<path d="M50.5 41 Q53 38.5 55.5 41" stroke="#23211E" stroke-width="2.4" stroke-linecap="round" />
			<path d="M44 48.5 Q48 52 52 48.5" stroke="#23211E" stroke-width="2.4" stroke-linecap="round" />
		{:else}
			<circle cx="43" cy="41" r="2.5" fill="#23211E" />
			<circle cx="53" cy="41" r="2.5" fill="#23211E" />
			<circle cx="43.8" cy="40.2" r="0.8" fill="#FFFDF9" />
			<circle cx="53.8" cy="40.2" r="0.8" fill="#FFFDF9" />
			<path d="M44 48 Q48 52 52 48" stroke="#23211E" stroke-width="2.4" stroke-linecap="round" />
		{/if}

		<!-- Rosy sketch cheeks -->
		<circle cx="38.5" cy="45.5" r="2.2" fill="#E05A47" opacity="0.45" />
		<circle cx="57.5" cy="45.5" r="2.2" fill="#E05A47" opacity="0.45" />
	</g>

	<!-- Celebration sparkles -->
	{#if mood === 'celebrating'}
		<path d="M18 24 L20 18 L22 24 L28 26 L22 28 L20 34 L18 28 L12 26 Z" fill="#2B59C3" />
		<path d="M77 20 L78.5 16 L80 20 L84 21.5 L80 23 L78.5 27 L77 23 L73 21.5 Z" fill="#E05A47" />
	{/if}
</svg>
