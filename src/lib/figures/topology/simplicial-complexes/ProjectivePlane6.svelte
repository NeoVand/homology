<script lang="ts">
	// Figure: the 6-vertex projective plane, twice: as a disk whose opposite boundary
	// points are glued, and as the icosahedron with opposite points glued (the shaded
	// half of it is the disk). Pick a vertex or a triangle to see all its copies.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glassMesh, faceMaterial, setGlowColor } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { icosahedron, rp2Picture } from './data';
	import { edgeTube, fitCamera, polygonGeometry, polygonsGeometry, setPointColor, vertexBead } from './kit3d';

	type Pick = { vertex: number } | { triangle: number } | null;
	let pick = $state<Pick>({ vertex: 1 });
	const vertex = $derived(pick && 'vertex' in pick ? pick.vertex : null);
	const triangle = $derived(pick && 'triangle' in pick ? pick.triangle : null);
	const pickVertex = (L: number) => (pick = vertex === L ? null : { vertex: L });
	const pickTriangle = (i: number) => (pick = triangle === i ? null : { triangle: i });

	const pic = rp2Picture(1);
	const R = 150;
	const C = 200;
	const P = (i: number) => [C + pic.nodes[i].pos[0] * R, C - pic.nodes[i].pos[1] * R] as const;

	// the ten boundary arcs k → k + 1 (nodes 1..10); arcs k and k + 5 are glued
	const arcs = Array.from({ length: 10 }, (_, k) => ({ a: 1 + k, b: 1 + ((k + 1) % 10), pair: k % 5 }));
	const arcCss = ['var(--teal)', 'var(--violet)', 'var(--rose)', 'var(--blue)', 'var(--green)'];
	const arc3 = ['teal', 'violet', 'rose', 'blue', 'green'] as const;
	// the inner edges
	const inner: [number, number][] = [
		...[1, 3, 5, 7, 9].map((a) => [0, a] as [number, number]),
		...[1, 3, 5, 7, 9].map((a) => [a, a === 9 ? 1 : a + 2] as [number, number])
	];
	const label = (i: number) => pic.nodes[i].label;
	const litEdge = (a: number, b: number) =>
		vertex !== null ? label(a) === vertex || label(b) === vertex : triangle !== null && pic.triangles[triangle].includes(a) && pic.triangles[triangle].includes(b);

	// ── the icosahedron ──
	type Api = { show(vertex: number | null, triangle: number | null): void };
	let api = $state.raw<Api | null>(null);
	$effect(() => {
		const v = vertex;
		const T = triangle;
		api?.show(v, T);
	});

	function setup(ctx: SceneContext) {
		const { scene, invalidate, label: pin } = ctx;
		const offFit = fitCamera(ctx, 2.1);
		const I = icosahedron();
		const SIZE = 1.62;
		const pos = I.pos.map((p) => new THREE.Vector3(...p).multiplyScalar(SIZE));
		const poly = (T: number[]) => T.map((v) => pos[v]);
		scene.add(glassMesh(polygonsGeometry(I.triangles.slice(0, 10).map(poly)), { opacity: 0.5, grid: [0, 0], film: 1.0, rim: 0.4, hue: 0.55, layers: 'all' }));
		scene.add(glassMesh(polygonsGeometry(I.triangles.slice(10).map(poly)), { opacity: 0.07, grid: [0, 0], film: 0.4, rim: 0.15, brightness: 0.5, layers: 'all' }));
		// which pair of glued arcs an edge belongs to (the zigzag round the middle), or −1
		const labelPair = (a: number, b: number) => [a, b].sort((x, y) => x - y).join(',');
		const pairOf = new Map(arcs.map((e) => [labelPair(label(e.a), label(e.b)), e.pair]));
		const edges: { a: number; b: number; pair: number; tube: THREE.Group }[] = [];
		for (let a = 0; a < 12; a++)
			for (let b = a + 1; b < 12; b++) {
				if (pos[a].distanceTo(pos[b]) > 1.1 * SIZE) continue;
				// the zigzag edges join the two rings (vertices 1..5 and 6..10)
				const belt = a >= 1 && a <= 5 && b >= 6 && b <= 10;
				const pair = belt ? pairOf.get(labelPair(I.labels[a], I.labels[b]))! : -1;
				const tube = edgeTube(pos[a], pos[b], { radius: belt ? 0.026 : 0.018 });
				scene.add(tube);
				edges.push({ a, b, pair, tube });
			}
		const beads = pos.map((p) => {
			const g = vertexBead(p, 'goldPale', 0.055);
			scene.add(g);
			return g;
		});
		pos.forEach((p, v) => {
			const out = p.clone().normalize();
			pin(p.clone().addScaledVector(out, 0.26), tex(String(I.labels[v])), { className: 'gold', normal: out });
		});
		const faces = I.triangles.map((T) => {
			const m = new THREE.Mesh(polygonGeometry(poly(T)), faceMaterial('gold', 0.5));
			m.renderOrder = 3;
			m.visible = false;
			scene.add(m);
			return m;
		});

		api = {
			show(v, T) {
				faces.forEach((m, i) => (m.visible = T !== null && i % 10 === T));
				const corners = T === null ? [] : pic.labelTriangles[T];
				beads.forEach((g, i) => {
					const on = I.labels[i] === v || corners.includes(I.labels[i]);
					setPointColor(g, on ? 'gold' : 'ivory', on ? 1.6 : 0.9);
					g.scale.setScalar(on ? 1.7 : 1);
				});
				for (const e of edges) {
					const on = v !== null ? I.labels[e.a] === v || I.labels[e.b] === v : T !== null && [T, T + 10].some((i) => I.triangles[i].includes(e.a) && I.triangles[i].includes(e.b));
					if (on) setGlowColor(e.tube, 'gold', 1.5);
					else if (e.pair >= 0) setGlowColor(e.tube, arc3[e.pair], 1.0);
					else setGlowColor(e.tube, 0xcfc6ae, 0.6);
				}
				invalidate();
			}
		};
		api.show(vertex, triangle);
		return {
			dispose() {
				offFit();
				api = null;
			}
		};
	}
