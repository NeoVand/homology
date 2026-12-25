<script lang="ts">
	// The book's shared SVG definitions, rendered once per page by the root
	// layout: arrowheads in every semantic colour (url(#arrow-gold),
	// url(#arrowmid-teal), …), two glow filters (url(#glow), url(#glow-strong))
	// and the gold vertex gradient (url(#vertex-fill)). Any SVG on the page can
	// refer to them. The holder is zero-sized rather than display:none, because
	// definitions inside an undisplayed SVG do not render.
	import { both } from '$lib/theme';

	const colors: Record<string, string> = {
		gold: both('#f2d08f'),
		teal: both('#5fd6cf'),
		violet: both('#a493ff'),
		rose: both('#f28db6'),
		blue: both('#74a9ff'),
		green: both('#84d9a2'),
		amber: both('#f4b55f'),
		ivory: both('#ebe5d5'),
		dim: both('#8b8676')
	};
</script>

<svg class="svg-defs" width="0" height="0" aria-hidden="true" focusable="false">
	<defs>
		{#each Object.entries(colors) as [name, c] (name)}
			<marker
				id="arrow-{name}"
				viewBox="0 0 10 10"
				refX="8.6"
				refY="5"
				markerWidth="7"
				markerHeight="7"
				orient="auto-start-reverse"
				markerUnits="userSpaceOnUse"
			>
				<path d="M0.6,1 L9.4,5 L0.6,9 L2.6,5 Z" fill={c} />
			</marker>
			<marker
				id="arrowmid-{name}"
				viewBox="0 0 10 10"
				refX="5"
				refY="5"
				markerWidth="11"
				markerHeight="11"
				orient="auto"
				markerUnits="userSpaceOnUse"
			>
				<path d="M1,1.4 L8.4,5 L1,8.6 L2.8,5 Z" fill={c} />
			</marker>
		{/each}
		<!-- the region is given in drawing units: measured by the bounding box, it would be empty for an exactly
		     horizontal or vertical line, and the line would vanish -->
		<filter id="glow" filterUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
			<feGaussianBlur stdDeviation="3" result="blur" />
			<!-- a glow is light: by day only a breath of it is left -->
			<feFlood style="flood-opacity: var(--glow)" />
			<feComposite in="blur" operator="in" result="b" />
			<feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
		</filter>
		<filter id="glow-strong" filterUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
			<feGaussianBlur stdDeviation="6" result="blur" />
			<feFlood style="flood-opacity: var(--glow)" />
			<feComposite in="blur" operator="in" result="b" />
			<feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
		</filter>
		<radialGradient id="vertex-fill" cx="35%" cy="35%" r="70%">
			<stop offset="0" stop-color="var(--day, #ffe9b8) var(--night, #fffaf0)" />
			<stop offset="0.55" stop-color="var(--day, #cd9430) var(--night, #f2d08f)" />
			<stop offset="1" stop-color="var(--day, #7d5208) var(--night, #a5803f)" />
		</radialGradient>
	</defs>
</svg>

<style>
	.svg-defs {
		position: absolute;
		width: 0;
		height: 0;
		overflow: hidden;
		pointer-events: none;
	}
</style>
