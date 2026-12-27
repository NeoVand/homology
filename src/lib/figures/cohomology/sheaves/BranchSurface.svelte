<script lang="ts">
	// Figure: following a branch of √z or log z around the puncture.
	// A walker circles the origin in the base plane; above it, its value is
	// tracked continuously on the "Riemann surface" of the function — the
	// surface on which the many-valued function becomes single-valued. The
	// walker can also be dragged by hand: its foot in the base plane sets both
	// the angle walked and the distance from 0.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glassMesh, glowPoint, glowTube, growTube, color } from '$lib/three/materials';
	import { surfaceGeometry, type SurfaceFn } from '$lib/three/surfaces';
	import type * as THREE_NS from 'three';
	import { fmt } from './svgutil';
	import { isFa, isolateMath, num, t } from '$lib/i18n';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';

	type Mode = 'sqrt' | 'log';
	let mode = $state<Mode>('sqrt');
	let angle = $state(0); // angle travelled, radians, 0 … 4π
	let rho = $state(1.5);

	const TAU = Math.PI * 2;
	const RMAX = 2.3;
	const BASE = -2.2; // height of the base plane
	const S = 1.12; // vertical scale of Re √z
	const K = 3.1 / (2 * TAU); // helicoid rise per radian (two turns ≈ 3.1 units)
	const LOG0 = -1.45; // helicoid height at θ = 0
	const RHO_MIN = 0.6;
	const RHO_MAX = 2.1;

	const hSqrt = (r: number, th: number) => S * Math.sqrt(r) * Math.cos(th / 2);
	const hLog = (th: number) => LOG0 + K * th;

	let api: { update(): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label, canvas, camera, controls, project } = ctx;
		// phones: pull the camera back so both sheets stay in the frame
		const unfit = fitCamera(ctx, 1.6);
		const groupSqrt = new THREE.Group();
		const groupLog = new THREE.Group();
		scene.add(groupSqrt, groupLog);

		// base plane: a soft disk with polar grid lines
		const baseFn: SurfaceFn = (u, v, tt) => tt.set(RMAX * 1.08 * v * Math.cos(TAU * u), BASE, -RMAX * 1.08 * v * Math.sin(TAU * u));
		const base = glassMesh(surfaceGeometry(baseFn, 96, 16), { opacity: 0.3, grid: [24, 8], gridStrength: 0.45, tint: 'blue', tintMix: 0.7, brightness: 0.75, rim: 0.2 });
		scene.add(base);

		// the puncture: a rose axis through the origin
		const axis = glowTube(new THREE.LineCurve3(new THREE.Vector3(0, BASE, 0), new THREE.Vector3(0, 1.75, 0)), {
			color: 'rose',
			radius: 0.012,
			segments: 1,
			intensity: 0.8
		});
		scene.add(axis, glowPoint([0, BASE, 0], { color: 'rose', size: 0.05 }));
		label([0, BASE - 0.22, 0], '0', { className: 'rose small' });

		// √z: two sheets, θ ∈ [0, 2π] and [2π, 4π], height Re √z
		const sheet = (k: number): SurfaceFn => (u, v, tt) => {
			const th = TAU * (k + u);
			const r = 0.04 + (RMAX - 0.04) * v;
			tt.set(r * Math.cos(th), hSqrt(r, th), -r * Math.sin(th));
		};
		const s1 = glassMesh(surfaceGeometry(sheet(0), 160, 36), { opacity: 0.5, grid: [24, 9], gridStrength: 0.16, tint: 'violet', tintMix: 0.8, brightness: 1, inner: { brightness: 0.85, tint: 'violet', tintMix: 0.8 } });
		const s2 = glassMesh(surfaceGeometry(sheet(1), 160, 36), { opacity: 0.5, grid: [24, 9], gridStrength: 0.16, tint: 'teal', tintMix: 0.8, hue: 0.3, brightness: 0.95, inner: { brightness: 0.8, tint: 'teal', tintMix: 0.8 } });
		groupSqrt.add(s1, s2);
		// where the two sheets pass through each other in this 3D picture (the negative real axis)
		const cross = glowTube(new THREE.LineCurve3(new THREE.Vector3(-0.04, 0, 0), new THREE.Vector3(-RMAX, 0, 0)), {
			color: 'ivory',
			radius: 0.006,
			segments: 1,
			intensity: 0.5,
			halo: false
		});
		groupSqrt.add(cross);

		// log z: a helicoid, height = Im log z = θ
		const heli: SurfaceFn = (u, v, tt) => {
			const th = 2 * TAU * u;
			const r = 0.04 + (RMAX - 0.04) * v;
			tt.set(r * Math.cos(th), hLog(th), -r * Math.sin(th));
		};
		const h1 = glassMesh(surfaceGeometry(heli, 240, 32), { opacity: 0.62, grid: [48, 9], tint: 'violet', tintMix: 0.35, brightness: 0.95 });
		groupLog.add(h1);

		// the walker and its lift
		const foot = glowPoint([rho, BASE, 0], { color: 'gold', size: 0.05 });
		const lift = glowPoint([rho, 0, 0], { color: 'gold', size: 0.075, halo: 10 });
		const start = glowPoint([rho, 0, 0], { color: 'ivory', size: 0.045 });
		scene.add(foot, lift, start);
		const stemGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
		const stem = new THREE.Line(
			stemGeo,
			new THREE.LineDashedMaterial({ color: color(0xf2d08f), dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0.7 })
		);
		scene.add(stem);

		const SEG = 320;
		let trail: THREE_NS.Group | null = null;
		let baseTrail: THREE_NS.Group | null = null;
		let builtFor = '';
		function buildTrails() {
			const key = `${mode}:${rho.toFixed(3)}`;
			if (key === builtFor) return;
			builtFor = key;
			for (const g of [trail, baseTrail]) {
				if (!g) continue;
				scene.remove(g);
				g.traverse((o) => {
					const m = o as THREE_NS.Mesh;
					m.geometry?.dispose();
					(m.material as THREE_NS.Material | undefined)?.dispose?.();
				});
			}
			const pts: THREE_NS.Vector3[] = [];
			const bpts: THREE_NS.Vector3[] = [];
			for (let i = 0; i <= SEG; i++) {
				const th = (2 * TAU * i) / SEG;
				const y = mode === 'sqrt' ? hSqrt(rho, th) : hLog(th);
				pts.push(new THREE.Vector3(rho * Math.cos(th), y + 0.012, -rho * Math.sin(th)));
				bpts.push(new THREE.Vector3(rho * Math.cos(th), BASE + 0.01, -rho * Math.sin(th)));
			}
			trail = glowTube(new THREE.CatmullRomCurve3(pts), { color: 'gold', radius: 0.022, segments: SEG, radialSegments: 8 });
			baseTrail = glowTube(new THREE.CatmullRomCurve3(bpts), { color: 'gold', radius: 0.012, segments: SEG, radialSegments: 6, intensity: 0.7 });
			scene.add(trail, baseTrail);
		}

		const lblStart = label([rho, 0, 0], t('start', 'شروع'), { className: 'small' });
		const lblSheet = label([0, 0, 0], '', { className: 'gold small' });

		api = {
			update() {
				groupSqrt.visible = mode === 'sqrt';
				groupLog.visible = mode === 'log';
				buildTrails();
				const th = angle;
				const y = mode === 'sqrt' ? hSqrt(rho, th) : hLog(th);
				const y0 = mode === 'sqrt' ? hSqrt(rho, 0) : hLog(0);
				foot.position.set(rho * Math.cos(th), BASE, -rho * Math.sin(th));
				lift.position.set(rho * Math.cos(th), y, -rho * Math.sin(th));
				start.position.set(rho, y0, 0);
				lblStart.position.set(rho + 0.42, y0 - 0.17, 0);
				const p = stemGeo.attributes.position as THREE_NS.BufferAttribute;
				p.setXYZ(0, foot.position.x, BASE, foot.position.z);
				p.setXYZ(1, lift.position.x, y, lift.position.z);
				p.needsUpdate = true;
				stem.computeLineDistances();
				for (const g of [trail, baseTrail]) if (g) growTube(g, th / (2 * TAU));
				const lap = th < TAU - 1e-6 ? 1 : 2;
				// further out than the trail, which stays at the walker's distance: in the picture that is lower on
				// the near side and higher on the far side
				const towards = (lift.position.x * camera.position.x + lift.position.z * camera.position.z) / (rho * Math.hypot(camera.position.x, camera.position.z));
				// (next to the start, whose own label is below it, straight above the walker)
				const away = Math.min(1, (mode === 'sqrt' ? Math.min(th, 2 * TAU - th) : th) / 0.9);
				const k = away * away * (3 - 2 * away);
				const out = 1 + (0.05 + 0.4 * k) / rho;
				lblSheet.position.set(lift.position.x * out, y + 0.36 * (1 - k) - 0.24 * towards * k, lift.position.z * out);
				lblSheet.set(mode === 'sqrt' ? t(`sheet ${lap}`, `برگ ${num(lap)}`) : t(`turn ${lap}`, `دور ${num(lap)}`));
				invalidate();
			}
		};
		api.update();

		// ── walk by hand: drag the foot (angle and distance) or the lifted point (angle) ──
		const ray = new THREE.Raycaster();
		const ndc = new THREE.Vector2();
		const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
		const hit = new THREE.Vector3();
		const onPlane = (e: PointerEvent, y: number) => {
			const r = canvas.getBoundingClientRect();
			ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
			ray.setFromCamera(ndc, camera);
			plane.constant = -y;
			return ray.ray.intersectPlane(plane, hit);
		};
		const near = (e: PointerEvent, p: THREE_NS.Vector3) => {
			const r = canvas.getBoundingClientRect();
			const s = project(p);
			return Math.hypot(s.x - (e.clientX - r.left), s.y - (e.clientY - r.top)) < 18;
		};
		const grabbable = (e: PointerEvent) => (near(e, foot.position) ? 'foot' : near(e, lift.position) ? 'lift' : null);
		let held: 'foot' | 'lift' | null = null;
		let lastAngle = 0;
		let controlsWere = true;
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			held = grabbable(e);
			if (!held) return;
			lastAngle = angle;
			controlsWere = controls?.enabled ?? false;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = 'grabbing';
		};
		const onMove = (e: PointerEvent) => {
			if (!held) {
				if (e.pointerType === 'mouse') canvas.style.cursor = grabbable(e) ? 'grab' : '';
				return;
			}
			const q = onPlane(e, held === 'foot' ? BASE : lift.position.y);
			if (!q) return;
			const a = Math.atan2(-q.z, q.x);
			// follow the angle continuously, as the walker does, between the start and two full turns
			const d = a - lastAngle - TAU * Math.round((a - lastAngle) / TAU);
			const next = Math.max(0, Math.min(2 * TAU, angle + d));
			lastAngle += next - angle;
			angle = next;
			if (held === 'foot') rho = Math.max(RHO_MIN, Math.min(RHO_MAX, Math.hypot(q.x, q.z)));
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
		return {
			dispose() {
				api = null;
				unfit();
				canvas.removeEventListener('pointerdown', onDown, { capture: true });
				canvas.removeEventListener('pointermove', onMove);
				canvas.removeEventListener('pointerup', onUp);
				canvas.removeEventListener('pointercancel', onUp);
			}
		};
	}

	// the keyboard way to change the distance from 0
	function keyRho(e: KeyboardEvent) {
		const k = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[e.key];
		if (!k) return;
		e.preventDefault();
		rho = Math.max(RHO_MIN, Math.min(RHO_MAX, rho + (e.shiftKey ? 0.1 : 0.02) * k));
	}

	$effect(() => {
		void mode;
		void angle;
		void rho;
		api?.update();
	});

	// readouts
	const sq = $derived([Math.sqrt(rho) * Math.cos(angle / 2), Math.sqrt(rho) * Math.sin(angle / 2)]);
	const tx = (v: number) => fmt(v).replace('−', '-');
	const deg = $derived(Math.round((angle * 180) / Math.PI));
