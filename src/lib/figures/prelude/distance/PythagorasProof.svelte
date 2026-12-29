<script lang="ts">
	// Pythagoras (from the fifth film): the tiles of the two small squares are poured into the big one; four triangles in one frame leave one
	// empty square, or two; half of the frame, as James Garfield drew it; and ten of the many proofs people have found, drawn side by side.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { FourInFrame, THIN, fourTriangles } from '$lib/three/fourInFrame';
	import { Block, V } from '$lib/three/glassware';
	import { disposeTree, type PaletteName } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Slab, type Flat } from '$lib/three/slab';
	import { Tag, type TagOptions } from '$lib/three/tags';
	import { change, fit, turnable } from '$lib/three/touch';
	import { Wire, chain } from '$lib/three/wire';
	import { num, t } from '$lib/i18n';
	import { PROOFS, tidy } from './proofs';
	import { texNum } from '$lib/figures/prelude/toolkit/toolkit';

	type View = 'pour' | 'frame' | 'half' | 'many';
	let view = $state<View>('pour');
	let W = $state(800);
	const narrow = $derived(W < 560);

	/** how far each of the first three has come, from 0 to 1 */
	let poured = $state(0);
	let slid = $state(0);
	let halved = $state(0);
	/** the short side of the triangles in the frame; the two together are 7 */
	let a = $state(3);
	const b = $derived(7 - a);
	const c2 = $derived(a * a + b * b);
	/** the shape of the triangle for all the proofs: its short side, if the other one is 1 */
	let shape = $state(0.72);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void [poured, slid, halved, a, shape];
		api?.wake();
	});
	function look(v: View) {
		view = v;
		api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, invalidate } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			dispose(): void;
		}
		const turn = turnable(ctx, { low: -0.3, high: 0.45, reach: 0.7 });
		turn.cursor();
		const deg = (x: number) => (x * 180) / Math.PI;
		const [GO, TE, VI] = ['var(--gold-bright)', 'var(--teal)', 'var(--violet)'];
		const soft = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
		/** the names of a picture; they stand in front of it and a little beside their places */
		const names = () => {
			const all: Tag[] = [];
			return {
				all,
				add(src: string, color: string, size: number, o: TagOptions = {}) {
					const n = new Tag(ctx, src, { size: size * (narrow ? 0.86 : 1), color, ...o });
					all.push(n);
					return n;
				},
				clear: () => all.forEach((n) => n.h.remove())
			};
		};
		const look = (points: ReturnType<typeof V>[], up: number, side: number, pad = 14) =>
			fit(ctx, points, { up: up + deg(turn.up), side: side + deg(turn.side), left: pad, right: pad, top: pad, bottom: pad });

		function pour(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const F = (x: number, y: number, z = 0) => V(x - 2, y - 1.5, z);
			// the triangle, and the outer corners of its three squares
			const P = [F(0, 0), F(4, 0), F(4, 3), F(4, -4), F(0, -4), F(7, 3), F(7, 0), F(-3, 4), F(1, 7)];
			const tones: PaletteName[] = ['teal', 'gold', 'violet'];
			const lines = new Wire(
				P,
				[
					[0, 1],
					[1, 2],
					[2, 0],
					[1, 3],
					[3, 4],
					[4, 0],
					[2, 5],
					[5, 6],
					[6, 1],
					[0, 7],
					[7, 8],
					[8, 2]
				],
				{ width: 2.1, halo: 13, tone: [...tones, ...tones.flatMap((c) => [c, c, c])], order: 1.5 }
			);
			const angle = chain([F(3.6, 0), F(3.6, 0.4), F(4, 0.4)], false, { width: 1.5, halo: 8, tone: 'ivory' });
			G.add(lines.mesh, angle.mesh);
			// sixteen tiles and nine, and where each of them ends up. All flow at once, and each has the place that makes the whole way shortest:
			// then no way crosses another, and they start so that no two ever come closer in flight than they lie at rest
			const MAP = [21, 22, 17, 12, 20, 16, 7, 3, 15, 11, 6, 2, 10, 5, 0, 1, 23, 24, 19, 18, 14, 9, 13, 8, 4];
			const GO_AT = [0.18, 0.19, 0.27, 0.29, 0.22, 0.34, 0.31, 0.49, 0.4, 0.36, 0.37, 0.48, 0.51, 0.54, 0.58, 0.66, 0.18, 0.2, 0.32, 0.4, 0.36, 0.53, 0.49, 0.49, 0.6];
			const [FLIGHT, tilt] = [3.7, Math.atan2(3, 4)];
			const tiles = MAP.map((m, k) => {
				const mid = k < 16;
				const i = k - 16;
				const g = new Block(0.9, 0.9, 0.2, { tint: mid ? 'teal' : 'gold', mix: mid ? 0.6 : 0.86, r: 0.05, edge: 0.13, order: 2 });
				const [x, y] = [(m % 5) + 0.5, Math.floor(m / 5) + 0.5];
				G.add(g);
				return {
					g,
					from: mid ? F((k % 4) + 0.5, -0.5 - Math.floor(k / 4)) : F(4.5 + (i % 3), 2.5 - Math.floor(i / 3)),
					to: F((4 * x - 3 * y) / 5, (3 * x + 4 * y) / 5),
					at: GO_AT[k] - 0.18
				};
			});
			const N = names();
			const sides = [N.add(num(4), TE, 1.1), N.add(num(3), GO, 1.1), N.add(num(5), VI, 1.1)];
			const counts = [N.add(num(16), TE, 1.55), N.add(num(9), GO, 1.55), N.add(num(25), VI, 1.55)];
			const x = new Follow(poured, 14);
			return {
				step: (dt) => x.step(poured, dt, reducedMotion),
				pose() {
					look([F(-3.1, 4, 0), F(7.1, 3), F(1, 7.1), F(0, -4.1), F(4, -4.1)], lerp(7, 13, x.x), lerp(-12, 8, x.x));
					lines.fade(1.05);
					angle.fade(0.9);
					for (const { g, from, to, at } of tiles) {
						const z = clamp((x.x * (FLIGHT + 0.48) - at) / FLIGHT);
						const e = z * z * z * (z * (6 * z - 15) + 10);
						const up = Math.sin(Math.PI * e);
						g.position.copy(from).lerp(to, e);
						g.position.z = 0.7 * up;
						g.rotation.z = tilt * e;
						// (on the way they are a little smaller, so that none touches another)
						g.scale.setScalar(1 - 0.47 * up ** 0.7);
						g.fade(1);
					}
					sides[0].pin(F(2.25, 0.4), G);
					sides[1].pin(F(3.62, 1.55), G);
					sides[2].pin(F(2.58, 1.3), G);
					counts[0].pin(F(0, -2), G).show(1 - seg(x.x, 0.05, 0.2), narrow ? -22 : -34, 0);
					counts[1].pin(F(5.5, 0), G).show(1 - seg(x.x, 0.05, 0.2), 0, narrow ? 22 : 30);
					counts[2].pin(F(2.5, 5), G).show(seg(x.x, 0.88, 1), narrow ? 22 : 32, -20);
				},
				dispose() {
					N.clear();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		function frame(): Picture {
			const F = new FourInFrame(1);
			scene.add(F.g);
			const N = names();
			const [cc, aa, bb] = [N.add('c^2', VI, 2), N.add('a^2', GO, 1.8), N.add('b^2', TE, 1.8)];
			const side = [N.add('a', GO, 1.25), N.add('b', TE, 1.25), N.add('c', VI, 1.25)];
			const [x, w] = [new Follow(slid, 14), new Follow(a, 9)];
			return {
				step: (dt) => [x.step(slid, dt, reducedMotion), w.step(a, dt, reducedMotion)].some(Boolean),
				pose() {
					const h = 3.62;
					look([V(-h, -h - 0.35), V(h, -h - 0.35), V(-h, h), V(h, h)], 8, lerp(-9, 7, x.x));
					const [p, q] = [w.x, 7 - w.x];
					const one = 1 - seg(x.x, 0, 0.12);
					const two = seg(x.x, 0.9, 1);
					F.set(p, q, { f: soft(x.x / 0.42), l: soft((x.x - 0.4) / 0.28), d: soft((x.x - 0.66) / 0.24), one, two });
					cc.pin(V(), F.g).show(one);
					aa.pin(F.p(p / 2, q + p / 2, 7), F.g).show(two, 0, 0, clamp(0.45 + 0.24 * p, 0.6, 1.1));
					bb.pin(F.p(p + q / 2, p + q / 2, 7), F.g).show(two, 0, 0, clamp(0.45 + 0.24 * q, 0.6, 1.1));
					side[0].pin(F.p(p / 2, 0, 7), F.g).show(1, 0, narrow ? 15 : 19);
					side[1].pin(F.p(p + q / 2, 0, 7), F.g).show(1, 0, narrow ? 15 : 19);
					side[2].pin(F.p(p + q / 2, p / 2, 7), F.g).show(one, -13, -15);
				},
				dispose() {
					N.clear();
					disposeTree(F.g);
					scene.remove(F.g);
				}
			};
		}

		function half(): Picture {
			const F = new FourInFrame(1);
			scene.add(F.g);
			for (const m of [F.W.mesh]) m.visible = false;
			const [p, q] = [2.8, 4.2];
			const S = p + q;
			const o = { tint: 'violet' as const, mix: 0.4, opacity: 0.5, edge: 0.22, order: 1 };
			const H = [new Slab(3, o), new Slab(3, o)];
			const cut = chain([V(), V(), V(), V()], true, { width: 2.4, halo: 15, tone: 'gold', order: 5.2, onGlass: true });
			F.g.add(...H, cut.mesh);
			const N = names();
			const [b1, a1, b2, a2, c1, c3] = [N.add('b', TE, 1.35), N.add('a', GO, 1.35), N.add('b', TE, 1.35), N.add('a', GO, 1.35), N.add('c', VI, 1.35), N.add('c', VI, 1.35)];
			const x = new Follow(halved, 14);
			return {
				step: (dt) => x.step(halved, dt, reducedMotion),
				pose() {
					const off = soft((x.x - 0.3) / 0.62);
					// (on a phone there is no room beside the frame: the other half fades first, and then the first one moves)
					const home = narrow ? soft((x.x - 0.7) / 0.3) : off;
					const gone = 1 - (narrow ? seg(x.x, 0.42, 0.74) : seg(x.x, 0.55, 0.92));
					const [h, far] = narrow ? [3.62 + 0.28 * off, 0.3] : [3.62, 0.9];
					const drawn = seg(x.x, 0, 0.42);
					look([V(-h, -h - 0.45), V(h, -h - 0.45), V(-h, h + 0.4), V(h, h + 0.4)], 7, lerp(-10, 3, x.x));
					// the half that stays moves to the middle of the picture, the other one drifts away from it
					F.g.position.x = -1.15 * home;
					const P = (u: number, v: number, m = 0): Flat => [u - S / 2 - far * m, v - S / 2 + (far * m) / 1.5];
					fourTriangles(p, q).forEach((Q, i) => {
						const moves = i === 0 || i === 3;
						// (along the cut only the gold line is drawn)
						F.O[i].k.set(moves ? [1, 1, 1] : [1 - drawn, 1, 1 - drawn]);
						F.lay(
							i,
							Q.map(([u, v]) => P(u, v, moves ? off : 0)),
							moves ? gone : 1
						);
					});
					H[0].lie([P(p, 0), P(S, p), P(q, S)], 0, 0.02).fade(0.9);
					H[1].lie([P(p, 0, off), P(q, S, off), P(0, q, off)], 0, 0.02).fade(0.9 * gone);
					cut.set([P(p, 0), P(S, 0), P(S, S), P(q, S)].map(([u, v]) => V(u, v, THIN + 0.008))).trace(drawn, 1.15);
					const at = (u: number, v: number) => V(u - S / 2, v - S / 2, 0.05);
					const k = seg(x.x, 0.3, 0.6);
					b1.pin(at((p + S) / 2, 0), F.g).show(k, 0, 18);
					a1.pin(at(S, p / 2), F.g).show(k, 18, 0);
					b2.pin(at(S, p + q / 2), F.g).show(k, 18, 0);
					a2.pin(at((q + S) / 2, S), F.g).show(k, 0, -19);
					c1.pin(at((p + S) / 2, p / 2), F.g).show(k, -10, -15);
					c3.pin(at((S + q) / 2, (S + p) / 2), F.g).show(k, -16, -8);
				},
				dispose() {
					N.clear();
					disposeTree(F.g);
					scene.remove(F.g);
				}
			};
		}

		function many(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const tones: PaletteName[] = ['gold', 'teal', 'violet', 'blue', 'ivory'];
			const rows = narrow ? [3, 4, 3] : [5, 5];
			const places = rows.flatMap((n, r) => Array.from({ length: n }, (_, i) => V((i - (n - 1) / 2) * 1.12, ((rows.length - 1) / 2 - r) * 1.12)));
			let cards: Wire[] = [];
			const s = new Follow(shape, 12);
			let drawn = 0;
			function draw() {
				if (drawn === s.x) return;
				drawn = s.x;
				for (const c of cards) disposeTree(c.mesh);
				G.remove(...cards.map((c) => c.mesh));
				cards = PROOFS.map((f, i) => {
					const d = tidy(f(s.x, 1));
					const [X, Y] = [0, 1].map((j) => d.P.map((p) => p[j]));
					const [x0, x1, y0, y1] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
					const z = 0.84 / Math.max(x1 - x0, y1 - y0);
					const c = new Wire(
						d.P.map(([x, y]) => V((x - (x0 + x1) / 2) * z, (y - (y0 + y1) / 2) * z).add(places[i])),
						d.E.map(([p, q]): [number, number] => [p, q]),
						{ width: 1.5, halo: 9, tone: d.E.map((e) => tones[e[2]]), order: 3 }
					);
					G.add(c.mesh);
					return c;
				});
			}
			return {
				step: (dt) => s.step(shape, dt, reducedMotion),
				pose() {
					draw();
					const [w, h] = [0.56 * Math.max(...rows), 0.56 * rows.length];
					look([V(-w, -h), V(w, -h), V(-w, h), V(w, h)], 4, -6, 6);
				},
				dispose() {
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { pour, frame, half, many };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving || turn.held ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					turn.up = turn.side = 0;
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const eq = $derived.by(() => {
		if (view === 'pour') return poured < 1 ? '\\(\\cyc{9}+\\bdy{16}\\)' : '\\(\\cyc{9}+\\bdy{16} = \\chn{25}\\)';
		if (view === 'half')
			return halved < 1
				? '\\((\\cyc{a}+\\bdy{b})^2 = 4\\cdot\\tfrac12\\cyc{a}\\bdy{b}+\\chn{c}^2\\)'
				: '\\(\\tfrac12(\\cyc{a}+\\bdy{b})^2 = 2\\cdot\\tfrac12\\cyc{a}\\bdy{b}+\\tfrac12\\chn{c}^2\\)';
		if (view === 'many') return '\\(\\cyc{a^2}+\\bdy{b^2} = \\chn{c^2}\\)';
		const c = Math.sqrt(c2);
		return Number.isInteger(c)
			? `\\(\\cyc{${a}^2}+\\bdy{${b}^2} = ${a * a}+${b * b} = ${c2} = \\chn{${c}^2}\\)`
			: `\\(\\cyc{${a}^2}+\\bdy{${b}^2} = ${a * a}+${b * b} = ${c2}, \\quad \\chn{c} = \\sqrt{${c2}} \\approx ${texNum(c)}\\)`;
	});
	const sub = $derived.by(() => {
		if (view === 'pour')
			return poured < 1
				? t('The small square has nine tiles, the middle one sixteen. Pour them both into the big one.', 'مربعِ کوچک نُه کاشی دارد، وسطی شانزده تا. هر دو را در مربعِ بزرگ بریزید.')
				: t('Twenty-five tiles, and they fill it exactly.', 'بیست‌وپنج کاشی که درست پُرش می‌کنند.');
		if (view === 'frame')
			return slid < 0.05
				? t('Four copies of the triangle in a frame: the empty space is a square with the side \\(c\\).', 'چهار نسخه از مثلث در یک قاب: جای خالی مربعی است با ضلعِ \\(c\\).')
				: slid > 0.95
					? t(
							'The same frame, the same triangles, so just as much empty space: now it is \\(a^2\\) and \\(b^2\\).',
							'همان قاب، همان مثلث‌ها، پس همان‌قدر جای خالی: حالا \\(a^2\\) و \\(b^2\\) است.'
						)
					: t('The triangles slide, and the empty space stays as large as it was.', 'مثلث‌ها می‌لغزند و جای خالی همان‌قدر می‌ماند.');
		if (view === 'half')
			return halved < 0.95
				? t('Cut the frame in two through its middle.', 'قاب را از وسط دو نیم کنید.')
				: t(
						'Two triangles and half a square. Twice this, without the \\(2ab\\) on both sides, is the theorem.',
						'دو مثلث و نصفِ یک مربع. دو برابرش، بدونِ \\(2ab\\) در دو طرف، همان قضیه است.'
					);
		return t(
			'Ten ways to see it, for one and the same triangle. The third is Bhaskara’s, the fourth Garfield’s, the fifth Euclid’s.',
			'ده راه برای دیدنش، همه برای همان یک مثلث. سومی از بهاسکارا است، چهارمی از گارفیلد، پنجمی از اقلیدس.'
		);
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 370 : 430}
			camera={{ position: [0, 1, 20], fov: 24 }}
			controls={false}
			label={{
				pour: t(
					'A right-angled triangle with a square on each side; the tiles of the two small squares move into the big one',
					'یک مثلثِ قائم‌الزاویه با مربعی روی هر ضلع؛ کاشی‌های دو مربعِ کوچک به مربعِ بزرگ می‌روند'
				),
				frame: t(
					'Four equal right-angled triangles in a square frame; the empty space is the square on the long side, or the two squares on the short sides',
					'چهار مثلثِ قائم‌الزاویهٔ یکسان در یک قابِ مربع؛ جای خالی یا مربعِ ضلعِ بلند است یا دو مربعِ ضلع‌های کوتاه'
				),
				half: t('Half of the frame: a trapezium of two triangles and half of the empty square', 'نیمی از قاب: ذوزنقه‌ای از دو مثلث و نیمی از مربعِ خالی'),
				many: t('Ten small drawings, each a proof of the theorem', 'ده نقشهٔ کوچک، هر کدام یک اثباتِ قضیه')
			}[view]}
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
		label={t('Which proof', 'کدام اثبات')}
		options={[
			{ value: 'pour', label: t('Pour the tiles', 'کاشی‌ها را بریزید') },
			{ value: 'frame', label: t('One frame', 'یک قاب') },
			{ value: 'half', label: t('Half of it', 'نیمی از آن') },
			{ value: 'many', label: t('Ten proofs', 'ده اثبات') }
		]}
	/>
	{#if view === 'pour'}
		<Timeline bind:value={poured} duration={5} even from={num(9) + ' + ' + num(16)} to={num(25)} label={t('Pour the tiles into the big square', 'کاشی‌ها را در مربعِ بزرگ بریزید')} />
	{:else if view === 'frame'}
		<Timeline bind:value={slid} duration={5} even from={t('one square', 'یک مربع')} to={t('two squares', 'دو مربع')} label={t('Slide the triangles', 'مثلث‌ها را بلغزانید')} />
		<Slider bind:value={a} min={1} max={6} step={1} label="a" format={(v) => num(v)} />
	{:else if view === 'half'}
		<Timeline bind:value={halved} duration={4} even from={t('the frame', 'قاب')} to={t('half of it', 'نیمی از آن')} label={t('Cut the frame in two', 'قاب را دو نیم کنید')} />
	{:else}
		<Slider bind:value={shape} min={0.4} max={1} step={0.01} label={t('The shape of the triangle', 'شکلِ مثلث')} format={() => ''} />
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
		min-height: 1.5em;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.2em;
		}
	}
</style>
