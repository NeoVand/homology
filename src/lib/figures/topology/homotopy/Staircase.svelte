<script lang="ts">
	// The covering ℝ → S¹ as a spiral staircase above a circle, one storey per
	// turn. A walker climbs and descends (gold) while the shadow on the floor
	// (teal) runs the loop. The gold rail joins the starting step to the walker,
	// so at the end it shows the winding number: how many storeys of rail are left.
	import { isFa, num, t } from '$lib/i18n';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { color, glowPoint, glowTube } from '$lib/three/materials';
	import { DynTube } from '$lib/three/dynTube';
	import { tex } from '$lib/katex/render';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { SurfaceCurve } from '$lib/three/surfaces';
	import { ltr } from './geom';
	import { lifts, type LoopName } from './staircase';

	let which = $state<LoopName>('once');
	let start = $state(0);
	let s = $state(0.68);
	let ww = $state(800);
	let api: { set(which: LoopName, start: number, s: number): void } | null = null;

	const TAU = Math.PI * 2;
	const R = 1.3;
	const RISE = 0.72; // the height of a storey
	const LOW = -2.35; // the staircase is drawn between these storeys (it has no end)
	const HIGH = 3.35;
	const PHASE = -Math.PI / 3; // where the basepoint stands: in front, a little to the right
	const FLOOR = LOW * RISE - 1.0;

	function setup(ctx: SceneContext) {
		const { scene, THREE, container, controls } = ctx;
		if (container.clientWidth < 620) {
			// on a phone the staircase stands a little higher, clear of the buttons in the corner
			ctx.camera.position.y -= 0.42;
			if (controls) {
				controls.target.y -= 0.42;
				controls.update();
				controls.saveState();
			}
		}
		const step = (u: number, target: InstanceType<typeof THREE.Vector3>, r = R) => {
			const a = TAU * u + PHASE;
			return target.set(r * Math.cos(a), RISE * u, -r * Math.sin(a));
		};
		const floor = (u: number, target: InstanceType<typeof THREE.Vector3>, r = R) => {
			step(u, target, r);
			target.y = FLOOR;
			return target;
		};
		// (a SurfaceCurve reads its parameter modulo 1, so the staircase stops just short of it)
		const railLine = new SurfaceCurve((x, _, target) => step(LOW + ((HIGH - LOW) * x) / 0.9999, target), (x) => [0.9999 * x, 0], 0);
		const circle = new SurfaceCurve((x, _, target) => floor(x, target), (x) => [x, 0], 0);
		scene.add(glowTube(railLine, { color: 'blue', radius: 0.016, segments: 520, intensity: 0.75, haloScale: 2.6 }));
		scene.add(glowTube(circle, { color: 'blue', radius: 0.02, closed: true, segments: 180, intensity: 0.85, haloScale: 2.6 }));

		// the steps, twenty-four to a storey, thinning out towards the two ends that are not there
		const p = new THREE.Vector3();
		const q = new THREE.Vector3();
		const pts: number[] = [];
		const cols: number[] = [];
		const tint = color('blue');
		for (let k = Math.ceil(LOW * 24); k <= HIGH * 24; k++) {
			const u = k / 24;
			step(u, p, R - 0.1);
			step(u, q, R + 0.1);
			pts.push(p.x, p.y, p.z, q.x, q.y, q.z);
			const fade = Math.min(1, (u - LOW) / 0.7, (HIGH - u) / 0.7) * 0.55;
			for (let i = 0; i < 2; i++) cols.push(tint.r * fade, tint.g * fade, tint.b * fade);
		}
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
		geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
		scene.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));

		// the whole numbers: all of them stand above the basepoint
		const home = floor(0, new THREE.Vector3());
		const column = new THREE.Line(
			new THREE.BufferGeometry().setFromPoints([home, step(3, new THREE.Vector3()).setY(RISE * 3.2)]),
			new THREE.LineDashedMaterial({ color: color('ivory'), dashSize: 0.07, gapSize: 0.07, transparent: true, opacity: 0.4 })
		);
		column.computeLineDistances();
		scene.add(column);
		for (let n = -2; n <= 3; n++) {
			const at = step(n, new THREE.Vector3());
			scene.add(glowPoint(at.toArray(), { color: 'ivory', size: 0.05, halo: 5 }));
			ctx.label(at.clone().add(new THREE.Vector3(0.25, -0.17, 0)), tex(String(n)), { className: 'small' });
		}
		scene.add(glowPoint(home.toArray(), { color: 'ivory', size: 0.06, halo: 6 }));
		ctx.label(home.clone().add(new THREE.Vector3(0.3, -0.12, 0)), tex('x_0'), { className: 'small' });
		ctx.label([-R * 1.12, RISE * HIGH + 0.02, 0], tex(String.raw`\R`), { className: 'blue' });
		ctx.label([-R * 1.24, FLOOR + 0.05, 0.35], tex('S^1'), { className: 'blue' });

		// the walker, the shadow and what they leave behind
		const N = 220;
		const rail = new DynTube(N, { color: 'gold', radius: 0.036 });
		const trail = new DynTube(N, { color: 'teal', radius: 0.026 });
		scene.add(rail.group, trail.group);
		const walker = glowPoint([0, 0, 0], { color: 'gold', size: 0.09 });
		const shadow = glowPoint([0, 0, 0], { color: 'teal', size: 0.075 });
		scene.add(walker, shadow);
		const plumb = new THREE.Line(
			new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
			new THREE.LineBasicMaterial({ color: color('teal'), transparent: true, opacity: 0.55 })
		);
		plumb.frustumCulled = false;
		scene.add(plumb);

		api = {
			set(which, start, s) {
				const f = lifts[which];
				const u = f(s);
				step(start + u, p);
				walker.position.copy(p);
				floor(start + u, q);
				shadow.position.copy(q);
				const ends = plumb.geometry.getAttribute('position');
				ends.setXYZ(0, p.x, p.y, p.z);
				ends.setXYZ(1, q.x, q.y, q.z);
				ends.needsUpdate = true;
				const moved = Math.abs(u) > 0.004;
				rail.visible = trail.visible = moved;
				if (moved) {
					for (let i = 0; i < N; i++) {
						const x = (u * i) / (N - 1);
						step(start + x, p).toArray(rail.points, i * 3);
						// the second turn of the shadow runs just outside the first
						floor(start + x, q, R + 0.09 * Math.max(0, Math.abs(x) - 0.92)).toArray(trail.points, i * 3);
					}
					rail.update();
					trail.update();
				}
				ctx.invalidate();
			}
		};
		api.set(which, start, s);
		return { dispose: () => (api = null) };
	}

	$effect(() => {
		const [w, n, x] = [which, start, s];
		api?.set(w, n, x);
	});

	const ended = $derived(s > 0.995);
	const change = $derived(Math.round(lifts[which](1)) || 0);
	const storey = $derived(start + lifts[which](s));
	const dec = (v: number) => {
		const x = Math.abs(v).toFixed(2);
		return ltr((v < -0.004 ? '−' : '') + num(isFa() ? x.replace('.', '٫') : x));
	};
