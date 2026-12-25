<script lang="ts">
	// Figure: why the angles of a triangle on a sphere add up to more than 180°. The two great circles
	// through a corner cut out a pair of opposite slices, a share α/π of the sphere. Three corners give
	// three pairs; the numbers count how many slices lie over each of the eight triangles.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glassMesh, glowPoint, glowTube, washColor } from '$lib/three/materials';
	import { sphere as sphereFn, surfaceGeometry } from '$lib/three/surfaces';
	import { num, t } from '$lib/i18n';
	import type * as THREE_NS from 'three';
	import { facesOfThreeCircles, layers, slerp, slicePoints, sphericalAngle, triangleFromAngles, type V3 } from './geometry';

	const R = 1.5;
	const NU = 24;
	const NV = 48;
	// chosen so that every share of the sphere is a round number of per cent
	const sets = { skew: [108, 72, 54], right: [90, 90, 90], wide: [144, 126, 108] } as const;
	type Preset = keyof typeof sets;
	const tones = ['gold', 'teal', 'rose'] as const;
	const fills = [0xffb938, 0x25d3c4, 0xff5f9e];
	const greek = ['α', 'β', 'γ'];

	let preset = $state<Preset>('skew');
	let step = $state(0);
	const degs = $derived(sets[preset]);
	const pts = $derived.by((): V3[] => {
		const [a, b, c] = degs.map((d) => (d * Math.PI) / 180);
		return spin(triangleFromAngles(a, b, c));
	});
	/** Turn the sphere so that the middle of the triangle sits a little left of and above the middle of the picture. */
	function spin(p: V3[]): V3[] {
		const m = [0, 1, 2].map((k) => p[0][k] + p[1][k] + p[2][k]);
		const lm = Math.hypot(m[0], m[1], m[2]);
		const u = m.map((x) => x / lm);
		const look = [0.2, 0.6, 0.77];
		const ll = Math.hypot(...look);
		const v = look.map((x) => x / ll);
		// the rotation that takes u to v (Rodrigues)
		const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
		const c = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
		return p.map((q) => {
			const wq = [w[1] * q[2] - w[2] * q[1], w[2] * q[0] - w[0] * q[2], w[0] * q[1] - w[1] * q[0]];
			const wd = w[0] * q[0] + w[1] * q[1] + w[2] * q[2];
			return [0, 1, 2].map((k) => q[k] * c + wq[k] + (w[k] * wd) / (1 + c)) as V3;
		});
	}

	const pairs = $derived(Math.min(step, 3));
	const open = new Tween(0, { duration: 900, easing: cubicInOut });
	$effect(() => {
		void open.set(pairs, prefersReducedMotion.current ? { duration: 0 } : undefined);
	});

	const share = $derived(degs.map((d) => (d / 180) * 100));
	const one = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1)) + '\\%';
	const total = $derived(share.slice(0, pairs).reduce((s, x) => s + x, 0));
	const tri = $derived((share[0] + share[1] + share[2] - 100) / 4);
	const sumTex = $derived(
		pairs === 0
			? ''
			: pairs === 1
				? one(share[0])
				: `${share
						.slice(0, pairs)
						.map(one)
						.join(' + ')} = ${one(total)}`
	);

	let api: { update(): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label } = ctx;
		const unfit = fitCamera(ctx, 1.55);
		scene.add(glassMesh(surfaceGeometry(sphereFn(R), 128, 64), { opacity: 0.42, grid: [24, 12], gridStrength: 0.12, tint: 'blue', tintMix: 0.35 }));
		const dyn = new THREE.Group();
		scene.add(dyn);
		const index: number[] = [];
		for (let i = 0; i < NU; i++)
			for (let j = 0; j < NV; j++) {
				const a = i * (NV + 1) + j;
				index.push(a, a + 1, a + NV + 1, a + 1, a + NV + 2, a + NV + 1);
			}
		// one mesh per slice; each pair a hair further out, so that the layers really lie on top of one another
		const slices = [0, 1, 2].flatMap((k) =>
			[1, -1].map((side) => {
				const g = new THREE.BufferGeometry();
				g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * (NU + 1) * (NV + 1)), 3));
				g.setIndex(index);
				const mesh = new THREE.Mesh(
					g,
					new THREE.MeshBasicMaterial({ color: washColor(fills[k]), transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false })
				);
				mesh.renderOrder = 3 + k;
				mesh.frustumCulled = false;
				scene.add(mesh);
				return { k, side, g, mesh };
			})
		);
		const angleLabels = greek.map(() => label([0, 0, 0], '', { className: 'angle' }));
		const counts = facesOfThreeCircles.map(() => label([0, 0, 0], '', { className: 'layers' }));
		let drawn: V3[] | null = null;

		function rebuild() {
			if (drawn !== pts) {
				drawn = pts;
				for (const c of [...dyn.children]) {
					dyn.remove(c);
					c.traverse((o) => {
						const m = o as THREE_NS.Mesh;
						m.geometry?.dispose();
						(m.material as THREE_NS.Material | undefined)?.dispose();
					});
				}
				const P = pts.map((p) => new THREE.Vector3(...p));
				for (let k = 0; k < 3; k++) {
					// the great circle through the other two corners
					const [p, q] = [P[(k + 1) % 3], P[(k + 2) % 3]];
					const e = q.clone().addScaledVector(p, -p.dot(q)).normalize();
					const ring = Array.from({ length: 96 }, (_, i) => {
						const s = (2 * Math.PI * i) / 96;
						return p
							.clone()
							.multiplyScalar(Math.cos(s))
							.addScaledVector(e, Math.sin(s))
							.multiplyScalar(R * 1.004);
					});
					dyn.add(glowTube(new THREE.CatmullRomCurve3(ring, true), { color: 'ivory', radius: 0.011, segments: 160, closed: true, halo: false }));
				}
				// the triangle in gold, and its twin on the far side
				for (let k = 0; k < 3; k++)
					for (const side of [1, -1]) {
						const arc = Array.from({ length: 33 }, (_, i) => new THREE.Vector3(...slerp(pts[k], pts[(k + 1) % 3], i / 32)).multiplyScalar(side * R * 1.02));
						const tube = glowTube(new THREE.CatmullRomCurve3(arc), { color: 'gold', radius: 0.018, segments: 48 });
						tube.userData.twin = side < 0;
						dyn.add(tube);
					}
				P.forEach((p, k) => {
					const bead = glowPoint([p.x * R, p.y * R, p.z * R], { color: tones[k], size: 0.055, halo: 7 });
					dyn.add(bead);
					const dir = (q: THREE_NS.Vector3) => q.clone().addScaledVector(p, -p.dot(q)).normalize();
					const [u, v] = [dir(P[(k + 1) % 3]), dir(P[(k + 2) % 3])];
					const theta = sphericalAngle(pts[k], pts[(k + 1) % 3], pts[(k + 2) % 3]);
					const axis = new THREE.Vector3().crossVectors(u, v).normalize();
					const arc = Array.from({ length: 25 }, (_, i) =>
						p
							.clone()
							.multiplyScalar(R * 1.012)
							.addScaledVector(u.clone().applyAxisAngle(axis, (theta * i) / 24), 0.2)
					);
					dyn.add(glowTube(new THREE.CatmullRomCurve3(arc), { color: tones[k], radius: 0.014, segments: 32, halo: false, intensity: 1.2 }));
					const mid = u.clone().add(v).normalize();
					angleLabels[k].position.copy(
						p
							.clone()
							.multiplyScalar(R * 1.1)
							.addScaledVector(mid, -0.4)
					);
					angleLabels[k].normal = p.clone();
					angleLabels[k].set(`${greek[k]} = ${num(degs[k])}°`);
				});
				facesOfThreeCircles.forEach((f, i) => {
					const m = new THREE.Vector3();
					f.forEach((s, k) => m.addScaledVector(P[k], s));
					m.normalize();
					counts[i].position.copy(m.clone().multiplyScalar(R * 1.03));
					counts[i].normal = m;
				});
			}
			for (const c of dyn.children) if (c.userData.twin) c.visible = step === 4;
			slices.forEach(({ k, side, g, mesh }) => {
				const o = Math.max(0, Math.min(1, open.current - k));
				mesh.visible = o > 0.001;
				if (!mesh.visible) return;
				const list = slicePoints(pts[k], pts[(k + 1) % 3], pts[(k + 2) % 3], o, NU, NV);
				const pos = g.getAttribute('position') as THREE_NS.BufferAttribute;
				const r = R * (1.006 + 0.004 * k) * side;
				list.forEach((p, i) => pos.setXYZ(i, p[0] * r, p[1] * r, p[2] * r));
				pos.needsUpdate = true;
			});
			facesOfThreeCircles.forEach((f, i) => {
				const n = layers(f, pairs);
				counts[i].set(n ? num(n) : '');
			});
			invalidate();
		}
		api = { update: rebuild };
		rebuild();
		return {
			dispose() {
				unfit();
				api = null;
				slices.forEach(({ g, mesh }) => {
					g.dispose();
					(mesh.material as THREE_NS.Material).dispose();
				});
			}
		};
	}

	$effect(() => {
		void pts;
		void step;
		void open.current;
		api?.update();
	});

	const labels = [
		t('Three great circles, and the triangle between them', 'سه دایرهٔ عظیمه، و مثلثی که بینشان مانده'),
		t('The pair of slices at α', 'جفت قاچِ گوشهٔ α'),
		t('And the pair at β', 'جفت قاچِ گوشهٔ β هم اضافه شد'),
		t('And the pair at γ', 'جفت قاچِ گوشهٔ γ هم اضافه شد'),
		t('Count: once everywhere, three times on the triangle and its twin', 'بشمارید: همه‌جا یک لایه، روی مثلث و همزادش سه لایه')
	];
