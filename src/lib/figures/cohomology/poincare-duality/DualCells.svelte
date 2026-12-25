<script lang="ts">
	// The dual cell decomposition: a dual vertex in each triangle, a dual edge
	// across each edge, a dual face around each vertex. Point at anything to see
	// its partner; the timeline fades from one decomposition to the other, and
	// the pointer picks cells in whichever is in front.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import { squareModel, type FlatModel, type Pt } from '../cup-product/flat';
	import { boxMap, type Map2 } from '../cup-product/draw';
	import { num, t } from '$lib/i18n';
	import { dualCells, hexPatch } from './duality';

	type Sel = { kind: 'v' | 'e' | 't'; i: number } | null;
	let mode = $state<'patch' | 'torus'>('patch');
	let fade = $state(0.3); // 0: the triangulation in front, 1: its dual
	let svgEl = $state<SVGSVGElement>();

	const VB = { w: 520, h: 440 };
	const models: Record<'patch' | 'torus', { M: FlatModel; map: Map2 }> = {
		patch: { M: hexPatch(2, 1), map: boxMap(-2.45, 2.45, -2.07, 2.07, 30, 12, 460, 389) },
		torus: { M: squareModel('torus', 3), map: boxMap(0, 1, 0, 1, 90, 40, 340, 340) }
	};
	const centreV = (M: FlatModel, c: Pt) => M.vertexPts.findIndex((ps) => ps.some((p) => Math.abs(p[0] - c[0]) < 1e-9 && Math.abs(p[1] - c[1]) < 1e-9));
	// one selection per triangulation, so switching never points into the wrong model
	let selPatch = $state<Sel>({ kind: 'v', i: centreV(models.patch.M, [0, 0]) });
	let selTorus = $state<Sel>({ kind: 'v', i: centreV(models.torus.M, [1 / 3, 1 / 3]) });
	const sel = $derived(mode === 'patch' ? selPatch : selTorus);
	function setSel(s: Sel) {
		if (mode === 'patch') selPatch = s;
		else selTorus = s;
	}
	const cur = $derived(models[mode]);
	const C = $derived(dualCells(cur.M));
	const D = $derived(cur.M.D);

	const P = (p: Pt) => cur.map(p);
	const pts = (ps: Pt[]) => ps.map((p) => P(p).map((x) => x.toFixed(1)).join(',')).join(' ');

	// interior vertices of the patch (complete dual faces)
	const isFull = (v: number) => mode === 'torus' || C.dualFace[v].length === 6;
	const edgeFull = (e: number) => C.dualEdge[e].length === 2;

	// pointer → nearest cell, in the world that is in front
	function locate(ev: PointerEvent) {
		if (!svgEl) return;
		const r = svgEl.getBoundingClientRect();
		const sx = ((ev.clientX - r.left) / r.width) * VB.w;
		const sy = ((ev.clientY - r.top) / r.height) * VB.h;
		const q: [number, number] = [sx, sy];
		const d2 = (a: number[], b: number[]) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
		const segDist = (a: number[], b: number[]) => {
			const vx = b[0] - a[0];
			const vy = b[1] - a[1];
			const L = vx * vx + vy * vy || 1;
			const u = Math.max(0, Math.min(1, ((q[0] - a[0]) * vx + (q[1] - a[1]) * vy) / L));
			return Math.hypot(q[0] - a[0] - u * vx, q[1] - a[1] - u * vy);
		};
		const primal = fade < 0.5;
		let best: Sel = null;
		let bd = 13;
		if (primal) {
			cur.M.vertexPts.forEach((ps, v) => ps.forEach((p) => {
				const d = Math.sqrt(d2(P(p), q));
				if (d < bd) ((bd = d), (best = { kind: 'v', i: v }));
			}));
			if (!best) {
				let be = 8;
				cur.M.edgeSegs.forEach((segs, e) => segs.forEach((s) => {
					const d = segDist(P(s.a), P(s.b));
					if (d < be) ((be = d), (best = { kind: 'e', i: e }));
				}));
			}
			if (!best) {
				cur.M.triPts.forEach((tri, k) => {
					if (inside(q, tri.map(P))) best = { kind: 't', i: k };
				});
			}
		} else {
			C.dualVertex.forEach((b, k) => {
				const d = Math.sqrt(d2(P(b), q));
				if (d < bd) ((bd = d), (best = { kind: 't', i: k }));
			});
			if (!best) {
				let be = 8;
				C.dualEdge.forEach((halves, e) => halves.forEach(([a, b]) => {
					const d = segDist(P(a), P(b));
					if (d < be) ((be = d), (best = { kind: 'e', i: e }));
				}));
			}
			if (!best) {
				C.dualFace.forEach((kites, v) => kites.forEach((k) => {
					if (inside(q, k.map(P))) best = { kind: 'v', i: v };
				}));
			}
		}
		if (best) setSel(best);
	}
	function inside(q: number[], poly: number[][]) {
		let c = false;
		for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
			const [xi, yi] = poly[i];
			const [xj, yj] = poly[j];
			if (yi > q[1] !== yj > q[1] && q[0] < ((xj - xi) * (q[1] - yi)) / (yj - yi) + xi) c = !c;
		}
		return c;
	}

	const describe = $derived.by(() => {
		if (!sel) return { a: '', b: '', text: '' };
		if (sel.kind === 'v') {
			const sides = C.dualFace[sel.i].length;
			return {
				a: t('vertex (0-cell)', 'رأس (سلول صفربعدی)'),
				b: t('dual face (2-cell)', 'وجه دوگان (سلول دوبعدی)'),
				text: isFull(sel.i)
					? t(
							`The dual face around this vertex is a ${sides}-sided region: one side for each edge at the vertex, one corner for each triangle.`,
							`وجه دوگانِ دور این رأس ناحیه‌ای ${num(sides)}ضلعی است: برای هر یالِ این رأس یک ضلع دارد و برای هر مثلثِ آن یک گوشه.`
						)
					: t('This vertex lies on the rim of the patch, so its dual face is cut off there.', 'این رأس روی لبهٔ تکه است، پس وجه دوگانش همان‌جا بریده می‌شود.')
			};
		}
		if (sel.kind === 'e')
			return {
				a: t('edge (1-cell)', 'یال (سلول یک‌بعدی)'),
				b: t('dual edge (1-cell)', 'یال دوگان (سلول یک‌بعدی)'),
				text: edgeFull(sel.i)
					? t(
							'The dual edge joins the centres of the two triangles on either side and crosses the edge once, at its midpoint.',
							'یال دوگان مرکز دو مثلثِ دو سوی این یال را به هم وصل می‌کند و یک بار، در وسط یال، از آن می‌گذرد.'
						)
					: t('An edge on the rim has only one triangle beside it, so its dual edge stops there.', 'کنار یالی که روی لبه است فقط یک مثلث هست، پس یال دوگانش همان‌جا تمام می‌شود.')
			};
		return {
			a: t('triangle (2-cell)', 'مثلث (سلول دوبعدی)'),
			b: t('dual vertex (0-cell)', 'رأس دوگان (سلول صفربعدی)'),
			text: t(
				'The dual vertex is the centre of the triangle. Its three dual edges cross the three sides of the triangle.',
				'رأس دوگان مرکز مثلث است. سه یالِ دوگانِ آن از سه ضلع مثلث می‌گذرند.'
			)
		};
	});
	const primalOp = $derived(1 - 0.78 * fade);
	const dualOp = $derived(0.18 + 0.82 * fade);
	const hue = (v: number) => [both('rgba(164,147,255,0.16)'), both('rgba(116,169,255,0.14)'), both('rgba(242,141,182,0.12)')][v % 3];
