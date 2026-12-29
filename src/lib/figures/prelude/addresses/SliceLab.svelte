<script lang="ts">
	// Shapes in space, slice by slice (from the fourth film): a ball and a double cone that appear out of their circles,
	// and then a sheet of glass that cuts the cones at any angle. The curve of the cut is shown straight on beside them,
	// and turns into the path of a comet, of a thrown ball, or the edge of the light on a wall.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { HalfCone, Lamp, Sheet, Z, conic, onCone } from '$lib/three/cone';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree, glassMesh, setGlassFade, type PaletteName } from '$lib/three/materials';
	import { Follow, TAU, clamp, key, lerp, seg } from '$lib/three/motion';
	import { Beads } from '$lib/three/rings';
	import { sphere, surfaceGeometry, weldNormals } from '$lib/three/surfaces';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, frame, onPlane, turnable } from '$lib/three/touch';
	import { veil } from '$lib/three/veil';
	import { num, t } from '$lib/i18n';
	import { theme } from '$lib/theme';
	import { texNum } from '$lib/figures/prelude/toolkit/toolkit';

	type View = 'ball' | 'cones' | 'cut';
	let view = $state<View>('ball');
	let W = $state(800);
	const narrow = $derived(W < 560);

	// slice by slice
	let z = $state(1);
	let whole = $state(false);
	/** the heights between which the sheet has been so far */
	let [low, high] = $state([1, 1]);
	function lift(v: number) {
		z = clamp(Math.round(v * 10) / 10, -Z, Z) + 0;
		low = Math.min(low, z);
		high = Math.max(high, z);
		whole = false;
		api?.wake();
	}

	// the sheet that is tilted, in degrees; the side of the cones rises at 45°
	const [ELLIPSE, PARABOLA, HYPERBOLA] = [(Math.atan(0.5) * 180) / Math.PI, 45, (Math.atan(3) * 180) / Math.PI];
	let tilt = $state(0);
	let world = $state(false);
	const kind = $derived(tilt < 1 ? 'circle' : tilt < 44.5 ? 'ellipse' : tilt < 45.5 ? 'parabola' : 'hyperbola');
	function lean(v: number) {
		tilt = Math.abs(v - 45) < 1.2 ? 45 : v < 1 ? 0 : v;
		world = false;
		api?.wake();
	}
	function meet() {
		world = !world;
		if (world) tilt = { circle: 0, ellipse: ELLIPSE, parabola: PARABOLA, hyperbola: HYPERBOLA }[kind];
		api?.wake();
	}

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function look(v: View) {
		view = v;
		whole = false;
		[z, low, high] = [1, 1, 1];
		world = false;
		api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate, container } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			dispose(): void;
		}
		type P3 = ReturnType<typeof V>;
		/** how the reader has turned each picture: it stays so when they come back to it */
		const hands: Partial<Record<View, ReturnType<typeof turnable>>> = {};
		const circle = (g: InstanceType<typeof THREE.Group>, r: number, h: number, tone: PaletteName, width: number, halo: number) => {
			const T = new Thread(160, { width, halo, waves: 1, tone }).lay((x, o) => o.set(r * Math.cos(TAU * x), h, -r * Math.sin(TAU * x)));
			g.add(T.mesh);
			return T;
		};

		const solid = (what: 'ball' | 'cones') => (): Picture => {
			const u = what === 'ball' ? 0.82 : 0.8;
			const G = new THREE.Group();
			scene.add(G);
			const radius = (h: number) => (what === 'ball' ? Math.sqrt(Math.max(0, 4 - h * h)) : Math.abs(h));
			const axis = new Thread(40, { width: 1.5, halo: 10, waves: 0.8, soft: 0.055 }).lay(straight(V(0, -2.75 * u, 0), V(0, 2.75 * u, 0)));
			const sheet = new Sheet(4.7 * u, 4.7 * u);
			G.add(axis.mesh, sheet.g);
			const rings = Array.from({ length: 17 }, (_, i) => (i - 8) / 4)
				.filter((h) => radius(h) > 0.01)
				.map((h) => ({ h, T: circle(G, u * radius(h), u * h, 'gold', Number.isInteger(h) ? 1.9 : 1.5, 11), k: new Follow(0, 9) }));
			const cut = new Thread(200, { width: 2.8, halo: 18, waves: 1, tone: 'gold', order: 5.4 });
			const point = new Spark('gold', 0.085, 8);
			G.add(cut.mesh, point);
			const halves = what === 'cones' ? ([1, -1] as const).map((d) => new HalfCone(u, d)) : [];
			const ball = what === 'ball' ? glassMesh(weldNormals(surfaceGeometry(sphere(Z * u), 160, 96)), { film: 1.15, grid: [24, 12], gridStrength: 0.12, hue: 0.02 }) : null;
			const rims = what === 'cones' ? [Z, -Z].map((h) => circle(G, Z * u, h * u, 'gold', 2.2, 14)) : [];
			for (const c of halves) G.add(c.g);
			if (ball) G.add(ball);
			const hide = veil(G);
			const tag = new Tag(ctx, 'z', { size: narrow ? 1 : 1.12, color: 'var(--violet)' });
			const [h, gl] = [new Follow(z, 9), new Follow(0, 3.4)];
			const warm = new Follow(0, 14);
			const hand = (hands[what] ??= turnable(ctx, { side: -0.6, up: 0.27, low: 0.05, high: 0.9, on: () => view === what }));
			let clock = 0;
			const upright = new THREE.Plane(V(0, 0, 1), 0);
			const touch = new Touch(ctx, {
				label: t('the sheet of glass; drag it up or down, or use the arrow keys', 'صفحهٔ شیشه‌ای؛ آن را بالا یا پایین بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				drag: (x, y, begin) => {
					const p = onPlane(ctx, x, y, upright);
					if (!begin && p) lift(p.y / u);
				},
				key: (dx, dy) => lift(z + (dx || dy) / 10),
				value: () => ({ now: z, min: -Z, max: Z, text: texNum(z) })
			});
			return {
				step(dt) {
					clock += reducedMotion || hand.held ? 0 : dt;
					const goal = whole ? 1 : 0;
					return [
						h.step(z, dt, reducedMotion),
						gl.step(goal, dt, reducedMotion),
						warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion),
						hand.held,
						...rings.map((r) => r.k.step(r.h >= low - 1e-6 && r.h <= high + 1e-6 ? 1 : 0, dt, reducedMotion))
					].some(Boolean);
				},
				pose() {
					frame(ctx, narrow ? { w: 5.4, h: 5.2 } : { w: 7, h: 4.75 });
					G.rotation.set(hand.up, hand.side + 0.1 * clock, 0);
					// the sheet has left before the glass comes
					const [out, glass] = [1 - seg(gl.x, 0, 0.45), seg(gl.x, 0.4, 1)];
					axis.at(1, 0.8 * (1 - 0.6 * glass));
					sheet.g.position.y = u * h.x;
					sheet.fade(out * (1 + 0.25 * warm.x));
					const r = radius(h.x);
					cut.lay((x, o) => o.set(u * r * Math.cos(TAU * x), u * h.x, -u * r * Math.sin(TAU * x))).at(1, 1.35 * out * clamp(8 * r));
					point.position.set(0, u * h.x, 0);
					point.fade(clamp(1 - 5 * r) * out);
					for (const q of rings) q.T.at(1, (Number.isInteger(q.h) ? 1 : 0.62) * q.k.x * (1 - 0.8 * glass) * clamp(Math.abs(q.h - h.x) * 14));
					for (const c of halves) c.fade(glass);
					if (ball) setGlassFade(ball, glass);
					for (const l of rims) l.at(1, 0.85 * glass);
					hide(glass);
					tag.write(`z = ${texNum(z)}`);
					// its height stands beside the right-hand corner of the sheet
					const S = 2.35 * u;
					const corners = [V(S, u * h.x, S), V(S, u * h.x, -S), V(-S, u * h.x, S), V(-S, u * h.x, -S)].map((p) => G.localToWorld(p));
					const corner = corners.reduce((a, b) => (ctx.project(b).x > ctx.project(a).x ? b : a));
					tag.h.position.copy(corner);
					const [half, c] = [tag.h.el.offsetWidth / 2, ctx.project(corner)];
					const over = c.x + 2 * half + 12 - container.clientWidth;
					// (on a phone there is no room beside it: then it stands above or below, wherever the edges of the sheet do not run)
					const front = corners.filter((p) => ctx.project(p).y > c.y).length < 2;
					tag.show(out, half + 7 - Math.max(0, over), over > 0 ? (front ? 17 : -17) : 0);
				},
				touch: () => touch.over(sheet.g, 0, 0, !whole, 96),
				dispose() {
					touch.remove();
					tag.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		};

		function cutting(): Picture {
			const u = 0.8;
			/** how far beyond the axis the middle of the sheet lies when it cuts out the parabola */
			const MID = 0.15;
			const G = new THREE.Group();
			const PLACE = narrow ? { cone: V(0, 2.3, 0), flat: V(0, -2.4, 0), w: 6, h: 9.9 } : { cone: V(-2.2, 0.05, 0), flat: V(2.6, 0, 0), w: 10.4, h: 5.7 };
			const O = new THREE.Group();
			O.position.copy(PLACE.cone);
			scene.add(O);
			O.add(G);
			const halves = ([1, -1] as const).map((d) => new HalfCone(u, d));
			halves.forEach((c) => G.add(c.g));
			const rims = [Z, -Z].map((h) => circle(G, Z * u, h * u, 'blue', 1.5, 10));
			// the straight lines of the cones go on where the glass has been cut away
			const rays = Array.from({ length: 24 }, (_, i) => {
				const a = (i / 24) * TAU;
				return { a, L: [1, -1].map((d) => ({ d, T: new Thread(6, { width: 0.9, halo: 7, tone: 'blue' }) })) };
			});
			rays.forEach((r) => r.L.forEach((l) => G.add(l.T.mesh)));
			// the edge of the cut: one line for a closed curve, two where the rim interrupts it
			const line = (width: number) => new Thread(400, { width, halo: 18, waves: 1, tone: 'gold', order: 5.5 });
			const E = [line(3), line(3), line(3)];
			E.forEach((l) => G.add(l.mesh));
			const sheet = new Sheet(3.9, 4.1);
			G.add(sheet.g);
			const hide = veil(G);
			hide(0.86);
			// on the other side the same curve as it lies on the sheet, seen straight on
			const R = new THREE.Group();
			R.position.copy(PLACE.flat);
			scene.add(R);
			const flat = [line(2.7), line(2.7), line(2.7)];
			flat.forEach((l) => R.add(l.mesh));
			const FLAT = 0.82;
			const face = new Sheet(3.9, 4.1);
			face.g.rotation.set(Math.PI / 2, 0, 0);
			const stand = new THREE.Group();
			stand.add(face.g);
			stand.scale.setScalar(FLAT);
			stand.rotation.z = Math.PI / 2;
			R.add(stand);
			// the comet: its path is the very ellipse of the cut, turned and enlarged (the eccentricity of both is √0.4)
			const [ecc, aa] = [Math.sqrt(0.4), 1.95];
			const bb = aa * Math.sqrt(1 - ecc * ecc);
			const [sun, comet] = [new Spark('gold', 0.17, 9), new Spark(theme.day ? 'blue' : 'ivory', 0.075, 7)];
			const tail = Array.from({ length: 9 }, () => new Thread(20, { width: 1.6, halo: 12, soft: 0.5, tone: 'blue' }));
			const PS = 1.66;
			const PC = 1 / (Math.SQRT2 * u * 0.62 * PS);
			const fly = (x: number, o = V()) => {
				const X = lerp(-1.922, 1.922, x);
				return o.set(X, 1.4 - PC * X * X, 0.02);
			};
			const ghosts = new Beads(13, 0.075, 'gold', 'gold');
			const ball = new Spark('gold', 0.13, 7);
			const ground = new Thread(20, { width: 1.4, halo: 10, soft: 0.12, tone: 'blue' }).lay(straight(V(-2.4, -1.91, 0), V(2.4, -1.91, 0)));
			R.add(sun, comet, ...tail.map((l) => l.mesh), ghosts.g, ball, ground.mesh);
			const lamp = new Lamp();
			lamp.g.position.set(0, -0.1, 0);
			lamp.g.rotation.x = 0.13;
			lamp.g.scale.setScalar(narrow ? 0.88 : 0.95);
			R.add(lamp.g);
			const SE = aa / (((1.36 + 0.68 / 1.5) / 2) * Math.hypot(1, 0.5));
			/** a point of the cut as it lies on the sheet; kc: on its way to the comet, kp: to the thrown ball (it turns over on the way) */
			const lay = (c: ReturnType<typeof conic>, a: number, sc: number, kc: number, kp: number, o: P3) => {
				const h = c.at(a);
				const X = u * h * Math.sin(a);
				let Y = (u * h * Math.cos(a) - u * sc) * Math.hypot(1, c.m);
				Y -= kc * ((1.36 - 0.68 / 1.5) / 2 - u * 0.35) * Math.hypot(1, 0.5) + kp * (-u * 0.31 - u * MID) * Math.SQRT2;
				const S = lerp(FLAT, kc > 0 ? SE : PS, Math.max(kc, kp));
				const [co, si] = [Math.cos((-Math.PI / 2) * kc), Math.sin((-Math.PI / 2) * kc)];
				const deep = kp > 0 ? S * Y * Math.sin(Math.PI * kp) : 0;
				Y *= kp > 0 ? Math.cos(Math.PI * kp) : 1;
				return o.set(S * (co * X - si * Y), kp * 1.4 + S * (si * X + co * Y), deep);
			};
			const angle = new Follow(tilt, 6);
			const meets = { ellipse: new Follow(0, 3.6), parabola: new Follow(0, 3.6), hyperbola: new Follow(0, 3.6) };
			const warm = new Follow(0, 14);
			const hand = (hands.cut ??= turnable(ctx, { side: 0.02, up: 0.26, low: 0.02, high: 0.75, on: () => view === 'cut' }));
			let [clock, done] = [0, ''];
			let since = 0;
			const touch = new Touch(ctx, {
				label: t('the tilted sheet; drag it up or down, or use the arrow keys', 'صفحهٔ کج؛ آن را بالا یا پایین بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				drag: (_, y, begin) => {
					if (begin) start = [y, tilt];
					else tip(start[1] + (start[0] - y) / 2.6);
				},
				key: (dx, dy) => tip(tilt + 2 * (dx || dy)),
				value: () => ({ now: Math.round(tilt), min: 0, max: 72, text: `${Math.round(tilt)}°` })
			});
			let start = [0, 0];
			return {
				step(dt) {
					clock += reducedMotion ? 0 : dt;
					since += reducedMotion ? 0 : dt;
					const goal = (k: keyof typeof meets) => (world && kind === k && Math.abs(angle.x - tilt) < 0.4 ? 1 : 0);
					const was = Object.values(meets).some((f) => f.x > 0.01);
					const moving = [
						angle.step(tilt, dt, reducedMotion),
						warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion),
						hand.held,
						...(['ellipse', 'parabola', 'hyperbola'] as const).map((k) => meets[k].step(goal(k), dt, reducedMotion))
					].some(Boolean);
					if (!was && world) since = 0;
					return moving;
				},
				pose() {
					frame(ctx, { w: PLACE.w, h: PLACE.h });
					G.rotation.set(hand.up, 0.62 + hand.side + 0.05 * Math.sin(0.45 * clock), 0);
					const m = Math.tan((angle.x * Math.PI) / 180);
					const h = key(m, [
						[0, 1.15],
						[0.5, 0.85],
						[1, 0.62],
						[3, 1.7]
					]);
					const sc = key(m, [
						[0, 0],
						[0.5, 0.35],
						[1, MID],
						[1.3, -0.54],
						[3, -0.565]
					]);
					const c = conic(m, h);
					const now = m.toFixed(5);
					const [kE, kP, kH] = [meets.ellipse.x, meets.parabola.x, meets.hyperbola.x];
					if (now !== done) {
						done = now;
						halves[0].set(() => 0.012, c.upper);
						halves[1].set(() => 0.012, c.lower);
						rays.forEach(({ a, L }) =>
							L.forEach(({ d, T }) => {
								const from = d > 0 ? c.upper(a) : c.lower(a);
								const Q = (y: number) => V(d * u * y * Math.cos(a), d * u * y, -d * u * y * Math.sin(a));
								T.lay(straight(Q(from), Q(Z))).at(1, 0.42 * clamp(6 * (Z - from)));
							})
						);
						if (c.closed) E[0].lay((x, o) => onCone(c, u, x * TAU, o));
						else E[1].lay((x, o) => onCone(c, u, lerp(c.a0, TAU - c.a0, x), o));
						if (c.b0) E[2].lay((x, o) => onCone(c, u, lerp(-c.b0, c.b0, x), o));
						E[0].at(1, c.closed ? 1.3 : 0);
						E[1].at(1, c.closed ? 0 : 1.3);
						E[2].at(1, c.b0 ? 1.3 : 0);
						sheet.g.position.set(u * sc, u * (h + m * sc), 0);
						sheet.g.rotation.z = Math.atan(m);
						hide(0.86);
					}
					rims.forEach((l) => l.at(1, 0.75));
					sheet.fade(1 + 0.25 * warm.x);
					// the curve by itself
					if (c.closed) flat[0].lay((x, o) => lay(c, x * TAU, sc, kE, kP, o));
					else flat[1].lay((x, o) => lay(c, lerp(c.a0, TAU - c.a0, x), sc, kE, kP, o));
					if (c.b0) flat[2].lay((x, o) => lay(c, lerp(-c.b0, c.b0, x), sc, 0, 0, o));
					const off = 1 - seg(kH, 0, 0.5);
					flat[0].at(1, c.closed ? 1.2 * off : 0);
					flat[1].at(1, c.closed ? 0 : 1.2 * off);
					flat[2].at(1, c.b0 ? 1.2 * off : 0);
					face.fade((1 - seg(Math.max(kE, kP), 0, 0.55)) * off);
					// the comet keeps Kepler's time: fast near the sun, slow far away
					const k = seg(kE, 0.55, 1);
					const M = 0.95 * (reducedMotion ? 1.2 : since) - 2.6;
					let e = M;
					for (let i = 0; i < 8; i++) e -= (e - ecc * Math.sin(e) - M) / (1 - ecc * Math.cos(e));
					sun.position.set(aa * ecc, 0, 0.01);
					sun.fade(k);
					comet.position.set(aa * Math.cos(e), bb * Math.sin(e), 0.02);
					comet.fade(k);
					const dd = comet.position.clone().sub(sun.position);
					const away = Math.atan2(dd.y, dd.x);
					tail.forEach((l, i) => {
						const a = away + (i - 4) * 0.032 + 0.012 * Math.sin(2.1 * clock + i);
						const long = (0.85 / dd.length() ** 0.25) * (1 - 0.06 * Math.abs(i - 4));
						l.lay((x, o) => o.set(comet.position.x + long * x * Math.cos(a), comet.position.y + long * x * Math.sin(a), 0.01)).at(1, 0.5 * k * (1 - 0.13 * Math.abs(i - 4)));
					});
					// the ball is thrown again and again, and leaves a light behind at equal moments
					const q = seg(kP, 0.6, 1);
					const turn = 2.3;
					const tc = reducedMotion ? 1 : (((since - 1.3) % turn) + turn) % turn;
					const first = !reducedMotion && since < 1.3 + 1.6;
					ground.at(1, 0.8 * q);
					for (let i = 0; i < 13; i++) {
						const x = i / 12;
						const g = q * (first ? seg(since, 1.3 + 1.6 * x, 1.6 + 1.6 * x) : 1);
						ghosts.set(i, fly(x), clamp(8 * g), 1, 0.7 * g);
					}
					fly(clamp(tc / 1.6), ball.position);
					ball.fade(q * (since > 1.2 || reducedMotion ? 1 : 0) * seg(tc, 0, 0.14) * (1 - seg(tc, 1.6, 1.93)));
					lamp.fade(seg(kH, 0.35, 1));
				},
				touch: () => touch.over(sheet.g, 0, 0, true, 96),
				dispose() {
					touch.remove();
					disposeTree(O);
					disposeTree(R);
					scene.remove(O, R);
				}
			};
		}
		const tip = (v: number) => lean(clamp(v, 0, 72));

		const make = { ball: solid('ball'), cones: solid('cones'), cut: cutting };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => now.touch());
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const NAME = $derived({ circle: t('A circle', 'دایره'), ellipse: t('An ellipse', 'بیضی'), parabola: t('A parabola', 'سهمی'), hyperbola: t('A hyperbola', 'هذلولی') });
	const eq = $derived(view === 'ball' ? '\\(x^2+y^2+z^2 = 4\\)' : view === 'cones' ? '\\(x^2+y^2 = z^2\\)' : NAME[kind]);
	const sub = $derived.by(() => {
		if (view === 'cut') {
			const deg = num(Math.round(tilt));
			if (kind === 'circle') return t('The sheet is level. Tilt it.', 'صفحه افقی است. کجش کنید.');
			if (kind === 'ellipse')
				return world
					? t('The path of a comet, with the sun off to one side.', 'مسیرِ یک دنباله‌دار، با خورشیدی که وسط نیست.')
					: t(`Tilted by ${deg}°, less than the side of the cone: the curve comes round.`, `${deg} درجه کج، کمتر از یالِ مخروط: منحنی بسته می‌شود.`);
			if (kind === 'parabola')
				return world
					? t('The path of a ball that you throw.', 'مسیرِ توپی که پرتاب می‌کنید.')
					: t('Tilted by 45°, exactly like the side of the cone: the curve never closes.', '۴۵ درجه کج، درست مثلِ یالِ مخروط: منحنی هیچ‌وقت بسته نمی‌شود.');
			return world
				? t('The light of a lamp leaves its shade in two cones, and the wall is the sheet of glass.', 'نورِ چراغ از دو سرِ حباب به شکلِ دو مخروط بیرون می‌آید، و دیوار همان صفحهٔ شیشه‌ای است.')
				: tilt < 57
					? t(
							`Tilted by ${deg}°, steeper than the side of the cone. The other cone is cut as well, further out.`,
							`${deg} درجه کج، تندتر از یالِ مخروط. مخروطِ دیگر هم بریده می‌شود، کمی دورتر.`
						)
					: t(`Tilted by ${deg}°, steeper than the side of the cone: the curve comes in two pieces.`, `${deg} درجه کج، تندتر از یالِ مخروط: منحنی دو تکه است.`);
		}
		if (whole)
			return view === 'ball'
				? t('All its circles together are a sphere of radius \\(2\\).', 'همهٔ دایره‌ها با هم کره‌ای به شعاعِ \\(2\\) می‌سازند.')
				: t('All its circles together are two cones, tip to tip.', 'همهٔ دایره‌ها با هم دو مخروط می‌سازند که نوکشان به هم چسبیده.');
		const r2 = Math.round((view === 'ball' ? 4 - z * z : z * z) * 100) / 100;
		const r = Math.sqrt(r2);
		const exact = Math.abs(r * 100 - Math.round(r * 100)) < 1e-6;
		const at = t(`At height \\(z = ${texNum(z)}\\):`, `در ارتفاعِ \\(z = ${texNum(z)}\\):`);
		if (r2 === 0) return `${at} \\(x^2+y^2 = 0\\)${t(', a single point.', '، فقط یک نقطه.')}`;
		return `${at} \\(x^2+y^2 = ${texNum(r2)}\\)${t(`, a circle of radius \\(${exact ? '' : '\\approx'}${texNum(r)}\\).`, `، دایره‌ای به شعاعِ \\(${exact ? '' : '\\approx'}${texNum(r)}\\).`)}`;
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? (view === 'cut' ? 560 : 330) : 400}
			camera={{ position: [0, 0, 14], fov: 24 }}
			controls={false}
			label={t('Shapes in space and their slices', 'شکل‌هایی در فضا و برش‌هایشان')}
		/>
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{@html renderMathInText(sub)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Shape', 'شکل')}
		options={[
			{ value: 'ball', label: t('A sphere', 'کره') },
			{ value: 'cones', label: t('Two cones', 'دو مخروط') },
			{ value: 'cut', label: t('A tilted cut', 'برشِ کج') }
		]}
	/>
	{#if view === 'cut'}
		<Slider bind:value={() => tilt, lean} min={0} max={72} step={0.5} label={t('Tilt', 'کجی')} format={(v) => `${Math.round(v)}°`} />
		<Button active={world} disabled={kind === 'circle'} onclick={meet}>{t('In the world', 'در دنیای بیرون')}</Button>
	{:else}
		<Slider bind:value={() => z, lift} min={-2} max={2} step={0.1} label="z" format={(v) => v.toFixed(1).replace('-', '−')} />
		<Button
			active={whole}
			onclick={() => {
				whole = !whole;
				api?.wake();
			}}
		>
			{t('The whole surface', 'تمامِ سطح')}
		</Button>
	{/if}
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.2em;
		}
	}
</style>
