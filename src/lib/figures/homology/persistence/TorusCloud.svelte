<script lang="ts">
	// A cloud of points sampled from a torus in space. With enough points your eye fills in the surface; one toggle
	// reveals it, the other lights the cloud from above and shows its shadow on the floor (from the fourth film).
	import { theme } from '$lib/theme';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { dayDefine, glassMesh, pointCloud } from '$lib/three/materials';
	import { Follow, lerp } from '$lib/three/motion';
	import { frame, turnable } from '$lib/three/touch';
	import { torus, surfaceGeometry } from '$lib/three/surfaces';
	import { num, t } from '$lib/i18n';
	import { mulberry32 } from '$lib/math/persistence';
	import type * as THREE_NS from 'three';

	const MAXN = 2400;
	const R = 1.6;
	const r = 0.62;

	// uniform samples on the torus (rejection sampling by the area element), in random order
	function sample(): Float32Array {
		const rand = mulberry32(31);
		const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-12, rand()))) * Math.cos(2 * Math.PI * rand());
		const out = new Float32Array(MAXN * 3);
		let k = 0;
		while (k < MAXN) {
			const th = rand() * Math.PI * 2;
			const ph = rand() * Math.PI * 2;
			if (rand() * (R + r) > R + r * Math.cos(ph)) continue;
			const w = R + r * Math.cos(ph);
			const noise = 0.025;
			out[3 * k] = w * Math.cos(th) + gauss() * noise;
			out[3 * k + 1] = r * Math.sin(ph) + gauss() * noise;
			out[3 * k + 2] = w * Math.sin(th) + gauss() * noise;
			k++;
		}
		return out;
	}

	let count = $state(800);
	let showSurface = $state(false);
	let showShadow = $state(false);
	let W = $state(800);
	const narrow = $derived(W < 560);
	let wake: (() => void) | null = null;
	$effect(() => {
		void [count, showSurface, showShadow];
		wake?.();
	});

	/** how high the floor is, under the middle of the cloud */
	const FLOOR = -2.55;

	/** The floor with a soft light on it, and one dark point of shadow for every point of the cloud (from the fourth film). */
	function shade({ THREE }: SceneContext, pos: Float32Array) {
		const g = new THREE.Group();
		const day = dayDefine();
		const floor = new THREE.Mesh(
			new THREE.PlaneGeometry(16, 10),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				defines: day,
				uniforms: { uFade: { value: 0 } },
				vertexShader: 'varying vec2 q; void main() { q = (uv - 0.5) * vec2(16.0, 10.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: /* glsl */ `
					uniform float uFade;
					varying vec2 q;
					void main() {
						float r = length(q / vec2(1.0, 0.9));
						#ifdef DAY
						gl_FragColor = vec4(0.70, 0.74, 0.95, 0.66 * uFade * exp(-r * r / 7.0));
						#else
						gl_FragColor = vec4(vec3(0.36, 0.42, 0.86) * 0.66 * exp(-r * r / 8.5), uFade * exp(-r * r / 11.0));
						#endif
					}`
			})
		);
		floor.rotation.x = -Math.PI / 2;
		floor.position.y = FLOOR;
		floor.renderOrder = 1;
		const dot = new THREE.InstancedBufferGeometry();
		const disk = new THREE.CircleGeometry(1, 14);
		dot.index = disk.index;
		dot.setAttribute('position', disk.attributes.position);
		dot.setAttribute('aPoint', new THREE.InstancedBufferAttribute(pos, 3));
		const dots = new THREE.Mesh(
			dot,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				depthTest: false,
				defines: day,
				uniforms: { uFade: { value: 0 }, uTurn: { value: new THREE.Matrix4() } },
				vertexShader: /* glsl */ `
					attribute vec3 aPoint;
					uniform mat4 uTurn;
					varying vec2 q;
					void main() {
						q = position.xy;
						vec4 p = uTurn * vec4(aPoint, 1.0);
						p.y = ${FLOOR.toFixed(3)};
						p.xz += position.xy * 0.072;
						gl_Position = projectionMatrix * viewMatrix * p;
					}`,
				fragmentShader: /* glsl */ `
					uniform float uFade;
					varying vec2 q;
					void main() {
						float k = 1.0 - smoothstep(0.15, 1.0, length(q));
						#ifdef DAY
						gl_FragColor = vec4(0.16, 0.17, 0.42, 0.42 * uFade * k);
						#else
						gl_FragColor = vec4(0.02, 0.03, 0.085, 0.72 * uFade * k);
						#endif
					}`,
				// (seen from above, whichever way round the disks lie)
				side: THREE.DoubleSide
			})
		);
		dots.frustumCulled = false;
		dots.renderOrder = 1.2;
		g.add(floor, dots);
		return {
			g,
			show(k: number, points: number, turn: THREE_NS.Matrix4) {
				g.visible = k > 0.003;
				floor.material.uniforms.uFade.value = dots.material.uniforms.uFade.value = k;
				dots.material.uniforms.uTurn.value.copy(turn);
				dot.instanceCount = points;
			}
		};
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		const pos = sample();
		const colors = new Float32Array(MAXN * 3);
		for (let i = 0; i < MAXN; i++) {
			// warm gold with a hint of rose depending on height
			const h = (pos[3 * i + 1] / r + 1) / 2;
			if (theme.day) {
				// ochre at the top, deep rose below
				colors.set([0.62 - 0.02 * h, 0.09 + 0.17 * h, 0.13 - 0.11 * h], 3 * i);
				continue;
			}
			colors[3 * i] = 0.95;
			colors[3 * i + 1] = 0.78 - 0.18 * (1 - h);
			colors[3 * i + 2] = 0.52 + 0.12 * (1 - h);
		}
		const root = new THREE.Group();
		scene.add(root);
		const cloud = pointCloud(pos, { size: 0.3, colors, opacity: 0.95 });
		cloud.renderOrder = 10; // draw the dots over the glass, so the surface never hides the data
		cloud.frustumCulled = false;
		const surface = glassMesh(surfaceGeometry(torus(R, r), 160, 64), { opacity: 0.0, grid: [48, 20] });
		const mats = surface.userData.materials as THREE_NS.ShaderMaterial[];
		root.add(cloud, surface);
		const shadow = shade(ctx, pos);
		scene.add(shadow.g);
		// (the ring can be turned until it stands upright: then its shadow is a narrow bar)
		const hand = turnable(ctx, { up: 0, low: -1.5, high: 1.5 });
		const glass = new Follow(0, 6);
		const light = new Follow(showShadow ? 1 : 0, 5);
		let clock = 0;
		const pose = () => {
			const k = light.x;
			const [w, h] = narrow ? [5.1, 5.6] : [5.4, 4.9];
			// further away and a little lower, so that the floor is in the picture too
			frame(ctx, { w: lerp(w, w + 0.6, k), h: lerp(h, 6.8, k), y: lerp(0, -0.62, k), up: lerp(28, 21, k) });
			root.rotation.set(hand.up, hand.side + 0.06 * clock, 0);
			root.updateMatrixWorld(true);
			cloud.geometry.setDrawRange(0, count);
			for (const m of mats) m.uniforms.uOpacity.value = 0.32 * glass.x;
			surface.visible = glass.x > 0.01;
			shadow.show(k, count, root.matrixWorld);
		};
		pose();
		onFrame((_, dt) => {
			clock += reducedMotion || hand.held ? 0 : dt;
			const moving = [glass.step(showSurface ? 1 : 0, dt, reducedMotion), light.step(showShadow ? 1 : 0, dt, reducedMotion), hand.held].some(Boolean);
			pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => hand.cursor());
		wake = invalidate;
		return { dispose: () => (wake = null) };
	}
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 380 : 420}
			camera={{ position: [0, 3.3, 6.0], fov: 32 }}
			controls={false}
			label={t('A cloud of points sampled from the surface of a torus, slowly turning, and its shadow on the floor', 'ابری از نقطه‌ها که از سطحِ یک چنبره برداشته‌ایم و آرام می‌چرخد، و سایه‌اش روی زمین')}
		/>
	{/key}
</div>
<Controls>
	<Segmented
		bind:value={count}
		label={t('Number of points', 'تعداد نقطه‌ها')}
		options={[
			{ value: 50, label: t('50 points', '۵۰ نقطه') },
			{ value: 200, label: num(200) },
			{ value: 800, label: num(800) },
			{ value: MAXN, label: num(MAXN) }
		]}
	/>
	<Toggle bind:checked={showSurface} label={t('The surface', 'سطح')} />
	<Toggle bind:checked={showShadow} label={t('Its shadow', 'سایه‌اش')} />
</Controls>
