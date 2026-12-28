<script lang="ts">
	// Everybody shakes hands with everybody (from the third film). Counted at both ends: a bead for every hand, and the
	// two beads of a thread slide together. And counted one guest after another: a staircase, and two of the same
	// staircase make a rectangle.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { Block, V } from '$lib/three/glassware';
	import { disposeTree, shaderColor, type PaletteName } from '$lib/three/materials';
	import { Follow, TAU, clamp, lerp, seg } from '$lib/three/motion';
	import { Beads, Lamp } from '$lib/three/rings';
	import { Thread } from '$lib/three/thread';
	import { Touch, fit } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';

	const MOST = 10;
	let view = $state<'hands' | 'stairs'>('hands');
	let n = $state(7);
	/** the hands: only the threads, a bead for every hand, the beads of each thread together */
	let step = $state(0);
	/** the staircase: has the second one come? */
	let double = $state(false);
	let held = $state(0);
	const all = $derived((n * (n - 1)) / 2);
	const over = $derived(view === 'hands' ? step === 2 : double);

	let api = $state.raw<{ wake(): void } | null>(null);
	function next() {
		if (view === 'hands') step = (step + 1) % 3;
		else double = !double;
		api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		const G = new THREE.Group();
		const ring = new THREE.Group();
		const [first, second] = [new THREE.Group(), new THREE.Group()];
		G.add(ring, first, second);
		scene.add(G);

		const guests = Array.from({ length: MOST }, (_, k) => {
			const m = new Lamp(0.25, 'gold');
			ring.add(m);
			return { m, here: new Follow(k < n ? 1 : 0, 5), at: new Follow(k / n, 5), warm: new Follow(0, 9) };
		});
		const far: PaletteName[] = ['blue', 'violet', 'teal', 'rose', 'blue'];
		const pairs = guests.flatMap((_, b) =>
			guests.slice(0, b).map((_, a) => {
				const own = new Thread(24, { width: 1.7, halo: 12, waves: 0.6, tone: 'blue', phase: 0.17 * a + 0.31 * b });
				const lit = new Thread(24, { width: 2, halo: 14, waves: 0.4, tone: 'gold', order: 5.2 });
				ring.add(own.mesh, lit.mesh);
				return { a, b, own, lit, tone: own.u.uTone.value as ReturnType<typeof shaderColor> };
			})
		);
		// a thread has the colour of its length, and in the staircase that of the guest who brought it
		const colours = Object.fromEntries(['blue', 'violet', 'teal', 'rose'].map((c) => [c, shaderColor(c as PaletteName)]));
		const kind = (a: number, b: number) => Math.min(b - a, n - b + a);
		const tint = (i: number): PaletteName => (i % 2 ? 'violet' : 'teal');
		const goal = (a: number, b: number) => colours[view === 'stairs' ? tint(b - 1) : far[kind(a, b) - 1]];
		for (const { a, b, tone } of pairs) if (b < n) tone.copy(goal(a, b));
		const beads = new Beads(2 * pairs.length, 0.058);
		ring.add(beads.g);

		const [size, e] = [0.53, 0.555];
		const cube = new Block(size, size, size, { r: size * 0.09 });
		const stairs = (g: typeof first, dye: (i: number) => PaletteName, mix: number) =>
			Array.from({ length: MOST - 1 }, (_, i) => i).flatMap((i) =>
				Array.from({ length: i + 1 }, (_, j) => {
					const c = new Block(size, size, size, { tint: dye(i), mix, r: size * 0.09, geometry: cube.geometry });
					g.add(c);
					return { c, i, j };
				})
			);
		const one = stairs(first, tint, 0.55);
		const two = stairs(second, () => 'gold', 0.8);

		const look = new Follow(view === 'stairs' ? 1 : 0, 3.4);
		const [show, join] = [new Follow(step ? 1 : 0, 4), new Follow(step > 1 ? 1 : 0, 2.6)];
		let twice = double ? 1 : 0;
		let clock = 0;
		const [v, w, pa, pb] = [V(), V(), V(), V()];
		const pts = Array.from({ length: 12 }, () => V());

		const pose = () => {
			const s = clamp(look.x);
			const N = guests.reduce((q, x) => q + clamp(x.here.x), 0);
			const m = Math.max(1, N - 1);
			// the second staircase: the ring goes out, the two stand side by side, one turns over and they join
			const [mid, apart, turn] = [seg(twice, 0, 0.3), seg(twice, 0.22, 0.55), seg(twice, 0.55, 1)];
			const R = lerp(2.35, 1.55, s);
			// ── the guests ──
			const place = (k: number, out: typeof v) => {
				const x = guests[k];
				const r = R * (1 + 0.45 * (1 - clamp(x.here.x)));
				return out.set(r * Math.sin(x.at.x * TAU), r * Math.cos(x.at.x * TAU), 0);
			};
			const home = narrow ? V(0, 1.95) : V(-2.65);
			ring.position.copy(home).multiplyScalar(s);
			ring.rotation.set(lerp(-0.52, 0, s), 0, lerp(-0.045 * clock, 0, s));
			const there = 1 - mid * s;
			guests.forEach((x, k) => {
				place(k, x.m.position);
				x.m.scale.setScalar(lerp(1, 0.84, s));
				x.m.set(clamp(x.here.x) * there, 0.82 + 0.18 * x.warm.x * (1 - s));
			});
			const hot = Math.max(...guests.map((x) => x.warm.x));
			pairs.forEach(({ a, b, own, lit }, i) => {
				const k = seg(guests[b].here.x, 0.3, 1);
				if (k > 0.003) {
					[place(a, pa), place(b, pb)];
					own.lay((q, o) => o.copy(pb).lerp(pa, q));
				}
				const mine = Math.max(guests[a].warm.x, guests[b].warm.x) * (1 - s);
				own.at(k, 1.05 * there * (1 - 0.5 * hot * (1 - s)) * (k ? 1 : 0));
				if (mine > 0.01 && k > 0.003) lit.lay((q, o) => o.copy(pb).lerp(pa, q));
				lit.at(1, 1.15 * mine * k);
				// a bead for each of the two hands, a little way in from the guest
				const e = clamp(show.x) * (1 - s) * k;
				const j = seg(join.x, 0, 1);
				// (they meet at the guest who comes first on the short way round, so that everybody keeps as many)
				const [p, q] = b - a <= n / 2 ? [pa, pb] : [pb, pa];
				beads.set(2 * i, v.copy(p).lerp(q, 0.17), e, 1);
				beads.set(2 * i + 1, w.copy(q).lerp(p, 0.17).lerp(v, j), e * (j > 0.998 ? 0 : 1), 1);
			});
			// ── the staircases ──
			const steps = (g: typeof first, list: typeof one, on: (i: number, j: number) => number) => {
				g.visible = s > 0.01;
				for (const { c, i, j } of list) {
					const k = on(i, j);
					c.fade(k, true);
					c.position.set((i - (m - 1) / 2) * e, (j - (m - 1) / 2) * e + 0.5 * (1 - k), 0);
				}
			};
			steps(first, one, (i, j) => s * seg(clamp(guests[i + 1].here.x) * (1 + 0.05 * i), 0.3 + 0.05 * j, 0.7 + 0.05 * j));
			steps(second, two, (i) => (i < Math.round(m) ? seg(twice, 0.2, 0.32) * s : 0));
			const side = narrow ? V(0, -(m * e) / 2 - 0.05) : V(0.5 + (m * e) / 2 + 0.35);
			const out = ((m * e) / 2 + 0.45) * apart * (1 - turn);
			first.position.set(lerp(side.x, 0, mid) - out, lerp(side.y, -e / 2, mid), 0);
			second.rotation.z = Math.PI * turn;
			second.position.set(out, lerp(-e / 2, e / 2, turn) - 0.3 * Math.sin(Math.PI * turn) ** 2, lerp(-0.62, 0, seg(twice, 0.36, 0.55)) + 0.62 * seg(twice, 0.55, 0.66) * (1 - seg(twice, 0.86, 1)));
			// ── the camera: what has to be seen, from the ring to the two staircases ──
			const reach = ((m * e) / 2) * (Math.abs(Math.cos(Math.PI * turn)) + Math.sin(Math.PI * turn));
			const wide = { x: out + reach, y: Math.max(lerp((m * e) / 2, ((m + 1) * e) / 2, apart), reach + 0.3 * Math.sin(Math.PI * turn)) };
			const box = narrow ? { l: -Math.max(1.85, (m * e) / 2 + 0.1), r: Math.max(1.85, (m * e) / 2 + 0.1), d: -m * e - 0.15, u: 3.8 } : { l: -4.5, r: side.x + (m * e) / 2, d: -Math.max(1.85, (m * e) / 2), u: Math.max(1.85, (m * e) / 2) };
			pts.forEach((p, i) => {
				const a = (i / 12) * TAU;
				const [x, y, z] = [i & 1 ? 1 : 0, i & 2 ? 1 : 0, i & 4 ? 1 : -1];
				p.set(2.68 * Math.cos(a), 2.68 * Math.sin(a) * Math.cos(0.52), -2.68 * Math.sin(a) * Math.sin(0.52));
				p.lerp(w.set(lerp(x ? box.r : box.l, (x ? 1 : -1) * wide.x, mid), lerp(y ? box.u : box.d, (y ? 1 : -1) * wide.y, mid), z * 0.27), s);
			});
			fit(ctx, pts, { up: 13 * s, side: lerp(0, narrow ? -8 : -11, s) + 1.5 * Math.sin(0.3 * clock) * s, top: 14, bottom: 14, left: 14, right: 14 });
		};

		const touches = guests.map(
			(_, k) =>
				new Touch(ctx, {
					label: t(`guest ${k + 1}`, `مهمانِ ${k + 1}`),
					round: true,
					press: () => (held = k)
				})
		);
		const goals = () => {
			const hot = touches.findIndex((x) => x.hot);
			const who = view === 'hands' && step === 0 ? (hot >= 0 ? hot : Math.min(held, n - 1)) : -1;
			return guests.flatMap((x, k) => [
				[x.here, k < n ? 1 : 0],
				[x.at, k < n ? k / n : 1],
				[x.warm, k === who ? 1 : 0]
			]) as [Follow, number][];
		};
		for (const [x, to] of goals()) x.put(to);
		pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const go = goals().map(([x, to]) => x.step(to, dt, reducedMotion));
			for (const { a, b, tone } of pairs) if (b < n) tone.lerp(goal(a, b), reducedMotion ? 1 : 1 - Math.exp(-6 * dt));
			go.push(look.step(view === 'stairs' ? 1 : 0, dt, reducedMotion), show.step(step ? 1 : 0, dt, reducedMotion), join.step(step > 1 ? 1 : 0, dt, reducedMotion));
			const whole = double ? 1 : 0;
			if (twice !== whole) {
				twice = reducedMotion ? whole : whole ? Math.min(1, twice + dt / 3.4) : Math.max(0, twice - dt / 1.8);
				go.push(true);
			}
			if (!reducedMotion) clock += dt;
			pose();
			return go.some(Boolean) ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => touches.forEach((x, k) => x.over(guests[k].m, 0.62, 0.62, view === 'hands' && step === 0 && k < n)));
		api = { wake: invalidate };
		return {
			dispose() {
				api = null;
				for (const x of touches) x.remove();
				cube.geometry.dispose();
				disposeTree(G);
			}
		};
	}

	const sum = $derived(narrow && n > 7 ? `1 + 2 + \\cdots + ${n - 1}` : Array.from({ length: n - 1 }, (_, i) => i + 1).join(' + '));
	const eq = $derived(
		view === 'hands'
			? [`${n}\\cdot ${n - 1}`, `${n}\\cdot ${n - 1} = ${2 * all}`, `\\dfrac{${n}\\cdot ${n - 1}}{2} = \\cyc{${all}}`][step]
			: `${sum}${double ? ` = \\dfrac{${n - 1}\\cdot ${n}}{2} = \\cyc{${all}}` : ''}`
	);
	const says = $derived.by(() => {
		if (view === 'hands')
			return [
				t(`Each of the \\(${n}\\) guests shakes \\(${n - 1}\\) ${n === 2 ? 'hand' : 'hands'}. Choose one of them.`, `هر کدام از \\(${n}\\) مهمان با \\(${n - 1}\\) نفر دست می‌دهد. یکی از آن‌ها را انتخاب کنید.`),
				t(`\\(${2 * all}\\) hands have been held out, two on every thread.`, `\\(${2 * all}\\) دست دراز شده است، روی هر نخ دو تا.`),
				t('Two hands make one handshake.', 'دو دست با هم یک دست دادن‌اند.')
			][step];
		if (double) return t(`Two of the same staircase make a rectangle, \\(${n - 1}\\) by \\(${n}\\). One of them is half of it.`, `دو پلکانِ یک‌شکل با هم یک مستطیلِ \\(${n - 1}\\) در \\(${n}\\) می‌سازند. یکی از آن‌ها نصفِ آن است.`);
		return n === 2
			? t('The second guest shakes one hand.', 'مهمانِ دوم با یک نفر دست می‌دهد.')
			: t(`They come in one at a time. The second one shakes one hand${n > 3 ? ', the third one two' : ''}, and the last one \\(${n - 1}\\).`, `مهمان‌ها یکی یکی می‌آیند. دومی با یک نفر دست می‌دهد${n > 3 ? '، سومی با دو نفر' : ''} و آخری با \\(${n - 1}\\) نفر.`);
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 350 : 390}
		camera={{ position: [0, 0, 14], fov: 24 }}
		controls={false}
		animate
		label={view === 'hands' ? t(`${n} guests in a circle, a thread between every two`, `${n} مهمان دورِ یک دایره، و میانِ هر دو نفر یک نخ`) : t(`${n} guests, and a staircase with a step for every new one`, `${n} مهمان، و پلکانی که با هر مهمانِ تازه یک پله بلندتر می‌شود`)}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Segmented
		bind:value={() => view, (v: 'hands' | 'stairs') => ((view = v), api?.wake())}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'hands', label: t('Hands', 'دست‌ها') },
			{ value: 'stairs', label: t('Staircase', 'پلکان') }
		]}
	/>
	<Slider bind:value={() => n, (v) => ((n = v), api?.wake())} min={2} max={MOST} step={1} label={t('Guests', 'مهمان‌ها')} />
	<Button variant={over ? undefined : 'gold'} onclick={next}>
		{over ? t('Start again', 'از نو') : view === 'stairs' ? t('Another staircase', 'یک پلکانِ دیگر') : step ? t('Put them together', 'به هم برسانید') : t('A bead for every hand', 'برای هر دست یک مهره')}
	</Button>
</Controls>

<style>
	.readout {
		padding: 0.4rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 6.6rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 8.4rem;
		}
	}
	.eq {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 3rem;
		font-size: 1.2rem;
		color: var(--ink-bright);
		white-space: nowrap;
	}
	.sub {
		margin: 0.25rem 0 0;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
