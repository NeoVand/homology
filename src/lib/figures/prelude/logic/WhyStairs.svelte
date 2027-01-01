<script lang="ts">
	// Asking like a child, on the staircase of the eighth film: every step carries its real formula, and every “why?” makes the pearl jump
	// one step down, from “a sphere is not a torus” to the rules for adding. Then the floor opens, and one sees what lies under it.
	// The sentences are in whys.ts, the stairs, the floor and the pearl in $lib/three/why-stairs.
	import { fade } from 'svelte/transition';
	import { asset } from '$app/paths';
	import Ref from '$lib/components/prose/Ref.svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { Laid, type Emb } from '$lib/three/lay';
	import { glassMesh, setGlassFade } from '$lib/three/materials';
	import { Clock, Follow, clamp, lerp, seg, win } from '$lib/three/motion';
	import { sphere, surfaceGeometry, torus } from '$lib/three/surfaces';
	import { Flight, Floor, Pearl, RISE, RUN, lay } from '$lib/three/why-stairs';
	import { COUNTING, SETS, basement, steps } from './whys';

	const all = $derived(steps());
	const under = $derived(basement());
	/** the number of steps; the ground is below the last one */
	const N = 11;
	const FORMULAS = steps().flatMap((s) => s.tex ?? []);
	const plates = [...FORMULAS, ...COUNTING, ...SETS];

	/** the step where the pearl is to be; where it has landed; how deep we are under the floor (1: counting, 2: sets) */
	let goal = $state(0);
	let here = $state(0);
	let deep = $state(0);
	/** while the picture dives under the floor, or comes up again, the text waits */
	let slow = $state(false);
	function dig(to: number) {
		slow = (!deep || !to) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
		deep = to;
	}
	function why(to: number) {
		slow = false;
		goal = to;
	}
	const card = $derived(deep ? under[deep - 1] : all[here]);
	const key = $derived(deep ? 100 + deep : here);

	let api: { look(): void; again(): void } | null = null;
	$effect(() => {
		void [goal, deep];
		api?.look();
	});
	function restart() {
		slow = false;
		if (api) api.again();
		else [goal, here, deep] = [0, 0, 0];
	}

	let W = $state(760);
	const narrow = $derived(W < 680);
	const H = $derived(narrow ? Math.round(clamp(0.94 * W, 320, 420)) : 500);
	let sky: HTMLElement;
	const fronts: HTMLElement[] = $state([]);

	function setup(ctx: SceneContext) {
		const { THREE, scene, camera, renderer, container, reducedMotion, invalidate } = ctx;
		const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
		// in Persian the text stands on the left, and the stairs go down to the left
		const side = isFa() ? -1 : 1;
		const [WIDE, EM] = [7.6, 0.5];
		const [BASE, BASE_EM] = [14.2, 0.56];
		/** where the stairs under the floor begin, and how high the floor is */
		const X0 = N * RUN + 2.6;
		const Y0 = -N * RISE;
		const up = new Flight(N, WIDE, { land: 4, floor: true });
		const below = new Flight(12, BASE);
		below.root.position.set(X0, Y0, 0);
		const floor = new Floor(Y0 - 0.002, X0 + RUN, X0 + 13 * RUN, BASE / 2 + 0.02);
		const pearl = new Pearl((i, out) => out.set((i + 0.5) * RUN, -Math.min(i, N) * RISE, side * (WIDE / 2 - 0.62)));
		pearl.put(goal);
		scene.add(floor.mesh, below.root, up.root, pearl.root);

		// ── the sphere and the torus: on the highest step, and small in the sky beside the first answers ──
		const made = (order: number) => {
			const ball = glassMesh(surfaceGeometry(sphere(1), 96, 48), { opacity: 0.9, grid: [24, 12] });
			const ring = glassMesh(surfaceGeometry(torus(1, 0.42), 120, 48), { opacity: 0.9, grid: [30, 12] });
			for (const g of [ball, ring]) g.children.forEach((m, i) => (m.renderOrder = order + i));
			return [ball, ring];
		};
		const top = made(4);
		top[0].position.set(-1.3, 1.02, side * 1.05);
		top[1].position.set(-1.3, 1.0, -side * 1.9);
		top[1].scale.setScalar(0.8);
		top[1].rotation.set(0.95, 0, -0.5 * side);
		scene.add(...top);
		// (they hang before the camera, near to it, so that no step can stand in front of them)
		const near = new THREE.Group();
		camera.add(near);
		scene.add(camera);
		const small = [...made(20), made(20)[0]];
		const ballMap: Emb = (a, b, out) => out.set(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b));
		const ringMap: Emb = (a, b, out) => out.set((1 + 0.42 * Math.cos(b)) * Math.cos(a), 0.42 * Math.sin(b), (1 + 0.42 * Math.cos(b)) * Math.sin(a));
		const loops = [new Laid({ color: 'rose', width: 0.024, order: 24 }), new Laid({ color: 'gold', width: 0.026, order: 24 }), new Laid({ color: 'teal', width: 0.026, order: 24 })];
		loops[0].lay(ballMap, (x) => [0.1 + 0.62 * Math.sin(2 * Math.PI * x), -0.1 + 0.62 * Math.cos(2 * Math.PI * x)]);
		loops[1].lay(ringMap, (x) => [1.25, 2 * Math.PI * x]);
		loops[2].lay(ringMap, (x) => [2 * Math.PI * x, 1.25]);
		small[0].add(loops[0].group);
		small[1].add(loops[1].group, loops[2].group);
		near.add(...small);

		// ── the formulas ──
		interface Plate {
			el: HTMLElement;
			/** how much length one pixel of it is */
			unit: number;
			w: number;
			h: number;
		}
		const list: Plate[] = fronts.map((el) => ({ el, unit: 1, w: 0, h: 0 }));
		const measure = () =>
			list.forEach((p, i) => {
				const [em, room] = i < N ? [EM, WIDE - 1.8] : [BASE_EM, BASE - 1.5];
				p.w = p.el.offsetWidth;
				p.h = p.el.offsetHeight;
				p.unit = Math.min(em / 40, room / Math.max(1, p.w));
			});
		measure();
		let live = true;
		void document.fonts.ready.then(() => {
			if (!live) return;
			measure();
			seen = '';
			invalidate();
		});
		// they are read from the left to the right, whichever way one looks along the steps
		const [RIGHT, UP] = [V(0, 0, -1), V(0, 1, 0)];
		const corner = V();

		const follow = new Follow(goal, 4.2);
		const show = new Follow(0, 5);
		/** the way into the basement: 0 on the floor, 1 the floor is open, 3 we are down there */
		const dive = new Clock(deep ? 3 : 0);
		const sink = new Follow(deep > 1 ? 1 : 0, 2.2);
		const lit = plates.map(() => new Follow(0, 7));
		let landed = 9;
		let seen = '';
		let first = true;
		const T = V();
		const A = V();

		function place(w: number, h: number) {
			const f = follow.x;
			const b = seg(dive.t, 0.6, 2.8);
			const narrow = w < 680;
			// the stairs: how large one unit of length is, and where the front of the step stands in the picture
			const U = narrow ? (0.66 * w) / (WIDE * 0.85) : 44;
			const at = [narrow ? 0.4 * w : 0.285 * w, narrow ? 0.66 * h : 0.62 * h];
			// the basement: three steps, and then all nine
			const U1 = (narrow ? w - 54 : 0.5 * w) / BASE;
			const U2 = Math.min(U1, ((narrow ? 0.88 : 0.7) * h) / 12.3);
			const c = sink.x;
			const Ub = lerp(U1, U2, c);
			const atB = [(narrow ? 0.47 : 0.285) * w, h / 2];
			if (side < 0) [at[0], atB[0]] = [w - at[0], w - atB[0]];
			const unit = Math.exp(lerp(Math.log(U), Math.log(Ub), b));
			const g = lerp(0.9, 7, c);
			T.set(lerp((f + 0.95) * RUN, X0 + (g + 0.9) * RUN, b), lerp(-(f + 0.5) * RISE, Y0 - (g + 0.5) * RISE, b), 0);
			const yaw = lerp(58, 80, b) * (Math.PI / 180);
			const pitch = lerp(24, 15, b) * (Math.PI / 180);
			const d = h / (2 * Math.tan((camera.fov * Math.PI) / 360) * unit);
			camera.position.set(T.x + d * Math.cos(pitch) * Math.sin(yaw), T.y + d * Math.sin(pitch), side * d * Math.cos(pitch) * Math.cos(yaw));
			camera.lookAt(T);
			[camera.near, camera.far] = [0.3 * d, 4 * d];
			camera.setViewOffset(w, h, Math.round(w / 2 - lerp(at[0], atB[0], b)), Math.round(h / 2 - lerp(at[1], atB[1], b)), w, h);
			camera.updateMatrixWorld(true);
			return b;
		}

		function draw() {
			const [w, h] = [container.clientWidth, container.clientHeight];
			const b = place(w, h);
			const k = pearl.steps;
			const gone = 1 - seg(dive.t, 1.7, 2.7);
			up.u.uAt.value = k;
			up.u.uPearl.value = 1;
			up.u.uShow.value = gone;
			up.root.visible = gone > 0.003;
			up.u.uUntil.value.set(follow.x + 2.6, follow.x + 5.2);
			pearl.draw(gone);
			const open = seg(dive.t, 0, 0.9);
			const ring = clamp(landed / 2.4);
			floor.set(seg(follow.x, 6.2, 9.4) * gone, open, A.copy(pearl.root.visible ? pearl.root.children[0].position : A), 26 * ring, k >= N ? 0.9 * win(landed, 0, 0.9, 0.1, 1.5) : 0);
			const px = renderer.getPixelRatio();
			if (w < 680) floor.free(1e5, 2e5);
			else if (side > 0) floor.free(0.5 * w * px, 0.62 * w * px);
			else floor.free(0.5 * w * px, 0.38 * w * px);
			const m = lerp(3, 14, sink.x);
			below.root.visible = open > 0.003;
			below.u.uShow.value = open;
			below.u.uUntil.value.set(m, m + 2.4);
			const t3 = 1 - seg(follow.x, 0.35, 1.1);
			top.forEach((g) => setGlassFade(g, t3));

			// the formulas
			list.forEach((p, i) => {
				const basic = i >= N;
				const s = basic ? i - N : i;
				const there = basic ? open * (1 - seg(s, m - 0.6, m + 1.2)) : gone * (1 - seg(s, follow.x + 2.3, follow.x + 4.2)) * (s < follow.x - 6 ? 0 : 1);
				const on = there > 0.01;
				p.el.style.visibility = on ? 'visible' : 'hidden';
				if (!on) return;
				const [wide, x0, y0] = basic ? [BASE, X0, Y0] : [WIDE, 0, 0];
				const long = p.w * p.unit;
				// it begins one hand from the edge where the pearl jumps
				const z = basic ? wide / 2 - 0.75 : side > 0 ? wide / 2 - 1.15 : -wide / 2 + 1.15 + long;
				corner.set(x0 + (s + 1) * RUN + 0.006, y0 - (s + 0.5) * RISE + (p.h * p.unit) / 2, z);
				lay(p.el, camera, w, h, corner, RIGHT, UP, p.unit);
				p.el.style.opacity = (there * (0.5 + 0.5 * lit[i].x)).toFixed(3);
				p.el.style.setProperty('--lit', lit[i].x.toFixed(2));
			});

			// what hangs in the sky: its place is that of the box beside the text
			const r = sky?.getBoundingClientRect();
			const r0 = container.getBoundingClientRect();
			const k1 = show.x * (here === 1 ? 1 : 0);
			const k2 = show.x * (here === 2 ? 1 : 0);
			near.visible = !!r && k1 + k2 > 0.003 && b < 0.01;
			if (near.visible && r) {
				const D = 0.34 * camera.position.distanceTo(T);
				const point = (x: number, y: number, out: import('three').Vector3) => {
					const px = r.left - r0.left + (x / 300) * r.width;
					const py = r.top - r0.top + (y / 150) * r.height;
					out.set((px / w) * 2 - 1, 1 - (py / h) * 2, 0.5).applyMatrix4(camera.projectionMatrixInverse);
					return out.multiplyScalar(-D / out.z);
				};
				const size = point(100, 0, A).x - point(0, 0, T).x;
				const [a, b2, c2] = small;
				point(k1 ? 74 : 62, k1 ? 58 : 75, a.position);
				point(222, 58, b2.position);
				point(232, 75, c2.position);
				a.scale.setScalar((k1 ? 0.5 : 0.52) * size);
				b2.scale.setScalar(0.4 * size);
				c2.scale.set(0.7 * size, 0.4 * size, 0.46 * size);
				a.rotation.set(0.3, 0.2, 0);
				b2.rotation.set(0.85, 0, 0.25);
				c2.rotation.set(0.3, 0.2, 0.45);
				setGlassFade(a, k1 + k2);
				setGlassFade(b2, k1);
				setGlassFade(c2, k2);
				loops.forEach((l) => l.show({ opacity: k1, hidden: 1 }));
			}
			first = false;
		}

		api = {
			look: invalidate,
			again() {
				// back to the top without walking: the picture goes out, and comes again
				const swap = () => {
					[goal, here, deep] = [0, 0, 0];
					pearl.put(0);
					follow.put(0);
					dive.t = 0;
					sink.put(0);
					seen = '';
					invalidate();
				};
				if (reducedMotion) return swap();
				const a = container.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
				a.onfinish = () => {
					swap();
					setTimeout(() => {
						a.cancel();
						container.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
					}, 60);
				};
			}
		};

		return {
			update(_t: number, dt: number) {
				dt = Math.min(dt, 0.05);
				const size = `${container.clientWidth} ${container.clientHeight}`;
				let moved = first || size !== seen;
				seen = size;
				if (reducedMotion) {
					if (pearl.at !== goal) {
						pearl.put(goal);
						here = goal;
						moved = true;
					}
				} else if (!pearl.rests || goal !== pearl.at) {
					const on = pearl.step(goal, dt);
					if (on !== null) {
						[here, landed] = [on, 0];
						show.put(0);
					}
					moved = true;
				}
				if (landed < 3) {
					landed += dt;
					moved = moved || pearl.at === N;
				}
				const f = (x: Follow, g: number) => (moved = x.step(g, dt, reducedMotion) || moved);
				f(follow, pearl.steps);
				f(show, here === 1 || here === 2 ? 1 : 0);
				moved = dive.step(deep ? 3 : 0, dt, reducedMotion) || moved;
				f(sink, deep > 1 ? 1 : 0);
				lit.forEach((x, i) => f(x, i < N ? (i === here ? 1 : i < here ? 0.35 : 0) : deep && (i < N + 3 || sink.x > ((i - N - 3) / 9) * 0.95) ? (deep > 1 && i < N + 3 ? 0.4 : deep === 1 && i >= N + 3 ? 0 : 1) : 0));
				if (moved) draw();
				return moved;
			},
			dispose() {
				live = false;
				api = null;
				camera.clearViewOffset();
			}
		};
	}

	// ── the flat pictures in the sky, 300 × 150 ──
	/** a closed line about (x, y), a little out of round; m: how far it is bent */
	const loop = (x: number, y: number, r: number, m: number) =>
		'M' +
		Array.from({ length: 72 }, (_, i) => {
			const a = (i * Math.PI) / 36;
			const q = r * (1 + m * (0.13 * Math.cos(2 * a + 0.7) + 0.12 * Math.cos(3 * a + 2.1)) + 0.02 * Math.cos(2 * a));
			return `${(x + q * Math.cos(a)).toFixed(1)} ${(y - q * Math.sin(a)).toFixed(1)}`;
		}).join('L') +
		'Z';
	const on = (x: number, y: number, r: number, m: number, a: number) => {
		const q = r * (1 + m * (0.13 * Math.cos(2 * a + 0.7) + 0.12 * Math.cos(3 * a + 2.1)) + 0.02 * Math.cos(2 * a));
		return [x + q * Math.cos(a), y - q * Math.sin(a)];
	};
	const bent = loop(222, 76, 50, 1);
	const corners: [number, number][] = [[86, 122], [214, 122], [150, 26]];
	const sides = corners.map((p, i) => {
		const q = corners[(i + 1) % 3];
		const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
		const l = Math.hypot(dx, dy);
		return `M${p[0] + (11 * dx) / l} ${p[1] + (11 * dy) / l}L${q[0] - (15 * dx) / l} ${q[1] - (15 * dy) / l}`;
	});
	const signs: [number, number][] = [[58, 128], [242, 128], [150, 10]];
	const slabs = ['a+b\\\\=\\\\b+a', '(a+b)+c\\\\=\\\\a+(b+c)', 'a+(-a)\\\\=\\\\0'].map((x) => `\\begin{gathered}${x}\\end{gathered}`);
