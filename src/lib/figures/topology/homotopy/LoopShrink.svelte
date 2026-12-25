<script lang="ts">
	// Pull loops tight, each tied to a basepoint x0. On the sphere the loop slips
	// round the belly and shrinks into x0. On the torus the loop a round the tube
	// and the loop b round the hole tighten to clean circles and are stuck.
	import { t } from '$lib/i18n';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { glowPoint } from '$lib/three/materials';
	import { sphere, torus, surfaceGeometry, surfaceNormal, type SurfaceFn } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { DynTube } from '$lib/three/dynTube';
	import { glass } from './glass';

	let s = $state(0);
	let api: { set(s: number): void } | null = null;
	let ww = $state(800);

	function setup(ctx: SceneContext) {
		const { scene, THREE, container, controls } = ctx;
		const narrow = container.clientWidth < 620;
		// a tighter depth range than Scene3D's default keeps curves that sit just
		// above a surface in front of it, even with a 16-bit depth buffer
		ctx.camera.near = 0.5;
		ctx.camera.far = 60;
		ctx.camera.updateProjectionMatrix();
		const SR = 1.45;
		const fT = torus(1.28, 0.54);
		// narrow plates stack the sphere above the torus (in a taller canvas), with room
		// for the sphere's label between them and the torus's label clear of the corner buttons
		const sphereAt = narrow ? new THREE.Vector3(0, 2.05, 0) : new THREE.Vector3(-2.15, 0.12, 0);
		const torusAt = narrow ? new THREE.Vector3(0, -1.85, 0) : new THREE.Vector3(1.95, 0.12, 0);
		if (narrow) {
			ctx.camera.position.set(0, 1.0, 11);
			ctx.camera.lookAt(0, 0, 0);
			controls?.update();
		}

		const gS = new THREE.Group();
		gS.position.copy(sphereAt);
		const gT = new THREE.Group();
		gT.position.copy(torusAt);
		gT.rotation.x = 0.78;
		gS.rotation.x = 0.35;
		scene.add(gS, gT);
		gS.add(glass(surfaceGeometry(sphere(SR), 96, 48), { opacity: 0.8, grid: [24, 12], gridStrength: 0.3 }));
		gT.add(glass(surfaceGeometry(fT, 128, 48), { opacity: 0.8, grid: [36, 14], gridStrength: 0.3 }));

		const N = 260;
		const loopS = new DynTube(N, { color: 'gold', closed: true, radius: 0.034 });
		const loopA = new DynTube(N, { color: 'gold', closed: true, radius: 0.033 });
		const loopB = new DynTube(N, { color: 'teal', closed: true, radius: 0.033 });
		gS.add(loopS.group);
		gT.add(loopA.group, loopB.group);

		// ── the sphere: x0 high on the near side. At every moment the loop is (nearly) the
		// circle through x0 of angular radius ρ, whose centre lies ρ away along a fixed meridian.
		const x0 = new THREE.Vector3(0.12, 0.62, 0.78).normalize();
		const down = new THREE.Vector3(0.18, -1, 0.15).addScaledVector(x0, -new THREE.Vector3(0.18, -1, 0.15).dot(x0)).normalize();
		const side = new THREE.Vector3().crossVectors(x0, down);
		gS.add(glowPoint(x0.clone().multiplyScalar(SR + 0.03).toArray(), { color: 'ivory', size: 0.075 }));
		// ── the torus: x0 on the inner equator, on the far side, where the eye can see it
		const u0 = 0.75;
		const p0 = new THREE.Vector3();
		fT(u0, 0.5, p0);
		const n0 = new THREE.Vector3();
		surfaceNormal(fT, u0, 0.5, n0);
		p0.addScaledVector(n0, -0.03);
		gT.add(glowPoint(p0.toArray(), { color: 'ivory', size: 0.075 }));

		const world = (g: InstanceType<typeof THREE.Group>, v: InstanceType<typeof THREE.Vector3>) => {
			g.updateMatrixWorld();
			return v.clone().applyMatrix4(g.matrixWorld);
		};
		ctx.label(world(gS, x0.clone().multiplyScalar(SR * 1.02)).add(new THREE.Vector3(0.02, 0.27, 0)), tex('x_0'), { className: 'small' });
		ctx.label(world(gT, p0).add(new THREE.Vector3(-0.2, -0.17, 0)), tex('x_0'), { className: 'small' });
		const nameA = ctx.label(world(gT, new THREE.Vector3(0.05, 0.2, -2.08)), tex('a'), { className: 'gold' });
		const nameB = ctx.label(world(gT, new THREE.Vector3(0, 0, 0)), tex('b'), { className: 'teal' });
		const low = narrow ? 0.42 : 0.62;
		const lblS = ctx.label(sphereAt.clone().add(new THREE.Vector3(0, -SR - low, 0)), '', { className: 'small' });
		const lblT = ctx.label(torusAt.clone().add(new THREE.Vector3(narrow ? -0.9 : 0, -SR - (narrow ? 0.55 : low), 0)), '', { className: 'small' });

		const p = new THREE.Vector3();
		const c = new THREE.Vector3();
		const e = new THREE.Vector3();
		const n = new THREE.Vector3();
		const TAU = Math.PI * 2;

		function onTorus(tube: DynTube, path: (x: number) => [number, number]) {
			const f: SurfaceFn = fT;
			for (let i = 0; i < N; i++) {
				const [u, v] = path(i / N);
				const uu = ((u % 1) + 1) % 1;
				const vv = ((v % 1) + 1) % 1;
				f(uu, vv, p);
				surfaceNormal(f, uu, vv, n);
				p.addScaledVector(n, -0.03);
				p.toArray(tube.points, i * 3);
				n.toArray(tube.refs, i * 3);
			}
			tube.update(true);
		}

		api = {
			set(k) {
				const w = 1 - k;
				// sphere: ρ from a little over a quarter turn (the loop reaches round the back) down to 0
				const rho = 1.72 * w;
				const gone = rho < 0.03;
				loopS.visible = !gone;
				if (!gone) {
					for (let i = 0; i < N; i++) {
						const ph = (TAU * i) / N;
						// a wiggle that leaves the loop tied to x0 (at φ = 0)
						const wig = 0.1 * Math.min(1, 1.6 * w) * Math.min(1, rho) * Math.sin(4 * ph) * Math.sin(ph / 2) ** 2;
						const r = rho + wig;
						// centre c = the point ρ away from x0 towards `down`; e, side = a frame there
						c.copy(x0).multiplyScalar(Math.cos(rho)).addScaledVector(down, Math.sin(rho));
						e.copy(x0).multiplyScalar(Math.sin(rho)).addScaledVector(down, -Math.cos(rho));
						n.copy(c)
							.multiplyScalar(Math.cos(r))
							.addScaledVector(e, Math.sin(r) * Math.cos(ph))
							.addScaledVector(side, Math.sin(r) * Math.sin(ph))
							.normalize();
						p.copy(n).multiplyScalar(SR + 0.03);
						p.toArray(loopS.points, i * 3);
						n.toArray(loopS.refs, i * 3);
					}
					loopS.update(true);
				}
				// torus: wiggles that vanish at x0, and b hangs out over the tube until it is pulled in
				const tie = (x: number) => Math.sin(Math.PI * x) ** 2;
				onTorus(loopA, (x) => [u0 + w * tie(x) * (0.05 + 0.075 * Math.sin(3 * TAU * x)), 0.5 + x]);
				onTorus(loopB, (x) => [u0 + x, 0.5 - w * tie(x) * (0.24 + 0.07 * Math.sin(5 * TAU * x))]);
				nameA.show(k > 0.5);
				nameB.show(k > 0.5);
				lblS.set(gone ? `<span class="ok">${t('shrunk to a point', 'جمع شد و یک نقطه شد')}</span>` : t('a loop on the sphere', 'حلقه‌ای روی کره'));
				lblT.set(k > 0.97 ? `<span class="stuck">${t('taut, but stuck', 'کشیده شدند و گیر کردند')}</span>` : t('two loops on the torus', 'دو حلقه روی چنبره'));
				ctx.invalidate();
			}
		};
		api.set(s);
		return { dispose: () => (api = null) };
	}

	$effect(() => {
		const v = s;
		api?.set(v);
	});