</script>

<div class="stage">
	<Scene3D
		{setup}
		height={460}
		camera={{ position: [5.2, 2.95, 5.84], target: [0, -0.72, 0], fov: 38 }}
		controls={{ autoRotate: false }}
		label={t(
			'A point walks around the origin of the plane; it can be dragged by hand. Above it, the value of the square root (two crossing sheets) or of the logarithm (a spiral ramp) is followed continuously; after one full turn the point is back where it started but its value is not.',
			'نقطه‌ای دورِ مبدأِ صفحه راه می‌رود؛ خودتان هم می‌توانید آن را بکشید. بالای سرش مقدارِ ریشهٔ دوم (دو برگ که از هم رد می‌شوند) یا لگاریتم (یک سراشیبیِ مارپیچ) پیوسته دنبال می‌شود. بعد از یک دورِ کامل نقطه سر جای اولش است ولی مقدارش نه.'
		)}
	/>
	<div
		class="keys"
		role="slider"
		tabindex="0"
		aria-label={t('Distance of the walker from 0: arrow keys change it', 'فاصلهٔ رهگذر از ۰: با کلیدهای جهت‌دار عوضش کنید')}
		aria-valuemin={RHO_MIN}
		aria-valuemax={RHO_MAX}
		aria-valuenow={rho}
		aria-valuetext={num(rho.toFixed(2))}
		onkeydown={keyRho}
	></div>
