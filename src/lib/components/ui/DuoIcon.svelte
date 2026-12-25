<script lang="ts" module>
	type IconNode = readonly (readonly [string, Readonly<Record<string, string | number>>])[];

	/** A line icon of the book in two colours: which of its strokes are coloured, which shapes are
	 *  tinted, and how the coloured part moves when the link or button around it is pointed at. */
	export interface Duo {
		icon: IconNode;
		tone: string;
		fill: number[];
		accent: number[];
		motion: 'hop' | 'write' | 'tilt' | 'lean' | 'spin';
	}
</script>

<script lang="ts">
	let { duo, size = 20, stroke = 1.5 }: { duo: Duo; size?: number | string; stroke?: number } = $props();
</script>

<svg class="duo m-{duo.motion}" style="--tone:{duo.tone}" viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true" focusable="false">
	{#each duo.icon as [, attrs], i (i)}
		<path
			class:tint={duo.fill.includes(i)}
			class:accent={duo.accent.includes(i)}
			d={String(attrs.d)}
			stroke-width={stroke}
			stroke-linecap="round"
			stroke-linejoin="round"
			pathLength="1"
		/>
	{/each}
</svg>

<style>
	.duo {
		display: block;
		flex: none;
		overflow: visible;
		transform-origin: 50% 60%;
	}
	path {
		stroke: currentColor;
		transition: fill-opacity 0.3s var(--ease);
	}
	.tint {
		fill: var(--tone);
		fill-opacity: 0.2;
	}
	.accent {
		stroke: var(--tone);
	}
	:global(:is(a, button):is(:hover, :focus-visible, .active)) > .duo .tint,
	:global(:is(a, button):is(:hover, :focus-visible, .active) .tile) > .duo .tint {
		fill-opacity: 0.42;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(:is(a, button):is(:hover, :focus-visible)) .m-hop .accent {
			animation: hop 0.6s var(--ease);
		}
		:global(:is(a, button):is(:hover, :focus-visible)) .m-write .accent {
			stroke-dasharray: 1 1;
			animation: write 0.7s var(--ease);
		}
		:global(:is(a, button):is(:hover, :focus-visible)) .m-tilt {
			animation: tilt 0.7s var(--ease);
		}
		:global(:is(a, button):is(:hover, :focus-visible)) .m-lean .accent {
			transform-origin: 20px 21px;
			animation: lean 0.7s var(--ease);
		}
		:global(:is(a, button):is(:hover, :focus-visible)) .m-spin .accent {
			transform-origin: 12px 12px;
			animation: spin 0.9s var(--ease);
		}
	}
	@keyframes hop {
		35% {
			transform: translateY(-3.5px);
		}
		70% {
			transform: translateY(0.6px);
		}
	}
	@keyframes write {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes tilt {
		30% {
			transform: rotate(-14deg) scale(1.06);
		}
		65% {
			transform: rotate(7deg);
		}
	}
	@keyframes spin {
		to {
			transform: rotate(45deg);
		}
	}
	@keyframes lean {
		40% {
			transform: rotate(9deg);
		}
		75% {
			transform: rotate(-3deg);
		}
	}
</style>
