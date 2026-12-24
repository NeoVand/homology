<script lang="ts">
	// ℝ² modulo the line W = span{(2, 1)}: each element of the quotient is a
	// whole line parallel to W. Every such line crosses the horizontal axis
	// exactly once, so the quotient is "a copy of a line": ℝ²/W ≅ ℝ.
	// Colours: W plays the part of a kernel (V/ker A ≅ im A comes next), so it is
	// gold, and its cosets are faint gold lines (W itself is the zero coset).
	// p is violet, q blue and their sum p + q green. The number at each crossing
	// point is the address of that line, and the addresses add as the lines do.
	import { onMount } from 'svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Handle from './Handle.svelte';
	import { isFa, t } from '$lib/i18n';
	import { makeView, clipLine, snap2, clamp, tfmt, add, mul, C, easeInOut, type V2 } from './geom';

	const view = makeView(520, 340, 40, 260, 170);
	let svg = $state<SVGSVGElement>();

	const W: V2 = [2, 1];
	// f(x, y) = x − 2y vanishes exactly on W, so it labels each parallel line
	const f = (v: V2) => v[0] - 2 * v[1];

	let p = $state<V2>([1, 2]);
	let q = $state<V2>([3, -1]);
	let raf = 0;
	// on narrow plates the drawing shrinks, so its labels grow
	let cw = $state(800);
	const k = $derived(cw < 520 ? 1.45 : 1);
	onMount(() => () => cancelAnimationFrame(raf));

	const pq = $derived(add(p, q));
	const same = $derived(Math.abs(f(p) - f(q)) < 1e-9);

	const lineAt = (c: number) => clipLine(view, [c, 0], W, 0);
	const family = Array.from({ length: 61 }, (_, i) => (i - 30) * 0.5).map((c) => ({ c, l: lineAt(c) }));
	const seg = (l: [V2, V2] | null) =>
		l ? { x1: view.X(l[0][0]), y1: view.Y(l[0][1]), x2: view.X(l[1][0]), y2: view.Y(l[1][1]) } : null;

	const lp = $derived(seg(lineAt(f(p))));
	const lq = $derived(seg(lineAt(f(q))));
	const lpq = $derived(seg(lineAt(f(pq))));
	const lw = seg(lineAt(0))!;

	const lim = (v: V2): V2 => [clamp(v[0], view.xmin + 0.4, view.xmax - 0.4), clamp(v[1], view.ymin + 0.4, view.ymax - 0.4)];
	const setP = (w: V2) => (p = snap2(lim(w), 0.5));
	const setQ = (w: V2) => (q = snap2(lim(w), 0.5));

	function slide() {
		// move p along its own coset: the coset (the violet line) does not change
		cancelAnimationFrame(raf);
		const from: V2 = [...p];
		// slide by a multiple of (2, 1) that keeps p inside the canvas, so it stays on its line
		const steps = [1.5, -1.5, 1, -1, 0.5, -0.5].map((k) => add(from, mul(k, W)));
		// best is a slide that keeps the sum in sight as well
		const to = steps.find((s) => onCanvas(s) && onCanvas(add(s, q))) ?? steps.find(onCanvas) ?? from;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const dur = reduced ? 0 : 1100;
		const t0 = performance.now();
		const step = (now: number) => {
			const u = dur ? Math.min(1, (now - t0) / dur) : 1;
			const e = easeInOut(u);
			p = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
			if (u < 1) raf = requestAnimationFrame(step);
			else p = snap2(to, 0.5);
		};
		raf = requestAnimationFrame(step);
	}
	const xs = (c: number) => view.X(c);
	const onCanvas = (v: V2) => lim(v)[0] === v[0] && lim(v)[1] === v[1];
	function joinP() {
		// a point q ≠ p on p's own line, on the canvas (a point clamped to the canvas could leave the line)
		q = [1, -1, 1.5, -1.5, 0.5, -0.5].map((k) => add(p, mul(k, W))).find(onCanvas) ?? [...p];
	}
	// the label p + q: above the green line and to the right, clear of the sides of the parallelogram,
	// unless the axis or its numbers would run through it
	const sumOff = $derived<V2>(pq[1] > 0.05 || pq[1] < -0.95 ? [12, -20] : pq[1] > -0.25 ? [-26, -15] : [22, 16]);
	const sumTeX = $derived(`{${tfmt(f(p))}} + ${f(q) < 0 ? `(${tfmt(f(q))})` : tfmt(f(q))} = ${tfmt(f(pq))}`);
	const ticks = Array.from({ length: 13 }, (_, i) => i - 6).filter((n) => n !== 0);
	// the numbers written on the axis; a line that repeats an earlier one is not numbered twice
	const feet = $derived(
		[
			{ c: f(p), color: C.violet },
			{ c: f(q), color: C.blue },
			{ c: f(pq), color: C.green },
			{ c: 0, color: C.gold }
		].filter((a, i, all) => Math.abs(a.c) <= 6.25 && all.findIndex((b) => Math.abs(b.c - a.c) < 1e-9) === i)
	);
