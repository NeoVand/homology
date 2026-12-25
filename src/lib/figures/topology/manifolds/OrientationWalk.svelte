<script lang="ts">
	// A two-dimensional creature (the letter F, with a little clock-arrow showing
	// its sense of “anticlockwise”) walks once round the core of a band.
	// On a cylinder it comes home unchanged; on a Möbius band it comes home as
	// its own mirror image. Two laps undo the flip. Play the walk, or take the
	// creature and drag it along the band yourself.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { glowTube, color } from '$lib/three/materials';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { num, t } from '$lib/i18n';
	import { ParamSheet, layeredSheetMesh } from '../gluing/sheet';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';

	type Band = 'cylinder' | 'mobius';
	let band = $state<Band>('mobius');
	let s = $state(0);
	let playing = $state(false);
	let api: { set(b: Band, s: number): void } | null = null;

	const R = 1.7;
	const W = 1.15;
	const TAU = Math.PI * 2;
	const TH0 = Math.PI / 2 + 0.3; // start at the front, facing the viewer
	const PSI = 1.3; // phase of the twist, so that the band faces the viewer at the start
	const GHOST = -0.6; // the ghost waits a little behind the starting line

	// band parametrizations: θ around, w across (|w| ≤ W/2)
	function X(b: Band, th: number, w: number): [number, number, number] {
		if (b === 'cylinder') return [R * Math.cos(th), w, R * Math.sin(th)];
		const r = R + w * Math.cos(th / 2 + PSI);
		return [r * Math.cos(th), w * Math.sin(th / 2 + PSI), r * Math.sin(th)];
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, canvas, controls, pick } = ctx;
		ctx.camera.near = 0.5;
		ctx.camera.far = 60;
		ctx.camera.updateProjectionMatrix();
		// on narrow canvases pull the camera back so the whole band stays in frame
		const unfit = fitCamera(ctx, 1.6, 0.6);
		const bands: Record<Band, InstanceType<typeof THREE.Group>> = { cylinder: new THREE.Group(), mobius: new THREE.Group() };
		for (const b of ['cylinder', 'mobius'] as Band[]) {
			const sheet = new ParamSheet(200, 14);
			sheet.update((u, v, out) => ([out.x, out.y, out.z] = X(b, TAU * u, (v - 0.5) * W)), b === 'cylinder');
			const mesh = layeredSheetMesh(sheet.geometry, { opacity: 0.6, grid: [48, 6], gridStrength: 0.36 });
			mesh.setEdges([{ on: 0 }, { on: 0 }, { on: -1 }, { on: -1 }]);
			ctx.beforeRender(() => bands[b].visible && mesh.arrange(ctx.camera));
			bands[b].add(mesh.group);
			const core = Array.from({ length: 160 }, (_, i) => new THREE.Vector3(...X(b, (TAU * i) / 160, 0)));
			bands[b].add(glowTube(new THREE.CatmullRomCurve3(core, true), { color: 'gold', radius: 0.014, closed: true, segments: 320, intensity: 0.7 }));
			scene.add(bands[b]);
		}

		// the creature: an F plus a counter-clockwise arrow, in its own (forward, across) plane
		function creature(colF: number, colArrow: number, opacity: number) {
			const g = new THREE.Group();
			const sh = new THREE.Shape();
			const F: [number, number][] = [
				[-0.12, -0.24],
				[-0.03, -0.24],
				[-0.03, -0.03],
				[0.09, -0.03],
				[0.09, 0.05],
				[-0.03, 0.05],
				[-0.03, 0.15],
				[0.15, 0.15],
				[0.15, 0.24],
				[-0.12, 0.24]
			];
			sh.moveTo(F[0][0], F[0][1]);
			for (const [x, y] of F.slice(1)) sh.lineTo(x, y);
			sh.closePath();
			const mat = (c: number) =>
				new THREE.MeshBasicMaterial({ color: color(c), transparent: true, opacity, side: THREE.DoubleSide, depthTest: false, depthWrite: false });
			const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(colF));
			f.renderOrder = 20;
			g.add(f);
			// arc arrow (anticlockwise in the creature's plane)
			const arcPts: InstanceType<typeof THREE.Vector3>[] = [];
			for (let i = 0; i <= 40; i++) {
				const a = 0.35 + (i / 40) * 4.6;
				arcPts.push(new THREE.Vector3(0.36 * Math.cos(a), 0.36 * Math.sin(a), 0));
			}
			const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 60, 0.016, 8, false), mat(colArrow));
			arc.renderOrder = 20;
			g.add(arc);
			const end = arcPts[arcPts.length - 1];
			const prev = arcPts[arcPts.length - 3];
			const head = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 12), mat(colArrow));
			head.position.copy(end);
			head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(prev).normalize());
			head.renderOrder = 20;
			g.add(head);
			g.scale.set(-1.35, 1.35, 1.35); // mirrored so that it reads as an F from the viewer's side
			return g;
		}
		const walker = creature(0xf4d79c, 0x5fd6cf, 0.95);
		const ghost = creature(0xfbf6e8, 0xfbf6e8, 0.28);
		scene.add(walker, ghost);

		const T = new THREE.Vector3();
		const A = new THREE.Vector3();
		const N = new THREE.Vector3();
		const P = new THREE.Vector3();
		const M = new THREE.Matrix4();
		const tmp1 = new THREE.Vector3();
		const tmp2 = new THREE.Vector3();
		function place(obj: InstanceType<typeof THREE.Group>, b: Band, th: number) {
			const e = 1e-4;
			P.set(...X(b, th, 0));
			tmp1.set(...X(b, th + e, 0));
			T.copy(tmp1).sub(P).normalize();
			tmp2.set(...X(b, th, e));
			A.copy(tmp2).sub(P).normalize();
			N.crossVectors(T, A).normalize();
			A.crossVectors(N, T).normalize();
			M.makeBasis(T, A, N);
			obj.quaternion.setFromRotationMatrix(M);
			obj.position.copy(P).addScaledVector(N, 0.004);
		}
		let shown: Band = band;
		api = {
			set(b, sv) {
				shown = b;
				bands.cylinder.visible = b === 'cylinder';
				bands.mobius.visible = b === 'mobius';
				place(ghost, b, TH0 + GHOST);
				place(walker, b, TH0 + TAU * sv);
				ctx.invalidate();
			}
		};
		api.set(band, s);

		// ── take the creature and walk it along the band ──
		// Both bands sit over the circle of radius R in the plane y = 0, so the angle
		// round the band is read off where the pointer meets that plane.
		const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
		floor.updateMatrixWorld();
		const angleAt = (e: PointerEvent) => {
			const hit = pick(e, [floor])[0];
			return hit ? Math.atan2(hit.point.z, hit.point.x) : null;
		};
		const wrap = (a: number) => a - TAU * Math.round(a / TAU);
		// pressed on the creature, or on the band right where it stands
		const grabbable = (e: PointerEvent) => {
			const hit = pick(e, [walker, bands[shown]])[0];
			if (!hit) return false;
			let o: InstanceType<typeof THREE.Object3D> | null = hit.object;
			while (o && o !== walker) o = o.parent;
			if (o === walker) return true;
			return Math.abs(wrap(Math.atan2(hit.point.z, hit.point.x) - (TH0 + TAU * s))) < 0.4;
		};
		let dragging = false;
		let last = 0;
		let controlsWere = true;
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0 || playing || !grabbable(e)) return;
			const a = angleAt(e);
			if (a === null) return;
			dragging = true;
			last = a;
			controlsWere = controls?.enabled ?? false;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = 'grabbing';
		};
		const onMove = (e: PointerEvent) => {
			if (!dragging) {
				if (e.pointerType === 'mouse') canvas.style.cursor = !playing && grabbable(e) ? 'grab' : '';
				return;
			}
			const a = angleAt(e);
			if (a === null) return;
			// unwrap, so that the laps add up; settle exactly at home when close
			let v = Math.min(2, Math.max(0, s + wrap(a - last) / TAU));
			if (Math.abs(v - Math.round(v)) < 0.012) v = Math.round(v);
			last = a;
			s = v;
		};
		const onUp = () => {
			if (!dragging) return;
			dragging = false;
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
				unfit();
				api = null;
				floor.geometry.dispose();
				floor.material.dispose();
				canvas.removeEventListener('pointerdown', onDown, { capture: true });
				canvas.removeEventListener('pointermove', onMove);
				canvas.removeEventListener('pointerup', onUp);
				canvas.removeEventListener('pointercancel', onUp);
			}
		};
	}

	$effect(() => {
		const b = band;
		const v = s;
		api?.set(b, v);
	});

	const message = $derived.by(() => {
		const laps = Math.round(s * 100) / 100;
		const home = Math.abs(s - Math.round(s)) < 0.015 && Math.round(s) > 0;
		const part = (x: number) => num(x.toFixed(2)).replace('.', t('.', '٫'));
		if (s < 0.005)
			return t(
				'At the start, just ahead of its faint ghost. Play the walk, or drag the F along the band.',
				'اولِ راه، یک قدم جلوتر از شبحِ کم‌رنگش. پیاده‌روی را پخش کنید، یا F را روی نوار بکشید.'
			);
		if (!home)
			return s < 1
				? t(`The creature has walked ${part(laps)} of the way round.`, `تا حالا ${part(laps)} دور راه رفته.`)
				: t(`Second lap: ${part(laps - 1)} of the way round again.`, `دورِ دوم: ${part(laps - 1)} دورِ دیگر هم رفته.`);
		if (band === 'cylinder')
			return t('Back home, just as it left: the F still matches its ghost.', 'برگشته خانه، همان‌طور که رفته بود: F هنوز با شبحش جور است.');
		return Math.round(s) === 1
			? t(
					'Back home, as its own mirror image: the F is reversed, and its arrow turns the other way from the ghost’s.',
					'برگشته خانه، ولی تصویر آینه‌ایِ خودش شده: F برعکس است و پیکانش خلافِ پیکانِ شبح می‌چرخد.'
				)
			: t('After a second lap the mirror image is undone: home again, unchanged.', 'با دورِ دوم، اثرِ آینه هم از بین رفت: دوباره خانه، مثل روزِ اول.');
	});
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={430}
		camera={{ position: [0, 3.1, 5.4], fov: 40 }}
		controls={{ autoRotate: false }}
		label={t(
			'A flat creature shaped like the letter F, with a circular arrow, walks around a band. On a Möbius band it returns mirror-reversed compared with its faint ghost at the start; on a cylinder it returns unchanged.',
			'موجودی تخت به شکل حرف F، با پیکانی چرخان، دورِ یک نوار راه می‌رود. روی نوار موبیوس وقتی برمی‌گردد، نسبت به شبحِ کم‌رنگی که از او در نقطهٔ شروع مانده آینه‌ای شده است؛ روی استوانه بدون تغییر برمی‌گردد.'
		)}
	/>
	<p class="msg ui" aria-live="polite">{message}</p>
	<Controls>
		<Segmented
			bind:value={band}
			options={[
				{ value: 'cylinder', label: t('Cylinder', 'استوانه') },
				{ value: 'mobius', label: t('Möbius band', 'نوار موبیوس') }
			]}
			label={t('Which band', 'کدام نوار')}
		/>
		<Timeline
			bind:value={s}
			bind:playing
			min={0}
			max={2}
			duration={7.2}
			from={t('start', 'شروع')}
			to={t('two laps', 'دو دور')}
			label={t('The creature’s walk round the band', 'پیاده‌رویِ موجودِ تخت دورِ نوار')}
		/>
	</Controls>
</div>

<style>
	.msg {
		margin: 0;
		padding: 0.6rem 1.2rem;
		font-size: 0.88rem;
		color: var(--ink);
		border-top: 1px solid var(--line-faint);
		min-height: 2.6rem;
	}
	@container figure (max-width: 30rem) {
		.msg {
			min-height: 5.4rem;
		}
	}
</style>
