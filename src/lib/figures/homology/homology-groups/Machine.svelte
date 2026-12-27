<script lang="ts">
	// The machine of the first film. A belt of shapes crosses a line of light: nothing of a shape is drawn beyond
	// the line, nothing of a formula before it, and the algebra begins to come out when its shape is half in. The
	// reader moves the belt, by hand or with the player.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { glassMesh, glowTube } from '$lib/three/materials';
	import { clamp, ease, lerp, TAU } from '$lib/three/motion';
	import { bottle, curveOf, sphere, surfaceGeometry, torus, weldNormals } from '$lib/three/surfaces';
	import { ANSWERS, current, formulaAt, LEAD, runFor, SHAPES, shapeAt, WAY, type Shape } from './machine';
	import * as THREE from 'three';

	let run = $state(0);
	let playing = $state(false);
	let lens = $state<'Z' | 'Z2'>('Z');
	const here = $derived(SHAPES[current(run)]);

	const names: Record<Shape, string> = {
		circle: t('Circle', 'دایره'),
		'figure-eight': t('Figure eight', 'هشتِ لاتین'),
		sphere: t('Sphere', 'کره'),
		torus: t('Torus', 'چنبره'),
		klein: t('Klein bottle', 'بطری کلاین')
	};
	const said = $derived(
		here === 'circle'
			? t('One piece, one loop that bounds nothing.', 'یک تکه، و یک حلقه که مرزِ هیچ‌چیز نیست.')
			: here === 'figure-eight'
				? t('One piece, two independent loops.', 'یک تکه و دو حلقهٔ مستقل.')
				: here === 'sphere'
					? t('One piece. Every loop on it bounds, but the sphere itself encloses a void.', 'یک تکه. هر حلقه‌ای رویش مرز است، ولی خودِ کره دورِ یک فضای خالی را گرفته.')
					: here === 'torus'
						? t('One piece, two independent loops, and the void inside.', 'یک تکه، دو حلقهٔ مستقل، و فضای خالیِ داخلش.')
						: lens === 'Z'
							? t('One piece. The other two answers have to wait for the next chapter.', 'یک تکه. دو جوابِ دیگر بماند برای فصل بعد.')
							: t('Mod 2 it gives exactly what the torus gives.', 'به پیمانهٔ ۲ درست همان چیزی درمی‌آید که از چنبره درآمد.')
	);

	const out = SHAPES.map((s) => ({ Z: tex(ANSWERS[s].Z.join(',\\;')), Z2: tex(ANSWERS[s].Z2.join(',\\;')) }));
	const slips: { Z: HTMLElement | null; Z2: HTMLElement | null }[] = $state(SHAPES.map(() => ({ Z: null, Z2: null })));

	let wake: (() => void) | null = null;
	$effect(() => {
		void run;
		wake?.();
	});

	// choosing a shape brings the belt to where its answer is just out
	let glide: { from: number; to: number; at: number } | null = null;
	let px = 60; // how many pixels a unit of length is
	function bring(s: Shape) {
		const k = SHAPES.indexOf(s);
		const w = slips[k][lens]?.offsetWidth ?? 160;
		playing = false;
		glide = { from: run, to: k === SHAPES.length - 1 ? 1 : clamp(runFor(k, (w + 24) / px - LEAD)), at: 0 };
		wake?.();
	}

	function setup({ scene, canvas, container, camera, renderer, beforeRender, onFrame, reducedMotion, invalidate }: SceneContext) {
		const film = { film: 1.15, gridStrength: 0.2 };
		const line = (f: (s: number, p: THREE.Vector3) => unknown, segments: number) => glowTube(curveOf(f), { color: 'teal', closed: true, radius: 0.036, segments, xray: 0 });
		const make: Record<Shape, () => THREE.Group> = {
			circle: () => line((s, p) => p.set(1.1 * Math.cos(TAU * s), 1.1 * Math.sin(TAU * s), 0), 160),
			'figure-eight': () => line((s, p) => p.set(1.3 * Math.sin(TAU * s), 1.15 * Math.sin(2 * TAU * s) * 0.62, 0), 240),
			sphere: () => glassMesh(weldNormals(surfaceGeometry(sphere(1.12), 160, 96)), { ...film, wobble: true, grid: [24, 12], hue: 0.02 }),
			torus: () => glassMesh(weldNormals(surfaceGeometry(torus(1.12, 0.47), 200, 90)), { ...film, wobble: true, grid: [32, 12], hue: 0.12 }),
			klein: () => glassMesh(weldNormals(surfaceGeometry(bottle(0.66), 260, 90)), { ...film, grid: [32, 12] })
		};
		const belt = SHAPES.map((s) => {
			const g = make[s]();
			g.scale.setScalar(0.86);
			// nothing of a shape is drawn to the right of the line
			g.traverse((o) => {
				if (!(o as THREE.Mesh).isMesh && !(o as THREE.Sprite).isSprite) return;
				const gl = renderer.getContext();
				o.onBeforeRender = () => {
					gl.enable(gl.SCISSOR_TEST);
					gl.scissor(0, 0, Math.round(gl.drawingBufferWidth / 2), gl.drawingBufferHeight);
				};
				o.onAfterRender = () => gl.disable(gl.SCISSOR_TEST);
			});
			scene.add(g);
			return g;
		});

		let clock = 0;
		let drawnAt = 0;
		const offDraw = beforeRender(() => {
			drawnAt = performance.now();
			const room = container.clientWidth / 2;
			px = container.clientHeight / (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360));
			belt.forEach((g, k) => {
				const x = shapeAt(run, k);
				g.visible = x < 1.7 && x > -room / px - 1.7;
				g.position.x = x;
				const [slow, way] = [0.3 * clock, 0.55 * (x + k * 1.7)];
				if (SHAPES[k] === 'klein') g.rotation.set(0.1, 0.5 * Math.sin(0.4 * clock) + 0.4, 0);
				else if (SHAPES[k] === 'sphere' || SHAPES[k] === 'torus') g.rotation.set(0.5, slow + way, 0);
				else g.rotation.set(0.12, 0.55 * Math.sin(0.4 * clock + k) + 0.1, 0);
				const u = (g.userData.materials as THREE.ShaderMaterial[] | undefined)?.[0].uniforms;
				if (u?.uWobble) [u.uWobble.value, u.uWobbleT.value] = [0.13, 0.4 * clock + 5 * k];
				for (const c of ['Z', 'Z2'] as const) {
					const el = slips[k][c];
					if (!el) continue;
					const w = el.offsetWidth;
					const at = formulaAt(x, w, px, k === SHAPES.length - 1, room);
					const seen = at + w / 2 > -1 && at - w / 2 < room + 20;
					el.style.visibility = seen ? 'visible' : 'hidden';
					el.style.transform = `translate(${(at - w / 2).toFixed(2)}px, -50%)`;
					// ... and nothing of a formula to the left of it
					const cut = w / 2 - at;
					el.style.clipPath = cut > 0 ? `inset(-40px -40px -40px ${cut.toFixed(2)}px)` : 'none';
				}
			});
		});
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			let moved = false;
			if (glide) {
				glide.at = reducedMotion ? 1 : Math.min(1, glide.at + dt / Math.max(0.9, (Math.abs(glide.to - glide.from) * WAY) / 5));
				run = lerp(glide.from, glide.to, ease(glide.at));
				if (glide.at === 1) glide = null;
				moved = true;
			}
			if (reducedMotion) return moved;
			// (at rest the picture is not drawn: then the shapes stand still too)
			if (performance.now() - drawnAt < 200) clock += dt;
			return moved ? true : undefined;
		});

		// the belt moves with the reader's hand
		let hold: { x: number; run: number } | null = null;
		canvas.style.cursor = 'grab';
		canvas.style.touchAction = 'pan-y';
		canvas.addEventListener('pointerdown', (e) => {
			hold = { x: e.clientX, run };
			playing = false;
			glide = null;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = 'grabbing';
		});
		canvas.addEventListener('pointermove', (e) => {
			if (hold) run = clamp(hold.run + (e.clientX - hold.x) / px / WAY);
		});
		for (const end of ['pointerup', 'pointercancel'] as const)
			canvas.addEventListener(end, () => {
				hold = null;
				canvas.style.cursor = 'grab';
			});
		wake = invalidate;
		return {
			dispose() {
				offDraw();
				wake = null;
			}
		};
	}
