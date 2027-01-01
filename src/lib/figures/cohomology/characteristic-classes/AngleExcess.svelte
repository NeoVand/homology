<script lang="ts">
	// Figure: a geodesic triangle on a sphere. Its sides are arcs of great
	// circles (the straightest possible paths on the sphere); drag its corners.
	// The angles add up to more than 180°, and the excess equals the area
	// divided by R² — the total curvature enclosed.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { laidLine, onBall } from '$lib/three/lay';
	import { glassMesh, glowPoint, color, washColor } from '$lib/three/materials';
	import { sphere as sphereFn, surfaceGeometry } from '$lib/three/surfaces';
	import { t } from '$lib/i18n';
	import type * as THREE_NS from 'three';
	import { dec } from './say';
	import { fromAngles, slerp, sphericalAngle, sphericalArea, type V3 } from './geometry';

	const R = 1.5;
	type Preset = 'octant' | 'small' | 'large';
	const presets: Record<Preset, V3[]> = {
		octant: [
			[1, 0, 0],
			[0, 0, 1],
			[0, 1, 0]
		],
		small: [fromAngles(0.35, 0.45), fromAngles(0.75, 0.38), fromAngles(0.52, 0.75)],
		large: [fromAngles(-0.4, -0.15), fromAngles(1.9, -0.1), fromAngles(0.75, 1.25)]
	};
	let preset = $state<Preset>('octant');
	let pts = $state<V3[]>(presets.octant.map((p) => [...p] as V3));

	const ang = $derived([sphericalAngle(pts[0], pts[1], pts[2]), sphericalAngle(pts[1], pts[2], pts[0]), sphericalAngle(pts[2], pts[0], pts[1])]);
	const sum = $derived(ang[0] + ang[1] + ang[2]);
	const area = $derived(sphericalArea(pts[0], pts[1], pts[2]));
	const deg = (r: number) => (r * 180) / Math.PI;
	// the three angles to a tenth of a degree, the last one rounded so that they add up as printed
	const shown = $derived.by(() => {
		const total = Math.round(10 * deg(sum));
		const [a, b] = [Math.round(10 * deg(ang[0])), Math.round(10 * deg(ang[1]))];
		return [a, b, total - a - b, total].map((x) => (x / 10).toFixed(1));
	});

	let api: { update(): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, canvas, controls, pick, label } = ctx;
		// on a narrow (portrait) canvas, step back so the whole sphere stays in frame
		const unfit = fitCamera(ctx, 1.5);
		const ball = glassMesh(surfaceGeometry(sphereFn(R), 128, 64), { opacity: 0.5, grid: [24, 12], gridStrength: 0.22, tint: 'blue', tintMix: 0.35 });
		scene.add(ball);
		const pickBall = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 32), new THREE.MeshBasicMaterial({ visible: false }));
		scene.add(pickBall);

		const dyn = new THREE.Group();
		scene.add(dyn);
		const beads = [0, 1, 2].map(() => {
			const g = glowPoint([0, 0, 0], { color: 'gold', size: 0.07, halo: 9 });
			scene.add(g);
			return g;
		});
		const names = ['α', 'β', 'γ'];
		const labels = [0, 1, 2].map((k) => label([0, 0, 0], '', { className: 'angle' }));
		const fillMat = new THREE.MeshBasicMaterial({ color: washColor(0xf2d08f), transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });

		const v = (p: V3, s = 1) => new THREE.Vector3(p[0] * R * s, p[1] * R * s, p[2] * R * s);
		function rebuild() {
			for (const c of [...dyn.children]) {
				dyn.remove(c);
				c.traverse((o) => {
					const m = o as THREE_NS.Mesh;
					if (m.geometry) m.geometry.dispose();
					if (m.material && m.material !== fillMat) (m.material as THREE_NS.Material).dispose();
				});
			}
			const [A, B, C] = pts;
			// sides: great-circle arcs
			for (const [P, Q] of [
				[A, B],
				[B, C],
				[C, A]
			]) {
				const arc = (x: number, out: THREE_NS.Vector3) => out.set(...slerp(P, Q, Math.min(1, Math.max(0, x))));
				dyn.add(laidLine(...onBall(arc, R, false), { color: 'gold', width: 0.018, n: 80, hidden: 1.3, lift: 0.004 }));
			}
			// the filled triangle
			const N = 28;
			const positions: number[] = [];
			const index: number[] = [];
			const id = (i: number, j: number) => (i * (2 * N + 3 - i)) / 2 + j;
			for (let i = 0; i <= N; i++)
				for (let j = 0; j <= N - i; j++) {
					const a = i / N;
					const b = j / N;
					const c = 1 - a - b;
					const p: V3 = [a * A[0] + b * B[0] + c * C[0], a * A[1] + b * B[1] + c * C[1], a * A[2] + b * B[2] + c * C[2]];
					const l = Math.hypot(...p) || 1;
					// lifted 0.6% off the sphere: at 0.2% the glass's depth pre-pass hid patches of a large triangle
					positions.push((p[0] / l) * R * 1.006, (p[1] / l) * R * 1.006, (p[2] / l) * R * 1.006);
				}
			for (let i = 0; i < N; i++)
				for (let j = 0; j < N - i; j++) {
					index.push(id(i, j), id(i + 1, j), id(i, j + 1));
					if (j < N - i - 1) index.push(id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
				}
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
			g.setIndex(index);
			const fill = new THREE.Mesh(g, fillMat);
			fill.renderOrder = 3;
			dyn.add(fill);
			// angle arcs at the corners
			const corners: [V3, V3, V3][] = [
				[A, B, C],
				[B, C, A],
				[C, A, B]
			];
			corners.forEach(([P, Q, S], k) => {
				const p = new THREE.Vector3(...P);
				const tq = new THREE.Vector3(...Q).sub(p.clone().multiplyScalar(p.dot(new THREE.Vector3(...Q)))).normalize();
				const ts = new THREE.Vector3(...S).sub(p.clone().multiplyScalar(p.dot(new THREE.Vector3(...S)))).normalize();
				const theta = Math.acos(Math.max(-1, Math.min(1, tq.dot(ts))));
				const axis = new THREE.Vector3().crossVectors(tq, ts).normalize();
				const r = 0.2;
				// (at the distance r from the corner, and in the ball like the sides)
				const arc = (x: number, out: THREE_NS.Vector3) => out.copy(tq).applyAxisAngle(axis, theta * x).multiplyScalar(r).addScaledVector(p, R);
				dyn.add(laidLine(...onBall(arc, R, false), { color: 'teal', width: 0.011, n: 32, lift: 0.004, order: 9 }));
				const mid = tq.clone().add(ts).normalize();
				// each angle is written outside its own corner: inside a small triangle there is no room, and
				// a label would land next to another corner
				labels[k].position.copy(p.clone().multiplyScalar(R * 1.18).addScaledVector(mid, -0.24));
				// readable as long as the triangle at that corner can be seen
				labels[k].normal = p.clone().addScaledVector(mid, 0.5);
				labels[k].set(`${names[k]} = ${deg(theta).toFixed(0)}°`);
			});
			beads.forEach((b, k) => b.position.copy(v(pts[k], 1.006)));
			invalidate();
		}
		api = { update: rebuild };
		rebuild();

		// drag the corners
		let dragging = -1;
		const beadMeshes = beads.map((b) => b.children);
		const onDown = (e: PointerEvent) => {
			const hits = pick(e, beadMeshes.flat());
			if (!hits.length) return;
			const obj = hits[0].object;
			dragging = beads.findIndex((b) => b.children.includes(obj as never));
			if (dragging < 0) return;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			e.preventDefault();
		};
		const onMove = (e: PointerEvent) => {
			if (dragging < 0) return;
			const hit = pick(e, [pickBall])[0];
			if (!hit) return;
			const p = hit.point.clone().normalize();
			const next = pts.map((q) => [...q] as V3);
			next[dragging] = [p.x, p.y, p.z];
			// keep the triangle from collapsing
			const others = next.filter((_, i) => i !== dragging);
			const far = (o: V3) => Math.hypot(o[0] - p.x, o[1] - p.y, o[2] - p.z);
			// (nor may two corners come opposite each other, where no single arc joins them)
			if (others.every((o) => far(o) > 0.12 && far(o) < 1.98)) pts = next;
		};
		const onUp = (e: PointerEvent) => {
			if (dragging < 0) return;
			dragging = -1;
			if (controls) controls.enabled = true;
			canvas.releasePointerCapture?.(e.pointerId);
		};
		canvas.addEventListener('pointerdown', onDown, { capture: true });
		canvas.addEventListener('pointermove', onMove);
		canvas.addEventListener('pointerup', onUp);
		return {
			dispose() {
				unfit();
				api = null;
				fillMat.dispose();
				canvas.removeEventListener('pointerdown', onDown, { capture: true });
				canvas.removeEventListener('pointermove', onMove);
				canvas.removeEventListener('pointerup', onUp);
			}
		};
	}

	$effect(() => {
		void pts;
		api?.update();
	});
	function load(p: Preset) {
		preset = p;
		pts = presets[p].map((q) => [...q] as V3);
	}
