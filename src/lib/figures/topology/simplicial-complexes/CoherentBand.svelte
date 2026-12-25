<script lang="ts">
	// Figure: coherent orientation. A band of six triangles, closed up straight or
	// with a half twist. Each triangle carries a direction of travel; tap it to turn
	// it round. Where two neighbours run along their common edge in opposite
	// directions the edge is green, where they run the same way it is rose. The
	// straight band can be made all green; the twisted one never can.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import { faceMaterial, glassMesh, glowTube, disposeTree, color } from '$lib/three/materials';
	import { cylinder, mobius, surfaceGeometry, type SurfaceFn } from '$lib/three/surfaces';
	import { num, t } from '$lib/i18n';
	import { bandClashes, bandTriangles, type V2 } from './data';
	import { fitCamera, onCanvasClick, surfaceTriangle } from './kit3d';

	type Shape = 'straight' | 'twisted';
	const START = [false, false, false, true, false, false];
	let shape = $state<Shape>('straight');
	let flipped = $state([...START]);
	const clash = $derived(bandClashes(flipped, shape === 'twisted'));
	const count = $derived(clash.filter(Boolean).length);
	const flip = (i: number) => (flipped = flipped.map((f, k) => (k === i ? !f : f)));

	const band = bandTriangles();
	/** the triangle drawn a little inside its own edges: the path of travel (scaled about the incentre) */
	const inner = band.map(({ corners }) => {
		const len = [0, 1, 2].map((k) => Math.hypot(...([0, 1].map((c) => corners[(k + 1) % 3][c] - corners[(k + 2) % 3][c]) as V2)));
		const sum = len[0] + len[1] + len[2];
		const mid = [0, 1].map((c) => corners.reduce((s, p, k) => s + (len[k] * p[c]) / sum, 0));
		return corners.map((p) => p.map((x, c) => mid[c] + 0.64 * (x - mid[c])) as V2);
	});
	/** the shared edge on which side k of triangle i lies, or null for the rim of the band */
	const edgeOf = (i: number, k: number) => (k === band[i].after ? i : k === band[i].before ? (i + 5) % 6 : null);
	/** side k of triangle i in the direction of travel */
	const side = (i: number, k: number, f: boolean): [V2, V2] => (f ? [inner[i][(k + 1) % 3], inner[i][k]] : [inner[i][k], inner[i][(k + 1) % 3]]);

	// ── the flat strip ──
	const U = 118;
	const at = ([x, y]: V2): V2 => [43 + x * U, 28 + (1 - y) * U];
	function chevron(a: V2, b: V2, s = 7) {
		const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
		const [mx, my] = [(a[0] + b[0]) / 2 + ux * s * 0.6, (a[1] + b[1]) / 2 + uy * s * 0.6];
		return `M ${mx - ux * s * 1.2 - uy * s} ${my - uy * s * 1.2 + ux * s} L ${mx} ${my} L ${mx - ux * s * 1.2 + uy * s} ${my - uy * s * 1.2 - ux * s}`;
	}

	// ── the band in space ──
	type Api = { show(shape: Shape, flipped: boolean[]): void };
	let api = $state.raw<Api | null>(null);
	$effect(() => {
		const s = shape;
		const f = flipped;
		api?.show(s, f);
	});

	function setup(ctx: SceneContext) {
		const { scene, canvas, invalidate, pick } = ctx;
		const offFit = fitCamera(ctx, 2.15);
		const fns: Record<Shape, SurfaceFn> = { straight: cylinder(1.5, 1.25), twisted: mobius(1.5, 1.25) };
		let built: Shape | null = null;
		let glass: THREE.Group | null = null;
		let marks: THREE.Group | null = null;
		let faces: THREE.Mesh[] = [];

		/** a straight line of the flat strip, laid on the band */
		class Laid extends THREE.Curve<THREE.Vector3> {
			fn: SurfaceFn;
			a: V2;
			b: V2;
			constructor(fn: SurfaceFn, a: V2, b: V2) {
				super();
				[this.fn, this.a, this.b] = [fn, a, b];
			}
			override getPoint(x: number, target = new THREE.Vector3()) {
				this.fn((this.a[0] + (this.b[0] - this.a[0]) * x) / 3, this.a[1] + (this.b[1] - this.a[1]) * x, target);
				return target;
			}
		}
		const tube = (g: THREE.Group, a: V2, b: V2, c: Parameters<typeof glowTube>[1], segments = 24) => {
			const m = glowTube(new Laid(fns[built!], a, b), { radialSegments: 8, haloScale: 2.6, segments, ...c });
			g.add(m);
		};

		function build(s: Shape) {
			if (glass) {
				scene.remove(glass);
				disposeTree(glass);
			}
			built = s;
			glass = new THREE.Group();
			glass.add(glassMesh(surfaceGeometry(fns[s], 160, 16), { opacity: 0.4, grid: [0, 0], film: 0.9, rim: 0.4, hue: 0.55, layers: 'all' }));
			faces = band.map(({ corners }, i) => {
				const [a, b, c] = corners.map(([x, y]) => [x / 3, y] as V2);
				const m = new THREE.Mesh(surfaceTriangle((u, v, o) => fns[s](u, v, o), a, b, c, 18, 0), faceMaterial('blue', 0.1));
				m.renderOrder = 3;
				m.userData.i = i;
				glass!.add(m);
				return m;
			});
			// the edges of the triangles, thin
			for (let j = 0; j < 3; j++) {
				for (const [a, b] of [[[j, 0], [j, 1]], [[j, 0], [j + 1, 1]], [[j, 0], [j + 1, 0]], [[j, 1], [j + 1, 1]]] as [V2, V2][])
					tube(glass, a, b, { color: 0x9c9684, radius: 0.011, halo: false }, 32);
			}
			scene.add(glass);
		}

		api = {
			show(s, f) {
				if (s !== built) build(s);
				if (marks) {
					scene.remove(marks);
					disposeTree(marks);
				}
				marks = new THREE.Group();
				const bad = bandClashes(f, s === 'twisted');
				faces.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.copy(color(f[i] ? 0xa493ff : 0xf2d08f)));
				for (let i = 0; i < 6; i++)
					for (let k = 0; k < 3; k++) {
						const [a, b] = side(i, k, f[i]);
						const e = edgeOf(i, k);
						const color = e === null ? (f[i] ? 'violet' : 'gold') : bad[e] ? 'rose' : 'green';
						const intensity = e === null ? 0.55 : 1.1;
						const radius = e === null ? 0.014 : 0.022;
						tube(marks, a, b, { color, intensity, radius });
						// the arrowhead: two short strokes back from just past the middle
						const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
						const d: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
						const tip: V2 = [(a[0] + b[0]) / 2 + d[0] * 0.05, (a[1] + b[1]) / 2 + d[1] * 0.05];
						for (const q of [1, -1]) {
							// a unit across the band is 1.25 long and a unit along it a third of the circle
							const n: V2 = [-d[1] * q, d[0] * q];
							tube(marks, [tip[0] - 0.09 * d[0] + 0.06 * n[0], tip[1] - 0.12 * d[1] + 0.09 * n[1]], tip, { color, intensity, radius }, 6);
						}
					}
				scene.add(marks);
				invalidate();
			}
		};
		api.show(shape, flipped);
		const offClick = onCanvasClick(canvas, (e) => {
			const hit = pick(e, faces)[0];
			if (hit) flip(hit.object.userData.i as number);
		});
		return {
			dispose() {
				offClick();
				offFit();
				api = null;
			}
		};
	}

	const shapes = $derived([
		{ value: 'straight' as const, label: t('Closed straight', 'بستنِ صاف') },
		{ value: 'twisted' as const, label: t('Closed with a half twist', 'بستن با نیم‌پیچ') }
	]);
