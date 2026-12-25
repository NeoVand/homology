<script lang="ts">
	// Solving A x = b for the rank-1 matrix A = [[1, 2], [2, 4]].
	// Left: the domain, with the kernel (solid gold) and — when b is reachable —
	// the solution set (dashed pale gold), a copy of the kernel shifted off the
	// origin: a coset of the kernel, so it wears the kernel's colour.
	// Right: the codomain, with the image (teal line) and the target b (teal when
	// it lies on the image, rose when it does not).
	// When b is off the image, a "measurement" y with yA = 0 but y·b ≠ 0
	// certifies that there is no solution.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Handle from './Handle.svelte';
	import Arrow from './Arrow.svelte';
	import { isFa, isolateMath, t as tr } from '$lib/i18n';
	import { makeView, clipLine, snap2, clamp, tfmt, C, type V2 } from './geom';

	const view = makeView(300, 300, 33);
	// the solution set is a coset of the kernel: the kernel's gold, paler (and dashed)
	const GOLD_PALE = both('#f9e9c4', '#a9741a');
	let svgL = $state<SVGSVGElement>();
	let svgR = $state<SVGSVGElement>();

	// A = [[1, 2], [2, 4]]: A x = (x₁ + 2x₂)·(1, 2)
	const Ax = (x: V2): V2 => [x[0] + 2 * x[1], 2 * x[0] + 4 * x[1]];
	const KER: V2 = [2, -1];
	const IMG: V2 = [1, 2];
	// y = (2, −1) satisfies yA = 0, so it measures 0 on the whole image
	const y = (v: V2) => 2 * v[0] - v[1];

	let b = $state<V2>([1.5, 3]);
	let x = $state<V2>([-0.5, 1]);
	// on phones each pane is a little smaller than its drawing, so the labels grow
	let cw = $state(800);
	const lk = $derived(cw < 520 ? 1.3 : 1);

	const yb = $derived(y(b));
	const solvable = $derived(Math.abs(yb) < 1e-9);
	const s = $derived(b[0]); // when solvable, b = s·(1, 2)
	const xp = $derived<V2>([s, 0]); // a particular solution
	const ax = $derived(Ax(x));
	const hit = $derived(solvable && Math.abs(ax[0] - b[0]) < 1e-9 && Math.abs(ax[1] - b[1]) < 1e-9);

	const kerLine = clipLine(view, [0, 0], KER, 0);
	const imgLine = clipLine(view, [0, 0], IMG, 0);
	const solLine = $derived(solvable ? clipLine(view, xp, KER, 0) : null);
	// level lines of the measurement y: 2u − v = c
	const levels = Array.from({ length: 19 }, (_, i) => i - 9)
		.map((c) => ({ c, l: clipLine(view, [c / 2, 0], IMG, 0) }))
		.filter((o) => o.l);

	const grid = (() => {
		const out: { x1: number; y1: number; x2: number; y2: number; axis: boolean }[] = [];
		for (let k = -4; k <= 4; k++) {
			out.push({ x1: view.X(k), y1: 0, x2: view.X(k), y2: view.h, axis: k === 0 });
			out.push({ x1: 0, y1: view.Y(k), x2: view.w, y2: view.Y(k), axis: k === 0 });
		}
		return out;
	})();

	const lim = (v: V2): V2 => [clamp(v[0], -4, 4), clamp(v[1], -4, 4)];
	const setB = (w: V2) => (b = snap2(lim(w), 0.5));
	const setX = (w: V2) => (x = snap2(lim(w), 0.5));
	const snapB = () => {
		// project b onto the image line, then round
		const t = Math.round(((b[0] + 2 * b[1]) / 5) * 2) / 2;
		b = [t, 2 * t];
		if (Math.abs(b[1]) > 4) b = [1.5, 3];
	};
	const L = (l: [V2, V2] | null) =>
		l ? { x1: view.X(l[0][0]), y1: view.Y(l[0][1]), x2: view.X(l[1][0]), y2: view.Y(l[1][1]) } : null;
	const k1 = L(kerLine)!;
	const i1 = L(imgLine)!;
	const sl = $derived(L(solLine));
</script>

