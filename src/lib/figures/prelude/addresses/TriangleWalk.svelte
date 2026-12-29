<script lang="ts">
	// Angles are turns (from the fourth film). A hand that opens an angle on a circle of 360 marks, or of 400; a walk once
	// round a triangle, where a dial adds the turns up to one whole turn; and the three angles inside, which fit side by
	// side on a straight line. And the reason (from the video on how to use the course): a figure with any number of corners shrinks
	// to a point while its corners keep their turns, and what is left are the turns, side by side round one point.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Spark, V, aimDart, dart } from '$lib/three/glassware';
	import { disposeTree, type PaletteName } from '$lib/three/materials';
	import { Follow, TAU, clamp, lerp, seg } from '$lib/three/motion';
	import { Wedge } from '$lib/three/panels';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, frame, onPlane } from '$lib/three/touch';
	import { chain, lattice } from '$lib/three/wire';
	import { num, t } from '$lib/i18n';
	import { turns } from '$lib/figures/prelude/toolkit/toolkit';

	type View = 'turn' | 'walk' | 'inside' | 'shrink';
	let view = $state<View>('turn');
	let W = $state(800);
	const narrow = $derived(W < 560);

	// a turn, in degrees
	let open = $state(90);
	let french = $state(false);
	function turn(v: number) {
		open = clamp(Math.round(v), 0, 360);
		api?.wake();
	}

	// the triangle: its corners, walked round anticlockwise
	type P = [number, number];
	let corners = $state<P[]>([
		[-2.05, -1.4],
		[2.05, -1.1],
		[0.25, 1.45]
	]);
	const deg = $derived(turns(corners));
	/** the walk: from 0 to 3, one for each side and the turn at its end */
	let way = $state(1.4);
	let going = $state(false);
	let together = $state(false);
	const twice = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
	function put(i: number, q: P) {
		const w = corners.map((v, k) => (k === i ? ([clamp(q[0], -2.3, 2.3), clamp(q[1], -1.45, 1.5)] as P) : v));
		const far = Math.max(...w.map((v, k) => Math.hypot(v[0] - w[(k + 1) % 3][0], v[1] - w[(k + 1) % 3][1])));
		// keep it a real triangle, with room for its angles
		if (twice(w[0], w[1], w[2]) > Math.max(1.9, 0.85 * far)) corners = w;
		api?.wake();
	}
	function go(v: number) {
		way = v;
		going = false;
		api?.wake();
	}

	// the figure that shrinks: so many corners, on an egg-shaped line, so that it never has a dent; and how small it has become, from 0 to 1
	let many = $state(5);
	let gone = $state(0);
	const EGG = $derived(
		Array.from({ length: many }, (_, i): P => {
			const a = (TAU * (i + 0.42 + 0.16 * Math.sin(2.3 * i + many))) / many;
			return [2.05 * Math.cos(a), 1.62 * Math.sin(a)];
		})
	);
	const bends = $derived(turns(EGG));
	$effect(() => {
		void gone;
		api?.wake();
	});

	/** the same turn, when a whole one is 400 */
	const grads = $derived(open % 9 ? ((open * 10) / 9).toFixed(1) : `${(open * 10) / 9}`);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function look(v: View) {
		view = v;
		going = false;
		api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			dispose(): void;
		}
		type P3 = ReturnType<typeof V>;
		const flat = new THREE.Plane(V(0, 0, 1), 0);
		const TONES: PaletteName[] = ['gold', 'violet', 'teal'];
		const wrap = (a: number) => ((a % TAU) + TAU) % TAU;
		const angle = (a: P3, b: P3) => Math.atan2(b.y - a.y, b.x - a.x);
		const at = (r: number, a: number, z = 0) => V(r * Math.cos(a), r * Math.sin(a), z);

		function circle(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const R = 1.75;
			const rim = new Thread(200, { width: 1.3, halo: 10, waves: 2 }).lay((x, o) => o.copy(at(R, x * TAU)));
			G.add(rim.mesh);
			const marks = (n: number, tone: PaletteName, big: number) => {
				const w = lattice(
					Array.from({ length: n }, (_, i): [P3, P3] => {
						const l = i % big === 0 ? 0.2 : i % 10 === 0 ? 0.13 : 0.075;
						return [at(R + 0.05, (i / n) * TAU), at(R + 0.05 + l, (i / n) * TAU)];
					}),
					{ width: narrow ? 0.62 : 0.85, halo: 5, tone: Array.from({ length: n }, (_, i) => (i % big === 0 ? 'gold' : tone)), order: 2 }
				);
				G.add(w.mesh);
				return { n, big, w };
			};
			const sets = [marks(360, 'blue', 30), marks(400, 'rose', 100)];
			const wedge = new Wedge(1.05, 'gold', 3, 120);
			const base = new Thread(20, { width: 1.6, halo: 11, waves: 0.4, tone: 'teal', order: 4 }).lay(straight(V(), V(R)));
			const hand = new Thread(20, { width: 2.1, halo: 14, waves: 0.4, tone: 'gold', order: 5 });
			const [hub, tip] = [new Spark('teal', 0.05, 6), new Spark('gold', 0.1, 8)];
			G.add(wedge, base.mesh, hand.mesh, hub, tip);
			const tag = new Tag(ctx, '', { size: narrow ? 1.25 : 1.45, plate: true });
			const a = new Follow(open, 10);
			const f = new Follow(french ? 1 : 0, 1.6);
			const warm = new Follow(0, 14);
			let drawn = -1;
			let from = 0;
			const touch = new Touch(ctx, {
				label: t('the hand; drag it round, or use the arrow keys', 'عقربه؛ آن را بچرخانید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				drag: (x, y, begin) => {
					const p = onPlane(ctx, x, y, flat);
					if (!p) return;
					if (begin) from = open;
					const q = (wrap(Math.atan2(p.y, p.x)) / TAU) * 360;
					// (from a whole turn one does not fall back to none, nor the other way round)
					let v = q;
					if (from > 300 && q < 60) v = 360;
					if (from < 60 && q > 300) v = 0;
					const near = [0, 45, 90, 135, 180, 225, 270, 315, 360].find((n) => Math.abs(n - v) < 2.5);
					if (!begin) turn((from = near ?? v));
				},
				key: (dx, dy) => turn(open + 5 * (dx || dy)),
				value: () => ({ now: open, min: 0, max: 360, text: `${open}°` })
			});
			return {
				step: (dt) => [a.step(open, dt, reducedMotion), f.step(french ? 1 : 0, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion)].some(Boolean),
				pose() {
					frame(ctx, narrow ? { w: 5, h: 4.7 } : { w: 7, h: 4.55 });
					G.rotation.set(-0.12, 0.1, 0);
					const v = (a.x / 360) * TAU;
					rim.at(1, 0.75);
					base.at(1, 0.95);
					wedge.set(0, v, seg(a.x, 0, 4));
					const e = at(R, v, 0.01);
					hand.lay(straight(V(), e)).at(1, 1.15);
					hub.fade(1);
					tip.position.copy(e);
					tip.fade(1);
					tip.scale.setScalar(1 + 0.2 * warm.x);
					// the marks never slide: a wave runs once round the circle, the old ones sink into it, the new ones rise behind
					const now = f.x;
					if (now !== drawn) {
						drawn = now;
						sets.forEach(({ n, big, w }, s) => {
							for (let i = 0; i < n; i++) {
								const wave = seg(now, 0.86 * (i / n), 0.86 * (i / n) + 0.14);
								const k = s ? clamp(2 * wave - 1) : clamp(1 - 2 * wave);
								w.k[i] = k * (i % big === 0 ? 1 : 0.8);
								w.to[i] = k;
							}
							w.set().fade(1);
						});
					}
					// the number stands in the opening, or beside the hand while there is no room in it
					const m = lerp(v + 0.36, v / 2, seg(a.x, 26, 56));
					const p = G.localToWorld(at(lerp(1.42, 0.62, seg(a.x, 300, 350)), m, 0.02));
					tag.write(french ? grads : `${open}^\\circ`);
					tag.paint(french ? 'var(--rose)' : 'var(--gold-bright)');
					tag.h.position.copy(p);
					tag.show(1);
				},
				touch: () => touch.over(tip, 0, 0, true, 46),
				dispose() {
					tag.h.remove();
					touch.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		/** the triangle drawn with light, its corners to be dragged, and the turns at its corners */
		function triangle(place: P3) {
			const g = new THREE.Group();
			g.position.copy(place);
			scene.add(g);
			const f = corners.map((c) => c.map((x) => new Follow(x, 16)));
			const P = corners.map((c) => V(c[0], c[1]));
			const E = [0, 1, 2].map(() => new Thread(60, { width: 2.2, halo: 14, waves: 0.8, order: 4 }));
			const on = [0, 1, 2].map(() => new Thread(20, { width: 1.1, halo: 8, waves: 0.6, soft: 0.12, tone: 'blue', order: 2.5 }));
			const dots = TONES.map((c) => new Spark(c, 0.085, 7));
			const outer = TONES.map((c) => new Wedge(1, c, 3, 40));
			const warm = dots.map(() => new Follow(0, 14));
			g.add(...E.map((l) => l.mesh), ...on.map((l) => l.mesh), ...outer, ...dots);
			const touches = [0, 1, 2].map(
				(i) =>
					new Touch(ctx, {
						label: t(`corner ${i + 1}: drag it, or use the arrow keys`, `گوشهٔ ${num(i + 1)}: آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید`),
						round: true,
						drag: (x, y, begin) => {
							const p = onPlane(ctx, x, y, flat);
							if (!begin && p) put(i, [p.x - place.x, p.y - place.y]);
						},
						key: (dx, dy) => put(i, [corners[i][0] + 0.1 * dx, corners[i][1] + 0.1 * dy]),
						value: () => ({ now: 180 - deg[i], min: 0, max: 180, text: `${180 - deg[i]}°` })
					})
			);
			return {
				g,
				P,
				/** the size of the angles that are drawn at its corners */
				r: 0.6,
				outer,
				step: (dt: number) => [...f.flatMap((c, i) => c.map((x, j) => x.step(corners[i][j], dt, reducedMotion))), ...warm.map((w, i) => w.step(touches[i].hot || touches[i].held ? 1 : 0, dt, reducedMotion))].some(Boolean),
				turn(i: number) {
					const from = angle(P[(i + 2) % 3], P[i]);
					return { from, by: wrap(angle(P[i], P[(i + 1) % 3]) - from) };
				},
				pose() {
					P.forEach((p, i) => p.set(f[i][0].x, f[i][1].x, 0));
					this.r = Math.min(0.6, 0.3 * Math.min(...P.map((p, i) => p.distanceTo(P[(i + 1) % 3]))));
					E.forEach((l, i) => l.lay(straight(P[i], P[(i + 1) % 3])).at(1, 1.05));
					dots.forEach((d, i) => {
						d.position.copy(P[i]);
						d.fade(1);
						d.scale.setScalar(1 + 0.25 * warm[i].x);
					});
				},
				/** the way straight on, and the turn from it to the next side */
				corner(i: number, by: number, k: number, straightOn: number) {
					const { from } = this.turn(i);
					outer[i].position.copy(P[i]).setZ(0.01);
					outer[i].scale.setScalar(this.r);
					outer[i].set(from, by, k);
					on[i].lay(straight(P[i], P[i].clone().add(at(1.32 * this.r, from)))).at(1, 0.8 * straightOn);
				},
				touch: () => touches.forEach((o, i) => o.over(dots[i], 0, 0, true, 44)),
				dispose() {
					touches.forEach((o) => o.remove());
					disposeTree(g);
					scene.remove(g);
				}
			};
		}
		const degrees = () => TONES.map((c) => new Tag(ctx, '', { size: narrow ? 0.88 : 1, color: `var(--${c === 'gold' ? 'gold-bright' : c})`, plate: true }));
		/** where the name of an angle has room: far enough from the corner that neither of its sides touches it */
		const room = (r: number, by: number) => Math.max(r + 0.27, Math.min(1.25, 0.27 / Math.sin(Math.min(Math.PI / 2, by / 2))));
		const LEFT = () => (narrow ? V(0, 1.95, 0) : V(-1.65, 0.1, 0));
		const view2 = () => frame(ctx, narrow ? { w: 6.3, h: 8.6 } : { w: 9.7, h: 5.1 });

		function around(): Picture {
			const T = triangle(LEFT());
			const D = new THREE.Group();
			const R = 1.25;
			D.position.copy(narrow ? V(0, -2.35, 0) : V(2.95, 0.2, 0));
			scene.add(D);
			const full = TONES.map((c) => new Wedge(R, c, 3, 60));
			const rim = new Thread(160, { width: 1.2, halo: 9, waves: 1, tone: 'blue' }).lay((x, o) => o.copy(at(R, x * TAU)));
			const hand = new Thread(12, { width: 2.2, halo: 14, waves: 0.3, tone: 'gold', order: 5 });
			const tip = new Spark('gold', 0.075, 7);
			D.add(...full, rim.mesh, hand.mesh, tip);
			const walker = new Spark('gold', 0.115, 8);
			const nose = dart(V(), V(1), V(0, 0, 1), 'gold', 0.3);
			const trail = new Thread(200, { width: 3, halo: 18, waves: 0.8, tone: 'gold', order: 4.5 });
			T.g.add(trail.mesh, walker, nose);
			const names = degrees();
			const sums = degrees();
			const total = new Tag(ctx, '360^\\circ', { size: narrow ? 1.15 : 1.35, color: 'var(--ink-bright)' });
			const x = new Follow(way, 12);
			const TURN = 0.72;
			/** where the walk is: along a side, and then on the spot while it turns */
			const place = (v: number) => {
				const i = Math.min(2, Math.floor(v));
				const f = v - i;
				const [a, b] = [T.P[i], T.P[(i + 1) % 3]];
				const k = clamp(f / TURN);
				return { p: a.clone().lerp(b, k * k * (3 - 2 * k)), d: angle(a, b) + T.turn((i + 1) % 3).by * seg(f, TURN, 1) };
			};
			return {
				step(dt) {
					if (going) {
						way = reducedMotion ? 3 : Math.min(3, way + dt * 0.46);
						if (way >= 3) going = false;
						x.put(way);
					}
					return [T.step(dt), x.step(way, dt, reducedMotion), going].some(Boolean);
				},
				pose() {
					view2();
					T.pose();
					const v = Math.min(2.99999, x.x);
					const { p, d } = place(v);
					const end = seg(x.x, 2.985, 3);
					walker.position.copy(p).setZ(0.02);
					walker.fade(1);
					aimDart(nose, p.clone().add(at(0.36, d, 0.03)), at(1, d), V(0, 0, 1));
					trail.lay((z, o) => o.copy(place(z * Math.max(1e-4, v)).p)).at(1, 0.8 * clamp(5 * v));
					rim.at(1, 0.7);
					const facing = angle(T.P[0], T.P[1]);
					let sum = 0;
					[1, 2, 0].forEach((i, j) => {
						const { from: a, by } = T.turn(i);
						const k = seg(v, j + TURN, j + 1);
						T.corner(i, by * k, 0.95 * clamp(8 * k), seg(v, j + 0.55, j + TURN));
						full[i].set(facing + sum, by * k, 0.95 * clamp(8 * k));
						const [n1, n2] = [names[i], sums[i]];
						n1.write(`${deg[i]}^\\circ`);
						n1.h.position.copy(T.g.localToWorld(T.P[i].clone().add(at(room(T.r, by), a + by / 2))));
						n1.show(seg(k, 0.7, 1));
						n2.write(`${deg[i]}^\\circ`);
						n2.h.position.copy(D.localToWorld(at(0.68 * R, facing + sum + by / 2)));
						n2.show(seg(k, 0.7, 1) * seg(by, 0.42, 0.55));
						sum += by * k;
					});
					const e = at(R, facing + sum, 0.02);
					hand.lay(straight(V(), e)).at(1, 1.2);
					tip.position.copy(e);
					tip.fade(1);
					total.h.position.copy(D.localToWorld(V(0, -R, 0)));
					total.show(end, 0, narrow ? 20 : 26);
				},
				touch: () => T.touch(),
				dispose() {
					for (const n of [...names, ...sums, total]) n.h.remove();
					T.dispose();
					disposeTree(D);
					scene.remove(D);
				}
			};
		}

		function within(): Picture {
			const T = triangle(LEFT());
			const R = 1.45;
			const H = new THREE.Group();
			H.position.copy(narrow ? V(0, -3.05, 0) : V(2.85, -0.6, 0));
			scene.add(H);
			const base = new Thread(30, { width: 1.6, halo: 11, waves: 0.8, tone: 'blue', order: 2 }).lay(straight(V(-R - 0.25), V(R + 0.25)));
			H.add(base.mesh);
			const inner = TONES.map((c) => new Wedge(1, c, 3.2, 40));
			const fly = new THREE.Group();
			fly.add(...inner);
			scene.add(fly);
			const names = degrees();
			const total = new Tag(ctx, '180^\\circ', { size: narrow ? 1.15 : 1.35, color: 'var(--ink-bright)' });
			const m = new Follow(together ? 1 : 0, 2.6);
			return {
				step: (dt) => [T.step(dt), m.step(together ? 1 : 0, dt, reducedMotion)].some(Boolean),
				pose() {
					view2();
					T.pose();
					base.at(seg(m.x, 0, 0.4), 0.9 * seg(m.x, 0, 0.1));
					let sum = 0;
					[1, 2, 0].forEach((i, j) => {
						const { from, by } = T.turn(i);
						const own = Math.PI - by;
						T.corner(i, by, 0.34 * (1 - 0.5 * m.x), 0.8);
						// the angle inside: it reaches from the next side back to the one we came along
						const k = seg(m.x, 0.1 + 0.14 * j, 0.7 + 0.15 * j);
						const [p, q] = [T.g.localToWorld(T.P[i].clone().setZ(0.02)), H.localToWorld(V(0, 0, 0.02))];
						const turned = wrap(sum - (from + by) + Math.PI) - Math.PI;
						const W = inner[i];
						W.position.copy(p).lerp(q, k);
						W.position.z += 0.9 * Math.sin(Math.PI * k);
						W.rotation.z = from + by + turned * k;
						W.scale.setScalar(lerp(T.r, R, k));
						W.set(0, own, 0.95);
						W.renderOrder = 3.2 + 0.01 * j;
						// (its name waits until the angle has arrived, and never flies across a side)
						const r = k < 0.5 ? room(T.r, own) : 0.72 * R;
						names[i].write(`${180 - deg[i]}^\\circ`);
						names[i].h.position.copy(W.position).add(at(r, W.rotation.z + own / 2));
						names[i].show(k < 0.5 ? 1 - seg(k, 0, 0.12) : seg(k, 0.88, 1) * seg(own, 0.38, 0.5));
						sum += own;
					});
					total.h.position.copy(H.localToWorld(V()));
					total.show(seg(m.x, 0.93, 1), 0, narrow ? 20 : 26);
				},
				touch: () => T.touch(),
				dispose() {
					for (const n of [...names, total]) n.h.remove();
					T.dispose();
					disposeTree(H);
					disposeTree(fly);
					scene.remove(H, fly);
				}
			};
		}

		function shrinking(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const n = many;
			const tones: PaletteName[] = ['gold', 'violet', 'teal', 'rose', 'blue', 'gold'];
			const P = EGG.map((c) => V(c[0], c[1]));
			const dir = P.map((p, i) => angle(p, P[(i + 1) % n]));
			const by = P.map((_, i) => wrap(dir[i] - dir[(i + n - 1) % n]));
			const R = 1.45;
			// where it was, and the figure itself
			const [was, sides] = [chain(P, true, { width: 1, halo: 6, tone: 'blue', order: 2 }), chain(P, true, { width: 2.2, halo: 14, order: 4 })];
			const on = P.map((_, i) => new Thread(20, { width: 1.1, halo: 8, waves: 0.6, soft: 0.12, tone: tones[i], order: 2.5 }));
			const wedges = P.map((_, i) => new Wedge(1, tones[i], 3, 50));
			const dots = P.map((_, i) => new Spark(tones[i], 0.075, 7));
			G.add(was.mesh, sides.mesh, ...on.map((l) => l.mesh), ...wedges, ...dots);
			const names = P.map((_, i) => new Tag(ctx, `${bends[i]}^\\circ`, { size: narrow ? 0.88 : 1, color: `var(--${tones[i] === 'gold' ? 'gold-bright' : tones[i]})`, plate: true }));
			const x = new Follow(gone, 14);
			const c = V();
			return {
				step: (dt) => x.step(gone, dt, reducedMotion),
				pose() {
					frame(ctx, narrow ? { w: 6.4, h: 5.2 } : { w: 9.7, h: 5.1 });
					const k = x.x;
					const M = P.map((p) => p.clone().multiplyScalar(1 - k));
					const thin = 1 - seg(k, 0.72, 0.96);
					was.set(P).fade(0.34 * seg(k, 0, 0.25));
					sides.set(M).fade(thin);
					P.forEach((p, i) => {
						const from = dir[(i + n - 1) % n];
						const size = lerp(0.56, R, seg(k, 0.1, 1));
						c.copy(M[i]);
						dots[i].position.copy(c).setZ(0.02);
						dots[i].fade(thin);
						// the way straight on goes out; the turn from it to the next side stays as it is
						on[i].lay(straight(c, c.clone().add(at(0.8, from)))).at(1, 0.8 * (1 - seg(k, 0, 0.4)));
						wedges[i].position.copy(c).setZ(0.01 + 0.001 * i);
						wedges[i].scale.setScalar(size);
						wedges[i].set(from, by[i], 0.95);
						// (the names wait until the turns have found their place)
						const end = k > 0.5;
						names[i].h.position.copy(G.localToWorld(c.clone().add(at(end ? 0.7 * R : room(0.56, by[i]), from + by[i] / 2))));
						names[i].show(end ? seg(k, 0.93, 1) * seg(by[i], 0.42, 0.55) : 1 - seg(k, 0, 0.12));
					});
				},
				touch() {},
				dispose() {
					for (const q of names) q.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { turn: circle, walk: around, inside: within, shrink: shrinking };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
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

	const eq = $derived.by(() => {
		if (view === 'turn') return french ? `\\(${open % 9 ? '\\approx ' : ''}${grads}\\) ${t('of', 'از')} \\(400\\)` : `\\(${open}^\\circ\\)`;
		if (view === 'walk') return `\\(${deg[1]}^\\circ + ${deg[2]}^\\circ + ${deg[0]}^\\circ = 360^\\circ\\)`;
		if (view === 'shrink') return `\\(${bends.map((v) => `${v}^\\circ`).join(' + ')} = 360^\\circ\\)`;
		return `\\(${180 - deg[1]}^\\circ + ${180 - deg[2]}^\\circ + ${180 - deg[0]}^\\circ = 180^\\circ\\)`;
	});
	const sub = $derived.by(() => {
		if (view === 'walk') return way > 2.99 ? t('Home again, and you look the same way as before: one whole turn.', 'دوباره سرِ جای اول، و رو به همان طرف: یک دورِ کامل.') : t('The dial adds up how much you have turned.', 'عقربهٔ کنارِ مثلث پیچ‌هایتان را روی هم می‌گذارد.');
		if (view === 'inside') return t('Three straight lines, \\(3\\cdot180^\\circ = 540^\\circ\\). The turns take \\(360^\\circ\\) of them, and \\(180^\\circ\\) are left for the inside.', 'سه خطِ راست: \\(3\\cdot180^\\circ = 540^\\circ\\). پیچ‌ها \\(360^\\circ\\) از آن را برمی‌دارند و برای زاویه‌های داخلی \\(180^\\circ\\) می‌ماند.');
		if (view === 'shrink')
			return gone > 0.99
				? t('Only the turns are left, side by side round one point. That is one whole turn.', 'فقط پیچ‌ها مانده‌اند، کنارِ هم و دورِ یک نقطه: یک دورِ کامل، هر چند گوشه هم که بوده باشد.')
				: gone > 0.01
					? t('The figure gets smaller, but its directions stay the same, and so do its turns.', 'شکل کوچک می‌شود، ولی ضلع‌هایش رو به همان طرف‌ها می‌مانند، پس پیچ‌ها هم همان می‌مانند.')
					: t('At every corner you turn a little, from straight on to the next side.', 'سرِ هر گوشه کمی می‌پیچید: از راهِ مستقیم به طرفِ ضلعِ بعدی.');
		if (open === 0) return t('No turn at all.', 'هنوز نچرخیده‌اید.');
		if (open < 90) return t('Less than a quarter turn: an acute angle.', 'کمتر از یک‌چهارمِ دور: زاویهٔ تند.');
		if (open === 90) return t('A quarter turn: a right angle.', 'یک‌چهارمِ دور: زاویهٔ قائمه.');
		if (open < 180) return t('Between a quarter and half a turn: an obtuse angle.', 'بینِ یک‌چهارمِ دور و نیم‌دور: زاویهٔ باز.');
		if (open === 180) return t('Half a turn: you look straight back.', 'نیم‌دور: پشتِ سرتان را می‌بینید.');
		if (open < 360) return t('More than half a turn.', 'بیشتر از نیم‌دور.');
		return t('A whole turn: you look the same way as before.', 'یک دورِ کامل: رو به همان طرفِ اول.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D {setup} height={narrow ? (view === 'turn' || view === 'shrink' ? 340 : 500) : 400} camera={{ position: [0, 0, 14], fov: 24 }} controls={false} label={view === 'turn' ? t('An angle on a circle with fine marks', 'یک زاویه روی دایره‌ای با نشانه‌های ریز') : view === 'shrink' ? t('A figure with straight sides that shrinks to a point; the turns at its corners are left, side by side', 'شکلی با ضلع‌های راست که کوچک می‌شود تا یک نقطه بماند؛ پیچ‌های گوشه‌هایش کنارِ هم می‌مانند') : t('A triangle; the turns at its corners and the angles inside', 'یک مثلث، با چرخشِ گوشه‌ها و زاویه‌های درونش')} />
	{/key}
</div>
<div class="readout" aria-live={going ? 'off' : 'polite'}>
	<div class="eq" class:five={view === 'shrink' && many === 5} class:six={view === 'shrink' && many === 6}>{@html renderMathInText(eq)}</div>
	<div class="sub">{@html renderMathInText(sub)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('What to look at', 'چه چیزی را ببینیم')}
		options={[
			{ value: 'turn', label: t('A turn', 'یک چرخش') },
			{ value: 'walk', label: t('Round the outside', 'دورِ مثلث') },
			{ value: 'inside', label: t('The angles inside', 'زاویه‌های داخلی') },
			{ value: 'shrink', label: t('Shrink it', 'کوچکش کنید') }
		]}
	/>
	{#if view === 'turn'}
		<Slider bind:value={() => open, turn} min={0} max={360} step={1} label={t('Turn', 'چرخش')} format={(v) => `${v}°`} />
		<Button
			active={french}
			onclick={() => {
				french = !french;
				api?.wake();
			}}>{t('Divide it by 400', 'تقسیم به ۴۰۰')}</Button
		>
	{:else if view === 'walk'}
		<Slider bind:value={() => way, go} min={0} max={3} step={0.01} label={t('The walk', 'راه')} format={() => ''} />
		<Button
			variant="gold"
			disabled={going}
			onclick={() => {
				if (way > 2.99) way = 0;
				going = true;
				api?.wake();
			}}>{t('Walk round', 'یک دور بزنید')}</Button
		>
	{:else if view === 'shrink'}
		<Slider
			bind:value={() => many,
			(v) => {
				many = v;
				gone = 0;
				api?.renew();
			}}
			min={3}
			max={6}
			step={1}
			label={t('Corners', 'گوشه‌ها')}
			format={(v) => num(v)}
		/>
		<Timeline bind:value={gone} duration={3.2} label={t('Shrink it', 'کوچکش کنید')} />
	{:else}
		<Button
			variant={together ? 'ghost' : 'gold'}
			active={together}
			onclick={() => {
				together = !together;
				api?.wake();
			}}>{t('Put them side by side', 'کنارِ هم بگذارید')}</Button
		>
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
		/* (on one line, and as high as the others) */
		.eq {
			line-height: 1.7rem;
			white-space: nowrap;
		}
		.eq.five {
			font-size: 0.96rem;
		}
		.eq.six {
			font-size: 0.82rem;
		}
		.sub {
			min-height: 3.2em;
		}
	}
</style>
