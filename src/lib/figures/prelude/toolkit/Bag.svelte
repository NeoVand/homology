<script lang="ts">
	// A tied bag with an unknown number of pebbles in it, 34 wide and 38 high, standing on (x, y).
	let { x = 0, y = 0, name = 'x', scale = 1 }: { x?: number; y?: number; name?: string; scale?: number } = $props();
</script>

<g transform="translate({x} {y}) scale({scale})">
	<path d="M -7 -30 C -20 -24 -18 0 -11 0 H 11 C 18 0 20 -24 7 -30 Z" class="sack" />
	<path d="M -7 -30 L -11 -38 Q -5 -35 0 -38 Q 5 -35 11 -38 L 7 -30 Z" class="neck" />
	<path d="M -7.5 -30 H 7.5" class="string" />
	<text x="0" y="-9" class="name">{name}</text>
</g>

<style>
	.sack {
		fill: color-mix(in srgb, var(--violet) 26%, var(--panel-solid));
		stroke: var(--violet);
		stroke-width: 1.6;
		stroke-linejoin: round;
	}
	.neck {
		fill: color-mix(in srgb, var(--violet) 40%, var(--panel-solid));
		stroke: var(--violet);
		stroke-width: 1.6;
		stroke-linejoin: round;
	}
	.string {
		stroke: var(--gold-bright);
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.name {
		font-family: 'KaTeX_Math', serif;
		font-style: italic;
		font-size: 19px;
		text-anchor: middle;
		fill: var(--ink-bright);
		pointer-events: none;
	}
</style>
