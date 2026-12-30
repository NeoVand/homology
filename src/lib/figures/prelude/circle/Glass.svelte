<script lang="ts">
	// The magnifying glass of the sixth film, inside an SVG: a brass frame, a violet grip, and whatever is seen through it.
	import type { Snippet } from 'svelte';
	let {
		x,
		y,
		r,
		turn = 36,
		children
	}: {
		x: number;
		y: number;
		r: number;
		/** where the grip points, in degrees, clockwise from the right */
		turn?: number;
		/** drawn in coordinates whose origin is the middle of the glass, and cut off at its frame */
		children: Snippet;
	} = $props();
	const id = $props.id();
</script>

<g transform="translate({x} {y})">
	<defs>
		<linearGradient id="{id}-brass" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" class="b1" />
			<stop offset="0.45" class="b2" />
			<stop offset="0.62" class="b3" />
			<stop offset="1" class="b2" />
		</linearGradient>
		<linearGradient id="{id}-grip" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" class="g2" />
			<stop offset="0.35" class="g1" />
			<stop offset="1" class="g2" />
		</linearGradient>
		<radialGradient id="{id}-glass">
			<stop offset="0.55" class="l1" />
			<stop offset="1" class="l2" />
		</radialGradient>
		<clipPath id="{id}-cut"><circle {r} /></clipPath>
	</defs>
	<g transform="rotate({turn})">
		<rect x={r - 1} y={-0.05 * r} width={0.16 * r} height={0.1 * r} fill="url(#{id}-brass)" />
		<rect x={1.12 * r} y={-0.085 * r} width={0.52 * r} height={0.17 * r} rx={0.05 * r} fill="url(#{id}-grip)" />
		<rect x={1.1 * r} y={-0.1 * r} width={0.07 * r} height={0.2 * r} rx={0.02 * r} fill="url(#{id}-brass)" />
		<rect x={1.6 * r} y={-0.1 * r} width={0.07 * r} height={0.2 * r} rx={0.03 * r} fill="url(#{id}-brass)" />
	</g>
	<circle {r} class="back" />
	<circle {r} fill="url(#{id}-glass)" />
	<g clip-path="url(#{id}-cut)">{@render children()}</g>
	<circle {r} class="frame" stroke="url(#{id}-brass)" stroke-width={0.075 * r} />
	<path d="M {-0.86 * r * Math.cos(0.9)} {-0.86 * r * Math.sin(0.9)} A {0.86 * r} {0.86 * r} 0 0 1 {-0.86 * r * Math.cos(1.45)} {-0.86 * r * Math.sin(1.45)}" class="gleam" />
</g>

<style>
	.back {
		fill: var(--panel-solid);
	}
	.b1 {
		stop-color: var(--day, #dcb566) var(--night, #f6dfb0);
	}
	.b2 {
		stop-color: var(--day, #96691a) var(--night, #ab8450);
	}
	.b3 {
		stop-color: var(--day, #d0a14a) var(--night, #f4d79c);
	}
	.g1 {
		stop-color: var(--day, #6a55b8) var(--night, #6b5bb4);
	}
	.g2 {
		stop-color: var(--day, #3a2c78) var(--night, #2f2757);
	}
	.l1 {
		stop-color: var(--panel-solid);
		stop-opacity: 0.92;
	}
	.l2 {
		stop-color: color-mix(in srgb, var(--blue, #6f9cff) 26%, var(--panel-solid));
	}
	.frame,
	.gleam {
		fill: none;
	}
	.gleam {
		stroke: var(--day, rgba(255, 255, 255, 0.95)) var(--night, rgba(255, 255, 255, 0.3));
		stroke-width: 3;
		stroke-linecap: round;
	}
</style>