</script>

<div class="wrap" bind:clientWidth={ww}>
	<Scene3D
		{setup}
		height={ww < 620 ? 520 : 510}
		camera={{ position: [0, 5.1, 14.6], target: [0, -0.1, 0], fov: 23.5 }}
		controls={{ autoRotate: false }}
		label={t(
			'A spiral staircase standing above a circle, one storey per turn. A gold walker moves on the staircase, and its teal shadow on the circle below runs the loop.',
			'پلکانی مارپیچ بالای یک دایره، هر دور یک طبقه. رهروی طلایی روی پلکان می‌رود و سایهٔ فیروزه‌ای‌اش روی دایرهٔ پایین طوقه را می‌پیماید.'
		)}
	/>
	<p class="readout ui" aria-live="polite">
		{#if ended}
			{#if isFa()}
				سایه به خانه برگشته است، پس رهرو روی یک عدد صحیح ایستاده. از طبقهٔ {num(start)} راه افتاد و به طبقهٔ {num(start + change)} رسید:
				<strong>عدد پیچش <TeX tex={String(change)} /></strong>.
			{:else}
				The shadow is home, so the walker stands on a whole number. From storey {num(start)} to storey {num(start + change)}:
				<strong>winding number <TeX tex={String(change)} /></strong>.
			{/if}
		{:else}
			{t('The walker is at height', 'رهرو در ارتفاع')} <strong class="nums">{dec(storey)}</strong>{t(
				'; the shadow is still under way on the circle.',
				' است و سایه‌اش هنوز روی دایره در راه.'
			)}
		{/if}
	</p>
	<Controls>
		<Timeline bind:value={s} duration={3.6} from="s = 0" to="s = 1" label={t('Time along the loop', 'زمان در طول طوقه')} />
		<Segmented
			bind:value={which}
			label={t('Which loop the shadow runs', 'سایه کدام طوقه را می‌پیماید')}
			options={[
				{ value: 'once', label: t('Once round', 'یک دور') },
				{ value: 'twice', label: t('Twice', 'دو دور') },
				{ value: 'back', label: t('Backwards', 'وارونه') },
				{ value: 'wander', label: t('To and fro', 'رفت و برگشت') }
			]}
		/>
		<Stepper bind:value={start} min={-1} max={1} label={t('starting storey', 'طبقهٔ شروع')} />
	</Controls>
</div>

<style>
	.readout {
		min-height: 2.6rem;
		margin: 0;
		padding: 0.2rem 1.25rem 0.7rem;
		font-size: 0.88rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	.readout strong {
		color: var(--gold-bright);
		font-weight: 600;
	}
</style>
