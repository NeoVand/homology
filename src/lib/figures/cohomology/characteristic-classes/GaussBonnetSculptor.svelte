<script lang="ts">
	// Figure: the Gauss–Bonnet sculptor. A triangulated sphere (or torus) in the glass of the first film, which kneads it
	// slowly; the reader pulls and pushes at it too. Each vertex is coloured by its curvature (angle defect divided by its
	// share of area): gold where the surface is curved like a ball, teal where it is curved like a saddle. All numbers are
	// added up from the angle defects of the surface on the screen, at every picture; the total is always 2π·χ.
	import { onMount } from 'svelte';
	import { isFa, t } from '$lib/i18n';
	import { dec } from './say';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { PauseIcon, PlayIcon, ResetIcon } from '$lib/icons';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import CurvatureSum from './CurvatureSum.svelte';
	import { curvatureGlass } from '$lib/three/curvature';
	import type * as THREE_NS from 'three';
	import { angleDefects, countCells, icosphere, kneadSphere, kneadTorus, torusGrid, vertexAreas, type Bump } from './mesh';

	type Mode = 'sphere' | 'torus';
	let mode = $state<Mode>('sphere');
	/** how far from round, 0 … 1 */
	let depth = $state(0.6);
	let kneading = $state(false);
	let clickMode = $state<'pull' | 'push'>('pull');

	// ── what is on the screen; kept outside the scene, which is built anew when day turns to night ──
	interface Dent extends Bump {
		/** where its depth is heading: it swells up, and sinks back when the surface is made round again */
		goal: number;
	}
	let dents: Dent[] = [];
	let shown = 0.6;
	let phase = 2;

	const TAU = Math.PI * 2;
	const PRESS = 0.5;
	let stats = $state<{ pos: number; neg: number; V: number; E: number; F: number } | null>(null);
	const count = $derived(stats ? stats.V - stats.E + stats.F : 0);

	let api: { build(): void; reshape(): void; wake(): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, canvas, pick, onFrame, reducedMotion } = ctx;
		// on a narrow (portrait) canvas, step back so the kneaded surface stays in the picture
		const unfit = fitCamera(ctx, 1.5, 0.45);
		const globe = curvatureGlass();
		const tube = curvatureGlass([48, 16]);
		let mesh: THREE_NS.Mesh | null = null;
		let built: Mode | null = null;
		let tri = new Uint32Array();
		/** the unit sphere, or the two angles of the torus */
		let base = new Float64Array();
		let pos = new Float64Array();
		let defects = new Float64Array();
		let areas = new Float64Array();
		let cells = { V: 0, E: 0, F: 0 };

		function build() {
			if (built === mode) return;
			if (mesh) {
				scene.remove(mesh);
				mesh.geometry.dispose();
			}
			const geo = new THREE.BufferGeometry();
			if (mode === 'sphere') ({ pos: base, tri } = icosphere(5) as { pos: Float64Array<ArrayBuffer>; tri: Uint32Array<ArrayBuffer> });
			else ({ uv: base, tri } = torusGrid(200, 72) as { uv: Float64Array<ArrayBuffer>; tri: Uint32Array<ArrayBuffer> });
			const n = mode === 'sphere' ? base.length / 3 : base.length / 2;
			if (mode === 'torus') {
				const turn = new Float32Array(4 * n);
				for (let i = 0; i < n; i++) turn.set([Math.cos(base[2 * i]), Math.sin(base[2 * i]), Math.cos(base[2 * i + 1]), Math.sin(base[2 * i + 1])], 4 * i);
				geo.setAttribute('aTurn', new THREE.BufferAttribute(turn, 4));
			}
			pos = new Float64Array(3 * n);
			defects = new Float64Array(n);
			areas = new Float64Array(n);
			cells = countCells(n, tri);
			geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * n), 3));
			geo.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(n), 1));
			geo.setIndex(new THREE.BufferAttribute(tri, 1));
			mesh = new THREE.Mesh(geo, mode === 'sphere' ? globe : tube);
			mesh.frustumCulled = false;
			mesh.scale.setScalar(0.85); // (so that even the strongest kneading stays in the picture)
			scene.add(mesh);
			built = mode;
			reshape();
		}

		function reshape() {
			if (!mesh) return;
			const how = { depth: 0.85 * shown, t: phase, bumps: dents };
			if (built === 'sphere') kneadSphere(base, pos, { R: 1.42, ...how });
			else kneadTorus(base, pos, { R: 1.42, r: 0.6, ...how });
			angleDefects({ pos, tri }, defects);
			vertexAreas({ pos, tri }, areas);
			const P = mesh.geometry.attributes.position as THREE_NS.BufferAttribute;
			const K = mesh.geometry.attributes.aK as THREE_NS.BufferAttribute;
			let gold = 0;
			let teal = 0;
			for (let i = 0; i < defects.length; i++) {
				const d = defects[i];
				if (d > 0) gold += d;
				else teal += d;
				K.array[i] = Math.tanh(d / Math.max(areas[i], 1e-9) / (built === 'sphere' ? 1 : 1.5));
			}
			P.array.set(pos);
			P.needsUpdate = K.needsUpdate = true;
			mesh.geometry.computeVertexNormals();
			mesh.geometry.computeBoundingSphere(); // (for finding the point under the pointer)
			stats = { pos: gold / TAU, neg: teal / TAU, ...cells };
			invalidate();
		}
		build();

		const near = (from: number, to: number, dt: number, speed: number) =>
			reducedMotion || Math.abs(to - from) < 1e-4 ? to : to + (from - to) * Math.exp(-dt * speed);
		const unframe = onFrame((now, dt) => {
			dt = Math.min(dt, 0.1);
			globe.uniforms.uTime.value = tube.uniforms.uTime.value = now;
			let moved = false;
			if (kneading && !reducedMotion) {
				phase += 0.5 * dt;
				moved = shown > 0;
			}
			if (shown !== depth) {
				shown = near(shown, depth, dt, 7);
				moved = true;
			}
			for (const d of dents)
				if (d.amp !== d.goal) {
					d.amp = near(d.amp, d.goal, dt, 6);
					moved = true;
				}
			if (dents.some((d) => d.goal === 0 && d.amp === 0)) dents = dents.filter((d) => d.goal !== 0 || d.amp !== 0);
			if (moved) reshape();
			return moved || reducedMotion ? moved : undefined;
		});

		// a click (without dragging) pulls the surface out there, or pushes it in
		let down: { x: number; y: number; t: number } | null = null;
		const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY, t: performance.now() });
		const onUp = (e: PointerEvent) => {
			const from = down;
			down = null;
			if (!from || !mesh || Math.hypot(e.clientX - from.x, e.clientY - from.y) > 6 || performance.now() - from.t > 400) return;
			const hit = pick(e, [mesh])[0];
			if (!hit?.face) return;
			const i = hit.face.a;
			const at: Bump['at'] = built === 'sphere' ? [base[3 * i], base[3 * i + 1], base[3 * i + 2]] : [base[2 * i], base[2 * i + 1], 0];
			const goal = clickMode === 'pull' ? PRESS : -0.75 * PRESS;
			// (of many dents the oldest smooths itself out)
			const deep = dents.filter((d) => d.goal !== 0);
			if (deep.length > 9) deep[0].goal = 0;
			dents = [...dents, { at, amp: 0, goal, width: built === 'sphere' ? 0.24 : 0.26 }];
			invalidate();
		};
		canvas.addEventListener('pointerdown', onDown);
		canvas.addEventListener('pointerup', onUp);
		api = { build, reshape, wake: invalidate };

		return {
			dispose() {
				unfit();
				unframe();
				api = null;
				canvas.removeEventListener('pointerdown', onDown);
				canvas.removeEventListener('pointerup', onUp);
				globe.dispose();
				tube.dispose();
			}
		};
	}

	$effect(() => {
		void depth;
		void kneading;
		api?.wake();
	});

	function setMode(m: Mode) {
		dents = [];
		shown = 0; // (it comes in round, and is kneaded from there)
		mode = m;
		api?.build();
	}
	function knead() {
		if (depth === 0) depth = 0.6;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			// another shape, at once
			phase += 1.3;
			shown = depth;
			api?.reshape();
		} else kneading = !kneading;
	}
	function round() {
		kneading = false;
		depth = 0;
		for (const d of dents) d.goal = 0;
		api?.wake();
	}
	onMount(() => () => (api = null));
