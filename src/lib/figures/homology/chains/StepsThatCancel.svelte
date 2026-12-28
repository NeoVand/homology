<script lang="ts">
	// Walk once round every triangle: a step on an inner edge meets its way back, and only the rim is left. On a
	// torus there is no rim, and nothing is left at all (all three pictures are from the second film).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { V, aimDart, dart, onGlass } from '$lib/three/glassware';
	import { Net, offRing, pixelsPerUnit, type NetEdge } from '$lib/three/lines';
	import { disposeTree, glassMesh, type PaletteName } from '$lib/three/materials';
	import { Clock, Follow, TAU, clamp, lerp, seg, win } from '$lib/three/motion';
	import { surfaceGeometry, surfaceNormal, torus } from '$lib/three/surfaces';
	import { Thread, straight } from '$lib/three/thread';
	import type * as THREE_NS from 'three';
	import { Curls, Tiles, type Turn } from '$lib/three/tiles';
	import { change, frame, turnable } from '$lib/three/touch';
	import { num, t } from '$lib/i18n';
	import { patch, torusTriangles, walkRound, type Knot } from './chains';

	type View = 'two' | 'many' | 'closed';
	const RINGS = 4;
	const [NU, NV] = [20, 10];
	let view = $state<View>('two');
	let size = $state(RINGS);
	let cancelled = $state(false);

	const count = $derived(
		view === 'two'
			? walkRound([[[0, 1], [-1, 0], [0, 0]], [[0, 0], [1, 0], [0, 1]]])
			: view === 'many'
				? walkRound(patch(size).map((x) => x.tri))
				: walkRound(torusTriangles(NU, NV), ([i, j]) => `${i % NU},${j % NV}`)
	);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	let W = $state(800);
	const narrow = $derived(W < 560);
	$effect(() => {
		void [size, cancelled];
		api?.wake();
	});
	function look(v: View) {
		if (v === view) return;
		view = v;
		cancelled = false;
		api?.renew();
	}

	interface Picture {
		step(dt: number): boolean;
		pose(): void;
		dispose(): void;
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate, camera, container } = ctx;
		const Z = V(0, 0, 1);
		let time = 0;
		const hand = turnable(ctx, { low: -0.5, high: 0.5 });

		/** once round the corners of a many-sided figure (hardly rounded: a line cannot turn on the spot) */
		const round = (P: THREE_NS.Vector3[], bend = 0.09) => {
			const [n, a, b] = [P.length, V(), V()];
			const b0 = bend / P[0].distanceTo(P[1]);
			return (x: number, o: THREE_NS.Vector3) => {
				const u = (((x % 1) + 1) % 1) * n;
				const i = Math.round(u) % n;
				const s = u - Math.round(u);
				const side = (j: number, k: number, y: number, out: THREE_NS.Vector3) => out.copy(P[(j + n) % n]).lerp(P[(k + n) % n], y);
				if (Math.abs(s) >= b0) return s > 0 ? side(i, i + 1, s, o) : side(i, i - 1, -s, o);
				const y = (s / b0 + 1) / 2;
				side(i, i - 1, b0, a);
				side(i, i + 1, b0, b);
				return o.copy(P[i]).multiplyScalar(2 * y * (1 - y)).addScaledVector(a, (1 - y) ** 2).addScaledVector(b, y * y);
			};
		};
		/** a thread that lies on glass keeps its own colour there */
		const inked = (th: Thread) => {
			th.mesh.material.blending = THREE.NormalBlending;
			return onGlass(th.mesh);
		};

		/** two triangles: the shared edge is walked twice, once in each direction */
		function two(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const k = 2.54;
			const h = (k * Math.sqrt(3)) / 2;
			const [up, down, left, right] = [V(0, k / 2), V(0, -k / 2), V(-h), V(h)];
			const tris = [[up, left, down], [down, right, up]];
			const tiles = tris.map((T) => new Tiles(T, { edge: 0.16 }));
			G.add(...tiles);
			// the two walks run just inside the edges; the third step of each is on the edge they share
			const steps = tris.flatMap((T, j) => {
				const c = T[0].clone().add(T[1]).add(T[2]).multiplyScalar(1 / 3);
				const q = T.map((p) => p.clone().lerp(c, 0.155));
				return [0, 1, 2].map((i) => {
					const [a, b] = [q[i], q[(i + 1) % 3]];
					const tone: PaletteName = j ? 'violet' : 'gold';
					const th = new Thread(60, { width: 1.8, halo: 12, waves: 0.7, phase: 0.2 * i, tone });
					th.lay(straight(a, b));
					const d = onGlass(dart(a.clone().lerp(b, 0.54), b.clone().sub(a), Z, tone, 0.21));
					G.add(inked(th), d);
					return { th, d, shared: i === 2, at: 0.5 + 0.55 * i + 2 * j };
				});
			});
			const corners = [up, left, down, right];
			const rim = new Thread(480, { width: 2.2, halo: 15, waves: 2, tone: 'teal', closed: true }).lay(round(corners));
			const darts = corners.map((p, i) => {
				const q = corners[(i + 1) % 4];
				return onGlass(dart(p.clone().lerp(q, 0.54), q.clone().sub(p), Z, 'teal', 0.26));
			});
			G.add(inked(rim), ...darts);
			const END = 4.4;
			const [draw, meet] = [new Clock(reducedMotion ? END : 0), new Clock(cancelled ? 3.6 : 0)];
			return {
				// (whoever presses the button early need not wait for the walks to be finished)
				step: (dt) => [draw.step(END, dt * (cancelled ? 3 : 1), reducedMotion), draw.t === END && meet.step(cancelled ? 3.6 : 0, dt * (cancelled ? 1 : 2), reducedMotion)].some(Boolean),
				pose() {
					frame(ctx, { w: 5.6, h: 3.7 });
					G.rotation.set(-0.12 + hand.up + (reducedMotion ? 0 : 0.05 * Math.sin(0.4 * time)), clamp(hand.side, -0.8, 0.8) + (reducedMotion ? -0.1 : 0.16 * Math.sin(0.33 * time) - 0.1), 0);
					const [now, m] = [draw.t, meet.t];
					tiles.forEach((x, j) => x.show(seg(now, 0.25 * j - 0.2, 0.25 * j + 0.7)));
					const around = seg(m, 2, 3.2);
					const spot = win(m, 0, 1.2, 0.6, 0.6);
					for (const { th, d, shared, at } of steps) {
						const g = seg(now, at, at + 0.5);
						const o = shared ? (1 - seg(m, 0.9, 2)) * (1 + 0.35 * spot) : (1 - around) * (1 - 0.45 * spot);
						th.at(g, 0.95 * o);
						d.material.opacity = seg(g, 0.6, 1) * Math.min(1, o);
						d.visible = d.material.opacity > 0.003;
					}
					const g = seg(m, 1.7, 3.5);
					rim.at(g, 1.1);
					darts.forEach((d, i) => {
						d.material.opacity = seg(g, (i + 0.5) / 4, (i + 1) / 4);
						d.visible = d.material.opacity > 0.003;
					});
				},
				dispose() {
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		/** many triangles: on the inside everything cancels, and only the rim is left */
		function many(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const k = 0.78;
			const at = ([i, j]: Knot) => V((i + j / 2) * k, (j * k * Math.sqrt(3)) / 2, 0);
			const all = patch(RINGS).map(({ tri, ring }) => {
				const P = tri.map(at);
				return { P, ring, c: P[0].clone().add(P[1]).add(P[2]).multiplyScalar(1 / 3) };
			});
			const tiles = new Tiles(all.flatMap((x) => x.P), { edge: 0.055, rings: all.map((x) => x.ring) });
			const turns = [...all].sort((a, b) => a.c.length() - b.c.length()).map(({ c, ring }): Turn => ({ c, ring, x: V(1), y: V(0, 1), r: 0.169 * k }));
			const curls = onGlass(new Curls(turns, 'gold', 0.1));
			const rim = new Thread(720, { width: 2.4, halo: 16, waves: 2, tone: 'teal', closed: true });
			const darts = Array.from({ length: 6 }, () => onGlass(dart(V(), V(1), Z, 'teal', 0.26)));
			G.add(tiles, curls, inked(rim), ...darts);
			const [draw, meet, wide] = [new Clock(reducedMotion ? 3 : 0), new Clock(cancelled ? 3 : 0), new Follow(size, 5)];
			let laid = 0;
			const lay = (s: number) => {
				if (s === laid) return;
				laid = s;
				const hex = Array.from({ length: 6 }, (_, i) => V(s * k * Math.cos((i * TAU) / 6), s * k * Math.sin((i * TAU) / 6)));
				rim.lay(round(hex));
				darts.forEach((d, i) => aimDart(d, hex[i].clone().lerp(hex[(i + 1) % 6], 0.52), hex[(i + 1) % 6].clone().sub(hex[i]), Z));
			};
			return {
				step: (dt) => [draw.step(3, dt * (cancelled ? 3 : 1), reducedMotion), draw.t === 3 && meet.step(cancelled ? 3 : 0, dt * (cancelled ? 1 : 2), reducedMotion), wide.step(size, dt, reducedMotion)].some(Boolean),
				pose() {
					const r = k * (1.6 + 0.6 * wide.x);
					frame(ctx, { w: 2 * r + 0.9, h: 1.86 * r + 0.8 });
					G.rotation.set(-0.62 + hand.up, 0, 0.12 + hand.side + (reducedMotion ? 0 : 0.05 * time));
					lay(wide.x);
					const m = meet.t;
					tiles.show(seg(draw.t, -0.2, 0.9), wide.x);
					curls.show(seg(draw.t, 0.4, 2.9), 1 - 0.86 * seg(m, 0, 1.4), wide.x);
					const g = seg(m, 0.9, 2.9);
					rim.at(g, 1.15);
					darts.forEach((d, i) => {
						d.material.opacity = seg(g, (i + 0.5) / 6, (i + 1) / 6);
						d.visible = d.material.opacity > 0.003;
					});
				},
				dispose() {
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		/** closed up into a torus: there is no rim, and nothing is left */
		function closed(): Picture {
			const [R, r] = [1.5, 0.66];
			const f = torus(R, r);
			const G = new THREE.Group();
			scene.add(G);
			const glass = glassMesh(surfaceGeometry(f, 200, 90), { grid: [0, 0], gridStrength: 0, film: 1, tint: 'violet', tintMix: 0.25, opacity: 0.93 });
			const [c, d] = [1 / NU, 1 / NV];
			const edges: NetEdge[] = [];
			for (let i = 0; i < NU; i++)
				for (let j = 0; j < NV; j++) {
					const [a, b] = [i * c, j * d];
					edges.push([a, b, a + c, b, 0, 0.1], [a, b, a, b + d, 0, 0.1], [a, b, a + c, b + d, 0, 0.1]);
				}
			// (a hair above the glass, in short pieces: a longer one would dip into the bent surface)
			const net = new Net(edges, torus(R, r + 0.003), offRing(R), 12, { color: 'violet', width: 0.0115 });
			net.at(10);
			const out = V();
			const turns = torusTriangles(NU, NV).map((tri): Turn => {
				const [u, v] = [0, 1].map((e) => (tri[0][e] + tri[1][e] + tri[2][e]) / 3 / (e ? NV : NU));
				const p = V();
				const n = V();
				f(u, v, p);
				surfaceNormal(f, u, v, n).normalize();
				if (n.dot(offRing(R)(p, out)) < 0) n.negate();
				const x = V();
				const y = V();
				f(u + 1e-3, v, x);
				f(u - 1e-3, v, y);
				x.sub(y).normalize();
				y.copy(n).cross(x); // (seen from outside, from x to y is anticlockwise)
				return { c: p.addScaledVector(n, 0.012), x, y, r: 0.066 * Math.sqrt((R + r * Math.cos(TAU * v)) / R) };
			});
			const curls = new Curls(turns.sort((a, b) => a.c.x - b.c.x), 'gold', 0.12);
			G.add(glass, net.lines.obj, curls);
			const [draw, meet] = [new Clock(reducedMotion ? 2.6 : 0), new Clock(cancelled ? 2.2 : 0)];
			return {
				step: (dt) => [draw.step(2.6, dt * (cancelled ? 3 : 1), reducedMotion), draw.t === 2.6 && meet.step(cancelled ? 2.2 : 0, dt * (cancelled ? 1 : 2), reducedMotion)].some(Boolean),
				pose() {
					frame(ctx, { w: 5.1, h: 4.5 });
					G.rotation.set(0.62 + hand.up, hand.side + (reducedMotion ? 0 : 0.1 * time), 0.12);
					const m = seg(meet.t, 0, 2.1);
					net.lines.fit(pixelsPerUnit(camera, container.clientHeight, camera.position.length()));
					net.lines.opacity = lerp(0.6, 0.25, m);
					curls.show(seg(draw.t, 0.2, 2.5), 1 - m);
				},
				dispose() {
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { two, many, closed };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			if (!reducedMotion && !hand.held) time += dt;
			now.pose();
			return moving || hand.held ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => hand.cursor());
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					[hand.side, hand.up, time] = [0, 0, 0];
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const says = $derived.by(() => {
		const { triangles, steps, left } = count;
		const gone = steps - left;
		if (view === 'two')
			return cancelled
				? t(`The shared edge is walked twice, once each way: \\(${gone}\\) steps cancel. The other \\(${left}\\) go round the outside.`, `از یالِ مشترک دو بار رد شده‌ایم، یک بار از هر طرف: این \\(${gone}\\) قدم خط می‌خورند. \\(${left}\\) قدمِ دیگر دورِ کلِ شکل می‌روند.`)
				: t(`Walk once round each triangle, both of them anticlockwise: \\(${steps}\\) steps.`, `دورِ هر مثلث یک بار می‌گردیم، هر دو پادساعتگرد: روی هم \\(${steps}\\) قدم.`);
		if (view === 'many')
			return cancelled
				? t(`\\(${gone}\\) of the \\(${steps}\\) steps cancel, each with its way back. The \\(${left}\\) that are left make up the rim.`, `از \\(${steps}\\) قدم، \\(${gone}\\) تا خط می‌خورند، هر کدام با قدمی در جهتِ مخالف. \\(${left}\\) قدمی که می‌ماند لبهٔ شکل است.`)
				: t(`\\(${triangles}\\) triangles, and once round each of them: \\(${steps}\\) steps.`, `\\(${triangles}\\) مثلث، و دورِ هر کدام یک بار: \\(${steps}\\) قدم.`);
		return cancelled
			? t(`All \\(${steps}\\) steps cancel. A torus has no rim, so nothing is left.`, `هر \\(${steps}\\) قدم خط می‌خورند. چنبره لبه ندارد، پس هیچ چیز نمی‌ماند.`)
			: t(`\\(${triangles}\\) triangles that close up into a torus, and once round each of them: \\(${steps}\\) steps.`, `\\(${triangles}\\) مثلث که با هم یک چنبره می‌سازند، و دورِ هر کدام یک بار: \\(${steps}\\) قدم.`);
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 290 : 400}
		camera={{ position: [0, 0, 14], fov: 26 }}
		controls={false}
		animate
		label={view === 'two'
			? t('Two triangles of glass with a common edge, and an arrow walk round each of them', 'دو مثلثِ شیشه‌ای با یک یالِ مشترک، و یک دورِ پیکان‌دار داخلِ هر کدام')
			: view === 'many'
				? t('A six-sided patch of many triangles, with a small round arrow on each, and its rim', 'یک تکهٔ شش‌ضلعی از مثلث‌های زیاد، با یک پیکانِ گردِ کوچک روی هر کدام، و لبهٔ آن')
				: t('A torus made of triangles, with a small round arrow on each', 'چنبره‌ای از مثلث‌ها، با یک پیکانِ گردِ کوچک روی هر کدام')}
	/>
</div>
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
<div class="says" aria-live="polite"><p>{@html renderMathInText(says)}</p></div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('What is walked round', 'دورِ چه')}
		options={[
			{ value: 'two', label: t('Two triangles', 'دو مثلث') },
			{ value: 'many', label: t('A whole patch', 'یک تکهٔ بزرگ') },
			{ value: 'closed', label: t('A torus', 'یک چنبره') }
		]}
	/>
	<Button variant="gold" onclick={() => (cancelled = !cancelled)}>{cancelled ? t('Bring the steps back', 'قدم‌ها را برگردانید') : t('Let the steps cancel', 'قدم‌ها را خط بزنید')}</Button>
	{#if view === 'many'}
		<Slider bind:value={size} min={1} max={RINGS} step={1} label={t('Triangles', 'مثلث‌ها')} format={(v) => num(6 * v * v)} />
	{/if}
</Controls>

<style>
	.says {
		display: grid;
		place-items: center;
		min-height: 3.4rem;
		padding: 0.2rem 1rem 0.7rem;
		text-align: center;
		text-wrap: balance;
		color: var(--ink);
	}
	.says p {
		margin: 0;
	}
	@container figure (max-width: 34rem) {
		.says {
			min-height: 6.7rem;
		}
	}
</style>
