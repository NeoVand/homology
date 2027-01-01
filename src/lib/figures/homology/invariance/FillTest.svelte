<script lang="ts">
	// "Fill it if you can." A loop drawn as the edge of a triangle (three coloured
	// sides, three corners) is put into a space, and we try to fill it: with a
	// disk (that is what shrinking the loop means) or with any surface at all
	// (that is what being a boundary means). Plane: both work. Cylinder: neither.
	// Waist of a two-holed surface: no disk, but the right half is a surface whose
	// only edge is the loop, so the loop is a boundary that cannot shrink.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { laidLine, on, onSurface } from '$lib/three/lay';
	import { glassMesh, glowPoint, iridescent } from '$lib/three/materials';
	import { cylinder, surfaceGeometry } from '$lib/three/surfaces';
	import { genusShape, gradient, project, surfaceNets } from '$lib/figures/topology/manifolds/implicit';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { CheckIcon, CrossIcon } from '$lib/icons';
	import type * as THREE_NS from 'three';
	import { onMount } from 'svelte';
	import { fitCamera, isNarrow } from './three-fit';
	import { t } from '$lib/i18n';

	type Space = 'plane' | 'cylinder' | 'genus2';
	type Test = 'disk' | 'surface';
	let space = $state<Space>('genus2');
	let test = $state<Test>('surface');
	let grown = $state(1);
	let narrow = $state(false);
	onMount(() => {
		narrow = isNarrow();
	});
	let api: { show(space: Space, test: Test, t: number): void } | null = null;

	const TAU = Math.PI * 2;
	const verdicts: Record<Space, Record<Test, { ok: boolean; text: () => string }>> = {
		plane: {
			disk: { ok: true, text: () => t('A disk fits. Pull the triangle’s edge in to a point: the loop shrinks.', 'حلقه با یک قرص پر می‌شود. لبهٔ مثلث را به طرفِ داخل بکشید تا یک نقطه شود: حلقه جمع می‌شود.') },
			surface: { ok: true, text: () => t('A surface fits: the same disk. The loop is a boundary, zero in H₁.', 'حلقه با یک سطح هم پر می‌شود: همان قرص. حلقه مرز است، یعنی در H₁ صفر است.') }
		},
		cylinder: {
			disk: { ok: false, text: () => t('No disk fits. Any disk with this edge must cross the empty inside of the tube, off the surface. The loop cannot shrink.', 'حلقه با هیچ قرصی پر نمی‌شود. هر قرصی با این لبه باید از فضای خالیِ داخلِ لوله رد شود، یعنی از سطح بیرون بزند. حلقه جمع نمی‌شود.') },
			surface: {
				ok: false,
				text: () =>
					t(
						'No surface fits either. A piece of the cylinder cut off by the loop always has a second edge, here the bottom rim. The loop is not a boundary: it generates H₁ ≅ ℤ.',
						'حلقه با هیچ سطحی هم پر نمی‌شود. تکه‌ای از استوانه که حلقه جدا می‌کند همیشه یک لبهٔ دیگر هم دارد، اینجا لبهٔ پایینِ استوانه. حلقه مرز نیست؛ مولدِ ⁦H₁ ≅ ℤ⁩ است.'
					)
			}
		},
		genus2: {
			disk: { ok: false, text: () => t('No disk fits. A disk with this edge must cut through the inside of the waist, off the surface. The loop cannot shrink.', 'حلقه با هیچ قرصی پر نمی‌شود. قرصی با این لبه باید از داخلِ کمر رد شود، یعنی از سطح بیرون بزند. حلقه جمع نمی‌شود.') },
			surface: {
				ok: true,
				text: () =>
					t(
						'A surface fits: one whole half, a surface with one handle whose only edge is the loop. The loop is a boundary, zero in H₁, although it can never shrink.',
						'حلقه با یک سطح پر می‌شود: یک نصفهٔ کامل از سطحِ دوسوراخه، که یک دسته دارد و تنها لبه‌اش همین حلقه است. حلقه مرز است و در H₁ صفر، ولی هیچ‌وقت جمع نمی‌شود.'
					)
			}
		}
	};
	const verdict = $derived(verdicts[space][test]);

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label } = ctx;
		const unfit = fitCamera(ctx, 1.6);
		const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

		/** the three sides and three corners of a triangle, drawn along a closed curve γ(θ) */
		function triangleEdge(gamma: (th: number, out: THREE_NS.Vector3) => void, bring: (p: THREE_NS.Vector3, normal: THREE_NS.Vector3) => void) {
			const g = new THREE.Group();
			const cols = ['amber', 'violet', 'blue'] as const;
			for (let k = 0; k < 3; k++) {
				const a = (k * TAU) / 3;
				g.add(laidLine(...onSurface((s, out) => gamma(a + (s * TAU) / 3, out), bring), { color: cols[k], width: 0.028, n: 100, least: 0.9, hidden: 1.4, lift: 0.004 }));
				const p = v3();
				gamma(a, p);
				g.add(glowPoint(p, { color: 'ivory', size: 0.075 }));
			}
			return g;
		}

		/** a patch over (s, θ) ∈ [0, 1] × [0, 2π], refillable in place */
		function patch(ns: number, nth: number, opts: Parameters<typeof iridescent>[0], through = false) {
			const pos = new Float32Array((ns + 1) * (nth + 1) * 3);
			const uv = new Float32Array((ns + 1) * (nth + 1) * 2);
			const idx: number[] = [];
			for (let i = 0; i < ns; i++)
				for (let j = 0; j < nth; j++) {
					const a = i * (nth + 1) + j;
					const b = a + nth + 1;
					idx.push(a, b, a + 1, b, b + 1, a + 1);
				}
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
			geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
			geo.setIndex(idx);
			const mesh = new THREE.Mesh(geo, iridescent({ side: THREE.DoubleSide, depthWrite: false, ...opts }));
			mesh.renderOrder = 4;
			mesh.material.depthTest = !through;
			const p = v3();
			const fill = (at: (s: number, th: number, out: THREE_NS.Vector3) => void, s1: number) => {
				let k = 0;
				let q = 0;
				for (let i = 0; i <= ns; i++) {
					const s = (s1 * i) / ns;
					for (let j = 0; j <= nth; j++) {
						at(s, (TAU * j) / nth, p);
						pos[k++] = p.x;
						pos[k++] = p.y;
						pos[k++] = p.z;
						uv[q++] = s;
						uv[q++] = j / nth;
					}
				}
				geo.attributes.position.needsUpdate = true;
				geo.attributes.uv.needsUpdate = true;
				geo.computeVertexNormals();
				geo.computeBoundingSphere();
				mesh.visible = s1 > 0.003;
			};
			return { mesh, fill };
		}
		const good = { opacity: 0.72, tint: 'teal', tintMix: 0.85, grid: [8, 36] as [number, number], gridStrength: 0.3, gridColor: 'teal', rim: 0.3 };
		// (the failed disks lie inside glass, which hides what is behind it: draw them over it)
		const bad = { opacity: 0.6, tint: 'rose', tintMix: 0.85, grid: [8, 36] as [number, number], gridStrength: 0.3, gridColor: 'rose', rim: 0.3 };

		// ── the plane: a square sheet, and a wobbly loop on it ──
		const plane = new THREE.Group();
		plane.add(
			glassMesh(surfaceGeometry((u, v, out) => out.set(4.4 * (u - 0.5), 0, 4.4 * (v - 0.5)), 40, 40), {
				opacity: 0.4,
				grid: [16, 16],
				gridStrength: 0.22,
				tint: 'blue',
				tintMix: 0.5,
				brightness: 0.7
			})
		);
		const planeR = (th: number) => 1.15 + 0.2 * Math.sin(3 * th + 0.4) + 0.08 * Math.cos(2 * th);
		const planeLoop = (th: number, out: THREE_NS.Vector3) => out.set(planeR(th) * Math.cos(th), 0, planeR(th) * Math.sin(th));
		plane.add(triangleEdge(planeLoop, (p, n) => void (n.set(0, 1, 0), (p.y = 0))));
		const planeFill = patch(24, 160, good);
		plane.add(planeFill.mesh);
		const planeAt = (s: number, th: number, out: THREE_NS.Vector3) => {
			planeLoop(th, out);
			out.x *= 1 - s;
			out.z *= 1 - s;
			out.y = 0.012;
		};

		// ── the cylinder S¹ × [0, 1], and a loop going once around it ──
		const CYL_H = 2.6;
		const cyl = new THREE.Group();
		cyl.add(glassMesh(surfaceGeometry(cylinder(1, CYL_H), 96, 24), { opacity: 0.4, grid: [24, 8], gridStrength: 0.22, tint: 'blue', tintMix: 0.5, brightness: 0.7 }));
		const cylH = (th: number) => 0.18 + 0.22 * Math.sin(2 * th + 0.7) + 0.08 * Math.sin(3 * th);
		const cylLoop = (th: number, out: THREE_NS.Vector3) => out.set(Math.cos(th), cylH(th), Math.sin(th));
		cyl.add(triangleEdge(cylLoop, (p, n) => void (n.set(p.x, 0, p.z).normalize(), p.set(n.x, p.y, n.z))));
		const cylDisk = patch(24, 160, bad, true);
		const cylBand = patch(24, 160, { ...bad, opacity: 0.55 });
		cyl.add(cylDisk.mesh, cylBand.mesh);
		const cylCentre = v3(0, 0.18, 0);
		const cylDiskAt = (s: number, th: number, out: THREE_NS.Vector3) => {
			cylLoop(th, out);
			out.lerp(cylCentre, s);
		};
		const BOTTOM = -CYL_H / 2;
		const cylBandAt = (s: number, th: number, out: THREE_NS.Vector3) => {
			const y = cylH(th) + (BOTTOM - cylH(th)) * s;
			out.set(1.008 * Math.cos(th), y, 1.008 * Math.sin(th));
		};
		const rim = laidLine(on(cylinder(1, CYL_H)), (s) => [s, 0], { color: 'rose', width: 0.04, n: 160, least: 0.9, hidden: 1.3, border: (_, v) => v });
		cyl.add(rim);
		const rimLabel = label(v3(0, BOTTOM - 0.32, 1.1), t('a second edge', 'یک لبهٔ دیگر'), { className: 'rose small' });
		const cylDiskLabel = label(v3(1.72, 0.1, 0), t('off the surface', 'بیرون از سطح'), { className: 'rose small' });

		// ── the closed two-holed surface, cut by its waist (the plane x = 0) ──
		const g2 = genusShape(2);
		const net = surfaceNets(g2.f, g2.min, g2.max, 0.05);
		const g2geo = new THREE.BufferGeometry();
		g2geo.setAttribute('position', new THREE.BufferAttribute(net.positions, 3));
		g2geo.setAttribute('normal', new THREE.BufferAttribute(net.normals, 3));
		g2geo.setIndex(new THREE.BufferAttribute(net.indices, 1));
		const gen = new THREE.Group();
		gen.add(
			glassMesh(g2geo, {
				opacity: 0.42,
				grid: [28, 14],
				gridStrength: 0.22,
				implicitGrid: { centres: g2.centres, R: g2.R },
				tint: 'blue',
				tintMix: 0.5,
				brightness: 0.7
			})
		);
		// the half to the right of the waist, lifted a hair off the surface and clipped to 0 ≤ x ≤ X
		const lifted = new Float32Array(net.positions.length);
		for (let i = 0; i < lifted.length; i++) lifted[i] = net.positions[i] + 0.006 * net.normals[i];
		const halfGeo = new THREE.BufferGeometry();
		halfGeo.setAttribute('position', new THREE.BufferAttribute(lifted, 3));
		halfGeo.setAttribute('normal', new THREE.BufferAttribute(net.normals, 3));
		halfGeo.setIndex(new THREE.BufferAttribute(net.indices, 1));
		// clipping planes live in world space: keep the local ones and carry them along with `gen`
		const localCut = [new THREE.Plane(v3(1, 0, 0), 0), new THREE.Plane(v3(-1, 0, 0), 0)];
		const cut = localCut.map((p) => p.clone());
		const half = glassMesh(halfGeo, {
			opacity: 0.7,
			grid: [28, 14],
			gridStrength: 0.3,
			implicitGrid: { centres: g2.centres, R: g2.R },
			tint: 'teal',
			tintMix: 0.85,
			gridColor: 'teal',
			clippingPlanes: cut
		});
		half.renderOrder = 3;
		gen.add(half);
		const XMAX = g2.max[0];
		// the waist curve: where the plane x = 0 meets the surface (star-shaped about the origin)
		const waistR: number[] = [];
		const NW = 240;
		for (let i = 0; i < NW; i++) {
			const ph = (TAU * i) / NW;
			const dy = Math.sin(ph);
			const dz = Math.cos(ph);
			let lo = 0;
			let hi = 2;
			for (let it = 0; it < 40; it++) {
				const m = (lo + hi) / 2;
				if (g2.f(0, m * dy, m * dz) < 0) lo = m;
				else hi = m;
			}
			waistR.push((lo + hi) / 2);
		}
		const waistAt = (ph: number) => {
			const x = (((ph / TAU) * NW) % NW + NW) % NW;
			const i = Math.floor(x);
			const f = x - i;
			return waistR[i] * (1 - f) + waistR[(i + 1) % NW] * f;
		};
		const genLoop = (th: number, out: THREE_NS.Vector3) => {
			const r = waistAt(th);
			out.set(0, r * Math.sin(th), r * Math.cos(th));
		};
		const q: [number, number, number] = [0, 0, 0];
		const q2: [number, number, number] = [0, 0, 0];
		gen.add(
			triangleEdge(genLoop, (p, n) => {
				project(g2.f, p.toArray(q) as typeof q, 4);
				gradient(g2.f, q[0], q[1], q[2], q2);
				p.fromArray(q);
				n.fromArray(q2).normalize();
			})
		);
		const genDisk = patch(24, 160, bad, true);
		gen.add(genDisk.mesh);
		const genDiskAt = (s: number, th: number, out: THREE_NS.Vector3) => {
			genLoop(th, out);
			out.multiplyScalar(1 - s);
		};
		gen.rotation.y = -0.62;
		gen.scale.setScalar(0.98);
		const genDiskLabel = label(v3(0, 0.98, 0), t('off the surface', 'بیرون از سطح'), { className: 'rose small' });
		const genHalfLabel = label(v3(1.35, 0.95, 0.2), t('one half', 'یک نصفه'), { className: 'teal small' });

		scene.add(plane, cyl, gen);

		function show(sp: Space, ts: Test, v: number) {
			plane.visible = sp === 'plane';
			cyl.visible = sp === 'cylinder';
			gen.visible = sp === 'genus2';
			planeFill.fill(planeAt, sp === 'plane' ? v : 0);
			cylDisk.fill(cylDiskAt, sp === 'cylinder' && ts === 'disk' ? v : 0);
			cylBand.fill(cylBandAt, sp === 'cylinder' && ts === 'surface' ? v : 0);
			rim.visible = sp === 'cylinder' && ts === 'surface' && v > 0.97;
			rimLabel.show(rim.visible);
			cylDiskLabel.show(sp === 'cylinder' && ts === 'disk' && v > 0.5);
			genDisk.fill(genDiskAt, sp === 'genus2' && ts === 'disk' ? v : 0);
			genDiskLabel.show(sp === 'genus2' && ts === 'disk' && v > 0.5);
			half.visible = sp === 'genus2' && ts === 'surface' && v > 0.003;
			localCut[1].constant = v * (XMAX + 0.05);
			gen.updateMatrixWorld(true);
			cut.forEach((p, i) => p.copy(localCut[i]).applyMatrix4(gen.matrixWorld));
			genHalfLabel.show(half.visible && v > 0.6);
			invalidate();
		}
		show(space, test, grown);
		api = { show };
		return {
			dispose: () => {
				unfit();
				api = null;
			}
		};
	}

	$effect(() => {
		// read the state first, so the effect re-runs once the scene is ready
		const sp = space;
		const ts = test;
		const v = grown;
		api?.show(sp, ts, v);
	});