</script>

<Scene3D
	{setup}
	height={430}
	camera={{ position: [3.3, 2.3, 3.5], target: [0, 0, 0], fov: 40 }}
	controls={{ autoRotate: false }}
	label={t(
		'A sphere with three great circles. At each corner of a triangle the two circles that cross there cut out two opposite slices. Numbers count how many slices lie over each of the eight regions: one everywhere, except three over the triangle and over the triangle opposite to it.',
		'کره‌ای با سه دایرهٔ عظیمه. در هر گوشهٔ مثلث، دو دایره‌ای که آنجا همدیگر را قطع می‌کنند دو قاچِ روبه‌روی هم از کره جدا می‌کنند. عددها نشان می‌دهند روی هر کدام از هشت ناحیه چند قاچ افتاده: همه‌جا یکی، جز روی مثلث و مثلثِ روبه‌رویش که سه تاست.'
	)}
/>

<div class="readout ui" aria-live="polite">
	{#if pairs === 0}
		<span class="k">{t('The circles cut the sphere into eight triangles.', 'این دایره‌ها کره را به هشت مثلث تقسیم می‌کنند.')}</span>
	{:else}
		<span class="k">{t('share of the sphere', 'سهم از کلِ کره')}</span>
		<span class="v"><TeX tex={sumTex} /></span>
		{#if step === 4}
			<span class="k">{t('and that is', 'و این یعنی')}</span>
			<span class="v"><TeX tex={`100\\% + 4\\times ${one(tri)}`} /></span>
			<span class="note">
				{t('The whole sphere once, and twice more over the triangle and over its twin.', 'کلِ کره یک بار، و مثلث و همزادش هر کدام دو بارِ دیگر.')}
			</span>
		{/if}
	{/if}
</div>

<Controls>
	<Segmented
		bind:value={preset}
		options={(Object.keys(sets) as Preset[]).map((k) => ({ value: k, label: sets[k].map((d) => `${num(d)}°`).join(' · ') }))}
		label={t('The three angles', 'سه زاویه')}
	/>
	<StepControls bind:step count={5} {labels} interval={3000} />
</Controls>

<style>
	:global(.labels .lbl3d.angle) {
		color: #9ff0ea;
		font-weight: 600;
		text-shadow:
			0 0 4px #050a16,
			0 0 8px #050a16;
	}
	:global(.labels .lbl3d.layers) {
		color: #fff6e0;
		font-weight: 700;
		font-size: 1.15rem;
		text-shadow:
			0 0 4px #050a16,
			0 0 9px #050a16;
	}
	.readout {
		display: grid;
		grid-template-columns: max-content 1fr;
		align-items: baseline;
		gap: 0.25rem 1rem;
		min-height: 5.4rem;
		align-content: start;
		padding: 0.5rem 1.2rem 0.6rem;
		font-size: 0.86rem;
	}
	.k {
		color: var(--ink-dim);
	}
	.v {
		color: var(--ink-bright);
	}
	.note {
		grid-column: 1 / -1;
		color: var(--ink-dim);
	}
	.readout > .k:only-child {
		grid-column: 1 / -1;
	}
</style>
