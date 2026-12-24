<script lang="ts">
	import { num, t } from '$lib/i18n';
	// Stretch and squeeze a sphere and a torus as much as you like: their
	// geometry changes completely, but the number of tunnels and cavities never
	// does. The shapes knead themselves; press and hold on one to pull its
	// surface out under the pointer. All of it runs in the vertex shader, so
	// nothing is re-uploaded to the GPU while it moves.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { glassMesh } from '$lib/three/materials';
	import { sphere, torus, surfaceGeometry } from '$lib/three/surfaces';
	import { PauseIcon, PlayIcon } from '$lib/icons';
	import type * as THREE_NS from 'three';

	const AMOUNT = 0.55;
	let cw = $state(0);
	const narrow = $derived(cw > 0 && cw < 520);
	let kneading = $state(true);
	let api: { wake(): void } | null = null;
	$effect(() => {
		void kneading;
		api?.wake();
	});

	const counts = (tunnels: number, cavities: number) =>
		`<span class="tag">${t('tunnels', 'تونل:')} ${num(tunnels)}&ensp;${t('cavities', 'کاواک:')} ${num(cavities)}</span>`;

	function setup(ctx: SceneContext) {
		const { THREE, scene, label, onFrame, canvas, controls, pick, reducedMotion } = ctx;
		// on narrow plates the torus sits below the sphere instead of beside it
		const at = (k: number): [number, number] => (narrow ? [0, k === 0 ? 2.45 : -2.45] : [k === 0 ? -2.35 : 2.35, 0]);
		const s = glassMesh(surfaceGeometry(sphere(1.35), 96, 64), { opacity: 0.9, grid: [36, 18], gridStrength: 0.2, hue: 0.05, wobble: true });
		const tor = glassMesh(surfaceGeometry(torus(1.35, 0.55), 128, 56), { opacity: 0.9, grid: [48, 18], gridStrength: 0.2, hue: 0.55, wobble: true });
		s.position.set(...at(0), 0);
		tor.position.set(...at(1), 0);
		tor.rotation.x = 0.95;
		scene.add(s, tor);
		label([at(0)[0], at(0)[1] - 2.05, 0], `<span class="tag">${t('sphere', 'کره')}</span>`, { className: 'tag small' });
		label([at(1)[0], at(1)[1] - 2.05, 0], `<span class="tag">${t('torus', 'چنبره')}</span>`, { className: 'tag small' });
		label([at(0)[0], at(0)[1] + 2.05, 0], counts(0, 1), { className: 'small gold' });
		label([at(1)[0], at(1)[1] + 2.05, 0], counts(1, 1), { className: 'small gold' });

		type Shape = { g: THREE_NS.Group; m: THREE_NS.ShaderMaterial; amp: number; max: number };
		const shapes: Shape[] = [
			{ g: s, m: (s.userData.materials as THREE_NS.ShaderMaterial[])[0], amp: 0, max: 0.7 },
			{ g: tor, m: (tor.userData.materials as THREE_NS.ShaderMaterial[])[0], amp: 0, max: 0.42 }
		];
		shapes[0].m.uniforms.uPokeR.value = 0.55;
		shapes[1].m.uniforms.uPokeR.value = 0.42;
		shapes[0].m.uniforms.uWobble.value = AMOUNT * 0.85;
		shapes[1].m.uniforms.uWobble.value = AMOUNT * 0.55;
		// the visible mesh of each glass group, for picking
		const target = (sh: Shape) => sh.g.children[1];

		// ── press and hold on a shape to pull it out under the pointer ──
		let held: Shape | null = null;
		let controlsWere = true;
		const local = new THREE.Vector3();
		const aim = (e: PointerEvent, among: Shape[]) => {
			const hit = pick(e, among.map(target))[0];
			if (!hit) return null;
			const sh = among.find((x) => target(x) === hit.object) ?? null;
			if (sh) sh.m.uniforms.uPoke.value.copy(sh.g.worldToLocal(local.copy(hit.point)));
			return sh;
		};
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			const sh = aim(e, shapes);
			if (!sh) return;
			held = sh;
			wake();
			controlsWere = controls?.enabled ?? false;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = 'grabbing';
		};
		const onMove = (e: PointerEvent) => {
			if (held) aim(e, [held]);
			else if (e.pointerType === 'mouse') canvas.style.cursor = pick(e, shapes.map(target)).length ? 'grab' : '';
		};
		const onUp = () => {
			if (!held) return;
			held = null;
			if (controls) controls.enabled = controlsWere;
			canvas.style.cursor = '';
		};
		// capture phase: runs before OrbitControls, which then finds itself disabled
		canvas.addEventListener('pointerdown', onDown, { capture: true });
		canvas.addEventListener('pointermove', onMove);
		canvas.addEventListener('pointerup', onUp);
		canvas.addEventListener('pointercancel', onUp);

		// render every frame only while something moves
		let time = 0;
		let off: (() => void) | null = null;
		const frame = (_: number, dt: number) => {
			const moving = kneading && !reducedMotion;
			if (moving) {
				time += dt * 0.6;
				s.rotation.y += dt * 0.12;
				tor.rotation.z += dt * 0.1;
			}
			let settled = true;
			for (const sh of shapes) {
				sh.amp += ((held === sh ? sh.max : 0) - sh.amp) * (1 - Math.exp(-dt * 7));
				if (held === sh || sh.amp > 1e-3) settled = false;
				else sh.amp = 0;
				sh.m.uniforms.uPokeAmp.value = sh.amp;
				sh.m.uniforms.uWobbleT.value = time;
			}
			if (!moving && settled) {
				off?.();
				off = null;
			}
		};
		function wake() {
			if (!off) off = onFrame(frame);
		}
		wake();
		api = { wake };

		return {
			dispose() {
				off?.();
				api = null;
				canvas.removeEventListener('pointerdown', onDown, { capture: true });
				canvas.removeEventListener('pointermove', onMove);
				canvas.removeEventListener('pointerup', onUp);
				canvas.removeEventListener('pointercancel', onUp);
			}
		};
	}
</script>

<div bind:clientWidth={cw}>
	<Scene3D
		{setup}
		height={narrow ? 600 : 380}
		camera={narrow ? { position: [0, -0.35, 15.4], target: [0, -0.35, 0], fov: 38 } : { position: [0, 0.6, 9.2], fov: 38 }}
		controls={{ autoRotate: false }}
		label={t(
			'A sphere and a torus being stretched and squeezed into lumpy shapes; the sphere never gains a tunnel and the torus never loses its tunnel',
			'کره و چنبره‌ای که کشیده و فشرده و کج‌وکوله می‌شوند؛ کره هرگز تونلی پیدا نمی‌کند و چنبره هرگز تونلش را از دست نمی‌دهد'
		)}
	/>
</div>
<Controls>
	<Button icon={kneading ? PauseIcon : PlayIcon} onclick={() => (kneading = !kneading)}>{kneading ? t('Pause the kneading', 'توقفِ ورز دادن') : t('Knead again', 'ورز دادنِ دوباره')}</Button>
	<span class="tip ui">{t('Press and hold on a shape to pull it out', 'روی یک شکل فشار دهید و نگه دارید تا بیرون کشیده شود')}</span>
</Controls>

<style>
	.tip {
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
</style>
