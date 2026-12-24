<script lang="ts">
	// The connected sum T² # T², step by step: two tori; cut a small disk out of
	// each (they swing towards the viewer, so that the holes are seen); join the two
	// boundary circles with a tube; smooth the result into the surface of genus two,
	// on which one gold circle still shows where the two pieces meet.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { glowTube } from '$lib/three/materials';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { t } from '$lib/i18n';
	import { connectedSumShapes, genusShape, gradient, project, surfaceNets, torusField, type Field } from './implicit';
	import { implicitGlass } from './implicitMaterial';
	import { linkOfPatch, type V3 } from './link';

	let step = $state(0);
	let api: { set(step: number): void } | null = null;
	const labels = $derived([
		t('Two tori', 'دو چنبره'),
		t('Cut a small disk out of each', 'از هر کدام قرص کوچکی ببُرید'),
		t('Join the two circles with a tube', 'دو دایره را با لوله‌ای به هم وصل کنید'),
		t('Smooth it out: genus two', 'هموارش کنید: رویه‌ای با گونهٔ ۲')
	]);
	const SWING = 0.82; // how far each torus turns to show its hole

	function setup(ctx: SceneContext) {
		const { scene, THREE } = ctx;
		ctx.camera.near = 0.5;
		ctx.camera.far = 80;
		ctx.camera.updateProjectionMatrix();
		const cs = connectedSumShapes();
		const g2 = genusShape(2);
		const cutR = 0.36;
		const { c, R, r } = cs;

		const meshOf = (f: Field, min: V3, max: V3, h: number) => {
			const m = surfaceNets(f, min, max, h);
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.BufferAttribute(m.positions, 3));
			geo.setAttribute('normal', new THREE.BufferAttribute(m.normals, 3));
			geo.setIndex(new THREE.BufferAttribute(m.indices, 1));
			return geo;
		};
		const loop = (pts: V3[], closed = true) =>
			glowTube(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), { color: 'gold', closed, radius: 0.024, segments: 160 });
		/** pull points onto the surface f = 0 and lift them a hair above it */
		const onto = (f: Field, pts: V3[]) =>
			pts.map((q): V3 => {
				const p: V3 = [...q];
				project(f, p, 8);
				const n = gradient(f, p[0], p[1], p[2], [0, 0, 0]);
				const l = Math.hypot(...n) || 1;
				return [p[0] + (0.012 * n[0]) / l, p[1] + (0.012 * n[1]) / l, p[2] + (0.012 * n[2]) / l];
			});

		const root = new THREE.Group();
		scene.add(root);

		// ── two tori, each turning about its own axis ──
		const ext = R + r + 0.2;
		const torusGeo = meshOf(torusField(0, 0, R, r), [-ext, -r - 0.2, -ext], [ext, r + 0.2, ext], 0.045);
		const patch = {
			periodicU: true,
			fn: (u: number, v: number): V3 => {
				const th = 2 * Math.PI * (u + 0.25);
				const ph = 2 * Math.PI * (v + 0.5);
				const w = R + r * Math.cos(ph);
				return [w * Math.cos(th), r * Math.sin(ph), w * Math.sin(th)];
			}
		};
		const tori = [-1, 1].map((sgn) => {
			const glass = implicitGlass(torusGeo, { centres: [0], R, grid: [28, 14], opacity: 0.82 });
			const hole: V3 = [-sgn * (R + r), 0, 0]; // the point that faces the other torus
			const rims = new THREE.Group();
			for (const l of linkOfPatch(patch, hole, cutR, 160, 160)) rims.add(loop(l.points, l.closed));
			const g = new THREE.Group();
			g.add(glass.group, rims);
			g.position.x = sgn * c;
			root.add(g);
			return {
				g,
				sgn,
				rims,
				setFade: glass.setFade,
				cut: (on: boolean) => glass.setCuts(on ? [...hole, cutR] : [0, 0, 0, 0], [0, 0, 0, 0])
			};
		});

		// ── the two tori joined by a tube, and the surface of genus two ──
		const joined = implicitGlass(meshOf(cs.joined.f, cs.joined.min, cs.joined.max, 0.045), { centres: [-c, c], R, grid: [28, 14], opacity: 0.82 });
		const pretzel = implicitGlass(meshOf(g2.f, g2.min, g2.max, 0.045), { centres: g2.centres, R: g2.R, grid: [28, 14], opacity: 0.82 });
		root.add(joined.group, pretzel.group);
		const ring = (n: number, fn: (a: number) => V3) => Array.from({ length: n }, (_, i) => fn((2 * Math.PI * i) / n));
		const ends = new THREE.Group();
		for (const sgn of [-1, 1]) ends.add(loop(onto(cs.joined.f, ring(72, (a) => [sgn * (cs.facing - 0.12), 0.36 * Math.sin(a), 0.36 * Math.cos(a)]))));
		const neck = new THREE.Group();
		neck.add(loop(onto(g2.f, ring(96, (a) => [0, 0.5 * Math.sin(a), 1.02 * Math.cos(a)]))));
		root.add(ends, neck);

		const dist = ctx.camera.position.length();
		const visible = 2 * dist * Math.tan((ctx.camera.fov * Math.PI) / 360) * (ctx.container.clientWidth / Math.max(1, ctx.container.clientHeight));
		root.scale.setScalar(Math.min(1, (0.88 * visible) / (2 * (c + R + r))));

		// ── from step to step ──
		const stageOf = (k: number) => (k <= 1 ? 0 : k - 1);
		let swing = 0;
		let fade = [1, 0, 0];
		const draw = () => {
			for (const x of tori) {
				x.g.rotation.y = x.sgn * swing;
				x.setFade(fade[0]);
				x.g.visible = fade[0] > 0.001;
			}
			joined.setFade(fade[1]);
			pretzel.setFade(fade[2]);
			ends.visible = fade[1] > 0.6;
			neck.visible = fade[2] > 0.6;
			ctx.invalidate();
		};
		const smooth = (x: number) => x * x * (3 - 2 * x);
		let stop: (() => void) | null = null;
		api = {
			set(k) {
				stop?.();
				stop = null;
				const target = stageOf(k);
				const s1 = k === 1 ? SWING : 0;
				for (const x of tori) {
					x.cut(k >= 1);
					x.rims.visible = k >= 1;
				}
				const s0 = swing;
				const f0 = [...fade];
				const f1 = [0, 1, 2].map((i) => (i === target ? 1 : 0));
				const turn = Math.abs(s1 - s0) > 0.01 ? [(e: number) => (swing = s0 + (s1 - s0) * e)] : [];
				const blend = f0.some((x, i) => Math.abs(x - f1[i]) > 0.001) ? [(e: number) => (fade = f0.map((x, i) => x + (f1[i] - x) * e))] : [];
				// the tori turn back before the tube comes, and turn only after it has gone
				const phases = target === 0 ? [...blend, ...turn] : [...turn, ...blend];
				if (ctx.reducedMotion || !phases.length) {
					for (const p of phases) p(1);
					draw();
					return;
				}
				let x = 0;
				stop = ctx.onFrame((_t, dt) => {
					x = Math.min(phases.length, x + Math.min(dt, 0.05) / 0.75);
					const i = Math.min(phases.length - 1, Math.floor(x));
					for (let j = 0; j < i; j++) phases[j](1);
					phases[i](smooth(Math.min(1, x - i)));
					draw();
					if (x >= phases.length) {
						stop?.();
						stop = null;
					}
					return true;
				});
			}
		};
		draw();
		api.set(step);
		return {
			dispose: () => {
				api = null;
			}
		};
	}

	$effect(() => {
		const k = step;
		api?.set(k);
	});
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={400}
		camera={{ position: [0, 3.1, 6.6], fov: 40 }}
		controls={{ autoRotate: false }}
		label={t(
			'Two tori; a small disk is cut out of each, the two boundary circles are joined by a tube, and the result is smoothed into a surface with two holes',
			'دو چنبره؛ از هر کدام قرص کوچکی بریده می‌شود، دو دایرهٔ مرزی با لوله‌ای به هم وصل می‌شوند، و حاصل به رویه‌ای هموار با دو سوراخ تبدیل می‌شود'
		)}
	/>
	<Controls>
		<StepControls bind:step count={labels.length} {labels} interval={2800} />
	</Controls>
</div>