</script>

<div class="two">
	<div class="flat">
		<Svg viewBox="20 20 360 360" maxHeight={380} label={t('The six-vertex projective plane drawn as a disk: a centre vertex, and ten points on the boundary circle where opposite points carry the same label', 'صفحهٔ تصویریِ شش‌رأسی به شکلِ قرص: یک رأس در مرکز، و ده نقطه روی دایرهٔ مرز، که هر دو نقطهٔ روبه‌رویش یک شماره دارند')}>
			<circle cx={C} cy={C} r={R + 0.5} class="rim" />
			{#each pic.triangles as T, i (i)}
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
				<polygon
					points={T.map((n) => P(n).join(',')).join(' ')}
					class="tri"
					class:on={triangle === i}
					onclick={() => pickTriangle(i)}
				/>
			{/each}
			{#each inner as [a, b], i (i)}
				<line x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} class="seg" class:lit={litEdge(a, b)} />
			{/each}
			{#each arcs as { a, b, pair }, i (i)}
				{@const [x1, y1] = P(a)}
				{@const [x2, y2] = P(b)}
				{@const mx = (x1 + x2) / 2}
				{@const my = (y1 + y2) / 2}
				{@const L = Math.hypot(x2 - x1, y2 - y1)}
				{@const ux = (x2 - x1) / L}
				{@const uy = (y2 - y1) / L}
				{#if litEdge(a, b)}<line {x1} {y1} {x2} {y2} class="seg lit under" />{/if}
				<line {x1} {y1} {x2} {y2} class="arc" style="stroke:{arcCss[pair]}" />
				<path
					d="M {mx - ux * 6 - uy * 8} {my - uy * 6 + ux * 8} L {mx + ux * 5} {my + uy * 5} L {mx - ux * 6 + uy * 8} {my - uy * 6 - ux * 8}"
					class="chev"
					style="stroke:{arcCss[pair]}"
				/>
			{/each}
			{#each pic.nodes as nd, i (i)}
				{@const [x, y] = P(i)}
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<g
					class="nd"
					class:on={vertex === nd.label || (triangle !== null && pic.labelTriangles[triangle].includes(nd.label))}
					role="button"
					tabindex="-1"
					aria-label="{t('vertex', 'رأس')} {num(nd.label)}"
					onclick={() => pickVertex(nd.label)}
				>
					<circle cx={x} cy={y} r="20" class="hit" />
					<circle cx={x} cy={y} r="13" class="disc" />
					<text {x} y={y + 5} text-anchor="middle" class="num">{nd.label}</text>
				</g>
			{/each}
		</Svg>
	</div>
	<div class="space">
		<Scene3D
			{setup}
			height={370}
			camera={{ position: [0.6, 3.3, 4.6], fov: 40 }}
			controls={{ autoRotate: true, autoRotateSpeed: 0.4 }}
			label={t('The icosahedron: opposite vertices carry the same number, and the shaded half is the disk', 'بیست‌وجهی: رأس‌های روبه‌رو یک شماره دارند و نیمهٔ رنگی همان قرص است')}
		/>
	</div>
</div>
<div class="below ui">
	<div class="keys" role="group" aria-label={t('Choose a vertex', 'یک رأس انتخاب کنید')}>
		{#each [0, 1, 2, 3, 4, 5] as L (L)}
			<button class:on={vertex === L} onclick={() => pickVertex(L)} aria-pressed={vertex === L}>{num(L)}</button>
		{/each}
	</div>
	<p class="note" aria-live="polite">
		{#if triangle !== null}
			{t('One triangle of the projective plane, and the two opposite triangles of the icosahedron that become it:', 'یک مثلث از صفحهٔ تصویری، و دو مثلثِ روبه‌روی بیست‌وجهی که با چسباندن همین یک مثلث شده‌اند:')}
			<TeX tex={`\\{${[...pic.labelTriangles[triangle]].sort((a, b) => a - b).join(', ')}\\}`} />
		{:else if vertex === null}
			{t('Tap a vertex or a triangle.', 'روی یک رأس یا یک مثلث بزنید.')}
		{:else if vertex === 0}
			{t('Vertex 0 is in the middle of the disk, and it is two opposite corners of the icosahedron. It is joined to all five others.', 'رأسِ ۰ وسطِ قرص است و در بیست‌وجهی دو گوشهٔ روبه‌روی هم. به هر پنج رأسِ دیگر وصل است.')}
		{:else}
			{t(
				`Vertex ${vertex} appears twice on the circle, at opposite points, and is two opposite corners of the icosahedron. It is joined to all five others.`,
				`رأسِ ${num(vertex)} دو بار روی دایره آمده، در دو نقطهٔ روبه‌روی هم، و در بیست‌وجهی دو گوشهٔ روبه‌روی هم است. به هر پنج رأسِ دیگر وصل است.`
			)}
		{/if}
	</p>
</div>

<style>
	.two {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		align-items: center;
	}
	.flat {
		padding: 0.8rem 0.6rem 0.2rem;
	}
	.rim {
		fill: none;
		stroke: rgba(235, 229, 213, 0.12);
		stroke-width: 1;
		stroke-dasharray: 2 4;
	}
	.tri {
		fill: rgba(116, 169, 255, 0.13);
		cursor: pointer;
		transition: fill 0.25s;
	}
	.tri.on {
		fill: rgba(242, 208, 143, 0.5);
	}
	.seg {
		stroke: rgba(235, 229, 213, 0.45);
		stroke-width: 1.6;
		pointer-events: none;
	}
	.seg.lit {
		stroke: var(--gold-bright);
		stroke-width: 3.6;
		filter: url(#glow);
	}
	/* a picked edge on the circle keeps its own colour, with gold light around it */
	.seg.lit.under {
		stroke-width: 10;
		stroke-opacity: 0.55;
	}
	.arc {
		stroke-width: 4;
		pointer-events: none;
	}
	.chev {
		fill: none;
		stroke-width: 2.6;
		stroke-linecap: round;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.nd {
		cursor: pointer;
		outline: none;
	}
	.hit {
		fill: transparent;
	}
	.disc {
		fill: #141c33;
		stroke: rgba(242, 208, 143, 0.65);
		stroke-width: 1.5;
		transition: fill 0.2s;
	}
	.nd.on .disc {
		fill: var(--gold-bright);
		stroke: var(--gold-pale);
		filter: url(#glow);
	}
	.num {
		font-family: var(--font-ui);
		font-size: 14px !important;
		font-weight: 700;
		fill: var(--gold-bright) !important;
		pointer-events: none;
	}
	.nd.on .num {
		fill: #1a1206 !important;
	}
	.below {
		padding: 0.2rem 1.2rem 0.8rem;
	}
	.keys {
		display: flex;
		justify-content: center;
		gap: 0.35rem;
		padding: 0.3rem 0;
		direction: ltr;
	}
	.keys button {
		width: 2.1rem;
		height: 2.1rem;
		border-radius: 50%;
		border: 1.5px solid rgba(242, 208, 143, 0.6);
		background: rgba(242, 208, 143, 0.08);
		color: var(--gold-bright);
		font-weight: 700;
		font-size: 0.85rem;
		cursor: pointer;
		transition: all 0.2s var(--ease);
	}
	.keys button.on {
		background: color-mix(in srgb, var(--gold) 22%, transparent);
		color: var(--gold-pale);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 75%, transparent);
	}
	.note {
		text-align: center;
		text-wrap: balance;
		font-size: 0.82rem;
		color: var(--ink-dim);
		margin: 0.3rem auto 0 !important;
		max-width: 44rem;
		min-height: 2.8em;
	}
	@container figure (max-width: 44rem) {
		.two {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