</script>

<Scene3D
	{setup}
	height={narrow ? 330 : 420}
	controls={{ autoRotate: false }}
	camera={{ position: [0.4, 3.0, 5.4], target: [0, -0.1, 0] }}
	label={t(
		'A loop drawn as the edge of a triangle, on a plane, around a cylinder, or around the waist of a two-holed surface, and an attempt to fill it with a disk or with any surface',
		'حلقه‌ای که آن را لبهٔ یک مثلث کشیده‌ایم، روی صفحه، دورِ استوانه یا دورِ کمرِ سطحی با دو سوراخ، و تلاش برای پُر کردنش با یک قرص یا با یک سطحِ دلخواه'
	)}
/>
<Controls>
	<Segmented
		bind:value={space}
		label={t('The space', 'فضا')}
		options={[
			{ value: 'plane', label: t('Plane', 'صفحه') },
			{ value: 'cylinder', label: t('Cylinder', 'استوانه') },
			{ value: 'genus2', label: t('Two-holed surface', 'سطحِ دوسوراخه') }
		]}
	/>
	<Segmented
		bind:value={test}
		label={t('The test', 'آزمون')}
		options={[
			{ value: 'disk', label: t('Shrinking: a disk', 'جمع شدن: قرص') },
			{ value: 'surface', label: t('Bounding: any surface', 'مرز بودن: هر سطحی') }
		]}
	/>
	<Timeline bind:value={grown} from={t('loop', 'حلقه')} to={t('filled', 'پُرشده')} label={t('Growing the filling', 'پُر کردنِ حلقه')} duration={2.4} />
</Controls>
<p class="verdict ui" class:ok={verdict.ok} aria-live="polite">
	<span class="mark"><Icon icon={verdict.ok ? CheckIcon : CrossIcon} size={16} stroke={2} /></span>
	<span>{verdict.text()}</span>
</p>

<style>
	.verdict {
		display: flex;
		gap: 0.55rem;
		align-items: flex-start;
		margin: 0;
		padding: 0.2rem 1.2rem 1rem;
		font-size: 0.86rem;
		line-height: 1.5;
		color: var(--ink-dim);
	}
	.mark {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		margin-top: 0.05rem;
		color: var(--rose);
		background: rgba(242, 141, 182, 0.12);
	}
	.verdict.ok .mark {
		color: var(--teal);
		background: rgba(95, 214, 207, 0.12);
	}
</style>