</script>

<Scene3D
	{setup}
	height={480}
	camera={{ position: [0, 1.5, 5.6], target: [0, 0, 0], fov: 40 }}
	controls={{ autoRotate: true, autoRotateSpeed: 0.5 }}
	label={t(
		'A kneaded sphere or torus of glass, coloured by its Gaussian curvature: gold where it curves like a ball, teal where it curves like a saddle. The numbers below add the curvature up; the total does not change.',
		'کره یا چنبره‌ای شیشه‌ای که ورزش می‌دهند و رنگش انحنای گاوسی را نشان می‌دهد: طلایی هر جا که مثل توپ خم شده، فیروزه‌ای هر جا که مثل زین. عددهای پایین انحنا را جمع می‌زنند و جمعِ کل عوض نمی‌شود.'
	)}
/>

<CurvatureSum
	formula={'\\frac{1}{2\\pi}\\iint_M K\\,dA'}
	parts={stats}
	words={[t('where it curves like a ball', 'هر جا که مثلِ توپ خم شده'), t('where it curves like a saddle', 'هر جا که مثلِ زین خم شده')]}
	ticks={count === 0 ? [{ at: 0, label: '\\chi', goal: true }] : [{ at: 0, label: '0' }, { at: count, label: '\\chi', goal: true }]}
>
	{#if stats}
		{@const [sum, chi] = [`${stats.V} - ${stats.E} + ${stats.F}`, '\\chi(M)']}
		<!-- a formula runs from left to right in both editions, so its sign of equality stands next to the total -->
		<TeX tex={isFa() ? `${sum} = V - E + F = ${chi} =` : `= ${chi} = V - E + F = ${sum}`} />
	{/if}
</CurvatureSum>

<Controls>
	<Segmented
		value={mode}
		options={[
			{ value: 'sphere', label: t('Sphere', 'کره') },
			{ value: 'torus', label: t('Torus', 'چنبره') }
		]}
		label={t('Surface', 'سطح')}
		onchange={(v) => setMode(v)}
	/>
	<Button icon={kneading ? PauseIcon : PlayIcon} onclick={knead} active={kneading}>{kneading ? t('Stop', 'توقف') : t('Knead', 'ورز بدهید')}</Button>
	<Slider bind:value={depth} min={0} max={1} step={0.01} label={t('How strongly', 'شدت')} format={(v) => (v === 0 ? t('round', 'گرد') : `${dec(100 * v, 0)}${t('%', '٪')}`)} />
	<Segmented
		bind:value={clickMode}
		options={[
			{ value: 'pull', label: t('Pull', 'بیرون بکشید') },
			{ value: 'push', label: t('Push', 'فرو ببرید') }
		]}
		label={t('What a click does', 'کارِ کلیک')}
	/>
	<Button onclick={round} icon={ResetIcon}>{t('Round again', 'دوباره گرد')}</Button>
</Controls>
