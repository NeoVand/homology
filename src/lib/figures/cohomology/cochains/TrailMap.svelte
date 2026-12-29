<script lang="ts">
	// Figure: heights on the junctions of a trail map produce differences on the
	// trails. The map has contour lines that follow the heights; drag a junction
	// up or down and the mountain changes under it. In the terrain view the map
	// rises into a landscape of glass. Flip a trail's arrow to see orientation at
	// work, and check that the climbs round every loop add up to 0.
	import { both } from '$lib/theme';
	import { onMount, untrack } from 'svelte';
	import { t as say } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import OGraphView from './OGraphView.svelte';
	import { gradient, pathSum, signed, type Pt } from './graph';
	import { trailMap, trailLoops } from './presets';
	import LandGlass, { type Eye } from './LandGlass.svelte';
	import { regionAbove, springSheet, toPath, weigh, type Sheet } from './terrain';
	import { ArrowRightIcon } from '$lib/icons';

	const L = trailMap;
	const lo = 1100;
	const hi = 2000;
	const notch = 10;
	const nudgeBy = 50; // one press of the stepper

	let heights = $state<number[]>([...L.heights]);
	let flip = $state<boolean[]>(L.edges.map(() => false));
	let selected = $state(3);
	let loopIx = $state(0);
	let terrain = $state(false);
	let view = $state(0); // 0 = map, 1 = terrain (tweened)
	let opened = $state(false); // the landscape is built when it is first asked for
	let H = $state(300);
	let W = $state(800);
	/** too small for all the numbers in the landscape: there only the gold loop keeps its climbs */
	const small = $derived(W < 520);
	/** where the landscape shows a point of the map */
	let eye = $state.raw<Eye | null>(null);
	const turn = $state({ side: -16, up: 36 });

	const names = $derived([
		say('Trailhead', 'آغاز راه'),
		say('Meadow', 'چمنزار'),
		say('Spring', 'چشمه'),
		say('Lake', 'دریاچه'),
		say('Ridge', 'گردنه'),
		say('Hut', 'جان‌پناه'),
		say('Summit', 'قله')
	]);

	let reduced = false;
	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	$effect(() => {
		const target = terrain ? 1 : 0;
		if (terrain) opened = true;
		const from = untrack(() => view);
		if (reduced || from === target) {
			view = target;
			return;
		}
		const start = performance.now();
		let raf = 0;
		const tick = (now: number) => {
			const u = Math.min(1, Math.max(0, (now - start) / (target ? 2600 : 1500)));
			view = from + (target - from) * u;
			if (u < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});

	// ── the ground: a springy sheet through the junctions, sampled on a grid ──
	const sheet: Sheet = { x0: 4, y0: 44, dx: 7, dy: 7.3, nx: 66, ny: 41 };
	// a few fixed points round the edge keep the rest of the landscape in place
	const rim: [number, number, number][] = [
		[4, 44, 1310],
		[4, 180, 1240],
		[4, 336, 1090],
		[130, 336, 1180],
		[300, 336, 1330],
		[459, 336, 1290],
		[459, 180, 1560],
		[459, 44, 1640],
		[310, 44, 1760],
		[130, 44, 1530]
	];
	const spline = springSheet([...L.pos, ...rim.map(([x, y]) => [x, y] as Pt)]);
	const nodes = spline.over(sheet);
	const all = $derived([...heights, ...rim.map((r) => r[2])]);
	const base = 1000;
	const ground = $derived(nodes.map((w) => Math.max(base, Math.min(2050, weigh(w, all)))));

	const GAP = 50; // metres between contour lines
	const levels = Array.from({ length: 21 }, (_, i) => base + GAP * i);
	const contours = $derived(levels.map((level) => ({ level, loops: regionAbove(ground, sheet, level) })).filter((x) => x.loops.length));
	const layers = $derived(contours.map(({ level, loops }) => ({ level, d: toPath(loops) })));

	// the view: on the map a point is where it is, in the landscape where the camera sees it
	const box: [number, number, number, number] = [234, 188, 472, 308];
	const summit = L.pos[6];
	const far = Math.hypot(summit[0] - 4, summit[1] - 336);
	const flat = $derived(view === 0 || !eye);
	const place = (x: number, y: number, h: number): Pt => (flat ? [x, y] : eye!(x, y, h));
	const pos = $derived(L.pos.map(([x, y], v) => place(x, y, heights[v])));

	// trails run over the ground: straight on the map, up and down in the terrain view
	const STEPS = 14;
	const along = L.edges.map(([a, b]) =>
		Array.from({ length: STEPS + 1 }, (_, k): { p: Pt; w: number[] } => {
			const u = k / STEPS;
			const p: Pt = [L.pos[a][0] * (1 - u) + L.pos[b][0] * u, L.pos[a][1] * (1 - u) + L.pos[b][1] * u];
			return { p, w: spline.at(p) };
		})
	);
	const curve = (e: number): Pt[] | null => {
		if (flat) return null;
		const pts = along[e].map(({ p, w }) => place(p[0], p[1], weigh(w, all)));
		return flip[e] ? pts.reverse() : pts;
	};

	const df = $derived(gradient(L, heights));
	const shownEdges = $derived(L.edges.map(([a, b], e): [number, number] => (flip[e] ? [b, a] : [a, b])));

	// colours: junctions run from teal over violet to gold, the ground is a dark wash of the same
	const stops = [
		[63, 167, 196],
		[164, 147, 255],
		[244, 215, 156]
	];
	const soil = [
		[13, 34, 52],
		[43, 43, 88],
		[116, 92, 62]
	];
	const stopsByDay = [
		[14, 118, 146],
		[104, 80, 216],
		[186, 128, 20]
	];
	const soilByDay = [
		[214, 233, 238],
		[224, 219, 243],
		[246, 226, 184]
	];
	function ramp(h: number, S: number[][], dim = 1) {
		const u = Math.max(0, Math.min(1, (h - lo) / (hi - lo)));
		const s = u < 0.5 ? 0 : 1;
		const k = u < 0.5 ? u * 2 : (u - 0.5) * 2;
		const at = (S: number[][], dim: number) => `rgb(${S[s].map((a, i) => Math.round((a + (S[s + 1][i] - a) * k) * dim)).join(',')})`;
		return both(at(S, dim), at(S === soil ? soilByDay : stopsByDay, 0.6 + 0.4 * dim));
	}

	let dragStart: { h: number; lift: number } | null = null;
	function onDrag(v: number, dy: number) {
		if (!dragStart) {
			// how far on the drawing a metre is, so that the junction stays under the finger
			const [x, y] = L.pos[v];
			const lift = flat ? 0.07 : (place(x, y, heights[v])[1] - place(x, y, heights[v] + 100)[1]) / 100;
			dragStart = { h: heights[v], lift: Math.max(0.05, lift) };
		}
		selected = v;
		const h = dragStart.h - dy / dragStart.lift;
		heights[v] = Math.max(lo, Math.min(hi, Math.round(h / notch) * notch));
	}
	// drag the land itself to turn it
	let hold: [number, number] | null = null;
	function grab(e: PointerEvent) {
		hold = [e.clientX, e.clientY];
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
	}
	function pull(e: PointerEvent) {
		if (!hold) return;
		const clip = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
		turn.side = clip(turn.side - 0.3 * (e.clientX - hold[0]), -26, 4);
		turn.up = clip(turn.up + 0.25 * (e.clientY - hold[1]), 28, 58);
		hold = [e.clientX, e.clientY];
	}
	// the stepper offers h ± 1; each press moves the junction a whole notch
	function nudge(v: number) {
		const h = heights[selected];
		heights[selected] = Math.max(lo, Math.min(hi, h + Math.sign(v - h) * nudgeBy));
	}

	const loop = $derived(trailLoops[loopIx]);
	const loopEdges = $derived(
		new Set(L.edges.flatMap(([a, b], e) => (loop.some((v, i) => i > 0 && ((v === a && loop[i - 1] === b) || (v === b && loop[i - 1] === a))) ? [e] : [])))
	);
	const terms = $derived(loop.slice(1).map((v, i) => pathSum(L, df, [loop[i], v])));
	const loopTeX = $derived(
		terms.map((x, i) => (i === 0 ? String(x) : x < 0 ? `- ${-x}` : `+ ${x}`)).join(' ') + ` = ${terms.reduce((a, b) => a + b, 0)}`
	);
</script>

<div class="painter">
	<div class="stage" bind:clientHeight={H} bind:clientWidth={W}>
		{#if opened}
			<div class="land" style="opacity:{Math.min(1, view / 0.1)}" aria-hidden="true">
				<LandGlass {sheet} weights={spline.at} heights={all} {contours} {base} top={summit} {far} {view} {turn} {box} height={H} label="" onlook={(e) => (eye = e)} />
			</div>
		{/if}
		<Svg
			viewBox="-2 34 472 308"
			maxHeight={440}
			label={say(
				'A map with contour lines, seven junctions with their heights, and nine trails labelled with the climb along each',
				'نقشه‌ای با خط‌های تراز، هفت دوراهی با ارتفاعشان، و نُه مسیر که روی هر کدام نوشته‌ایم چقدر بالا می‌رود'
			)}
		>
			<g class="layer" style="opacity:{eye ? 1 - Math.min(1, view / 0.1) : 1}">
				{#each layers as { level, d } (level)}
					<path {d} style="fill:{ramp(level + GAP / 2, soil)}" class="contour" class:index={level % 250 === 0} />
				{/each}
			</g>
			{#if view === 1}
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<rect x={box[0] - 700} y={34} width={1400} height={308} class="turn" onpointerdown={grab} onpointermove={pull} onpointerup={() => (hold = null)} onpointercancel={() => (hold = null)} />
			{/if}
			<OGraphView
				{pos}
				edges={shownEdges}
				edgeCurve={curve}
				vertexRadius={10}
				edgeColor={(e) => (loopEdges.has(e) ? 'var(--gold-bright)' : 'var(--teal)')}
				edgeWidth={(e) => (loopEdges.has(e) ? 3.6 : 2.8)}
				edgeLabel={(e) => (small && terrain && !loopEdges.has(e) ? null : signed(flip[e] ? -df[e] : df[e]))}
				edgeLabelColor={(e) => (loopEdges.has(e) ? 'var(--gold-bright)' : 'var(--teal)')}
				vertexFill={(v) => ramp(heights[v], stops)}
				vertexLabel={(v) => `${heights[v]} m`}
				vertexName={(v) => (view < 0.5 ? names[v] : null)}
				selectedVertex={selected}
				dragVertex
				autoPlace
				clickEdge
				onedge={(e) => (flip[e] = !flip[e])}
				onvertex={(v) => (selected = v)}
				ondrag={onDrag}
				ondragend={() => (dragStart = null)}
			/>
		</Svg>
	</div>
</div>

<Controls>
	<div class="row top">
		<Stepper label={names[selected]} value={heights[selected]} min={lo} max={hi} format={(v) => `${v} m`} onchange={nudge} />
		<Toggle bind:checked={terrain} label={say('Terrain view', 'نمای برجسته')} />
	</div>
	<div class="row readout">
		<Button icon={ArrowRightIcon} onclick={() => (loopIx = (loopIx + 1) % trailLoops.length)}>{say('Next loop', 'حلقهٔ بعدی')}</Button>
		<span class="loop ui">
			{say('Climbs around the', 'صعودها دورِ')} <span class="gold">{say('gold loop', 'حلقهٔ طلایی')}</span>:
			<span class="sum" dir="ltr"><TeX tex={loopTeX} /></span>
		</span>
	</div>
</Controls>

<style>
	.painter {
		padding: 0.6rem 0.6rem 0.2rem;
	}
	@media (max-width: 560px) {
		.painter {
			padding-top: 1.1rem; /* the highest label hangs over the edge of the map */
		}
	}
	.stage {
		position: relative;
	}
	.stage > :global(svg) {
		position: relative;
	}
	.land {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.land :global(.scene3d) {
		max-height: none;
	}
	.layer {
		pointer-events: none;
	}
	.turn {
		fill: transparent;
		cursor: grab;
		touch-action: pan-y;
	}
	.contour {
		stroke: rgba(214, 205, 180, 0.26);
		stroke-width: 0.9;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}
	.contour.index {
		stroke: rgba(228, 214, 180, 0.55);
		stroke-width: 1.3;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 0.9rem;
		width: 100%;
	}
	.top {
		justify-content: space-between;
	}
	.readout {
		border-top: 1px solid var(--line-faint);
		padding-top: 0.7rem;
	}
	.loop {
		font-size: 0.84rem;
		color: var(--ink-dim);
		line-height: 1.5;
	}
	.loop :global(.katex) {
		font-size: 1.02em;
		color: var(--ink-bright);
	}
	.gold {
		color: var(--gold-bright);
	}
	.sum {
		display: inline-block;
		white-space: nowrap;
	}
</style>
