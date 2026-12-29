<script lang="ts">
	// A ring that nobody has drawn (from the fifth film): twenty points, and nothing but the distances between them. Let the distance at which
	// two of them count as neighbours grow, and write down when every ring opens and when it closes.
	import CloudSvg from '$lib/figures/homology/persistence/CloudSvg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { faces, pairs, pieces, points, rings } from './ring';

	const DMAX = 4;
	let d = $state(0);
	let W = $state(700);
	const narrow = $derived(W < 520);

	const joined = $derived(pairs.filter((p) => p.d <= d).map((p) => [p.a, p.b] as [number, number]));
	const filled = $derived(faces.filter((f) => f.d <= d).map((f) => f.corners));
	const open = $derived(rings.filter((r) => r.from <= d && d < r.to));
	/** the one that stays longest */
	const big = rings.reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a));
	const parts = $derived(pieces(d));

	const eq = $derived(`\\(d = ${d.toFixed(2)}\\)`);
	const sub = $derived.by(() => {
		if (!joined.length) return t('Twenty points, and nobody has a neighbour.', 'بیست نقطه، و هنوز هیچ‌کس همسایه‌ای ندارد.');
		if (open.includes(big))
			return d - big.from < 0.25
				? t('Here another ring opens. How long will this one stay?', 'اینجا حلقهٔ دیگری باز شد. این یکی چقدر می‌ماند؟')
				: t('It is still open. This is the shape of the cloud.', 'هنوز باز است. شکلِ این ابر همین است.');
		if (d >= big.to) return t('Now the distance is so large that this ring has closed, too.', 'حالا فاصله آن‌قدر بزرگ است که این حلقه هم بسته شده است.');
		if (open.length) return t('A tiny ring has opened. It will not stay long.', 'حلقهٔ کوچکی باز شد. زیاد نمی‌ماند.');
		return parts > 1
			? t(`Neighbours find each other: ${parts} pieces are left.`, `همسایه‌ها همدیگر را پیدا می‌کنند: ${num(parts)} تکه مانده است.`)
			: t('All in one piece, and no ring.', 'همه یک تکه شده‌اند، و حلقه‌ای نیست.');
	});

	// how long every ring stays
	const w = $derived(narrow ? 340 : 560);
	const [L, R, ROW] = [14, 16, 13];
	const X = (v: number) => L + (v / DMAX) * (w - L - R);
	const H = rings.length * ROW + 34;
	const base = rings.length * ROW + 8;
	let strip: SVGSVGElement | undefined = $state();
	let held = false;
	function scrub(e: PointerEvent) {
		const box = strip!.getBoundingClientRect();
		d = Math.min(DMAX, Math.max(0, (((e.clientX - box.left) / box.width) * w - L) / (w - L - R)) * DMAX);
	}
</script>

<div class="hr" bind:clientWidth={W}>
	<div class="cloud">
		<CloudSvg
			pts={points}
			box={narrow ? { x0: -4.05, x1: 3.95, y0: -3.75, y1: 3.75 } : { x0: -5.6, x1: 5.4, y0: -3.75, y1: 3.75 }}
			r={d / 2}
			clip
			edges={joined}
			tris={filled}
			hiEdges={open.flatMap((r) => r.way)}
			pointRadius={narrow ? 4.6 : 3.2}
			maxHeight={narrow ? 340 : 440}
			label={t('Twenty points; those that are close enough to each other are joined', 'بیست نقطه؛ آن‌هایی که به اندازهٔ کافی به هم نزدیک‌اند به هم وصل شده‌اند')}
		/>
	</div>
	<div class="readout" aria-live="polite">
		<div class="eq">{@html renderMathInText(eq)}</div>
		<div class="sub">{sub}</div>
	</div>
	<svg
		bind:this={strip}
		class="strip"
		viewBox="0 0 {w} {H}"
		role="img"
		aria-label={t('For every ring a bar: from the distance at which it opens to the one at which it closes', 'برای هر حلقه یک خط: از فاصله‌ای که باز می‌شود تا فاصله‌ای که بسته می‌شود')}
		onpointerdown={(e) => {
			held = true;
			strip?.setPointerCapture(e.pointerId);
			scrub(e);
		}}
		onpointermove={(e) => held && scrub(e)}
		onpointerup={() => (held = false)}
		onpointercancel={() => (held = false)}
	>
		{#each rings as r, i (i)}
			{@const y = 6 + i * ROW}
			{#if d > r.from}<line x1={X(r.from)} x2={X(Math.min(d, r.to))} y1={y} y2={y} class="bar" class:open={d < r.to} />{/if}
		{/each}
		<line x1={X(0)} x2={X(DMAX)} y1={base} y2={base} class="axis" />
		{#each [0, 1, 2, 3, 4] as v (v)}
			<line x1={X(v)} x2={X(v)} y1={base} y2={base + 4} class="axis" />
			<text x={X(v)} y={base + 18} class="tick">{num(v)}</text>
		{/each}
		<line x1={X(d)} x2={X(d)} y1="0" y2={base} class="now" />
		<SvgTeX x={X(DMAX) - 34} y={base - 11} tex="d" size={15} color="var(--ink-dim)" w={24} h={20} />
	</svg>
</div>
<Controls>
	<Timeline bind:value={d} min={0} max={DMAX} duration={12} even from={t('nobody', 'هیچ‌کس')} to={t('everybody', 'همه')} label={t('Let the distance grow', 'بگذارید فاصله بزرگ شود')} />
</Controls>

<style>
	/* the largest disks do not end at an edge, they fade away */
	.cloud {
		mask-image: linear-gradient(to right, transparent, black 9%, black 91%, transparent), linear-gradient(to bottom, transparent, black 9%, black 91%, transparent);
		mask-composite: intersect;
	}
	.hr {
		padding: 0.8rem 1rem 0.6rem;
	}
	.readout {
		text-align: center;
		padding: 0.4rem 0 0.6rem;
		color: var(--ink-dim);
	}
	.eq {
		font-size: 1.1rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.2rem;
		font-size: 0.95rem;
		text-wrap: balance;
		min-height: 1.5em;
	}
	.strip {
		display: block;
		width: 100%;
		max-width: 560px;
		margin: 0 auto;
		cursor: ew-resize;
		touch-action: pan-y;
		user-select: none;
	}
	.bar {
		stroke: color-mix(in srgb, var(--gold) 55%, transparent);
		stroke-width: 5;
		stroke-linecap: round;
	}
	.bar.open {
		stroke: var(--gold-bright);
	}
	.axis {
		stroke: var(--line-strong);
	}
	.tick {
		font-family: var(--font-ui);
		font-size: 11px;
		fill: var(--ink-faint);
		text-anchor: middle;
	}
	.now {
		stroke: var(--ink-dim);
		stroke-dasharray: 3 3;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.1em;
		}
	}
</style>
