<script lang="ts">
	// A covector (a linear measurement) drawn as a stack of parallel level
	// lines; its value on a vector is the signed number of lines crossed.
	// mode "pullback": a map A: V → W, a measurement φ on W, and the pulled-back
	// measurement Aᵀφ = φ∘A on V, whose lines are the preimages of φ's lines.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Handle from './Handle.svelte';
	import Arrow from './Arrow.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { makeView, clipLine, snap2, clamp, tfmt, C, len, mul, type V2, type View } from './geom';

	let { mode = 'measure' }: { mode?: 'measure' | 'pullback' } = $props();

	const viewM = makeView(440, 340, 40, 190, 175);
	const viewP = makeView(300, 300, 34);

	let svgV = $state<SVGSVGElement>();
	let svgW = $state<SVGSVGElement>();

	// the measurement φ(x, y) = a·x + b·y, controlled through the point h where
	// the line φ = 1 is closest to the origin: φ = h / |h|²
	const V0: V2 = [2, 3];
	let h = $state<V2>([0.8, 0.4]);
	// (in pull-back mode v starts small, so that A v stays on the canvas for every map)
	// svelte-ignore state_referenced_locally
	let v = $state<V2>(mode === 'pullback' ? [1.5, 1] : V0);

	const phi = $derived.by<V2>(() => {
		const L2 = h[0] * h[0] + h[1] * h[1];
		return [h[0] / L2, h[1] / L2];
	});
	const ev = (f: V2, x: V2) => f[0] * x[0] + f[1] * x[1];

	type MapKey = 'shear' | 'stretch' | 'rotate' | 'flatten';
	let mapKey = $state<MapKey>('shear');
	// on narrow plates the drawings shrink, so their labels grow
	let cw = $state(800);
	const lk = $derived(cw < 460 ? 1.35 : 1);
	// matrices by rows [[p, q], [r, s]]
	const maps = $derived<Record<MapKey, { label: string; M: [[number, number], [number, number]] }>>({
		shear: { label: t('shear', 'کج کردن'), M: [[1, 1], [0, 1]] },
		stretch: { label: t('stretch', 'کشیدن'), M: [[2, 0], [0, 0.5]] },
		rotate: { label: t('rotate', 'چرخاندن'), M: [[0, -1], [1, 0]] },
		flatten: { label: t('flatten (rank 1)', 'تخت کردن (رتبهٔ ۱)'), M: [[1, 0.5], [2, 1]] }
	});
	const M = $derived(maps[mapKey].M);
	const Av = $derived<V2>([M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]]);
	// Aᵀφ = φ·A as a row vector
	const pull = $derived<V2>([phi[0] * M[0][0] + phi[1] * M[1][0], phi[0] * M[0][1] + phi[1] * M[1][1]]);

	const valueW = $derived(ev(phi, mode === 'pullback' ? Av : v));

	interface Stack {
		lines: { k: number; a: V2; b: V2 }[];
		ticks: { k: number; p: V2 }[];
	}
	/** the level lines f = k that cross the view, and number labels along a ruler */
	function stack(view: View, f: V2): Stack {
		const n2 = f[0] * f[0] + f[1] * f[1];
		const out: Stack = { lines: [], ticks: [] };
		if (n2 < 1e-10) return out;
		const nf = Math.sqrt(n2);
		const dir: V2 = [-f[1], f[0]];
		const R = Math.hypot(Math.max(-view.xmin, view.xmax), Math.max(-view.ymin, view.ymax));
		const kmax = Math.min(60, Math.ceil(R * nf));
		for (let k = -kmax; k <= kmax; k++) {
			const p: V2 = [(k * f[0]) / n2, (k * f[1]) / n2];
			const l = clipLine(view, p, dir, 0);
			if (l) out.lines.push({ k, a: l[0], b: l[1] });
		}
		// number the lines along one edge of the canvas, like the marks on a ruler:
		// the top edge for steep lines, the right edge for shallow ones
		const every = Math.max(1, Math.ceil(0.62 * nf));
		const steep = Math.abs(dir[1]) >= Math.abs(dir[0]);
		for (let k = -kmax; k <= kmax; k++) {
			if (k % every !== 0) continue;
			let p: V2;
			if (steep) {
				const yT = view.ymax - 0.32;
				p = [(k - f[1] * yT) / f[0], yT];
			} else {
				const xR = view.xmax - 0.32;
				p = [xR, (k - f[0] * xR) / f[1]];
			}
			if (p[0] < view.xmin + 0.3 || p[0] > view.xmax - 0.3 || p[1] < view.ymin + 0.3 || p[1] > view.ymax - 0.3) continue;
			out.ticks.push({ k, p });
		}
		return out;
	}
	const stackM = $derived(stack(viewM, phi));
	const stackW = $derived(stack(viewP, phi));
	const stackV = $derived(stack(viewP, pull));

	/** points along 0 → x where the measurement f passes a whole number */
	function crossings(f: V2, x: V2): V2[] {
		const val = ev(f, x);
		const out: V2[] = [];
		const n = Math.floor(Math.abs(val) + 1e-9);
		for (let k = 1; k <= Math.min(n, 60); k++) out.push(mul(k / Math.abs(val), x));
		return out;
	}
	const crossM = $derived(crossings(phi, v));
	const crossW = $derived(crossings(phi, Av));
	const nCross = $derived(crossM.length);
	const crossV = $derived(crossings(pull, v));

	const setH = (w: V2, view: View) => {
		let p: V2 = [clamp(w[0], view.xmin + 0.3, view.xmax - 0.3), clamp(w[1], view.ymin + 0.3, view.ymax - 0.3)];
		p = snap2(p, 0.1);
		const L = len(p);
		if (L < 0.35) p = mul(0.35 / (L || 1), L ? p : [1, 0]);
		h = p;
	};
	const setV = (w: V2, view: View) => {
		v = snap2([clamp(w[0], view.xmin + 0.3, view.xmax - 0.3), clamp(w[1], view.ymin + 0.3, view.ymax - 0.3)], 0.25);
	};
	/** turn v, at its length (or a little less near the edge), until it points along the level lines */
	const layV = () => {
		const k = Math.min(len(v) || 2, 3) / len(h);
		// a whole multiple when it fits, for the sake of short numbers
		v = mul(k > 1 ? Math.floor(k) : k, [-h[1], h[0]]);
	};
	const seg = (view: View, a: V2, b: V2) => ({ x1: view.X(a[0]), y1: view.Y(a[1]), x2: view.X(b[0]), y2: view.Y(b[1]) });
	const paren = (x: number) => (x < 0 ? `(${tfmt(x)})` : tfmt(x));
	const rowTeX = (f: V2) => `\\begin{pmatrix} ${tfmt(f[0])} & ${tfmt(f[1])} \\end{pmatrix}`;
	const matTeX2 = $derived(`\\begin{pmatrix} ${tfmt(M[0][0])} & ${tfmt(M[0][1])} \\\\ ${tfmt(M[1][0])} & ${tfmt(M[1][1])} \\end{pmatrix}`);
	const grid = (view: View) => {
		const out: { x1: number; y1: number; x2: number; y2: number; axis: boolean }[] = [];
		for (let k = Math.ceil(view.xmin); k <= Math.floor(view.xmax); k++)
			out.push({ x1: view.X(k), y1: 0, x2: view.X(k), y2: view.h, axis: k === 0 });
		for (let k = Math.ceil(view.ymin); k <= Math.floor(view.ymax); k++)
			out.push({ x1: 0, y1: view.Y(k), x2: view.w, y2: view.Y(k), axis: k === 0 });
		return out;
	};
	// the label of A v: beyond the tip, or beside the arrow when the tip is near the edge
	const avTag = $derived.by<V2>(() => {
		const x = viewP.X(Av[0]);
		const y = viewP.Y(Av[1]);
		if (y - 24 * lk > 26 && x + 34 * lk < viewP.w) return [x + 18 * lk, y - 14 * lk];
		return [clamp(x - 46 * lk, 18 * lk, viewP.w - 18 * lk), clamp(y + 12, 44, viewP.h - 14)];
	});
	const gridM = grid(viewM);
	const gridP = grid(viewP);
