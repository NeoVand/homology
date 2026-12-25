<script lang="ts">
	// Figure: the discrete Stokes theorem. Tap triangles to build a region. Each
	// chosen triangle adds the numbers round its own rim; a side shared by two of
	// them is walked once each way and cancels, so the sum of all the curls inside
	// is the sum of the numbers along the region's outer edge.
	import { num, t as say } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import OGraphView from './OGraphView.svelte';
	import { curl, findEdge, gradient, pathSum, regionEdge, signed, type Pt } from './graph';
	import { patch as K } from './presets';

	const tris = K.tris!;
	let kind = $state<'any' | 'closed'>('any');
	let picked = $state<boolean[]>(tris.map((_, i) => [4, 8, 9].includes(i)));

	const psi = $derived(kind === 'any' ? K.any : gradient(K, K.heights));
	const curls = $derived(tris.map((x) => curl(K, psi, x)));
	const region = $derived(tris.flatMap((x, i) => (picked[i] ? [x] : [])));
	const walks = $derived(regionEdge(region));
	// +1 or −1 for an edge on the rim of the region, by the direction it is walked in
	const rim = $derived.by(() => {
		const m = new Map<number, number>();
		for (const w of walks)
			for (let i = 0; i + 1 < w.length; i++) {
				const hit = findEdge(K, w[i], w[i + 1])!;
				m.set(hit.e, hit.s);
			}
		return m;
	});
	const inner = $derived(
		new Set(K.edges.flatMap(([a, b], e) => (!rim.has(e) && region.filter((x) => x.includes(a) && x.includes(b)).length === 2 ? [e] : [])))
	);
	const shown = $derived(K.edges.map(([a, b], e): [number, number] => (rim.get(e) === -1 ? [b, a] : [a, b])));
	const value = (e: number) => psi[e] * (rim.get(e) ?? 1);

	const sum = (xs: number[]) =>
		xs.length ? xs.map((x, i) => (i === 0 ? signed(x, false) : x < 0 ? `− ${-x}` : `+ ${x}`)).join(' ') + ' = ' : '';
	const inside = $derived(curls.filter((_, i) => picked[i]));
	const around = $derived(walks.flatMap((w) => w.slice(1).map((v, i) => pathSum(K, psi, [w[i], v]))));
	const total = (xs: number[]) => signed(xs.reduce((a, b) => a + b, 0), false);

	// the little loop inside a chosen triangle
	const SHRINK = 0.6;
	function swirl(t: [number, number, number]) {
		const c: Pt = [0, 1].map((k) => t.reduce((s, v) => s + K.pos[v][k], 0) / 3) as Pt;
		const P = t.map((v): Pt => [c[0] + (K.pos[v][0] - c[0]) * SHRINK, c[1] + (K.pos[v][1] - c[1]) * SHRINK]);
		const heads = P.map((p, i) => {
			const q = P[(i + 1) % 3];
			const m: Pt = [p[0] * 0.42 + q[0] * 0.58, p[1] * 0.42 + q[1] * 0.58];
			return `translate(${m}) rotate(${(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI})`;
		});
		return { c, line: P.join(' '), heads };
	}
	const swirls = tris.map(swirl);
	const setAll = (on: boolean) => (picked = tris.map(() => on));
</script>

<Controls>
	<Segmented
		bind:value={kind}
		options={[
			{ value: 'any', label: say('Any numbers', 'عددهای دلخواه') },
			{ value: 'closed', label: say('All local tests pass', 'همهٔ آزمون‌های موضعی قبول') }
		]}
		label={say('Which numbers on the edges', 'روی یال‌ها چه عددهایی باشد')}
	/>
