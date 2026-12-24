<script lang="ts">
	// The Cartesian product A × B as a grid of dots: one dot per ordered pair. The
	// row through the chosen pair is gold and its column teal, the colours they keep
	// on the torus in the next figure. Swapping the factors turns the grid over its
	// diagonal, and every dot travels to its new place.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t, isolateMath } from '$lib/i18n';

	let m = $state(4);
	let n = $state(3);
	let swapped = $state(false);
	/** the chosen pair, as (element of A, element of B) whichever way round it is written */
	let pick = $state<{ a: number; b: number } | null>({ a: 2, b: 1 });

	const Aname = (i: number) => String(i + 1);
	const Bname = (j: number) => 'abcde'[j];

	// horizontal axis = first factor, vertical axis = second factor
	const cols = $derived(swapped ? n : m);
	const rows = $derived(swapped ? m : n);
	const D = 48;
	const W = 420;
	const VH = $derived(118 + (Math.max(m, n) - 1) * D);
	const X0 = $derived(W / 2 + 8 - ((cols - 1) * D) / 2);
	const Y0 = $derived((VH + (rows - 1) * D) / 2);
	const at = (a: number, b: number): [number, number] => (swapped ? [X0 + b * D, Y0 - a * D] : [X0 + a * D, Y0 - b * D]);
	const tickX = $derived(X0 - 38);
	const tickY = $derived(Y0 + 32);
	const right = $derived(X0 + (cols - 1) * D);
	const topY = $derived(Y0 - (rows - 1) * D);
	const move = (x: number, y: number) => `transform: translate(${x}px, ${y}px)`;

	const chosen = $derived(pick && pick.a < m && pick.b < n ? pick : null);
	const p = $derived(chosen ? at(chosen.a, chosen.b) : null);
	const sameRow = (a: number, b: number) => chosen !== null && (swapped ? chosen.a === a : chosen.b === b);
	const sameCol = (a: number, b: number) => chosen !== null && (swapped ? chosen.b === b : chosen.a === a);
	const choose = (a: number, b: number) => (pick = chosen?.a === a && chosen.b === b ? null : { a, b });

	const first = $derived(swapped ? 'B' : 'A');
	const second = $derived(swapped ? 'A' : 'B');
	const pairName = (a: number, b: number) => (swapped ? `(${Bname(b)}, ${Aname(a)})` : `(${Aname(a)}, ${Bname(b)})`);
	const readout = $derived.by(() => {
		const count = String.raw`\(\lvert ${first}\times ${second}\rvert = \lvert ${first}\rvert\cdot\lvert ${second}\rvert = ${cols}\cdot ${rows} = ${cols * rows}\)`;
		if (!chosen) return { main: count, sub: t('Tap a dot to read its pair.', 'روی نقطه‌ای بزنید تا زوجِ آن را بخوانید.') };
		const [x, y] = swapped ? [Bname(chosen.b), Aname(chosen.a)] : [Aname(chosen.a), Bname(chosen.b)];
		return {
			main: count,
			sub: t(
				String.raw`This dot is the ordered pair \((${x},${y})\): first \(${x}\in ${first}\), then \(${y}\in ${second}\). The pair \((${y},${x})\) is a different one, and lives in \(${second}\times ${first}\).`,
				String.raw`این نقطه زوج مرتبِ \((${x},${y})\) است: اول \(${x}\in ${first}\)، بعد \(${y}\in ${second}\). اما \((${y},${x})\) زوج دیگری است و جایش در \(${second}\times ${first}\) است.`
			)
		};
	});
</script>

