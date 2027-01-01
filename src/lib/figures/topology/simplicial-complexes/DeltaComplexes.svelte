<script lang="ts">
	// Figure: three Δ-complexes, more relaxed gluings that are not simplicial
	// complexes: a circle from one edge, a sphere from two triangles with the same
	// corners, and the torus from two triangles (as in Hatcher's book). Each is
	// shown twice: the pieces with their labels, and the space they glue up to.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import type * as THREE_NS from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { laidHead, laidLine, on, type Emb, type Way } from '$lib/three/lay';
	import { arrowHead, faceMaterial, glassMesh, glowPoint, glowTube } from '$lib/three/materials';
	import { shelf } from '$lib/three/shelf';
	import { curveOf, flatCircle, sphere, surfaceGeometry, torus } from '$lib/three/surfaces';

	let cw = $state(700);
	// the pieces above and the spaces below on wide plates; side by side on a phone
	const side = $derived(cw < 560);
	const box = $derived(side ? '0 0 226 172' : '0 0 220 182');

	type P = [number, number];
	/** a chevron at p, pointing along the direction d */
	function chevAt(p: P, d: P, s = 7): string {
		const L = Math.hypot(d[0], d[1]);
		const [ux, uy] = [d[0] / L, d[1] / L];
		const [x, y] = [p[0] + ux * s * 0.4, p[1] + uy * s * 0.4];
		return `M ${x - ux * s - uy * s * 0.85} ${y - uy * s + ux * s * 0.85} L ${x} ${y} L ${x - ux * s + uy * s * 0.85} ${y - uy * s - ux * s * 0.85}`;
	}
	const chev = (a: P, b: P, s = 7) => chevAt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - a[0], b[1] - a[1]], s);
	const cols = ['var(--gold-bright)', 'var(--teal)', 'var(--violet)'];

	// the two triangles of the sphere
	const sphereTri = (ox: number): P[] => [
		[ox + 15, 124],
		[ox + 95, 124],
		[ox + 55, 42]
	];
	// edges [0,1], [1,2], [0,2], always pointing from the smaller label to the larger
	const sides: [number, number][] = [
		[0, 1],
		[1, 2],
		[0, 2]
	];

	function setup(ctx: SceneContext) {
		const { THREE, reducedMotion } = ctx;
		const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
		const [GOLD, TEAL, VIOLET] = ['goldBright', 'teal', 'violet'] as const;
		// in a row under the pieces; one below the other, beside them, on a phone
		const { slots, label, update } = shelf(ctx, 3, (w) =>
			[0, 1, 2].map((i) => (w < 330 ? { x: 0.5, y: (i + 0.45) / 3, size: Math.min(54, w / 3.3) } : { x: (i + 0.5) / 3, y: 0.5, size: Math.min(60, w / 3 / 3.4) }))
		);
		const things = slots.map((slot) => {
			const g = new THREE.Group();
			slot.add(g);
			return g;
		});
		/** an edge that lies in a surface, with its arrowhead */
		const edge = (g: THREE_NS.Group, surface: Emb, way: Way, color: 'goldBright' | 'teal' | 'violet', at: number) =>
			g.add(laidLine(surface, way, { color, width: 0.021, n: 180, hidden: 1.3, lift: 0.001 }), laidHead(surface, way, at, { color, size: 0.27, lift: 0.001 }));
		const vertex = (g: THREE_NS.Group, p: THREE_NS.Vector3) => g.add(glowPoint(p, { color: 0xf6efdc, size: 0.062, halo: 4.5 }));
		/** a coloured skin on a surface: a grid of points, two triangles to each little square */
		function skin(g: THREE_NS.Group, f: (a: number, b: number) => THREE_NS.Vector3, colour: 'blue' | 'rose', n = 64) {
			const geo = new THREE.PlaneGeometry(1, 1, n, n);
			const pos = geo.attributes.position;
			for (let j = 0; j <= n; j++)
				for (let i = 0; i <= n; i++) {
					const p = f(i / n, j / n);
					pos.setXYZ(j * (n + 1) + i, p.x, p.y, p.z);
				}
			const m = new THREE.Mesh(geo, faceMaterial(colour, 0.34));
			m.renderOrder = 3;
			g.add(m);
		}
		const GLASS = { opacity: 0.62, grid: [0, 0] as [number, number], brightness: 0.75, film: 0.3 };

		// ── a circle: the edge a, its two ends at the vertex v
		const ring = flatCircle(1.05);
		const [circle, ball, tyre] = things;
		// from the vertex, at the front, all the way round
		const a0 = curveOf((s, p) => ring.getPoint(0.25 - s, p));
		circle.add(glowTube(a0, { color: GOLD, radius: 0.026, segments: 160, closed: true, haloScale: 2.6, xray: 0.34 }), arrowHead(a0, 0.5, { color: GOLD, size: 0.25, xray: 0.3 }));
		vertex(circle, a0.getPoint(0));
		label(0, [0, 0, 1.4], tex('v'));
		label(0, [0, 0, -0.68], tex('a'), { className: 'gold' });

		// ── a sphere: the two triangles are its halves, their three edges run round the equator
		const R = 1.12;
		ball.add(glassMesh(surfaceGeometry(sphere(R), 96, 64), GLASS));
		for (const up of [1, -1])
			skin(
				ball,
				(u, v) => {
					const [th, h] = [2 * Math.PI * u, (Math.PI / 2) * v];
					return V(Math.cos(h) * Math.cos(th), up * Math.sin(h), Math.cos(h) * Math.sin(th)).multiplyScalar(R + 0.004);
				},
				up > 0 ? 'blue' : 'rose'
			);
		const rad = Math.PI / 180;
		const equator = (deg: number, r = R) => V(r * Math.cos(deg * rad), 0, -r * Math.sin(deg * rad));
		const corner = [218, 322, 450];
		// the corners in order round the equator; the edge from 0 to 2 goes the other way
		([
			[218, 322, GOLD],
			[322, 450, TEAL],
			[218, 90, VIOLET]
		] as const).forEach(([from, to, colour]) => edge(ball, on(sphere(R)), (s) => [-(from + (to - from) * s) / 360, 0.5], colour, 0.52));
		corner.forEach((deg, i) => {
			const p = equator(deg);
			vertex(ball, p);
			const q = equator(deg, R + 0.36);
			label(1, [q.x, i === 2 ? 0 : -0.16, q.z], tex(String(i)));
		});

		// ── the torus, with the curves a, b, c of the square on it
		const [RR, r] = [1, 0.43];
		/** the point of the square with coordinates (x, y), 0 ≤ x, y ≤ 1: a runs round the tube, b round the hole, as in 2.2 */
		const at = (x: number, y: number, lift = 0) => {
			const u = -118 * rad + 2 * Math.PI * y;
			const v = 62 * rad - 2 * Math.PI * x;
			const w = RR + (r + lift) * Math.cos(v);
			return V(w * Math.cos(u), (r + lift) * Math.sin(v), -w * Math.sin(u));
		};
		tyre.add(glassMesh(surfaceGeometry(torus(RR, r), 128, 56), GLASS));
		skin(tyre, (s, k) => at(s * k, k, 0.004), 'blue', 96); // U, above the diagonal
		skin(tyre, (s, k) => at(k, s * k, 0.004), 'rose', 96); // L, below it
		const square: Emb = (x, y, out) => out.copy(at(x, y));
		edge(tyre, square, (s) => [s, 0], GOLD, 0.16);
		edge(tyre, square, (s) => [0, s], TEAL, 0.2);
		edge(tyre, square, (s) => [s, s], VIOLET, 0.24);
		vertex(tyre, at(0, 0));
		for (const [name, x, y, className] of [
			['a', 0.2, -0.045, 'gold'],
			['b', -0.07, 0.17, 'teal'],
			['c', 0.31, 0.24, 'violet']
		] as const) {
			const p = at(x, y, 0.03);
			const n = at(x, y, 1).sub(p);
			label(2, [p.x, p.y, p.z], tex(name), { className, out: [n.x, n.y, n.z] });
		}

		let time = 0;
		return {
			update(_: number, dt: number) {
				if (!reducedMotion) {
					time += dt;
					slots.forEach((g) => (g.userData.turn = 0.3 * Math.sin(time * 0.5)));
				}
				update();
				return reducedMotion ? false : undefined;
			}
		};
	}