</Controls>
<div class="patch">
	<Svg
		viewBox="6 -26 428 268"
		maxHeight={380}
		label={say('Ten triangles with numbers on their edges; tap triangles to add up the numbers round a region', 'ده مثلث با عددهایی روی یال‌ها؛ روی مثلث‌ها بزنید تا عددهای دورِ یک ناحیه با هم جمع شوند')}
	>
		<OGraphView
			pos={K.pos}
			edges={shown}
			{tris}
			vertexRadius={7}
			triFill={(i) => (picked[i] ? 'rgba(164, 147, 255, 0.2)' : 'rgba(116, 169, 255, 0.05)')}
			edgeColor={(e) => (rim.has(e) ? 'var(--teal)' : inner.has(e) ? 'rgba(164,147,255,0.35)' : 'rgba(206,198,176,0.4)')}
			edgeWidth={(e) => (rim.has(e) ? 4 : 2)}
			edgeDash={(e) => (inner.has(e) ? '2 6' : null)}
			edgeLabel={(e) => signed(value(e))}
			edgeLabelColor={(e) => (rim.has(e) ? 'var(--teal)' : inner.has(e) ? 'rgba(164,147,255,0.55)' : 'rgba(206,198,176,0.6)')}
			edgeLabelOffset={() => 0}
			arrowAt={() => 0.77}
			vertexFill={() => 'rgb(150, 146, 134)'}
			clickTri
			ontri={(i) => (picked[i] = !picked[i])}
		/>
		{#each swirls as s, i (i)}
			{@const ok = curls[i] === 0}
			<g class="swirl" class:on={picked[i]} class:ok>
				<polygon points={s.line} />
				{#each s.heads as h, k (k)}
					<path d="M -4.5 -4 L 2.5 0 L -4.5 4" transform={h} />
				{/each}
				<text x={s.c[0]} y={s.c[1] + 1}>{signed(curls[i], false)}</text>
			</g>
		{/each}
	</Svg>
</div>
<Controls>
	<div class="row sums ui" aria-live="polite">
		{#if inside.length}
			<span class="line"><span class="dim">{say('Triangle sums inside:', 'جمعِ مثلث‌های داخل:')}</span> <span dir="ltr" class="in">{sum(inside)}<b>{total(inside)}</b></span></span>
			<span class="line"><span class="dim">{say('Once around the teal edge:', 'یک دور روی لبهٔ فیروزه‌ای:')}</span> <span dir="ltr" class="out">{sum(around)}<b>{total(around)}</b></span></span>
		{:else}
			<span class="dim">{say('Tap a triangle to start a region.', 'روی یک مثلث بزنید تا ناحیه شروع شود.')}</span>
		{/if}
	</div>
	<div class="row">
		<Button onclick={() => setAll(true)}>{say(`All ${tris.length} triangles`, `هر ${num(tris.length)} مثلث`)}</Button>
		<Button variant="subtle" onclick={() => setAll(false)}>{say('Clear', 'پاک کردن')}</Button>
	</div>
</Controls>

<style>
	.patch {
		padding: 0.4rem 0.6rem 0.2rem;
	}
	.swirl {
		pointer-events: none;
	}
	.swirl polygon,
	.swirl path {
		fill: none;
		stroke: var(--violet);
		stroke-width: 1.4;
		stroke-linejoin: round;
		stroke-linecap: round;
		opacity: 0;
		transition: opacity 0.35s var(--ease);
	}
	.swirl polygon {
		stroke-dasharray: none;
	}
	.swirl.on polygon {
		opacity: 0.5;
	}
	.swirl.on path {
		opacity: 1;
	}
	.swirl text {
		font-family: var(--font-ui);
		font-size: 17px !important;
		font-weight: 700;
		text-anchor: middle;
		dominant-baseline: middle;
		fill: var(--ink-dim) !important;
		opacity: 0.75;
		transition: fill 0.3s var(--ease);
	}
	.swirl.on text {
		fill: #cabfff !important;
		opacity: 1;
	}
	.swirl.on.ok text {
		fill: var(--green) !important;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
		width: 100%;
	}
	.sums {
		flex-direction: column;
		align-items: flex-start;
		gap: 0.3rem;
		min-height: 3.4rem;
		font-size: 0.86rem;
		line-height: 1.55;
	}
	.dim {
		color: var(--ink-dim);
	}
	.in {
		color: #cabfff;
		unicode-bidi: isolate;
	}
	.out {
		color: var(--teal);
		unicode-bidi: isolate;
	}
	b {
		font-weight: 750;
		font-size: 1.12em;
	}
</style>
