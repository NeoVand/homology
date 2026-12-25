<script lang="ts">
	// Figure: when is every difference 0? Three islands, each with a few trails.
	// Drag a post and its island slopes, so some trails climb (rose); drag the
	// land and the whole island rises, and no trail notices. All differences are
	// 0 exactly when every island is level, and each level island still has a
	// height of its own: three free numbers, the dimension of H⁰.
	import { both } from '$lib/theme';
	import { num, t as say } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import OGraphView from './OGraphView.svelte';
	import { components, gradient, signed, type Pt } from './graph';
	import { islands } from './presets';
	import { shore, slab } from './terrain';
	import { ShuffleIcon } from '$lib/icons';

	const L = islands;
	const lo = 0;
	const hi = 600;
	const notch = 10;
	const members = [0, 1, 2].map((c) => components(L).comp.flatMap((x, v) => (x === c ? [v] : [])));
	// drawn from back to front
	const drawing = [0, 1, 2].sort((a, b) => Math.min(...members[a].map((v) => L.pos[v][1])) - Math.min(...members[b].map((v) => L.pos[v][1])));
	const coasts = members.map((vs) =>
		shore(
			vs.map((v) => L.pos[v]),
			35
		)
	);

	let heights = $state<number[]>([...L.heights]);
	let selected = $state<number | null>(null);
	let held = $state<number | null>(null);

	const LIFT = 0.15; // drawing units per metre
	const BEACH = 60; // the lowest land still stands out of the sea
	const flat = ([x, y]: Pt): Pt => [x, 98 + 0.6 * y];
	const lift = (p: Pt, h: number): Pt => [p[0], flat(p)[1] - (Math.max(h, -BEACH / 2) + BEACH) * LIFT];
	const pos = $derived(L.pos.map((p, v) => lift(p, heights[v])));
	const df = $derived(gradient(L, heights));

	const land = $derived(
		members.map((vs, c) => {
			const h = slab(
				vs.map((v) => L.pos[v]),
				vs.map((v) => heights[v])
			);
			const top = coasts[c].map((p) => lift(p, h(p)));
			const foot = coasts[c].map(flat);
			const mean = vs.reduce((s, v) => s + heights[v], 0) / vs.length;
			// the cliffs that face us, each a little lighter the more it turns to the light on the left
			const cliffs = top.flatMap((a, i) => {
				const j = (i + 1) % top.length;
				if (foot[i][0] <= foot[j][0]) return []; // it faces away
				const lit = 0.5 + 0.5 * ((foot[i][1] - foot[j][1]) / Math.hypot(foot[j][0] - foot[i][0], foot[j][1] - foot[i][1]));
				return [{ d: `${foot[i]} ${foot[j]} ${top[j]} ${a}`, lit }];
			});
			return { top: top.join(' '), foot: foot.join(' '), cliffs, mean };
		})
	);
	const level = $derived(members.map((vs) => vs.every((v) => heights[v] === heights[vs[0]])));

	const soil = [
		[34, 48, 84],
		[70, 66, 112],
		[142, 116, 84]
	];
	const soilByDay = [
		[205, 219, 238],
		[222, 216, 240],
		[242, 218, 170]
	];
	function shade(h: number, k = 1) {
		const u = Math.max(0, Math.min(1, h / hi)) * 2;
		const s = u < 1 ? 0 : 1;
		const at = (S: number[][], k: number) => `rgb(${S[s].map((a, i) => Math.round((a + (S[s + 1][i] - a) * (u - s)) * k)).join(',')})`;
		// by day the cliffs lie in a softer shadow
		return both(at(soil, k), at(soilByDay, 0.58 + 0.42 * k));
	}

	// one post
	let start: number | null = null;
	function onDrag(v: number, dy: number) {
		if (start === null) start = heights[v];
		selected = v;
		heights[v] = clampH(Math.round((start - dy / LIFT) / notch) * notch);
	}
	const clampH = (h: number) => Math.max(lo, Math.min(hi, h));

	// a whole island: every post moves by the same amount
	function raise(c: number, from: number[], by: number) {
		const top = Math.max(...members[c].map((v) => from[v]));
		const bottom = Math.min(...members[c].map((v) => from[v]));
		const d = Math.max(lo - bottom, Math.min(hi - top, Math.round(by / notch) * notch));
		for (const v of members[c]) heights[v] = from[v] + d;
	}
	let grab: { c: number; y: number; k: number; from: number[]; id: number } | null = null;
	function down(e: PointerEvent, c: number) {
		const el = e.currentTarget as SVGGraphicsElement;
		grab = { c, y: e.clientY, k: el.ownerSVGElement?.getScreenCTM()?.d ?? 1, from: [...heights], id: e.pointerId };
		held = c;
		el.setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function move(e: PointerEvent) {
		if (grab && e.pointerId === grab.id) raise(grab.c, grab.from, (grab.y - e.clientY) / grab.k / LIFT);
	}
	function up() {
		grab = null;
		held = null;
	}
	const lowest = $derived(members.map((vs) => Math.min(...vs.map((v) => heights[v]))));
	const highest = $derived(members.map((vs) => Math.max(...vs.map((v) => heights[v]))));

	function levelAll() {
		members.forEach((vs, c) => {
			const h = Math.round(land[c].mean / notch) * notch;
			for (const v of vs) heights[v] = h;
		});
	}
	function scramble() {
		heights = heights.map((h) => clampH(h + (Math.round(Math.random() * 12) - 6) * notch * 2));
	}
	const uneven = $derived(df.filter((x) => x !== 0).length);
	const islandName = (c: number) => say(`Island ${c + 1}`, `جزیرهٔ ${num(c + 1)}`);
</script>

<div class="painter">
	<Svg
		viewBox="14 6 448 292"
		maxHeight={420}
		label={say('Three islands in the sea, with trails between posts of given heights', 'سه جزیره در دریا، با تیرک‌هایی که هر کدام ارتفاعی دارند و مسیرهایی که تیرک‌ها را به هم وصل می‌کنند')}
	>
		<defs>
			<radialGradient id="ci-sea" cx="50%" cy="58%" r="62%">
				<stop offset="0" stop-color="#143a5c" stop-opacity="0.75" />
				<stop offset="0.7" stop-color="#0d2541" stop-opacity="0.45" />
				<stop offset="1" stop-color="#0a1830" stop-opacity="0" />
			</radialGradient>
		</defs>
		<ellipse cx="240" cy="196" rx="262" ry="122" fill="url(#ci-sea)" />
		{#each drawing as c (c)}
			{@const isle = land[c]}
			<polygon points={isle.foot} class="surf wide" />
			<polygon points={isle.foot} class="surf" />
			{#each isle.cliffs as q, i (i)}
				<polygon points={q.d} style="fill:{shade(isle.mean, 0.34 + 0.34 * q.lit)}; stroke:{shade(isle.mean, 0.34 + 0.34 * q.lit)}" class="cliff" />
			{/each}
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<polygon
				points={isle.top}
				class="top"
				class:held={held === c}
				class:level={level[c]}
				style="fill:{shade(isle.mean)}"
				onpointerdown={(e) => down(e, c)}
				onpointermove={move}
				onpointerup={up}
				onpointercancel={up}
			/>
		{/each}
		<OGraphView
			{pos}
			edges={L.edges}
			vertexRadius={9}
			edgeColor={(e) => (df[e] === 0 ? 'var(--green)' : 'var(--rose)')}
			edgeWidth={() => 2.8}
			edgeLabel={(e) => signed(df[e])}
			edgeLabelColor={(e) => (df[e] === 0 ? 'var(--green)' : 'var(--rose)')}
			vertexFill={() => 'var(--gold)'}
			vertexLabel={(v) => String(heights[v])}
			selectedVertex={selected}
			dragVertex
			autoPlace
			onvertex={(v) => (selected = v)}
			ondrag={onDrag}
			ondragend={() => (start = null)}
		/>
	</Svg>
</div>

<Controls>
	<div class="row isles">
		{#each members as _, c (c)}
			<Stepper
				label={islandName(c)}
				value={lowest[c]}
				min={highest[c] >= hi ? lowest[c] : lo}
				max={highest[c] >= hi ? lowest[c] : hi}
				format={() => (level[c] ? String(lowest[c]) : `${lowest[c]}…${highest[c]}`)}
				color={level[c] ? 'var(--gold-bright)' : 'var(--rose)'}
				onchange={(v) => raise(c, [...heights], Math.sign(v - lowest[c]) * 30)}
			/>
		{/each}
	</div>
	<div class="row readout">
		<Button onclick={levelAll}>{say('Level each island', 'تراز کردنِ جزیره‌ها')}</Button>
		<Button icon={ShuffleIcon} onclick={scramble}>{say('Shake them', 'به هم ریختن')}</Button>
		<span class="says ui" aria-live="polite">
			{#if uneven === 0}
				<span class="ok">{say('δf = 0 on every edge', 'روی همهٔ یال‌ها δf = 0')}</span>{say(
					': every island is level, and each has a height of its own. Three free numbers.',
					': همهٔ جزیره‌ها ترازند و هر کدام ارتفاعِ خودش را دارد؛ سه عددِ آزاد.'
				)}
			{:else}
				<span class="bad">{say('δf ≠ 0', 'δf ≠ 0')}</span>
				{say(`on the ${uneven} rose edge${uneven === 1 ? '' : 's'}.`, `روی ${num(uneven)} یالِ صورتی.`)}
			{/if}
		</span>
	</div>
</Controls>

<style>
	.painter {
		padding: 0.6rem 0.6rem 0.2rem;
	}
	.surf {
		fill: rgba(80, 170, 220, 0.12);
		stroke: rgba(120, 200, 240, 0.16);
		stroke-width: 7;
		stroke-linejoin: round;
	}
	.surf.wide {
		fill: none;
		stroke: rgba(120, 200, 240, 0.07);
		stroke-width: 22;
	}
	.cliff {
		stroke-width: 0.6;
	}
	.top {
		stroke: rgba(240, 222, 180, 0.35);
		stroke-width: 1.2;
		stroke-linejoin: round;
		cursor: ns-resize;
		touch-action: none;
		transition: stroke 0.25s var(--ease);
	}
	.top.level {
		stroke: rgba(240, 222, 180, 0.6);
	}
	.top:hover,
	.top.held {
		stroke: var(--gold-bright);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 0.9rem;
		width: 100%;
	}
	.isles {
		gap: 0.5rem 1.4rem;
	}
	.readout {
		border-top: 1px solid var(--line-faint);
		padding-top: 0.7rem;
	}
	.says {
		font-size: 0.84rem;
		color: var(--ink-dim);
		line-height: 1.5;
	}
	.ok {
		color: var(--green);
		font-weight: 600;
	}
	.bad {
		color: var(--rose);
		font-weight: 600;
	}
</style>
