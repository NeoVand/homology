<script lang="ts">
	// The straight-line homotopy with something to look at (from the fourth film): every point of a circle walks straight
	// out to a square, at its own pace, and all of them arrive at the same moment. One dimension up, a sphere becomes a
	// cube by the same formula.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree, glassMesh, setGlassFade } from '$lib/three/materials';
	import { Follow, TAU, clamp, lerp, seg } from '$lib/three/motion';
	import { Beads } from '$lib/three/rings';
	import { Tag } from '$lib/three/tags';
	import { Touch, change, frame, onPlane, turnable } from '$lib/three/touch';
	import { boxWire, chain, lattice } from '$lib/three/wire';
	import { t } from '$lib/i18n';

	type View = 'flat' | 'solid';
	let view = $state<View>('flat');
	let W = $state(800);
	const narrow = $derived(W < 560);
	let time = $state(0);
	/** where the chosen point p stands on the circle, in degrees */
	let where = $state(34);
	/** half a side of the square; the circle has radius 1 */
	const HALF = 1.7;

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void time;
		void where;
		api?.wake();
	});
	function look(v: View) {
		view = v;
		api?.renew();
	}

	/** straight out from the middle, through the point p, to the square or the cube */
	const far = (...x: number[]) => HALF / Math.max(...x.map(Math.abs));

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, container, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		type P3 = ReturnType<typeof V>;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch?(): void;
			dispose(): void;
		}
		const at = new Follow(time, 14);

		function flat(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const to = (a: number, x: number, out = V()) => {
				const [c, s] = [Math.cos(a), Math.sin(a)];
				return out.set(c, s, 0).multiplyScalar(lerp(1, far(c, s), x));
			};
			const N = 128;
			const angle = (i: number) => TAU * (i / N) + TAU / 8;
			const ring = (x: number) => Array.from({ length: N }, (_, i) => to(angle(i), x));
			const circle = chain(ring(0), true, { width: 1.2, halo: 8, tone: 'gold', order: 2 });
			const square = chain([V(HALF, HALF), V(-HALF, HALF), V(-HALF, -HALF), V(HALF, -HALF)], true, { width: 1.5, halo: 10, tone: 'teal', order: 2 });
			const moving = chain(ring(0), true, { width: 2.6, halo: 16, order: 4 });
			const n = 32;
			const around = Array.from({ length: n }, (_, i) => (TAU * i) / n + TAU / 8);
			const ways = lattice(around.map((a): [P3, P3] => [to(a, 0), to(a, 1)]), { width: 1, halo: 7, tone: 'gold', order: 2 });
			const [walkers, goals] = [new Beads(n, 0.036, 'gold', 'teal', 6), new Beads(n, 0.03, 'teal', 'teal', 5)];
			around.forEach((a, i) => goals.set(i, to(a, 1), 1, 0));
			// the chosen point: its ray from the middle, itself, and where it goes
			const O = new Spark('violet', 0.045, 7);
			const ray = chain([V(), V(), V()], false, { width: 1.9, halo: 13, tone: ['violet', 'gold'], order: 3 });
			const [q, p] = [new Spark('teal', 0.06, 8), new Spark('gold', 0.075, 9)];
			G.add(circle.mesh, square.mesh, ways.mesh, moving.mesh, walkers.g, goals.g, O, ray.mesh, q, p);
			const names = [new Tag(ctx, 'p', { size: 1.35, color: 'var(--gold)' }), new Tag(ctx, 'q', { size: 1.35, color: 'var(--teal)' })];
			const plane = new THREE.Plane(V(0, 0, 1), 0);
			const a = new Follow((where * TAU) / 360, 18);
			const touch = new Touch(ctx, {
				label: t('the point p; drag it round the circle, or use the arrow keys', 'نقطهٔ p؛ آن را دورِ دایره بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				drag: (x, y, begin) => {
					const u = onPlane(ctx, x, y, plane);
					if (!begin && u && u.length() > 0.2) where = (Math.round((Math.atan2(u.y, u.x) * 360) / TAU) + 360) % 360;
				},
				key: (dx, dy) => (where = (where + 3 * (dy || -dx) + 360) % 360),
				value: () => ({ now: where, min: 0, max: 360, text: `${where}°` })
			});
			const v = V();
			const warm = new Follow(0, 14);
			return {
				step(dt) {
					// the short way round
					const goal = (where * TAU) / 360;
					const turn = Math.round((a.x - goal) / TAU) * TAU;
					const moves = [at.step(time, dt, reducedMotion), a.step(goal + turn, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion)];
					return moves.some(Boolean);
				},
				pose() {
					frame(ctx, { w: narrow ? 4.5 : 4.6, h: 4.5 });
					const x = at.x;
					for (let i = 0; i < N; i++) to(angle(i), x, moving.P[i]);
					moving.set().fade(1.1);
					circle.fade(0.75);
					square.fade(0.95);
					ways.fade(0.5);
					around.forEach((b, i) => walkers.set(i, to(b, x, v), 1, 1));
					O.fade(0.9);
					to(a.x, 0, ray.P[1]);
					to(a.x, 1, ray.P[2]);
					ray.set().fade(1.15);
					p.position.copy(to(a.x, x));
					p.scale.setScalar(1 + 0.2 * warm.x);
					p.fade(1);
					q.position.copy(ray.P[2]);
					q.fade(1);
					const [c, s] = [Math.cos(a.x), Math.sin(a.x)];
					// p has its name beside the ray, on the side where there is more room; q outside the square
					const side = Math.sin(2 * a.x) > 0 ? 1 : -1;
					names[0].pin(V(0.72 * c + 0.17 * side * s, 0.72 * s - 0.17 * side * c));
					names[0].show(1);
					names[1].pin(to(a.x, 1, V()).add(Math.abs(c) > Math.abs(s) ? V(0.2 * Math.sign(c)) : V(0, 0.22 * Math.sign(s))));
					names[1].show(1);
				},
				touch: () => void touch.over(p, 0, 0, true, 44),
				dispose() {
					touch.remove();
					for (const o of names) o.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		function solid(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const n = 44;
			const turns = [
				[0, 0],
				[0, 1],
				[0, 2],
				[0, 3],
				[1, 0],
				[1, 1]
			].map(([a, b]) => new THREE.Matrix4().makeRotationFromEuler(a ? new THREE.Euler(b ? TAU / 4 : -TAU / 4, 0, 0) : new THREE.Euler(0, (b * TAU) / 4, 0)));
			/** a direction, by its face of the cube and its place there, −1 … 1 either way */
			const face = (f: number, x: number, y: number, out = V()) => out.set(Math.tan((x * TAU) / 8), Math.tan((y * TAU) / 8), 1).applyMatrix4(turns[f]);
			const R = 1.25;
			const go = (d: P3, x: number, out = V()) => {
				const k = lerp(R / d.length(), HALF / Math.max(Math.abs(d.x), Math.abs(d.y), Math.abs(d.z)), x);
				return out.copy(d).multiplyScalar(k);
			};
			const dirs: P3[] = [];
			const uv: number[] = [];
			const index: number[] = [];
			for (let f = 0; f < 6; f++) {
				for (let j = 0; j <= n; j++)
					for (let i = 0; i <= n; i++) {
						const b = dirs.length;
						dirs.push(face(f, (2 * i) / n - 1, (2 * j) / n - 1));
						uv.push(i / n, j / n);
						if (i < n && j < n) index.push(b, b + 1, b + n + 2, b, b + n + 2, b + n + 1);
					}
			}
			const geo = new THREE.BufferGeometry();
			const P = new THREE.BufferAttribute(new Float32Array(3 * dirs.length), 3);
			const Q = new THREE.BufferAttribute(new Float32Array(3 * dirs.length), 3);
			geo.setAttribute('position', P);
			geo.setAttribute('normal', Q);
			geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
			geo.setIndex(index);
			const [v, e1, e2] = [V(), V(), V()];
			function shape(x: number) {
				const h = 0.004;
				for (let f = 0, b = 0; f < 6; f++)
					for (let j = 0; j <= n; j++)
						for (let i = 0; i <= n; i++, b++) {
							go(dirs[b], x, v);
							P.setXYZ(b, v.x, v.y, v.z);
							// (the normal belongs to its own face, so an edge is an edge)
							const [X, Y] = [(2 * i) / n - 1, (2 * j) / n - 1];
							const [sx, sy] = [X > 0 ? -h : h, Y > 0 ? -h : h];
							go(face(f, X + sx, Y, e1), x, e1).sub(v).multiplyScalar(Math.sign(sx));
							go(face(f, X, Y + sy, e2), x, e2).sub(v).multiplyScalar(Math.sign(sy));
							e1.cross(e2).normalize();
							Q.setXYZ(b, e1.x, e1.y, e1.z);
						}
				P.needsUpdate = Q.needsUpdate = true;
			}
			let made = at.x;
			shape(made);
			const skin = glassMesh(geo, { film: 1.15, grid: [4, 4], gridStrength: 0.14, hue: 0.04 });
			setGlassFade(skin, 1);
			const box = boxWire(V(-HALF, -HALF, -HALF), V(HALF, HALF, HALF), { width: 1.5, halo: 10, tone: 'teal', order: 5 });
			G.add(skin, box.mesh);
			// the twelve edges of the cube, as they grow out of the sphere
			const m = 20;
			const corner = (z: number) => V(z & 1 ? 1 : -1, z & 2 ? 1 : -1, z & 4 ? 1 : -1);
			const creases = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) =>
				[1, 2, 4]
					.filter((q) => !(i & q))
					.map((q) => {
						const wire = chain(Array.from({ length: m + 1 }, () => V()), false, { width: 1.8, halo: 12, tone: 'gold', lift: 0.03, order: 6 });
						G.add(wire.mesh);
						return { a: corner(i), b: corner(i | q), wire };
					})
			);
			const grid = [-0.75, -0.25, 0.25, 0.75];
			const spots = [0, 1, 2, 3, 4, 5].flatMap((f) => grid.flatMap((X) => grid.map((Y) => ({ f, X, Y, d: face(f, X, Y) }))));
			const beads = new Beads(spots.length, 0.045, 'gold', 'teal', 8);
			const ways = lattice(spots.map(({ d }): [P3, P3] => [go(d, 0), go(d, 1)]), { width: 1.1, halo: 8, tone: 'gold', order: 7 });
			G.add(beads.g, ways.mesh);
			const turn = turnable(ctx, { low: -0.5, high: 0.6 });
			turn.cursor();
			const eye = V();
			const nn = V();
			return {
				step: (dt) => at.step(time, dt, reducedMotion),
				pose() {
					frame(ctx, { w: 6.15, h: 6.15, up: clamp(16 + (turn.up * 360) / TAU, -40, 75) });
					G.rotation.y = 0.5 + turn.side;
					G.updateMatrixWorld();
					const x = at.x;
					if (Math.abs(x - made) > 1e-5) shape((made = x));
					box.fade(0.95 * (1 - 0.55 * x));
					const edge = 0.95 * seg(x, 0.06, 0.6);
					for (const { a, b, wire } of creases) {
						if (edge > 0.002) {
							for (let i = 0; i <= m; i++) go(v.copy(a).lerp(b, i / m), x, wire.P[i]).multiplyScalar(1.002);
							wire.set();
						}
						wire.fade(edge);
					}
					G.worldToLocal(eye.copy(camera.position));
					spots.forEach(({ f, X, Y, d }, i) => {
						// what turns away from us goes out softly, long before the rim could cut it
						const h = 0.01;
						nn.copy(go(face(f, X + h, Y, e1), x, e1))
							.sub(go(face(f, X - h, Y, e2), x, e2))
							.cross(go(face(f, X, Y + h, e1), x, e1).sub(go(face(f, X, Y - h, e2), x, e2)))
							.normalize();
						if (nn.dot(d) < 0) nn.negate();
						go(d, x, v);
						const k = seg(nn.dot(e1.copy(eye).sub(v).normalize()), lerp(0.12, 0.03, x), lerp(0.42, 0.2, x));
						beads.set(i, v.addScaledVector(nn, 0.03), k, 1);
						ways.k[i] = 0.85 * k * (1 - seg(x, 0.96, 1));
						ways.from[i] = x;
					});
					ways.set().fade(1);
				},
				dispose() {
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { flat, solid };
		let now: Picture = make[view]();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => now.touch?.());
		void container;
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

	const two = (x: number) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('-', '{-}');
	const pair = (c: string, x: number, y: number) => `\\${c}{(${two(x)},\\,${two(y)})}`;
	const numbers = $derived.by(() => {
		const a = (where * TAU) / 360;
		const [x, y] = [Math.cos(a), Math.sin(a)];
		const k = far(x, y);
		const m = lerp(1, k, time);
		return `\\(${two(1 - time)}\\,${pair('cyc', x, y)} + ${two(time)}\\,${pair('bdy', k * x, k * y)} = (${two(m * x)},\\,${two(m * y)})\\)`;
	});
	const says = $derived.by(() => {
		if (time < 0.005) return view === 'flat' ? t('Every point is still on the circle.', 'هنوز همهٔ نقطه‌ها روی دایره‌اند.') : t('Every point is still on the sphere.', 'هنوز همهٔ نقطه‌ها روی کره‌اند.');
		if (time > 0.995)
			return view === 'flat' ? t('All of them have arrived, and together they are the square.', 'همه رسیده‌اند و با هم شده‌اند مربع.') : t('All of them have arrived, and together they are the cube.', 'همه رسیده‌اند و با هم شده‌اند مکعب.');
		return t('Every point has gone the same share of its own way.', 'هر نقطه همان سهم از راهِ خودش را رفته است.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 340 : 400}
			camera={{ position: [0, 0, 12], fov: 24 }}
			controls={false}
			label={view === 'flat' ? t('A circle inside a square; every point of the circle walks straight out to the square', 'دایره‌ای داخلِ یک مربع؛ هر نقطهٔ دایره راست به سمتِ مربع می‌رود') : t('A sphere inside a cube; every point of the sphere walks straight out to the cube', 'کره‌ای داخلِ یک مکعب؛ هر نقطهٔ کره راست به سمتِ مکعب می‌رود')}
		/>
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText('\\(H(p, t) = (1-t)\\,\\cyc{p} + t\\,\\bdy{q}\\)')}</div>
	{#if view === 'flat'}<div class="num">{@html renderMathInText(numbers)}</div>{/if}
	<div class="sub">{says}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('What moves', 'چه چیزی حرکت می‌کند')}
		options={[
			{ value: 'flat', label: t('Circle and square', 'دایره و مربع') },
			{ value: 'solid', label: t('Sphere and cube', 'کره و مکعب') }
		]}
	/>
	<Timeline bind:value={time} duration={4} label={t('The film from 0 to 1', 'فیلم از ۰ تا ۱')} readout={(v) => `t = ${v.toFixed(2)}`} />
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
	.num {
		margin-top: 0.25rem;
		font-size: 0.95rem;
		color: var(--ink);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.num {
			font-size: 0.8rem;
		}
		.sub {
			min-height: 3.2em;
		}
	}
</style>
