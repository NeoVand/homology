<script lang="ts">
	// Grow a disc around every point and count the pieces and holes of the union.
	// (Holes are counted exactly, through the Čech complex and the nerve theorem.)
	import CloudSvg from './CloudSvg.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import { t } from '$lib/i18n';
	import { cechFiltration, reduce, barsOf, bettiAt, bettiSteps, ringWithStraggler, type Pt } from './ph';
	import type { Box } from './draw';

	const uid = $props.id();
	const pts: Pt[] = ringWithStraggler();
	const box: Box = { x0: -1.95, x1: 2.45, y0: -1.6, y1: 1.6 };
	const RMAX = 1.3;

	// Just before the big hole closes, a second one opens for less than a thousandth of a unit of r;
	// nobody could see it, so it is left out.
	const bars = barsOf(reduce(cechFiltration(pts, 2)), 1, 0.001);
	let r = $state(0.12);
	const b = $derived(bettiAt(bars, r, 1));

	// Betti curves: step functions of r
	// On a narrow plate the strip is drawn narrower (so it is scaled down less) with larger text.
	let stripW = $state(560);
	const narrow = $derived(stripW > 0 && stripW < 480);
	const W = $derived(narrow ? 380 : 560);
	const rowH = 46;
	const padL = 46;
	const padR = 14;
	const plotW = $derived(W - padL - padR);
	const X = (v: number) => padL + (v / RMAX) * plotW;
	const curve0 = bettiSteps(bars, 0, RMAX);
	const curve1 = bettiSteps(bars, 1, RMAX);
	const max0 = Math.max(...curve0.map((c) => c[1]));
	const max1 = Math.max(...curve1.map((c) => c[1]));
	/** a staircase: along each step, then straight up or down at the jump */
	function stairs(steps: [number, number][], max: number, y0: number) {
		const Y = (n: number) => y0 + rowH - 6 - (n / max) * (rowH - 14);
		return `M ${X(0)} ${Y(steps[0][1])} ` + steps.slice(1).map(([x, n]) => `H ${X(x)} V ${Y(n)}`).join(' ') + ` H ${X(RMAX)}`;
	}
	const path0 = $derived(stairs(curve0, max0, 0));
	const path1 = $derived(stairs(curve1, max1, rowH + 8));
	const ticks = [0, 0.25, 0.5, 0.75, 1, 1.25];

	// While there is a hole, the discs cover the polygon through the seventeen points of the ring,
	// so the hole is what they leave free inside it.
	const ring = pts.slice(0, 17);

	let stripEl: SVGSVGElement | undefined = $state();
	let scrubbing = false;
	function scrub(e: PointerEvent) {
		if (!stripEl) return;
		const rect = stripEl.getBoundingClientRect();
		const px = ((e.clientX - rect.left) / rect.width) * W;
		r = Math.min(RMAX, Math.max(0, ((px - padL) / plotW) * RMAX));
	}
	const mood = $derived.by(() => {
		if (b[1] > 0)
			return b[0] === 1
				? t('A ring: one piece with a hole in it.', 'حلقه: یک تکه با یک حفره در میان.')
				: t('Almost a ring: one straggler is still on its own.', 'تقریباً حلقه: یک نقطهٔ جامانده هنوز تنهاست.');
		if (b[0] > 8) return t('Dust: many separate pieces, no holes.', 'غبار: تکه‌های جدا از هم و بدون حفره.');
		if (b[0] > 1) return t('The pieces are joining up.', 'تکه‌ها دارند به هم می‌پیوندند.');
		return t('A blob: one piece, no holes.', 'توده: یک تکه، بدون حفره.');
	});
</script>

