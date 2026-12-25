<script lang="ts">
	// Figure 3.1.7 — holes in dimensions 0, 1 and 2: points in different pieces, a
	// loop around an empty disk, a sphere around an empty ball. The three things
	// stand side by side in one scene (one below the other on a phone), each
	// turning about its own centre.
	import type * as THREE_NS from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { num, t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { color, dotTexture, faceMaterial, glassMesh, glowPoint, glowTube, glowBlending } from '$lib/three/materials';
	import { shelf } from '$lib/three/shelf';
	import { curveOf, flatCircle, sphere, surfaceGeometry } from '$lib/three/surfaces';

	const panels = [
		{
			b: 'b_0 = 2',
			what: () => t('two pieces', 'دو تکه'),
			say: () =>
				t(
					'Dimension 0: a triangle and a separate edge; a gold point p on the triangle and a gold point q on the edge cannot be joined by a path.',
					'بُعد ۰: یک مثلث و یک یال جدا از آن. نقطهٔ طلاییِ p روی مثلث است و نقطهٔ طلاییِ q روی یال، و هیچ مسیری این دو را به هم وصل نمی‌کند.'
				)
		},
		{ b: 'b_1 = 1', what: () => t('one loop', 'یک حلقه'), say: () => t('Dimension 1: a gold loop around an empty disk.', 'بُعد ۱: یک حلقهٔ طلایی دورِ یک قرصِ خالی.') },
		{ b: 'b_2 = 1', what: () => t('one void', 'یک محفظه'), say: () => t('Dimension 2: a gold sphere around an empty glowing ball.', 'بُعد ۲: یک کرهٔ طلایی دورِ یک گویِ خالی و درخشان.') }
	];
	let cw = $state(800);
	const narrow = $derived(cw < 560);

	function setup(ctx: SceneContext) {
		const { THREE, reducedMotion } = ctx;
		const { slots, label, update } = shelf(ctx, 3, (w) =>
			[0, 1, 2].map((i) => (w < 560 ? { x: 0.3, y: (0.92 * (i + 0.5)) / 3, size: Math.min(50, (0.25 * w) / 1.6) } : { x: (i + 0.5) / 3, y: 0.44, size: Math.min(62, w / 3 / 3.6) }))
		);
		const [pieces, ring, ball] = slots;
		const V = (x: number, z: number) => new THREE.Vector3(x, 0, z);
		const line = (a: THREE_NS.Vector3, b: THREE_NS.Vector3) =>
			pieces.add(glowTube(new THREE.LineCurve3(a, b), { color: 0xb9b19c, radius: 0.022, segments: 2, halo: false, intensity: 0.85, xray: 0 }));

		// ── two pieces: a triangle and an edge, with p on one and q on the other
		const [A, B, P, Q, E] = [V(-1.3, 0.25), V(-0.55, -0.8), V(-0.1, 0.62), V(0.62, -0.45), V(1.3, 0.55)];
		line(A, B);
		line(B, P);
		line(P, A);
		line(Q, E);
		for (const v of [A, B, E]) pieces.add(glowPoint(v, { color: 'ivory', size: 0.07, halo: 4, xray: 0 }));
		for (const v of [P, Q]) pieces.add(glowPoint(v, { color: 'goldBright', size: 0.09, halo: 8, xray: 0 }));
		// the path that cannot be: dots from p towards q, broken by a cross
		const way = new THREE.QuadraticBezierCurve3(P, V(0.75, 0.5), Q);
		for (let k = 2; k <= 11; k++) if (Math.abs(k - 6.5) > 1) pieces.add(glowPoint(way.getPoint(k / 13), { color: 'rose', size: 0.026, halo: 3, xray: 0 }));
		const x = way.getPoint(0.5);
		label(0, [x.x, 0, x.z], '✗', { className: 'rose cross' });
		label(0, [P.x - 0.04, 0, P.z + 0.42], tex('p'), { className: 'gold' });
		label(0, [Q.x - 0.02, 0, Q.z - 0.46], tex('q'), { className: 'gold' });

		// ── one loop, around an empty disk
		ring.add(glowTube(flatCircle(1.12), { color: 'goldBright', radius: 0.04, closed: true, haloScale: 2.8, xray: 0 }));
		ring.add(new THREE.Mesh(new THREE.CircleGeometry(1.08, 72).rotateX(-Math.PI / 2), faceMaterial('rose', 0.1)));
		label(1, [0, 0, 0], t('empty', 'خالی'), { className: 'rose' });

		// ── one void, inside a sphere
		const R = 1.12;
		const glow = new THREE.Sprite(
			new THREE.SpriteMaterial({ map: dotTexture(), color: color('rose'), transparent: true, opacity: 0.62, depthWrite: false, depthTest: false, blending: glowBlending() })
		);
		glow.scale.setScalar(2.5);
		glow.renderOrder = 1;
		ball.add(glow, glassMesh(surfaceGeometry(sphere(R), 96, 64), { layers: 'all', opacity: 0.42, grid: [24, 12], gridStrength: 0.34, gridColor: 'goldPale', tint: 'gold', tintMix: 0.7, film: 0.12, brightness: 1.1 }));
		// three hoops of gold hold the outline together from every side
		const hoops: ((a: number, p: THREE_NS.Vector3) => THREE_NS.Vector3)[] = [
			(a, p) => p.set(R * Math.cos(a), 0, R * Math.sin(a)),
			(a, p) => p.set(R * Math.cos(a), R * Math.sin(a), 0),
			(a, p) => p.set(0, R * Math.sin(a), R * Math.cos(a))
		];
		for (const f of hoops) ball.add(glowTube(curveOf((s, p) => f(2 * Math.PI * s, p)), { color: 'goldBright', radius: 0.016, closed: true, haloScale: 3, xray: 0 }));
		label(2, [0, 0, 0], t('void', 'محفظه'), { className: 'rose' });

		let time = 0;
		return {
			update(_: number, dt: number) {
				if (!reducedMotion) {
					time += dt;
					slots.forEach((g) => (g.userData.turn = 0.4 * Math.sin(time * 0.45)));
				}
				update();
				return reducedMotion ? false : undefined;
			}
		};
	}
</script>

<div class="holes" class:narrow dir="ltr" bind:clientWidth={cw}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 500 : 300}
			camera={{ position: [0, 11.5, 17.4], target: [0, 0, 0], fov: 9 }}
			label={panels.map((p) => p.say()).join(' ')}
		>
			<div class="words">
				{#each panels as p, i (i)}
					<div class="col" dir="auto">
						<span class="dim">{t('dimension', 'بُعد')} {num(i)}</span>
						<div class="is">
							<span class="b">{@html tex(p.b)}</span>
							<span>{p.what()}</span>
						</div>
					</div>
				{/each}
			</div>
		</Scene3D>
	{/key}
</div>

<style>
	.words {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		pointer-events: none !important;
	}
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding: 0.8rem 0 0.7rem;
		color: var(--ink);
	}
	.dim {
		color: var(--ink-dim);
	}
	.is {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
	}
	.b {
		font-size: 1.12rem;
		color: var(--ink-bright);
	}
	.narrow .words {
		grid-template-columns: 1fr;
		grid-template-rows: repeat(3, 1fr);
		padding-left: 60%;
		padding-bottom: 40px;
	}
	.narrow .col {
		justify-content: center;
		gap: 0.35rem;
		padding: 0;
	}
	.holes :global(.lbl3d.cross) {
		font-family: var(--font-ui);
		font-weight: 700;
	}
</style>
