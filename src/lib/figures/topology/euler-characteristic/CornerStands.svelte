<script lang="ts">
	// Why a corner stands up (from the fourth film). Four squares lie flat round a point; without the fourth, the edges of
	// the gap can only meet if the other three stand up, and there is the corner of a cube. Then five equal triangles with
	// as much missing between them as the reader likes: laid flat on the left, closed on the right.
	import type { Object3D } from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Board } from '$lib/three/board';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree, palette } from '$lib/three/materials';
	import { Follow, TAU, clamp, lerp, seg } from '$lib/three/motion';
	import { Panels, Wedge, facing, stand } from '$lib/three/panels';
	import { Tag } from '$lib/three/tags';
	import { change, frame, turnable } from '$lib/three/touch';
	import { Wire, chain } from '$lib/three/wire';
	import { t } from '$lib/i18n';

	type View = 'fold' | 'sharp';
	let view = $state<View>('fold');
	let W = $state(800);
	const narrow = $derived(W < 560);
	/** the first picture, from four squares lying flat to the corner of a cube */
	let way = $state(0);
	/** the second one: how many degrees are missing */
	let gone = $state(90);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void way;
		void gone;
		api?.wake();
	});
	function look(v: View) {
		view = v;
		api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, reducedMotion, onFrame, invalidate } = ctx;
		type P3 = ReturnType<typeof V>;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			dispose(): void;
		}
		const turn = turnable(ctx, { low: -0.35, high: 0.6, reach: 1.1 });
		turn.cursor();
		const deg = (x: number) => (x * 180) / Math.PI;
		/** an angle that lies in a side */
		const sector = (g: Object3D, r: number, c: 'gold' | 'rose', order = 4) => {
			const w = new Wedge(r, c, order, 40);
			const G = new THREE.Group();
			G.add(w);
			g.add(G);
			return { w, G };
		};

		function fold(): Picture {
			const root = new THREE.Group();
			scene.add(root);
			const a = 1.86;
			const c = Math.SQRT1_2;
			const y0 = -1.05;
			const B = new Board(ctx, narrow ? { X: [-3, 3], Y: [-3, 3], u: 0.9, size: 0, stones: false } : { X: [-5, 5], Y: [-3, 3], u: 0.86, size: 0, stones: false });
			B.g.position.y = y0 - 0.03;
			root.add(B.g);
			const G = new THREE.Group();
			root.add(G);
			const three = new Panels([[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]], { opacity: 0.94, write: true });
			const fourth = new Panels([[0, 1, 2, 3]], { opacity: 0.94, tint: 'rose', mix: 0, order: 2.1, write: true });
			const g4 = new THREE.Group();
			g4.add(fourth);
			G.add(three, g4);
			// one net of lines for the three squares; the two sides of the gap are its first two lines
			const P = Array.from({ length: 8 }, () => V());
			const blue = 'blue' as const;
			const net = new Wire(P, [[0, 1], [0, 4], [0, 2], [0, 3], [1, 5], [5, 2], [2, 6], [6, 3], [3, 7], [7, 4]], { width: 2, halo: 13, tone: ['rose', 'rose', blue, blue, blue, blue, blue, blue, blue, blue], lift: 0.02, order: 4.2 });
			const Q4 = [V(), V(a * c, 0, a * c), V(0, 0, 2 * a * c), V(-a * c, 0, a * c)];
			const net4 = chain(Q4, true, { width: 1.8, halo: 12, tone: 'rose', lift: 0.02, order: 4.2 });
			g4.add(net4.mesh);
			fourth.put(Q4);
			const A = [0, 1, 2].map(() => sector(G, 0.52, 'gold'));
			const [A4, gap] = [sector(g4, 0.52, 'gold'), sector(G, 0.52, 'rose')];
			for (const x of [A4, gap]) stand(x.G, V(), Q4[1], Q4[3], V(0, 1));
			const O = new Spark('gold', 0.085, 9);
			// the rest of the cube, once its corner is there
			const C = [0, 1, 2, 3, 4, 5, 6].map(() => V());
			const rest = new Wire(C, [[0, 6], [1, 6], [2, 6]], { width: 2, halo: 13, tone: blue, lift: 0.02, order: 4.2 });
			const back = new Panels([[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]], { opacity: 0.94, order: 1.5, write: true });
			G.add(net.mesh, rest.mesh, back, O);
			const names = [0, 1, 2].map(() => new Tag(ctx, '90^\\circ', { size: narrow ? 0.95 : 1.1, plate: true }));
			const [n4, nGap] = [new Tag(ctx, '90^\\circ', { size: narrow ? 0.95 : 1.1, plate: true }), new Tag(ctx, '90^\\circ', { size: narrow ? 1 : 1.2, color: 'var(--rose)', plate: true })];
			const e = [V(), V(), V(), V()];
			const R = new THREE.Matrix4();
			const x = new Follow(way, 14);
			const [warm, cool] = [new THREE.Color(palette.rose), new THREE.Color(palette.blue)];
			let tone = -1;
			return {
				step: (dt) => x.step(way, dt, reducedMotion),
				pose() {
					// first the fourth square slides out of the corner, away from the others, and only then lifts
					const go = seg(x.x, 0.02, 0.34);
					const k = seg(x.x, 0.42, 0.88);
					const whole = seg(x.x, 0.89, 1);
					const o4 = 1 - seg(x.x, 0.1, 0.3);
					frame(ctx, { ...(narrow ? { w: 6.9, h: 6.4 } : { w: 9.6, h: 6.2 }), y: lerp(narrow ? -1 : -1.35, -0.15, k), up: clamp(lerp(38, 24, k) + deg(turn.up), 4, 75), side: -7 });
					root.rotation.y = turn.side;
					B.place();
					const T = (k * Math.PI) / 2;
					const psi = -Math.atan(Math.tan(T / 2) / c);
					G.position.y = y0 + 2 * a * c * Math.abs(Math.sin(psi)) + 0.58 * a * whole;
					G.rotation.y = 0.55 * seg(x.x, 0.6, 1);
					const [ct, st] = [Math.cos(T), Math.sin(T)];
					e[1].set(c, 0, -c);
					e[2].set(-c, 0, -c);
					e[0].set(c * ct, -st, c * ct);
					e[3].set(-c * ct, -st, c * ct);
					R.makeRotationX(psi);
					e.forEach((q) => q.applyMatrix4(R).multiplyScalar(a));
					P[0].set(0, 0, 0);
					e.forEach((q, i) => P[i + 1].copy(q));
					for (let i = 0; i < 3; i++) P[5 + i].copy(e[i]).add(e[i + 1]);
					three.put([0, 1, 2].flatMap((i) => [P[0], P[1 + i], P[5 + i], P[2 + i]]));
					// the sides of the gap are rose for as long as there is one
					const cut = seg(x.x, 0.01, 0.05) * (1 - whole);
					if (cut !== tone) {
						tone = cut;
						const c = cool.clone().lerp(warm, cut).getHex();
						net.paint(0, c).paint(1, c);
						for (let i = 0; i < 4; i++) net4.paint(i, c);
					}
					// (closed, the two sides of the gap are one line)
					net.to[1] = k > 0.9995 ? 0 : 1;
					net.set(P).fade(1.05);
					C[0].copy(P[5]);
					C[1].copy(P[6]);
					C[2].copy(P[7]);
					C[6].copy(e[0]).add(e[1]).add(e[2]);
					rest.set(C).fade(1.05 * whole);
					back.put([P[1], P[5], C[6], P[7], P[2], P[6], C[6], P[5], P[3], P[7], C[6], P[6]]).fade(whole);
					A.forEach(({ w, G: g }, i) => {
						const n = V().copy(e[i]).cross(e[i + 1]);
						if (n.y < 0) n.negate();
						stand(g, P[0], e[i], e[i + 1], n);
						w.set(0, TAU / 4, facing(camera, g));
						names[i].pin(V().copy(e[i]).add(e[i + 1]).multiplyScalar(0.5), G);
						names[i].show(1 - seg(k, 0.02, 0.2));
					});
					O.fade(1);
					g4.position.set(0, 0.5 * go ** 3, 1.8 * go);
					g4.rotation.x = 0.35 * go ** 3;
					fourth.material.uniforms.uTintMix.value = 0.35 * seg(x.x, 0, 0.05);
					fourth.fade(o4);
					net4.fade(1.05 * o4);
					A4.w.set(0, TAU / 4, o4);
					const open = seg(x.x, 0.14, 0.36);
					gap.w.set(0, (TAU / 4) * open, open > 0 ? 1 - seg(k, 0, 0.12) : 0);
					n4.pin(V(0, 0, a * c * 1.02), g4);
					n4.show(1 - seg(x.x, 0.08, 0.18));
					nGap.pin(V(0, 0, a * c * 1.02), G);
					nGap.show(seg(x.x, 0.3, 0.38) * (1 - seg(k, 0.02, 0.14)));
				},
				dispose() {
					for (const n of [...names, n4, nGap]) n.h.remove();
					B.dispose();
					disposeTree(root);
					scene.remove(root);
				}
			};
		}

		function sharp(): Picture {
			const root = new THREE.Group();
			scene.add(root);
			const [m, L, y0] = [5, 1.95, -1.1];
			const at = narrow ? [V(0, y0, 1.9), V(0, y0, -2.5)] : [V(-2.6, y0, 0), V(2.6, y0, 0)];
			const B = new Board(ctx, narrow ? { X: [-3, 3], Y: [-5, 5], u: 0.86, size: 0, stones: false } : { X: [-5, 5], Y: [-3, 3], u: 0.86, size: 0, stones: false });
			B.g.position.y = y0 - 0.03;
			root.add(B.g);
			const F = Array.from({ length: m }, (_, i) => [3 * i, 3 * i + 1, 3 * i + 2]);
			const [flat, closed] = at.map((p, j) => {
				const g = new THREE.Group();
				g.position.copy(p);
				root.add(g);
				const N = new Panels(F, { opacity: 0.94, edge: 0.07, write: true });
				const P = Array.from({ length: m + 2 }, () => V());
				// (the middle has at most four lines in one net, so the spokes are shared between two)
				const spokes = Array.from({ length: j ? m : m + 1 }, (_, i): [number, number] => [0, i + 1]);
				const rim = Array.from({ length: m }, (_, i): [number, number] => [i + 1, j ? ((i + 1) % m) + 1 : i + 2]);
				const o = { width: 2, halo: 13, tone: 'blue' as const, lift: 0.02, order: 4.2 };
				const lines = [new Wire(P, [...spokes.slice(0, 3), ...rim], o), new Wire(P, spokes.slice(3), o)];
				const tip = new Spark('gold', 0.085, 9);
				g.add(N, ...lines.map((l) => l.mesh), tip);
				return { g, N, P, lines, tip };
			});
			const gap = sector(flat.g, 1.3, 'rose');
			const name = new Tag(ctx, '', { size: narrow ? 1.05 : 1.25, color: 'var(--rose)', plate: true });
			const x = new Follow(gone, 9);
			let time = 0;
			return {
				step(dt) {
					if (!reducedMotion) time += dt;
					return x.step(gone, dt, reducedMotion);
				},
				pose() {
					frame(ctx, { ...(narrow ? { w: 6.6, h: 7.9 } : { w: 11, h: 5 }), y: narrow ? -0.75 : -0.62, up: clamp((narrow ? 38 : 31) + deg(turn.up), 6, 75), side: -4 });
					root.rotation.y = narrow ? 0.6 * turn.side : turn.side;
					B.place();
					const d = (x.x * TAU) / 360;
					const one = (TAU - d) / m;
					const out = (q: number, o: P3) => o.set(L * Math.sin(q), 0, L * Math.cos(q));
					for (let i = 0; i <= m; i++) out(d / 2 + i * one, flat.P[i + 1]);
					const ro = (L * Math.sin(one / 2)) / Math.sin(Math.PI / m);
					closed.P[0].set(0, Math.sqrt(Math.max(0, L * L - ro * ro)), 0);
					for (let i = 0; i < m; i++) {
						const q = TAU * (i / m) + Math.PI / m;
						closed.P[i + 1].set(ro * Math.sin(q), 0, ro * Math.cos(q));
					}
					flat.N.put(F.flatMap((_, i) => [flat.P[0], flat.P[i + 1], flat.P[i + 2]]));
					closed.N.put(F.flatMap((_, i) => [closed.P[0], closed.P[i + 1], closed.P[((i + 1) % m) + 1]]));
					for (const s of [flat, closed]) {
						s.lines.forEach((l) => l.set(s.P).fade(1.05));
						s.tip.position.copy(s.P[0]);
						s.tip.fade(1);
					}
					closed.g.rotation.y = 0.22 * time;
					stand(gap.G, V(), out(-d / 2, V()), out(-d / 2 + 0.3, V()), V(0, 1), 0.004);
					gap.w.set(0, d, seg(x.x, 0, 3));
					// a narrow gap has no room for its number: there it stands before the gap
					name.write(`${Math.round(x.x)}^\\circ`);
					name.pin(V(0, 0, L * lerp(1.08, 0.4, seg(x.x, 36, 62))), flat.g);
					name.show(1, 0, lerp(16, 0, seg(x.x, 36, 62)));
				},
				dispose() {
					name.h.remove();
					B.dispose();
					disposeTree(root);
					scene.remove(root);
				}
			};
		}

		const make = { fold, sharp };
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
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const eq = $derived.by(() => {
		if (view === 'sharp') return `\\(360^\\circ - \\hole{${gone}^\\circ} = ${360 - gone}^\\circ\\)`;
		return way < 0.06 ? '\\(4\\cdot 90^\\circ = 360^\\circ\\)' : '\\(360^\\circ - \\hole{90^\\circ} = 270^\\circ\\)';
	});
	const sub = $derived.by(() => {
		if (view === 'sharp')
			return gone === 0
				? t('Nothing is missing: this is flat.', 'هیچ چیز کم نیست: صاف است.')
				: gone < 45
					? t('A little is missing, and the corner is almost flat.', 'کمی کم است و گوشه تقریباً صاف است.')
					: gone < 180
						? t('The more is missing, the sharper the corner.', 'هر چه بیشتر کم باشد، گوشه تیزتر است.')
						: t('A lot is missing, and the corner is sharp.', 'خیلی کم است و گوشه تیز است.');
		if (way < 0.06) return t('Four right angles make a full turn, so the squares lie flat.', 'چهار زاویهٔ قائمه یک دورِ کامل می‌سازند، برای همین مربع‌ها صاف می‌خوابند.');
		if (way < 0.5) return t('Take one away, and ninety degrees are missing.', 'یکی را برداریم، نود درجه کم می‌آید.');
		if (way < 0.9) return t('Close the gap, and the other three have to stand up.', 'شکاف را ببندیم، سه تای دیگر ناچارند بلند شوند.');
		return t('And there is the corner of a cube.', 'و این هم گوشهٔ یک مکعب.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? (view === 'fold' ? 360 : 470) : 390}
			camera={{ position: [0, 6, 12], fov: 24 }}
			controls={false}
			label={view === 'fold' ? t('Squares round a point on a sheet with a grid; one of them is taken away and the others stand up', 'چند مربع دورِ یک نقطه روی صفحه‌ای شطرنجی؛ یکی برداشته می‌شود و بقیه بلند می‌شوند') : t('Five triangles round a point, laid flat with a gap, and the same five closed to a pyramid', 'پنج مثلث دورِ یک نقطه، پهن با یک شکاف، و همان پنج تا که بسته شده‌اند و هرم ساخته‌اند')}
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
			{ value: 'fold', label: t('Take one away', 'یکی را بردارید') },
			{ value: 'sharp', label: t('A little or a lot', 'کم یا زیاد') }
		]}
	/>
	{#if view === 'fold'}
		<Timeline bind:value={way} duration={7} from={t('flat', 'صاف')} to={t('a corner', 'گوشه')} label={t('Take a square away and close the gap', 'یک مربع را بردارید و شکاف را ببندید')} />
	{:else}
		<Slider bind:value={gone} min={0} max={300} step={1} label={t('Missing', 'کسری')} format={(v) => `${v}°`} />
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
