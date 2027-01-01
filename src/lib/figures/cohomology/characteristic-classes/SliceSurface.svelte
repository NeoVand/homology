<script lang="ts">
	// Figure: normal curvature. A plane through the normal line at p turns around it and cuts the
	// surface along a curve, whose curvature is that of the circle that fits it best. The graph
	// records the curvature of the slice as the plane turns: it swings between two values, k₁ and k₂,
	// taken in perpendicular directions, and K is their product.
	import Scene3D, { type LabelHandle, type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import { Laid, type Emb } from '$lib/three/lay';
	import { glassMesh, glowPoint, glowTube, color } from '$lib/three/materials';
	import { surfaceGeometry } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import type { BufferAttribute, Group, Object3D, Vector3 } from 'three';
	import { fittingCircle, height, normalCurvature, shapes, type Shape } from './slice';

	let shape = $state<Shape>('egg');
	let turn = $state(0.14); // θ / 180°
	const [k1, k2] = $derived(shapes[shape]);
	const theta = $derived(turn * Math.PI);
	const k = $derived(normalCurvature(k1, k2, theta));
	const K = $derived(k1 * k2);
	const sign = (x: number) => (x > 0.02 ? 'gold-bright' : x < -0.02 ? 'teal' : 'ink-bright');

	const RHO = 1.3; // the piece of surface lies over a disk of this radius
	let api: { shape(a: number, b: number): void; plane(theta: number): void } | null = null;

	function setup(ctx: SceneContext) {
		const { THREE, scene, invalidate, onFrame, reducedMotion, label } = ctx;
		let [a, b] = shapes[shape] as readonly [number, number];
		let goal = [a, b];
		let th = theta;

		const fn = (u: number, v: number, target: Vector3) => {
			const r = RHO * v;
			const x = r * Math.cos(2 * Math.PI * u);
			const z = r * Math.sin(2 * Math.PI * u);
			target.set(x, height(a, b, x, z), z);
		};
		const geo = surfaceGeometry(fn, 96, 28);
		scene.add(glassMesh(geo, { opacity: 0.8, grid: [24, 6], gridStrength: 0.2, tint: 'blue', tintMix: 0.35 }));
		const p = new THREE.Vector3();
		function bend() {
			const pos = geo.getAttribute('position') as BufferAttribute;
			const uv = geo.getAttribute('uv') as BufferAttribute;
			for (let i = 0; i < pos.count; i++) {
				fn(uv.getX(i), uv.getY(i), p);
				pos.setXYZ(i, p.x, p.y, p.z);
			}
			pos.needsUpdate = true;
			geo.computeVertexNormals();
		}

		// the slicing plane, with its rim
		const LOW = -0.78;
		const HIGH = 1.3;
		const knife = new THREE.Group();
		const sheet = new THREE.Mesh(
			new THREE.PlaneGeometry(2 * RHO + 0.5, HIGH - LOW),
			new THREE.MeshBasicMaterial({ color: color(0x8fb6ff), transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })
		);
		sheet.position.y = (HIGH + LOW) / 2;
		sheet.renderOrder = 3;
		const w = RHO + 0.25;
		const rim = new THREE.LineLoop(
			new THREE.BufferGeometry().setFromPoints([
				new THREE.Vector3(-w, LOW, 0),
				new THREE.Vector3(w, LOW, 0),
				new THREE.Vector3(w, HIGH, 0),
				new THREE.Vector3(-w, HIGH, 0)
			]),
			new THREE.LineBasicMaterial({ color: color(0x9fc0ff), transparent: true, opacity: 0.6 })
		);
		knife.add(sheet, rim);
		scene.add(knife);

		// the normal at p
		scene.add(glowPoint([0, 0, 0], { color: 'ivory', size: 0.05, halo: 6 }));
		const up = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.95, 0));
		scene.add(glowTube(up, { color: 'ivory', radius: 0.014, segments: 2, halo: false }));
		const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 18), new THREE.MeshBasicMaterial({ color: color(0xfff6dc) }));
		tip.position.y = 1.0;
		scene.add(tip);
		const tags: LabelHandle[] = [
			label([0.12, -0.1, 0.12], tex('p')),
			label([0, 1.24, 0], t('normal', 'خط قائم'), { className: 'small' })
		];

		// the slice, its fitting circle, and the two principal directions
		let moving: Group | null = null;
		const drop = (g: Object3D | null) => {
			if (!g) return;
			scene.remove(g);
			g.traverse((o) => {
				const m = o as unknown as { geometry?: { dispose(): void }; material?: { dispose(): void } };
				m.geometry?.dispose();
				m.material?.dispose?.();
			});
		};
		/** the line over the angle `angle`, which lies in the surface and ends at its rim */
		const ground: Emb = (x, z, out) => out.set(x, height(a, b, x, z), z);
		const over = (line: Laid, angle: number) =>
			line.lay(ground, (x) => [RHO * (2 * x - 1) * Math.cos(angle), RHO * (2 * x - 1) * Math.sin(angle)], { hidden: 1.2, border: (x, z) => RHO - Math.hypot(x, z) });
		const main = [0, 1].map(() => new Laid({ color: 'violet', width: 0.0095, n: 72, least: 0.6 }));
		const slice = new Laid({ color: 'gold', width: 0.019, n: 96, order: 9, least: 1 });
		scene.add(...main.map((l) => l.group), slice.group);
		const kTags = [label([0, 0, 0], tex('k_1'), { className: 'violet' }), label([0, 0, 0], tex('k_2'), { className: 'violet' })];
		function principal() {
			[0, Math.PI / 2].forEach((angle, i) => {
				over(main[i], angle);
				const x = (RHO + 0.16) * Math.cos(angle);
				const z = (RHO + 0.16) * Math.sin(angle);
				kTags[i].position.set(x, height(a, b, x, z), z);
			});
		}
		function cut() {
			drop(moving);
			moving = new THREE.Group();
			const kk = normalCurvature(a, b, th);
			const col = kk > 0.02 ? 'gold' : kk < -0.02 ? 'teal' : 'ivory';
			slice.setColor(col);
			over(slice, th);
			// the circle, or as much of it as fits in the plane
			const far = Math.min(Math.abs(kk) > 1e-4 ? Math.PI / Math.abs(kk) : 9, 2.2);
			const pts: Vector3[] = [];
			for (let i = 0; i <= 96; i++) {
				const [s, y] = fittingCircle(kk, far * (i / 48 - 1));
				if (y > LOW && y < HIGH) pts.push(new THREE.Vector3(s * Math.cos(th), y, s * Math.sin(th)));
			}
			if (pts.length > 2)
				moving.add(glowTube(new THREE.CatmullRomCurve3(pts), { color: 'ivory', radius: 0.0085, segments: 120, halo: false }));
			scene.add(moving);
			knife.rotation.y = -th;
			invalidate();
		}
		principal();
		cut();
		api = {
			shape(x, y) {
				goal = [x, y];
				if (reducedMotion) {
					[a, b] = goal;
					bend();
					principal();
					cut();
				}
				invalidate();
			},
			plane(x) {
				if (x === th) return;
				th = x;
				cut();
			}
		};
		const unfit = fitCamera(ctx, 1.5, 0.8);
		const off = onFrame((_, dt) => {
			const [da, db] = [goal[0] - a, goal[1] - b];
			if (!da && !db) return false;
			const step = Math.min(1, dt * 6);
			const close = Math.hypot(da, db) < 0.004;
			a = close ? goal[0] : a + da * step;
			b = close ? goal[1] : b + db * step;
			bend();
			principal();
			cut();
			return true;
		});
		return {
			dispose() {
				off();
				unfit();
				api = null;
				for (const h of [...tags, ...kTags]) h.remove();
			}
		};
	}
	$effect(() => {
		const [x, y] = [k1, k2];
		api?.shape(x, y);
	});
	$effect(() => {
		const x = theta;
		api?.plane(x);
	});

	// ── the graph of k(θ) ──
	let width = $state(700);
	const narrow = $derived(width < 480);
	const W = $derived(narrow ? 380 : 640);
	const L = 52;
	const R = $derived(W - 68);
	const X = (f: number) => L + f * (R - L);
	const Y = (v: number) => 78 - 46 * v;
	const graph = $derived(Array.from({ length: 91 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 90).toFixed(1)} ${Y(normalCurvature(k1, k2, (i * Math.PI) / 90)).toFixed(1)}`).join(''));
	const two = (x: number) => (Math.abs(x) < 0.005 ? '0' : x.toFixed(2));
</script>

<div bind:clientWidth={width}>
	<Scene3D
		{setup}
		height={360}
		camera={{ position: [2.6, 2.5, 3.9], target: [0, 0.13, 0], fov: 35 }}
		controls={{ autoRotate: false }}
		label={t(
			'A small piece of a surface with its normal line at a point p. A plane containing the normal cuts the surface along a glowing curve, and a thin circle fits that curve best at p.',
			'تکهٔ کوچکی از یک سطح با خط قائمش در نقطهٔ p. صفحه‌ای که از خط قائم می‌گذرد سطح را در یک منحنیِ درخشان می‌برد، و دایره‌ای نازک در p بهتر از هر دایرهٔ دیگری روی این منحنی می‌نشیند.'
		)}
	/>
	<Svg
		viewBox="0 0 {W} 150"
		maxHeight={190}
		label={t(
			'Graph of the curvature of the slice against the angle of the slicing plane, from 0 to 180 degrees. It swings between the two principal curvatures, which are taken at 0 and at 90 degrees.',
			'نمودار انحنای برش وقتی صفحهٔ برش از صفر تا ۱۸۰ درجه می‌چرخد. بین دو انحنای اصلی می‌رود و می‌آید، که در زاویه‌های صفر و ۹۰ درجه به آن‌ها می‌رسد.'
		)}
	>
		<line x1={L} x2={R} y1={Y(0)} y2={Y(0)} stroke="rgba(235,229,213,0.45)" stroke-width="1.2" />
		{#each [k1, k2] as v, i (i)}
			{#if i === 0 || k1 !== k2}
				<line x1={L} x2={R} y1={Y(v)} y2={Y(v)} stroke="var(--violet)" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.8" />
				<SvgTeX x={R + 8} y={Y(v)} tex={k1 === k2 ? 'k_1 = k_2' : `k_${i + 1}`} size={15} color="var(--violet)" w={56} anchor="start" />
			{/if}
		{/each}
		{#each [0, 0.5, 1] as f (f)}
			<line x1={X(f)} x2={X(f)} y1={Y(1.15)} y2={Y(-0.95)} stroke="rgba(235,229,213,0.14)" />
			<text x={X(f)} y="143" text-anchor="middle" class="ax">{f * 180}°</text>
		{/each}
		<SvgTeX x={L - 10} y={Y(0)} tex="0" size={14} color="var(--ink-dim)" w={30} anchor="end" />
		<SvgTeX x={L - 8} y={Y(1.15)} tex={'k(\\theta)'} size={15} w={44} anchor="end" />
		<path d={graph} fill="none" stroke="var(--gold)" stroke-width="2.4" stroke-linejoin="round" />
		<line x1={X(turn)} x2={X(turn)} y1={Y(0)} y2={Y(k)} stroke="var(--{sign(k)})" stroke-width="2" />
		<circle cx={X(turn)} cy={Y(k)} r="6" fill="var(--{sign(k)})" stroke="#0a0f1c" stroke-width="1.5" />
	</Svg>
	<div class="readout ui" aria-live="polite" dir="ltr">
		<TeX tex={`k(\\theta) = ${two(k)}`} />
		<span class="gap"><TeX tex={`k_1 = ${two(k1)},\\; k_2 = ${two(k2)}`} /></span>
		<strong style="color:var(--{sign(K)})"><TeX tex={`K = k_1k_2 = ${two(K)}`} /></strong>
	</div>
	<Controls>
		<Segmented
			bind:value={shape}
			label={t('Surface', 'سطح')}
			options={[
				{ value: 'egg', label: t('Egg', 'تخم‌مرغ') },
				{ value: 'ball', label: t('Ball', 'توپ') },
				{ value: 'cylinder', label: t('Cylinder', 'استوانه') },
				{ value: 'saddle', label: t('Saddle', 'زین') }
			]}
		/>
		<Timeline bind:value={turn} duration={6} loop from={t('turn the plane', 'صفحه را بچرخانید')} to="180°" label={t('Turning the slicing plane about the normal', 'چرخاندن صفحهٔ برش دورِ خط قائم')} />
	</Controls>
</div>

<style>
	.ax {
		font-family: var(--font-ui);
		font-size: 12px !important;
		fill: var(--ink-dim) !important;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.8rem;
		justify-content: center;
		padding: 0.35rem 1.2rem 0.8rem;
		font-size: 0.9rem;
		color: var(--ink);
	}
	.readout strong {
		font-weight: 400;
	}
	.gap {
		color: var(--violet);
	}
</style>
