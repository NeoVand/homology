<script lang="ts">
	// The world of Bolyai and Lobachevsky on the map that Poincaré liked to use (from the eighth film). All tiles are equally large, only the
	// map draws them smaller towards the rim. The reader walks: the pattern moves by a true motion of that world (see $lib/three/poincare).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { PauseIcon, PlayIcon } from '$lib/icons';
	import { isFa, num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { Follow, ease } from '$lib/three/motion';
	import { REST, TILE, Walk, after, along, apply, back, carry, corners, distance, freeAngle, line, poincareDisk, toNeighbour, towards, walk, width, type C2, type Motion } from '$lib/three/poincare';
	import { Touch } from '$lib/three/touch';

	type Mode = 'walk' | 'two' | 'lines';
	let mode = $state<Mode>('walk');
	let walking = $state(false);
	/** how far the start is, in tiles, and how much wider the wider one of the two tiles looks */
	let far = $state(0);
	let ratio = $state(1);
	let wider = $state(1);
	let moving = $state(false);

	let W = $state(800);
	const H = $derived(Math.min(500, W * 0.98));

	let api: { enter(m: Mode): void; over(): void; here(): void; wake(): void } | null = null;
	$effect(() => {
		const m = mode;
		api?.enter(m);
	});
	$effect(() => {
		void walking;
		api?.wake();
	});

	const says = $derived.by(() => {
		if (mode === 'walk')
			return far < 0.05
				? t('You are the point in the middle. Drag the pattern, and you walk.', 'شما نقطهٔ وسطید. نقش را بکشید تا راه بیفتید.')
				: far < 200
					? t(`You are ${num(+far.toFixed(1))} tiles away from where you began. The rim is still infinitely far away.`, `${num(+far.toFixed(1))} کاشی از جای اولتان دور شده‌اید. تا لبه هنوز هم بی‌نهایت راه مانده است.`)
					: t('You are more than 200 tiles away from where you began. The rim is still infinitely far away.', 'بیش از ۲۰۰ کاشی از جای اولتان دور شده‌اید. تا لبه هنوز هم بی‌نهایت راه مانده است.');
		if (mode === 'two') {
			const [a, b] = wider === 1 ? [1, 2] : [2, 1];
			return ratio < 1.08
				? t('You are standing halfway between them, and now they look equally large, too.', 'درست وسطِ راهِ این دو ایستاده‌اید و حالا روی نقشه هم یک اندازه دیده می‌شوند.')
				: t(`On the map tile ${num(a)} is ${num(+ratio.toFixed(1))} times as wide as tile ${num(b)}. In that world they are equally large.`, `روی نقشه کاشیِ ${num(a)} پهن‌تر دیده می‌شود، ${num(+ratio.toFixed(1))} برابرِ کاشیِ ${num(b)}. در خودِ آن دنیا هر دو یک اندازه‌اند.`);
		}
		return t('All of these lines go through \\(P\\), and none of them ever meets the golden one. Between any two of them there are more.', 'همهٔ این خط‌ها از \\(P\\) می‌گذرند و هیچ‌کدامشان هیچ‌وقت به خطِ طلایی نمی‌رسد. بینِ هر دو تا از آن‌ها باز هم هست.');
	});

	// the line, the point beside it, and the directions of some lines through the point that never meet the line
	const FOOT: C2 = [0, -0.4];
	const P: C2 = [0, 0.2];
	const MANY = 13;
	const FREE = 0.93 * freeAngle(distance(P, FOOT));
	const FAN = Array.from({ length: MANY }, (_, i) => FREE * ((2 * i) / (MANY - 1) - 1));

	function setup(ctx: SceneContext) {
		const { THREE, scene, camera, container, renderer, reducedMotion, invalidate, label } = ctx;
		const disk = poincareDisk(renderer.getPixelRatio() >= 1.5);
		scene.add(disk.mesh);
		const w = new Walk();
		// in this world lie: the tile where the walk began, the two tiles, and the line with its point
		w.things = [REST, REST, after(toNeighbour(0), toNeighbour(0)), REST];

		/** radius of the disk, in pixels of the picture */
		let R = 200;
		function place() {
			const [x, y] = [container.clientWidth, container.clientHeight];
			R = Math.min(x / 2 - 14, y / 2 - 16);
			camera.position.set(0, 0, y / 2 / R / Math.tan((camera.fov * Math.PI) / 360));
			camera.lookAt(0, 0, 0);
			camera.updateMatrixWorld();
		}
		const names = [1, 2].map((i) => label([0, 0, 0], num(i), { className: 'tile-name' }));
		const nameP = label([0, 0, 0], renderMathInText('\\(P\\)'), { className: 'point-name' });

		const on = { start: new Follow(1, 6), two: new Follow(0, 6), lines: new Follow(0, 3.5), pace: new Follow(0, 3) };
		/** on the way somewhere: along the straight line through p with the direction a */
		let trip: { p: C2; a: number; s: number; time: number; takes: number } | null = null;
		/** the pattern was let go of while it moved, and glides on a little */
		let glide: { p: C2; a: number; v: number } | null = null;
		/** the direction in which the pattern moves while one walks on */
		let heading = Math.PI + 0.3;
		let last: { z: C2; at: number; v: number; p: C2; a: number } | null = null;
		let changed = true;

		const go = (m: Motion) => {
			w.move(m);
			changed = true;
		};
		function travel(m: { p: C2; a: number; s: number }, takes: number) {
			glide = null;
			if (reducedMotion) go(along(m.p, m.a, m.s));
			else trip = { ...m, time: 0, takes };
			invalidate();
		}
		const mid = (i: number) => apply(w.onMap(i), [0, 0]);
		/** so near to the rim that no number tells it from the rim */
		const lost = (z: C2) => Math.hypot(...z) > 1 - 1e-7;

		function enter(m: Mode) {
			walking = false;
			trip = glide = null;
			if (m === 'two') {
				// the tile on which we stand, and the next but one to the right
				const k = Array.from({ length: 8 }, (_, i) => i).sort((i, j) => apply(w.view, apply(toNeighbour(j), [0, 0]))[0] - apply(w.view, apply(toNeighbour(i), [0, 0]))[0])[0];
				w.things[1] = REST;
				w.things[2] = after(toNeighbour(k), toNeighbour(k));
				const c = mid(1);
				if (Math.hypot(...c) > 1e-6) travel({ p: c, a: towards(c, [0, 0]), s: distance(c, [0, 0]) }, 0.9);
			}
			if (m === 'lines') w.things[3] = back(w.view);
			changed = true;
			invalidate();
		}
		api = {
			enter,
			/** the one of the two tiles that is farther away comes to the middle */
			over() {
				const c = [mid(1), mid(2)].sort((p, q) => Math.hypot(...q) - Math.hypot(...p))[0];
				if (lost(c)) return enter('two');
				travel({ p: c, a: towards(c, [0, 0]), s: distance(c, [0, 0]) }, 3.2);
			},
			here() {
				w.things[0] = REST;
				changed = true;
				invalidate();
			},
			wake: invalidate
		};

		const at = (x: number, y: number): C2 => {
			const z: C2 = [(x - container.clientWidth / 2) / R, (container.clientHeight / 2 - y) / R];
			const k = Math.min(1, 0.94 / Math.max(1e-9, Math.hypot(...z)));
			return [z[0] * k, z[1] * k];
		};
		const hold = new Touch(ctx, {
			label: t('The map. Drag it to walk, or use the arrow keys.', 'نقشه. آن را بکشید تا راه بروید، یا از کلیدهای جهت‌دار استفاده کنید.'),
			scroll: 'pan-y',
			round: true,
			drag(x, y, start) {
				const z = at(x, y);
				const now = performance.now();
				if (start) {
					walking = false;
					trip = glide = null;
					last = { z, at: now, v: 0, p: z, a: 0 };
					return;
				}
				if (!last) return;
				const d = distance(last.z, z);
				if (d < 1e-5) return;
				const a = towards(last.z, z);
				const dt = Math.max(1, now - last.at) / 1000;
				go(carry(last.z, z));
				last = { z, at: now, v: 0.6 * last.v + (0.4 * d) / dt, p: last.z, a };
			},
			drop() {
				if (last && last.v > 0.15 && performance.now() - last.at < 90 && !reducedMotion) glide = { p: last.p, a: last.a, v: Math.min(5, last.v) };
				// whoever walks straight on afterwards goes the same way
				if (last && last.v > 0) heading = towards([0, 0], apply(along(last.p, last.a, 0.01), [0, 0]));
				last = null;
			},
			key(dx, dy) {
				walking = false;
				travel({ p: [0, 0], a: Math.atan2(-dy, -dx), s: TILE / 2 }, 0.45);
			}
		});

		const two = (v: number, strength: number): [Motion, number] => [w.onMap(v), strength];
		function draw() {
			const [s, b] = [on.start.x, on.two.x];
			const gone = on.lines.x < 0.003 || lost(mid(3));
			const l = gone ? 0 : on.lines.x;
			const g = gone ? REST : w.onMap(3);
			const p = apply(g, P);
			const size = (z: C2) => 0.35 + 0.65 * (1 - z[0] ** 2 - z[1] ** 2);
			const through = (q: C2, a: number) => {
				const z = apply(g, q);
				return line(z, towards(z, apply(g, walk(q, a, 0.5))));
			};
			disk.draw(w, {
				dim: on.lines.x,
				tiles: b > s ? [two(1, b), two(2, b)] : [two(0, 0.9 * s)],
				lines: l ? [{ n: through(FOOT, 0), k: Math.min(1, 2 * l) }, ...FAN.map((a, i) => ({ n: through(P, a), k: ease(l * (MANY + 5) * 0.5 - 1 - Math.abs(i - (MANY - 1) / 2)) }))] : [],
				dots: [
					{ at: [0, 0], r: 0.021, k: s },
					{ at: p, r: 0.027 * size(p), k: l }
				]
			});
			names.forEach((n, i) => {
				const c = corners(w.onMap(i + 1));
				n.position.set(c.reduce((a, q) => a + q[0] / 8, 0), c.reduce((a, q) => a + q[1] / 8, 0), 0);
				const px = width(w.onMap(i + 1)) * R;
				n.el.style.fontSize = `${Math.min(30, Math.max(11, 0.24 * px + 5)).toFixed(1)}px`;
				n.show(b > 0.5 && px > 15);
			});
			const c = apply(g, walk(P, Math.PI / 2, 0.34));
			nameP.position.set(c[0], c[1], 0);
			nameP.show(l > 0.5 && Math.hypot(...p) < 0.93);
			far = w.far(0) / TILE;
			const [x, y] = [width(w.onMap(1)), width(w.onMap(2))];
			wider = x >= y ? 1 : 2;
			ratio = Math.max(x, y) / Math.min(x, y);
		}
		place();
		enter(mode);
		for (const [f, m] of [[on.start, 'walk'], [on.two, 'two'], [on.lines, 'lines']] as const) f.x = mode === m ? 1 : 0;
		let seen = '';
		return {
			update(_t: number, dt: number) {
				const size = `${container.clientWidth} ${container.clientHeight}`;
				if (size !== seen) {
					seen = size;
					place();
					hold.place(container.clientWidth / 2, container.clientHeight / 2, 2 * R, 2 * R);
					changed = true;
				}
				for (const [f, goal] of [[on.start, mode === 'walk'], [on.two, mode === 'two'], [on.lines, mode === 'lines']] as const) if (f.step(goal ? 1 : 0, dt, reducedMotion)) changed = true;
				if (trip) {
					const done = ease(trip.time / trip.takes);
					trip.time += dt;
					go(along(trip.p, trip.a, trip.s * (ease(trip.time / trip.takes) - done)));
					if (trip.time >= trip.takes) trip = null;
				} else if (glide) {
					go(along(glide.p, glide.a, glide.v * dt));
					glide.v *= Math.exp(-3.2 * dt);
					if (glide.v < 0.02) glide = null;
				}
				on.pace.step(walking ? 1 : 0, dt);
				if (on.pace.x > 0.002) go(along([0, 0], heading, 0.62 * TILE * on.pace.x * dt));
				moving = trip !== null;
				if (!changed) return false;
				changed = false;
				draw();
				return true;
			},
			dispose() {
				api = null;
				hold.remove();
			}
		};
	}
</script>

<div class="map" class:fa={isFa()} bind:clientWidth={W}>
	<Scene3D {setup} height={H} controls={false} camera={{ fov: 20 }} label={t('A round map, tiled with eight-sided tiles in red, gold and teal. They get smaller and smaller towards the rim.', 'نقشه‌ای گرد با کاشی‌های هشت‌ضلعیِ سرخ و طلایی و فیروزه‌ای که هر چه به لبه نزدیک‌تر شوند کوچک‌تر دیده می‌شوند.')} />
	<p class="says" aria-live="polite">{@html renderMathInText(says)}</p>
	<Controls>
		<Segmented
			bind:value={mode}
			label={t('What to look at', 'چه چیزی را نگاه کنیم')}
			options={[
				{ value: 'walk', label: t('Walk', 'راه رفتن') },
				{ value: 'two', label: t('Two tiles', 'دو کاشی') },
				{ value: 'lines', label: t('Lines that never meet', 'خط‌هایی که به هم نمی‌رسند') }
			]}
		/>
		{#if mode === 'walk'}
			<Button variant="gold" icon={walking ? PauseIcon : PlayIcon} onclick={() => (walking = !walking)}>{walking ? t('Stop', 'بایستید') : t('Walk straight on', 'مستقیم بروید')}</Button>
			<Button variant="subtle" disabled={far < 0.6} onclick={() => api?.here()}>{t('Count from here', 'از همین‌جا بشمارید')}</Button>
		{:else if mode === 'two'}
			<Button variant="gold" disabled={moving} onclick={() => api?.over()}>{t('Go to the other one', 'بروید پیشِ آن یکی')}</Button>
		{:else}
			<Button variant="ghost" onclick={() => api?.enter('lines')}>{t('Back to the middle', 'برگرداندن به وسط')}</Button>
		{/if}
	</Controls>
</div>

<style>
	.map {
		padding-top: 0.4rem;
	}
	.map :global(.lbl3d.tile-name) {
		font-family: var(--font-body);
		font-weight: 600;
		/* same by day */
		color: #fffaf0;
		text-shadow:
			0 0 7px rgba(8, 10, 24, 0.9),
			0 0 3px rgba(8, 10, 24, 0.7);
		/* /same by day */
	}
	.map :global(.lbl3d.point-name) {
		font-size: 1.05rem;
	}
	.says {
		max-width: 36rem;
		min-height: 3.3em;
		margin: 0.5rem auto 0.4rem !important;
		padding: 0 1rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		color: var(--ink-bright);
	}
	@container figure (max-width: 30rem) {
		.says {
			min-height: 5em;
		}
	}
</style>
