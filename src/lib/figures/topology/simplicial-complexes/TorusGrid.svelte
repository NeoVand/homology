<script lang="ts">
	// Figure: the square torus cut into an n × n grid of triangles, drawn flat
	// (with its sides glued) and on a torus in space. Touch a triangle or a vertex
	// of the square and it lights up on the torus. For n = 3 this is a simplicial
	// complex; for n = 2 different edges share the same endpoints.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext, type LabelHandle } from '$lib/components/three/Scene3D.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glassMesh, glowTube, setGlowColor, disposeTree, color } from '$lib/three/materials';
	import { torus, surfaceGeometry, SurfaceCurve, surfaceNormal } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { gridPieces, gridDefects, gridLabel, binom } from './data';
	import { vertexBead, setPointColor, surfaceTriangle, fitCamera } from './kit3d';
	import Mark from '$lib/components/ui/Mark.svelte';

	type Problem = { kind: 'edge' | 'triangle'; ids: number[] };

	let n = $state(3);
	let vertex = $state<number | null>(null); // the label under the pointer
	let triangle = $state<number | null>(null); // the chosen triangle (3 × 3 grid)
	let problem = $state(0);
	let cw = $state(420);
	const k = $derived(cw < 400 ? 1.28 : 1);

	const pieces = $derived(gridPieces(n));
	const defects = $derived(gridDefects(n));
	const problems = $derived<Problem[]>([
		...defects.duplicateEdges.map((ids) => ({ kind: 'edge' as const, ids })),
		...defects.duplicateTriangles.map((ids) => ({ kind: 'triangle' as const, ids }))
	]);
	const current = $derived(problems.length ? problems[problem % problems.length] : null);
	const chosen = $derived(n === 3 && triangle !== null ? triangle : null);

	function choose(i: number) {
		if (n === 3) triangle = triangle === i ? null : i;
		else problem = problems.findIndex((p) => p.kind === 'triangle' && p.ids.includes(i));
	}

	// flat picture geometry
	const X0 = 60;
	const Y0 = 40;
	const S = 300;
	const at = (i: number, j: number): [number, number] => [X0 + (i / n) * S, Y0 + S - (j / n) * S];

	type Api = { show(n: number, vertex: number | null, triangle: number | null, prob: Problem | null): void };
	let api = $state.raw<Api | null>(null);
	$effect(() => {
		const nn = n;
		const v = vertex;
		const c = chosen;
		const p = current;
		api?.show(nn, v, c, p);
	});

	const EDGE = 0xf3ead2;
	const FACE = 0x74a9ff;

	function setup(ctx: SceneContext) {
		const { scene, invalidate, label } = ctx;
		const offFit = fitCamera(ctx, 2.55);
		const fn = torus(1.55, 0.7);
		const base = glassMesh(surfaceGeometry(fn, 140, 56), { opacity: 0.42, grid: [0, 0], film: 1.0, rim: 0.5, hue: 0.55 });
		scene.add(base);
		let root: THREE.Group | null = null;
		let builtN = -1;
		let edgeObjs: THREE.Group[] = [];
		let triObjs: THREE.Mesh[] = [];
		let vertObjs = new Map<number, THREE.Group>();
		let labels: LabelHandle[] = [];
		const wrap = (x: number) => ((x % 1) + 1) % 1;

		// as in the gluing chapter, a goes round the tube and b the long way; seen from outside,
		// the torus shows the square the right way round
		const uv = (i: number, j: number): [number, number] => [0.22 + j / builtN, 0.12 + i / builtN];

		function build(nn: number) {
			if (root) {
				scene.remove(root);
				disposeTree(root);
			}
			labels.forEach((l) => l.remove());
			labels = [];
			builtN = nn;
			root = new THREE.Group();
			const P = gridPieces(nn);
			edgeObjs = P.edges.map((e) => {
				const [a, b] = e.corners.map(([i, j]) => uv(i, j));
				const curve = new SurfaceCurve(fn, (x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x], 0.016);
				const g = glowTube(curve, { color: EDGE, radius: 0.02, segments: 48, radialSegments: 8, halo: true, haloScale: 2.6, intensity: 1.0 });
				root!.add(g);
				return g;
			});
			triObjs = P.triangles.map((T) => {
				const [a, b, c] = T.corners.map(([i, j]) => uv(i, j));
				const m = new THREE.Mesh(
					surfaceTriangle(fn, a, b, c, 16, 0.014),
					new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
				);
				m.renderOrder = 3;
				root!.add(m);
				return m;
			});
			vertObjs = new Map();
			const p = new THREE.Vector3();
			for (let j = 0; j < nn; j++)
				for (let i = 0; i < nn; i++) {
					const [u, v] = uv(i, j).map(wrap);
					fn(u, v, p);
					const g = vertexBead(p, 'gold', 0.055);
					root.add(g);
					vertObjs.set(gridLabel(i, j, nn), g);
					const nrm = surfaceNormal(fn, u, v, new THREE.Vector3()).multiplyScalar(fn.normalSign ?? 1);
					labels.push(label(p.clone().addScaledVector(nrm, 0.22), tex(String(gridLabel(i, j, nn))), { className: 'gold', normal: nrm }));
				}
			scene.add(root);
		}
		/** the resting colour of an edge: the sides of the square keep their gold and teal */
		const edgeColor = (c: [number, number][]) => (c[0][1] === 0 && c[1][1] === 0 ? 'gold' : c[0][0] === 0 && c[1][0] === 0 ? 'teal' : EDGE);

		api = {
			show(nn, vx, tr, prob) {
				if (nn !== builtN) build(nn);
				const P = gridPieces(nn);
				edgeObjs.forEach((e, i) => setGlowColor(e, edgeColor(P.edges[i].corners), 1.0));
				const face = (i: number, c: number, opacity: number) => {
					const m = triObjs[i].material as THREE.MeshBasicMaterial;
					m.color.copy(color(c));
					m.opacity = opacity;
				};
				// every other triangle a little lighter, as on the square
				triObjs.forEach((_, i) => face(i, FACE, i % 2 ? 0 : 0.14));
				vertObjs.forEach((g) => {
					setPointColor(g, 'gold', 1);
					g.scale.setScalar(1);
				});
				const beads = (ls: number[], c: 'goldPale' | 'rose') =>
					ls.forEach((L) => {
						const g = vertObjs.get(L);
						if (!g) return;
						setPointColor(g, c, 1.5);
						g.scale.setScalar(1.55);
					});
				if (prob) {
					prob.ids.forEach((id, q) => {
						if (prob.kind === 'edge') setGlowColor(edgeObjs[id], q % 2 ? 'violet' : 'rose', 1.25);
						else face(id, q % 2 ? 0xa493ff : 0xf28db6, 0.6);
					});
					beads(prob.kind === 'edge' ? P.edges[prob.ids[0]].labels : P.triangles[prob.ids[0]].labels, 'rose');
				}
				if (tr !== null) {
					face(tr, 0xf2d08f, 0.6);
					beads(P.triangles[tr].labels, 'goldPale');
				}
				if (vx !== null) {
					beads([vx], 'goldPale');
					P.edges.forEach((e, i) => {
						if (e.labels.includes(vx)) setGlowColor(edgeObjs[i], 'gold', 1.5);
					});
				}
				invalidate();
			}
		};
		api.show(n, vertex, chosen, current);
		return {
			dispose() {
				offFit();
				api = null;
			}
		};
	}

	const probEdges = $derived(current?.kind === 'edge' ? current.ids : []);
	const probTris = $derived(current?.kind === 'triangle' ? current.ids : []);
	const lit = $derived(
		new Set(
			chosen !== null
				? pieces.triangles[chosen].labels
				: current
					? (current.kind === 'edge' ? pieces.edges : pieces.triangles)[current.ids[0]].labels
					: []
		)
	);
	/** where an edge is drawn: a side of the square appears twice, on two opposite sides */
	function copies(id: number) {
		const c = pieces.edges[id].corners;
		const out = [c];
		if (c.every(([, j]) => j === 0)) out.push(c.map(([i]) => [i, n]));
		if (c.every(([i]) => i === 0)) out.push(c.map(([, j]) => [n, j]));
		return out.map((e) => e.map(([i, j]) => at(i, j)));
	}
	const set = (labels: number[]) => `\\{${[...labels].sort((a, b) => a - b).join(', ')}\\}`;
	const grids = $derived([
		{ value: 3, label: t('3 × 3 grid', 'شبکهٔ ۳ در ۳') },
		{ value: 2, label: t('2 × 2 grid', 'شبکهٔ ۲ در ۲') }
	]);