</script>

<div class="wrap" bind:clientWidth={ww}>
	<Scene3D
		{setup}
		height={ww < 620 ? 560 : 430}
		camera={{ position: [0, 1.9, 8.0], fov: 40 }}
		controls={{ autoRotate: false }}
		label={t(
			'A sphere with a wavy gold loop that slides round and shrinks into its basepoint, and a torus with a gold loop around the tube and a teal loop around the hole, which tighten but cannot shrink.',
			'کره‌ای با یک حلقهٔ طلاییِ موج‌دار که سُر می‌خورد و در نقطهٔ پایه‌اش جمع می‌شود، و چنبره‌ای با یک حلقهٔ طلایی دور لوله و یک حلقهٔ فیروزه‌ای دور سوراخ، که کشیده می‌شوند ولی جمع نمی‌شوند.'
		)}
	/>
	<Controls>
		<Timeline bind:value={s} duration={3.4} from={t('loose', 'شُل')} to={t('tight', 'کشیده')} label={t('Pulling the loops tight', 'کشیدنِ حلقه‌ها')} />
	</Controls>
</div>

<style>
	.wrap :global(.lbl3d .ok) {
		color: var(--green);
	}
	.wrap :global(.lbl3d .stuck) {
		color: var(--rose);
	}
	.wrap :global(.lbl3d.small) {
		color: var(--ink-dim);
		font-size: 0.9rem;
	}
</style>
