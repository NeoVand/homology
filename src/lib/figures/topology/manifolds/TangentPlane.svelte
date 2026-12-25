<script lang="ts">
	// Tangent planes as spaces of velocities. A curve runs through a point p of a
	// sphere or a torus; its velocity at p lies in the tangent plane T_pM. Turn the
	// arrow and it sweeps out the whole plane. The microscope magnifies the surface
	// about p, up to a hundred times, while the golden square keeps its size: the
	// gap between the two shrinks away.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import { glowPoint, glowTube, color } from '$lib/three/materials';
	import { sphere, torus, type SurfaceFn } from '$lib/three/surfaces';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { DynamicTube, ParamSheet, layeredSheetMesh } from '../gluing/sheet';

	type Surf = 'sphere' | 'torus';
	const RS = 1.5;
	const RT = 1.6;
	const rT = 0.62;
	const HALF = 1; // half a side of the golden square

	let surf = $state<Surf>('sphere');
	let uv = $state<[number, number]>([0.18, 0.3]);
	let angle = $state(35);
	/** log₁₀ of the magnification */
	let zoom = $state(0);
	let readout = $state({ p: [0, 0, 0] as number[], v: [0, 0, 0] as number[], dot: 0, a: 0, b: 0 });
	let api: { set(s: Surf, uv: [number, number], ang: number, zoom: number): void } | null = null;

	const Z = $derived(10 ** zoom);
	/** how far the surface strays from the plane half a side away from p, as a part of that distance */
	const gap = $derived.by(() => {
		const c = surf === 'sphere' ? RS : rT;
		const d = HALF / Z;
		return d < c ? (c - Math.sqrt(c * c - d * d)) / d : 1;
	});

	const fns: Record<Surf, SurfaceFn> = { sphere: sphere(RS), torus: torus(RT, rT) };
	const presets: Record<Surf, [number, number][]> = {
		sphere: [
			[0.18, 0.3],
			[0.33, 0.46],
			[0.3, 0.12]
		],
		torus: [
			[0.21, 0.17],
			[0.73, 0.44],
			[0.3, 0.27]
		]
	};
	let presetIx = 0;
	const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

	function setup(ctx: SceneContext) {
		const { scene, THREE, canvas, camera, controls } = ctx;
		camera.near = 0.15;
		camera.far = 80;
		camera.updateProjectionMatrix();
		const unfit = fitCamera(ctx, 1.5, 0.55);

		// ── the surface: one sheet, rewritten for every magnification ──
		const sheet = new ParamSheet(160, 88);
		const glass = layeredSheetMesh(sheet.geometry, { opacity: 0.62, grid: [24, 12], gridStrength: 0.4 });
		scene.add(glass.group);
		const mat = glass.materials[0];
		mat.uniforms.uEye = { value: new THREE.Vector3() };
		mat.uniforms.uField = { value: new THREE.Vector2(30, 40) };
		// the microscope has a round field of view: the glass fades out away from p
		mat.fragmentShader = mat.fragmentShader
			.replace('void main() {', 'uniform vec3 uEye;\n\tuniform vec2 uField;\n\tvoid main() {')
			.replace('gl_FragColor = vec4(col, alpha);', 'gl_FragColor = vec4(col, alpha * (1.0 - smoothstep(uField.x, uField.y, distance(vWorldPos, uEye))));');
		mat.needsUpdate = true;

		// ── the tangent plane: a golden glass square of fixed size ──
		const square = new ParamSheet(8, 8);
		square.update((u, v, out) => {
			out.x = (2 * u - 1) * HALF;
			out.y = (2 * v - 1) * HALF;
			out.z = 0;
		});
		square.setW(() => 1);
		const pane = layeredSheetMesh(square.geometry, { opacity: 0.24, grid: [8, 8], gridStrength: 0.3 });
		pane.setUniform('uW4', 1);
		pane.group.children[0].renderOrder = 3;
		const planeGroup = new THREE.Group();
		planeGroup.add(pane.group);
		const rim = [
			[-1, -1],
			[1, -1],
			[1, 1],
			[-1, 1]
		].map(([x, y]) => new THREE.Vector3(x * HALF, y * HALF, 0));
		planeGroup.add(glowTube(new THREE.CatmullRomCurve3(rim, true, 'catmullrom', 0), { color: 'gold', radius: 0.01, closed: true, segments: 64, intensity: 0.9 }));
		scene.add(planeGroup);

		// ── the curve and its velocity ──
		const curve = new DynamicTube({ segments: 160, radial: 8, radius: 0.016, color: 'teal' });
		// painted after the glass, so that it stays bright where it runs under the square
		for (const m of curve.group.children) ((m as InstanceType<typeof THREE.Mesh>).material as InstanceType<typeof THREE.Material>).transparent = true;
		scene.add(curve.group);
		const buf = new Float32Array(3 * 161);
		const arrow = new THREE.Group();
		const arrowMat = new THREE.MeshBasicMaterial({ color: color(0x8ff0ea) });
		const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.78, 12), arrowMat);
		shaft.position.y = 0.39;
		const head = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 16), arrowMat);
		head.position.y = 0.88;
		arrow.add(shaft, head);
		scene.add(arrow);
		const dot = glowPoint([0, 0, 0], { color: 'gold', size: 0.05 });
		scene.add(dot);
		// an unbounded copy of the tangent plane, never drawn: the pointer is aimed on it
		const aimPlane = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));

		const P = new THREE.Vector3();
		const Xu = new THREE.Vector3();
		const Xv = new THREE.Vector3();
		const N = new THREE.Vector3();
		const e1 = new THREE.Vector3();
		const e2 = new THREE.Vector3();
		const D = new THREE.Vector3();
		const tmp = new THREE.Vector3();
		const q = new THREE.Vector3();
		const M = new THREE.Matrix4();
		const up = new THREE.Vector3(0, 1, 0);

		/** the unit normal at (u, v), pointing outwards */
		function normalAt(s: Surf, u: number, v: number, out: InstanceType<typeof THREE.Vector3>) {
			const th = 2 * Math.PI * u;
			if (s === 'sphere') return out.set(Math.sin(Math.PI * v) * Math.cos(th), Math.cos(Math.PI * v), Math.sin(Math.PI * v) * Math.sin(th));
			const ph = 2 * Math.PI * v;
			return out.set(Math.cos(ph) * Math.cos(th), Math.sin(ph), Math.cos(ph) * Math.sin(th));
		}
		function frame(s: Surf, u: number, v: number) {
			const f = fns[s];
			const e = 1e-4;
			f(u, v, P);
			f(u + e, v, Xu);
			f(u - e, v, tmp);
			Xu.sub(tmp).divideScalar(2 * e);
			f(u, v + e, Xv);
			f(u, v - e, tmp);
			Xv.sub(tmp).divideScalar(2 * e);
			normalAt(s, u, v, N);
			e1.copy(Xu).addScaledVector(N, -Xu.dot(N)).normalize();
			e2.crossVectors(N, e1).normalize();
		}

		// ── the camera: far away for the whole surface, low over the plane for the microscope ──
		const home = new THREE.Vector3();
		const last = new THREE.Vector3();
		const seenFrom = new THREE.Vector3();
		const dir = new THREE.Vector3();
		const near = new THREE.Vector3();
		let lastS = 0;
		const closer = (s: number) => 1 - 0.28 * s;
		function place(s: number) {
			if (!controls) return;
			dir.copy(camera.position).sub(controls.target);
			const dist = (dir.length() / closer(lastS)) * closer(s);
			dir.normalize();
			const turned = last.lengthSq() < 0.5 || dir.distanceTo(last) > 0.02; // the reader has turned the picture
			if (turned) home.copy(dir);
			if (turned && lastS > 0.05) near.copy(dir);
			else {
				// 27° above the plane, on the side we came from
				near.copy(home).addScaledVector(N, -home.dot(N));
				if (near.lengthSq() < 0.01) near.copy(e2).negate();
				near.normalize().multiplyScalar(Math.cos(0.47)).addScaledVector(N, Math.sin(0.47));
			}
			dir.lerpVectors(home, near, s).normalize();
			seenFrom.copy(P).multiplyScalar(s);
			controls.target.copy(seenFrom);
			camera.position.copy(seenFrom).addScaledVector(dir, dist);
			controls.update();
			last.copy(camera.position).sub(controls.target).normalize();
			lastS = s;
		}
		const smooth = (x: number) => {
			const c = clamp(x, 0, 1);
			return c * c * (3 - 2 * c);
		};

		let drawn = '';
		api = {
			set(s, [u, v], ang, zl) {
				const mag = 10 ** zl;
				const k = smooth(zl / 0.45);
				frame(s, u, v);
				const now = `${s} ${u} ${v} ${zl}`;
				if (now !== drawn) {
					drawn = now;
					// the part of the surface that the field of view can hold
					const A = 5.4 / mag;
					const whole = zl < 0.12;
					const girth = s === 'sphere' ? 2 * Math.PI * RS * Math.max(0.02, Math.sin(Math.PI * v)) : 2 * Math.PI * (RT + rT * Math.cos(2 * Math.PI * v));
					const wv = whole ? 1 : A / (s === 'sphere' ? Math.PI * RS : 2 * Math.PI * rT);
					let [v0, v1] = s === 'sphere' ? [Math.max(0, v - wv), Math.min(1, v + wv)] : [v - Math.min(0.5, wv), v + Math.min(0.5, wv)];
					if (whole && s === 'sphere') [v0, v1] = [0, 1];
					const pole = s === 'sphere' && (v0 <= 0 || v1 >= 1);
					const wu = whole || pole ? 0.5 : Math.min(0.5, (1.3 * A) / girth);
					const at = (a: number, b: number): [number, number] => [u + (2 * a - 1) * wu, v0 + (v1 - v0) * b];
					const f = fns[s];
					sheet.update((a, b, out) => {
						const [x, y] = at(a, b);
						f(x, y, q);
						out.x = P.x + mag * (q.x - P.x);
						out.y = P.y + mag * (q.y - P.y);
						out.z = P.z + mag * (q.z - P.z);
					}, wu === 0.5);
					sheet.setUV(at);
					// every doubling of the magnification adds the lines in between
					const fine = 2 ** Math.floor(Math.log2(mag * 1.0001));
					if (s === 'sphere') mat.uniforms.uGrid.value.set(24 * fine, 12 * fine);
					else mat.uniforms.uGrid.value.set(32 * fine, 12 * fine);
					mat.uniforms.uEye.value.copy(P);
					const open = 26 * (1 - k) ** 3;
					mat.uniforms.uField.value.set(2.5 + open, 4.6 + 1.4 * open);
					place(k);
				}
				M.makeBasis(e1, e2, N);
				planeGroup.quaternion.setFromRotationMatrix(M);
				planeGroup.position.copy(P).addScaledVector(N, 0.004);
				aimPlane.quaternion.copy(planeGroup.quaternion);
				aimPlane.position.copy(P);
				aimPlane.updateMatrixWorld();
				dot.position.copy(P).addScaledVector(N, 0.01);
				const a = (ang * Math.PI) / 180;
				D.copy(e1).multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a));
				arrow.position.copy(P).addScaledVector(N, 0.014);
				arrow.quaternion.setFromUnitVectors(up, D);

				// the curve through p with this velocity, magnified like the surface
				const da = D.dot(Xu) / Xu.lengthSq();
				const db = D.dot(Xv) / Xv.lengthSq();
				const reach = 1.65 + 1.3 * k;
				for (let i = 0; i <= 160; i++) {
					const l = (reach * (i / 80 - 1)) / mag;
					if (s === 'sphere') {
						q.copy(N).multiplyScalar(Math.cos(l / RS)).addScaledVector(D, Math.sin(l / RS));
						tmp.copy(q);
						q.multiplyScalar(RS);
					} else {
						fns.torus(u + da * l, v + db * l, q);
						normalAt('torus', u + da * l, v + db * l, tmp);
					}
					q.sub(P).multiplyScalar(mag).add(P).addScaledVector(tmp, 0.012);
					buf[3 * i] = q.x;
					buf[3 * i + 1] = q.y;
					buf[3 * i + 2] = q.z;
				}
				curve.update(buf);
				// the readout, in the coordinates of the text: z up, the sphere of radius 1, angles in radians
				const m3 = (w: InstanceType<typeof THREE.Vector3>) => [w.x, -w.z, w.y];
				readout = { p: m3(N), v: m3(D), dot: N.dot(D), a: 2 * Math.PI * da, b: 2 * Math.PI * db };
				ctx.invalidate();
			}
		};
		api.set(surf, uv, angle, zoom);
		ctx.beforeRender(() => {
			// “reset view” puts the camera back over the origin: bring it to the magnified point again
			if (controls && controls.target.distanceTo(seenFrom) > 1e-3) {
				last.set(0, 0, 0);
				lastS = 0;
				place(smooth(zoom / 0.45));
			}
			glass.arrange(camera);
			pane.arrange(camera);
		});

		// press on the tangent plane (or the arrow) and drag: the velocity turns to
		// point at the pointer. A click anywhere else on the surface moves p there.
		const aimAt = (e: PointerEvent) => {
			const hit = ctx.pick(e, [aimPlane])[0];
			if (!hit) return;
			tmp.copy(hit.point).sub(P);
			if (tmp.lengthSq() < 1e-6) return;
			const a = (Math.atan2(tmp.dot(e2), tmp.dot(e1)) * 180) / Math.PI;
			angle = (Math.round(a) + 360) % 360;
		};
		const onPlane = (e: PointerEvent) => ctx.pick(e, [arrow, planeGroup]).length > 0;
		let aiming = false;
		let controlsWere = true;
		let downAt: [number, number] | null = null;
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			if (!onPlane(e)) {
				downAt = [e.clientX, e.clientY];
				return;
			}
			downAt = null;
			aiming = true;
			controlsWere = controls?.enabled ?? false;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = 'grabbing';
			aimAt(e);
		};
		const onMove = (e: PointerEvent) => {
			if (aiming) aimAt(e);
			else if (e.pointerType === 'mouse') canvas.style.cursor = onPlane(e) ? 'grab' : '';
		};
		const onUp = (e: PointerEvent) => {
			if (aiming) {
				aiming = false;
				if (controls) controls.enabled = controlsWere;
				canvas.style.cursor = '';
				return;
			}
			if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
			downAt = null;
			const field = mat.uniforms.uField.value.x;
			const hit = ctx.pick(e, [glass.group]).find((h) => h.point.distanceTo(P) < field);
			if (hit?.uv) uv = [((hit.uv.x % 1) + 1) % 1, surf === 'sphere' ? clamp(hit.uv.y, 0.06, 0.94) : hit.uv.y];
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
				aimPlane.geometry.dispose();
				aimPlane.material.dispose();
				canvas.removeEventListener('pointerdown', onDown, { capture: true });
				canvas.removeEventListener('pointermove', onMove);
				canvas.removeEventListener('pointerup', onUp);
				canvas.removeEventListener('pointercancel', onUp);
			}
		};
	}

	$effect(() => {
		const s = surf;
		const q = uv;
		const a = angle;
		const z = zoom;
		api?.set(s, q, a, z);
	});

	// the stepper turns the velocity to the next multiple of 15°, either way round
	const dirIx = $derived(Math.round(angle / 15) % 24);
	function turn(d: 1 | -1) {
		const k = d > 0 ? Math.floor(angle / 15) + 1 : Math.ceil(angle / 15) - 1;
		angle = (((k * 15) % 360) + 360) % 360;
	}

	function nextPoint() {
		presetIx = (presetIx + 1) % presets[surf].length;
		uv = presets[surf][presetIx];
	}
	const f2 = (x: number) => (x < -0.005 ? '-' : '') + Math.abs(x).toFixed(2);
	const point = (s: string) => num(s).replace('.', t('.', '٫'));
	const times = $derived(point(Z < 9.95 ? Z.toFixed(1) : Z.toFixed(0)));
	const percent = $derived(point(gap > 0.0995 ? (100 * gap).toFixed(0) : gap > 0.00995 ? (100 * gap).toFixed(1) : (100 * gap).toFixed(2)));
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={440}
		camera={{ position: [0, 2.4, 5.8], fov: 40 }}
		controls={{ autoRotate: false }}
		label={t(
			'A sphere or torus with a gold point, a golden glass square in its tangent plane, a teal curve through the point, and the curve’s velocity arrow lying in the plane',
			'کره یا چنبره‌ای با یک نقطهٔ طلایی، مربعی از شیشهٔ طلایی در صفحهٔ مماسِ آن نقطه، یک منحنی فیروزه‌ای که از نقطه می‌گذرد، و پیکانِ سرعتِ منحنی که داخلِ همان صفحه است'
		)}
	/>
	<div class="readout ui" aria-live="polite">
		{#if surf === 'sphere'}
			<span><TeX tex={`p = (${readout.p.map(f2).join(',\\ ')})`} /></span>
			<span class="v"><TeX tex={`\\gamma'(0) = (${readout.v.map(f2).join(',\\ ')})`} /></span>
			<span><TeX tex={`p\\cdot \\gamma'(0) = ${f2(readout.dot)}`} /> {t('the velocity is perpendicular to the radius', 'سرعت بر شعاع عمود است')}</span>
		{:else}
			<span class="v">
				<TeX tex={`\\gamma'(0) = ${f2(readout.a)}\\,\\dfrac{\\partial X}{\\partial u} ${readout.b < -0.005 ? '-' : '+'} ${f2(Math.abs(readout.b))}\\,\\dfrac{\\partial X}{\\partial v}`} />
			</span>
			<span>{t('a combination of the two coordinate velocities', 'ترکیبی از دو سرعت مختصاتی')}</span>
		{/if}
		<span class="gap">
			{#if zoom < 0.02}
				{t('Start the microscope, and watch the gap between the surface and the square close.', 'میکروسکوپ را پخش کنید و ببینید فاصلهٔ سطح و مربع چطور از بین می‌رود.')}
			{:else if isFa()}
				با {times} برابر بزرگ‌نمایی: اگر به اندازهٔ نصفِ ضلعِ مربع از \(p\) دور شویم، سطح حداکثر به اندازهٔ {percent}٪ همین فاصله از صفحه جدا شده است.
			{:else}
				Magnified {times} times: half a side of the square away from \(p\), the surface strays from the plane by at most {percent}% of that
				distance.
			{/if}
		</span>
	</div>
	<Controls>
		<Timeline
			bind:value={zoom}
			min={0}
			max={2}
			duration={5}
			from={num('×1')}
			to={num('×100')}
			label={t('Magnification', 'بزرگ‌نمایی')}
		/>
		<Segmented
			bind:value={surf}
			options={[
				{ value: 'sphere', label: t('Sphere', 'کره') },
				{ value: 'torus', label: t('Torus', 'چنبره') }
			]}
			label={t('Which surface', 'کدام سطح')}
			onchange={(s) => {
				presetIx = 0;
				uv = presets[s][0];
			}}
		/>
		<!-- turns the velocity in steps of 15°, for keys and taps; in the picture it is dragged -->
		<Stepper
			value={dirIx}
			min={-1}
			max={24}
			label={t('Direction', 'جهت')}
			format={() => `${num(angle)}°`}
			onchange={(k) => turn(k > dirIx ? 1 : -1)}
		/>
		<Button onclick={nextPoint}>{t('Another point', 'یک نقطهٔ دیگر')}</Button>
	</Controls>
</div>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem 1.2rem;
		padding: 0.6rem 1.2rem 0.7rem;
		min-height: 5rem;
		font-size: 0.84rem;
		color: var(--ink-dim);
		border-top: 1px solid var(--line-faint);
	}
	.v {
		color: var(--teal);
	}
	.gap {
		flex-basis: 100%;
	}
</style>
