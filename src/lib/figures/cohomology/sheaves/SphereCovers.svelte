<script lang="ts">
	// Figure: the nerve theorem needs its hypothesis. The sphere covered by two
	// caps (whose overlap is a band, so the nerve is only a segment) or by the
	// four enlarged faces of a tetrahedron (a good cover, whose nerve is a hollow
	// tetrahedron). Pulling the pieces apart shows the nerve between them.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { t } from '$lib/i18n';
	import { faceMaterial, glowPoint, glowTube, iridescent, orientOutward, setGlassFade, type IridescentOptions } from '$lib/three/materials';
	import { surfaceGeometry, type SurfaceFn } from '$lib/three/surfaces';
	import type * as THREE_NS from 'three';
	import { centres, piecePoint, type CoverKind } from './sphereCovers';

	let kind = $state<CoverKind>('caps');
	let apart = $state(1);

	const R = 1.3;
	const COLOURS = ['violet', 'teal', 'blue', 'rose'] as const;
	const FAR: Record<CoverKind, number> = { caps: 1.2, faces: 1 };

	let api: { update(): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label } = ctx;
		const unfit = fitCamera(ctx, 1.35);

		// clear glass, seen through: the far side is drawn before the near one
		function shell(geo: THREE_NS.BufferGeometry, o: IridescentOptions) {
			orientOutward(geo);
			const g = new THREE.Group();
			const mats = [THREE.BackSide, THREE.FrontSide].map((side) => iridescent({ ...o, side, depthWrite: false }));
			mats.forEach((m, i) => {
				const mesh = new THREE.Mesh(geo, m);
				mesh.renderOrder = 2 + i;
				g.add(mesh);
			});
			g.userData.materials = mats;
			return g;
		}

		function build(k: CoverKind) {
			const root = new THREE.Group();
			const dirs = centres(k).map((c) => new THREE.Vector3(...c));
			const pieces = dirs.map((_, i) => {
				const at = piecePoint(k, i);
				const r = R + 0.012 * i;
				const fn: SurfaceFn = (u, v, p) => p.set(...at(2 * Math.PI * u, v)).multiplyScalar(r);
				const m = shell(surfaceGeometry(fn, 120, 28), {
					opacity: 0.3,
					grid: [24, 6],
					gridStrength: 0.1,
					tint: COLOURS[i],
					tintMix: 0.62,
					brightness: 0.62,
					inner: { brightness: 0.7, tint: COLOURS[i], tintMix: 0.5 }
				});
				// the rim, so that the pieces read as pieces
				const rim: THREE_NS.Vector3[] = [];
				for (let s = 0; s < 120; s++) rim.push(new THREE.Vector3(...at((2 * Math.PI * s) / 120, 1)).multiplyScalar(r));
				m.add(glowTube(new THREE.CatmullRomCurve3(rim, true), { color: COLOURS[i], radius: 0.011, closed: true, segments: 180, halo: false, xray: 0.35 }));
				root.add(m);
				return m;
			});
			// the nerve
			const nerve = new THREE.Group();
			const q = dirs.map((d) => d.clone().multiplyScalar(k === 'caps' ? 1.15 : 0.92));
			const n = q.length;
			for (let i = 0; i < n; i++) {
				nerve.add(glowPoint(q[i], { color: 'gold', size: 0.07 }));
				for (let j = i + 1; j < n; j++) nerve.add(glowTube(new THREE.LineCurve3(q[i], q[j]), { color: 'gold', radius: 0.02, segments: 1, xray: 0.55 }));
			}
			if (n === 4)
				for (let i = 0; i < 4; i++) {
					const f = [0, 1, 2, 3].filter((j) => j !== i).map((j) => q[j]);
					const m = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints(f), faceMaterial('gold', 0.16));
					m.renderOrder = 4;
					nerve.add(m);
				}
			root.add(nerve);
			const names = dirs.map((_, i) => label([0, 0, 0], `U<sub>${i}</sub>`, { className: COLOURS[i] }));
			root.scale.setScalar(k === 'caps' ? 0.93 : 1.12);
			scene.add(root);
			return { root, dirs, pieces, nerve, names };
		}
		const sets: Record<CoverKind, ReturnType<typeof build>> = { caps: build('caps'), faces: build('faces') };

		// the overlap of the two caps, left behind in the middle: a band with a loop in it
		const band = shell(
			surfaceGeometry((u, v, p) => {
				const lat = (v - 0.5) * 2 * 0.41;
				p.set(R * Math.cos(lat) * Math.cos(2 * Math.PI * u), R * Math.sin(lat), R * Math.cos(lat) * Math.sin(2 * Math.PI * u));
			}, 120, 8),
			{ opacity: 0.24, grid: [24, 4], gridStrength: 0.08, tint: 'rose', tintMix: 0.6, brightness: 0.62 }
		);
		const loopPts: THREE_NS.Vector3[] = [];
		for (let s = 0; s < 96; s++) loopPts.push(new THREE.Vector3(1.03 * R * Math.cos((s * Math.PI) / 48), 0, 1.03 * R * Math.sin((s * Math.PI) / 48)));
		const loop = glowTube(new THREE.CatmullRomCurve3(loopPts, true), { color: 'rose', radius: 0.022, closed: true });
		sets.caps.root.add(band, loop);
		const bandLbl = label([1.95, 0, 0], 'U<sub>0</sub> ∩ U<sub>1</sub>', { className: 'rose small sc-ltr' });

		api = {
			update() {
				for (const k of ['caps', 'faces'] as const) {
					const S = sets[k];
					const on = k === kind;
					S.root.visible = on;
					S.dirs.forEach((d, i) => {
						S.pieces[i].position.copy(d).multiplyScalar(apart * FAR[k]);
						S.names[i].position.copy(d).multiplyScalar((apart * FAR[k] + R + (d.y < -0.9 ? 0.44 : 0.26)) * S.root.scale.x);
						S.names[i].show(on);
					});
					S.nerve.visible = apart > 0.12;
					S.nerve.scale.setScalar(0.35 + 0.65 * Math.min(1, apart * 1.6));
				}
				setGlassFade(band, Math.max(0, Math.min(1, (apart - 0.25) / 0.6)));
				bandLbl.show(kind === 'caps' && apart > 0.5);
				invalidate();
			}
		};
		api.update();
		return {
			dispose() {
				api = null;
				unfit();
			}
		};
	}
	$effect(() => {
		void kind;
		void apart;
		api?.update();
	});
