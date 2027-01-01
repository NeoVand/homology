<script lang="ts">
	// Mayer–Vietoris for the sphere: two contractible caps U, V overlapping in a
	// band ≃ S¹. The table fills in step by step; the connecting map sends the
	// sphere (north cap + south cap) to the boundary of the north cap.
	import { onMount } from 'svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { depthOf, laidLine, on } from '$lib/three/lay';
	import { iridescent, orientOutward } from '$lib/three/materials';
	import { sphere, surfaceGeometry } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import MVTable, { type MVRow } from './MVTable.svelte';
	import { isFa, t } from '$lib/i18n';
	import { fitCamera, isNarrow } from '../invariance/three-fit';
	import type * as THREE_NS from 'three';

	let step = $state(0);
	let narrow = $state(false);
	onMount(() => {
		narrow = isNarrow();
	});
	let api: { setStep(s: number): void } | null = null;

	const labels = $derived([
		t('The sphere', 'کره'),
		t('U: the northern cap', '\u2066U\u2069: کلاهک شمالی'),
		t('V: the southern cap', '\u2066V\u2069: کلاهک جنوبی'),
		t('U ∩ V: a band', '\u2066U ∩ V\u2069: یک نوار'),
		t('The sphere is connected', 'کره همبند است'),
		t('Exactness gives H₂', '\u2066H₂\u2069 از دقیق بودن درمی‌آید'),
		t('And H₁', '\u2066H₁\u2069 هم همین‌طور')
	]);

	// while only U is known, its group stands next to a question mark for V
	const rows = $derived<MVRow[]>([
		{
			n: 2,
			cells: [
				{ tex: '0', shown: step >= 3 },
				{ tex: step === 1 ? '0\\oplus {?}' : '0', shown: step >= 1 },
				{ tex: '\\mathbb Z', shown: step >= 5, hl: step === 5 ? 'gold' : undefined }
			]
		},
		{
			n: 1,
			cells: [
				{ tex: '\\mathbb Z', shown: step >= 3, hl: step === 3 || step === 5 ? 'gold' : undefined },
				{ tex: step === 1 ? '0\\oplus {?}' : '0', shown: step >= 1 },
				{ tex: '0', shown: step >= 6, hl: step === 6 ? 'green' : undefined }
			]
		},
		{
			n: 0,
			cells: [
				{ tex: '\\mathbb Z', shown: step >= 3, hl: step === 3 || step === 6 ? 'gold' : undefined },
				{ tex: step === 1 ? '\\mathbb Z\\oplus {?}' : '\\mathbb Z^2', shown: step >= 1, hl: step === 1 ? 'blue' : step === 2 ? 'violet' : step === 6 ? 'gold' : undefined },
				{ tex: '\\mathbb Z', shown: step >= 4, hl: step === 4 ? 'green' : undefined }
			]
		}
	]);

	const RS = 1.2;
	// the caps end at these colatitudes (as fractions of π); between them lies the overlap
	const LO = 0.42;
	const HI = 0.58;
	/** how far a cap moves so that it clears the band */
	const APART = 2 * RS * Math.cos(LO * Math.PI) + 0.12;
	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label, onFrame, reducedMotion } = ctx;
		const unfit = fitCamera(ctx, 1.4);
		const cap = (v0: number, v1: number, r: number) => (u: number, v: number, out: THREE_NS.Vector3) => sphere(r)(u, v0 + (v1 - v0) * v, out);
		const mk = (fn: ReturnType<typeof cap>, tint: string, nv: number) => {
			const g = new THREE.Group();
			const geo = surfaceGeometry(fn, 96, nv);
			orientOutward(geo);
			const back = new THREE.Mesh(geo, iridescent({ opacity: 0.5, tint, tintMix: 0.55, grid: [24, Math.round(nv / 3)], gridStrength: 0.2, side: THREE.BackSide, depthWrite: false, brightness: 0.75 }));
			const front = new THREE.Mesh(geo, iridescent({ opacity: 0.5, tint, tintMix: 0.55, grid: [24, Math.round(nv / 3)], gridStrength: 0.2, side: THREE.FrontSide, depthWrite: false }));
			back.renderOrder = 1;
			front.renderOrder = 2;
			g.add(back, front, depthOf(geo, 9.1, true));
			return { g, mats: [back.material as THREE_NS.ShaderMaterial, front.material as THREE_NS.ShaderMaterial] };
		};
		const U = mk(cap(0, HI, RS), 'blue', 40);
		const V = mk(cap(LO, 1, RS * 1.004), 'violet', 40);
		const B = mk(cap(LO, HI, RS * 1.01), 'gold', 12);
		scene.add(U.g, V.g, B.g);
		const eq = laidLine(on(sphere(RS * 1.012)), (q) => [q, 0.5], { color: 'gold', width: 0.018, n: 180, hidden: 1.3, order: 9.2 });
		scene.add(eq);
		const lU = label([1.25, 0, 0.4], tex('U'), { className: 'blue' });
		const lV = label([1.25, 0, 0.4], tex('V'), { className: 'violet' });
		const lB = label([1.8, 0, 0.3], tex('U\\cap V'), { className: 'gold' });
		const lD = label([-1.75, 0.1, 0.9], `${tex('\\partial u')} = ${t('equator', 'استوا')}`, { className: 'gold small' });

		// Animated state: how far apart, and how strongly U, V, the band and the equator show
		const T = [
			{ apart: 0, u: 0.42, v: 0.42, b: 0.0, eq: 0 },
			{ apart: 1, u: 0.62, v: 0.12, b: 0.0, eq: 0 },
			{ apart: 1, u: 0.2, v: 0.62, b: 0.0, eq: 0 },
			{ apart: 1, u: 0.12, v: 0.12, b: 0.75, eq: 1 },
			{ apart: 0, u: 0.42, v: 0.42, b: 0.0, eq: 0 },
			{ apart: 0, u: 0.7, v: 0.12, b: 0.0, eq: 1 },
			{ apart: 0, u: 0.4, v: 0.4, b: 0.3, eq: 0.5 }
		];
		let target = T[0];
		const cur = { ...target };
		const setOpacity = (o: { mats: THREE_NS.ShaderMaterial[] }, a: number, tint: number) => {
			for (const m of o.mats) {
				m.uniforms.uOpacity.value = a;
				m.uniforms.uTintMix.value = tint;
			}
		};
		function setStep(s: number) {
			target = T[s];
			if (reducedMotion) Object.assign(cur, target);
			lU.show(s === 1 || s === 2 || s === 5);
			lV.show(s === 2);
			lB.show(s === 3);
			lD.show(s === 5);
			invalidate();
		}
		setStep(step);
		api = { setStep };

		const stop = onFrame((_t, dt) => {
			const k = 1 - Math.exp(-dt * 5);
			for (const key of ['apart', 'u', 'v', 'b', 'eq'] as const) cur[key] += (target[key] - cur[key]) * k;
			U.g.position.y = APART * cur.apart;
			V.g.position.y = -APART * cur.apart;
			lU.position.y = 0.95 + APART * cur.apart;
			lV.position.y = -0.95 - APART * cur.apart;
			setOpacity(U, 0.12 + 0.6 * cur.u, 0.25 + 0.55 * cur.u);
			setOpacity(V, 0.12 + 0.6 * cur.v, 0.25 + 0.55 * cur.v);
			setOpacity(B, 0.05 + 0.75 * cur.b, 0.3 + 0.6 * cur.b);
			B.g.visible = cur.b > 0.02;
			eq.visible = cur.eq > 0.05;
			eq.traverse((o) => {
				const m = (o as THREE_NS.Mesh).material as THREE_NS.ShaderMaterial | undefined;
				if (m?.uniforms?.uIntensity) m.uniforms.uIntensity.value = 0.2 + 1.0 * cur.eq;
			});
		});
		return {
			dispose: () => {
				unfit();
				stop();
				api = null;
			}
		};
	}
	$effect(() => {
		// read the state first: `api?.f(x)` would skip reading x while api is null,
		// and the effect would then never re-run
		const v = step;
		api?.setStep(v);
	});
