<script lang="ts">
	// The small-sphere test. Put a small sphere around a point of a space and look
	// at where it meets the space. Points of a surface give one circle; a boundary
	// point gives an arc; a figure eight's crossing gives four points; the tip of
	// a double cone gives two circles; two crossing planes give two circles that
	// cross. Click a shape to move the probe; pull the sphere's rim in to shrink
	// it and zoom in.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { fitCamera } from '$lib/figures/homology/invariance/three-fit';
	import { depthOf, laidLine, onSurface } from '$lib/three/lay';
	import { glowPoint, glowTube, glowBlending, dayDefine } from '$lib/three/materials';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { num, t } from '$lib/i18n';
	import { ParamSheet, layeredSheetMesh } from '../gluing/sheet';
	import { linkOfCurve, linkOfPatch, polylineGap, type Patch, type Polyline, type V3 } from './link';

	type Key = 'eight' | 'cone' | 'double' | 'planes' | 'disk';
	let key = $state<Key>('double');
	const RMIN = 0.12;
	const RMAX = 0.6;
	let rho = $state(0.42);
	let centre = $state<V3>([0, 0, 0]);
	let verdict = $state<{ kind: 'ok' | 'bad' | 'edge' | 'warn'; title: string; text: string }>({ kind: 'ok', title: '', text: '' });
	let api: { set(k: Key, c: V3, r: number): void } | null = null;

	const TAU = Math.PI * 2;
	const A = 0.68; // angle of the crossing planes
	const BETA = 0.5; // the crossing line runs diagonally, so the "open book" is seen from an angle
	const LD: V3 = [Math.cos(BETA), 0, -Math.sin(BETA)];
	const MD: V3 = [Math.sin(BETA), 0, Math.cos(BETA)];
	const onLine = (x: number): V3 => [x * LD[0], 0, x * LD[2]];
	const RD = 1.2; // the double cone ends at this radius and height
	const eight = (s: number): V3 => {
		const a = TAU * s;
		const d = 1 + Math.sin(a) ** 2;
		return [(1.9 * Math.cos(a)) / d, (1.9 * Math.sin(a) * Math.cos(a)) / d, 0];
	};
	const patches: Record<Exclude<Key, 'eight'>, Patch[]> = {
		cone: [
			{
				periodicU: true,
				fn: (u, v) => {
					const r = 1.4 * v;
					return [r * Math.cos(TAU * u), -0.85 + 1.15 * r, r * Math.sin(TAU * u)];
				}
			}
		],
		double: [1, -1].map((s) => ({
			periodicU: true,
			fn: (u: number, v: number): V3 => {
				const r = RD * v;
				return [r * Math.cos(TAU * u), s * r, r * Math.sin(TAU * u)];
			}
		})),
		planes: [A, -A].map((a) => ({
			fn: (u: number, v: number): V3 => {
				const x = (u - 0.5) * 3.2;
				const s = (v - 0.5) * 2.7;
				const c = s * Math.cos(a);
				return [x * LD[0] + c * MD[0], s * Math.sin(a), x * LD[2] + c * MD[2]];
			}
		})),
		disk: [
			{
				periodicU: true,
				fn: (u, v) => [1.55 * v * Math.cos(TAU * u), 0, 1.55 * v * Math.sin(TAU * u)]
			}
		]
	};
	const special: Record<Key, V3> = {
		eight: [0, 0, 0],
		cone: [0, -0.85, 0],
		double: [0, 0, 0],
		planes: onLine(0.35),
		disk: [0, 0, 1.55]
	};
	const ordinary: Record<Key, V3> = {
		eight: eight(0.08),
		cone: [0, -0.85 + 1.15 * 0.85, 0.85],
		double: [0, 0.7, 0.7],
		planes: [0.2 * LD[0] + 0.75 * Math.cos(A) * MD[0], 0.75 * Math.sin(A), 0.2 * LD[2] + 0.75 * Math.cos(A) * MD[2]],
		disk: [0.35, 0, 0.45]
	};
	function distSpecial(k: Key, p: V3): number {
		if (k === 'planes') {
			const x = p[0] * LD[0] + p[2] * LD[2];
			return Math.hypot(p[0] - x * LD[0], p[1], p[2] - x * LD[2]);
		}
		if (k === 'disk') return Math.abs(Math.hypot(p[0], p[2]) - 1.55) + Math.abs(p[1]);
		const s = special[k];
		return Math.hypot(p[0] - s[0], p[1] - s[1], p[2] - s[2]);
	}
	const reach = (k: Key) =>
		({
			eight: t('the crossing', 'تقاطع'),
			cone: t('the tip', 'نوک'),
			double: t('the tip', 'نوک'),
			planes: t('the crossing line', 'خط تقاطع'),
			disk: t('the edge', 'لبه')
		})[k];

	function judge(k: Key, p: V3, r: number, links: Polyline[], beads: number): typeof verdict {
		const on = distSpecial(k, p) < 0.04;
		const shrink = t(
			`Your sphere is big enough to reach ${reach(k)}. Shrink it: being a manifold is about <em>small</em> neighbourhoods, and close up this point is ordinary.`,
			`کره‌تان آن‌قدر بزرگ است که به ${reach(k)} هم رسیده. کوچکش کنید: برای خمینه بودن فقط همسایگی‌های <em>کوچک</em> مهم‌اند، و این نقطه از نزدیک معمولی است.`
		);
		if (k === 'eight') {
			if (beads === 2)
				return {
					kind: 'ok',
					title: t('Two points', 'دو نقطه'),
					text: t(
						'Near this point the figure eight looks like a line: a small neighbourhood is an open interval, with two ends.',
						'هشتِ لاتین نزدیکِ این نقطه مثل یک خط است: همسایگیِ کوچکش بازه‌ای باز است و دو سر دارد.'
					)
				};
			if (beads === 4 && on)
				return {
					kind: 'bad',
					title: t('Four points', 'چهار نقطه'),
					text: t(
						'Four branches meet here. Remove the point from a small neighbourhood and four pieces remain; an interval would leave two.',
						'اینجا چهار شاخه به هم می‌رسند. نقطه را که از همسایگیِ کوچکش بردارید چهار تکه می‌ماند؛ اگر بازه بود، دو تکه می‌ماند.'
					)
				};
			return { kind: 'warn', title: t(`${beads} points`, `${num(beads)} نقطه`), text: shrink };
		}
		const closed = links.filter((l) => l.closed).length;
		const open = links.length - closed;
		if (open > 0 && k !== 'disk')
			return {
				kind: 'warn',
				title: t('Off the edge of the picture', 'بیرون از لبهٔ شکل'),
				text: t(
					'Your sphere pokes out past the edge of the drawing. Move the point inwards or shrink the sphere.',
					'کره‌تان از لبهٔ شکل بیرون زده. نقطه را به وسطِ شکل نزدیک‌تر کنید یا کره را کوچک کنید.'
				)
			};
		if (k === 'disk' && open === 1 && closed === 0)
			return on
				? {
						kind: 'edge',
						title: t('An arc with two ends', 'یک کمان با دو سر'),
						text: t(
							'This is how a point on the edge of a half-plane looks: a <strong>boundary point</strong>. The disk is a manifold <em>with boundary</em>.',
							'نقطه‌های لبهٔ نیم‌صفحه هم همین شکل را دارند: این <strong>نقطهٔ مرزی</strong> است. قرص خمینهٔ <em>مرزدار</em> است.'
						)
					}
				: { kind: 'warn', title: t('An arc', 'یک کمان'), text: shrink };
		if (closed === 1 && open === 0) {
			if (k === 'cone' && on)
				return {
					kind: 'ok',
					title: t('One circle, even at the tip', 'یک دایره، حتی در نوک'),
					text: t(
						'Topologically the tip of a cone is an ordinary point: squash the cone flat and it becomes a disk. It fails only the <em>smooth</em> test, for there is no tangent plane there.',
						'از نظر توپولوژی، نوکِ مخروط نقطه‌ای معمولی است: مخروط را که فشار بدهید تا تخت شود، قرص می‌شود. فقط در آزمونِ <em>هموار بودن</em> رد می‌شود، چون آنجا صفحهٔ مماس ندارد.'
					)
				};
			return {
				kind: 'ok',
				title: t('One circle', 'یک دایره'),
				text: t('Just like a point of the plane: a small neighbourhood is a disk.', 'مثل هر نقطهٔ صفحه: همسایگیِ کوچکش یک قرص است.')
			};
		}
		if (closed === 2 && links.length === 2) {
			const crossing = polylineGap(links[0].points, links[1].points) < 0.04;
			if (!on) return { kind: 'warn', title: t('Two circles', 'دو دایره'), text: shrink };
			if (crossing)
				return {
					kind: 'bad',
					title: t('Two circles that cross', 'دو دایره که همدیگر را قطع می‌کنند'),
					text: t(
						'Four half-planes meet along the line, like four leaves at the spine of a book. A point of a plane would give a single circle.',
						'چهار نیم‌صفحه در این خط به هم می‌رسند، مثل چهار ورق که به عطفِ یک کتاب چسبیده‌اند. نقطهٔ یک صفحهٔ تنها فقط یک دایره می‌داد.'
					)
				};
			return {
				kind: 'bad',
				title: t('Two separate circles', 'دو دایرهٔ جدا از هم'),
				text: t(
					'Remove the tip from a small neighbourhood and it falls into two pieces, upper and lower. A disk with its centre removed stays in one piece.',
					'نوک را که از همسایگیِ کوچکش بردارید دو تکه می‌ماند، یکی بالا و یکی پایین. ولی قرص را اگر مرکزش را بردارید باز هم یک‌تکه است.'
				)
			};
		}
		return {
			kind: 'warn',
			title: t('Something complicated', 'یک چیزِ پیچیده'),
			text: t('Shrink the sphere until the picture is simple.', 'کره را کوچک کنید تا شکل ساده شود.')
		};
	}

	/** several sheets in one geometry, so that glass that crosses glass is painted in the right order */
	function joined(THREE: SceneContext['THREE'], sheets: ParamSheet[]) {
		const g = new THREE.BufferGeometry();
		for (const [name, size] of [['position', 3], ['normal', 3], ['stretch', 2], ['w4', 1], ['uv', 2]] as const) {
			const parts = sheets.map((s) => s.geometry.attributes[name].array as Float32Array);
			const all = new Float32Array(parts.reduce((n, a) => n + a.length, 0));
			let at = 0;
			for (const a of parts) {
				all.set(a, at);
				at += a.length;
			}
			g.setAttribute(name, new THREE.BufferAttribute(all, size));
		}
		const index: number[] = [];
		let base = 0;
		for (const s of sheets) {
			for (const i of s.geometry.index!.array) index.push(base + i);
			base += s.geometry.attributes.position.count;
			s.geometry.dispose();
		}
		g.setIndex(index);
		return g;
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, canvas, camera, controls } = ctx;
		ctx.camera.near = 0.4;
		ctx.camera.far = 60;
		ctx.camera.updateProjectionMatrix();
		// on narrow canvases pull the camera back so the wide shapes (the double cone's rims) stay in frame
		const unfit = fitCamera(ctx, 1.3, 0.55);
		const groups: Record<Key, InstanceType<typeof THREE.Group>> = {
			eight: new THREE.Group(),
			cone: new THREE.Group(),
			double: new THREE.Group(),
			planes: new THREE.Group(),
			disk: new THREE.Group()
		};
		const pickables: Record<Key, InstanceType<typeof THREE.Object3D>[]> = { eight: [], cone: [], double: [], planes: [], disk: [] };
		const arrange: Partial<Record<Key, () => void>> = {};
		ctx.beforeRender(() => arrange[key]?.());
		const hlMats: InstanceType<typeof THREE.ShaderMaterial>[] = [];
		const hlMat = () => {
			const m = new THREE.ShaderMaterial({
				defines: dayDefine(),
				uniforms: { uC: { value: new THREE.Vector3() }, uR: { value: 0.4 } },
				vertexShader: /* glsl */ `varying vec3 vP; void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vP = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }`,
				fragmentShader: /* glsl */ `uniform vec3 uC; uniform float uR; varying vec3 vP; void main(){ float d = distance(vP, uC); if (d > uR) discard; float a = 0.34 * (1.0 - smoothstep(uR * 0.75, uR, d)) + 0.1; 
#ifdef DAY
gl_FragColor = vec4(0.43, 0.33, 0.9, a);
#else
gl_FragColor = vec4(vec3(0.62, 0.55, 1.0) * a, a);
#endif
}`,
				transparent: true,
				depthWrite: false,
				blending: glowBlending(),
				side: THREE.DoubleSide,
				polygonOffset: true,
				polygonOffsetFactor: -2,
				polygonOffsetUnits: -2
			});
			hlMats.push(m);
			return m;
		};
		for (const k of ['cone', 'double', 'planes', 'disk'] as const) {
			// the double cone is one sheet that passes through its tip
			const fns: Patch['fn'][] =
				k === 'double' ? [(u, v) => [RD * (2 * v - 1) * Math.cos(TAU * u), RD * (2 * v - 1), RD * (2 * v - 1) * Math.sin(TAU * u)]] : patches[k].map((pt) => pt.fn);
			const wrap = k !== 'planes';
			const sheets = fns.map((fn) => {
				const sheet = wrap ? new ParamSheet(120, k === 'double' ? 80 : 48) : new ParamSheet(64, 56);
				sheet.update((u, v, out) => ([out.x, out.y, out.z] = fn(wrap && u === 1 ? 0 : u, v)), wrap);
				return sheet;
			});
			const geo = sheets.length > 1 ? joined(THREE, sheets) : sheets[0].geometry;
			const mesh = layeredSheetMesh(geo, { opacity: 0.6, grid: k === 'planes' ? [16, 14] : [24, k === 'double' ? 14 : 8], gridStrength: 0.36 });
			arrange[k] = () => mesh.arrange(camera);
			groups[k].add(mesh.group, depthOf(geo, 9.1, true));
			pickables[k].push(mesh.group);
			const hl = new THREE.Mesh(geo, hlMat());
			hl.renderOrder = 3;
			groups[k].add(hl);
		}
		// figure eight and special loci
		const eightCurve = new THREE.CatmullRomCurve3(
			Array.from({ length: 240 }, (_, i) => new THREE.Vector3(...eight(i / 240))),
			true
		);
		const eightTube = glowTube(eightCurve, { color: 'gold', closed: true, radius: 0.035, segments: 480 });
		groups.eight.add(eightTube);
		pickables.eight.push(eightTube);
		groups.disk.add(
			glowTube(new THREE.CatmullRomCurve3(Array.from({ length: 120 }, (_, i) => new THREE.Vector3(1.55 * Math.cos((TAU * i) / 120), 0, 1.55 * Math.sin((TAU * i) / 120))), true), {
				color: 'gold',
				closed: true,
				radius: 0.022,
				segments: 240
			})
		);
		groups.planes.add(
			glowTube(new THREE.LineCurve3(new THREE.Vector3(...onLine(-1.6)), new THREE.Vector3(...onLine(1.6))), { color: 'rose', radius: 0.012, segments: 8 })
		);
		groups.double.add(glowPoint([0, 0, 0], { color: 'rose', size: 0.035, halo: 6 }));
		groups.cone.add(glowPoint([0, -0.85, 0], { color: 'rose', size: 0.035, halo: 6 }));
		for (const g of Object.values(groups)) scene.add(g);

		// the probe
		const probe = new THREE.Mesh(
			new THREE.SphereGeometry(1, 48, 24),
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vP; void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vP = wp.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*wp; }`,
				fragmentShader: /* glsl */ `varying vec3 vN; varying vec3 vP; void main(){ vec3 V = normalize(cameraPosition - vP); float f = pow(1.0 - abs(dot(normalize(vN), V)), 2.5); float a = 0.05 + 0.75 * f; 
#ifdef DAY
gl_FragColor = vec4(0.2, 0.32, 0.66, 0.8 * a);
#else
gl_FragColor = vec4(vec3(0.8, 0.88, 1.0) * a, a);
#endif
}`,
				transparent: true,
				depthWrite: false,
				blending: glowBlending()
			})
		);
		probe.renderOrder = 9;
		scene.add(probe);
		const centreDot = glowPoint([0, 0, 0], { color: 'ivory', size: 0.04, halo: 7 });
		scene.add(centreDot);
		const linkGroup = new THREE.Group();
		scene.add(linkGroup);

		const clearLinks = () => {
			for (const c of [...linkGroup.children]) {
				linkGroup.remove(c);
				c.traverse((o) => {
					const m = o as InstanceType<typeof THREE.Mesh>;
					m.geometry?.dispose?.();
					const mat = m.material as InstanceType<typeof THREE.Material> | undefined;
					mat?.dispose?.();
				});
			}
		};

		/** a place near a patch is taken onto it, and the direction that stands on the patch there */
		type Onto = (p: InstanceType<typeof THREE.Vector3>, n: InstanceType<typeof THREE.Vector3>) => void;
		const coneFrom =
			(tip: number, slope: number): Onto =>
			(p, n) => {
				const d = Math.hypot(p.x, p.z) || 1e-9;
				const [x, z] = [p.x / d, p.z / d];
				const s = Math.max(1e-4, (d + slope * (p.y - tip)) / (1 + slope * slope));
				p.set(s * x, tip + slope * s, s * z);
				n.set(-slope * x, 1, -slope * z).normalize();
			};
		const flat = (standing: InstanceType<typeof THREE.Vector3>): Onto => {
			standing.normalize();
			return (p, n) => void p.addScaledVector(n.copy(standing), -p.dot(standing));
		};
		const onto: Record<Exclude<Key, 'eight'>, Onto[]> = {
			cone: [coneFrom(-0.85, 1.15)],
			double: [coneFrom(0, 1), coneFrom(0, -1)],
			planes: [A, -A].map((a) => flat(new THREE.Vector3(...LD).cross(new THREE.Vector3(Math.cos(a) * MD[0], Math.sin(a), Math.cos(a) * MD[2])))),
			disk: [flat(new THREE.Vector3(0, 1, 0))]
		};

		api = {
			set(k, c, r) {
				for (const kk of Object.keys(groups) as Key[]) groups[kk].visible = kk === k;
				probe.position.set(...c);
				probe.scale.setScalar(r);
				centreDot.position.set(...c);
				for (const m of hlMats) {
					m.uniforms.uC.value.set(...c);
					m.uniforms.uR.value = r;
				}
				clearLinks();
				let links: Polyline[] = [];
				let beads = 0;
				if (k === 'eight') {
					const pts = linkOfCurve(eight, c, r);
					beads = pts.length;
					for (const q of pts) linkGroup.add(glowPoint(q, { color: 'teal', size: 0.06 }));
				} else {
					patches[k].forEach((pt, i) => {
						for (const l of linkOfPatch(pt, c, r, 140, 140)) {
							links.push(l);
							const curve = new THREE.CatmullRomCurve3(
								l.points.map((q) => new THREE.Vector3(...q)),
								l.closed
							);
							linkGroup.add(laidLine(...onSurface(curve, onto[k][i], l.closed), { color: 'teal', width: 0.02, n: Math.max(32, Math.min(500, l.points.length)), order: 9.2, hidden: 1.4, lift: 0.004 }));
						}
					});
				}
				verdict = judge(k, c, r, links, beads);
				ctx.invalidate();
			}
		};
		api.set(key, centre, rho);

		// press on the sphere's rim and drag to resize it; click (not drag) a shape
		// to move the probe there
		const c3 = new THREE.Vector3();
		const side = new THREE.Vector3();
		const rim = (e: PointerEvent) => {
			c3.set(...centre);
			const c = ctx.project(c3);
			side.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(rho).add(c3);
			const s = ctx.project(side);
			const box = canvas.getBoundingClientRect();
			const d = Math.hypot(e.clientX - box.left - c.x, e.clientY - box.top - c.y);
			const R = Math.hypot(s.x - c.x, s.y - c.y);
			return { d, near: !c.behind && Math.abs(d - R) < Math.max(9, 0.14 * R) };
		};
		let resizing: { d0: number; r0: number } | null = null;
		let controlsWere = true;
		let downAt: [number, number] | null = null;
		const onDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			const h = rim(e);
			if (!h.near || h.d < 1) {
				downAt = [e.clientX, e.clientY];
				return;
			}
			downAt = null;
			resizing = { d0: h.d, r0: rho };
			controlsWere = controls?.enabled ?? false;
			if (controls) controls.enabled = false;
			canvas.setPointerCapture(e.pointerId);
			canvas.style.cursor = 'grabbing';
		};
		const onMove = (e: PointerEvent) => {
			if (resizing) {
				const r = (resizing.r0 * rim(e).d) / resizing.d0;
				rho = Math.round(Math.min(RMAX, Math.max(RMIN, r)) * 100) / 100;
			} else if (e.pointerType === 'mouse') canvas.style.cursor = rim(e).near ? 'grab' : '';
		};
		const onUp = (e: PointerEvent) => {
			if (resizing) {
				resizing = null;
				if (controls) controls.enabled = controlsWere;
				canvas.style.cursor = '';
				return;
			}
			if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
			downAt = null;
			const hit = ctx.pick(e, pickables[key])[0];
			if (!hit) return;
			let q: V3 = [hit.point.x, hit.point.y, hit.point.z];
			if (key === 'eight') {
				// snap to the curve itself
				let best = Infinity;
				for (let i = 0; i < 2000; i++) {
					const c = eight(i / 2000);
					const d = Math.hypot(c[0] - q[0], c[1] - q[1], c[2] - q[2]);
					if (d < best) {
						best = d;
						q = c;
					}
				}
			}
			if (distSpecial(key, q) < 0.12) q = key === 'planes' ? onLine(q[0] * LD[0] + q[2] * LD[2]) : key === 'disk' ? [1.55 * Math.cos(Math.atan2(q[2], q[0])), 0, 1.55 * Math.sin(Math.atan2(q[2], q[0]))] : special[key];
			centre = q;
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
		const k = key;
		const c = centre;
		const r = rho;
		api?.set(k, c, r);
	});

	// the stepper shrinks or grows the sphere to the next multiple of 0.06
	const sizeIx = $derived(rho <= RMIN ? 2 : rho >= RMAX ? 10 : Math.min(9, Math.max(3, Math.round(rho / 0.06))));
	function resize(d: 1 | -1) {
		const k = d > 0 ? Math.floor(rho / 0.06 + 1e-9) + 1 : Math.ceil(rho / 0.06 - 1e-9) - 1;
		rho = Math.round(Math.min(RMAX, Math.max(RMIN, k * 0.06)) * 100) / 100;
	}

	const options = $derived<{ value: Key; label: string }[]>([
		{ value: 'eight', label: t('Figure eight', 'هشتِ لاتین') },
		{ value: 'double', label: t('Double cone', 'مخروط دوگانه') },
		{ value: 'planes', label: t('Two planes', 'دو صفحه') },
		{ value: 'cone', label: t('Cone', 'مخروط') },
		{ value: 'disk', label: t('Disk', 'قرص') }
	]);
</script>

<div class="wrap">
	<Scene3D
		{setup}
		height={420}
		camera={{ position: [0.55, 1.75, 5.1], fov: 40 }}
		controls={{ autoRotate: false }}
		label={t(
			'A shape with a small glass sphere around one of its points; where the sphere meets the shape is drawn in teal',
			'شکلی با یک کرهٔ شیشه‌ایِ کوچک دورِ یکی از نقطه‌هایش؛ جایی که کره به شکل می‌خورد فیروزه‌ای است'
		)}
	/>
	<div class="verdict ui {verdict.kind}" aria-live="polite">
		<span class="head">
			<span class="badge">
				{verdict.kind === 'ok'
					? t('ordinary point', 'نقطهٔ معمولی')
					: verdict.kind === 'bad'
						? t('not a manifold here', 'اینجا خمینه نیست')
						: verdict.kind === 'edge'
							? t('boundary point', 'نقطهٔ مرزی')
							: t('zoom in', 'نزدیک‌تر بروید')}
			</span>
			<strong>{verdict.title}</strong>
		</span>
		<span class="why">{@html verdict.text}</span>
	</div>
	<Controls>
		<Segmented bind:value={key} {options} label={t('Which space', 'کدام فضا')} onchange={(k) => (centre = special[k])} />
		<Stepper
			value={sizeIx}
			min={2}
			max={10}
			label={t('Sphere radius', 'شعاع کره')}
			format={() => num(rho.toFixed(2)).replace('.', t('.', '٫'))}
			onchange={(k) => resize(k > sizeIx ? 1 : -1)}
		/>
		<Button onclick={() => (centre = special[key])}>{t(`Probe ${reach(key)}`, `امتحانِ ${reach(key)}`)}</Button>
		<Button onclick={() => (centre = ordinary[key])}>{t('Probe an ordinary point', 'امتحانِ یک نقطهٔ معمولی')}</Button>
	</Controls>
</div>

<style>
	.verdict {
		padding: 0.7rem 1.2rem 0.75rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		border-top: 1px solid var(--line-faint);
		/* room for the longest verdict, so that the buttons below stay where they are */
		min-height: 6.3rem;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 0.6rem;
		margin-bottom: 0.3rem;
	}
	.verdict strong {
		color: var(--ink-bright);
	}
	@container figure (max-width: 30rem) {
		.verdict {
			min-height: 8.6rem;
		}
	}
	.badge {
		font-size: 0.68rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.15rem 0.55rem;
		border-radius: 999px;
		border: 1px solid currentColor;
	}
	.ok .badge {
		color: var(--green);
	}
	.bad .badge {
		color: var(--rose);
	}
	.edge .badge {
		color: var(--amber);
	}
	.warn .badge {
		color: var(--blue);
	}
</style>
