<script lang="ts">
	// A picture is a list of numbers, and so it is one point (from the fourth film): photos with two, three and four
	// tiles, and then a portrait with 784 of them.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { AXES, address } from '$lib/three/board';
	import { Spark, V } from '$lib/three/glassware';
	import grays from '$lib/three/grays.json';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Mosaic, Photo, Rays, shine } from '$lib/three/mosaic';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, frame, onPlane, turnable } from '$lib/three/touch';
	import { boxWire, chain, lattice } from '$lib/three/wire';
	import { t } from '$lib/i18n';

	type View = 2 | 3 | 4 | 784;
	let view = $state<View>(2);
	let W = $state(800);
	const narrow = $derived(W < 560);

	const small = $state<Record<2 | 3 | 4, number[]>>({ 2: [0.3, 0.65], 3: [0.75, 0.3, 0.55], 4: [0.2, 0.5, 0.1, 0.4] });
	function tint(i: number, g: number) {
		if (view === 784) return;
		small[view][i] = Math.round(100 * clamp(g)) / 100;
		api?.wake();
	}
	let all = $state(false); // the photos that belong to the other places of the square

	const FACE = grays.descartes;
	let pick = $state(14 * 28 + 11);
	let bright = $state<number[]>([]); // the tiles that have been made brighter
	let plays = $state(0);
	const value = (i: number) => (bright.includes(i) ? 1 : (FACE[i] ?? 0));
	function choose(i: number) {
		if (i === pick || i < 0 || i > 783) return;
		pick = i;
		api?.wake();
	}

	let still = $state(false);
	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function look(v: View) {
		view = v;
		all = false;
		bright = [];
		api?.renew();
	}
	const COLORS = ['var(--gold)', 'var(--teal)', 'var(--violet)', 'var(--rose)'];
	const NAMES = $derived([t('first', 'اول'), t('second', 'دوم'), t('third', 'سوم'), t('fourth', 'چهارم')]);

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate, canvas } = ctx;
		still = reducedMotion;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			dispose(): void;
		}
		// the photo and its space: side by side, or on a phone one above the other
		const [PX, PY, SX, SY] = narrow ? [0, 1.95, 0, -1.55] : [-2.45, 0.2, 2.2, 0];
		const place = (turn = 0) => frame(ctx, { w: narrow ? 4.5 : 9.3, h: narrow ? 7.6 : 4.7, side: turn });
		const rnd = (i: number, k = 0) => {
			const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
			return x - Math.floor(x);
		};
		const upright = new THREE.Plane(V(0, 0, 1), 0);

		/** The photo itself, whose tiles can be dragged brighter and darker, with a number under each. */
		function photo(G: InstanceType<typeof THREE.Group>, n: 2 | 3 | 4) {
			const size = { 2: narrow ? 1.12 : 1.3, 3: narrow ? 1.05 : 1.08, 4: narrow ? 0.98 : 1.12 }[n];
			const P = new Photo(n, size);
			P.mesh.position.set(PX - (n === 4 && !narrow ? 0.35 : 0), PY, 0);
			G.add(P.mesh);
			const step = 1.07 * size;
			const at = small[n].map((_, i) => (n === 4 ? V(((i % 2) - 0.5) * step, (0.5 - Math.floor(i / 2)) * step) : V((i - (n - 1) / 2) * step)));
			const v = small[n].map((g) => new Follow(g, 13));
			const warm = small[n].map(() => new Follow(0, 14));
			const tags = small[n].map((_, i) => new Tag(ctx, '0', { size: narrow ? 1.02 : 1.18, color: COLORS[i] }));
			let from = [0, 0];
			const touches = small[n].map(
				(_, i) =>
					new Touch(ctx, {
						label: t(`the ${NAMES[i]} tile; drag it up or down, or use the arrow keys`, `کاشیِ ${NAMES[i]}؛ آن را بالا یا پایین بکشید یا از کلیدهای جهت‌نما استفاده کنید`),
						drag: (_, y, begin) => {
							if (begin) from = [y, small[n][i]];
							else tint(i, from[1] + (from[0] - y) / 130);
						},
						key: (dx, dy) => tint(i, small[n][i] + 0.05 * (dx || dy)),
						value: () => ({ now: small[n][i], min: 0, max: 1, text: small[n][i].toFixed(2) })
					})
			);
			return {
				v,
				step: (dt: number) => [...v.map((f, i) => f.step(small[n][i], dt, reducedMotion)), ...warm.map((f, i) => f.step(touches[i].hot || touches[i].held ? 1 : 0, dt, reducedMotion))].some(Boolean),
				pose() {
					at.forEach((p, i) => {
						P.set(i, p, v[i].x, 1, 1 + 0.03 * warm[i].x, warm[i].x);
						// (the numbers of four tiles stand beside them, on the outer side)
						const side = n === 4 ? V((i % 2 ? 1 : -1) * 0.5 * size) : V(0, -0.5 * size);
						tags[i].write(v[i].x.toFixed(2)).pin(p.clone().add(side), P.mesh);
						if (n === 4) tags[i].show(1, (i % 2 ? 1 : -1) * (narrow ? 27 : 32), 0);
						else tags[i].show(1, 0, narrow ? 18 : 21);
					});
				},
				touch: () => at.forEach((p, i) => touches[i].over(P.mesh, size, size, true, 30, p)),
				dispose() {
					for (const x of touches) x.remove();
					for (const x of tags) x.h.remove();
				}
			};
		}

		// two tiles: every photo is a place in a square
		function two(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const F = photo(G, 2);
			const S = narrow ? 3.15 : 3.45;
			const Q = new THREE.Group();
			Q.position.set(SX - S / 2, SY - S / 2 + (narrow ? 0.1 : 0.12), 0);
			G.add(Q);
			const rim = chain([V(), V(S), V(S, S), V(0, S)], true, { width: 1.5, halo: 10, tone: 'ivory', order: 1.6 });
			const grid = lattice(
				[0.2, 0.4, 0.6, 0.8].flatMap((a) => [
					[V(a * S), V(a * S, S)],
					[V(0, a * S), V(S, a * S)]
				]),
				{ width: 0.72, halo: 6, tone: 'blue', order: 1.5 }
			);
			const diagonal = new Thread(60, { width: 1.6, halo: 12, waves: 0.8, tone: 'violet', order: 2 }).lay(straight(V(), V(S, S)));
			const mini = new Photo(50, 0.058 * S, 2.5);
			const way = chain([V(), V(), V()], false, { width: 2.2, halo: 13, tone: AXES.slice(0, 2), order: 4, onGlass: true });
			const light = new Spark('gold', 0.095, 8);
			Q.add(rim.mesh, grid.mesh, diagonal.mesh, mini.mesh, way.mesh, light);
			rim.fade(0.75);
			const size = narrow ? 0.95 : 1.05;
			const ends = [0, 1].flatMap((axis) => [0, 1].map((n) => ({ axis, n, tag: new Tag(ctx, `${n}`, { size, color: 'var(--ink-dim)' }) })));
			const feet = [0, 1].map((i) => new Tag(ctx, '0', { size, color: COLORS[i] }));
			const [others, same, warm] = [new Follow(all ? 1 : 0, 2.6), new Follow(0, 6), new Follow(0, 14)];
			const touch = new Touch(ctx, {
				label: t('the photo as a point of the square; drag it, or use the arrow keys', 'عکس به شکلِ نقطه‌ای در مربع؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				drag: (x, y, begin) => {
					const p = onPlane(ctx, x, y, upright);
					if (begin || !p) return;
					tint(0, (p.x - Q.position.x) / S);
					tint(1, (p.y - Q.position.y) / S);
				},
				key: (dx, dy) => {
					tint(0, small[2][0] + 0.05 * dx);
					tint(1, small[2][1] + 0.05 * dy);
				},
				value: () => ({ now: small[2][0], min: 0, max: 1, text: `(${small[2].map((g) => g.toFixed(2)).join(', ')})` })
			});
			return {
				step: (dt) => [F.step(dt), others.step(all ? 1 : 0, dt, reducedMotion), same.step(Math.abs(small[2][0] - small[2][1]) < 0.015 ? 1 : 0, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion)].some(Boolean),
				pose() {
					place();
					F.pose();
					const [a, b] = F.v.map((f) => f.x);
					grid.fade(0.42 * (1 - 0.6 * others.x));
					way.set([V(), V(a * S), V(a * S, b * S)]).fade(1.05 * (1 - 0.65 * others.x));
					light.position.set(a * S, b * S, 0.02);
					light.scale.setScalar(1 + 0.22 * warm.x);
					diagonal.at(1, 0.95 * Math.max(same.x, 0.6 * others.x));
					for (let i = 0; i < 25; i++) {
						const [x, y] = [((i % 5) + 0.5) / 5, (Math.floor(i / 5) + 0.5) / 5];
						// they step aside where the light is
						const near = seg(Math.hypot(x - a, y - b), 0.03, 0.13);
						const k = seg(others.x, 0.5 * rnd(i), 0.5 * rnd(i) + 0.5) * lerp(0.25, 1, near);
						mini.set(2 * i, V(x * S - 0.031 * S, y * S), x, k);
						mini.set(2 * i + 1, V(x * S + 0.031 * S, y * S), y, k);
					}
					const gap = narrow ? 15 : 18;
					ends.forEach(({ axis, n, tag }) => {
						const far = seg(Math.abs((axis ? b : a) - n), 0.08, axis ? 0.13 : 0.2);
						tag.pin(axis ? V(0, n * S) : V(n * S), Q).show(far, axis ? -gap + 3 : 0, axis ? 0 : gap);
					});
					feet[0].write(a.toFixed(2)).pin(V(a * S), Q).show(1, 0, gap);
					feet[1].write(b.toFixed(2)).pin(V(0, b * S), Q).show(1, narrow ? -24 : -29, 0);
				},
				touch() {
					F.touch();
					touch.over(light, 0, 0, true, 44);
				},
				dispose() {
					F.dispose();
					touch.remove();
					for (const x of [...ends.map((e) => e.tag), ...feet]) x.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// three tiles: a cube. Four: there is no room for the fourth direction
		const more = (n: 3 | 4) => (): Picture => {
			const G = new THREE.Group();
			scene.add(G);
			const F = photo(G, n);
			const S = n === 3 ? (narrow ? 2.5 : 2.75) : narrow ? 2.1 : 2.5;
			const h = S / 2;
			const Q = new THREE.Group();
			Q.position.set(SX + (n === 3 ? 0 : narrow ? 0.3 : 0.4), SY, 0);
			G.add(Q);
			const box = boxWire(V(-h, -h, -h), V(h, h, h), { width: 1.4, halo: 10, tone: 'ivory', order: 2 });
			const way = chain([V(), V(), V(), V()], false, { width: 2.3, halo: 13, tone: AXES.slice(0, 3), order: 4 });
			const light = new Spark('gold', 0.095, 8);
			const corner = V(-h, -h, h);
			const arms = [V(S), V(0, S), V(0, 0, -S)].map((d, i) => new Thread(24, { width: 2.3, halo: 14, waves: 0.4, tone: AXES[i], order: 3 }).lay(straight(corner, corner.clone().addScaledVector(d, 1.1))));
			const lost = new Thread(24, { width: 2.3, halo: 15, waves: 0.4, tone: 'rose', order: 3 });
			const tip = new Spark('rose', 0.075, 7);
			Q.add(box.mesh);
			if (n === 3) Q.add(way.mesh, light);
			else Q.add(...arms.map((a) => a.mesh), lost.mesh, tip);
			box.fade(n === 3 ? 0.75 : 0.22);
			const hand = turnable(ctx, { side: -0.5, up: 0.22, low: -0.5, high: 0.9 });
			let clock = 0;
			return {
				step(dt) {
					clock += reducedMotion ? 0 : dt;
					return [F.step(dt), hand.held].some(Boolean);
				},
				pose() {
					place();
					F.pose();
					Q.rotation.set(hand.up, hand.side + 0.16 * Math.sin(0.35 * clock), 0);
					if (n === 3) {
						const [a, b, c] = F.v.map((f) => (f.x - 0.5) * S);
						const p = V(a, b, -c);
						way.set([corner, V(a, -h, h), V(a, b, h), p]).fade(1.05);
						light.position.copy(p);
						return;
					}
					arms.forEach((a) => a.at(1, 1));
					const a = 0.5 * clock + 2.2;
					const th = 0.9 + 0.58 * Math.sin(0.83 * a + 0.5);
					const e = V(Math.cos(a) * Math.sin(th), Math.cos(th), Math.sin(a) * Math.sin(th))
						.multiplyScalar(0.48 * S)
						.add(corner);
					lost.lay(straight(corner, e)).at(1, 1.05);
					tip.position.copy(e);
				},
				touch: () => F.touch(),
				dispose() {
					F.dispose();
					hand.held = false;
					canvas.style.cursor = '';
					disposeTree(G);
					scene.remove(G);
				}
			};
		};

		// a portrait: 784 tiles, 784 numbers, one point
		function face(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const s = narrow ? 0.128 : 0.146;
			const home = V(PX + (narrow ? 0 : 0.05), PY + (narrow ? -0.05 : -0.2), 0);
			const at = (i: number) => V(((i % 28) - 13.5) * s, (13.5 - Math.floor(i / 28)) * s);
			const M = new Mosaic(s).back(28, 28);
			const fly = new Mosaic(s, 784, 'gold', 4.5);
			M.mesh.position.copy(home);
			const H = new THREE.Group();
			H.position.set(SX + (narrow ? 0 : 0.1), SY + (narrow ? -0.25 : -0.1), 0);
			const rays = new Rays(784, narrow ? 1.5 : 1.85);
			const ray = new Thread(24, { width: 1.9, halo: 13, waves: 0.4, tone: 'gold', order: 4.6 });
			const light = new Spark('gold', 0.12, 9);
			H.add(rays.mesh, ray.mesh, light);
			G.add(M.mesh, fly.mesh, H);
			// the picture comes, then all its tiles go into one point, and round it there are as many directions as tiles
			const [COME, GO, END] = [0.2, 2, 4.6];
			let seen = plays;
			let time = reducedMotion ? END + 2 : 0;
			const up = Array.from({ length: 784 }, () => new Follow(0, 9)); // how far a tile stands out
			const more = Array.from({ length: 784 }, () => new Follow(0, 5)); // how much brighter it has been made
			const turn = [new Follow(0, 7), new Follow(0, 7), new Follow(0, 7)]; // where the ray points
			const aim = (i: number) => {
				// (one that is seen from the side, not from its tip)
				const d = rays.d[(i * 331) % 784].clone();
				d.z *= 0.45;
				return d.normalize();
			};
			aim(pick).toArray().forEach((x, i) => turn[i].put(x));
			const under = (x: number, y: number) => {
				const p = onPlane(ctx, x, y, upright);
				if (!p) return;
				const [c, r] = [Math.floor((p.x - home.x) / s + 14), Math.floor(14 - (p.y - home.y) / s)];
				if (c >= 0 && c < 28 && r >= 0 && r < 28) choose(28 * r + c);
			};
			const touch = new Touch(ctx, {
				label: t('the portrait; point at a tile, or use the arrow keys', 'چهره؛ روی یک کاشی بروید یا از کلیدهای جهت‌نما استفاده کنید'),
				scroll: 'pan-y',
				drag: (x, y) => under(x, y),
				key: (dx, dy) => choose(pick + dx - 28 * dy),
				value: () => ({ now: pick + 1, min: 1, max: 784, text: t(`tile ${pick + 1}: ${value(pick).toFixed(2)}`, `کاشیِ ${pick + 1}: ${value(pick).toFixed(2)}`) })
			});
			touch.el.addEventListener('pointermove', (e) => {
				if (e.pointerType !== 'mouse' || touch.held) return;
				const r = ctx.container.getBoundingClientRect();
				under(e.clientX - r.left, e.clientY - r.top);
			});
			touch.el.style.cursor = 'crosshair';
			let clock = 0;
			const v = V();
			return {
				step(dt) {
					clock += reducedMotion ? 0 : dt;
					if (seen !== plays) [seen, time] = [plays, reducedMotion ? END + 2 : GO];
					const go = time < END + 2;
					if (go) time += dt;
					const d = aim(pick).toArray();
					let on = go;
					for (let i = 0; i < 784; i++) {
						if (up[i].step(i === pick ? 1 : 0, dt, reducedMotion)) on = true;
						if (more[i].step(bright.includes(i) ? 1 : 0, dt, reducedMotion)) on = true;
					}
					for (let i = 0; i < 3; i++) if (turn[i].step(d[i], dt, reducedMotion)) on = true;
					return on;
				},
				pose() {
					place();
					for (let i = 0; i < 784; i++) {
						const [x, y] = [i % 28, Math.floor(i / 28)];
						const [k, u] = [seg(time, COME + 0.022 * (x + y), COME + 0.022 * (x + y) + 0.5), up[i].x];
						const g = shine(lerp(FACE[i], 1, more[i].x));
						const z = lerp(0.05, 0.22, u);
						M.set(i, at(i).setZ(z / 2), 1 + 0.5 * u, z, clamp(g + 0.3 * u), k);
						const f = seg(time, GO + 1.1 * rnd(i), GO + 1.5 + 1.1 * rnd(i));
						v.copy(at(i)).add(home).lerp(H.position, f);
						v.y += 0.6 * Math.sin(Math.PI * f) * (rnd(i, 3) - 0.3);
						v.z = 0.1 + 0.5 * Math.sin(Math.PI * f);
						fly.set(i, v, lerp(1, 0.09, f), lerp(0.05, 0.012, f), clamp(g + 0.4 * f), seg(f, 0.001, 0.05) * (1 - seg(f, 0.86, 1)));
					}
					M.done().under(seg(time, COME + 1.1, COME + 1.7));
					fly.done();
					fly.mesh.visible = time > GO && time < END;
					const born = seg(time, GO + 1.2, END - 0.2);
					const open = seg(time, END - 0.6, END + 1.2);
					rays.at(lerp(0.4, 1, open), open);
					rays.mesh.rotation.set(0.12 * Math.sin(0.22 * clock), 0.1 * clock, 0);
					// every tile that has become brighter has taken the point a little further, in its own direction
					const move = V();
					bright.forEach((i) => move.addScaledVector(aim(i), 0.5 * more[i].x));
					more.forEach((f, i) => !bright.includes(i) && f.x > 0 && move.addScaledVector(aim(i), 0.5 * f.x));
					move.multiplyScalar(1 / (1 + 0.45 * move.length()));
					light.position.copy(move);
					light.fade(born);
					const d = V(turn[0].x, turn[1].x, turn[2].x).normalize();
					ray.lay(straight(move, move.clone().addScaledVector(d, narrow ? 1.2 : 1.45))).at(seg(time, END, END + 0.8), 0.95 * open);
				},
				touch: () => touch.over(M.mesh, 28 * s, 28 * s),
				dispose() {
					touch.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { 2: two, 3: more(3), 4: more(4), 784: face };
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

	const two2 = (n: number) => n.toFixed(2);
	const eq = $derived.by(() => {
		if (view !== 784) return `\\(${address(...small[view].map(two2))}\\)`;
		const near = [pick - 1, pick, pick + 1].filter((i) => i >= 0 && i < 784).map((i) => (i === pick ? `\\cyc{${two2(value(i))}}` : two2(value(i))));
		return `\\((${pick > 1 ? '\\ldots,\\,' : ''}${near.join(',\\,')}${pick < 782 ? ',\\,\\ldots' : ''})\\)`;
	});
	const sub = $derived.by(() => {
		if (view === 784) {
			if (bright.includes(pick)) return t('One tile is brighter, and the point has moved a little in that direction.', 'یک کاشی روشن‌تر شد و نقطه در همان راستا کمی جابه‌جا شد.');
			return t(`This is tile \\(${pick + 1}\\) of \\(784\\). It has a direction of its own.`, `این کاشیِ \\(${pick + 1}\\) از \\(784\\) است و راستایی مخصوصِ خودش دارد.`);
		}
		if (view === 4) return t('Nobody can draw a fourth direction at right angles to the other three. The four numbers do not mind.', 'هیچ‌کس نمی‌تواند راستای چهارمی بکشد که بر سه تای دیگر عمود باشد. ولی چهار عدد کاری به این ندارند.');
		if (view === 3) return t('Three tiles, three numbers: the photo is a point in a cube.', 'سه کاشی، سه عدد: عکس نقطه‌ای در یک مکعب است.');
		const [a, b] = small[2];
		if (Math.abs(a - b) < 0.015) return a < 0.02 ? t('Both tiles are black. This photo lies in the corner \\((0,0)\\).', 'هر دو کاشی سیاه‌اند. جای این عکس در گوشهٔ \\((0,0)\\) است.') : a > 0.98 ? t('Both tiles are white. This photo lies in the corner \\((1,1)\\).', 'هر دو کاشی سفیدند. جای این عکس در گوشهٔ \\((1,1)\\) است.') : t('Two equal grays. All the photos of this kind lie on one line.', 'دو خاکستریِ یکسان. همهٔ عکس‌هایی که این‌طورند روی یک خط‌اند.');
		return all ? t('Every place of the square is a photo, and every photo with two tiles is somewhere in it.', 'هر جای مربع یک عکس است، و هر عکسِ دوکاشی‌ای جایی در آن دارد.') : t('Two tiles, two numbers: the photo is a point in a square. \\(0\\) is black and \\(1\\) is white.', 'دو کاشی، دو عدد: عکس نقطه‌ای در یک مربع است. \\(0\\) سیاه است و \\(1\\) سفید.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D {setup} height={narrow ? 520 : 400} camera={{ position: [0, 0, 14], fov: 24 }} controls={false} label={t('A picture made of tiles, and the point that has the same numbers as its address', 'تصویری از کاشی‌ها و نقطه‌ای که نشانی‌اش همان عددهاست')} />
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{@html renderMathInText(sub)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Number of tiles', 'تعدادِ کاشی‌ها')}
		options={[
			{ value: 2, label: t('Two tiles', 'دو کاشی') },
			{ value: 3, label: t('Three', 'سه تا') },
			{ value: 4, label: t('Four', 'چهار تا') },
			{ value: 784, label: t('A portrait', 'یک چهره') }
		]}
	/>
	{#if view === 2}
		<Button
			active={all}
			onclick={() => {
				all = !all;
				api?.wake();
			}}>{t('All the photos', 'همهٔ عکس‌ها')}</Button
		>
	{:else if view === 784}
		<Button
			active={bright.includes(pick)}
			onclick={() => {
				bright = bright.includes(pick) ? bright.filter((i) => i !== pick) : [...bright, pick];
				api?.wake();
			}}>{bright.includes(pick) ? t('As it was', 'مثلِ قبل') : t('Brighten this tile', 'روشن‌تر کردنِ این کاشی')}</Button
		>
		{#if !still}
			<Button
				variant="subtle"
				onclick={() => {
					plays++;
					api?.wake();
				}}>{t('Into the point again', 'دوباره جمع شدن در نقطه')}</Button
			>
		{/if}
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
