<script lang="ts">
	// Figure: a whole number that a crystal carries. The torus of momenta of a model crystal (Qi, Wu and Zhang), in the glass of
	// the first film, coloured by the Berry curvature of a band. The reader turns the model's one dial: the colours wander, the
	// total stays, until two bands touch. The curvature is added up over the triangles of the torus on the screen (bloch.ts).
	import { t } from '$lib/i18n';
	import { dec } from './say';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { PauseIcon, PlayIcon } from '$lib/icons';
	import { curvatureGlass } from '$lib/three/curvature';
	import { disposeTree, glowPoint, setGlowFade } from '$lib/three/materials';
	import CurvatureSum from './CurvatureSum.svelte';
	import { bandCurvature, touching } from './bloch';
	import { kneadTorus, torusGrid } from './mesh';

	const TAU = Math.PI * 2;
	let m = $state(1);
	let drifting = $state(false);
	let parts = $state<{ pos: number; neg: number } | null>(null);
	const meet = $derived(touching(m).length);

	// ── the torus of momenta: the angle kx runs the long way round, ky round the tube, and (0, 0) lies on the top ──
	const [NU, NV] = [240, 96];
	const [R, r, TOP] = [1.4, 0.58, Math.PI / 2];
	const onTorus = (kx: number, ky: number): [number, number, number] => {
		const w = R + r * Math.cos(ky + TOP);
		return [w * Math.cos(kx), r * Math.sin(ky + TOP), w * Math.sin(kx)];
	};

	let wake: (() => void) | null = null;

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, onFrame, reducedMotion } = ctx;
		const unfit = fitCamera(ctx, 1.5, 0.6);
		const { uv, tri } = torusGrid(NU, NV);
		const n = uv.length / 2;
		const pos = new Float64Array(3 * n);
		kneadTorus(
			uv.map((a, i) => (i % 2 ? a + TOP : a)),
			pos,
			{ R, r, depth: 0, t: 0, bumps: [] }
		);
		const turn = new Float32Array(4 * n);
		for (let i = 0; i < n; i++) turn.set([Math.cos(uv[2 * i]), Math.sin(uv[2 * i]), Math.cos(uv[2 * i + 1]), Math.sin(uv[2 * i + 1])], 4 * i);
		const K = new THREE.BufferAttribute(new Float32Array(n), 1);
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
		geo.setAttribute('aTurn', new THREE.BufferAttribute(turn, 4));
		geo.setAttribute('aK', K);
		geo.setIndex(new THREE.BufferAttribute(tri, 1));
		geo.computeVertexNormals();
		const glass = curvatureGlass([48, 16]);
		const root = new THREE.Group();
		root.rotation.y = -Math.PI / 2; // (kx = 0 to the front)
		root.add(new THREE.Mesh(geo, glass));
		scene.add(root);

		// a point of light at each momentum where the bands touch, seen as the dial comes near
		const meets = [-2, 0, 2].flatMap((at) =>
			touching(at).map((k) => {
				const p = glowPoint(onTorus(...k), { color: 'rose', size: 0.045, halo: 10 });
				root.add(p);
				return { at, p };
			})
		);

		const share = new Float64Array(n);
		const cell = (TAU / NU) * (TAU / NV);
		let shown = NaN;
		function colour() {
			const sum = bandCurvature(uv, tri, m, share, cell);
			parts = touching(m).length ? null : { pos: sum.pos / TAU, neg: sum.neg / TAU };
			for (let i = 0; i < n; i++) K.array[i] = Math.tanh(share[i] / 0.42);
			K.needsUpdate = true;
			for (const { at, p } of meets) {
				const near = Math.max(0, 1 - Math.abs(m - at) / 0.3);
				p.visible = near > 0;
				setGlowFade(p, near * near * (3 - 2 * near));
			}
			shown = m;
		}
		colour();

		// left to itself, the dial wanders inside the stretch it stands in, as in the film
		let phase = 0;
		let [mid, reach] = [1, 0.5];
		let was = false;
		const unframe = onFrame((now, dt) => {
			glass.uniforms.uTime.value = now;
			if (drifting && !was) {
				[mid, reach] = Math.abs(m) >= 2 ? [2.55 * Math.sign(m), 0.35] : [m < 0 ? -1 : 1, 0.6];
				phase = Math.asin(Math.max(-1, Math.min(1, (m - mid) / reach)));
			}
			was = drifting;
			if (drifting) {
				phase += 0.55 * Math.min(dt, 0.1);
				const goal = mid + reach * Math.sin(phase);
				// (a dial left outside the stretch it wanders in comes in gently)
				m += (goal - m) * Math.min(1, 6 * Math.min(dt, 0.1));
			}
			if (m === shown) return reducedMotion ? false : undefined;
			colour();
			return true;
		});
		wake = invalidate;

		return {
			dispose() {
				unfit();
				unframe();
				wake = null;
				disposeTree(scene);
			}
		};
	}

	$effect(() => {
		void m;
		void drifting;
		wake?.();
	});

	function drift() {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			// one step on, at once: another crystal in the same stretch
			const [mid, reach] = Math.abs(m) >= 2 ? [2.55 * Math.sign(m), 0.35] : [m < 0 ? -1 : 1, 0.6];
			m = Math.round(100 * (m < mid - 0.1 ? mid : m > mid + 0.1 ? mid - reach : mid + reach)) / 100;
		} else drifting = !drifting;
	}
</script>

<Scene3D
	{setup}
	height={440}
	camera={{ position: [0, 3.1, 4.7], target: [0, -0.1, 0], fov: 40 }}
	controls={{ autoRotate: true, autoRotateSpeed: 0.4 }}
	label={t(
		'The torus of momenta of a model crystal, coloured by the Berry curvature of a band: gold where it is positive, teal where it is negative. Sliding m moves the colours; the total stays a whole number, and changes only where two bands touch.',
		'چنبرهٔ تکانه‌های یک بلورِ نمونه، که رنگش انحنای بِریِ یک نوار را نشان می‌دهد: طلایی هر جا که مثبت است، فیروزه‌ای هر جا که منفی. با تغییرِ m رنگ‌ها جابه‌جا می‌شوند، ولی جمعِ کل عددی صحیح می‌ماند و فقط جایی عوض می‌شود که دو نوار به هم می‌رسند.'
	)}
/>

<CurvatureSum
	formula={'\\nu = \\frac{1}{2\\pi}\\iint_{T^2} F'}
	{parts}
	words={[t('where the curvature is positive', 'هر جا که انحنا مثبت است'), t('where it is negative', 'هر جا که منفی است')]}
	ticks={[-1, 0, 1].map((k) => ({ at: k, label: String(k), goal: !!parts && Math.round(parts.pos + parts.neg) === k }))}
	from={-1.25}
>
	{#if meet}
		{t('two bands touch: no whole number', 'دو نوار به هم رسیده‌اند: عددِ صحیحی نیست')}
	{/if}
</CurvatureSum>

<Controls>
	<Button icon={drifting ? PauseIcon : PlayIcon} onclick={drift} active={drifting}>{drifting ? t('Stop', 'توقف') : t('Let it drift', 'بگذارید بگردد')}</Button>
	<Slider bind:value={m} min={-3} max={3} step={0.01} label="m" format={(v) => dec(v, 2)} oninput={() => (drifting = false)}>
		{#snippet labelSnippet()}<TeX tex="m" />{/snippet}
	</Slider>
</Controls>