</script>

<div class="two">
	<div class="flat" bind:clientWidth={cw}>
		<Svg viewBox="0 0 420 390" maxHeight={400} label={t('The square with opposite sides glued, cut into a grid of triangles, with vertex labels', 'مربعی که ضلع‌های روبه‌رویش به هم چسبیده‌اند و به شبکه‌ای از مثلث‌ها بریده شده، با شمارهٔ رأس‌ها')}>
			<GluingSquare preset="torus" x={X0} y={Y0} size={S} />
			{#each pieces.triangles as T, i (i)}
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
				<polygon
					points={T.corners.map(([a, b]) => at(a, b).join(',')).join(' ')}
					class="tri"
					class:low={i % 2 === 0}
					class:first={probTris[0] === i}
					class:second={probTris[1] === i}
					class:chosen={chosen === i}
					onclick={() => choose(i)}
				/>
			{/each}
			<!-- all grid segments, including the top and right sides -->
			{#each Array(n + 1) as _, j (j)}
				{#each Array(n + 1) as __, i (i)}
					{#if i < n}<line x1={at(i, j)[0]} y1={at(i, j)[1]} x2={at(i + 1, j)[0]} y2={at(i + 1, j)[1]} class="g" class:side={j === 0 || j === n} />{/if}
					{#if j < n}<line x1={at(i, j)[0]} y1={at(i, j)[1]} x2={at(i, j + 1)[0]} y2={at(i, j + 1)[1]} class="g" class:side={i === 0 || i === n} />{/if}
					{#if i < n && j < n}<line x1={at(i, j)[0]} y1={at(i, j)[1]} x2={at(i + 1, j + 1)[0]} y2={at(i + 1, j + 1)[1]} class="g" />{/if}
				{/each}
			{/each}
			{#each probEdges as id, q (id)}
				{#each copies(id) as [a, b], c (c)}
					<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="probedge" class:second={q === 1} />
				{/each}
			{/each}
			{#each Array(n + 1) as _, j (j)}
				{#each Array(n + 1) as __, i (i)}
					{@const L = gridLabel(i, j, n)}
					{@const [x, y] = at(i, j)}
					<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
					<g
						class="vt"
						class:hot={vertex === L}
						class:prob={lit.has(L) && chosen === null}
						class:mine={lit.has(L) && chosen !== null}
						onpointerenter={(e) => e.pointerType === 'mouse' && (vertex = L)}
						onpointerleave={(e) => e.pointerType === 'mouse' && (vertex = null)}
						onpointerup={(e) => e.pointerType !== 'mouse' && (vertex = vertex === L ? null : L)}
					>
						<circle cx={x} cy={y} r={16 * k} class="vhit" />
						<circle cx={x} cy={y} r={11 * k} class="vdisc" />
						<text {x} y={y + 4.5 * k} text-anchor="middle" class="vnum" style="font-size:{12 * k}px !important">{L}</text>
					</g>
				{/each}
			{/each}
		</Svg>
	</div>
	<div class="space">
		<Scene3D
			{setup}
			height={380}
			camera={{ position: [0, 3.6, 4.6], fov: 40 }}
			controls={{ autoRotate: true, autoRotateSpeed: 0.4 }}
			label={t('A torus with the grid triangulation drawn on it; each vertex label appears once', 'چنبره‌ای که همان مثلث‌ها رویش کشیده شده؛ هر شماره یک بار آمده است')}
		/>
	</div>
</div>
<div class="readout ui" aria-live="polite">
	<p>
		{t(`${defects.vertices} vertices, ${defects.edgeCount} edges, ${defects.triangleCount} triangles`, `${num(defects.vertices)} رأس، ${num(defects.edgeCount)} یال، ${num(defects.triangleCount)} مثلث`)}{#if n === 2}{t('; but 4 vertices only form', '؛ ولی از ۴ رأس فقط')}
			<TeX tex={`\\binom{4}{2} = ${binom(4, 2)}`} />
			{t('pairs and', 'جفت و')}
			<TeX tex={`\\binom{4}{3} = ${binom(4, 3)}`} />
			{t('triples', 'سه‌تایی درمی‌آید')}{/if}.
	</p>
	{#if n === 2 && current}
		<p class="bad">
			{current.kind === 'edge'
				? t('Two different edges (rose and violet) have the same endpoints', 'دو یالِ متفاوت (صورتی و بنفش) یک جفت رأسِ مشترک را به هم وصل می‌کنند')
				: t('Two different triangles (rose and violet) have the same corners', 'هر سه گوشهٔ این دو مثلثِ متفاوت (صورتی و بنفش) مشترک است')}{t(':', ':')}
			<TeX tex={set((current.kind === 'edge' ? pieces.edges : pieces.triangles)[current.ids[0]].labels)} />
			<Mark ok={false} />
		</p>
	{:else if chosen !== null}
		<p class="pick">
			{t('No other triangle has the corners', 'هیچ مثلثِ دیگری این سه گوشه را ندارد:')}
			<TeX tex={set(pieces.triangles[chosen].labels)} />
			<Mark ok />
		</p>
	{:else}
		<p class="ok">{t('Every edge has its own pair of endpoints and every triangle its own three corners', 'هر یال دو سرِ مخصوصِ خودش را دارد و هر مثلث سه گوشهٔ مخصوصِ خودش را')} <Mark ok /></p>
	{/if}
</div>
<div class="bar ui">
	<Segmented bind:value={n} options={grids} label={t('Grid size', 'اندازهٔ شبکه')} onchange={() => ((problem = 0), (triangle = null), (vertex = null))} />
	{#if n === 2}
		<Button variant="ghost" onclick={() => (problem = (problem + 1) % problems.length)}>{t('Show another problem', 'یک ایرادِ دیگر')}</Button>
	{/if}
</div>

<style>
	.two {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
		align-items: center;
	}
	.flat {
		padding-block: 0.8rem 0.2rem;
		padding-inline: 0.8rem 0.4rem;
	}
	.g {
		stroke: rgba(235, 229, 213, 0.42);
		stroke-width: 1.4;
		pointer-events: none;
	}
	.g.side {
		stroke: transparent;
	}
	.tri {
		fill: rgba(116, 169, 255, 0.04);
		cursor: pointer;
		transition: fill 0.2s;
	}
	.tri.low {
		fill: rgba(116, 169, 255, 0.15);
	}
	.tri.first {
		fill: rgba(242, 141, 182, 0.5);
	}
	.tri.second {
		fill: rgba(164, 147, 255, 0.5);
	}
	.tri.chosen {
		fill: rgba(242, 208, 143, 0.5);
	}
	.probedge {
		pointer-events: none;
		stroke: var(--rose);
		stroke-width: 5;
		stroke-linecap: round;
		filter: url(#glow);
	}
	.probedge.second {
		stroke: var(--violet);
	}
	.vhit {
		fill: transparent;
	}
	.vt {
		cursor: pointer;
	}
	.vdisc {
		fill: #141c33;
		stroke: rgba(242, 208, 143, 0.65);
		stroke-width: 1.4;
		transition: all 0.2s;
	}
	.vnum {
		font-family: var(--font-ui);
		font-size: 12px !important;
		font-weight: 650;
		fill: var(--gold-bright) !important;
		pointer-events: none;
	}
	.vt.hot .vdisc {
		fill: var(--gold-bright);
		stroke: var(--gold-pale);
		filter: url(#glow);
	}
	.vt.hot .vnum {
		fill: #1a1206 !important;
	}
	.vt.mine .vdisc {
		stroke: var(--gold-pale);
		stroke-width: 2.6;
	}
	.vt.prob .vdisc {
		stroke: var(--rose);
		stroke-width: 2.4;
	}
	.readout {
		padding: 0.2rem 1.4rem 0.4rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		text-align: center;
	}
	.readout p {
		margin: 0.2rem 0 0.35rem !important;
	}
	.ok {
		color: var(--green);
	}
	.bad {
		color: var(--rose);
	}
	.pick {
		color: var(--gold-bright);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1rem;
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	@media (max-width: 760px) {
		.two {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
