<script lang="ts">
	// Figure 3.1.5 — on a sphere every loop bounds (in fact it bounds two caps).
	// The whole sphere is a closed surface with no rim — a 2-cycle — enclosing a
	// void; filling in the solid ball makes it a boundary.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { glassMesh, glowTube, shaderColor, dayDefine, glowBlending } from '$lib/three/materials';
	import { sphere, surfaceGeometry, SurfaceCurve } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, t } from '$lib/i18n';
	import { besideRing, fitOnNarrow } from './three-extras';
	import type * as THREE_NS from 'three';

	type Mode = 'loop' | 'sphere' | 'ball';
	let mode = $state<Mode>('loop');
	let deg = $state(60);
	let other = $state(false);

	let api = $state.raw<{ set(mode: Mode, deg: number, other: boolean): void } | null>(null);
	const RS = 1.45;

	function setup(ctx: SceneContext) {
		const { scene, camera, THREE, invalidate, onFrame, beforeRender, reducedMotion, label } = ctx;
		fitOnNarrow(ctx, 1.15);
		const f = sphere(RS);
		const glass = glassMesh(surfaceGeometry(f, 144, 72), { opacity: 0.72, grid: [36, 18] });
		scene.add(glass);
		const mats = glass.userData.materials as THREE_NS.ShaderMaterial[];

		// latitude loops, cached by whole degrees
		const loops = new Map<number, THREE_NS.Group>();
		const loopAt = (d: number) => {
			if (!loops.has(d)) {
				const v = d / 180;
				const tube = glowTube(new SurfaceCurve(f, (s) => [s, v], 0.014), { color: 'teal', closed: true, radius: 0.028, segments: 128 });
				tube.visible = false;
				loops.set(d, tube);
				scene.add(tube);
			}
			return loops.get(d)!;
		};

		// a round body seen as a soft glow (the void) or as solid stuff (the ball)
		const body = (color: 'rose' | 'teal', solid: boolean) => {
			const m = new THREE.Mesh(
				new THREE.SphereGeometry(1, 64, 40),
				new THREE.ShaderMaterial({
					defines: dayDefine(),
					uniforms: { uColor: { value: shaderColor(color) }, uI: { value: 0 } },
					vertexShader: /* glsl */ `
						varying vec3 vN; varying vec3 vW;
						void main() {
							vec4 w = modelMatrix * vec4(position, 1.0);
							vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
							gl_Position = projectionMatrix * viewMatrix * w;
						}`,
					fragmentShader: solid
						? /* glsl */ `
						uniform vec3 uColor; uniform float uI;
						varying vec3 vN; varying vec3 vW;
						void main() {
							vec3 N = normalize(vN);
							vec3 V = normalize(cameraPosition - vW);
							float lit = max(0.0, dot(N, normalize(vec3(-0.45, 0.8, 0.5))));
							float edge = pow(1.0 - max(0.0, dot(N, V)), 2.5);
							vec3 col = uColor * (0.2 + 0.62 * lit) + uColor * edge * 0.45;
							#ifdef DAY
							col = uColor * (0.72 + 0.4 * lit) + 0.25 * pow(lit, 8.0);
							#endif
							gl_FragColor = vec4(col, 0.94 * uI);
						}`
						: /* glsl */ `
						uniform vec3 uColor; uniform float uI;
						varying vec3 vN; varying vec3 vW;
						void main() {
							float ndv = abs(dot(normalize(vN), normalize(cameraPosition - vW)));
							float a = (pow(1.0 - ndv, 2.0) * 0.6 + pow(ndv, 3.0) * 0.3) * uI;
							#ifdef DAY
							gl_FragColor = vec4(uColor, 0.7 * a);
							#else
							gl_FragColor = vec4(uColor * a, a);
							#endif
						}`,
					transparent: true,
					depthWrite: false,
					// the glass lays down its depth first and would hide whatever is inside it
					depthTest: false,
					blending: solid ? THREE.NormalBlending : glowBlending()
				})
			);
			m.visible = false;
			// before the near wall of the glass
			m.renderOrder = 1;
			scene.add(m);
			return m;
		};
		const hollow = body('rose', false);
		hollow.scale.setScalar(RS * 0.9);
		const ball = body('teal', true);
		const intensity = (m: THREE_NS.Mesh, v: number) => ((m.material as THREE_NS.ShaderMaterial).uniforms.uI.value = v);

		const voidLabel = label([0, 0, 0], `<span class="ui">${t('void', 'محفظه')}</span>`, { className: 'rose tag' });
		const ballLabel = label([0, 0, 0], `<span class="ui">${t('solid ball', 'گویِ توپُر')}</span>`, { className: 'ivory tag' });
		const loopLabel = label([0, 0, 0], tex('\\gamma'), { className: 'teal' });

		let cur = { mode: 'loop' as Mode, deg: 60, other: false };
		let shownDeg = 60;
		let voidI = 0;
		let ballI = 0;
		let glassA = 0.72;
		let lastDeg = 60;

		const setCap = (d: number, otherCap: boolean, on: boolean) => {
			const v = d / 180;
			for (const m of mats) {
				m.uniforms.uHighlight.value = on ? 0.72 : 0;
				m.uniforms.uHighlightColor.value = shaderColor('teal');
				m.uniforms.uHighlightRect.value.set(0, 1, otherCap ? v : 0, otherCap ? 1 : v);
			}
		};
		function showLoop(d: number) {
			const dd = Math.max(8, Math.min(172, Math.round(d)));
			loopAt(lastDeg).visible = false;
			loopAt(dd).visible = cur.mode === 'loop';
			lastDeg = dd;
			setCap(dd, cur.other, cur.mode === 'loop');
		}
		beforeRender(() => {
			// γ stands at the loop's right-hand end, however the sphere has been turned
			const th = (lastDeg / 180) * Math.PI;
			besideRing(camera, (RS + 0.2) * Math.sin(th), (RS + 0.2) * Math.cos(th), loopLabel.position);
		});

		onFrame((_, dt) => {
			let busy = false;
			const towards = (from: number, to: number, k: number) => {
				if (Math.abs(to - from) < 1e-3) return to;
				busy = true;
				return reducedMotion ? to : from + (to - from) * Math.min(1, k);
			};
			if (cur.mode === 'loop' && shownDeg !== cur.deg) {
				shownDeg = Math.abs(cur.deg - shownDeg) < 0.05 ? cur.deg : towards(shownDeg, cur.deg, 0.2);
				showLoop(shownDeg);
				busy = true;
			}
			voidI = towards(voidI, cur.mode === 'sphere' ? 1 : 0, dt * 4);
			ballI = towards(ballI, cur.mode === 'ball' ? 1 : 0, dt * (cur.mode === 'ball' ? 1.8 : 6));
			glassA = towards(glassA, cur.mode === 'loop' ? 0.72 : cur.mode === 'sphere' ? 0.42 : 0.3, dt * 4);
			for (const m of mats) m.uniforms.uOpacity.value = glassA;
			intensity(hollow, voidI);
			hollow.visible = voidI > 0.01;
			intensity(ball, Math.min(1, 3 * ballI));
			ball.visible = ballI > 0.01;
			ball.scale.setScalar(RS * 0.985 * Math.max(0.01, ballI));
			return busy;
		});

		api = {
			set(mode, deg, other) {
				cur = { mode, deg, other };
				loopLabel.show(mode === 'loop');
				voidLabel.show(mode === 'sphere');
				ballLabel.show(mode === 'ball');
				showLoop(shownDeg);
				for (const m of mats) {
					m.uniforms.uTint.value = shaderColor('gold');
					m.uniforms.uTintMix.value = mode === 'loop' ? 0 : 0.32;
				}
				invalidate();
			}
		};
		api.set(mode, deg, other);
		return { dispose: () => (api = null) };
	}

	$effect(() => {
		const m = mode,
			d = deg,
			o = other;
		api?.set(m, d, o);
	});
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={430}
		controls={{ autoRotate: true, autoRotateSpeed: 0.3 }}
		camera={{ position: [0, 1.6, 6.1], fov: 38 }}
		label={t(
			'A transparent sphere. In the first mode a circle of latitude can be moved up and down, and one of the two caps it bounds is shaded teal. In the second the whole surface is gold around a glowing rose void. In the third a solid teal ball grows until it fills the inside.',
			'یک کرهٔ شفاف. در حالت اول مداری را بالا و پایین می‌برید و یکی از دو کلاهکی که این مدار مرزشان است فیروزه‌ای می‌شود. در حالت دوم کلِ سطح طلایی است و محفظه‌ای صورتی داخلش می‌درخشد. در حالت سوم گویی توپُر و فیروزه‌ای بزرگ می‌شود تا داخلِ کره را پُر کند.'
		)}
	/>

	<div class="readout ui" aria-live="polite">
		{#if isFa()}
			{#if mode === 'loop'}
				<p>
					<span class="badge teal">مرز است</span> <TeX tex="\gamma" /> را هر جا ببرید لبهٔ یک کلاهک است؛ اینجا کلاهکِ {other ? 'پایینی' : 'بالایی'} را رنگ کرده‌ایم.
					«کلاهکِ دیگر» را بزنید: مرزِ آن <b>هم</b> هست. روی کره هر حلقه‌ای مرزِ چیزی است.
				</p>
			{:else if mode === 'sphere'}
				<p>
					<span class="badge gold">۲-دور</span> کلِ سطح را یک‌جا بردارید. هیچ لبه‌ای ندارد، پس یک <b>۲-دور</b> است. مرزِ چیزی هم هست؟ در خودِ کره نه: تنها
					چیزی که می‌توانست مرزش باشد گویِ توپُرِ داخلش است، و آن گوی جزءِ فضا نیست. این جای خالی یک <b class="rose">محفظه</b> است، یعنی یک حفرهٔ ۲-بعدی.
				</p>
			{:else}
				<p>
					<span class="badge teal">مرز است</span> حالا داخلش را پُر کنید. در گویِ توپُر، کره مرزِ گوی است و دیگر محفظه‌ای نمی‌ماند؛ همان‌طور که وقتی مثلثِ خالیِ
					وصله را پُر کردیم، یک حفرهٔ ۱-بعدی از بین رفت.
				</p>
			{/if}
		{:else if mode === 'loop'}
			<p>
				<span class="badge teal">boundary</span> Wherever <TeX tex="\gamma" /> is, it is the rim of a cap; here the {other ? 'lower' : 'upper'} one is shaded.
				Flip “Other cap”: it bounds that one <b>too</b>. On a sphere every loop bounds something.
			</p>
		{:else if mode === 'sphere'}
			<p>
				<span class="badge gold">2-cycle</span> Take the whole surface at once. It has no rim at all, so it is a <b>2-cycle</b>. Is it the boundary of
				something? Not in the sphere: the only thing it could bound is the solid inside, and that is not part of the space. The empty inside is a
				<b class="rose">void</b>, a 2-dimensional hole.
			</p>
		{:else}
			<p>
				<span class="badge teal">boundary</span> Now fill the inside in. In the solid ball the sphere is the boundary of the solid, so the void is gone, just
				as filling the empty triangle of the patch removed a 1-dimensional hole.
			</p>
		{/if}
	</div>

	<Controls>
		<Segmented
			bind:value={mode}
			label={t('What to look at', 'چه چیزی را ببینیم؟')}
			options={[
				{ value: 'loop', label: t('A loop', 'یک حلقه') },
				{ value: 'sphere', label: t('The whole sphere', 'کلِ کره') },
				{ value: 'ball', label: t('Fill the inside', 'داخلش را پُر کنید') }
			]}
		/>
		{#if mode === 'loop'}
			<Timeline
				bind:value={deg}
				min={10}
				max={170}
				loop
				duration={4}
				from={t('north', 'شمال')}
				to={t('south', 'جنوب')}
				label={t('Sweeping the loop down the sphere', 'پایین بردن حلقه روی کره')}
			/>
			<Toggle bind:checked={other} label={t('Other cap', 'کلاهکِ دیگر')} />
		{/if}
	</Controls>
</div>

<style>
	.readout {
		padding: 0.3rem 1.2rem 0.6rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		min-height: 5rem;
	}
	.readout p {
		margin: 0;
		line-height: 1.6;
	}
	.readout b {
		color: var(--ink-bright);
	}
	.readout b.rose {
		color: var(--rose);
	}
	.badge {
		font-size: 0.68rem;
		font-weight: 650;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		margin-inline-end: 0.35rem;
	}
	.badge.teal {
		color: var(--teal);
		background: color-mix(in srgb, var(--teal) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--teal) 50%, transparent);
	}
	.badge.gold {
		color: var(--gold-bright);
		background: color-mix(in srgb, var(--gold) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 50%, transparent);
	}
</style>
