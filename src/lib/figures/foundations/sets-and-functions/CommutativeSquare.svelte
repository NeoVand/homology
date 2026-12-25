<script lang="ts">
	// A square of functions ℤ → ℤ. It commutes when both roads from the
	// top-left corner to the bottom-right corner give the same answer, for every x.
	// The strip below the square runs through the values of x: green where the roads
	// agree, rose where they do not. One rose value is enough to spoil the square.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';

	let x = $state(3);
	let kId = $state<'p2' | 'p1' | 'dbl'>('p2');
	const time = new Tween(2, { duration: 1800, easing: cubicInOut });

	const ks = {
		p2: { tex: String.raw`y\mapsto y+2`, fn: (y: number) => y + 2, formula: String.raw`2x+2` },
		p1: { tex: String.raw`y\mapsto y+1`, fn: (y: number) => y + 1, formula: String.raw`2x+1` },
		dbl: { tex: String.raw`y\mapsto 2y`, fn: (y: number) => 2 * y, formula: String.raw`4x` }
	} as const;
	const k = $derived(ks[kId]);

	const f = (v: number) => v + 1;
	const g = (v: number) => 2 * v;
	const h = (v: number) => 2 * v;

	const A: [number, number] = [112, 58];
	const B: [number, number] = [296, 58];
	const C: [number, number] = [112, 214];
	const D: [number, number] = [296, 214];
	const XS = Array.from({ length: 11 }, (_, i) => i - 5);
	const agrees = (v: number) => g(f(v)) === k.fn(h(v));

	const top = $derived(g(f(x)));
	const bottom = $derived(k.fn(h(x)));
	const agreeHere = $derived(top === bottom);
	const commutes = $derived(kId === 'p2');

	function lerp(p: [number, number], q: [number, number], s: number): [number, number] {
		return [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
	}
	const t1 = $derived(time.current <= 1 ? lerp(A, B, time.current) : lerp(B, D, time.current - 1));
	const t2 = $derived(time.current <= 1 ? lerp(A, C, time.current) : lerp(C, D, time.current - 1));
	const v1 = $derived(time.current < 1 ? x : time.current < 2 ? f(x) : top);
	const v2 = $derived(time.current < 1 ? x : time.current < 2 ? h(x) : bottom);
	const arrived = $derived(time.current >= 1.999);

	function choose(v: number) {
		x = v;
		run();
	}
	function run() {
		time.set(0, { duration: 0 });
		time.set(2, { duration: prefersReducedMotion.current ? 0 : 1800 });
	}
	const minus = (v: number) => (v < 0 ? `−${-v}` : String(v));

	const readout = $derived.by(() => {
		const general = [
			t('Top road:', 'راه بالا:') + String.raw` \(g(f(x)) = 2(x+1) = 2x+2\).`,
			t('Bottom road:', 'راه پایین:') + String.raw` \(k(h(x)) = ${k.formula}\).`
		];
		if (commutes)
			return {
				main: general,
				verdict: t(
					String.raw`The formulas agree for every \(x\): the square commutes, \(g\circ f = k\circ h\).`,
					String.raw`دو فرمول برای هر \(x\) یک جواب می‌دهند: مربع جابه‌جا می‌شود، \(g\circ f = k\circ h\).`
				),
				ok: true
			};
		if (agreeHere)
			return {
				main: general,
				verdict: t(
					String.raw`At \(x=${x}\) the two roads happen to agree. But try \(x=0\): one ends at \(2\), the other at \(${k.fn(0)}\). Agreeing at one input is not enough, so the square does not commute.`,
					String.raw`در \(x=${x}\) دو راه اتفاقی به یک جا می‌رسند. ولی \(x=0\) را امتحان کنید: یکی به \(2\) می‌رسد و دیگری به \(${k.fn(0)}\). یک بار یکی شدن کافی نیست، پس مربع جابه‌جا نمی‌شود.`
				),
				ok: false
			};
		return {
			main: general,
			verdict: t(
				String.raw`At \(x=${x}\) the roads end at \(${top}\) and \(${bottom}\): the square does not commute.`,
				String.raw`در \(x=${x}\) یک راه به \(${top}\) می‌رسد و دیگری به \(${bottom}\): مربع جابه‌جا نمی‌شود.`
			),
			ok: false
		};
	});
</script>

<div class="cs">
	<Svg viewBox="0 0 412 272" maxHeight={380} label={t('A square of maps: four copies of the integers joined by four functions', 'مربعی از نگاشت‌ها: چهار نسخه از عددهای صحیح که چهار تابع آن‌ها را به هم وصل می‌کنند')}>
		<!-- arrows -->
		<line x1={A[0] + 28} y1={A[1]} x2={B[0] - 28} y2={B[1]} class="arr top" marker-end="url(#arrow-blue)" />
		<line x1={B[0]} y1={B[1] + 26} x2={D[0]} y2={D[1] - 28} class="arr top" marker-end="url(#arrow-blue)" />
		<line x1={A[0]} y1={A[1] + 26} x2={C[0]} y2={C[1] - 28} class="arr bot" marker-end="url(#arrow-violet)" />
		<line x1={C[0] + 28} y1={C[1]} x2={D[0] - 28} y2={D[1]} class="arr bot" marker-end="url(#arrow-violet)" />
		<SvgTeX x={(A[0] + B[0]) / 2} y={A[1] - 22} tex={String.raw`f:\ x\mapsto x+1`} size={15} color="var(--blue)" w={160} h={24} />
		<SvgTeX x={B[0] + 12} y={136} tex={String.raw`g:\ y\mapsto 2y`} size={15} color="var(--blue)" w={90} h={24} anchor="start" />
		<SvgTeX x={A[0] - 12} y={136} tex={String.raw`h:\ x\mapsto 2x`} size={15} color="var(--violet)" w={90} h={24} anchor="end" />
		<SvgTeX x={(C[0] + D[0]) / 2} y={C[1] + 24} tex={`k:\\ ${k.tex}`} size={15} color="var(--violet)" w={160} h={24} />

		<!-- corners -->
		{#each [A, B, C, D] as P, i (i)}
			<circle cx={P[0]} cy={P[1]} r="24" class="corner" class:ok={i === 3 && arrived && agreeHere} class:bad={i === 3 && arrived && !agreeHere} />
			<SvgTeX x={P[0]} y={P[1]} tex={String.raw`\Z`} size={18} color="var(--ink-bright)" w={30} h={30} />
		{/each}

		<!-- the values left behind half-way -->
		{#if time.current >= 1}
			<g class="tok one fixed">
				<rect x={B[0] + 30} y={B[1] - 13} width="46" height="26" rx="13" />
				<text x={B[0] + 53} y={B[1] + 4.5}>{minus(f(x))}</text>
			</g>
			<g class="tok two fixed">
				<rect x={C[0] - 76} y={C[1] - 13} width="46" height="26" rx="13" />
				<text x={C[0] - 53} y={C[1] + 4.5}>{minus(h(x))}</text>
			</g>
		{/if}

		<!-- travelling values -->
		{#if time.current > 0.001 && !arrived}
			<g class="tok one">
				<rect x={t1[0] - 22} y={t1[1] - 13} width="44" height="26" rx="13" />
				<text x={t1[0]} y={t1[1] + 4.5}>{minus(v1)}</text>
			</g>
			<g class="tok two">
				<rect x={t2[0] - 22} y={t2[1] - 13} width="44" height="26" rx="13" />
				<text x={t2[0]} y={t2[1] + 4.5}>{minus(v2)}</text>
			</g>
		{/if}
		{#if arrived}
			<g class="tok one fixed">
				<rect x={D[0] + 30} y={D[1] - 38} width="46" height="26" rx="13" />
				<text x={D[0] + 53} y={D[1] - 20.5}>{minus(top)}</text>
			</g>
			<g class="tok two fixed">
				<rect x={D[0] + 30} y={D[1] + 12} width="46" height="26" rx="13" />
				<text x={D[0] + 53} y={D[1] + 29.5}>{minus(bottom)}</text>
			</g>
			<text x={D[0] + 53} y={D[1] + 6.5} class="eqsign" class:ok={agreeHere}>{agreeHere ? '=' : '≠'}</text>
		{/if}
		<g class="tok start">
			<rect x={A[0] - 76} y={A[1] - 13} width="46" height="26" rx="13" />
			<text x={A[0] - 53} y={A[1] + 4.5}>{minus(x)}</text>
		</g>
	</Svg>

	<div class="every ui">
		<span class="pl" id="cs-x">{t('do the roads agree at x = …', 'برای کدام x دو راه به یک جا می‌رسند؟')}</span>
		<div class="xs" role="radiogroup" aria-labelledby="cs-x">
			{#each XS as v (v)}
				<button class="xv" class:ok={agrees(v)} class:on={v === x} role="radio" aria-checked={v === x} aria-label={`x = ${minus(v)}: ` + (agrees(v) ? t('the roads agree', 'دو راه به یک جا می‌رسند') : t('the roads disagree', 'دو راه به یک جا نمی‌رسند'))} onclick={() => choose(v)}>
					<span>{minus(v)}</span><i aria-hidden="true">{agrees(v) ? '=' : '≠'}</i>
				</button>
			{/each}
		</div>
	</div>

	<div class="readout" aria-live="polite">
		<div class="main">
			{#each readout.main as road, i (i)}<span>{@html renderMathInText(road)}</span>{/each}
		</div>
		<div class="verdict" class:ok={readout.ok}>{@html renderMathInText(readout.verdict)}</div>
	</div>

	<Controls>
		<div class="kpick" role="radiogroup" aria-label={t('Choose the bottom map k', 'نگاشت پایینی، k، را انتخاب کنید')}>
			<span class="pl ui">{@html tex('k:')}</span>
			{#each Object.entries(ks) as [id, kk] (id)}
				<button class="kb" class:on={id === kId} role="radio" aria-checked={id === kId} onclick={() => ((kId = id as typeof kId), run())}>{@html tex(kk.tex)}</button>
			{/each}
		</div>
		<Button variant="gold" onclick={run}>{t('Send x down both roads', 'فرستادنِ x از هر دو راه')}</Button>
	</Controls>
</div>

<style>
	.cs > :global(svg) {
		padding: 0.8rem 0.4rem 0;
	}
	.arr {
		stroke-width: 2;
	}
	.arr.top {
		stroke: var(--blue);
	}
	.arr.bot {
		stroke: var(--violet);
	}
	.corner {
		fill: rgba(20, 28, 52, 0.95);
		stroke: rgba(200, 192, 170, 0.45);
		stroke-width: 1.4;
		transition: all 0.3s;
	}
	.corner.ok {
		stroke: var(--green);
		stroke-width: 2.6;
		filter: drop-shadow(0 0 10px rgba(132, 217, 162, 0.8));
	}
	.corner.bad {
		stroke: var(--rose);
		stroke-width: 2.6;
		filter: drop-shadow(0 0 10px rgba(242, 141, 182, 0.8));
	}
	.tok rect {
		stroke-width: 1.4;
	}
	.tok text {
		font-family: var(--font-ui);
		font-size: 12.5px !important;
		font-weight: 700;
		text-anchor: middle;
	}
	.tok.one rect {
		fill: #102347;
		stroke: var(--blue);
	}
	.tok.one text {
		fill: #d6e6ff !important;
	}
	.tok.two rect {
		fill: #1f1a45;
		stroke: var(--violet);
	}
	.tok.two text {
		fill: #e4dfff !important;
	}
	.tok.start rect {
		fill: #f2d08f;
		stroke: #fff6dc;
	}
	.tok.start text {
		fill: #120d05 !important;
	}
	.eqsign {
		font-family: var(--font-ui);
		font-size: 19px !important;
		text-anchor: middle;
		font-weight: 700;
		fill: var(--rose) !important;
	}
	.eqsign.ok {
		fill: var(--green) !important;
	}
	.every {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		padding: 0.5rem 0.6rem 0.2rem;
	}
	.xs {
		direction: ltr;
		display: flex;
		gap: 3px;
	}
	.xv {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.05rem;
		width: clamp(1.7rem, 7.6cqi, 2.3rem);
		height: 2.6rem;
		padding: 0;
		border-radius: 8px;
		border: 1px solid rgba(242, 141, 182, 0.35);
		background: rgba(242, 141, 182, 0.07);
		color: var(--rose);
		font-size: 0.8rem;
		font-weight: 650;
		line-height: 1.1;
		cursor: pointer;
		transition:
			background 0.25s,
			border-color 0.25s,
			color 0.25s;
	}
	.xv i {
		font-style: normal;
		font-size: 0.78rem;
		opacity: 0.85;
	}
	.xv.ok {
		border-color: rgba(132, 217, 162, 0.45);
		background: rgba(132, 217, 162, 0.1);
		color: var(--green);
	}
	.xv:hover,
	.xv.on {
		border-color: var(--gold-bright);
	}
	.xv.on {
		box-shadow: 0 0 0 1px var(--gold-bright);
	}
	.readout {
		padding: 0.5rem 1.2rem 0.8rem;
		text-align: center;
		min-height: 4.6rem;
	}
	.main {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		column-gap: 0.5em;
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
	.verdict {
		font-size: 0.98rem;
		color: var(--rose);
		margin-top: 0.25rem;
		text-wrap: balance;
	}
	.verdict.ok {
		color: var(--green);
	}
	.kpick {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
	}
	.pl {
		font-size: 0.74rem;
		color: var(--ink-faint);
	}
	.kb {
		padding: 0.3rem 0.65rem;
		min-height: 2.1rem;
		border-radius: 9px;
		border: 1px solid var(--line);
		background: rgba(216, 178, 110, 0.05);
		color: var(--ink);
		cursor: pointer;
		font-size: 0.9rem;
	}
	.kb.on {
		border-color: var(--gold-bright);
		background: rgba(216, 178, 110, 0.22);
		color: var(--ink-bright);
	}
</style>
