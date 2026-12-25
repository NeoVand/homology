<script lang="ts">
	// The boundary of a Möbius band is one circle that runs twice around the core.
	// A bead walks along the boundary (play it, or drag the bead); its shadow on
	// the core goes around twice.
	import { onMount } from 'svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { glassMesh, glowTube, glowPoint, color } from '$lib/three/materials';
	import { mobius, surfaceGeometry, SurfaceCurve } from '$lib/three/surfaces';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { num, t } from '$lib/i18n';
	import { fitCamera, isNarrow } from '../invariance/three-fit';
	import { FnCurve } from '../invariance/curves';
	import type * as THREE_NS from 'three';

	let p = $state(0.3); // position along the boundary, 0 → 1 is the whole boundary
	let playing = $state(false);
	let narrow = $state(false);
	onMount(() => {
		narrow = isNarrow();
	});
	let api: { setP(v: number): void } | null = null;

	const R = 1.5;
	const WIDTH = 1.0;
	const TAU = Math.PI * 2;
	const turns = $derived(2 * p);

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label, canvas, controls, project } = ctx;
		const unfit = fitCamera(ctx, 1.5);
		const f = mobius(R, WIDTH);
		scene.add(glassMesh(surfaceGeometry(f, 200, 16), { opacity: 0.5, grid: [40, 6], gridStrength: 0.22 }));
		// the core: v = 1/2, once around
		scene.add(glowTube(new SurfaceCurve(f, (s) => [s, 0.5], 0), { color: 'gold', closed: true, radius: 0.024 }));
		// the boundary: v = 0 for one lap, then v = 1 for the next — a single closed curve
		const edge = (s: number): [number, number] => (s < 0.5 ? [2 * s, 0] : [2 * s - 1, 1]);
		const boundaryPoint = (s: number, out: THREE_NS.Vector3) => {
			const [u, v] = edge(((s % 1) + 1) % 1);
			f(u, v, out);
			return out;
		};
		scene.add(glowTube(new FnCurve(boundaryPoint), { color: 'teal', closed: true, radius: 0.02, segments: 400 }));
		const bead = glowPoint([0, 0, 0], { color: 'ivory', size: 0.065 });
		const shadow = glowPoint([0, 0, 0], { color: 'gold', size: 0.06, halo: 10 });
		scene.add(bead, shadow);
		const rung = new THREE.Line(
			new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
			new THREE.LineBasicMaterial({ color: color(0xfbf6e8), transparent: true, opacity: 0.6 })
		);
		scene.add(rung);
		const q = new THREE.Vector3();
		f(0.75, 0.5, q);
		label(q.clone().add(new THREE.Vector3(0, 0.32, -0.1)), t('core', 'دایرهٔ مرکزی'), { className: 'gold small' });
		f(0.4, 1, q);
		label(q.clone().multiplyScalar(1.22).add(new THREE.Vector3(0, 0.15, 0)), t('boundary', 'مرز'), { className: 'teal small' });

		const a = new THREE.Vector3();
		const b = new THREE.Vector3();
		const pos = rung.geometry.attributes.position as THREE_NS.BufferAttribute;
		function setP(s: number) {
			boundaryPoint(s, a);
			const [u] = edge(((s % 1) + 1) % 1);
			f(u, 0.5, b);
			bead.position.copy(a);
			shadow.position.copy(b);
			pos.setXYZ(0, a.x, a.y, a.z);
			pos.setXYZ(1, b.x, b.y, b.z);
			pos.needsUpdate = true;
			invalidate();
		}
		setP(p);
		api = { setP };

		// ── drag the bead along the boundary ──
		let dragging = false;
		let controlsWere = true;
		const near = new THREE.Vector3();
		const pointer = (e: PointerEvent) => {
			const r = canvas.getBoundingClientRect();
			return [e.clientX - r.left, e.clientY - r.top];
		};
		const onBead = (e: PointerEvent) => {
			const [x, y] = pointer(e);
			const s = project(bead.position);
			return !s.behind && Math.hypot(s.x - x, s.y - y) < 20;
		};
		// the canvas already shows a grab cursor for orbiting, so the bead also swells
		let hot = false;
		const heat = (on: boolean) => {
			if (on === hot) return;
			hot = on;
			bead.scale.setScalar(on ? 1.45 : 1);
			invalidate();
		};
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0 || playing || !onBead(e)) return;
			dragging = true;
			controlsWere = controls?.enabled ?? false;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = 'grabbing';
			heat(true);
		};
		const onMove = (e: PointerEvent) => {
			if (!dragging) {
				if (e.pointerType !== 'mouse') return;
				const over = !playing && onBead(e);
				canvas.style.cursor = over ? 'grab' : '';
				heat(over);
				return;
			}
			// look only near the current position, so the bead never jumps to another
			// stretch of the boundary that happens to cross it on screen
			const [x, y] = pointer(e);
			let best = p;
			let bestD = Infinity;
			for (let i = -60; i <= 60; i++) {
				const at = Math.min(1, Math.max(0, p + i * 0.001));
				const s = project(boundaryPoint(at, near));
				const d = (s.x - x) ** 2 + (s.y - y) ** 2;
				if (d < bestD) {
					bestD = d;
					best = at;
				}
			}
			p = best;
		};
		const onUp = () => {
			if (!dragging) return;
			dragging = false;
			if (controls) controls.enabled = controlsWere;
			canvas.style.cursor = '';
			heat(false);
		};
		// capture phase: runs before OrbitControls, which then finds itself disabled
		canvas.addEventListener('pointerdown', onDown, { capture: true });
		canvas.addEventListener('pointermove', onMove);
		canvas.addEventListener('pointerup', onUp);
		canvas.addEventListener('pointercancel', onUp);
		return {
			dispose: () => {
				unfit();
				api = null;
				canvas.removeEventListener('pointerdown', onDown, { capture: true });
				canvas.removeEventListener('pointermove', onMove);
				canvas.removeEventListener('pointerup', onUp);
				canvas.removeEventListener('pointercancel', onUp);
			}
		};
	}
	$effect(() => {
		// read the state first: `api?.f(x)` would skip reading x while api is null,
		// and the effect would then never re-run
		const v = p;
		api?.setP(v);
	});
</script>

<Scene3D
	{setup}
	height={narrow ? 320 : 400}
	animate
	controls={{ autoRotate: false }}
	camera={{ position: [0, 3.3, 4.4], target: [0, -0.1, 0] }}
	label={t(
		'A Möbius band with its gold core circle and teal boundary; a bead on the boundary drags its shadow around the core twice',
		'نوار موبیوسی با دایرهٔ مرکزی طلایی و مرز فیروزه‌ای؛ سایهٔ مهره‌ای که روی مرز می‌رود دو بار دایرهٔ مرکزی را دور می‌زند'
	)}
/>
<Controls>
	<Timeline bind:value={p} bind:playing from={t('start', 'آغاز')} to={t('one lap', 'یک دور')} label={t('Walking once along the boundary', 'یک دور کامل روی مرز')} duration={9} />
	<span class="eq ui">{t('turns around the core:', 'تعداد دورها به گرد دایرهٔ مرکزی:')} <b>{num(turns.toFixed(2)).replace('.', t('.', '٫'))}</b></span>
</Controls>

<style>
	.eq {
		color: var(--gold-bright);
		font-size: 0.86rem;
		min-width: 13rem;
	}
	.eq b {
		font-variant-numeric: tabular-nums;
	}
</style>
