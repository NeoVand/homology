<script lang="ts">
	// How often have you been round? (from the fifth film) The walk round the circle, pulled apart in time, is a spiral. From the front it is
	// still a circle, from the side it is the wave of the sine, from above that of the cosine. And one can count the turns.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { show } from '$lib/figures/prelude/toolkit/toolkit';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, TAU, clamp, lerp } from '$lib/three/motion';
	import { Panels } from '$lib/three/panels';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { fit, turnable } from '$lib/three/touch';

	type View = 'space' | 'front' | 'side' | 'above';
	let view = $state<View>('space');
	/** the clock, from 0 to 1 */
	let clock = $state(1);
	/** how often round while it runs */
	let turns = $state(2);
	let W = $state(800);
	const narrow = $derived(W < 560);

	let api = $state.raw<{ wake(): void } | null>(null);
	$effect(() => {
		void [view, clock, turns];
		api?.wake();
	});

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, invalidate, onFrame, reducedMotion } = ctx;
		const G = new THREE.Group();
		scene.add(G);
		// Time goes to the right (x). Seen from its end, the cosine is to the right and the sine is up; seen from above, the cosine is up.
		const L = narrow ? 2.3 : 3;
		const [FLOOR, WALL] = [-1.75, -1.75];
		const n = new Follow(turns, 5);
		const k = new Follow(clock, 14);
		const at = (s: number, out = V()) => out.set(L * (2 * s - 1), Math.sin(TAU * n.x * s), -Math.cos(TAU * n.x * s));
		const line = (points: number, o: ConstructorParameters<typeof Thread>[1]) => {
			const T = new Thread(points, o);
			G.add(T.mesh);
			return T;
		};
		const spiral = line(700, { width: 2.7, halo: 15, tone: 'violet', order: 5 });
		const circle = line(200, { width: 1.8, halo: 11, tone: 'violet', order: 4 });
		const axis = line(60, { width: 1.1, halo: 7, tone: 'blue', order: 3 });
		const [sine, cosine] = [line(500, { width: 2.4, halo: 13, tone: 'teal', order: 2.5 }), line(500, { width: 2.4, halo: 13, tone: 'gold', order: 2.5 })];
		const sheets = new Panels(
			[
				[0, 1, 2, 3],
				[4, 5, 6, 7]
			],
			{ tint: 'blue', opacity: 0.42, edge: 0.4, order: 1 }
		);
		const [X, Y] = [L + 0.35, 1.35];
		sheets.put([V(-X, -Y, WALL), V(X, -Y, WALL), V(X, Y, WALL), V(-X, Y, WALL), V(-X, FLOOR, -Y), V(X, FLOOR, -Y), V(X, FLOOR, Y), V(-X, FLOOR, Y)]);
		G.add(sheets);
		const [here, onWall, onFloor] = [new Spark('violet', 0.1, 7), new Spark('teal', 0.07, 6), new Spark('gold', 0.07, 6)];
		G.add(here, onWall, onFloor);
		const size = narrow ? 1.15 : 1.4;
		const [nSin, nCos, nT] = [new Tag(ctx, '\\sin', { size, color: 'var(--teal)' }), new Tag(ctx, '\\cos', { size, color: 'var(--gold-bright)' }), new Tag(ctx, 't', { size })];
		const turn = turnable(ctx, { low: -0.25, high: 0.6, reach: 0.7, on: () => view === 'space' });
		turn.cursor();
		// the place of the camera: how far to the side, how high, and how long the lens is (a very long one shows true shapes)
		const places: Record<View, [number, number, number]> = { space: [38, 24, 0], front: [90, 0, 1], side: [0, 0, 1], above: [0, 90, 1] };
		const cam = places[view].map((v) => new Follow(v, 3.4));
		const p = V();
		const deg = (a: number) => (a * 180) / Math.PI;
		function pose() {
			const [side, up, lens] = cam.map((c) => c.x);
			camera.fov = lerp(26, 1.2, clamp(lens) ** 0.35);
			// what has to be in the picture: from the front only the circle, else all of it
			const f = clamp((side - 60) / 30);
			const x = lerp(X, 0.2, f);
			const [low, back] = [lerp(FLOOR, -1.25, Math.max(f, clamp(lens))), lerp(WALL, -1.25, Math.max(f, clamp(lens)))];
			fit(
				ctx,
				[-x, x].flatMap((a) => [V(a, low, 1.25), V(a, 1.25, back), V(a, low, back), V(a, 1.25, 1.25)]),
				{
					side: side + (view === 'space' ? deg(turn.side) : 0),
					up: clamp(up + (view === 'space' ? deg(turn.up) : 0), 0, 89.9),
					left: narrow ? 30 : 40,
					right: narrow ? 44 : 62,
					top: narrow ? 32 : 40,
					bottom: 24
				}
			);
			const c = Math.max(k.x, 1e-3);
			spiral.lay((s, o) => at(s * c, o)).at(1, k.x > 2e-3 ? 1.1 : 0);
			circle.lay((s, o) => o.set(-L, Math.sin(TAU * s), -Math.cos(TAU * s))).at(1, 0.8 * (1 - 0.75 * clamp(lens) * (1 - f)));
			// the two shadows, on the wall and on the floor; seen from there they are what one sees anyway
			const room = 1 - clamp(1.6 * lens);
			// (inside the room the axis reaches out past the wall, so that its name stands clear of the waves)
			const end = L + 0.55 + 0.85 * room;
			axis.lay(straight(V(-L - 0.35), V(end))).at(1, 0.6 * (1 - f));
			sine.lay((s, o) => at(s * c, o).setZ(WALL + 0.01)).at(1, k.x > 2e-3 ? 0.95 * room : 0);
			cosine.lay((s, o) => at(s * c, o).setY(FLOOR + 0.01)).at(1, k.x > 2e-3 ? 0.95 * room : 0);
			sheets.fade(0.8 * room);
			sheets.visible = room > 0.003;
			at(k.x, p);
			here.position.copy(p);
			onWall.position.set(p.x, p.y, WALL + 0.02);
			onFloor.position.set(p.x, FLOOR + 0.02, p.z);
			onWall.fade(room);
			onFloor.fade(room);
			onWall.visible = onFloor.visible = room > 0.003;
			// the names of the waves: on the wall and the floor, or at the left when one looks from there
			const aside = clamp(3 * lens - 2) * (1 - f);
			const high = clamp(up / 90);
			nSin.pin(aside ? V(-L - 0.2, 1.05, 0) : V(-X + 0.35, Y - 0.05, WALL)).show(Math.max(room, aside * (1 - high)), aside ? -14 : 0, aside ? 0 : narrow ? -16 : -20);
			nCos.pin(aside ? V(-L - 0.2, 0, -1.05) : V(X - 0.45, FLOOR, Y)).show(Math.max(room, aside * high), aside ? -14 : 0, aside ? 0 : narrow ? 16 : 22);
			nT.pin(V(end)).show(1 - f, narrow ? 10 : 15, 0);
		}
		pose();
		onFrame((_, dt) => {
			const d = Math.min(dt, 0.05);
			const moving = [...cam.map((c, i) => c.step(places[view][i], d, reducedMotion)), n.step(turns, d, reducedMotion), k.step(clock, d, reducedMotion)].some(Boolean);
			pose();
			return moving || turn.held ? true : reducedMotion ? false : undefined;
		});
		api = { wake: invalidate };
		return {
			dispose() {
				api = null;
				for (const q of [nSin, nCos, nT]) q.h.remove();
				disposeTree(G);
				scene.remove(G);
			}
		};
	}

	const eq = $derived.by(() => {
		const a = turns ? `${2 * turns}\\pi t` : '0';
		return `\\((\\cyc{\\cos}(${a}),\\ \\bdy{\\sin}(${a}))\\)`;
	});
	const round = $derived(clock * turns);
	const sub = $derived.by(() => {
		if (view === 'front')
			return t('From the front it is a circle. However often you go round it, you see no difference.', 'از روبه‌رو دایره است. هر چند بار هم که دورش بگردید، فرقی نمی‌بینید.');
		if (view === 'side') return t('From the side you see only how high you are: the sine.', 'از پهلو فقط می‌بینید چقدر بالایید: سینوس.');
		if (view === 'above') return t('From above you see only how far to the right you are: the cosine.', 'از بالا فقط می‌بینید چقدر سمتِ راستید: کسینوس.');
		if (clock < 1) return t(`The clock says ${clock.toFixed(2)}. So far: ${show(round)} times round.`, `ساعت ${num(clock.toFixed(2))} را نشان می‌دهد. تا اینجا ${num(show(round))} دور.`);
		if (turns === 0) return t('Never round: you have only been waiting.', 'هیچ دوری نزدید: فقط منتظر ماندید.');
		const n = Math.abs(turns);
		return turns > 0
			? t(`Back at the start, and ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`} round.`, `برگشتید سرِ جای اول، بعد از ${num(n)} دور.`)
			: t(`Back at the start, ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`} round the other way.`, `برگشتید سرِ جای اول، بعد از ${num(n)} دور در جهتِ برعکس.`);
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 300 : 390}
			camera={{ position: [4, 3, 7], fov: 26 }}
			controls={false}
			label={t(
				'A walk round a circle, pulled apart in time into a spiral, with its shadow on a wall and on the floor',
				'راهی دورِ دایره که در زمان باز شده و مارپیچ شده است، با سایه‌اش روی دیوار و روی کف'
			)}
		/>
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={view}
		label={t('Look from', 'از کجا نگاه کنیم')}
		options={[
			{ value: 'space', label: t('the room', 'داخلِ اتاق') },
			{ value: 'front', label: t('the front', 'روبه‌رو') },
			{ value: 'side', label: t('the side', 'پهلو') },
			{ value: 'above', label: t('above', 'بالا') }
		]}
	/>
	<Slider bind:value={turns} min={-3} max={3} step={1} label={t('Times round', 'چند دور')} format={(v) => num(show(v))} />
	<Timeline bind:value={clock} duration={5} even label={t('Let the clock run', 'ساعت را راه بیندازید')} />
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 1.5em;
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.3em;
		}
	}
</style>