</script>

<Scene3D
	{setup}
	height={300}
	animate
	controls={false}
	camera={{ position: [0, 0, 12], fov: 24 }}
	label={t(
		'A line of light down the middle. From the left come a circle, a figure eight, a sphere, a torus and a Klein bottle; each vanishes into the line, and out of its other side come its homology groups.',
		'یک خطِ نور در وسط. از چپ یک دایره، یک هشتِ لاتین، یک کره، یک چنبره و یک بطری کلاین می‌آیند. هر کدام در خط فرو می‌رود و گروه‌های همولوژی‌اش از آن طرف بیرون می‌آید.'
	)}
>
	<div class="outlet" dir="ltr">
		<div class="order"><TeX tex={'H_0,\\;H_1,\\;H_2'} /></div>
		{#each SHAPES as s, k (s)}
			{#each ['Z', 'Z2'] as const as c (c)}
				<div class="slip" class:off={lens !== c} aria-hidden={lens !== c || here !== s} bind:this={slips[k][c]}>{@html out[k][c]}</div>
			{/each}
		{/each}
	</div>
	<div class="beam"></div>
</Scene3D>
<p class="said ui" aria-live="polite"><b>{names[here]}.</b> {said}</p>
<Controls>
	<div class="play"><Timeline bind:value={run} bind:playing duration={17} from={t('shapes', 'شکل')} to={t('algebra', 'جبر')} label={t('Sending the shapes through the machine', 'رد کردنِ شکل‌ها از ماشین')} /></div>
	<Segmented value={here} onchange={bring} label={t('Which shape', 'کدام شکل؟')} options={SHAPES.map((s) => ({ value: s, label: names[s] }))} />
	<Segmented
		bind:value={lens}
		label={t('Coefficients', 'ضریب‌ها')}
		options={[
			{ value: 'Z', label: t('Whole numbers', 'عددهای صحیح') },
			{ value: 'Z2', label: t('Mod 2', 'به پیمانهٔ ۲') }
		]}
	/>
</Controls>

<style>
	.beam {
		position: absolute;
		left: calc(50% - 1px);
		top: 8%;
		width: 2px;
		height: 84%;
		background: linear-gradient(transparent, var(--gold) 30%, var(--gold) 70%, transparent);
		pointer-events: none;
	}
	.outlet {
		position: absolute;
		left: 50%;
		right: 0;
		top: 0;
		bottom: 0;
		overflow: hidden;
		pointer-events: none;
	}
	.order {
		position: absolute;
		top: 1.1rem;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 0.85rem;
		color: var(--ink-faint);
	}
	.slip {
		position: absolute;
		left: 0;
		top: 50%;
		padding: 0 2px;
		font-size: 1.3rem;
		white-space: nowrap;
		color: var(--ink-bright);
		visibility: hidden;
		transition: opacity 0.35s;
	}
	.slip.off {
		opacity: 0;
	}
	.said {
		margin: 0;
		padding: 0.2rem 1.2rem 0.6rem;
		min-height: 2.6rem;
		font-size: 0.86rem;
		line-height: 1.6;
		color: var(--ink-dim);
		text-align: center;
	}
	.said b {
		color: var(--ink-bright);
	}
	.play {
		display: flex;
		width: 100%;
	}
	@media (max-width: 640px) {
		.slip {
			font-size: 1rem;
		}
		.said {
			min-height: 4rem;
		}
	}
</style>