</script>

{#snippet words(name: string, count: string)}
	<div class="words" dir="auto">
		<div class="t ui">{name}</div>
		<div class="c ui">{count}</div>
	</div>
{/snippet}
{#snippet arrow()}
	<path d={side ? 'M 206 86 h 18 m -7 -6 l 7 6 l -7 6' : 'M 110 163 v 15 m -6 -7 l 6 7 l 6 -7'} class="to" />
{/snippet}

<div class="grid" class:side bind:clientWidth={cw}>
	<div class="cell one">
		<Svg viewBox={box} maxHeight={200} label={t('One edge whose two ends are glued to one vertex, which gives a circle', 'یک یال که دو سرش به یک رأس چسبیده؛ نتیجه‌اش دایره است')}>
			<line x1="40" y1="90" x2="180" y2="90" class="e" style="stroke:{cols[0]}" />
			<path d={chev([40, 90], [180, 90], 8)} class="chev" style="stroke:{cols[0]}" />
			{#each [40, 180] as x (x)}
				<circle cx={x} cy="90" r="6" class="v" />
				<SvgTeX {x} y={113} tex="v" size={17} w={30} h={26} />
			{/each}
			<SvgTeX x={110} y={66} tex="a" size={18} color={cols[0]} w={30} h={28} />
			{@render arrow()}
		</Svg>
		{#if side}{@render words(t('A circle', 'دایره'), t('1 vertex, 1 edge', '۱ رأس، ۱ یال'))}{/if}
	</div>
	<div class="cell two">
		<Svg viewBox={box} maxHeight={200} label={t('Two triangles glued along their whole boundaries, which gives a sphere with the three edges round its equator', 'دو مثلث که سرتاسرِ مرزشان به هم چسبیده؛ نتیجه‌اش کره‌ای است که سه یال دورِ استوایش هست')}>
			{#each [0, 110] as ox, k (k)}
				{@const Q = sphereTri(ox)}
				<polygon points={Q.map((p) => p.join(',')).join(' ')} class="tri" class:second={k === 1} />
				{#each sides as [i, j], s (s)}
					<line x1={Q[i][0]} y1={Q[i][1]} x2={Q[j][0]} y2={Q[j][1]} class="e" style="stroke:{cols[s]}" />
					<path d={chev(Q[i], Q[j])} class="chev" style="stroke:{cols[s]}" />
				{/each}
				{#each Q as p, i (i)}
					<circle cx={p[0]} cy={p[1]} r="5.5" class="v" />
					<!-- straight below (or above) its corner: an outward nudge would set the first triangle's 1 against the second's 0 -->
					<SvgTeX x={p[0]} y={p[1] + (i === 2 ? -16 : 18)} tex={String(i)} size={15} w={24} h={22} />
				{/each}
			{/each}
			{@render arrow()}
		</Svg>
		{#if side}{@render words(t('A sphere', 'کره'), t('3 vertices, 3 edges, and 2 triangles with the same three corners', '۳ رأس، ۳ یال، ۲ مثلث با سه گوشهٔ مشترک'))}{/if}
	</div>
	<div class="cell three">
		<Svg viewBox={box} maxHeight={200} label={t('A square with opposite sides glued, cut by one diagonal into two triangles, and the torus it gives with the three edges on it; all four corners are one vertex', 'مربعی که ضلع‌های روبه‌رویش به هم چسبیده‌اند و یک قطر آن را دو مثلث کرده، و چنبره‌ای که از آن درمی‌آید، با سه یال رویش؛ هر چهار گوشه یک رأس‌اند')}>
			<polygon points="57,22 163,22 57,128" class="tri" />
			<polygon points="163,22 163,128 57,128" class="tri second" />
			<GluingSquare preset="torus" x={57} y={22} size={106} corners />
			<line x1="57" y1="128" x2="163" y2="22" class="e" style="stroke:{cols[2]}" />
			<path d={chev([57, 128], [163, 22])} class="chev" style="stroke:{cols[2]}" />
			<SvgTeX x={128} y={79} tex="c" size={17} color={cols[2]} w={24} h={24} />
			<SvgTeX x={82} y={49} tex="U" size={17} color="var(--ink-dim)" w={24} h={24} />
			<SvgTeX x={140} y={105} tex="L" size={17} color="var(--ink-dim)" w={24} h={24} />
			{@render arrow()}
		</Svg>
		{#if side}{@render words(t('A torus', 'چنبره'), t('1 vertex, 3 edges, 2 triangles', '۱ رأس، ۳ یال، ۲ مثلث'))}{/if}
	</div>
	<div class="scene" dir="ltr">
		{#key side}
			<Scene3D
				{setup}
				height={side ? 645 : 215}
				camera={{ position: [0, 11.5, 17.4], target: [0, 0, 0], fov: 9 }}
				label={t('What the parts glue up to: a circle, a sphere with three edges round its equator, and a torus with three curves on it. Drag to turn them.', 'نتیجهٔ چسباندنِ قطعه‌ها: دایره، کره‌ای با سه یال دورِ استوایش، و چنبره‌ای با سه منحنی رویش. با کشیدن بچرخانید.')}
			/>
		{/key}
	</div>
	{#if !side}
		{@render words(t('A circle', 'دایره'), t('1 vertex, 1 edge', '۱ رأس، ۱ یال'))}
		{@render words(t('A sphere', 'کره'), t('3 vertices, 3 edges, and 2 triangles with the same three corners', '۳ رأس، ۳ یال، ۲ مثلث با سه گوشهٔ مشترک'))}
		{@render words(t('A torus', 'چنبره'), t('1 vertex, 3 edges, 2 triangles', '۱ رأس، ۳ یال، ۲ مثلث'))}
	{/if}
</div>

<style>
	.grid {
		direction: ltr;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0 0.6rem;
		padding: 1rem 1rem 0.9rem;
	}
	.scene {
		grid-column: 1 / -1;
		margin-inline: -0.9rem;
	}
	.grid.side {
		grid-template-columns: 50% minmax(0, 1fr);
		grid-template-rows: repeat(3, 215px);
		padding-right: 0.2rem;
	}
	.side .scene {
		grid-column: 2;
		grid-row: 1 / span 3;
		margin-inline: 0;
	}
	.side .cell {
		justify-content: center;
	}
	.cell,
	.words {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}
	.chev {
		fill: none;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.tri {
		fill: rgba(116, 169, 255, 0.14);
	}
	.tri.second {
		fill: rgba(242, 141, 182, 0.12);
	}
	.e {
		fill: none;
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.to {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.v {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.2;
	}
	.t {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--ink-bright);
		margin-top: 0.2rem;
	}
	.c {
		font-size: 0.74rem;
		color: var(--ink-faint);
		max-width: 15rem;
	}
</style>
