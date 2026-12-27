<script lang="ts">
	// The connected sum T² # T², step by step: two tori; cut a small disk out of each (they swing towards the
	// viewer, so that the holes are seen); a tube grows out of the two holes until its ends meet; the two boundary
	// circles slide together into one, and the surface is smoothed into the surface of genus two.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { setGlowFade } from '$lib/three/materials';
	import { DynTube } from '$lib/three/dynTube';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { t } from '$lib/i18n';
	import { surfaceNets, torusField, type Mesh } from './implicit';
	import { implicitGlass } from './implicitMaterial';
	import { holeRim, JoinedTori } from './connectedSum';

	let step = $state(0);
	let api: { set(step: number): void } | null = null;
	const labels = $derived([
		t('Two tori', 'دو چنبره'),
		t('Cut a small disk out of each', 'از هر کدام یک قرص کوچک ببُرید'),
		t('Join the two circles with a tube', 'دو دایره را با یک لوله به هم وصل کنید'),
		t('Smooth it out: genus two', 'صافش کنید: سطح گونهٔ ۲')
	]);
	const SWING = 0.82; // how far each torus turns to show its hole

	function setup(ctx: SceneContext) {
		const { scene, THREE } = ctx;
		ctx.camera.near = 0.5;
		ctx.camera.far = 80;
		ctx.camera.updateProjectionMatrix();
		const sum = new JoinedTori(0.05);
		const { c, R, r } = sum.cs;
		const TAU = 2 * Math.PI;
		const clamp = (x: number) => Math.min(1, Math.max(0, x));
		const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

		const geometryOf = (m: Mesh) => {
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.BufferAttribute(m.positions, 3));
			geo.setAttribute('normal', new THREE.BufferAttribute(m.normals, 3));
			geo.setIndex(new THREE.BufferAttribute(m.indices, 1));
			return geo;
		};
		const look = { R, grid: [28, 14] as [number, number], opacity: 0.82 };
		const root = new THREE.Group();
		scene.add(root);

		// ── two tori, each turning about its own axis, and the gold rim of the hole in each ──
		const ext = R + r + 0.2;
		const torusGeo = geometryOf(surfaceNets(torusField(0, 0, R, r), [-ext, -r - 0.2, -ext], [ext, r + 0.2, ext], 0.045));
		const RIM = 120;
		const tori = [-1, 1].map((sgn) => {
			const glass = implicitGlass(torusGeo, { ...look, centres: [0] });
			glass.group.position.x = sgn * c;
			const rim = new DynTube(RIM, { color: 'gold', closed: true, radius: 0.024 });
			root.add(glass.group, rim.group);
			return { glass, sgn, rim };
		});

		// ── the two tori and the tube as one surface, and the surface of genus two ──
		const moving = geometryOf({ ...sum.mesh, positions: sum.mesh.positions.slice(), normals: sum.mesh.normals.slice() });
		const { position, normal } = moving.attributes;
		const joined = implicitGlass(moving, { ...look, centres: [-c, c] });
		const pretzel = implicitGlass(geometryOf(surfaceNets(sum.g2.f, sum.g2.min, sum.g2.max, 0.045)), { ...look, centres: sum.g2.centres });
		root.add(joined.group, pretzel.group);

		const dist = ctx.camera.position.length();
		const visible = 2 * dist * Math.tan((ctx.camera.fov * Math.PI) / 360) * (ctx.container.clientWidth / Math.max(1, ctx.container.clientHeight));
		root.scale.setScalar(Math.min(1, (0.88 * visible) / (2 * (c + R + r))));

		// ── everything is a function of the phase, which runs from step to step ──
		let phase = step;
		const p: [number, number, number] = [0, 0, 0];
		const draw = () => {
			const swing = SWING * smooth(phase / 0.7) * (1 - smooth((phase - 1) / 0.4));
			const open = smooth((phase - 0.3) / 0.7);
			const grown = smooth((phase - 1.4) / 0.6);
			const meet = smooth((phase - 2) / 0.45);
			const melt = smooth((phase - 2.4) / 0.6);
			const apart = phase <= 1.4;
			for (const { glass, sgn, rim } of tori) {
				glass.group.visible = apart;
				glass.group.rotation.y = sgn * swing;
				// a hole opens at the point that faces the other torus
				const radius = sum.hole * open;
				glass.setCuts([-sgn * (R + r), 0, 0, radius], [0, 0, 0, 0]);
				if (apart) {
					for (let k = 0; k < RIM; k++) {
						holeRim(R, r, Math.max(radius, 0.01), (TAU * k) / RIM, p);
						const x = sgn * p[0];
						rim.points[3 * k] = sgn * c + x * Math.cos(sgn * swing) + p[2] * Math.sin(sgn * swing);
						rim.points[3 * k + 1] = p[1];
						rim.points[3 * k + 2] = p[2] * Math.cos(sgn * swing) - x * Math.sin(sgn * swing);
					}
				} else if (meet < 1) sum.circle(meet, grown, sgn, RIM, rim.points);
			}
			joined.group.visible = !apart && phase < 3;
			pretzel.group.visible = phase >= 3;
			if (joined.group.visible) {
				const [P, N] = [position.array as Float32Array, normal.array as Float32Array];
				if (melt > 0) sum.smoothOut(melt, P, N);
				else sum.grow(grown, P, N);
				moving.setDrawRange(0, grown < 1 ? sum.closing : Infinity);
				joined.setCentres([-1, 1].map((sgn) => sgn * (c + (sum.g2.centres[1] - c) * melt)));
				position.needsUpdate = true;
				normal.needsUpdate = true;
			}
			// once the two circles have met there is only one
			if (meet >= 1) sum.seam(phase >= 3 ? sum.finish().positions : (position.array as Float32Array), RIM, tori[0].rim.points);
			tori.forEach(({ rim }, k) => {
				setGlowFade(rim.group, k && meet >= 1 ? 0 : clamp(open * 8));
				if (rim.visible) rim.update();
			});
			ctx.invalidate();
		};
		let stop: (() => void) | null = null;
		api = {
			set(k) {
				stop?.();
				stop = null;
				if (ctx.reducedMotion || Math.abs(k - phase) < 1e-6) {
					phase = k;
					draw();
					return;
				}
				// one step takes a second and a half; several at once (going back to the start) hardly longer
				const speed = Math.max(1, Math.abs(k - phase)) / (1.5 + 0.4 * Math.max(0, Math.abs(k - phase) - 1));
				stop = ctx.onFrame((_t, dt) => {
					const d = Math.min(dt, 0.05) * speed;
					phase = Math.abs(k - phase) <= d ? k : phase + Math.sign(k - phase) * d;
					draw();
					if (phase === k) {
						stop?.();
						stop = null;
					}
					return true;
				});
			}
		};
		draw();
		api.set(step);
		// the last step takes some working out: a little at a time, long before it is needed
		let later = 0;
		const prepare = () => {
			if (!sum.prepare(6)) later = window.setTimeout(prepare, 24);
		};
		later = window.setTimeout(prepare, 300);
		return {
			dispose: () => {
				clearTimeout(later);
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
			'دو چنبره؛ از هر کدام قرص کوچکی بریده می‌شود، دو دایرهٔ مرزی با یک لوله به هم وصل می‌شوند، و حاصل صاف می‌شود: سطحی با دو سوراخ'
		)}
	/>
	<Controls>
		<StepControls bind:step count={labels.length} {labels} interval={2800} />
	</Controls>
</div>
