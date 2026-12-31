<script lang="ts" module>
	/** a cut from candle i to candle j */
	export interface Line {
		i: number;
		j: number;
		/** hardly to be seen: not what we are talking about */
		off?: boolean;
		/** drawn thicker */
		strong?: boolean;
		/** just being made */
		fresh?: boolean;
		teal?: boolean;
	}
	export interface Candle {
		burns: boolean;
		/** a dot at its foot: gold or teal is chosen, a rose ring stays behind */
		mark?: 'gold' | 'teal' | 'rose';
		/** for a candle that can be chosen */
		label?: string;
		pressed?: boolean;
	}
</script>

<script lang="ts">
	// The cake of the seventh film from straight above, with the cuts and the candles laid over it (figures 0.7.4 and 0.7.5). It is a picture in a
	// frame and looks the same by day. What lies on the cake below the cuts, above them, and above the candles comes from the figure.
	import { asset } from '$app/paths';
	import Svg from '$lib/components/svg/Svg.svelte';
	import type { Snippet } from 'svelte';
	import { on, place } from './cake';

	let {
		uid,
		angles,
		label,
		lines,
		candles,
		onpick,
		under,
		over,
		above
	}: {
		/** the names of the colour gradients begin with this */
		uid: string;
		angles: number[];
		label: string;
		lines: Line[];
		candles: Candle[];
		onpick?: (i: number) => void;
		under?: Snippet;
		over?: Snippet;
		above?: Snippet;
	} = $props();
	const P = $derived(angles.map(on));
</script>

<div class="pic">
	<img src={asset('/pictures/cake/top.webp')} alt="" width="1200" height="1200" loading="lazy" decoding="async" />
	<Svg viewBox="14 14 372 372" maxHeight={440} {label}>
		<defs>
			<radialGradient id="{uid}-glow"><stop offset="0" class="g0" /><stop offset="0.35" class="g1" /><stop offset="1" class="g2" /></radialGradient>
		</defs>
		{@render under?.()}
		{#each lines as l (`${l.i} ${l.j}`)}
			{@const [a, b] = [place(P[l.i]), place(P[l.j])]}
			<g class="cut" class:off={l.off} class:strong={l.strong} class:fresh={l.fresh} class:teal={l.teal}>
				{#each ['groove', 'warm', 'gold'] as c (c)}<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class={c} />{/each}
			</g>
		{/each}
		{@render over?.()}
		{#each P as p, i (i)}
			{@const [x, y] = place(p, 1.12)}
			{@const c = candles[i]}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<g
				transform="translate({x} {y}) rotate({(90 - (Math.atan2(p[1], p[0]) * 180) / Math.PI).toFixed(2)})"
				class="candle"
				class:choice={!!onpick}
				role={onpick ? 'button' : undefined}
				tabindex={onpick ? 0 : undefined}
				aria-pressed={onpick ? c.pressed : undefined}
				aria-label={onpick ? c.label : undefined}
				onclick={() => onpick?.(i)}
				onkeydown={(e) => {
					if (!onpick || (e.key !== 'Enter' && e.key !== ' ')) return;
					e.preventDefault();
					onpick(i);
				}}
			>
				<!-- its light on the table, and a little of it in the glaze -->
				<g class="glow" class:out={!c.burns}>
					<circle cy="-14" r="44" fill="url(#{uid}-glow)" />
					<ellipse cy="33" rx="13" ry="20" fill="url(#{uid}-glow)" opacity="0.55" />
				</g>
				<image href={asset(`/pictures/cake/candle-${c.burns ? 'on' : 'off'}.webp`)} x="-5.5" y="-19.6" width="11" height="46.5" />
				{#if c.mark}<circle cy="21.5" r={c.mark === 'rose' ? 6.2 : 6} class="mark {c.mark}" />{/if}
				{#if onpick}
					<rect x="-11" y="-17.5" width="22" height="50" rx="11" class="focus" />
					<circle r="21" fill="transparent" />
				{/if}
			</g>
		{/each}
		{@render above?.()}
	</Svg>
</div>

<style>
	/* the cake stands on its table in the evening, by day too: it is a picture in a frame */
	/* same by day */
	.pic {
		position: relative;
		direction: ltr;
		overflow: hidden;
		border-radius: 10px;
		box-shadow: 0 0 0 1px rgba(216, 178, 110, 0.35), 0 14px 34px -18px rgba(0, 0, 0, 0.6);
		background: #0b0710;
	}
	/* the picture is 400 wide in the units of the drawing, and the drawing shows 372 of them */
	.pic img {
		position: absolute;
		left: -3.7634%;
		top: -3.7634%;
		width: 107.5269%;
		height: 107.5269%;
		max-width: none;
		margin: 0;
		border-radius: 0;
	}
	.pic :global(svg) {
		position: relative;
	}
	.cut {
		transition: opacity 0.25s var(--ease);
	}	.groove {
		stroke: #0a0618;
		stroke-width: 3.4;
		opacity: 0.5;
	}	.warm {
		stroke: #ffae4d;
		stroke-width: 6;
		opacity: 0.14;
	}	.gold {
		stroke: #ffdc94;
		stroke-width: 1.5;
	}	.cut.off {
		opacity: 0.2;
	}	.cut.strong .gold {
		stroke-width: 3;
	}	.cut.strong .warm {
		stroke-width: 10;
	}	.cut.fresh .gold {
		stroke: #fff0cc;
		stroke-width: 2.2;
	}	.cut.teal .gold {
		stroke: #7fe6df;
	}
	.cut.teal .warm {
		stroke: #5fd6cf;
	}
	.g0 {
		stop-color: #ffb45e;
		stop-opacity: 0.5;
	}	.g1 {
		stop-color: #ff9a3c;
		stop-opacity: 0.2;
	}	.g2 {
		stop-color: #ff8a2a;
		stop-opacity: 0;
	}	.glow {
		transition: opacity 0.3s var(--ease);
		pointer-events: none;
	}	.glow.out {
		opacity: 0;
	}	.candle.choice {
		cursor: pointer;
	}	.candle:focus-visible {
		outline: none;
	}	.mark {
		stroke: #0a0618;
		stroke-width: 1.6;
	}
	.mark.gold {
		fill: #ffd88e;
	}
	.mark.teal {
		fill: #5fd6cf;
	}
	.mark.rose {
		fill: rgba(10, 6, 24, 0.75);
		stroke: #f28db6;
		stroke-width: 2.4;
	}
	.focus {
		fill: none;
		stroke: #fff3d8;
		stroke-width: 1.4;
		opacity: 0;
	}
	.candle:focus-visible .focus {
		opacity: 1;
	}
	/* /same by day */

	@container figure (max-width: 38rem) {
		.pic {
			width: min(100%, 24rem);
			margin-inline: auto;
		}
	}
</style>