<div class="pg">
	<Svg viewBox="0 0 {W} {VH}" maxHeight={380} label={t('The Cartesian product drawn as a grid of dots, one for each ordered pair', 'حاصل‌ضرب دکارتی به شکل شبکه‌ای از نقطه‌ها، یک نقطه برای هر زوج مرتب')}>
		{#if p}
			<rect x={X0 - 17} y={p[1] - 17} width={right - X0 + 34} height="34" rx="17" class="band row" />
			<rect x={p[0] - 17} y={topY - 17} width="34" height={Y0 - topY + 34} rx="17" class="band col" />
		{/if}

		<!-- axes -->
		<line x1={tickX} y1={tickY} x2={right + 30} y2={tickY} class="axis" />
		<line x1={tickX} y1={tickY} x2={tickX} y2={topY - 26} class="axis" />
		<text x={right + 44} y={tickY + 6} class="axname">{first}</text>
		<text x={tickX} y={topY - 34} class="axname">{second}</text>

		{#if p}
			<line x1={p[0]} y1={tickY} x2={p[0]} y2={p[1]} class="guide col" />
			<line x1={tickX} y1={p[1]} x2={p[0]} y2={p[1]} class="guide row" />
		{/if}

		{#each Array(m) as _, a (a)}
			<g class="tick" class:row={chosen?.a === a && swapped} class:col={chosen?.a === a && !swapped} style={swapped ? move(tickX, Y0 - a * D) : move(X0 + a * D, tickY)}>
				<circle r="12" class="tdot" />
				<text y="4.5" class="tlbl">{Aname(a)}</text>
			</g>
		{/each}
		{#each Array(n) as _, b (b)}
			<g class="tick" class:row={chosen?.b === b && !swapped} class:col={chosen?.b === b && swapped} style={swapped ? move(X0 + b * D, tickY) : move(tickX, Y0 - b * D)}>
				<circle r="12" class="tdot" />
				<text y="4.5" class="tlbl">{Bname(b)}</text>
			</g>
		{/each}

		{#each Array(m) as _, a (a)}
			{#each Array(n) as __, b (b)}
				{@const q = at(a, b)}
				{@const on = chosen?.a === a && chosen.b === b}
				<g
					class="pt"
					class:on
					class:row={!on && sameRow(a, b)}
					class:col={!on && sameCol(a, b)}
					style={move(q[0], q[1])}
					role="button"
					tabindex="0"
					aria-label={t('pair', 'زوج') + ' ' + pairName(a, b)}
					onclick={() => choose(a, b)}
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), choose(a, b))}
				>
					<circle r="20" class="hit" />
					<circle r={on ? 9.5 : 6.5} class="d" />
				</g>
			{/each}
		{/each}
		{#if p && chosen}
			<g class="plabel" style={move(p[0], p[1] - 17)}><text class="plbl">{pairName(chosen.a, chosen.b)}</text></g>
		{/if}
	</Svg>
	<div class="readout" aria-live="polite">
		<div class="main">{@html renderMathInText(readout.main)}</div>
		<div class="sub">{@html renderMathInText(readout.sub)}</div>
	</div>
	<Controls>
		<Stepper bind:value={m} min={1} max={6} label={t('size of A', 'تعداد عضوهای A')} />
		<Stepper bind:value={n} min={1} max={5} label={t('size of B', 'تعداد عضوهای B')} />
		<Toggle bind:checked={swapped} label={t('show B × A instead', isolateMath('به‌جایش B × A را نشان بده'))} />
	</Controls>
</div>

<style>
	.pg > :global(svg) {
		padding: 0.8rem 0.5rem 0;
	}
	.axis {
		stroke: rgba(200, 192, 170, 0.35);
		stroke-width: 1.2;
	}
	.axname {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 21px !important;
		fill: var(--ink) !important;
		text-anchor: middle;
	}
	.band {
		stroke-width: 1;
	}
	.band.row {
		fill: rgba(242, 208, 143, 0.08);
		stroke: rgba(242, 208, 143, 0.22);
	}
	.band.col {
		fill: rgba(95, 214, 207, 0.08);
		stroke: rgba(95, 214, 207, 0.22);
	}
	/* the dots, the names on the axes and the label of the pair travel when the factors are swapped */
	.tick,
	.pt,
	.plabel {
		transition: transform 0.7s var(--ease);
	}
	@media (prefers-reduced-motion: reduce) {
		.tick,
		.pt,
		.plabel {
			transition: none;
		}
	}
	.tdot {
		fill: rgb(20, 28, 52);
		stroke: rgba(200, 192, 170, 0.4);
		stroke-width: 1.1;
		transition: fill 0.2s;
	}
	.tlbl {
		font-family: var(--font-ui);
		font-size: 12.5px !important;
		font-weight: 650;
		fill: var(--ink-dim) !important;
		text-anchor: middle;
	}
	.tick.row .tdot {
		fill: var(--gold-bright);
		stroke: #fff6dc;
	}
	.tick.col .tdot {
		fill: var(--teal);
		stroke: #dffaf7;
	}
	.tick.row .tlbl,
	.tick.col .tlbl {
		fill: #0d1320 !important;
	}
	.guide {
		stroke-width: 1.4;
		stroke-dasharray: 3 4;
	}
	.guide.row {
		stroke: var(--gold-bright);
	}
	.guide.col {
		stroke: var(--teal);
	}
	.pt {
		cursor: pointer;
	}
	.pt:focus {
		outline: none;
	}
	.hit {
		fill: transparent;
	}
	.d {
		fill: #aeb6cf;
		stroke: rgba(6, 9, 18, 0.85);
		stroke-width: 1.2;
		transition:
			r 0.15s,
			fill 0.2s;
	}
	.pt.row .d {
		fill: var(--gold-bright);
	}
	.pt.col .d {
		fill: var(--teal);
	}
	.pt.on .d {
		fill: #fffdf6;
		filter: drop-shadow(0 0 7px rgba(255, 250, 230, 0.95));
	}
	.pt:hover .d,
	.pt:focus-visible .d {
		stroke: #fff;
		stroke-width: 1.8;
	}
	.plbl {
		font-family: var(--font-ui);
		font-size: 13px !important;
		font-weight: 650;
		fill: #fffdf6 !important;
		text-anchor: middle;
		paint-order: stroke;
		stroke: #070b15;
		stroke-width: 4px;
		pointer-events: none;
	}
	/* phones: the grid shrinks, so its lettering grows */
	@container figure (max-width: 34rem) {
		.tlbl {
			font-size: 14.5px !important;
			transform: translateY(0.6px);
		}
		.plbl {
			font-size: 15.5px !important;
		}
	}
	.readout {
		padding: 0.5rem 1.2rem 0.8rem;
		text-align: center;
		min-height: 4.6rem;
	}
	.main {
		font-size: 1.05rem;
		color: var(--ink-bright);
	}
	.sub {
		font-size: 0.9rem;
		color: var(--ink-dim);
		margin-top: 0.2rem;
		text-wrap: balance;
	}
</style>
