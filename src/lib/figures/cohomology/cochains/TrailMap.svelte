<script lang="ts">
	// Figure: heights on the junctions of a trail map produce differences on the
	// trails. The map has contour lines that follow the heights; drag a junction
	// up or down and the mountain changes under it. The terrain view lifts every
	// contour to its own height. Flip a trail's arrow to see orientation at work,
	// and check that the climbs round every loop add up to 0.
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
		const from = untrack(() => view);
		if (reduced || from === target) {
			view = target;
			return;
		}
		const start = performance.now();
		let raf = 0;
		const tick = (now: number) => {
			const u = Math.min(1, Math.max(0, (now - start) / 900));
			const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
			view = from + (target - from) * e;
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
	const LIFT = 0.125; // drawing units per metre in the terrain view
	const levels = Array.from({ length: 21 }, (_, i) => base + GAP * i);
	const layers = $derived(
		levels.map((level) => ({ level, d: toPath(regionAbove(ground, sheet, level)) })).filter((x) => x.d)
	);

	// the view: y is squeezed and pushed down, then every point is lifted by its height
	const squeeze = $derived(1 - 0.38 * view);
	const place = (x: number, y: number, h: number): Pt => [x, 128 * view + squeeze * y - (h - base) * LIFT * view];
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
		if (view === 0) return null;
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

	let dragStart: number | null = null;
	function onDrag(v: number, dy: number) {
		if (dragStart === null) dragStart = heights[v];
		selected = v;
		const h = dragStart - dy / (LIFT * Math.max(view, 0.55));
		heights[v] = Math.max(lo, Math.min(hi, Math.round(h / notch) * notch));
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
	<Svg
		viewBox="-2 34 472 308"
		maxHeight={440}
		label={say(
			'A map with contour lines, seven junctions with their heights, and nine trails labelled with the climb along each',
			'نقشه‌ای با خط‌های تراز، هفت دوراهی با ارتفاعشان، و نُه مسیر که روی هر کدام نوشته‌ایم چقدر بالا می‌رود'
		)}
	>
		{#each layers as { level, d } (level)}
			{@const rise = -(level - base) * LIFT * view}
			<g transform="matrix(1 0 0 {squeeze} 0 {128 * view + rise})" class="layer">
				{#if view > 0.02 && level > base}
					<!-- the step up from the layer below, seen from the front -->
					{#each [0.8, 0.55, 0.3] as k (k)}
						<path {d} transform="translate(0 {(k * GAP * LIFT * view) / squeeze})" style="fill:{ramp(level, soil, 0.5)}" />
					{/each}
				{/if}
				<path {d} style="fill:{ramp(level + GAP / 2, soil)}" class="contour" class:index={level % 250 === 0} />
			</g>
		{/each}
		<OGraphView
			{pos}
			edges={shownEdges}
			edgeCurve={curve}
			vertexRadius={10}
			edgeColor={(e) => (loopEdges.has(e) ? 'var(--gold-bright)' : 'var(--teal)')}
			edgeWidth={(e) => (loopEdges.has(e) ? 3.6 : 2.8)}
			edgeLabel={(e) => signed(flip[e] ? -df[e] : df[e])}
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
	.layer {
		pointer-events: none;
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