</div>

<div class="readout ui">
	<div class="dial">
		<svg viewBox="-60 -60 120 120" width="110" height="110" aria-hidden="true">
			<circle r="44" fill="none" stroke="rgba(216,178,110,0.25)" />
			<line x1="-52" y1="0" x2="52" y2="0" stroke="rgba(235,229,213,0.15)" />
			<line x1="0" y1="-52" x2="0" y2="52" stroke="rgba(235,229,213,0.15)" />
			{#if mode === 'sqrt'}
				<line x1="0" y1="0" x2={44 * Math.cos(0)} y2="0" stroke="rgba(251,246,232,0.35)" stroke-width="2" stroke-dasharray="3 3" />
				<line
					x1="0"
					y1="0"
					x2={44 * Math.cos(angle / 2)}
					y2={-44 * Math.sin(angle / 2)}
					stroke="var(--gold-bright)"
					stroke-width="3"
					marker-end="url(#bs-arrow)"
				/>
			{:else}
				<line x1="0" y1="0" x2={44 * Math.cos(angle)} y2={-44 * Math.sin(angle)} stroke="var(--gold-bright)" stroke-width="3" marker-end="url(#bs-arrow)" />
			{/if}
			<defs>
				<marker id="bs-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
					<path d="M0,1 L10,5 L0,9 z" fill="#f4d79c" />
				</marker>
			</defs>
		</svg>
		<span class="cap">{mode === 'sqrt' ? t('the value', 'مقدار') : t('the angle', 'زاویهٔ')} <TeX tex={mode === 'sqrt' ? '\\sqrt z' : '\\theta'} /></span>
	</div>
	<div class="nums-col">
		<div>
			<span class="k">{t('walked', 'راهِ رفته')}</span> <span class="nums v">{t(`${deg}°`, `${num(deg)} درجه`)}</span>
			{#if deg >= 360}<span class="past">{deg === 360 ? t('one full turn', 'یک دور کامل') : deg === 720 ? t('two full turns', 'دو دور کامل') : t('past one full turn', 'بیش از یک دور کامل')}</span>{/if}
		</div>
		{#if mode === 'sqrt'}
			<div>
				<span class="k">{t('value', 'مقدار')}</span>
				<TeX tex={`\\sqrt{z} = ${tx(sq[0])} ${sq[1] < -0.005 ? '-' : '+'} ${tx(Math.abs(sq[1]))}\\,i`} />
			</div>
			<div class="note">
				{#if deg < 355}
					{t('Back at the start after 360°, the arrow will have turned only half a turn.', 'بعد از ۳۶۰ درجه که به نقطهٔ شروع برگردید، پیکان فقط نیم‌دور چرخیده است.')}
				{:else if deg < 365}
					{t('Back where we started, but the value is now the negative of the starting value.', 'برگشتیم سر جای اول، ولی مقدار حالا قرینهٔ مقدارِ اولش است.')}
				{:else if deg < 715}
					{t('On the second sheet. One more turn will bring the original value back.', 'حالا روی برگِ دومیم. با یک دورِ دیگر مقدارِ اول برمی‌گردد.')}
				{:else}
					{t('Two full turns: the original square root again.', 'دو دورِ کامل: باز هم همان ریشهٔ اول.')}
				{/if}
			</div>
		{:else}
			<div>
				<span class="k">{t('value', 'مقدار')}</span>
				<TeX tex={`\\log z = \\ln ${tx(rho)} + ${tx(angle)}\\,i`} />
			</div>
			<div class="note">
				{#if isFa()}
					هر دورِ کامل <TeX tex={'2\\pi i'} /> به لگاریتم اضافه می‌کند. این سراشیبی هیچ‌وقت به خودش نمی‌رسد.
				{:else}
					Every full turn adds <TeX tex={'2\\pi i'} /> to the logarithm: the ramp never closes up.
				{/if}
			</div>
		{/if}
	</div>
</div>

<Controls>
	<Segmented
		bind:value={mode}
		options={[
			{ value: 'sqrt', label: t('√z', isolateMath('√z')) },
			{ value: 'log', label: 'log z' }
		]}
		label={t('Function', 'تابع')}
	/>
	<Timeline bind:value={angle} min={0} max={2 * TAU} duration={10} from={t('start', 'شروع')} to={t('two turns', 'دو دور')} label={t('Walking twice around 0', 'دو دور گشتن دورِ ۰')} />
</Controls>

<style>
	.stage {
		position: relative;
	}
	.keys {
		position: absolute;
		inset: 0;
		pointer-events: none;
		outline: none;
	}
	.keys:focus-visible {
		outline: 2px solid var(--gold-bright);
		outline-offset: -4px;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.4rem;
		align-items: center;
		padding: 0.5rem 1.2rem 0.6rem;
		font-size: 0.84rem;
	}
	.dial {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.1rem;
	}
	.cap {
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.nums-col {
		display: grid;
		gap: 0.3rem;
		flex: 1;
		min-width: 14rem;
	}
	.k {
		color: var(--ink-dim);
		margin-inline-end: 0.4rem;
	}
	.v {
		color: var(--gold-bright);
		font-weight: 600;
	}
	.past {
		margin-inline-start: 0.5rem;
		color: var(--rose);
	}
	.note {
		color: var(--ink-dim);
		line-height: 1.5;
	}
</style>