</script>

{#snippet stackLines(view: View, st: Stack)}
	{#each st.lines as s (s.k)}
		<line {...seg(view, s.a, s.b)} class="lvl" class:zero={s.k === 0} class:pos={s.k > 0} />
	{/each}
	{#each st.ticks as m (m.k)}
		<text x={view.X(m.p[0])} y={view.Y(m.p[1])} class="ktag" class:z={m.k === 0} text-anchor="middle" dominant-baseline="central"
			>{m.k < 0 ? '−' + -m.k : m.k}</text
		>
	{/each}
{/snippet}

{#snippet gridLines(g: { x1: number; y1: number; x2: number; y2: number; axis: boolean }[])}
	{#each g as l, i (i)}
		<line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} class="grid" class:axis={l.axis} />
	{/each}
{/snippet}

{#if mode === 'measure'}
	<div class="cs" bind:clientWidth={cw}>
		<Svg viewBox="0 0 {viewM.w} {viewM.h}" maxHeight={380} bind:svg={svgW} label={t(
				'A family of parallel blue lines, numbered 0, 1, 2 and so on, drawn evenly across the plane: the level lines of a measurement. A violet arrow v can be dragged; gold dots mark where it crosses the lines after line 0, and the level its tip reaches is the value of the measurement on v.',
				'دسته‌ای خط آبیِ موازی و هم‌فاصله در سراسر صفحه با شماره‌های ۰ و ۱ و ۲ و به همین ترتیب: خط‌های تراز یک اندازه‌گیری. پیکان بنفش v را می‌توان کشید؛ نقطه‌های طلایی جاهایی را نشان می‌دهند که پیکان پس از خط ۰ خط‌ها را قطع می‌کند، و ترازی که نوکش به آن می‌رسد مقدار اندازه‌گیری روی v است.'
			)}>
			{@render gridLines(gridM)}
			{@render stackLines(viewM, stackM)}
			<Arrow view={viewM} to={v} color={C.violet} width={3} />
			<circle cx={viewM.X(0)} cy={viewM.Y(0)} r="3.5" class="origin" />
			<Handle view={viewM} svg={svgW} pos={v} color={C.violet} label={t('tip of the vector v', 'نوک بردار v')} onmove={(w) => setV(w, viewM)} />
			<Handle view={viewM} svg={svgW} pos={h} color={C.blue} r={6} label={t('the measurement: drag the line marked 1', 'اندازه‌گیری: خطی را که با ۱ نشان شده بکشید')} onmove={(w) => setH(w, viewM)} step={0.1} />
			<!-- above the handles, so that no crossing hides under one -->
			{#each crossM as c, i (i)}
				<circle cx={viewM.X(c[0])} cy={viewM.Y(c[1])} r="4.2" class="cross" />
			{/each}
			<SvgTeX x={viewM.X(v[0]) + 18 * lk} y={viewM.Y(v[1]) - 16 * lk} tex={'\\mathbf v'} color={C.violet} size={17 * lk} w={24 * lk} />
		</Svg>
	</div>
	<div class="read ui">
		<div class="eqs">
			<!-- two unbreakable pieces, so a narrow plate wraps between them rather than before the result -->
			<span class="nw"><TeX tex={`\\varphi = ${rowTeX(phi)},`} /></span>
			<span class="nw"><TeX tex={`\\varphi(\\mathbf v) = ${tfmt(phi[0])}\\cdot ${paren(v[0])} + ${tfmt(phi[1])}\\cdot ${paren(v[1])} = \\textcolor{${C.gold}}{${tfmt(valueW)}}`} /></span>
		</div>
		<p>
			{#if isFa()}
				{#if Math.abs(valueW) < 1e-9}
					پیکان در امتداد خط‌ها می‌رود و هیچ‌کدام را قطع نمی‌کند: اندازه‌گیری عدد <TeX tex={'0'} /> را نشان می‌دهد.
				{:else if nCross === 0}
					پیکان پیش از رسیدن به خط بعدی تمام می‌شود: اندازه‌گیری فقط <TeX tex={tfmt(valueW)} /> را نشان می‌دهد.
				{:else}
					پیکان <strong class="g">{num(nCross)}</strong> خط را در جهتِ {valueW > 0 ? 'بالا رفتنِ' : 'پایین آمدنِ'} شماره‌ها قطع می‌کند، و
					اندازه‌گیری عدد <TeX tex={tfmt(valueW)} /> را نشان می‌دهد.
				{/if}
				دستگیرهٔ آبیِ کوچک را (روی خطی که شمارهٔ ۱ دارد) بکشید تا اندازه‌گیری عوض شود: اگر آن را <em>بیرون</em> بکشید خط‌ها از هم دور
				می‌شوند و اندازه‌گیری <em>کوچک‌تر</em> می‌شود.
			{:else}
				{#if Math.abs(valueW) < 1e-9}
					The arrow runs along the lines and crosses none of them: the measurement reads <TeX tex={'0'} />.
				{:else if nCross === 0}
					The arrow stops before it reaches the next line: the measurement reads only <TeX tex={tfmt(valueW)} />.
				{:else}
					The arrow crosses <strong class="g">{nCross}</strong>
					{nCross === 1 ? 'line' : 'lines'} going {valueW > 0 ? 'up' : 'down'} the numbering, and the measurement reads
					<TeX tex={tfmt(valueW)} />.
				{/if}
				Drag the small blue handle (on the line marked 1) to change the measurement: pulling it
				<em>out</em> spreads the lines and makes the measurement <em>smaller</em>.
			{/if}
		</p>
	</div>
	<Controls>
		<Button variant="subtle" onclick={() => ((h = [0.8, 0.4]), (v = V0))}>{t('Reset', 'از نو')}</Button>
		<Button variant="subtle" onclick={() => (h = [h[0] / 2, h[1] / 2])}>{t('Double φ (lines twice as dense)', 'دو برابر کردن φ (خط‌ها دو برابر فشرده‌تر)')}</Button>
		<Button variant="subtle" onclick={layV}>{t('Lay v along the lines', 'خواباندن v در امتداد خط‌ها')}</Button>
	</Controls>
{:else}
	<div class="pb" bind:clientWidth={cw}>
		<div class="pane">
			<div class="ttl ui" dir={isFa() ? 'rtl' : 'ltr'}>
				<TeX tex={'V'} />{t(', with the pulled-back measurement', '، با اندازه‌گیریِ پس‌کشیدهٔ')} <TeX tex={'A^{\\mathsf T}\\varphi'} />
			</div>
			<Svg viewBox="0 0 {viewP.w} {viewP.h}" maxHeight={330} bind:svg={svgV} label={t(
					'The space V, with a draggable violet vector v and the level lines of the pulled-back measurement A-transpose phi.',
					'فضای V، با بردار بنفشِ کشیدنیِ v و خط‌های ترازِ اندازه‌گیریِ پس‌کشیده، ترانهادهٔ A روی φ.'
				)}>
				{@render gridLines(gridP)}
				{@render stackLines(viewP, stackV)}
				<Arrow view={viewP} to={v} color={C.violet} width={2.8} head={11} />
				<circle cx={viewP.X(0)} cy={viewP.Y(0)} r="3" class="origin" />
				<Handle view={viewP} svg={svgV} pos={v} color={C.violet} label={t('the vector v', 'بردار v')} onmove={(w) => setV(w, viewP)} />
				{#each crossV as c, i (i)}
					<circle cx={viewP.X(c[0])} cy={viewP.Y(c[1])} r="3.8" class="cross" />
				{/each}
				<SvgTeX x={viewP.X(v[0]) + 16 * lk} y={viewP.Y(v[1]) - 14 * lk} tex={'\\mathbf v'} color={C.violet} size={16 * lk} w={24 * lk} />
			</Svg>
		</div>
		<div class="mid ui" aria-hidden="true">
			<span class="fw"><TeX tex={'A'} /><span class="h">⟶</span><span class="v">↓</span></span>
			<span class="bw"><span class="h">⟵</span><span class="v">↑</span><TeX tex={'A^{\\mathsf T}'} /></span>
		</div>
		<div class="pane">
			<div class="ttl ui" dir={isFa() ? 'rtl' : 'ltr'}>
				<TeX tex={'W'} />{t(', with the measurement', '، با اندازه‌گیریِ')} <TeX tex={'\\varphi'} />
			</div>
			<Svg viewBox="0 0 {viewP.w} {viewP.h}" maxHeight={330} bind:svg={svgW} label={t(
					'The space W, with the image A v of the vector and the level lines of the measurement phi, whose spacing and direction can be dragged.',
					'فضای W، با نگارهٔ بردار، یعنی \u2066A v\u2069، و خط‌های ترازِ اندازه‌گیریِ φ که فاصله و جهتشان را می‌توان با کشیدن عوض کرد.'
				)}>
				{@render gridLines(gridP)}
				{@render stackLines(viewP, stackW)}
				<Arrow view={viewP} to={Av} color={C.violet} width={2.8} head={11} />
				<circle cx={viewP.X(0)} cy={viewP.Y(0)} r="3" class="origin" />
				<Handle view={viewP} svg={svgW} pos={h} color={C.blue} r={6} step={0.1} label={t('the measurement phi: drag the line marked 1', 'اندازه‌گیری φ: خطی را که با ۱ نشان شده بکشید')} onmove={(w) => setH(w, viewP)} />
				{#each crossW as c, i (i)}
					<circle cx={viewP.X(c[0])} cy={viewP.Y(c[1])} r="3.8" class="cross" />
				{/each}
				<SvgTeX x={avTag[0]} y={avTag[1]} tex={'A\\mathbf v'} color={C.violet} size={15 * lk} w={36 * lk} />
			</Svg>
		</div>
	</div>
	<div class="read ui">
		<div class="eqs">
			<span class="nw"><TeX tex={`A = ${matTeX2},`} /></span>
			<span class="nw"><TeX tex={`\\varphi = ${rowTeX(phi)},`} /></span>
			<span class="nw"><TeX tex={`A^{\\mathsf T}\\varphi = \\varphi A = ${rowTeX(pull)}`} /></span>
		</div>
		<div class="eqs">
			<TeX tex={`\\varphi(A\\mathbf v) = \\textcolor{${C.gold}}{${tfmt(valueW)}} = (A^{\\mathsf T}\\varphi)(\\mathbf v)`} />
		</div>
		<p>
			{#if isFa()}
				عدد در هر دو طرف یکی است: اندازه گرفتنِ <TeX tex={'A\\mathbf v'} /> با <TeX tex={'\\varphi'} /> همان اندازه گرفتنِ
				<TeX tex={'\\mathbf v'} /> با اندازه‌گیریِ پس‌کشیدهٔ <TeX tex={'A^{\\mathsf T}\\varphi'} /> است. خط‌های آن در
				<TeX tex={'V'} /> درست همان نقطه‌هایی‌اند که <TeX tex={'A'} /> روی خط‌های <TeX tex={'W'} /> می‌برد.
				{#if len(pull) < 1e-9}<strong class="r">اینجا <TeX tex={'A^{\\mathsf T}\\varphi = 0'} />:</strong>
					<TeX tex={'\\varphi'} /> روی هر چه <TeX tex={'A'} /> به آن می‌رسد صفر است، پس در <TeX tex={'V'} /> چیزی برای اندازه گرفتن
					نمی‌ماند.{/if}
			{:else}
				Same number on both sides: measuring <TeX tex={'A\\mathbf v'} /> with <TeX tex={'\\varphi'} /> is the same as measuring
				<TeX tex={'\\mathbf v'} /> with the pulled-back <TeX tex={'A^{\\mathsf T}\\varphi'} />. Its lines in <TeX tex={'V'} /> are exactly the
				points that <TeX tex={'A'} /> sends onto the lines in <TeX tex={'W'} />.
				{#if len(pull) < 1e-9}<strong class="r">Here <TeX tex={'A^{\\mathsf T}\\varphi = 0'} />:</strong> <TeX tex={'\\varphi'} />
					vanishes on everything <TeX tex={'A'} /> can reach, so nothing is left to measure in <TeX tex={'V'} />.{/if}
			{/if}
		</p>
	</div>
	<Controls>
		<Segmented
			bind:value={mapKey}
			label={t('the map A', 'نگاشت A')}
			options={(Object.keys(maps) as MapKey[]).map((k) => ({ value: k, label: maps[k].label }))}
		/>
		{#if mapKey === 'flatten'}
			<Button variant="subtle" onclick={() => (h = [0.8, -0.4])}>{t('Make φ vanish on the image', 'صفر کردن φ روی نگاره')}</Button>
		{/if}
	</Controls>
{/if}

<style>
	.cs {
		padding: 0.9rem 1rem 0.2rem;
	}
	.pb {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: 0.6rem;
		padding: 1rem 1.1rem 0.4rem;
		/* A runs from left to right in both languages, and its transpose back */
		direction: ltr;
	}
	/* the vertical arrows are for the stacked phone layout; this rule must come before the media query */
	.mid .v {
		display: none;
	}
	@media (max-width: 680px) {
		.pb {
			grid-template-columns: minmax(0, 1fr);
			max-width: 24rem;
			margin: 0 auto;
		}
		.mid {
			flex-direction: row !important;
			justify-content: center;
			gap: 1.4rem !important;
		}
		.mid .h {
			display: none;
		}
		.mid .v {
			display: inline;
		}
	}
	/* long arrows (A v for a stretching map) must not escape their panel */
	.pane :global(svg) {
		overflow: hidden;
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
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-faint);
		font-weight: 600;
	}
	.mid {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		align-items: center;
		font-size: 0.85rem;
	}
	.fw,
	.bw {
		display: inline-flex;
		align-items: center;
		gap: 0.35em;
	}
	.fw {
		color: var(--violet);
	}
	.bw {
		color: var(--blue);
	}
	.grid {
		stroke: rgba(235, 229, 213, 0.06);
	}
	.grid.axis {
		stroke: rgba(235, 229, 213, 0.22);
	}
	.lvl {
		stroke: rgba(116, 169, 255, 0.42);
		stroke-width: 1.3;
	}
	.lvl.pos {
		stroke: rgba(116, 169, 255, 0.62);
	}
	.lvl.zero {
		stroke: rgba(190, 215, 255, 0.95);
		stroke-width: 2;
	}
	.cs text.ktag,
	.pane text.ktag {
		font-family: var(--font-ui);
		font-size: 12.5px;
		font-weight: 600;
		fill: rgba(190, 215, 255, 0.95);
		paint-order: stroke;
		stroke: #0b1122;
		stroke-width: 4px;
		stroke-linejoin: round;
	}
	.cs text.ktag.z,
	.pane text.ktag.z {
		fill: #ffffff;
	}

	.cross {
		pointer-events: none;
		fill: var(--gold-bright);
		stroke: #0b1122;
		stroke-width: 1.2;
		filter: drop-shadow(0 0 4px rgba(242, 208, 143, 0.8));
	}
	.origin {
		fill: var(--ink-bright);
	}
	.read {
		padding: 0.4rem 1.3rem 0.6rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		line-height: 1.55;
	}
	.eqs .nw {
		white-space: nowrap;
		margin: 0 0.6em;
	}
	.eqs {
		direction: ltr;
		text-align: center;
		color: var(--ink);
		overflow-x: auto;
		overflow-y: hidden;
		padding: 0.15rem 0;
	}
	.read p {
		margin: 0.5rem 0 0;
	}
	.g {
		color: var(--gold-bright);
	}
	.r {
		color: var(--rose);
	}
	/* phones: the drawings shrink, so their level numbers grow */
	@container figure (max-width: 34rem) {
		.cs text.ktag,
		.pane text.ktag {
			font-size: 15px;
		}
	}
</style>