</script>

<Scene3D
	{setup}
	height={440}
	camera={{ position: [3.3, 2.6, 3.3], target: [0, 0.1, 0], fov: 40 }}
	controls={{ autoRotate: false }}
	label={t(
		'A triangle on a sphere whose sides are arcs of great circles. Its three angles are shown; they add up to more than 180 degrees, and the excess is the area of the triangle divided by the square of the radius.',
		'مثلثی روی کره که ضلع‌هایش کمان‌های دایره‌های عظیمه‌اند. سه زاویه‌اش نوشته شده. جمعشان از ۱۸۰ درجه بیشتر است، به اندازهٔ مساحت مثلث تقسیم بر مربع شعاع.'
	)}
/>

<div class="readout ui" aria-live="polite">
	<div class="row"><TeX tex={`\\alpha + \\beta + \\gamma = ${shown[0]}^\\circ + ${shown[1]}^\\circ + ${shown[2]}^\\circ = ${shown[3]}^\\circ`} /></div>
	<div class="two">
		<span class="k">{t('excess', 'مازاد زاویه')}</span>
		<TeX tex={`\\alpha+\\beta+\\gamma-\\pi = ${(sum - Math.PI).toFixed(3)}`} />
		<span class="k">{t('total curvature', 'انحنای کل')}</span>
		<TeX tex={`\\iint_T K\\,dA = \\text{${t('area', 'مساحت')}}/R^2 = ${area.toFixed(3)}`} />
	</div>
	<div class="note">
		{t('The triangle covers', 'این مثلث')} {dec((100 * area) / (4 * Math.PI), 1)}{t(
			'% of the sphere. The two numbers move together, always equal.',
			'٪ از کره را می‌پوشاند. دو عددِ بالا با هم عوض می‌شوند و همیشه برابرند.'
		)}
	</div>
</div>

<Controls>
	<Segmented
		bind:value={preset}
		options={[
			{ value: 'octant', label: t('Three right angles', 'سه زاویهٔ قائمه') },
			{ value: 'small', label: t('Small', 'کوچک') },
			{ value: 'large', label: t('Large', 'بزرگ') }
		]}
		label={t('Triangle', 'مثلث')}
		onchange={(v) => load(v)}
	/>
</Controls>

<style>
	:global(.labels .lbl3d.angle) {
		color: #9ff0ea;
		font-weight: 600;
		text-shadow:
			0 0 4px #050a16,
			0 0 8px #050a16;
	}
	.readout {
		display: grid;
		gap: 0.35rem;
		padding: 0.5rem 1.2rem 0.7rem;
		font-size: 0.84rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 0.9rem;
		color: var(--ink-bright);
	}
	.two {
		display: grid;
		grid-template-columns: max-content 1fr;
		align-items: baseline;
		gap: 0.3rem 1rem;
		color: var(--ink-bright);
	}
	.k {
		color: var(--ink-dim);
	}
	.note {
		color: var(--ink-dim);
	}
</style>