</script>

<div class="qp" bind:clientWidth={cw}>
	<Svg viewBox="0 0 {view.w} {view.h}" maxHeight={380} bind:svg label={t(
			'The plane filled with faint gold lines, all parallel to a bold gold line W through the origin. Two draggable points p and q pick out a violet and a blue line; their sum p plus q picks out a green line. Each line meets the horizontal axis exactly once, at a point marked with its number, and the numbers of the first two lines add up to the number of the third.',
			'صفحه‌ای پر از خط‌های طلاییِ کم‌رنگ، همه موازی با خط طلاییِ پررنگ W که از مبدأ می‌گذرد. دو نقطهٔ کشیدنیِ p و q یک خط بنفش و یک خط آبی را مشخص می‌کنند و مجموعشان، p به‌علاوهٔ q، یک خط سبز را. هر خط محور افقی را درست یک بار قطع می‌کند، در نقطه‌ای که عددش کنارش نوشته شده است، و عددهای دو خط اول روی هم عدد خط سوم می‌شوند.'
		)}>
		<!-- the family of cosets -->
		{#each family as o (o.c)}
			{@const s = seg(o.l)}
			{#if s}<line {...s} class="fam" />{/if}
		{/each}
		<!-- the transversal: the horizontal axis, a faithful copy of ℝ²/W -->
		<line x1="0" y1={view.Y(0)} x2={view.w} y2={view.Y(0)} class="axis" />
		<line x1={view.X(0)} y1="0" x2={view.X(0)} y2={view.h} class="axis faint" />
		{#each ticks as n (n)}
			<line x1={xs(n)} y1={view.Y(0) - 3.5} x2={xs(n)} y2={view.Y(0) + 3.5} class="axis" />
		{/each}

		<line {...lw} class="w-halo" />
		<line {...lw} class="w" />

		{#if lpq}<line {...lpq} class="c-halo green" /><line {...lpq} class="c green" />{/if}
		{#if lq}<line {...lq} class="c-halo blue" /><line {...lq} class="c blue" />{/if}
		{#if lp}<line {...lp} class="c-halo violet" /><line {...lp} class="c violet" />{/if}

		<!-- the parallelogram that adds p and q -->
		<polygon class="para" points="{view.P([0, 0])} {view.P(p)} {view.P(pq)} {view.P(q)}" />

		<!-- where each coset crosses the axis: its "address" in ℝ²/W -->
		<circle cx={xs(0)} cy={view.Y(0)} r="5" class="foot gold" />
		<circle cx={xs(f(pq))} cy={view.Y(0)} r="5" class="foot green" />
		<circle cx={xs(f(q))} cy={view.Y(0)} r="5" class="foot blue" />
		<circle cx={xs(f(p))} cy={view.Y(0)} r="5" class="foot violet" />

		{#each feet as a (a.color)}
			<SvgTeX x={xs(a.c) + 11 * k} y={view.Y(0) + 15 * k} tex={tfmt(a.c)} color={a.color} size={14 * k} w={36 * k} />
		{/each}

		<SvgTeX x={view.X(-5.4)} y={view.Y(-2.7) - 19 * k} tex={'W'} color={C.gold} size={17 * k} w={30 * k} />

		{#if onCanvas(pq)}
			<circle cx={view.X(pq[0])} cy={view.Y(pq[1])} r="6" class="pt green" />
			<SvgTeX x={view.X(pq[0]) + sumOff[0] * k} y={view.Y(pq[1]) + sumOff[1] * k} tex={'\\mathbf p+\\mathbf q'} color={C.green} size={14 * k} w={60 * k} />
		{/if}

		<Handle {view} {svg} pos={q} color={C.blue} label={t('the point q', 'نقطهٔ q')} onmove={setQ} />
		<Handle {view} {svg} pos={p} color={C.violet} label={t('the point p', 'نقطهٔ p')} onmove={setP} />
		<SvgTeX x={view.X(p[0]) - 16 * k} y={view.Y(p[1]) - 16 * k} tex={'\\mathbf p'} color={C.violet} size={16 * k} w={24 * k} />
		<SvgTeX x={view.X(q[0]) + 16 * k} y={view.Y(q[1]) + 16 * k} tex={'\\mathbf q'} color={C.blue} size={16 * k} w={24 * k} />
	</Svg>
</div>

<div class="read ui">
	<div class="eqs">
		{#if isFa()}
			<span><TeX tex={`\\textcolor{${C.violet}}{\\mathbf p + W}`} /> محور را در <TeX tex={tfmt(f(p))} /> قطع می‌کند،</span>
			<span><TeX tex={`\\textcolor{${C.blue}}{\\mathbf q + W}`} /> در <TeX tex={tfmt(f(q))} />،</span>
			<span>و <TeX tex={`\\textcolor{${C.green}}{(\\mathbf p + \\mathbf q) + W}`} /> در <TeX tex={sumTeX} /></span>
		{:else}
			<span><TeX tex={`\\textcolor{${C.violet}}{\\mathbf p + W}\\ \\text{meets the axis at}\\ {${tfmt(f(p))}}`} /></span>
			<span><TeX tex={`\\textcolor{${C.blue}}{\\mathbf q + W}\\ \\text{at}\\ {${tfmt(f(q))}}`} /></span>
			<span><TeX tex={`\\textcolor{${C.green}}{(\\mathbf p + \\mathbf q) + W}\\ \\text{at}\\ ${sumTeX}`} /></span>
		{/if}
	</div>
	<p>
		{#if isFa()}
			{#if same}
				<strong class="g">همان خط!</strong> تفاضل <TeX tex={'\\mathbf p'} /> و <TeX tex={'\\mathbf q'} /> برابر
				<TeX tex={`(${tfmt(p[0] - q[0])},\\ ${tfmt(p[1] - q[1])})`} /> است که در <TeX tex={'W'} /> قرار دارد، پس
				<TeX tex={'\\mathbf p + W = \\mathbf q + W'} />: این دو در خارج‌قسمت یک عضوِ واحدند.
			{:else}
				هر خط موازی با <TeX tex={'W'} /> <em>یک</em> عضوِ <TeX tex={'\\mathbb R^2/W'} /> است و محور افقی را درست یک بار قطع می‌کند: خطی که از
				<TeX tex={'(x, y)'} /> می‌گذرد در عددِ <TeX tex={'x - 2y'} />. جمع کردن خط‌ها این عددها را جمع می‌کند، پس خارج‌قسمت درست مثل خط اعداد
				رفتار می‌کند: <TeX tex={'\\mathbb R^2/W \\cong \\mathbb R'} />.
			{/if}
		{:else if same}
			<strong class="g">Same line!</strong> <TeX tex={'\\mathbf p'} /> and <TeX tex={'\\mathbf q'} /> differ by
			<TeX tex={`(${tfmt(p[0] - q[0])},\\ ${tfmt(p[1] - q[1])})`} />, which lies in <TeX tex={'W'} />, so
			<TeX tex={'\\mathbf p + W = \\mathbf q + W'} />: in the quotient they are one and the same element.
		{:else}
			Each line parallel to <TeX tex={'W'} /> is <em>one</em> element of <TeX tex={'\\mathbb R^2/W'} />, and each crosses the
			horizontal axis exactly once: the line through <TeX tex={'(x, y)'} /> crosses at the number <TeX tex={'x - 2y'} />.
			Adding lines adds these numbers, so the quotient behaves exactly like the number line: <TeX tex={'\\mathbb R^2/W \\cong \\mathbb R'} />.
		{/if}
	</p>
</div>
<Controls>
	<Button variant="subtle" onclick={slide}>{t('Slide p along its line', 'لغزاندن p روی خطش')}</Button>
	<Button variant="subtle" onclick={joinP}>{t('Put q on p’s line', 'گذاشتن q روی خطِ p')}</Button>
</Controls>

<style>
	.qp {
		padding: 0.9rem 1rem 0.2rem;
	}
	/* a sum far away must not draw outside the plate */
	.qp :global(svg) {
		overflow: hidden;
	}
	/* the cosets of W: faint copies of W's gold */
	.fam {
		stroke: rgba(242, 208, 143, 0.1);
		stroke-width: 1;
	}
	.axis {
		stroke: rgba(235, 229, 213, 0.5);
		stroke-width: 1.4;
	}
	.axis.faint {
		stroke: rgba(235, 229, 213, 0.12);
		stroke-width: 1;
	}
	.w {
		stroke: var(--gold-bright);
		stroke-width: 2.6;
	}
	.w-halo {
		stroke: var(--gold-bright);
		stroke-width: 11;
		opacity: 0.16;
	}
	.c {
		stroke-width: 2.4;
	}
	.c-halo {
		stroke-width: 10;
		opacity: 0.15;
	}
	.c.violet,
	.c-halo.violet {
		stroke: var(--violet);
	}
	.c.blue,
	.c-halo.blue {
		stroke: var(--blue);
	}
	.c.green,
	.c-halo.green {
		stroke: var(--green);
	}
	.para {
		fill: rgba(132, 217, 162, 0.06);
		stroke: rgba(235, 229, 213, 0.38);
		stroke-width: 1.2;
		stroke-dasharray: 4 4;
	}
	.foot {
		stroke: #0b1122;
		stroke-width: 1.5;
	}
	.foot.violet,
	.pt.violet {
		fill: var(--violet);
	}
	.foot.blue {
		fill: var(--blue);
	}
	.foot.gold {
		fill: var(--gold-bright);
	}
	.foot.green,
	.pt.green {
		fill: var(--green);
	}
	.read {
		padding: 0.3rem 1.3rem 0.5rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		line-height: 1.55;
	}
	.eqs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.4rem;
		justify-content: center;
		color: var(--ink);
	}
	.read p {
		margin: 0.6rem 0 0;
		min-height: 3.2em;
	}
	.g {
		color: var(--green);
	}
</style>