</script>

<div class="two">
	<div class="flat">
		<Svg viewBox="0 0 440 174" maxHeight={230} label={t('A strip of six triangles, each with arrows showing its direction of travel; the first and last sides are glued', 'نواری از شش مثلث؛ پیکان‌های هر مثلث نشان می‌دهند از کدام طرف دورش می‌گردیم؛ یالِ اول و آخرِ نوار به هم چسبیده‌اند')}>
			{#each band as { corners }, i (i)}
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<g class="tri" class:turned={flipped[i]} role="button" tabindex="-1" aria-label="{t('Turn triangle', 'برعکس کردنِ جهتِ مثلث')} {num(i + 1)}" onclick={() => flip(i)}>
					<polygon points={corners.map((p) => at(p).join(',')).join(' ')} class="face" />
					{#each [0, 1, 2] as k (k)}
						{@const [a, b] = side(i, k, flipped[i]).map(at)}
						{@const e = edgeOf(i, k)}
						<g class="run" class:rim={e === null} class:ok={e !== null && !clash[e]} class:bad={e !== null && clash[e]}>
							<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
							<path d={chevron(a, b, e === null ? 5 : 7)} />
						</g>
					{/each}
				</g>
			{/each}
			<!-- the two glued ends -->
			{#each [0, 3] as x (x)}
				{@const down = x === 3 && shape === 'twisted'}
				{@const [px, top] = at([x, 1])}
				<line x1={px} y1={top} x2={px} y2={top + U} class="end" />
				{#each [0, 1] as c (c)}
					{@const y = top + U / 2 + (c ? 7 : -5)}
					{@const h = down ? -7 : 7}
					<path d="M {px - 8} {y + h} L {px} {y} L {px + 8} {y + h}" class="end head" />
				{/each}
			{/each}
		</Svg>
	</div>
	<div class="space">
		<Scene3D
			{setup}
			height={300}
			camera={{ position: [0.4, 2.7, 4.4], fov: 38 }}
			controls={{ autoRotate: true, autoRotateSpeed: 0.4 }}
			label={t('The same six triangles closed up into a band', 'همان شش مثلث، وقتی دو سرِ نوار به هم رسیده‌اند')}
		/>
	</div>
</div>
<p class="readout ui" aria-live="polite">
	{#if count === 0}
		<span class="good">{t('No clashes: this band is coherently oriented', 'هیچ ناسازگاری‌ای نیست: جهت‌های این نوار سازگارند')} <Mark ok /></span>
	{:else}
		<b>{t(count === 1 ? '1 clash' : `${count} clashes`, `${num(count)} ناسازگاری`)}</b>
		{#if shape === 'straight'}
			{t('(rose). Tap triangles to turn them round until none is left.', '(صورتی). روی مثلث‌ها بزنید و جهتشان را برعکس کنید تا هیچ‌کدام نماند.')}
		{:else}
			{t(
				'(rose). Turning a triangle changes both of its shared edges, so the number of clashes stays odd: it can never be 0.',
				'(صورتی). جهتِ هر مثلث را که برعکس کنید، وضعِ هر دو یالِ مشترکش عوض می‌شود. پس تعدادِ ناسازگاری‌ها فرد می‌ماند و هیچ‌وقت صفر نمی‌شود.'
			)}
		{/if}
	{/if}
</p>
<div class="bar ui">
	<Segmented bind:value={shape} options={shapes} label={t('How the strip is closed', 'نوار چطور بسته شود')} />
	<Button variant="ghost" onclick={() => (flipped = [...START])}>{t('Start again', 'از نو')}</Button>
</div>

<style>
	.two {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		align-items: center;
	}
	.flat {
		padding: 0.8rem 0.4rem 0.4rem 0.8rem;
	}
	.tri {
		cursor: pointer;
		outline: none;
	}
	.face {
		fill: rgba(242, 208, 143, 0.09);
		stroke: rgba(235, 229, 213, 0.4);
		stroke-width: 1.2;
		transition: fill 0.25s;
	}
	.tri.turned .face {
		fill: rgba(164, 147, 255, 0.16);
	}
	.tri:hover .face {
		fill: rgba(242, 208, 143, 0.2);
	}
	.tri.turned:hover .face {
		fill: rgba(164, 147, 255, 0.28);
	}
	.run {
		fill: none;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.run.rim {
		stroke: var(--gold);
		stroke-width: 1.8;
		opacity: 0.7;
	}
	.turned .run.rim {
		stroke: var(--violet);
	}
	.run.ok {
		stroke: var(--green);
	}
	.run.bad {
		stroke: var(--rose);
		filter: url(#glow);
	}
	.end {
		stroke: var(--teal);
		stroke-width: 3;
		pointer-events: none;
	}
	.end.head {
		fill: none;
		stroke-width: 2.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.readout {
		margin: 0.2rem auto 0.7rem !important;
		padding: 0 1.2rem;
		max-width: 46rem;
		min-height: 2.8em;
		text-align: center;
		text-wrap: balance;
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	.readout b {
		color: var(--rose);
	}
	.good {
		color: var(--green);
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
	@container figure (max-width: 44rem) {
		.two {
			grid-template-columns: minmax(0, 1fr);
		}
		.flat {
			padding-inline: 0.2rem;
		}
	}
</style>
