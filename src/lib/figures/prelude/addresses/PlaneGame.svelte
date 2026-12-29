<script lang="ts">
	// Every point of the sheet has an address (from the fourth film): walk to it, first across and then up; find one
	// yourself; let the point take off and give it a third number; and lay the two lines differently under a triangle
	// that stays where it is.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { AXES, Board, address, liveAddress, toEye } from '$lib/three/board';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, clamp, ease, lerp, seg } from '$lib/three/motion';
	import { Panels } from '$lib/three/panels';
	import { Beads } from '$lib/three/rings';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, fit, onPlane, turnable } from '$lib/three/touch';
	import { chain } from '$lib/three/wire';
	import { t } from '$lib/i18n';

	type View = 'read' | 'find' | 'space' | 'lines';
	let view = $state<View>('read');
	let W = $state(800);
	const narrow = $derived(W < 560);
	const [LX, LY] = $derived(narrow ? [4, 4] : [5, 3]);

	// a point of the sheet, and the walk to its mirror image
	let x = $state(3);
	let y = $state(2);
	let first = $state<[number, number] | null>(null);
	let walks = $state(0); // (every time a walk begins at the origin)
	const HUNT = [
		[-3, 2],
		[4, -1],
		[0, 3],
		[-2, -3],
		[-4, 0],
		[1, -2]
	];
	let round = $state(0);
	const goal = $derived(HUNT[round % HUNT.length]);
	const found = $derived(view === 'find' && x === goal[0] && y === goal[1]);
	const zero = (v: number) => (v ? v : 0); // (never −0)
	function put(a: number, b: number) {
		a = zero(clamp(Math.round(a), -LX, LX));
		b = zero(clamp(Math.round(b), -LY, LY));
		if (a === x && b === y) return;
		[x, y, first] = [a, b, null];
		api?.wake();
	}
	const swaps = $derived(x !== y && Math.abs(x) <= LY && Math.abs(y) <= LX);
	function swap() {
		[first, x, y] = [[x, y], y, x];
		walks++;
		api?.wake();
	}
	function next() {
		round++;
		put(0, 0);
	}

	// a point in space
	let p = $state([3, 2, 5]);
	let flights = $state(0);
	let flying = $state(false);
	const FLOOR = $derived(narrow ? { X: [-2, 4], Y: [-1, 3] } : { X: [-4, 4], Y: [-3, 3] }) as { X: [number, number]; Y: [number, number] };
	const TOP = 5;
	function set3(a: number, b: number, c: number) {
		const q = [clamp(Math.round(a), ...FLOOR.X), clamp(Math.round(b), ...FLOOR.Y), clamp(Math.round(c), 0, TOP)].map(zero);
		if (q.every((v, i) => v === p[i])) return;
		p = q;
		flying = false;
		api?.wake();
	}

	// other lines under the same triangle: where their origin lies, and how far they are turned (in degrees)
	const TRI = [
		[-3.2, -1.3],
		[2.1, -1.6],
		[0.6, 2.2]
	];
	let lines = $state({ x: 0, y: 0, turn: 0 });
	const home = $derived(!lines.x && !lines.y && lines.turn % 360 === 0);
	function lay(a: number, b: number, turn: number) {
		lines = { x: clamp(a, -1.6, 1.6), y: clamp(b, -1.4, 1.4), turn };
		api?.wake();
	}

	let still = $state(false); // (the reader wants no motion)
	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function look(v: View) {
		const same = (v === 'read' || v === 'find') && (view === 'read' || view === 'find');
		view = v;
		first = null;
		flying = false;
		if (v === 'find') [x, y] = [0, 0];
		if (same) api?.wake();
		else api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate, project, canvas } = ctx;
		still = reducedMotion;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			tap?(x: number, y: number): void;
			dispose(): void;
		}
		const rad = Math.PI / 180;

		/** An address stands in the square beyond its point, seen from the origin; at the edge of the sheet, on the other side. */
		function beside(tag: Tag, B: Board, a: number, b: number, k: number, high = 0) {
			const sx = (a < 0 ? -1 : 1) * (Math.abs(a) > LX - 0.5 ? -1 : 1);
			const at = B.g.localToWorld(B.P(a, b, high));
			const c = project(at);
			const q = project(B.g.localToWorld(B.P(a, b + (b < 0 ? -0.45 : 0.45), high)));
			tag.h.position.copy(at);
			const half = tag.h.el.offsetWidth / 2;
			tag.show(k, clamp(c.x + sx * (half + 9), half + 3, ctx.container.clientWidth - half - 3) - c.x, q.y - c.y);
		}

		function sheet(): Picture {
			const B = new Board(ctx, { X: [-LX, LX], Y: [-LY, LY], u: 1, size: narrow ? 0.85 : 0.95 });
			scene.add(B.g);
			const FR = B.front();
			const corners = [V(), V(), V()];
			const o = { width: 2.1, halo: 13, tone: AXES.slice(0, 2) };
			const walk = chain(corners, false, { ...o, order: 4 });
			const before = chain(corners, false, { ...o, order: 3.9 });
			const [light, yes, last] = [new Spark('gold', 0.115, 8), new Spark('green', 0.115, 9), new Spark('gold', 0.115, 8)];
			FR.add(walk.mesh, before.mesh, light, yes, last);
			const [name, old] = [new Tag(ctx, address(x, y), { size: 1.15, plate: true }), new Tag(ctx, address(x, y), { size: 1.15, plate: true })];
			const at = [new Follow(x, 10), new Follow(y, 10)];
			const [warm, right, faint] = [new Follow(0, 14), new Follow(0, 8), new Follow(0, 5)];
			let was = [x, y];
			let seen = walks;
			let time = 99; // since the walk has begun, in seconds
			let swapped = 99;
			const touch = new Touch(ctx, {
				label: t('the point on the sheet; drag it, or use the arrow keys', 'نقطهٔ روی صفحه؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				drag: (px, py, begin) => {
					const q = B.under(px, py);
					if (!begin && q) put(...q);
				},
				key: (dx, dy) => put(x + dx, y + dy),
				value: () => ({ now: x, min: -LX, max: LX, text: `(${x}, ${y})` })
			});
			/** how many steps have been made after s seconds: one after the other, each with a small rest */
			const steps = (s: number) => Math.floor(s / 0.42) + ease((s % 0.42) / 0.36);
			let done = 1;
			return {
				step(dt) {
					if (seen !== walks) {
						seen = walks;
						if (first) was = [...first];
						at[0].put(x);
						at[1].put(y);
						faint.put(0);
						[time, swapped] = reducedMotion ? [99, 99] : [-0.35, 0];
					}
					if (first === null && time < 90 && touch.held) time = 99;
					const all = (Math.abs(x) + Math.abs(y)) * 0.42;
					const go = time < all + 0.6;
					if (go) time += dt;
					if (swapped < 1) swapped += dt;
					const on = [at[0].step(x, dt, reducedMotion), at[1].step(y, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion), right.step(found ? 1 : 0, dt, reducedMotion), faint.step(first ? 1 : 0, dt, reducedMotion)];
					return go || on.some(Boolean);
				},
				pose() {
					fit(ctx, [V(-LX - 0.5, 0, -LY - 0.5), V(LX + 0.5, 0, -LY - 0.5), V(-LX - 0.5, 0, LY + 0.5), V(LX + 0.5, 0, LY + 0.5)], { up: 62, side: -3, left: 6, right: 6, top: narrow ? 40 : 12, bottom: 4 });
					const [a, b] = [at[0].x, at[1].x];
					const far = Math.max(0, time) > 90 ? 99 : steps(Math.max(0, time));
					const [na, nb] = [Math.abs(a), Math.abs(b)];
					walk.set([B.P(0, 0), B.P(a, 0), B.P(a, b)]);
					walk.to[0] = na > 1e-3 ? clamp(far / na) : 1;
					walk.to[1] = nb > 1e-3 ? clamp((far - na) / nb) : 1;
					walk.set();
					const [lx, ly] = [a * walk.to[0], b * clamp(walk.to[1])];
					const come = time < 0 ? seg(time, -0.35, 0) : 1;
					walk.fade(1.1 * come);
					done = clamp((far - na - nb + 0.5) * 2);
					B.place({
						lit: (n, i) => (i ? clamp(1 - 2 * Math.abs(n - ly)) : clamp(1 - 2 * Math.abs(n - lx)) * (n || Math.abs(ly) < 0.5 ? 1 : 0.5)) * come
					});
					for (const s of [light, yes]) {
						s.position.copy(B.P(lx, ly));
						s.scale.setScalar(1 + 0.22 * warm.x);
					}
					light.fade(come * (1 - right.x));
					yes.fade(right.x);
					// the walk before this one stays, and grows faint
					const f = faint.x > 0.002 || first ? 1 : 0;
					const k = first ? 1 - 0.55 * seg(swapped, 0, 1) : 0.45 * faint.x;
					before.set([B.P(0, 0), B.P(was[0], 0), B.P(was[0], was[1])]).fade(1.1 * f * k);
					last.position.copy(B.P(was[0], was[1]));
					last.fade(f * k);
					name.write(address(x, y));
					old.write(address(was[0], was[1]));
					beside(name, B, a, b, done * come);
					beside(old, B, was[0], was[1], f * k);
				},
				touch() {
					const q = project(light.getWorldPosition(V()));
					touch.place(q.x, q.y, 46, 46, done > 0.99);
				},
				tap(px, py) {
					const q = B.under(px, py);
					if (q && Math.abs(q[0]) < LX + 0.6 && Math.abs(q[1]) < LY + 0.6) put(...q);
				},
				dispose() {
					B.dispose();
					touch.remove();
					name.h.remove();
					old.h.remove();
					disposeTree(B.g);
					scene.remove(B.g);
				}
			};
		}

		function space(): Picture {
			const { X, Y } = FLOOR;
			const u = 1;
			const B = new Board(ctx, { X, Y, u, size: narrow ? 0.82 : 0.92 });
			scene.add(B.g);
			const FR = B.front();
			const mast = new Thread(60, { width: 1.6, halo: 11, waves: 0.8, soft: 0.055, order: 1.5, tone: 'ivory' }).lay(straight(V(), V(0, TOP + 0.6)));
			const knots = new Beads(TOP, 0.07, 'violet', 'violet');
			B.g.add(mast.mesh, knots.g);
			const heights = Array.from({ length: TOP }, (_, i) => new Tag(ctx, `${i + 1}`, { size: narrow ? 0.82 : 0.92, color: 'var(--violet)' }));
			const walk = chain([V(), V(), V(), V()], false, { width: 2.1, halo: 13, tone: AXES.slice(0, 3), order: 4 });
			const light = new Spark('gold', 0.12, 8);
			const foot = new Beads(1, 0.075, 'gold', 'violet');
			const trail = new Thread(160, { width: 1.4, halo: 9, waves: 1, tone: 'gold', order: 4.5 });
			FR.add(walk.mesh, foot.g, light, trail.mesh);
			const name = new Tag(ctx, address(...p), { size: narrow ? 1.1 : 1.2, plate: true });
			const at = p.map((v) => new Follow(v, 9));
			const warm = [new Follow(0, 14), new Follow(0, 14)];
			const hand = turnable(ctx, { side: 20 * rad, up: 22 * rad, low: 8 * rad, high: 80 * rad });
			// the flight of the film: from where the point stands, round and up to (3, 2, 5)
			const FLY = 5.6;
			let seen = flights;
			let time = 99;
			let start = [...p];
			const air = (s: number) => {
				const e = Math.sin(Math.PI * clamp(s / FLY)) ** 0.8 || 0;
				const a = 2.6 * s;
				const q = [3 + e * (-0.95 + 1.45 * Math.cos(0.72 * a)), 2 + e * (-0.45 + 0.95 * Math.sin(a)), 5 * seg(s, 0, FLY) + e * 0.8 * Math.sin(0.85 * a) ** 2];
				const k = seg(s, 0, 1.3);
				return q.map((v, i) => lerp(start[i], v, k));
			};
			const touches = [
				new Touch(ctx, {
					label: t('the foot of the point on the floor; drag it, or use the arrow keys', 'پای نقطه روی کف؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
					round: true,
					drag: (px, py, begin) => {
						const q = B.under(px, py);
						if (!begin && q) set3(q[0], q[1], p[2]);
					},
					key: (dx, dy) => set3(p[0] + dx, p[1] + dy, p[2]),
					value: () => ({ now: p[0], min: X[0], max: X[1], text: `(${p.join(', ')})` })
				}),
				new Touch(ctx, {
					label: t('the point; drag it up and down, or use the arrow keys', 'خودِ نقطه؛ آن را بالا و پایین بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
					round: true,
					drag: (px, py, begin) => {
						// (on the upright plane through the foot that looks at the reader)
						const f = B.g.localToWorld(B.P(p[0], p[1]));
						const n = ctx.camera.getWorldDirection(V()).setY(0).normalize();
						const q = onPlane(ctx, px, py, new THREE.Plane().setFromNormalAndCoplanarPoint(n, f));
						if (!begin && q) set3(p[0], p[1], q.y / u);
					},
					key: (dx, dy) => set3(p[0], p[1], p[2] + (dy || dx)),
					value: () => ({ now: p[2], min: 0, max: TOP, text: `(${p.join(', ')})` })
				})
			];
			let v = [...p];
			return {
				step(dt) {
					if (seen !== flights) {
						seen = flights;
						start = at.map((f) => f.x);
						time = reducedMotion ? 99 : 0;
					}
					if (!flying && time < FLY) {
						// (the reader has taken hold of it in the air)
						at.forEach((f, i) => f.put(v[i]));
						time = 99;
					}
					const go = time < FLY + 1.6;
					if (go) {
						time += dt;
						if (time < FLY) at.forEach((f, i) => f.put(air(time)[i]));
						else if (flying) {
							flying = false;
							at.forEach((f, i) => f.put(p[i]));
						}
					}
					return [go || hand.held, ...(time < FLY ? [] : at.map((f, i) => f.step(p[i], dt, reducedMotion))), ...touches.map((x, i) => warm[i].step(x.hot || x.held ? 1 : 0, dt, reducedMotion))].some(Boolean);
				},
				pose() {
					const corners = [X[0] - 0.55, X[1] + 0.55].flatMap((a) => [Y[0] - 0.55, Y[1] + 0.55].map((b) => B.P(a, b)));
					fit(ctx, [...corners, B.P(0, 0, TOP + 0.6), B.P(X[1], Y[1], TOP), B.P(X[0], Y[0], TOP - 1.5)], { up: hand.up / rad, side: -hand.side / rad, left: 8, right: narrow ? 26 : 50, top: narrow ? 26 : 34, bottom: 6 });
					v = at.map((f) => f.x);
					const [foot3, top] = [B.P(v[0], v[1]), B.P(v[0], v[1], v[2])];
					B.place({ lit: (n, i) => clamp(1 - 2 * Math.abs(n - v[i])) * (n ? 1 : 0.5), named: (n, i) => (narrow && Math.abs(n) > 3 && !i ? 0 : 1) });
					mast.at(1, 0.8);
					walk.set([V(), B.P(v[0], 0), foot3, top]).fade(1.1);
					foot.set(0, foot3, 1, 0.5 * clamp(v[2]), 1 + 0.3 * warm[0].x);
					light.position.copy(top);
					light.scale.setScalar(1 + 0.22 * warm[1].x);
					const o = project(B.g.localToWorld(V()));
					heights.forEach((tag, i) => {
						const h = B.g.localToWorld(V(0, (i + 1) * u, 0));
						const c = project(h);
						knots.set(i, V(0, (i + 1) * u, 0), 1, clamp(1 - 1.6 * Math.abs(v[2] - i - 1)));
						tag.h.position.copy(h);
						// (seen from high above, the heights stand too close together to be read)
						tag.show(clamp((o.y - c.y) / (i + 1) / 9 - 1.2), 16, 0);
					});
					const tail = time < FLY + 1.6 ? seg(time, 0.2, 0.9) * (1 - seg(time, FLY, FLY + 1.4)) : 0;
					if (tail > 0) trail.lay((s, out) => out.copy(B.P(...(air(clamp(time - 1.6 * (1 - s), 0, FLY)) as [number, number, number]))));
					trail.at(1, 0.6 * tail);
					const moving = time < FLY || at.some((f, i) => Math.abs(f.x - p[i]) > 0.04);
					name.write(moving ? liveAddress(v) : address(...p));
					name.pin(top, FR).show(1, name.h.el.offsetWidth / 2 + 14, -14);
				},
				touch() {
					const [a, b] = [B.g.localToWorld(B.P(v[0], v[1])), light.getWorldPosition(V())].map((q) => project(q));
					const free = Math.hypot(a.x - b.x, a.y - b.y) > 24;
					touches[0].place(a.x, a.y, 42, 42);
					touches[1].place(b.x, free ? b.y : b.y - 30, 42, 42);
				},
				dispose() {
					hand.up = 0;
					B.dispose();
					for (const h of [...heights, name]) h.h.remove();
					for (const x of touches) x.remove();
					canvas.style.cursor = '';
					disposeTree(B.g);
					scene.remove(B.g);
				}
			};
		}

		function other(): Picture {
			// the lines run on beyond the picture, and fade towards its edges
			const [RX, RY] = [narrow ? 7 : 9, 7];
			const B = new Board(ctx, { X: [-RX, RX], Y: [-RY, RY], u: 1, size: 0, r: 0.1 });
			const G = new THREE.Group();
			G.rotation.x = -Math.PI / 2;
			const [BK, FR] = [new THREE.Group(), new THREE.Group()];
			G.add(BK, FR);
			scene.add(B.g, G);
			const P = TRI.map(([a, b]) => V(a, b));
			const glass = new Panels([[0, 1, 2]], { edge: 0.34, opacity: 0.55, order: 1 }).put(P);
			const rim = chain(P, true, { width: 2.2, halo: 14, order: 4 });
			const beads = P.map((q) => {
				const s = new Spark('gold', 0.075, 6);
				s.position.copy(q);
				return s;
			});
			BK.add(glass);
			FR.add(rim.mesh, ...beads);
			const HF = B.front(0.2);
			const [origin, end] = [new Spark('gold', 0.115, 8), new Spark('teal', 0.09, 7)];
			const arm = chain([V(), B.P(2, 0)], false, { width: 2.1, halo: 13, tone: 'gold', order: 4.2 });
			HF.add(arm.mesh, origin, end);
			end.position.copy(B.P(2, 0));
			const names = P.map(() => new Tag(ctx, '(0,0)', { size: narrow ? 1 : 1.12, plate: true }));
			const at = [new Follow(lines.x, 9), new Follow(lines.y, 9), new Follow(lines.turn, 8)];
			const warm = [new Follow(0, 14), new Follow(0, 14)];
			const middle = P.reduce((a, c) => a.add(c), V()).multiplyScalar(1 / 3);
			const M = new THREE.Matrix4();
			const mask = 'linear-gradient(to right, transparent, #000 9%, #000 91%, transparent), linear-gradient(transparent, #000 13%, #000 87%, transparent)';
			canvas.style.maskImage = mask;
			canvas.style.maskComposite = 'intersect';
			/** the place on the sheet under the pointer, not on the lines */
			const under = (px: number, py: number) => onPlane(ctx, px, py, new THREE.Plane(V(0, 1, 0), 0));
			let grip = V();
			const touches = [
				new Touch(ctx, {
					label: t('the origin; drag it, or use the arrow keys', 'مبدأ؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
					round: true,
					drag: (px, py, begin) => {
						const q = under(px, py);
						if (!q) return;
						if (begin) grip = V(lines.x, 0, -lines.y).sub(q);
						else lay(q.x + grip.x, -q.z - grip.z, lines.turn);
					},
					key: (dx, dy) => lay(lines.x + dx / 4, lines.y + dy / 4, lines.turn),
					value: () => ({ now: Math.round(100 * lines.x) / 100, min: -1.6, max: 1.6, text: t('moved', 'جابه‌جا شده') + ` ${lines.x.toFixed(1)}, ${lines.y.toFixed(1)}` })
				}),
				new Touch(ctx, {
					label: t('a point of the first line; drag it round, or use the arrow keys, to turn the lines', 'نقطه‌ای روی محورِ اول؛ آن را بچرخانید یا از کلیدهای جهت‌نما استفاده کنید تا محورها بچرخند'),
					round: true,
					drag: (px, py, begin) => {
						const q = under(px, py);
						if (!q || begin) return;
						const a = Math.atan2(-q.z - lines.y, q.x - lines.x) / rad;
						lay(lines.x, lines.y, lines.turn + ((((a - lines.turn) % 360) + 540) % 360) - 180);
					},
					key: (dx, dy) => lay(lines.x, lines.y, lines.turn + 5 * (dy || -dx)),
					value: () => ({ now: Math.round((((lines.turn % 360) + 540) % 360) - 180), min: -180, max: 180, text: `${Math.round((((lines.turn % 360) + 540) % 360) - 180)}°` })
				})
			];
			return {
				step: (dt) => [...[lines.x, lines.y, lines.turn].map((g, i) => at[i].step(g, dt, reducedMotion)), ...touches.map((x, i) => warm[i].step(x.hot || x.held ? 1 : 0, dt, reducedMotion))].some(Boolean),
				pose() {
					const [w, h] = narrow ? [4.2, 3.6] : [5.4, 3.1];
					fit(ctx, [V(-w, 0, -h), V(w, 0, -h), V(-w, 0, h), V(w, 0, h)], { up: 62, side: -3, left: 0, right: 0, top: 0, bottom: 0 });
					B.g.position.set(at[0].x, 0, -at[1].x);
					B.g.rotation.y = at[2].x * rad;
					B.g.updateMatrixWorld(true);
					toEye(ctx.camera, BK, -0.05);
					toEye(ctx.camera, FR, 0.24);
					M.copy(B.g.matrixWorld).invert();
					const C = P.map((q, i) => {
						const c = project(V(q.x, 0, -q.y));
						const m = project(V(middle.x, 0, -middle.y));
						const d = Math.hypot(c.x - m.x, c.y - m.y);
						const half = names[i].h.el.offsetWidth / 2;
						// (on a phone the lower two stand under their corners, not beside them)
						const [dx, dy] = narrow ? [clamp(c.x, half + 4, ctx.container.clientWidth - half - 4) - c.x, (c.y > m.y ? 1 : -1) * 23] : [((c.x - m.x) / d) * (half + 12), ((c.y - m.y) / d) * 26];
						names[i].h.position.set(q.x, 0, -q.y);
						names[i].show(1, dx, dy);
						const l = V(q.x, 0, -q.y).applyMatrix4(M);
						names[i].write(liveAddress([l.x, -l.z]));
						return [c.x + dx, c.y + dy];
					});
					// a stone sinks before it comes under an address
					B.place({
						shown: (n, i) => {
							const c = project(B.g.localToWorld(i ? B.P(0, n) : B.P(n, 0)));
							return C.reduce((z, l) => z * seg(Math.hypot((c.x - l[0]) / 1.7, (c.y - l[1]) / 0.9), 26, 44), 1);
						},
						lit: (n) => (n ? 0 : 0.6)
					});
					arm.fade(1);
					origin.scale.setScalar(1 + 0.22 * warm[0].x);
					end.scale.setScalar(1 + 0.22 * warm[1].x);
				},
				touch() {
					[origin, end].forEach((s, i) => {
						const q = project(s.getWorldPosition(V()));
						touches[i].place(q.x, q.y, 44, 44);
					});
				},
				dispose() {
					canvas.style.maskImage = canvas.style.maskComposite = '';
					B.dispose();
					for (const h of names) h.h.remove();
					for (const x of touches) x.remove();
					for (const g of [B.g, G]) {
						disposeTree(g);
						scene.remove(g);
					}
				}
			};
		}

		const make = { read: sheet, find: sheet, space, lines: other };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => now.touch());
		canvas.addEventListener('click', (e) => {
			const r = canvas.getBoundingClientRect();
			now.tap?.(e.clientX - r.left, e.clientY - r.top);
		});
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

	const across = $derived(
		x === 0
			? t('stay where you are', 'از جایتان تکان نخورید')
			: t(`go \\(\\cyc{${Math.abs(x)}}\\) ${x > 0 ? 'right' : 'left'}`, `\\(\\cyc{${Math.abs(x)}}\\) قدم به ${x > 0 ? 'راست' : 'چپ'} بروید`)
	);
	const up = $derived(y === 0 ? t('and neither up nor down', 'و نه بالا بروید نه پایین') : t(`then \\(\\bdy{${Math.abs(y)}}\\) ${y > 0 ? 'up' : 'down'}`, `بعد \\(\\bdy{${Math.abs(y)}}\\) قدم ${y > 0 ? 'بالا' : 'پایین'}`));
	const head = $derived.by(() => {
		if (view === 'find') return t(`Find \\(${address(...goal)}\\)`, `\\(${address(...goal)}\\) کجاست؟`);
		if (view === 'space') return flying ? t('All three numbers change', 'هر سه عدد عوض می‌شوند') : `\\((x, y, z) = ${address(...p)}\\)`;
		if (view === 'lines') return home ? t('Whose addresses are these?', 'این نشانی‌ها مالِ کیست؟') : t('Every address is new', 'همهٔ نشانی‌ها عوض شدند');
		return `\\((x, y) = ${address(x, y)}\\)`;
	});
	const sub = $derived.by(() => {
		if (view === 'find')
			return found
				? t('Found! Across first, then up: the order matters.', 'پیدایش کردید! اول راست یا چپ، بعد بالا یا پایین: ترتیب مهم است.')
				: t(`You are at \\(${address(x, y)}\\).`, `الان روی \\(${address(x, y)}\\) ایستاده‌اید.`);
		if (view === 'space')
			return flying
				? t('Each of them says how far it is in one direction.', 'هر کدام می‌گوید در یک راستا چقدر راه است.')
				: t('The first two numbers find a place on the floor, and the third says how high above it.', 'دو عددِ اول جایی روی کف را نشان می‌دهند و عددِ سوم می‌گوید چقدر بالاتر از آن.');
		if (view === 'lines')
			return home
				? t('They belong to the two lines, not to the triangle. Take the origin somewhere else, or turn the lines.', 'مالِ دو محورند، نه مالِ مثلث. مبدأ را جای دیگری ببرید یا محورها را بچرخانید.')
				: t('The triangle has not moved at all. Only the origin and the two lines have.', 'مثلث از جایش تکان نخورده. فقط مبدأ و دو محور جابه‌جا شده‌اند.');
		if (first) return t(`The same two numbers in the other order, and you are somewhere else.`, 'همان دو عدد با ترتیبی دیگر، و حالا جای دیگری هستید.');
		return t(`Start at the origin: ${across}, ${up}.`, `از مبدأ شروع کنید: ${across}، ${up}.`);
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D {setup} height={narrow ? 340 : 410} camera={{ position: [0, 8, 9], fov: 24 }} controls={false} label={t('A sheet with two lines of numbers and one point with its address', 'صفحه‌ای با دو محورِ عددها و نقطه‌ای که نشانی دارد')} />
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq" class:found>{@html renderMathInText(head)}</div>
	<div class="sub">{@html renderMathInText(sub)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'read', label: t('Read an address', 'خواندنِ نشانی') },
			{ value: 'find', label: t('Find an address', 'پیدا کردنِ نشانی') },
			{ value: 'space', label: t('In space', 'در فضا') },
			{ value: 'lines', label: t('Other lines', 'محورهای دیگر') }
		]}
	/>
	{#if view === 'read'}<Button onclick={swap} disabled={!swaps}>{t('Swap the numbers', 'جابه‌جاییِ عددها')}</Button>{/if}
	{#if view === 'find'}<Button variant={found ? 'gold' : 'ghost'} onclick={next}>{t('Next', 'بعدی')}</Button>{/if}
	{#if view === 'space' && !still}
		<Button
			disabled={flying}
			onclick={() => {
				flying = true;
				p = [3, 2, 5];
				flights++;
				api?.wake();
			}}>{t('Let it fly', 'پروازش بدهید')}</Button
		>
	{/if}
	{#if view === 'lines'}<Button disabled={home} onclick={() => lay(0, 0, Math.round(lines.turn / 360) * 360)}>{t('Put them back', 'برگرداندن')}</Button>{/if}
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.5rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
		transition: color 0.3s var(--ease);
	}
	.eq.found {
		color: var(--green);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	/* (one line or two: what stands below keeps its place) */
	@container (max-width: 480px) {
		.sub {
			min-height: 3.2em;
		}
	}
</style>