</script>

<div class="dc">
	<div class="top ui">
		<Segmented
			bind:value={mode}
			label={t('Which triangulation', 'کدام مثلث‌بندی')}
			options={[
				{ value: 'patch', label: t('A patch of the plane', 'تکه‌ای از صفحه') },
				{ value: 'torus', label: t('The torus (3 × 3)', 'چنبره (۳ در ۳)') }
			]}
		/>
	</div>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="pic" onpointermove={(e) => e.pointerType === 'mouse' && locate(e)} onpointerdown={locate}>
		<Svg bind:svg={svgEl} viewBox="0 0 {VB.w} {VB.h}" maxHeight={460} label={t(
				'A triangulated surface drawn together with its dual cell decomposition. Pointing at a vertex, edge or triangle highlights the dual face, dual edge or dual vertex that corresponds to it.',
				'رویه‌ای مثلث‌بندی‌شده همراه با تجزیهٔ آن به سلول‌های دوگان. با اشاره به هر رأس، یال یا مثلث، وجه، یال یا رأس دوگانِ متناظرش روشن می‌شود.'
			)}>
			{#if mode === 'torus'}
				<GluingSquare preset="torus" x={90} y={40} size={340} fill={false} />
			{/if}
			<!-- dual faces (kites of the barycentric subdivision), tinted by vertex -->
			{#each C.dualFace as kites, v (v)}
				{#each kites as k, j (j)}
					<polygon points={pts(k)} fill={hue(v)} opacity={isFull(v) ? dualOp : dualOp * 0.45} />
				{/each}
			{/each}
			<!-- primal triangles and edges -->
			{#each cur.M.triPts as tri, k (k)}
				<polygon points={pts(tri)} class="ptri" class:hot={sel?.kind === 't' && sel.i === k} style="opacity:{primalOp}" />
			{/each}
			{#each cur.M.edgeSegs as segs, e (e)}
				{#each segs as s, j (j)}
					{@const a = P(s.a)}
					{@const b = P(s.b)}
					<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="pedge" class:hot={sel?.kind === 'e' && sel.i === e} style="opacity:{sel?.kind === 'e' && sel.i === e ? 1 : primalOp}" />
				{/each}
			{/each}
			<!-- dual edges -->
			{#each C.dualEdge as halves, e (e)}
				{#each halves as [a, b], j (j)}
					{@const A = P(a)}
					{@const B = P(b)}
					<line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} class="dedge" class:cut={!edgeFull(e)} class:hot={sel?.kind === 'e' && sel.i === e} style="opacity:{sel?.kind === 'e' && sel.i === e ? 1 : dualOp}" />
				{/each}
			{/each}
			<!-- highlighted dual face -->
			{#if sel?.kind === 'v'}
				{#each C.dualFace[sel.i] as k, j (j)}
					<polygon points={pts(k)} class="dface-hot" />
				{/each}
				{#each C.dualFace[sel.i] as k, j (j)}
					<polyline points={pts([k[1], k[2], k[3]])} class="dface-rim" />
				{/each}
			{/if}
			<!-- dual vertices -->
			{#each C.dualVertex as b, k (k)}
				{@const B = P(b)}
				<circle cx={B[0]} cy={B[1]} r={sel?.kind === 't' && sel.i === k ? 7 : 3.6} class="dvert" class:hot={sel?.kind === 't' && sel.i === k} style="opacity:{sel?.kind === 't' && sel.i === k ? 1 : dualOp}" />
			{/each}
			<!-- primal vertices -->
			{#each cur.M.vertexPts as ps, v (v)}
				{#each ps as p, j (j)}
					{@const A = P(p)}
					<circle cx={A[0]} cy={A[1]} r={sel?.kind === 'v' && sel.i === v ? 7.5 : 4.6} class="pvert" class:hot={sel?.kind === 'v' && sel.i === v} style="opacity:{sel?.kind === 'v' && sel.i === v ? 1 : Math.max(0.25, primalOp)}" />
				{/each}
			{/each}
		</Svg>
	</div>
	<div class="ctl ui">
		<Timeline bind:value={fade} from={t('original', 'اصلی')} to={t('dual', 'دوگان')} duration={2.4} label={t('Fading from the triangulation to its dual', 'گذر از مثلث‌بندی به دوگانش')} />
	</div>
	<div class="read ui" aria-live="polite">
		<div class="pair"><span class="own">{describe.a}</span> <span aria-hidden="true">⟷</span> <span class="its">{describe.b}</span></div>
		<p>{describe.text}</p>
		<div class="counts">
			{#if mode === 'torus'}
				<TeX tex={`V=${D.nV},\\ E=${D.edges.length},\\ F=${D.tris.length} \\quad\\longleftrightarrow\\quad F^*=${D.nV},\\ E^*=${D.edges.length},\\ V^*=${D.tris.length}`} />
			{:else}
				{t('7 vertices inside the patch ⟷ 7 complete hexagons', '۷ رأس درون تکه ⟷ ۷ شش‌ضلعیِ کامل')}
			{/if}
		</div>
	</div>
</div>

<style>
	.dc {
		padding: 0.6rem 1rem 0.2rem;
	}
	.top {
		display: flex;
		justify-content: center;
		margin-bottom: 0.3rem;
	}
	.pic {
		touch-action: manipulation;
		cursor: crosshair;
	}
	.ptri {
		fill: rgba(116, 169, 255, 0.05);
		stroke: none;
		transition: fill 0.2s;
	}
	.ptri.hot {
		fill: rgba(242, 208, 143, 0.38);
		opacity: 1 !important;
	}
	.pedge {
		stroke: rgba(235, 229, 213, 0.75);
		stroke-width: 1.6;
	}
	.pedge.hot {
		stroke: var(--gold-bright);
		stroke-width: 4.5;
	}
	.pvert {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.2;
	}
	.pvert.hot {
		stroke: #fff;
	}
	.dedge {
		stroke: var(--violet);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.dedge.cut {
		stroke-dasharray: 3 4;
	}
	.dedge.hot {
		stroke: var(--teal);
		stroke-width: 4.5;
		stroke-dasharray: none;
	}
	.dvert {
		fill: var(--violet);
		stroke: rgba(6, 9, 18, 0.8);
		stroke-width: 1;
	}
	.dvert.hot {
		fill: var(--teal);
		stroke: #fff;
	}
	.dface-hot {
		fill: rgba(95, 214, 207, 0.32);
		stroke: none;
	}
	.dface-rim {
		fill: none;
		stroke: var(--teal);
		stroke-width: 3;
		stroke-linejoin: round;
	}
	.ctl {
		display: flex;
		padding: 0.5rem 0.4rem 0.2rem;
	}
	.read {
		padding: 0.4rem 0.4rem 0.8rem;
		display: grid;
		gap: 0.3rem;
		color: var(--ink-bright);
	}
	.read p {
		margin: 0;
		font-family: var(--font-body);
		font-size: 0.92rem;
		color: var(--ink-dim);
		line-height: 1.5;
	}
	.own {
		color: var(--gold-bright);
	}
	.its {
		color: var(--teal);
	}
	.counts {
		font-size: 0.9rem;
		overflow-x: auto;
	}
</style>
