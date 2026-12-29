<script lang="ts">
	// How far is it for a bird? (from the fifth film) A town of straight streets: the taxi has to follow them, the bird flies straight over the
	// roofs. Then the taxi's way with twice as many corners, again and again: it comes to look exactly like the straight line and is as long as ever.
	// The reason can be seen: all the pieces that go across drop to the ground and make four, and all the pieces that go up make three.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { ShuffleIcon } from '$lib/icons';
	import { renderMathInText } from '$lib/katex/render';
	import { Beam, Bird, City, Taxi, pane } from '$lib/three/city';
	import { V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Clock, Follow, TAU, clamp, ease, lerp, seg } from '$lib/three/motion';
	import { Stair } from '$lib/three/stairs';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, fit, onPlane, turnable } from '$lib/three/touch';
	import { Wire, chain } from '$lib/three/wire';
	import { num, t } from '$lib/i18n';
	import { texNum } from '$lib/figures/prelude/toolkit/toolkit';

	/** the root of a whole number, written out where it is one */
	const root = (n: number) => (Number.isInteger(Math.sqrt(n)) ? `${Math.sqrt(n)}` : `\\sqrt{${n}}`);

	type View = 'town' | 'stairs';
	let view = $state<View>('town');
	let W = $state(800);
	const narrow = $derived(W < 560);
	const [MX, MY] = $derived(narrow ? [4, 4] : [5, 4]);

	/** where they are going: so many blocks across, so many up */
	let to = $state([4, 3]);
	const [across, up] = $derived(to);
	/** the taxi's way, block by block: true is across, false is up */
	let way = $state([true, true, true, true, false, false, false]);
	const long = $derived(across + up);
	const far = $derived(Math.hypot(across, up));
	/** how much of the way has been driven, from 0 to 1 */
	let gone = $state(0);
	let going = $state(false);
	const driven = $derived(gone * long);

	/** the stairs: how many times the corners have been doubled, and how many times one has come twice as close */
	let doubled = $state(0);
	let close = $state(0);
	const steps = $derived(2 ** doubled);
	/** the pieces of the way have been laid side by side */
	let laid = $state(false);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void gone;
		void doubled;
		void close;
		void laid;
		api?.wake();
	});
	function look(v: View) {
		view = v;
		going = false;
		api?.renew();
	}
	function aim(a: number, b: number) {
		const q = [clamp(Math.round(a), 1, MX), clamp(Math.round(b), 1, MY)];
		if (q[0] === across && q[1] === up) return;
		to = q;
		way = [...Array(q[0]).fill(true), ...Array(q[1]).fill(false)];
		going = false;
		gone = 0;
		api?.wake();
	}
	function another() {
		const was = way.join();
		for (let k = 0; k < 40 && way.join() === was; k++) {
			const w = [...way];
			for (let i = w.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1));
				[w[i], w[j]] = [w[j], w[i]];
			}
			way = w;
		}
		gone = 0;
		going = true;
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, invalidate } = ctx;
		type P3 = ReturnType<typeof V>;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			dispose(): void;
		}

		function town(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const mid = [MX / 2, MY / 2];
			G.position.set(-mid[0], 0, mid[1]);
			// the houses are low where the way runs, and rise behind it
			const low = (i: number, j: number) => i >= -1 && i <= MX && j >= -MY - 1 && j <= 0;
			const height = (i: number, j: number, r: number) => (low(i, j) ? 0.1 + 0.13 * r : j > 0 ? 0.08 + 0.09 * r : 0.16 + 0.3 * r + clamp((-MY - 1 - j) / 5) * (0.2 + 0.9 * r ** 1.6));
			const C = new City(G, {
				height,
				x: [-7, MX + 7],
				z: [-MY - 9, 5],
				far: narrow ? [3.4, 5.4] : [4.6, 7.4],
				mid: V(),
				cars: 46,
				quiet: (along, line) => (along === 'x' ? line <= 0 && line >= -MY : line >= 0 && line <= MX)
			});
			const T = new Taxi(G, 0.33, C.u);
			const B = new Bird(G, 0.42);
			const y = 0.028;
			const N = MX + MY;
			const road = chain(
				Array.from({ length: N + 1 }, () => V()),
				false,
				{ width: 2.3, halo: 14, tone: 'gold', order: 4, onGlass: true }
			);
			const flight = new Thread(24, { width: 2, halo: 15, tone: 'teal', order: 6 });
			flight.mesh.material.depthTest = false;
			G.add(road.mesh, flight.mesh);
			let glass = pane(G, V(0, y), V(1, y), V(1, y, -1), [0.36, 0.72, 0.86]);
			const square = chain([V(), V(), V()], false, { width: 1.6, halo: 10, tone: 'gold', order: 4, onGlass: true });
			G.add(square.mesh);
			// the two corners: a ring on the ground, and a light that stands over it
			const ends = (['gold', 'teal'] as const).map((c) => {
				const R = new Thread(80, { width: 1.7, halo: 13, waves: 2, tone: c });
				R.mesh.material.depthTest = false;
				const S = new Beam(G, V(), c === 'gold' ? [1, 0.74, 0.32] : [0.36, 0.9, 0.84]);
				G.add(R.mesh);
				return { R, S };
			});
			const size = narrow ? 1.35 : 1.6;
			const [nA, nU] = [new Tag(ctx, '', { size, color: 'var(--gold-bright)', plate: true }), new Tag(ctx, '', { size, color: 'var(--gold-bright)', plate: true })];
			const [nT, nB] = [new Tag(ctx, '', { size, plate: true }), new Tag(ctx, '', { size, color: 'var(--teal)', plate: true })];
			const ground = new THREE.Plane(V(0, 1, 0), 0);
			// the town goes on beyond the picture, and fades towards its edges
			ctx.canvas.style.maskImage = 'linear-gradient(to right, transparent, #000 9%, #000 91%, transparent), linear-gradient(transparent, #000 13%, #000 88%, transparent)';
			ctx.canvas.style.maskComposite = 'intersect';
			const touch = new Touch(ctx, {
				label: t('the corner they are going to; drag it, or use the arrow keys', 'گوشهٔ مقصد؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				drag: (x, z, begin) => {
					const p = onPlane(ctx, x, z, ground);
					if (p && !begin) aim(p.x + mid[0], mid[1] - p.z);
				},
				key: (dx, dy) => aim(across + dx, up + dy),
				value: () => ({ now: across, min: 1, max: MX, text: t(`${across} across, ${up} up`, `${num(across)} تا در عرض، ${num(up)} تا رو به بالا`) })
			});
			const end = [new Follow(across, 12), new Follow(up, 12)];
			const warm = new Follow(0, 14);
			const spot = V();
			let time = 0;
			let drawn = '';
			const turn = (a: boolean) => (a ? V(1) : V(0, 0, -1));
			/** the taxi, d blocks along its way; it takes the corners in a bend */
			function drive(d: number) {
				const r = 0.2;
				const c = Math.round(d);
				const at = (n: number) => way.slice(0, n).reduce((p, a) => p.add(turn(a)), V());
				if (c > 0 && c < way.length && way[c - 1] !== way[c] && Math.abs(d - c) < r) {
					const z = ((d - c + r) / (2 * r)) * (Math.PI / 2);
					const [p, u, v] = [at(c), turn(way[c - 1]), turn(way[c])];
					T.g.position
						.copy(p)
						.addScaledVector(u, r * Math.sin(z) - r)
						.addScaledVector(v, r - r * Math.cos(z));
					T.g.rotation.y = way[c] ? Math.PI / 2 - z : z;
					return;
				}
				const n = clamp(Math.floor(d), 0, way.length - 1);
				T.g.position.copy(at(n)).addScaledVector(turn(way[n]), d - n);
				T.g.rotation.y = way[n] ? 0 : Math.PI / 2;
			}
			return {
				step(dt) {
					if (!reducedMotion) time += dt;
					return [end[0].step(across, dt, reducedMotion), end[1].step(up, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion)].some(Boolean);
				},
				pose() {
					const [w, h] = [mid[0] + (narrow ? 0.55 : 1.1), mid[1] + 0.5];
					fit(ctx, [V(-w, 0, h), V(w, 0, h), V(-w, 0, -h), V(w, 0, -h)], { up: narrow ? 58 : 52, side: -4, left: 4, right: 4, top: 4, bottom: 4 });
					C.at(time, { dim: 0.55 });
					const E = V(end[0].x, y, -end[1].x);
					// the way, in light where the taxi has been and fainter where it has yet to go
					const d = driven;
					drive(d);
					let p = V(0, y);
					const P = [p.clone(), ...Array.from({ length: N }, (_, i) => (p = i < way.length ? p.clone().add(turn(way[i])) : p.clone()))];
					for (let i = 0; i < N; i++) {
						road.k[i] = 1;
						road.to[i] = clamp(d - 0.06 - i);
					}
					road.set(P).fade(d > 0.08 ? 1.1 : 0);
					const corner = V(end[0].x, y);
					const now = `${end[0].x} ${end[1].x}`;
					if (now !== drawn) {
						drawn = now;
						disposeTree(glass.m);
						G.remove(glass.m);
						glass = pane(G, V(0, y), corner, E, [0.36, 0.72, 0.86]);
						square.set([V(corner.x - 0.26, y), V(corner.x - 0.26, y, -0.26), V(corner.x, y, -0.26)]);
					}
					glass.at(time, 1);
					square.fade(0.95);
					ends.forEach(({ R, S }, i) => {
						const [q, r] = [i ? E : V(0, y), 0.2 + 0.015 * Math.sin(1.9 * time + 2 * i) + (i ? 0.05 * warm.x : 0)];
						R.lay((x, o) => o.set(q.x + r * Math.cos(x * TAU), y, q.z + r * Math.sin(x * TAU))).at(1, 0.95);
						(S.u.p0.value as P3).copy(q);
						S.at(0.85, 0.7);
					});
					// the bird is as fast as the taxi: it flies over the roofs, is there first, and waits in the air
					const f = clamp(d / far);
					const over = lerp(0.34, 0.95, seg(d, far, far + 1.2));
					const from = V(0, 0.34);
					const aim3 = V(E.x, 0.34, E.z);
					B.g.position.copy(from).lerp(aim3, f);
					B.g.position.y = over + 0.02 * Math.sin(2.2 * time);
					B.g.rotation.y = Math.atan2(end[1].x, end[0].x);
					B.at(1.7 * time, reducedMotion ? 0 : d > 0 ? 0.8 : 0.45);
					flight.lay(straight(V(0, y), E)).at(f, f > 0 ? 1.05 : 0);
					nA.write(num(across));
					nA.pin(V(end[0].x / 2, 0, 0), G).show(1, 0, narrow ? 24 : 30);
					nU.write(num(up));
					nU.pin(V(end[0].x, 0, -end[1].x / 2), G).show(1, narrow ? 22 : 30, 0);
					// both count the blocks they have come
					nT.write(num(Math.floor(d + 0.001)));
					T.g.getWorldPosition(spot);
					nT.h.position.copy(spot);
					// (on the side where the numbers of the blocks are not)
					const level = way[clamp(Math.floor(d), 0, way.length - 1)];
					nT.show(d > 0.3 ? 1 : 0, level ? 0 : -34, level ? -32 : 0);
					nB.write(Number.isInteger(far) ? num(far) : root(across * across + up * up));
					nB.pin(E.clone().multiplyScalar(0.5), G).show(seg(d, far - 0.4, far), -24, -26);
					touch.over(ends[1].R.mesh, 0, 0, true, 46, E);
				},
				dispose() {
					for (const n of [nA, nU, nT, nB]) n.h.remove();
					touch.remove();
					ctx.canvas.style.maskImage = '';
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		function stairs(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const S = new Stair(G);
			const turned = turnable(ctx, { low: -0.1, high: 0.35, reach: 0.4 });
			turned.cursor();
			const size = narrow ? 1.3 : 1.55;
			const [n4, n3, n5] = [
				new Tag(ctx, num(4), { size, color: 'var(--gold-bright)' }),
				new Tag(ctx, num(3), { size, color: 'var(--teal)' }),
				new Tag(ctx, num(5), { size, color: 'var(--violet)', plate: true })
			];
			const [level, zoom] = [new Follow(doubled, 4.5), new Follow(close, 4.5)];
			// the pieces of the way, up to 64 across and 64 up, that drop to the ground or move to the side and lie there one next to the other
			const MOST = 64;
			const FALL = 2.6;
			const drop = new Clock(laid ? FALL : 0);
			const ends = Array.from({ length: 4 * MOST }, () => V());
			const pieces = new Wire(ends, Array.from({ length: 2 * MOST }, (_, i): [number, number] => [2 * i, 2 * i + 1]), {
				width: 1.7,
				halo: 11,
				tone: Array.from({ length: 2 * MOST }, (_, i) => (i < MOST ? 'gold' : 'teal')),
				order: 5,
				onGlass: true
			});
			G.add(pieces.mesh);
			const lay = (z: number) => {
				const n = Math.min(steps, MOST);
				for (let i = 0; i < 2 * MOST; i++) {
					const [flat, j] = [i < MOST, i % MOST];
					const on = j < n;
					pieces.k[i] = on ? 1 : 0;
					if (!on) continue;
					// the ones across set out first
					const t0 = (flat ? 0 : 0.75) + (0.75 * j) / Math.max(1, n);
					const e = ease((drop.t - t0) / 1.05);
					const [x, y] = [-2 + (4 * j) / n, -1.5 + (3 * j) / n];
					const [a, b] = [ends[2 * i], ends[2 * i + 1]];
					if (flat) {
						const h = lerp(y * z, -1.5 * z - 0.34, e);
						a.set(x * z, h, 0);
						b.set((x + 4 / n) * z, h, 0);
					} else {
						const w = lerp((x + 4 / n) * z, 2 * z + 0.34, e);
						a.set(w, y * z, 0);
						b.set(w, (y + 3 / n) * z, 0);
					}
				}
				pieces.set(ends);
			};
			let time = 0;
			return {
				step(dt) {
					if (!reducedMotion) time += dt;
					return [level.step(doubled, dt, reducedMotion), zoom.step(close, dt, reducedMotion), drop.step(laid ? FALL : 0, laid ? dt : 2 * dt, reducedMotion)].some(Boolean);
				},
				pose() {
					const z = 2 ** zoom.x;
					const [w, h] = narrow ? [2.62, 2.35] : [3.6, 2.15];
					fit(ctx, [V(-w, -h), V(w + (narrow ? 0.42 : 0), -h), V(-w, h), V(w + (narrow ? 0.42 : 0), h)], {
						up: 12 + (turned.up * 180) / Math.PI,
						side: -13 + (turned.side * 180) / Math.PI,
						left: 0,
						right: 0,
						top: 0,
						bottom: 0
					});
					// arrows on the pieces, once they are long enough to carry them
					const piece = (3 * z) / 2 ** level.x;
					// (once they lie there, the picture of the stairs draws them, with a mark wherever two of them meet)
					const there = drop.t >= FALL;
					S.at(time, level.x, z, { ar: seg(piece, 0.42, 0.6), vk: 1, vg: 1, va: 1, pr: there ? 1 : 0 });
					const falling = drop.t > 0 && !there;
					if (falling) lay(z);
					pieces.fade(falling ? 1 : 0);
					const k = 1 - seg(z, 1, 1.3);
					n4.pin(V(0, -1.5 * z - 0.34)).show(k * seg(drop.t, 1.5, 1.9), 0, narrow ? 20 : 26);
					n3.pin(V(2 * z + 0.34, 0)).show(k * seg(drop.t, 2.2, FALL), narrow ? 18 : 24, 0);
					n5.pin(V()).show(k, -20, -24);
				},
				dispose() {
					turned.up = turned.side = 0;
					for (const n of [n4, n3, n5]) n.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { town, stairs };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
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

	const eq = $derived.by(() => {
		if (view === 'stairs') {
			if (!doubled) return '\\(4+3 = 7\\)';
			return `\\(${steps}\\cdot\\tfrac{4}{${steps}}+${steps}\\cdot\\tfrac{3}{${steps}} = 4+3 = 7\\)`;
		}
		const c = across * across + up * up;
		return `\\(\\cyc{${across}+${up} = ${long}}\\)${t(' by taxi, ', ' تاکسی، ')}\\(\\bdy{\\sqrt{${across}^2+${up}^2} = ${root(c)}${Number.isInteger(far) ? '' : ` \\approx ${texNum(far)}`}}\\)${t(' by air', ' پرنده')}`;
	});
	const sub = $derived.by(() => {
		if (view === 'stairs') {
			if (laid && !close)
				return doubled
					? t('However short the pieces are, side by side those across make 4 and those up make 3.', 'تکه‌ها هر قدر هم کوتاه باشند، آن‌هایی که به راست می‌روند روی هم ۴ تا می‌شوند و آن‌هایی که بالا می‌روند ۳ تا.')
					: t('Four across and three up. Now cut them into more and more steps.', 'چهار تا به راست و سه تا به بالا. حالا پله‌ها را بیشتر و بیشتر کنید.');
			if (doubled - close >= 6)
				return t('Now it looks exactly like the straight way. It is still 7 long, and the straight way is 5.', 'حالا درست مثلِ راهِ راست به نظر می‌رسد. اما هنوز ۷ است و راهِ راست ۵ است.');
			if (close && doubled) return t('However close you come, every step is the same triangle: 4 to 3 to 5.', 'هر قدر هم نزدیک شوید، هر پله همان مثلث است: نسبتِ ۴ به ۳ به ۵.');
			if (doubled)
				return t(
					`Every step is the large triangle again, ${steps} times smaller. So its detour is ${steps} times smaller too, but there are ${steps} of them.`,
					`هر پله همان مثلثِ بزرگ است، ${num(steps)} برابر کوچک‌تر. راهِ اضافه‌اش هم ${num(steps)} برابر کوچک‌تر است، ولی ${num(steps)} تا از آن داریم.`
				);
			return t('Four across, three up: seven by taxi, five for the bird.', 'چهار تا در عرض، سه تا رو به بالا: هفت تا با تاکسی، پنج تا برای پرنده.');
		}
		if (gone >= 1) return t('The bird has long been there. Both were equally fast, but its way is shorter.', 'پرنده مدتی است رسیده. هر دو به یک سرعت رفتند، اما راهِ پرنده کوتاه‌تر است.');
		if (driven >= far) return t('The bird is there; the taxi still has some way to go.', 'پرنده رسیده؛ تاکسی هنوز راه دارد.');
		if (gone > 0) return t('Both go equally fast.', 'هر دو به یک سرعت می‌روند.');
		return t('Drag the corner they are going to, and let them start.', 'گوشهٔ مقصد را بکشید و بگذارید راه بیفتند.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 340 : 430}
			camera={{ position: [0, 8, 9], fov: 24 }}
			controls={false}
			label={view === 'town'
				? t(
						'A town of straight streets from above: a taxi drives round the blocks, a bird flies straight over the roofs',
						'شهری با خیابان‌های راست از بالا: تاکسی از خیابان‌ها می‌رود و پرنده راست از بالای بام‌ها می‌پرد'
					)
				: t('A flight of stairs along a straight line; the steps can be made ever smaller', 'پلکانی در امتدادِ یک خطِ راست؛ پله‌ها را می‌توان هر چه کوچک‌تر کرد')}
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
		label={t('What to look at', 'چه چیزی را ببینیم')}
		options={[
			{ value: 'town', label: t('A taxi and a bird', 'تاکسی و پرنده') },
			{ value: 'stairs', label: t('More and more corners', 'گوشه‌های بیشتر و بیشتر') }
		]}
	/>
	{#if view === 'town'}
		<Timeline
			bind:value={gone}
			bind:playing={going}
			duration={long}
			even
			from={t('here', 'اینجا')}
			to={t('there', 'آنجا')}
			label={t('Let the taxi and the bird go', 'تاکسی و پرنده را راه بیندازید')}
		/>
		<Button onclick={another} icon={ShuffleIcon}>{t('Another way', 'یک راهِ دیگر')}</Button>
	{:else}
		<Slider bind:value={doubled} min={0} max={12} step={1} label={t('Steps', 'پله‌ها')} format={() => num(steps)} />
		<Button onclick={() => (laid = !laid)} variant={laid ? 'ghost' : 'gold'}>
			{laid ? t('Back into the stairs', 'برگردند سرِ جایشان') : t('Lay the pieces side by side', 'تکه‌ها را کنارِ هم بگذارید')}
		</Button>
		<Slider bind:value={close} min={0} max={12} step={1} label={t('Come closer', 'نزدیک‌تر')} format={(v) => `×${num(2 ** v)}`} />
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
			min-height: 4.9em;
		}
	}
</style>
