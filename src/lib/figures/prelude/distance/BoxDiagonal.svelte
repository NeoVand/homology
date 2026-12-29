<script lang="ts">
	// An address in space has three numbers. The distance from the corner takes Pythagoras twice: once on the floor, and once
	// more in the upright triangle that stands on the floor's diagonal. So a stick of seven goes into a box whose longest
	// side is six, and the same formula works for ten numbers (the last two from the fifth film).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { AXES, address } from '$lib/three/board';
	import { Balls, Rods } from '$lib/three/crane';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree, faceMaterial, type PaletteName } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Panels } from '$lib/three/panels';
	import { Tag } from '$lib/three/tags';
	import { change, fit, turnable } from '$lib/three/touch';
	import { Wire, boxWire, chain, lattice } from '$lib/three/wire';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { theme } from '$lib/theme';
	import { texNum } from '$lib/figures/prelude/toolkit/toolkit';

	type View = 'space' | 'stick' | 'more';
	let view = $state<View>('space');
	let W = $state(800);
	const narrow = $derived(W < 560);

	let x = $state(2);
	let y = $state(3);
	let z = $state(2);
	/** the stick, from standing upright in the box (0) to the sum (1) */
	let slant = $state(0);
	/** ten differences, and how many of them count */
	const S = [2, 3, 6, 2, 4, 1, 5, 3, 2, 4];
	let count = $state(3);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void [x, y, z, slant, count];
		api?.wake();
	});
	function look(v: View) {
		view = v;
		api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, onFrame, reducedMotion, project } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			dispose(): void;
		}
		type P3 = ReturnType<typeof V>;
		const turn = turnable(ctx, { low: -0.35, high: 0.7, on: () => view !== 'more' });
		turn.cursor();
		const deg = (a: number) => (a * 180) / Math.PI;
		const size = narrow ? 1.1 : 1.3;

		function space(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			// x comes towards the reader's left, y goes right, z goes up
			const at = (a: number, b: number, c: number, out = V()) => out.set(b - 2, c, a - 2);
			// the three rulers from the corner, and the floor
			const rulers = chain([at(4.5, 0, 0), at(0, 0, 0), at(0, 4.7, 0)], false, { width: 0.9, halo: 7, tone: 'ivory', order: 1.6 });
			const height = lattice([[at(0, 0, 0), at(0, 0, 3.8)]], { width: 0.9, halo: 7, tone: 'ivory', order: 1.6 });
			const floor = lattice(
				[1, 2, 3, 4].flatMap((i): [P3, P3][] => [
					[at(i, 0, 0), at(i, 4.4, 0)],
					[at(0, i, 0), at(4.4, i, 0)]
				]),
				{ width: 0.72, halo: 6, tone: 'blue', order: 1.5 }
			);
			rulers.fade(0.5);
			height.fade(0.5);
			floor.fade(0.42);
			G.add(rulers.mesh, height.mesh, floor.mesh);
			const names = [
				[at(5.1, 0, 0), 'x'],
				[at(0, 5, 0), 'y'],
				[at(0, 0, 4.15), 'z']
			].map(([p, n]) => new Tag(ctx, n as string).pin(p as P3).show(1));
			const tri = (c: PaletteName) => {
				const g = new THREE.BufferGeometry();
				g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
				const m = new THREE.Mesh(g, faceMaterial(c, 0.2));
				m.renderOrder = 2;
				m.frustumCulled = false;
				G.add(m);
				return (P: P3[]) => {
					P.forEach((p, i) => g.attributes.position.setXYZ(i, p.x, p.y, p.z));
					g.attributes.position.needsUpdate = true;
				};
			};
			const [lower, upper] = [tri('rose'), tri('gold')];
			// the walk that the address describes, the two short cuts, and the box that has them as diagonals
			const [O, X, F, P] = Array.from({ length: 4 }, () => V());
			const walk = chain([O, X, F, P], false, { width: 2.1, halo: 13, tone: AXES.slice(0, 3), order: 4 });
			const cuts = lattice(
				[
					[O, F],
					[O, P]
				],
				{ width: 2.1, halo: 13, tone: ['rose', 'ivory'], order: 4 }
			);
			const box = boxWire(V(), V(1, 1, 1), { width: 0.8, halo: 6, tone: 'blue', order: 3 });
			box.fade(0.55);
			// (its sides along the walk and along the rulers are drawn already)
			const drawn = ['0,4', '4,5', '5,7', '0,1', '0,2'];
			box.E.forEach((e, i) => (box.k[i] = drawn.includes(e.join()) ? 0 : 1));
			const light = new Spark('gold', 0.14, 8);
			G.add(walk.mesh, cuts.mesh, box.mesh, light);
			const tag = new Tag(ctx, address(x, y, z), { size: 1.05 });
			const now = [x, y, z].map((v) => new Follow(v, 9));
			return {
				step: (dt) => [x, y, z].map((v, i) => now[i].step(v, dt, reducedMotion)).some(Boolean),
				pose() {
					fit(ctx, [at(5.15, 0, 0), at(0, 5, 0), at(4.4, 4.4, 0), at(0, 0, 4.15), at(4, 4, 3)], {
						up: clamp(20 + deg(turn.up), 4, 60),
						side: -16 + deg(turn.side),
						left: 26,
						right: 30,
						top: 16,
						bottom: 18
					});
					const [a, b, c] = now.map((f) => f.x);
					at(0, 0, 0, O);
					at(a, 0, 0, X);
					at(a, b, 0, F);
					at(a, b, c, P);
					walk.set([O, X, F, P]);
					cuts.set([O, F, O, P]);
					box.set(box.P.map((_, i) => at(i & 4 ? a : 0, i & 1 ? b : 0, i & 2 ? c : 0)));
					lower([O, X, F]);
					upper([O, F, P]);
					light.position.copy(P);
					// (beside the point, where the box never is)
					tag
						.write(address(x, y, z))
						.pin(P)
						.show(1, 46, -17);
				},
				dispose() {
					for (const n of [...names, tag]) n.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		function stick(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			// three across, two deep, six high
			const Q = (a: number, b: number, c: number) => V(a - 1.5, c - 3, 1 - b);
			const C = [0, 6].flatMap((h) => [Q(0, 0, h), Q(3, 0, h), Q(3, 2, h), Q(0, 2, h)]);
			const E: [number, number][] = [0, 1, 2, 3].flatMap((i): [number, number][] => [
				[i, (i + 1) % 4],
				[4 + i, 4 + ((i + 1) % 4)],
				[i, 4 + i]
			]);
			const back = new Panels(
				[
					[0, 3, 7, 4],
					[2, 3, 7, 6],
					[0, 1, 2, 3]
				],
				{ opacity: 0.5, edge: 0.35, order: 1 }
			);
			const front = new Panels(
				[
					[0, 1, 5, 4],
					[1, 2, 6, 5]
				],
				{ opacity: 0.12, edge: 0.3, order: 6 }
			);
			const edges = new Wire(C, E, { width: 1.8, halo: 11, tone: 'blue', order: 3 });
			G.add(back, edges.mesh, front);
			back.put(C);
			front.put(C);
			edges.fade(0.85);
			// the stick, seven long
			const r = 0.075;
			const R = new Rods(G, 1, { seg: 28, order: 4.5 });
			const ends = new Balls(G, 2, { order: 4.5 });
			const brass: [number, number, number] = theme.day ? [0.93, 0.62, 0.14] : [1.25, 0.92, 0.4];
			// the way across the floor, and the triangle that stands on it
			const [A, K, B, D] = [Q(0, 2, 0), Q(0, 0, 0), Q(3, 0, 0), Q(3, 0, 6)];
			const way = new Wire(
				[A, K, B, D],
				[
					[0, 1],
					[1, 2],
					[2, 0],
					[2, 3]
				],
				{ width: 2.4, halo: 14, tone: ['gold', 'teal', 'ivory', 'rose'], order: 5 }
			);
			const floor = new Panels([[0, 1, 2]], { tint: 'gold', mix: 0.35, opacity: 0.5, edge: 0.3, order: 1.4 });
			const wall = new Panels([[0, 1, 2]], { tint: 'rose', mix: 0.35, opacity: 0.42, edge: 0.3, order: 4 });
			floor.put([A, K, B]);
			wall.put([A, B, D]);
			const hook = (o: P3, a: P3, b: P3) => {
				const [p, q] = [a, b].map((e) => o.clone().add(e.clone().sub(o).setLength(0.3)));
				return chain([p, p.clone().add(q).sub(o), q], false, { width: 1.4, halo: 8, tone: 'ivory', order: 5 });
			};
			const hooks = [hook(K, A, B), hook(B, A, D)];
			G.add(way.mesh, floor, wall, ...hooks.map((h) => h.mesh));
			const tag = (s: string, color: string, k = 1) => new Tag(ctx, s, { size: k * size, color });
			const [n2, n3, n6, n13, n7] = [
				tag(num(2), 'var(--gold-bright)'),
				tag(num(3), 'var(--teal)'),
				tag(num(6), 'var(--rose)'),
				tag('\\sqrt{13}', 'var(--ink-bright)', 0.85),
				tag(num(7), 'var(--violet)', 1.15)
			];
			const f = new Follow(slant, 12);
			const along = D.clone().sub(A).normalize();
			const up = V(0, 1, 0);
			const lean = new THREE.Quaternion().setFromUnitVectors(up, along);
			const q = new THREE.Quaternion();
			let time = 0;
			return {
				step(dt) {
					if (!reducedMotion) time += dt;
					return f.step(slant, dt, reducedMotion);
				},
				pose() {
					const g = f.x;
					back.material.uniforms.uTime.value = front.material.uniforms.uTime.value = time;
					// it stands upright and looks out at the top; it comes out, leans over, and goes in from corner to corner
					const go = seg(g, 0.06, 0.4);
					const c = V(0, 0.5 + r + lerp(0, -0.5 - r, go) + 1.9 * Math.sin(Math.PI * go) * (1 - go), 0);
					q.identity().slerp(lean, seg(g, 0.08, 0.32));
					const half = up
						.clone()
						.applyQuaternion(q)
						.multiplyScalar(3.5 - r);
					const [p0, p1] = [c.clone().sub(half), c.clone().add(half)];
					// (the picture steps back while the stick is high up)
					const box = [-1.7, 1.7].flatMap((a) => [V(a, -3.05, 1.2), V(a, -3.05, -1.2), V(a, 4.2, 0)]);
					fit(ctx, [...box, p1.clone().add(V(0, 0.3, 0))], {
						up: clamp(15 + 9 * seg(g, 0.4, 0.6) + deg(turn.up), 2, 60),
						side: 24 + deg(turn.side) + (reducedMotion ? 0 : 5 * Math.sin(0.25 * time)),
						left: 40,
						right: 40,
						top: 8,
						bottom: 12
					});
					R.put(0, p0, p1, r, brass).done();
					ends.put(0, p0, r, brass).put(1, p1, r, brass).done();
					// first across the floor, then up
					[way.to[0], way.to[1], way.to[2], way.to[3]] = [seg(g, 0.42, 0.5), seg(g, 0.48, 0.57), seg(g, 0.57, 0.68), seg(g, 0.74, 0.86)];
					way.set().fade(1);
					floor.fade(0.8 * seg(g, 0.56, 0.66));
					wall.fade(0.8 * seg(g, 0.82, 0.94));
					hooks[0].fade(0.9 * seg(g, 0.56, 0.64));
					hooks[1].fade(0.9 * seg(g, 0.84, 0.92));
					// every name beside its own line, away from the box
					const m = project(Q(1.5, 1, 0));
					const beside = (n: Tag, a: P3, b: P3, gap: number, k: number) => {
						const [u, v] = [project(a), project(b)];
						const [ex, ey] = [v.y - u.y, u.x - v.x];
						const l = Math.hypot(ex, ey) || 1;
						const s = ex * ((u.x + v.x) / 2 - m.x) + ey * ((u.y + v.y) / 2 - m.y) > 0 ? gap : -gap;
						n.pin(a.clone().add(b).multiplyScalar(0.5)).show(k, (s * ex) / l, (s * ey) / l);
					};
					const gap = narrow ? 17 : 21;
					const first = 1 - seg(g, 0.03, 0.1);
					beside(n2, K, A, gap, 1);
					beside(n3, K, B, gap, 1);
					beside(n6, B, D, gap, 1);
					// (inside the triangle on the floor, where nothing stands in front of it)
					n13.pin(Q(1.12, 0.6, 0)).show(seg(g, 0.62, 0.72), 0, 0, 0.85);
					n7.pin(first > 0.02 ? V(0, 3.75, 0) : c.clone().add(half.clone().multiplyScalar(0.2))).show(Math.max(first, seg(g, 0.9, 1)), narrow ? -20 : -26, first > 0.02 ? 0 : -14);
				},
				dispose() {
					for (const n of [n2, n3, n6, n13, n7]) n.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		function more(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const [u, gap] = [0.138, 0.33];
			const tint: PaletteName[] = ['gold', 'teal', 'rose', 'violet', 'blue'];
			// (flat, and seen from the front: they are squares)
			const squares = S.map((a, i) => {
				const g = new THREE.Group();
				const h = (a * u) / 2;
				const corners = [V(-h, -h), V(h, -h), V(h, h), V(-h, h)];
				const inside = new Panels([[0, 1, 2, 3]], { tint: tint[i % 5], mix: 0.75, opacity: 0.55, edge: 0.03, order: 2 });
				inside.put(corners);
				const rim = chain(corners, true, { width: 1.5, halo: 8, tone: tint[i % 5], order: 2.5 });
				g.add(inside, rim.mesh);
				G.add(g);
				return { g, fade: (x: number) => (inside.fade(x), rim.fade(x)) };
			});
			const plus = S.slice(1).map(() => new Tag(ctx, '+', { size: 0.9 * size }));
			// the root over all of them grows with the row
			const root = chain([V(), V(), V(), V()], false, { width: 2.6, halo: 14, tone: 'ivory', order: 3 });
			G.add(root.mesh);
			const k = S.map((_, i) => new Follow(i < count ? 1 : 0, 9));
			return {
				step(dt) {
					return k.map((f, i) => f.step(i < count ? 1 : 0, dt, reducedMotion)).some(Boolean);
				},
				pose() {
					const K = k.map((f) => f.x);
					const w = S.reduce((q, a, i) => q + K[i] * (a * u + (i ? gap : 0)), 0);
					const room = Math.max(narrow ? 2.6 : 5.4, w + 1.1);
					fit(ctx, [V(-room / 2 - 0.2, -0.75), V(room / 2 - 0.1, -0.75), V(-room / 2 - 0.2, 0.75), V(room / 2 - 0.1, 0.75)], { up: 0, side: 0, left: 10, right: 10, top: 14, bottom: 14 });
					let e = -w / 2;
					// (in a long row the signs are as small as the gaps)
					const small = clamp((project(V(gap)).x - project(V()).x) / (narrow ? 26 : 30), 0.55, 1);
					S.forEach((a, i) => {
						if (i) {
							e += gap * K[i];
							plus[i - 1].pin(V(e - (gap * K[i]) / 2, 0, 0)).show(seg(K[i], 0.6, 1), 0, 0, small);
						}
						const side = a * u * K[i];
						squares[i].g.position.set(e + side / 2, 0, 0);
						squares[i].g.scale.setScalar(Math.max(1e-3, K[i]));
						squares[i].fade(clamp(2 * K[i]));
						e += side;
					});
					const [l, top] = [-w / 2 - 0.14, 3 * u + 0.16];
					root.set([V(l - 0.4, 0.04), V(l - 0.24, -top + 0.02), V(l, top), V(w / 2 + 0.14, top)]).fade(1);
				},
				dispose() {
					for (const n of plus) n.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { space, stick, more };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving || turn.held ? true : reducedMotion || view === 'space' ? false : undefined;
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					turn.up = turn.side = 0;
					turn.cursor();
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}
	const floor = $derived(x * x + y * y);
	const all = $derived(floor + z * z);
	const root = (n: number) => (Number.isInteger(Math.sqrt(n)) ? `\\sqrt{${n}} = ${Math.sqrt(n)}` : `\\sqrt{${n}} \\approx ${texNum(Math.sqrt(n))}`);
	const HUES = ['cyc', 'bdy', 'hole', 'chn', 'hlb'];
	const total = $derived(S.slice(0, count).reduce((a, b) => a + b * b, 0));
	const eq = $derived.by(() => {
		if (view === 'space') return `${t('Straight to the point:', 'یک‌راست تا نقطه:')} \\(\\hole{${floor}} + \\chn{${z}}^2 = ${all}\\)\u2003\\(${root(all)}\\)`;
		if (view === 'more')
			return `\\(\\sqrt{${S.slice(0, count)
				.map((a, i) => `\\${HUES[i % 5]}{${a}}^2`)
				.join('+')}}\\)\u2003\\({}= ${root(total)}\\)`;
		if (slant > 0.88) return '\\(13+\\hole{6}^2 = 49\\)\u2003\\(\\sqrt{49} = \\chn{7}\\)';
		return slant > 0.56 ? '\\(\\cyc{2}^2+\\bdy{3}^2 = 13\\)' : '\\(\\chn{7} \\gt \\hole{6}\\)';
	});
	const sub = $derived.by(() => {
		if (view === 'space') return `${t('On the floor:', 'روی زمین:')} \\(\\cyc{${x}}^2 + \\bdy{${y}}^2 = \\hole{${floor}}\\)`;
		if (view === 'more')
			return count > 3
				? t('Nobody can see a space with \\(' + count + '\\) directions. The formula does not mind.', 'فضایی با \\(' + count + '\\) جهت را هیچ‌کس نمی‌بیند. فرمول کاری به این ندارد.')
				: count === 3
					? t('Three numbers: the box with the needle.', 'سه عدد: همان جعبه و میل.')
					: count === 2
						? t('Two numbers: the bottom of the box.', 'دو عدد: کفِ جعبه.')
						: t('One number: a way along a line.', 'یک عدد: راهی روی یک خط.');
		if (slant > 0.88) return t('From corner to corner it is exactly seven. It fits.', 'از این گوشه تا گوشهٔ روبه‌رو درست هفت است. جا می‌شود.');
		if (slant > 0.56) return t('Once across the floor. This way is one side of a triangle that stands upright.', 'یک بار روی کف. این راه یک ضلعِ مثلثی است که ایستاده.');
		return slant > 0.2
			? t('And at a slant?', 'کج چطور؟')
			: t('A needle of length seven, and a box of two by three by six. Upright it looks out at the top.', 'میلی به طولِ هفت، و جعبه‌ای دو در سه در شش. راست که بایستد سرش بیرون می‌ماند.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={view === 'more' ? (narrow ? 220 : 280) : narrow ? 340 : 400}
			camera={{ position: [-2.1, 2.9, 9], fov: 26 }}
			controls={false}
			label={view === 'space'
				? t('A point in space with the walk that leads to it and its distance from the corner', 'نقطه‌ای در فضا با راهی که به آن می‌رسد و فاصله‌اش از گوشه')
				: view === 'stick'
					? t('A long needle and a box of glass, which it fits into from corner to corner', 'یک میلِ بلند و جعبه‌ای شیشه‌ای که میل از گوشه به گوشه در آن جا می‌شود')
					: t('A row of squares under one root', 'ردیفی از مربع‌ها زیرِ یک رادیکال')}
		/>
	{/key}
</div>
<div class="readout" aria-live="polite">
	{#if view === 'space'}<div class="sub">{@html renderMathInText(sub)}</div>{/if}
	<div class="eq" class:math={view !== 'space'} class:long={view === 'more' && count > 4}>{@html renderMathInText(eq)}</div>
	{#if view !== 'space'}<div class="sub">{@html renderMathInText(sub)}</div>{/if}
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('What to look at', 'چه چیزی را ببینیم')}
		options={[
			{ value: 'space', label: t('A point', 'یک نقطه') },
			{ value: 'stick', label: t('A needle in a box', 'میل در جعبه') },
			{ value: 'more', label: t('More numbers', 'عددهای بیشتر') }
		]}
	/>
	{#if view === 'space'}
		<Slider bind:value={x} min={0} max={4} step={1} label="x" />
		<Slider bind:value={y} min={0} max={4} step={1} label="y" />
		<Slider bind:value={z} min={0} max={3} step={1} label="z" />
	{:else if view === 'stick'}
		<Timeline bind:value={slant} duration={9} even from={t('upright', 'راست')} to={t('it fits', 'جا شد')} label={t('Put the needle into the box', 'میل را در جعبه بگذارید')} />
	{:else}
		<Slider bind:value={count} min={1} max={10} step={1} label={t('Numbers', 'عددها')} />
	{/if}
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.6rem 1rem 0.8rem;
		color: var(--ink-dim);
	}
	.eq {
		margin-top: 0.3rem;
		font-size: 1.08rem;
		color: var(--ink);
	}
	.eq.math {
		direction: ltr;
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		text-wrap: balance;
		min-height: 1.5em;
	}
	@container (max-width: 480px) {
		.long {
			font-size: 0.74rem;
		}
		.sub {
			min-height: 3.2em;
		}
	}
</style>
