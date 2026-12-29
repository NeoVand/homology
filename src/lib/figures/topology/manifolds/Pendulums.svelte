<script lang="ts">
	// A pendulum's position is one angle, a point on a circle; the positions of two pendulums, one hanging from the other,
	// are the points of a torus (from the fourth film). The reader takes hold of the weights, or lets them swing.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { onMount } from 'svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree, glassMesh, setGlassFade } from '$lib/three/materials';
	import { Follow, TAU, clamp, lerp, seg } from '$lib/three/motion';
	import { Beads, Lamp } from '$lib/three/rings';
	import { surfaceGeometry, torus } from '$lib/three/surfaces';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight, type Path } from '$lib/three/thread';
	import { Touch, change, frame, onPlane, turnable } from '$lib/three/touch';
	import { veil } from '$lib/three/veil';
	import { t } from '$lib/i18n';
	import { onRing, oneLaw, swing, twoLaw, type Swing } from './pendulum';

	type View = 'one' | 'two';
	let view = $state<View>('one');
	let W = $state(800);
	const narrow = $derived(W < 560);
	let calm = $state(false);
	onMount(() => {
		calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	/** from two circles, 0, to a torus, 1 */
	let join = $state(0);
	let swinging = $state(false);
	/** the two angles, in whole degrees, for the text */
	let shown = $state<[number, number]>([0, 0]);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void join;
		void swinging;
		api?.wake();
	});
	function look(v: View) {
		view = v;
		swinging = false;
		api?.renew();
	}

	const whole = (a: number) => ((Math.round((a * 360) / TAU) % 360) + 360) % 360;

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		type P3 = ReturnType<typeof V>;
		const plane = new THREE.Plane(V(0, 0, 1), 0);
		/** the angle nearest to `old` that points the same way as `a` */
		const near = (a: number, old: number) => a + Math.round((old - a) / TAU) * TAU;

		/** What both pictures share: the state, how it swings, how long it has been swinging, and where it has been. */
		let y: Swing = [0, 0, 0, 0];
		const been: { t: number; a: number; b: number }[] = [];
		let clock = 0;
		let since = 0;
		let told = -1;
		function note() {
			been.push({ t: clock, a: y[0], b: y[1] });
			while (been.length > 2 && been[1].t < clock - 5) been.shift();
		}
		/** the angles a while ago */
		function past(age: number): [number, number] {
			const at = clock - age;
			let i = been.length - 1;
			while (i > 0 && been[i - 1].t > at) i--;
			const [p, q] = [been[Math.max(0, i - 1)], been[i]];
			if (!q) return [y[0], y[1]];
			const k = q.t > p.t ? clamp((at - p.t) / (q.t - p.t)) : 1;
			return [lerp(p.a, q.a, k), lerp(p.b, q.b, k)];
		}
		const age = () => (been.length ? clock - been[0].t : 0);
		function begin(a: number, b: number) {
			y = [a, b, 0, 0];
			been.length = 0;
			since = 0;
			note();
			shown = [whole(a), whole(b)];
		}
		/** the reader turns one of them: it is still held, so nothing moves by itself */
		function turn(which: 0 | 1, a: number) {
			swinging = false;
			y = which ? [y[0], near(a, y[1]), 0, 0] : [near(a, y[0]), y[1], 0, 0];
			held = true;
		}
		let held = false;
		function run(dt: number, law: typeof oneLaw) {
			let moved = held;
			if (swinging) {
				y = swing(law, y, dt);
				since += dt;
				moved = true;
				// (it would swing for ever)
				if (since > 60) swinging = false;
			} else since = 0;
			if (moved) {
				clock += dt;
				note();
				if (clock - told > 0.09 || !swinging) {
					told = clock;
					const s: [number, number] = [whole(y[0]), whole(y[1])];
					if (s[0] !== shown[0] || s[1] !== shown[1]) shown = s;
				}
			}
			held = false;
			return moved;
		}
		const angleTouch = (which: 0 | 1, label: string, at: () => P3) =>
			new Touch(ctx, {
				label,
				round: true,
				drag: (x, z, start) => {
					const p = onPlane(ctx, x, z, plane);
					const o = at();
					if (!start && p && p.distanceTo(o) > 0.15) turn(which, Math.atan2(p.x - o.x, o.y - p.y));
				},
				key: (dx, dy) => turn(which, y[which] + ((dx || dy) * TAU) / 72),
				value: () => ({ now: whole(y[which]), min: 0, max: 360, text: `${whole(y[which])}°` })
			});
		const arc =
			(c: P3, r: number): Path =>
			(x, out) =>
				out.set(c.x + r * Math.sin(x * TAU), c.y - r * Math.cos(x * TAU), 0);

		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			dispose(): void;
		}

		function one(): Picture {
			const root = new THREE.Group();
			scene.add(root);
			const r = narrow ? 1.4 : 1.62;
			const [O, Q] = narrow ? [V(0, 1.85), V(0, -1.85)] : [V(-2.55), V(2.55)];
			const pivot = new Spark('teal', 0.06, 6);
			pivot.position.copy(O);
			const rod = new Thread(20, { width: 2.2, halo: 13, waves: 0.4, tone: 'blue' });
			const weight = new Lamp(0.21, 'gold');
			const n = 36;
			const all = new Beads(n, 0.06, 'gold', 'blue');
			const ring = new Thread(220, { width: 1.7, halo: 12, waves: 2, closed: true });
			ring.lay(arc(Q, r));
			const p = new Spark('gold', 0.095, 8);
			root.add(pivot, rod.mesh, weight, all.g, ring.mesh, p);
			const name = new Tag(ctx, '', { size: narrow ? 1.4 : 1.7 });
			begin(1.1, 0);
			const e = V();
			const v = V();
			const touch = angleTouch(0, t('the weight; drag it round, or use the arrow keys', 'وزنه؛ آن را دور بچرخانید یا از کلیدهای جهت‌نما استفاده کنید'), () => O);
			const same = angleTouch(0, t('its point on the circle; drag it round, or use the arrow keys', 'نقطهٔ آن روی دایره؛ آن را دور بچرخانید یا از کلیدهای جهت‌نما استفاده کنید'), () => Q);
			return {
				step: (dt) => run(dt, oneLaw),
				pose() {
					frame(ctx, narrow ? { w: 3.9, h: 7.3 } : { w: 9.4, h: 4.1 });
					const a = y[0];
					e.set(O.x + r * Math.sin(a), O.y - r * Math.cos(a), 0);
					rod.lay(straight(O, e.clone().lerp(O, 0.12))).at(1, 1.1);
					pivot.fade(1);
					weight.position.copy(e);
					weight.set(1, 1);
					for (let i = 0; i < n; i++) {
						const c = (i / n) * TAU;
						const d = Math.abs(((((c - a) % TAU) + TAU * 1.5) % TAU) - TAU / 2);
						all.set(i, v.set(O.x + r * Math.sin(c), O.y - r * Math.cos(c), -0.02), 0.8 * clamp((d - 0.05) * 6), 0);
					}
					ring.at(1, 1.05);
					p.position.set(Q.x + r * Math.sin(a), Q.y - r * Math.cos(a), 0.01);
					p.fade(1);
					name.write(`\\cyc{${whole(a)}^\\circ}`);
					name.pin(Q);
					name.show(1);
				},
				touch() {
					touch.over(weight, 0.5, 0.5, true, 46);
					same.over(p, 0, 0, true, 44);
				},
				dispose() {
					touch.remove();
					same.remove();
					name.h.remove();
					disposeTree(root);
					scene.remove(root);
				}
			};
		}

		function two(): Picture {
			const root = new THREE.Group();
			scene.add(root);
			const l = narrow ? 1.02 : 1.1;
			const O = narrow ? V(0, 1.85) : V(-2.7, 0);
			const pivot = new Spark('blue', 0.06, 6);
			pivot.position.copy(O);
			const rods = (['gold', 'teal'] as const).map((tone) => new Thread(20, { width: 2.2, halo: 13, waves: 0.4, tone }));
			const weights = [new Lamp(0.15, 'gold'), new Lamp(0.18, 'teal')];
			const tail = new Thread(150, { width: 1.3, halo: 9, tone: 'teal', order: 1.3 });
			root.add(pivot, ...rods.map((o) => o.mesh), ...weights, tail.mesh);
			const hand = (a: number, b: number, p: P3, q: P3) => {
				p.set(O.x + l * Math.sin(a), O.y - l * Math.cos(a), 0);
				q.set(p.x + l * Math.sin(b), p.y - l * Math.cos(b), 0);
			};
			// two circles that become the two ways round a torus
			const [R, r] = narrow ? [1.36, 0.56] : [1.45, 0.6];
			const G = new THREE.Group();
			G.position.copy(narrow ? V(0, -2.3) : V(2.55, 0));
			root.add(G);
			const glass = glassMesh(surfaceGeometry(torus(R, r), 200, 90), { grid: [28, 12], gridStrength: 0.12 });
			const core = new Thread(200, { width: 2, halo: 13, tone: 'gold', closed: true });
			const small = new Thread(120, { width: 2, halo: 13, tone: 'teal', closed: true });
			const N = 26;
			const copies = Array.from({ length: N }, () => new Thread(80, { width: 1.1, halo: 8, tone: 'teal', closed: true }));
			const path = new Thread(420, { width: 2, halo: 14, waves: 1.6, tone: 'gold' });
			const dots = [new Spark('gold', 0.075, 7), new Spark('teal', 0.075, 7)];
			const H = new Spark('gold', 0.095, 9);
			H.traverse((o) => {
				// its own rule below decides when it can be seen, so the glass never slices it
				const m = (o as InstanceType<typeof THREE.Mesh>).material;
				if (!m || Array.isArray(m)) return;
				m.depthTest = false;
				m.transparent = true;
				o.renderOrder = 9;
			});
			G.add(glass, core.mesh, small.mesh, ...copies.map((o) => o.mesh), path.mesh, ...dots, H);
			const hide = veil(G);
			const names = [new Tag(ctx, '\\alpha', { size: 1.35, color: 'var(--gold)' }), new Tag(ctx, '\\beta', { size: 1.35, color: 'var(--teal)' })];
			const x = new Follow(join, 14);
			begin(1.9, 2.75);
			const turnRing = turnable(ctx, { low: -0.6, high: narrow ? 0.45 : 0.7 });
			const [p, z, v, w] = [V(), V(), V(), V()];
			const touches = [
				angleTouch(0, t('the first weight; drag it round, or use the arrow keys', 'وزنهٔ اول؛ آن را دور بچرخانید یا از کلیدهای جهت‌نما استفاده کنید'), () => O),
				angleTouch(1, t('the second weight; drag it round, or use the arrow keys', 'وزنهٔ دوم؛ آن را دور بچرخانید یا از کلیدهای جهت‌نما استفاده کنید'), () => p.clone())
			];
			/** the places of the two circles before they come together */
			const [r1, r2, y1, y2] = narrow ? [0.92, 0.72, 0, 0] : [1, 0.76, 0, 0];
			const x1 = narrow ? -1.05 : -1.2;
			const x2 = narrow ? 1.2 : 1.35;
			return {
				step(dt) {
					const a = run(dt, twoLaw);
					const b = x.step(join, dt, reducedMotion);
					return a || b;
				},
				pose() {
					frame(ctx, narrow ? { w: 4.75, h: 8.5 } : { w: 10.3, h: 4.75 });
					const [a, b] = y;
					hand(a, b, p, z);
					rods[0].lay(straight(O, p)).at(1, 1.1);
					rods[1].lay(straight(p.clone(), z.clone())).at(1, 1.1);
					pivot.fade(1);
					weights[0].position.copy(p);
					weights[1].position.copy(z);
					for (const o of weights) o.set(1, 1);
					const long = Math.min(1.3, age());
					tail.lay((s, o) => {
						const [pa, pb] = past(long * (1 - s));
						hand(pa, pb, v, o as P3);
						o.z = -0.03;
					}).at(1, long > 0.05 ? 0.7 : 0);

					// first the gold circle lies down, then the teal one takes its place on it, then it does so everywhere
					const k = x.x;
					const m = seg(k, 0.02, 0.28);
					const m2 = seg(k, 0.26, 0.5);
					const gl = seg(k, 0.76, 1);
					G.rotation.set(lerp(0, 0.66, m) + turnRing.up * m, 0, 0);
					// (turned about its own axis: the first angle keeps its place)
					G.rotation.y = 0;
					const spin = turnRing.side * m;
					const [cs, sn] = [Math.cos(spin), Math.sin(spin)];
					const turned = (o: P3) => o.set(o.x * cs + o.z * sn, o.y, -o.x * sn + o.z * cs);
					glass.rotation.y = spin;
					const rA = lerp(r1, R, m);
					const first = (s: number, o: P3) => {
						const c = s * TAU;
						o.set(lerp(x1, 0, m) + rA * Math.sin(c), lerp(y1, 0, m) - rA * Math.cos(c) * (1 - m), rA * Math.cos(c) * m);
						return turned(o);
					};
					core.lay(first).at(1, 1.05 * (1 - gl));
					first(a / TAU, dots[0].position);
					dots[0].fade(1 - gl);
					const out = 0.016;
					const skin = (c: number, s: number, o: P3, e = out) => turned(o.set(...onRing(R, r + e, c, s)));
					const second = (s: number, o: P3) => {
						v.set(x2 + r2 * Math.sin(s * TAU), y2 - r2 * Math.cos(s * TAU), 0);
						skin(a, s * TAU, w);
						return o.copy(v).lerp(w, m2);
					};
					small.lay(second).at(1, 1.1 * (1 - gl));
					second(b / TAU, dots[1].position);
					dots[1].fade(1 - gl);
					copies.forEach((c, i) => {
						const at = 0.48 + 0.0085 * i;
						const on = seg(k, at, at + 0.09);
						c.lay((s, o) => skin((i / N) * TAU, s * TAU, o as P3)).at(on, 0.6 * (1 - gl) * seg(on, 0, 0.3));
					});
					setGlassFade(glass, gl);
					skin(a, b, H.position, 0.012);
					{
						// the point of light shrinks away before the glass can cut it in half: at the rim, and behind the front
						G.updateMatrixWorld();
						const eye = G.worldToLocal(camera.position.clone());
						const c = H.position;
						const h = Math.hypot(c.x, c.z);
						v.set(c.x * (1 - R / h), c.y, c.z * (1 - R / h)).normalize();
						const d = eye.sub(c).normalize();
						let gap = 9;
						for (let i = 12; i < 70; i++) {
							const s = 0.05 * i;
							gap = Math.min(gap, Math.hypot(Math.hypot(c.x + d.x * s, c.z + d.z * s) - R, c.y + d.y * s) - r);
						}
						const sees = seg(v.dot(d), -0.11, 0.16) * seg(gap, 0, 0.1);
						H.fade(gl * Math.min(1, 2.5 * sees));
						H.scale.setScalar(Math.max(0.01, sees));
					}
					const run2 = age();
					path.lay((s, o) => {
						const [pa, pb] = past(run2 * (1 - s));
						skin(pa, pb, o as P3, 0.012);
					}).at(1, run2 > 0.05 ? 1.25 * gl : 0);
					hide(gl);
					// their names stand in the middle of the two circles, for as long as those are side by side
					const alone = 1 - seg(k, 0, 0.08);
					names[0].pin(v.set(x1, y1, 0), G);
					names[1].pin(v.set(x2, y2, 0), G);
					for (const o of names) o.show(alone);
				},
				touch() {
					touches[0].over(weights[0], 0.4, 0.4, true, 44);
					touches[1].over(weights[1], 0.45, 0.45, true, 46);
				},
				dispose() {
					for (const o of [...touches]) o.remove();
					for (const o of names) o.h.remove();
					disposeTree(root);
					scene.remove(root);
				}
			};
		}

		const make = { one, two };
		let now: Picture = make[view]();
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

	const eq = $derived(
		view === 'one' ? `\\(\\alpha = \\cyc{${shown[0]}^\\circ}\\)` : `\\((\\alpha,\\,\\beta) = (\\cyc{${shown[0]}^\\circ},\\,\\bdy{${shown[1]}^\\circ})\\)`
	);
	const sub = $derived.by(() => {
		if (view === 'one') return t('One angle says where the weight is, and after a full turn it is back at the beginning.', 'یک زاویه می‌گوید وزنه کجاست، و بعد از یک دورِ کامل دوباره به اول می‌رسیم.');
		if (join < 0.03) return t('Two angles: one point on each of two circles.', 'دو زاویه: یک نقطه روی هر کدام از دو دایره.');
		if (join < 0.8) return t('Wherever the first angle is, the second one has a whole circle to itself.', 'زاویهٔ اول هر جا که باشد، زاویهٔ دوم یک دایرهٔ کامل برای خودش دارد.');
		return t('Every point of the torus is one position of the two, and every swing is a path on it.', 'هر نقطهٔ چنبره یک وضعیت از این دو آونگ است و هر تاب خوردن یک مسیر روی آن.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 540 : 400}
			camera={{ position: [0, 0, 14], fov: 24 }}
			controls={false}
			label={view === 'one' ? t('A pendulum, and a circle on which a point goes round with it', 'یک آونگ، و دایره‌ای که نقطه‌ای رویش همراهِ آونگ می‌چرخد') : t('Two pendulums, one hanging from the other, and their point on two circles or on a torus', 'دو آونگ که یکی از دیگری آویزان است، و نقطهٔ آن‌ها روی دو دایره یا روی یک چنبره')}
		/>
	{/key}
</div>
<div class="readout">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub" aria-live="polite">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('How many pendulums', 'چند آونگ')}
		options={[
			{ value: 'one', label: t('One pendulum', 'یک آونگ') },
			{ value: 'two', label: t('Two pendulums', 'دو آونگ') }
		]}
	/>
	{#if !calm}
		<Button onclick={() => (swinging = !swinging)}>{swinging ? t('Stop', 'نگه دارید') : t('Let go', 'رها کنید')}</Button>
	{/if}
	{#if view === 'two'}
		<Timeline bind:value={join} duration={9} from={t('two circles', 'دو دایره')} to={t('a torus', 'چنبره')} label={t('Put the second circle on the first', 'دایرهٔ دوم را روی دایرهٔ اول بگذارید')} />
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