<div class="gb">
	<CloudSvg
		{pts}
		{box}
		{r}
		clip
		maxHeight={320}
		pointRadius={4.6}
		label={t('Eighteen points with a disc of radius r around each', 'هجده نقطه که دور هر کدام قرصی به شعاع r کشیده شده است')}
	>
		{#snippet overlay(X, Y, s)}
			{#if b[1] > 0}
				<mask id="{uid}-free" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="300">
					<rect width="400" height="300" fill="white" />
					{#each pts as p, i (i)}
						<circle cx={X(p[0])} cy={Y(p[1])} r={r * s} fill="black" />
					{/each}
				</mask>
				<polygon points={ring.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ')} class="hole" mask="url(#{uid}-free)" />
			{/if}
		{/snippet}
	</CloudSvg>
	<div class="readout ui">
		<span class="chip"><TeX tex={`r = ${r.toFixed(2)}`} /></span>
		<span class="chip teal"><span class="k">{t('pieces', 'تکه‌ها')}</span> <TeX tex={`b_0 = ${b[0]}`} /></span>
		<span class="chip gold"><span class="k">{t('holes', 'حفره‌ها')}</span> <TeX tex={`b_1 = ${b[1]}`} /></span>
		<span class="mood">{mood}</span>
	</div>
	<div bind:clientWidth={stripW}>
		<svg
			bind:this={stripEl}
			class="strip"
			viewBox="0 0 {W} {2 * rowH + 30}"
			role="img"
			aria-label={t(
				'The number of pieces and of holes of the union of discs, as functions of the radius r',
				'تعداد تکه‌ها و تعداد حفره‌های اجتماع قرص‌ها، برحسب شعاع r'
			)}
			onpointerdown={(e) => {
				scrubbing = true;
				stripEl?.setPointerCapture(e.pointerId);
				scrub(e);
			}}
			onpointermove={(e) => scrubbing && scrub(e)}
			onpointerup={() => (scrubbing = false)}
			onpointercancel={() => (scrubbing = false)}
		>
			{#each ticks as v (v)}
				<line x1={X(v)} x2={X(v)} y1="2" y2={2 * rowH + 10} class="grid" />
				<text x={X(v)} y={2 * rowH + 24} class="tick" style:font-size={narrow ? '12.5px' : null}>{v}</text>
			{/each}
			<SvgTeX x={padL - 18} y={rowH / 2} tex="b_0" size={15} color="var(--teal)" w={30} h={22} />
			<SvgTeX x={padL - 18} y={rowH + 8 + rowH / 2} tex="b_1" size={15} color="var(--gold-bright)" w={30} h={22} />
			<!-- the two heights that matter, at the first step of each curve -->
			<text x={X(0) + 5} y="19" class="maxv" style:font-size={narrow ? '11.5px' : null}>{max0}</text>
			<text x={X(curve1[1][0]) + 5} y={rowH + 27} class="maxv" style:font-size={narrow ? '11.5px' : null}>{max1}</text>
			<line x1={padL} x2={padL + plotW} y1={rowH - 6} y2={rowH - 6} class="base" />
			<line x1={padL} x2={padL + plotW} y1={2 * rowH + 2} y2={2 * rowH + 2} class="base" />
			<path d={path0} class="curve teal" />
			<path d={path1} class="curve gold" />
			<line x1={X(r)} x2={X(r)} y1="0" y2={2 * rowH + 10} class="now" />
			<circle cx={X(r)} cy={2 * rowH + 10} r="4" class="knob" />
		</svg>
	</div>
	<div class="controls ui">
		<Timeline bind:value={r} min={0} max={RMAX} duration={7} label={t('Growing every disc', 'بزرگ شدن همهٔ قرص‌ها')} />
	</div>
</div>

<style>
	.gb {
		padding: 0.9rem 1rem 0.2rem;
	}
	.hole {
		fill: color-mix(in srgb, var(--rose) 26%, transparent);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.45rem 0.6rem;
		margin: 0.6rem 0 0.3rem;
		font-size: 0.82rem;
	}
	.chip {
		display: inline-flex;
		align-items: baseline;
		gap: 0.4rem;
		padding: 0.2rem 0.7rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		color: var(--ink-bright);
	}
	.chip .k {
		font-size: 0.64rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.chip.teal {
		color: var(--teal);
		border-color: rgba(95, 214, 207, 0.35);
	}
	.chip.gold {
		color: var(--gold-bright);
		border-color: rgba(244, 215, 156, 0.4);
	}
	.mood {
		color: var(--ink-dim);
		font-size: 0.82rem;
		min-width: 15rem;
		text-align: center;
	}
	.strip {
		display: block;
		width: 100%;
		max-width: 560px;
		margin: 0.3rem auto 0;
		cursor: ew-resize;
		touch-action: pan-y;
		user-select: none;
	}
	.grid {
		stroke: rgba(235, 229, 213, 0.06);
	}
	.base {
		stroke: rgba(235, 229, 213, 0.22);
	}
	.tick {
		fill: var(--ink-faint);
		font-family: var(--font-ui);
		font-size: 10.5px;
		text-anchor: middle;
	}
	.maxv {
		fill: var(--ink-dim);
		font-family: var(--font-ui);
		font-size: 10px;
	}
	.curve {
		fill: none;
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.curve.teal {
		stroke: var(--teal);
	}
	.curve.gold {
		stroke: var(--gold-bright);
	}
	.now {
		stroke: rgba(251, 246, 232, 0.8);
		stroke-dasharray: 3 3;
	}
	.knob {
		fill: var(--gold-bright);
		stroke: rgba(6, 9, 18, 0.9);
		stroke-width: 1.5;
	}
	.controls {
		display: flex;
		padding: 0.5rem 0 0.6rem;
	}
</style>