</script>

<Scene3D
	{setup}
	height={460}
	camera={{ position: [2.6, 2.0, 7.4], target: [0, 0, 0], fov: 42 }}
	controls={{ autoRotate: false }}
	label={t(
		'A sphere covered by overlapping pieces that can be pulled apart, with the nerve of the cover between them: two caps give a segment, four enlarged faces of a tetrahedron give a hollow tetrahedron.',
		'کره‌ای پوشیده از تکه‌هایی روی‌هم‌افتاده که می‌شود از هم دورشان کرد. عصبِ پوشش بینِ آن‌هاست: از دو کلاهک یک پاره‌خط به دست می‌آید و از چهار وجهِ بزرگ‌شدهٔ یک چهاروجهی، یک چهاروجهیِ توخالی.'
	)}
/>

<div class="readout ui" aria-live="polite">
	{#if kind === 'caps'}
		<p class="bad">
			{t(
				'Nerve: 2 vertices, 1 edge. A segment has no holes, but the sphere has a cavity: the nerve is wrong.',
				'عصب: ۲ رأس و ۱ یال. پاره‌خط هیچ حفره‌ای ندارد ولی کره یک محفظه دارد: عصب اشتباه می‌گوید.'
			)}
		</p>
		<p>
			{t(
				'The only overlap is a band around the equator, and the rose loop in it cannot be shrunk to a point: the cover is not good.',
				'تنها هم‌پوشانی نواری دورِ استواست و حلقهٔ صورتیِ داخلش جمع نمی‌شود تا یک نقطه شود: پوشش خوب نیست.'
			)}
		</p>
	{:else}
		<p class="ok">
			{t(
				'Nerve: 4 vertices, 6 edges, 4 triangles, and no solid tetrahedron. It is hollow, like the sphere.',
				'عصب: ۴ رأس، ۶ یال و ۴ مثلث، ولی داخلِ چهاروجهی پُر نیست. توخالی است، مثلِ خودِ کره.'
			)}
		</p>
		<p>
			{t(
				'Two pieces share a thin strip along an edge, three share a small patch at a corner, and no point lies in all four.',
				'هر دو تکه در نوارِ باریکی کنارِ یک یال مشترک‌اند و هر سه تکه در لکهٔ کوچکی کنارِ یک گوشه. هیچ نقطه‌ای در هر چهار تکه نیست.'
			)}
		</p>
	{/if}
</div>

<Controls>
	<Segmented
		bind:value={kind}
		options={[
			{ value: 'caps', label: t('Two caps', 'دو کلاهک') },
			{ value: 'faces', label: t('Four faces', 'چهار وجه') }
		]}
		label={t('Cover', 'پوشش')}
	/>
	<Timeline bind:value={apart} duration={1.6} from={t('together', 'کنار هم')} to={t('apart', 'جدا از هم')} label={t('Pulling the pieces apart', 'دور کردنِ تکه‌ها از هم')} />
</Controls>

<style>
	.readout {
		padding: 0.5rem 1.2rem 0.7rem;
		font-size: 0.86rem;
		line-height: 1.55;
	}
	p {
		margin: 0.15rem 0;
		color: var(--ink-dim);
	}
	p.ok {
		color: var(--green);
	}
	p.bad {
		color: var(--rose);
	}
	:global(.lbl3d.sc-ltr) {
		direction: ltr;
		unicode-bidi: isolate;
	}
</style>