</script>

<Scene3D
	{setup}
	height={narrow ? 320 : 400}
	animate
	controls={{ autoRotate: false }}
	camera={{ position: [0, 1.4, 6], target: [0, 0, 0] }}
	label={t('A sphere split into a northern cap U, a southern cap V and their overlap, a band around the equator', 'کره‌ای که از کلاهکِ شمالیِ U و کلاهکِ جنوبیِ V ساخته شده؛ قسمتِ مشترکشان نواری دورِ استواست')}
/>
<MVTable {rows} heads={['H_n(U\\cap V)', 'H_n(U)\\oplus H_n(V)', 'H_n(S^2)']} hlConnect={step === 5 ? 2 : step === 6 ? 1 : null} />
<div class="note">
	{#if isFa()}
		{#if step === 0}
			\(X = S^2\) را از دو کلاهک می‌سازیم که کمی روی هم افتاده‌اند.
		{:else if step === 1}
			\(U\) قرص است، پس انقباض‌پذیر است: \(H_0(U) \cong \Z\) و بقیه صفرند.
		{:else if step === 2}
			\(V\) هم قرص است: \(H_0(V) \cong \Z\) و بقیه صفرند.
		{:else if step === 3}
			\(U \cap V\) تاج دایره است و با دایره هم‌ارز هموتوپی، \(\simeq S^1\)، پس \(H_0 \cong H_1 \cong \Z\).
		{:else if step === 4}
			کره همبند مسیری است، پس \(H_0(S^2) \cong \Z\). فقط \(H_2(S^2)\) و \(H_1(S^2)\) مانده‌اند.
		{:else if step === 5}
			\(0 \to H_2(S^2) \xrightarrow{\ \partial\ } H_1(U\cap V) \to 0\) دقیق است، پس \(H_2(S^2) \cong \Z\).
		{:else}
			\(0 \to H_1(S^2) \xrightarrow{\ \partial\ } H_0(U\cap V) \xrightarrow{\ \Phi\ } \Z^2\) دقیق است و \(\Phi\) یک‌به‌یک، پس \(H_1(S^2) = 0\).
		{/if}
	{:else if step === 0}
		\(X = S^2\), cut into two overlapping caps.
	{:else if step === 1}
		\(U\) is a disk, so it is contractible: \(H_0(U) \cong \Z\), and the rest is \(0\).
	{:else if step === 2}
		\(V\) is a disk too: \(H_0(V) \cong \Z\), and the rest is \(0\).
	{:else if step === 3}
		\(U \cap V\) is an annulus \(\simeq S^1\), so \(H_0 \cong H_1 \cong \Z\).
	{:else if step === 4}
		The sphere is path-connected, so \(H_0(S^2) \cong \Z\). Only \(H_2(S^2)\) and \(H_1(S^2)\) are still unknown.
	{:else if step === 5}
		\(0 \to H_2(S^2) \xrightarrow{\ \partial\ } H_1(U\cap V) \to 0\) is exact, so \(H_2(S^2) \cong \Z\).
	{:else}
		\(0 \to H_1(S^2) \xrightarrow{\ \partial\ } H_0(U\cap V) \xrightarrow{\ \Phi\ } \Z^2\) is exact and \(\Phi\) is injective, so \(H_1(S^2) = 0\).
	{/if}
</div>
<Controls>
	<StepControls bind:step count={labels.length} {labels} interval={3400} />
</Controls>

<style>
	.note {
		text-align: center;
		padding: 0 1rem 0.7rem;
		min-height: 3.6rem;
		font-size: 0.98rem;
		color: var(--ink-bright);
	}
</style>