</script>

{#snippet arrow(x0: number, x1: number, y: number)}
	<path d="M{x0} {y}H{x1 - 6}" class="go" /><path d="M{x1} {y}l-11 -6v12z" class="tip" />
{/snippet}

<div class="ws" class:narrow bind:clientWidth={W}>
	<div class="stage">
		<div class="view"><Scene3D
			{setup}
			height={H}
			controls={false}
			camera={{ fov: 24 }}
			label={t('A staircase of dark glass. On the front of every step stands a formula, and a pearl of light rests on one of the steps', 'پلکانی از شیشهٔ تیره. جلوی هر پله یک فرمول نوشته شده و مرواریدی از نور روی یکی از پله‌هاست')}
		>
			<div class="fronts" style="pointer-events:none">
				{#each plates as p, i (i)}
					{#if i < N}
						<button type="button" class="front" bind:this={fronts[i]} tabindex="-1" aria-label={t(`Step ${i + 1}`, `پلهٔ ${num(i + 1)}`)} onclick={() => !deep && why(i)}>{@html tex('\\displaystyle ' + p)}</button>
					{:else}
						<div class="front" bind:this={fronts[i]} aria-hidden="true">{@html tex('\\displaystyle ' + p)}</div>
					{/if}
				{/each}
			</div>
		</Scene3D></div>
		<div class="sky" bind:this={sky} aria-hidden="true">
			{#key key}
				<div class="pic" in:fade={{ delay: slow ? 2400 : 260, duration: 380 }} out:fade={{ duration: 200 }}>
					{#if !deep && (here === 9 || here === 10)}
						<div class="slabs">{#each slabs as s, i (i)}<div class="slab" class:on={here === 9 ? i === 2 : i < 2}>{@html tex(s)}</div>{/each}</div>
					{:else if !deep && here === N}
						<div class="proofs"><img src={asset('/pictures/logic/till.webp')} alt="" /><img src={asset('/pictures/logic/clock.webp')} alt="" /><img src={asset('/pictures/logic/bridge.webp')} alt="" class="bridge" /></div>
					{:else if !deep}
						<svg viewBox="0 0 300 150">
							{#if here === 1}
								<text x="74" y="145" class="n">0</text><text x="222" y="145" class="n">2</text>
							{:else if here === 2}
								<path d="M128 75H152" class="go gold" /><path d="M160 75l-12 -6.5v13z" class="tip gold" />
							{:else if here === 4}
								<path d="{loop(150, 76, 62, 0.7)}{loop(140, 80, 27, 0.2)}" class="patch" fill-rule="evenodd" />
								<path d={loop(150, 76, 62, 0.7)} class="walk" /><path d={loop(140, 80, 27, 0.2)} class="walk old" />
								{#each [0.5, 2.1, 3.6, 5.3] as a (a)}{@const p = on(140, 80, 34, 0.2, a)}{@const q = on(146, 78, 49, 0.5, a)}<path d="M{p}L{q}" class="go thin" marker-end="url(#arrow-teal)" />{/each}
							{:else if here === 5}
								{@const p = on(66, 76, 46, 0, 5.4)}{@const q = on(222, 76, 50, 1, 5.4)}
								<path d={loop(66, 76, 46, 0)} class="patch" /><path d={loop(66, 76, 46, 0)} class="walk" /><path d={bent} class="patch" /><path d={bent} class="walk" />
								{@render arrow(124, 160, 76)}<circle cx={p[0]} cy={p[1]} r="5" class="dot" /><circle cx={q[0]} cy={q[1]} r="5" class="dot" />
							{:else if here === 6}
								{@const p = on(72, 76, 50, 0.9, 2.2)}
								<path d={loop(72, 76, 50, 0.9)} class="walk" /><circle cx={p[0]} cy={p[1]} r="5.5" class="dot" />
								<g opacity="0.42"><path d={loop(226, 76, 46, 0.3)} class="patch" /><path d={loop(226, 76, 46, 0.3)} class="walk" /></g>
							{:else if here === 7}
								<path d={loop(44, 78, 38, 0.4)} class="patch" /><path d={loop(44, 78, 38, 0.4)} class="walk" /><path d={loop(164, 78, 38, 0.4)} class="walk" />
								{@render arrow(91, 118, 78)}{@render arrow(211, 238, 78)}<text x="104" y="64" class="d">∂</text><text x="224" y="64" class="d">∂</text><text x="268" y="92" class="n big">0</text>
							{:else if here === 8}
								{#each sides as d, i (i)}<path {d} class="side" marker-end="url(#ws-arrow)" />{/each}
								{#each signs as [x, y], i (i)}<text x={x - 11} y={y + 8} class="s plus">+</text><text x={x + 11} y={y + 8} class="s minus">−</text>{/each}
							{/if}
							<defs><marker id="ws-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto"><path d="M0 0L10 5L0 10z" class="tipblue" /></marker></defs>
						</svg>
					{/if}
				</div>
			{/key}
		</div>
		<div class="text" aria-live="polite">
			{#key key}
				<div class="words" in:fade={{ delay: slow ? 1900 : 180, duration: 320 }} out:fade={{ duration: 130 }}>
					{#if card.ask}<p class="ask">{card.ask}</p>{/if}
					<p class="kind ui">{card.kind}</p>
					<p class="says">{@html renderMathInText(card.says)}</p>
					{#if card.where}<p class="where ui"><Ref to={card.where} /></p>{/if}
				</div>
			{/key}
		</div>
	</div>
	<Controls>
		{#if deep === 1}
			<Button variant="gold" onclick={() => dig(2)}>{t('And under that?', 'و زیرِ آن؟')}</Button>
			<Button variant="subtle" onclick={() => dig(0)}>{t('Back to the floor', 'برگردید به کفِ زمین')}</Button>
		{:else if deep === 2}
			<Button onclick={() => dig(0)}>{t('Back to the floor', 'برگردید به کفِ زمین')}</Button>
			<Button variant="subtle" onclick={restart}>{t('Ask once more', 'از اول بپرس')}</Button>
		{:else if goal === N}
			<Button variant="gold" onclick={() => dig(1)} disabled={here !== N}>{t('Is that the bottom?', 'از این پایین‌تر نیست؟')}</Button>
			<Button variant="subtle" onclick={restart}>{t('Ask once more', 'از اول بپرس')}</Button>
		{:else}
			<Button variant="gold" onclick={() => goal === here && why(goal + 1)}>{t('Why?', 'چرا؟')}</Button>
			<Button variant="subtle" onclick={() => why(N)}>{t('All the way down', 'تا آخرِ آخر')}</Button>
		{/if}
	</Controls>
</div>

<style>
	.stage {
		position: relative;
		margin-top: 0.3rem;
	}
	/* above and below, the stairs go on into the dark */
	.view {
		-webkit-mask-image: linear-gradient(transparent 1%, #000 15%, #000 86%, transparent 99%);
		mask-image: linear-gradient(transparent 1%, #000 15%, #000 86%, transparent 99%);
	}
	.narrow .view {
		-webkit-mask-image: linear-gradient(transparent, #000 7%, #000 93%, transparent);
		mask-image: linear-gradient(transparent, #000 7%, #000 93%, transparent);
	}
	.fronts {
		position: absolute;
		inset: 0;
		direction: ltr;
		overflow: hidden;
	}
	.front {
		position: absolute;
		left: 0;
		top: 0;
		transform-origin: 0 0;
		visibility: hidden;
		padding: 0.15em 0.2em;
		margin: 0;
		border: 0;
		background: none;
		font-size: 40px;
		line-height: 1.2;
		white-space: nowrap;
		color: var(--day, #232a4a) var(--night, #fdf6e4);
		pointer-events: auto;
		cursor: pointer;
		text-shadow: 0 0 calc(0.34em * var(--lit, 0)) var(--day, transparent) var(--night, rgba(255, 196, 104, 0.75));
	}
	div.front {
		pointer-events: none;
	}
	.front :global(.katex) {
		font-size: 1em;
	}
	button.front:hover {
		color: var(--gold-bright);
	}
	.sky,
	.text {
		position: absolute;
		inset-inline-end: 1.5rem;
		width: 35.5%;
		z-index: 2;
	}
	.sky {
		top: 2.2rem;
		aspect-ratio: 2;
		pointer-events: none;
	}
	.text {
		top: calc(2.2rem + 17.75cqi + 1.4rem);
		min-height: 14rem;
	}
	.pic,
	.words {
		position: absolute;
		inset: 0;
	}
	.pic {
		direction: ltr;
	}
	.words {
		bottom: auto;
	}
	.pic svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.words p {
		margin: 0 !important;
		text-indent: 0;
	}
	.ask {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 1.42rem;
		line-height: 1.25;
		color: var(--ink-bright);
		padding-bottom: 0.65rem;
	}
	:global(html[lang='fa']) .ask {
		font-style: normal;
		font-size: 1.25rem;
		line-height: 1.5;
	}
	.kind {
		font-size: 0.74rem;
		font-weight: 650;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--gold);
		padding-bottom: 0.2rem;
	}
	:global(html[lang='fa']) .kind {
		letter-spacing: 0;
		font-size: 0.85rem;
	}
	.says {
		font-size: 1rem;
		line-height: 1.55;
		color: var(--ink);
	}
	.where {
		padding-top: 0.45rem;
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
	.n,
	.d {
		fill: var(--ink-bright);
		font-family: KaTeX_Main, serif;
		font-size: 27px;
		text-anchor: middle;
	}
	.n.big {
		font-size: 40px;
	}
	.d {
		fill: var(--teal);
		font-size: 23px;
	}
	.patch {
		fill: color-mix(in srgb, var(--rose) 26%, transparent);
	}
	.walk {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.6;
	}
	.walk.old {
		stroke-dasharray: 5 4;
	}
	.dot {
		fill: var(--day, #a66f06) var(--night, #fff3d6);
	}
	.go {
		fill: none;
		stroke: var(--teal);
		stroke-width: 2.6;
	}
	.go.thin {
		stroke-width: 1.5;
	}
	.tip {
		fill: var(--teal);
	}
	.go.gold {
		stroke: var(--gold-bright);
	}
	.tip.gold {
		fill: var(--gold-bright);
	}
	.side {
		fill: none;
		stroke: var(--blue);
		stroke-width: 3.2;
	}
	.tipblue {
		fill: var(--blue);
	}
	.s {
		font-family: KaTeX_Main, serif;
		font-size: 26px;
		text-anchor: middle;
	}
	.plus {
		fill: var(--gold-bright);
	}
	.minus {
		fill: var(--rose);
	}
	.slabs {
		display: flex;
		justify-content: center;
		align-items: flex-end;
		gap: 3%;
		height: 100%;
	}
	.slab {
		display: grid;
		place-items: center;
		width: 31%;
		aspect-ratio: 0.72;
		padding-top: 8%;
		border-radius: 50% 50% 4px 4px / 34% 34% 3px 3px;
		border: 1px solid color-mix(in srgb, var(--gold) 45%, transparent);
		background: linear-gradient(165deg, var(--day, #f2eee6) var(--night, #26303d), var(--day, #dcd7cd) var(--night, #121924));
		font-size: clamp(0.5rem, 1.55cqi, 0.82rem);
		color: var(--ink-bright);
		opacity: 0.5;
	}
	.slab.on {
		opacity: 1;
		border-color: var(--gold-bright);
	}
	.proofs {
		display: grid;
		grid-template-columns: 1fr 0.62fr 1.5fr;
		align-items: center;
		justify-items: center;
		gap: 5%;
		height: 100%;
	}
	.proofs img {
		max-width: 100%;
		max-height: 88%;
		margin: 0;
		border-radius: 0;
	}
	/* on the phone the sky is the free corner above the stairs, and the text stands below them */
	.narrow .sky {
		top: 0.5rem;
		inset-inline-end: 0.7rem;
		width: 42%;
	}
	.narrow .text {
		position: relative;
		inset: auto;
		width: auto;
		margin: 0.5rem 1.1rem 0.4rem;
		min-height: 15.5rem;
	}
</style>