<div class="sbc" bind:clientWidth={cw}>
	<div class="pane">
		<div class="ttl ui" dir={isFa() ? 'rtl' : 'ltr'}>
			{#if isFa()}فضای ورودی: بردارهای <TeX tex={'\\mathbf x'} />{:else}input space: the <TeX tex={'\\mathbf x'} />’s{/if}
		</div>
		<Svg viewBox="0 0 {view.w} {view.h}" maxHeight={330} bind:svg={svgL} label={tr(
				'The input plane. A solid gold line through the origin is the kernel of A. When b is reachable, a dashed pale-gold line parallel to it holds all solutions of A x = b. A violet point x can be dragged.',
				isolateMath('صفحهٔ ورودی. خط طلاییِ پُر که از مبدأ می‌گذرد هستهٔ A است. وقتی بشود به b رسید، خط‌چینی طلایی و کم‌رنگ، موازی با آن، همهٔ جواب‌های A x = b را نشان می‌دهد. نقطهٔ بنفشِ x را می‌شود کشید.')
			)}>
			{#each grid as g, i (i)}
				<line x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} class="grid" class:axis={g.axis} />
			{/each}
			<line {...k1} class="ker-halo" />
			<line {...k1} class="ker" />
			{#if sl}
				<line {...sl} class="sol-halo" />
				<line {...sl} class="sol" />
				<circle cx={view.X(xp[0])} cy={view.Y(xp[1])} r="4.5" class="xp" />
			{/if}
			<!-- under the gold kernel line, so the dashed solutions line (above it at first) stays clear -->
			<SvgTeX x={view.X(-3.1)} y={view.Y(0.95 - 0.22 * lk)} tex={'\\ker A'} color={C.gold} size={14 * lk} w={60 * lk} />
			{#if solvable}
				<!-- just above the dashed line, away from the kernel below it -->
				{@const lx = clamp(xp[0] + 2.2, -3.2, 3.6 - 0.4 * lk)}
				<SvgTeX x={view.X(lx)} y={view.Y(xp[1] - (lx - xp[0]) / 2 + 0.75 * lk)} tex={`\\text{${tr('solutions', 'جواب‌ها')}}`} color={GOLD_PALE} size={13 * lk} w={90 * lk} />
			{/if}
			<!-- x turns the solution set's pale gold when it is a solution -->
			<Arrow view={view} to={x} color={hit ? GOLD_PALE : C.violet} width={2.6} head={10} />
			<Handle view={view} svg={svgL} pos={x} color={hit ? GOLD_PALE : C.violet} label={tr('the input vector x', 'بردار ورودی x')} onmove={setX} />
			<SvgTeX x={view.X(x[0]) + 16 * lk} y={view.Y(x[1]) - 14 * lk} tex={'\\mathbf x'} color={hit ? GOLD_PALE : C.violet} size={15 * lk} w={24 * lk} />
		</Svg>
	</div>

	<div class="mid ui" aria-hidden="true"><span class="a">A</span><span class="arr h">⟶</span><span class="arr v">↓</span></div>

	<div class="pane">
		<div class="ttl ui" dir={isFa() ? 'rtl' : 'ltr'}>
			{#if isFa()}فضای خروجی: جایی که <TeX tex={'A\\mathbf x'} /> می‌نشیند{:else}output space: where <TeX tex={'A\\mathbf x'} /> lands{/if}
		</div>
		<Svg viewBox="0 0 {view.w} {view.h}" maxHeight={330} bind:svg={svgR} label={tr(
				'The output plane. The teal line through the origin is the image of A. A draggable target b is teal when it lies on the image and rose when it does not; then a family of rose level lines of the measurement y = 2u − v shows that b is out of reach.',
				isolateMath('صفحهٔ خروجی. خط فیروزه‌ای که از مبدأ می‌گذرد نگارهٔ A است. هدفِ b را می‌شود کشید: روی نگاره فیروزه‌ای است و بیرون از آن صورتی. وقتی بیرون باشد، دسته‌ای خط صورتی، که خط‌های ترازِ اندازه‌گیریِ y = 2u − v هستند، نشان می‌دهد نمی‌شود به b رسید.')
			)}>
			{#each grid as g, i (i)}
				<line x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} class="grid" class:axis={g.axis} />
			{/each}
			{#if !solvable}
				{#each levels as o (o.c)}
					{@const ll = L(o.l)!}
					<line {...ll} class="lvl" class:zero={o.c === 0} />
				{/each}
			{/if}
			<line {...i1} class="img-halo" />
			<line {...i1} class="img" />
			<SvgTeX x={view.X(-2.35 - 0.2 * lk)} y={view.Y(-3.2)} tex={'\\operatorname{im} A'} color={C.teal} size={14 * lk} w={60 * lk} />
			<Arrow view={view} to={ax} color={C.violet} width={2.4} head={10} opacity={0.9} />
			<Arrow view={view} to={b} color={solvable ? C.teal : C.rose} width={2.6} head={10} dashed={!solvable} />
			<Handle view={view} svg={svgR} pos={b} color={solvable ? C.teal : C.rose} label={tr('the target vector b', 'بردار هدف b')} onmove={setB} />
			<SvgTeX x={view.X(b[0]) + 16 * lk} y={view.Y(b[1]) - 14 * lk} tex={'\\mathbf b'} color={solvable ? C.teal : C.rose} size={15 * lk} w={24 * lk} />
		</Svg>
	</div>
</div>

<div class="read ui">
	<div class="eq"><TeX tex={`A=\\begin{pmatrix}1&2\\\\2&4\\end{pmatrix},\\quad \\mathbf b = (${tfmt(b[0])},\\ ${tfmt(b[1])}),\\quad A\\mathbf x = (${tfmt(ax[0])},\\ ${tfmt(ax[1])})`} /></div>
	{#if isFa()}
		{#if solvable}
			<p class="ok">
				<strong>جواب دارد.</strong> یکی از جواب‌ها <TeX tex={`\\mathbf x_p = (${tfmt(xp[0])},\\ 0)`} /> است و <em>همهٔ</em> جواب‌ها به شکلِ
				<TeX tex={`\\mathbf x_p + t\\,(2,-1)`} /> هستند: یعنی <span class="gp">خط‌چینِ طلایی</span>، نسخه‌ای از
				<span class="g">هستهٔ طلایی</span> که سُر خورده تا از <TeX tex={'\\mathbf x_p'} /> بگذرد. {#if hit}بردارِ
					<TeX tex={'\\mathbf x'} /> شما هم یکی از همین‌هاست.{:else}<TeX tex={'\\mathbf x'} /> را بکشید روی خط‌چین و ببینید که
					<TeX tex={'A\\mathbf x'} /> روی <TeX tex={'\\mathbf b'} /> می‌نشیند.{/if}
			</p>
		{:else}
			<p class="no">
				<strong>جواب ندارد.</strong> <TeX tex={'\\mathbf x'} /> هر چه باشد، <TeX tex={'A\\mathbf x'} /> از
				<span class="t">خط فیروزه‌ای</span>، یعنی نگاره، بیرون نمی‌رود. گواهی‌اش اندازه‌گیریِ <TeX tex={'y(u,v) = 2u - v'} /> است: روی هر دو
				ستون ۰ می‌دهد، <TeX tex={'y(1,2) = 0'} /> و <TeX tex={'y(2,4) = 0'} />، پس روی هر چیزی که <TeX tex={'A'} /> به آن می‌رسد هم ۰ می‌دهد، ولی
				<TeX tex={`y(\\mathbf b) = ${tfmt(yb)} \\neq 0`} />. روی خط‌های صورتی، <TeX tex={'y'} /> برابرِ <TeX tex={'\\pm 1'} />،
				<TeX tex={'\\pm 2'} /> و … است و روی خط فیروزه‌ای ۰.
			</p>
		{/if}
	{:else if solvable}
		<p class="ok">
			<strong>Solvable.</strong> One solution is <TeX tex={`\\mathbf x_p = (${tfmt(xp[0])},\\ 0)`} />, and
			<em>every</em> solution is <TeX tex={`\\mathbf x_p + t\\,(2,-1)`} />: the <span class="gp">dashed gold line</span>, a copy
			of the <span class="g">gold kernel</span> slid over to pass through <TeX tex={'\\mathbf x_p'} />. {#if hit}Your <TeX tex={'\\mathbf x'} /> is one of them.{:else}Drag
				<TeX tex={'\\mathbf x'} /> onto the dashed line and watch <TeX tex={'A\\mathbf x'} /> land on <TeX tex={'\\mathbf b'} />.{/if}
		</p>
	{:else}
		<p class="no">
			<strong>No solution.</strong> Whatever <TeX tex={'\\mathbf x'} /> is, <TeX tex={'A\\mathbf x'} /> stays on the
			<span class="t">teal line</span>, the image.
			The measurement <TeX tex={'y(u,v) = 2u - v'} /> proves it: it gives 0 on both columns,
			<TeX tex={'y(1,2) = 0'} /> and <TeX tex={'y(2,4) = 0'} />, hence 0 on everything <TeX tex={'A'} /> can reach, but
			<TeX tex={`y(\\mathbf b) = ${tfmt(yb)} \\neq 0`} />. The rose lines are where <TeX tex={'y'} /> equals ±1, ±2, …; on the teal line it is 0.
		</p>
	{/if}
</div>
<Controls>
	<Button variant="subtle" onclick={snapB}>{tr('Put b on the image', 'b را روی نگاره بگذار')}</Button>
	<Button variant="subtle" onclick={() => (b = [2, 1])}>{tr('Move b off the image', 'b را از نگاره بیرون ببر')}</Button>
	<Button variant="subtle" onclick={() => (x = [...xp])} disabled={!solvable}>{tr('Jump x to a solution', 'x را روی یک جواب ببر')}</Button>
</Controls>

<style>
	.sbc {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: 0.6rem;
		padding: 1rem 1.1rem 0.4rem;
		/* the arrow A runs from left to right in both languages */
		direction: ltr;
	}
	/* the vertical arrow is for the stacked phone layout; this rule must come before the media query */
	.mid .arr.v {
		display: none;
	}
	@media (max-width: 680px) {
		.sbc {
			grid-template-columns: minmax(0, 1fr);
			max-width: 24rem;
			margin: 0 auto;
		}
		.mid {
			flex-direction: row !important;
			justify-self: center;
			gap: 0.5rem !important;
		}
		.mid .arr.h {
			display: none;
		}
		.mid .arr.v {
			display: inline;
		}
	}
	.pane {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		border-radius: 10px;
		background: radial-gradient(circle at 50% 45%, rgba(40, 56, 110, 0.3), rgba(5, 8, 18, 0.12) 75%);
		padding: 0.5rem 0.4rem 0.4rem;
	}
	.ttl :global(.katex) {
		text-transform: none;
		letter-spacing: normal;
		font-size: 1.2em;
	}
	.ttl {
		text-align: center;
		font-size: 0.68rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
		font-weight: 600;
	}
	.mid {
		display: flex;
		flex-direction: column;
		align-items: center;
		/* violet, like the arrow A x it produces (gold is reserved for the kernel) */
		color: var(--violet);
		gap: 0.1rem;
	}
	.mid .a {
		font-family: var(--font-body);
		font-style: italic;
		font-size: 1.1rem;
	}
	.mid .arr {
		font-size: 1.5rem;
		line-height: 1;
	}
	.grid {
		stroke: rgba(235, 229, 213, 0.07);
	}
	.grid.axis {
		stroke: rgba(235, 229, 213, 0.26);
	}
	/* the kernel: solid gold; its coset, the solution set: dashed pale gold */
	.ker {
		stroke: var(--gold-bright);
		stroke-width: 2.6;
	}
	.ker-halo {
		stroke: var(--gold-bright);
		stroke-width: 11;
		opacity: 0.16;
	}
	.sol {
		stroke: var(--day, #c9932f) var(--night, var(--gold-pale));
		stroke-width: 2.6;
		stroke-dasharray: 8 5;
	}
	.sol-halo {
		stroke: var(--day, #c9932f) var(--night, var(--gold-pale));
		stroke-width: 11;
		opacity: 0.12;
	}
	.xp {
		fill: var(--day, #c9932f) var(--night, var(--gold-pale));
		stroke: var(--gold-bright);
		stroke-width: 1.5;
	}
	/* the image: teal */
	.img {
		stroke: var(--teal);
		stroke-width: 2.6;
	}
	.img-halo {
		stroke: var(--teal);
		stroke-width: 11;
		opacity: 0.18;
	}
	.lvl {
		stroke: var(--rose);
		stroke-width: 1;
		opacity: 0.45;
	}
	.lvl.zero {
		opacity: 0;
	}
	.read {
		padding: 0.4rem 1.3rem 0.6rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		line-height: 1.55;
	}
	.eq {
		text-align: center;
		color: var(--ink);
		overflow-x: auto;
		overflow-y: hidden;
		padding: 0.2rem 0;
	}
	/* solvable = b lies on the (teal) image */
	.ok strong {
		color: var(--teal);
	}
	.no strong {
		color: var(--rose);
	}
	.g {
		color: var(--gold-bright);
		font-weight: 600;
	}
	.gp {
		color: var(--day, #a9741a) var(--night, var(--gold-pale));
		font-weight: 600;
	}
	.t {
		color: var(--teal);
		font-weight: 600;
	}
	.read p {
		margin: 0.5rem 0 0;
		min-height: 4.6em;
	}
</style>
