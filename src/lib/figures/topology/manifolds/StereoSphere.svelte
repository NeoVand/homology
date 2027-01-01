<script lang="ts">
	// Stereographic projection of the sphere, opened up: every point slides along
	// its ray from the north pole until it lies in the plane of the equator. The
	// lower half ends up inside the unit circle, the upper half outside, and the
	// equator does not move. Drag the point P, or play the opening.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { depthOf, Laid } from '$lib/three/lay';
	import { glowPoint, color } from '$lib/three/materials';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import { isFa, t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { DynamicTube, ParamSheet, ease, layeredSheetMesh, type P3 } from '../gluing/sheet';
	import { stereoInverse, stereoSlide, type V3 } from './charts';

	const R = 1.35; // the unit sphere, drawn
	const REACH = 3.3; // how much of the plane fits in the picture
	/** P by its image in the plane */
	let q = $state<[number, number]>([-1.05, -1.25]);
	let k = $state(0);
	let api: { set(q: [number, number], k: number): void } | null = null;

	const P = $derived(stereoInverse(q[0], q[1]));
	const s2 = $derived(q[0] * q[0] + q[1] * q[1]);

	// the book’s (x, y, z), z up → three.js
	const place = (p: V3, out: P3) => {
		out.x = R * p[0];
		out.y = R * p[2];
		out.z = -R * p[1];
	};

	function setup(ctx: SceneContext) {
		const { scene, THREE, canvas, camera, controls } = ctx;
		camera.near = 0.3;
		camera.far = 80;
		camera.updateProjectionMatrix();
		const unfit = fitCamera(ctx, 1.5, 0.5);

		const sheet = new ParamSheet(144, 72);
		// v is the angle from the south pole; as the sheet opens, more of the cap round N leaves the picture
		const outer = (kk: number) => 2 * Math.atan(14 + (REACH - 14) * ease(Math.min(1, kk * 1.6)));
		let top = outer(0);
		const point = (u: number, v: number, kk: number, out: P3) => {
			const rho = Math.tan((v * top) / 2);
			const a = 2 * Math.PI * u;
			place(stereoSlide(rho * Math.cos(a), rho * Math.sin(a), kk), out);
		};
		const mesh = layeredSheetMesh(sheet.geometry, { opacity: 0.6, grid: [24, 12], gridStrength: 0.42 });
		mesh.setUniform('uW4', 0.85);
		ctx.beforeRender(() => mesh.arrange(camera));
		scene.add(mesh.group, depthOf(sheet.geometry, 9.1, true));

		// the plane of the equator, waiting: rings and spokes, faint
		const lines: number[] = [];
		const seg = (a: [number, number], b: [number, number]) => lines.push(R * a[0], 0, -R * a[1], R * b[0], 0, -R * b[1]);
		const polar = (r: number, a: number): [number, number] => [r * Math.cos(a), r * Math.sin(a)];
		for (const r of [2, 3]) for (let i = 0; i < 96; i++) seg(polar(r, (i * Math.PI) / 48), polar(r, ((i + 1) * Math.PI) / 48));
		for (let i = 0; i < 12; i++) seg(polar(1, (i * Math.PI) / 6), polar(REACH, (i * Math.PI) / 6));
		const floorGeo = new THREE.BufferGeometry();
		floorGeo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
		const floorMat = new THREE.LineBasicMaterial({ color: color(0xebe5d5), transparent: true, opacity: 0.16, depthWrite: false });
		scene.add(new THREE.LineSegments(floorGeo, floorMat));
		// the equator stays where it is, but the sheet that it lies in opens
		const equator = new Laid({ color: 'blue', width: 0.01, n: 200, order: 9.2 });
		scene.add(equator.group);

		// N, P, the image of P and the ray
		const north = glowPoint([0, R, 0], { color: 'gold', size: 0.05 });
		const dot = glowPoint([0, 0, 0], { color: 'violet', size: 0.065 });
		const image = glowPoint([0, 0, 0], { color: 'gold', size: 0.06 });
		scene.add(north, dot, image);
		const ray = new DynamicTube({ segments: 24, radial: 6, radius: 0.011, color: 'gold', halo: false });
		scene.add(ray.group);
		const buf = new Float32Array(3 * 25);
		ctx.label([0, R + 0.2, 0], tex('N'), { className: 'gold' });
		const nameP = ctx.label([0, 0, 0], `<span style="color:#d3caff">${tex('P')}</span>`);
		const nameQ = ctx.label([0, 0, 0], tex('\\varphi_N(P)'), { className: 'gold' });

		const A = new THREE.Vector3();
		const B = new THREE.Vector3();
		let drawn = -1;
		api = {
			set(qq, kk) {
				const e = ease(kk);
				if (e !== drawn) {
					drawn = e;
					top = outer(kk);
					sheet.update((u, v, out) => point(u, v, e, out), true);
					// parallels and meridians every 15°, whatever part of the sphere is drawn
					sheet.setUV((u, v) => [u, (v * top) / Math.PI]);
					sheet.setW((_u, v) => -Math.cos(v * top));
					equator.lay(
						(u, v, out) => {
							point(u, v, e, out);
							return out;
						},
						(x) => [x, Math.PI / 2 / top],
						{ hidden: 1.5 }
					);
				}
				place(stereoSlide(qq[0], qq[1], e), A);
				dot.position.copy(A);
				B.set(R * qq[0], 0, -R * qq[1]);
				image.position.copy(B);
				// the ray ends at the farther of P and its image (they lie on the same ray)
				const end = A.y < 0 ? A : B;
				for (let i = 0; i <= 24; i++) {
					const x = i / 24;
					buf[3 * i] = end.x * x;
					buf[3 * i + 1] = R + (end.y - R) * x;
					buf[3 * i + 2] = end.z * x;
				}
				ray.update(buf);
				nameP.position.set(A.x, A.y + 0.2, A.z);
				nameP.show(e < 0.93);
				nameQ.position.set(B.x, -0.2, B.z);
				ctx.invalidate();
			}
		};
		api.set(q, k);

		// ── drag P over the glass ──
		const place2D = new THREE.Vector3();
		const nearP = (e: PointerEvent) => {
			const s = ctx.project(place2D.copy(dot.position));
			const box = canvas.getBoundingClientRect();
			return Math.hypot(e.clientX - box.left - s.x, e.clientY - box.top - s.y) < (e.pointerType === 'touch' ? 30 : 18);
		};
		const moveTo = (e: PointerEvent) => {
			const hit = ctx.pick(e, [mesh.group])[0];
			if (!hit?.face) return;
			// read the angle and the latitude back from the mesh: uv = (u, angle from S / π)
			const uv = hit.uv!;
			const rho = Math.min(REACH - 0.15, Math.tan((uv.y * Math.PI) / 2));
			const a = 2 * Math.PI * uv.x;
			q = [rho * Math.cos(a), rho * Math.sin(a)];
		};
		let dragging = false;
		let controlsWere = true;
		let downAt: [number, number] | null = null;
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			if (!nearP(e)) {
				downAt = [e.clientX, e.clientY];
				return;
			}
			downAt = null;
			dragging = true;
			controlsWere = controls?.enabled ?? false;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = 'grabbing';
		};
		const onMove = (e: PointerEvent) => {
			if (dragging) moveTo(e);
			else if (e.pointerType === 'mouse') canvas.style.cursor = nearP(e) ? 'grab' : '';
		};
		const onUp = (e: PointerEvent) => {
			if (dragging) {
				dragging = false;
				if (controls) controls.enabled = controlsWere;
				canvas.style.cursor = '';
				return;
			}
			if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) moveTo(e);
			downAt = null;
		};
		canvas.addEventListener('pointerdown', onDown, { capture: true });
		canvas.addEventListener('pointermove', onMove);
		canvas.addEventListener('pointerup', onUp);
		canvas.addEventListener('pointercancel', onUp);
		return {
			dispose() {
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
		const qq = q;
		const kk = k;
		api?.set(qq, kk);
	});

	const f2 = (x: number) => (x < -0.005 ? '-' : '') + Math.abs(x).toFixed(2);
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={430}
		camera={{ position: [0.6, 3.3, 7.2], fov: 36 }}
		controls={{ autoRotate: false }}
		label={t(
			'A glass sphere cut by the plane of its equator. A ray from the north pole through a point P of the sphere meets the plane at the image of P; when the figure plays, the sphere opens and spreads over the plane.',
			'کره‌ای شیشه‌ای که صفحهٔ استوا از وسطش رد شده است. پرتوی که از قطب شمال و از نقطهٔ P روی کره می‌گذرد، در تصویرِ P به صفحه می‌خورد؛ وقتی شکل را پخش کنید، کره باز می‌شود و روی صفحه پهن می‌شود.'
		)}
	/>
	<div class="readout ui" aria-live="polite">
		<span class="p"><TeX tex={`P = (${f2(P[0])},\\ ${f2(P[1])},\\ ${f2(P[2])})`} /></span>
		<span class="n"><TeX tex={`\\varphi_N(P) = \\Bigl(\\dfrac{x}{1-z},\\ \\dfrac{y}{1-z}\\Bigr) = (${f2(q[0])},\\ ${f2(q[1])})`} /></span>
		<span class="note">
			{#if s2 < 0.97}
				{#if isFa()}\(P\) در نیم‌کرهٔ جنوبی است و تصویرش داخلِ دایرهٔ واحد.{:else}\(P\) lies in the southern half, and its image inside the unit circle.{/if}
			{:else if s2 > 1.03}
				{#if isFa()}\(P\) در نیم‌کرهٔ شمالی است و تصویرش بیرونِ دایرهٔ واحد.{:else}\(P\) lies in the northern half, and its image outside the unit circle.{/if}
			{:else}
				{#if isFa()}\(P\) روی استواست و تصویرش خودش است.{:else}\(P\) is on the equator: it is its own image.{/if}
			{/if}
		</span>
	</div>
	<Controls>
		<Timeline
			bind:value={k}
			min={0}
			max={1}
			duration={4}
			from={t('sphere', 'کره')}
			to={t('plane', 'صفحه')}
			label={t('Opening the sphere onto the plane', 'باز شدنِ کره روی صفحه')}
		/>
		<Button onclick={() => (q = [-0.9, -2.2])}>{t('P near the north pole', 'P نزدیکِ قطب شمال')}</Button>
		<Button onclick={() => (q = [-0.15, -0.35])}>{t('P near the south pole', 'P نزدیکِ قطب جنوب')}</Button>
	</Controls>
</div>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 1.3rem;
		padding: 0.6rem 1.2rem 0.75rem;
		font-size: 0.88rem;
		color: var(--ink-dim);
		border-top: 1px solid var(--line-faint);
	}
	.p {
		color: var(--violet);
	}
	.n {
		color: var(--gold-bright);
	}
	.note {
		flex-basis: 100%;
		font-size: 0.84rem;
	}
</style>
