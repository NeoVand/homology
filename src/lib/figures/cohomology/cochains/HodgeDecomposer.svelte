<script lang="ts">
	// Figure: every edge flow splits, uniquely and at right angles, into a
	// gradient (comes from heights), a curl (swirls around filled triangles) and a
	// harmonic part (circulates around the hole), the part no local test can see.
	// Beads run along the edges: with the arrow for a positive number, against it
	// for a negative one, faster for a larger one.
	import { t as say } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import OGraphView from './OGraphView.svelte';
	import { hodge, norm2, fracText, pathSum, curl as circulation, clean, ltr } from './graph';
	import { hodgeGraph as Hg } from './presets';

	const presets: Record<string, number[]> = {
		example: [3, 3, 3, 2, -2],
		heights: [2, 1, 3, -2, 1],
		swirl: [1, 1, -1, 0, 0],
		hole: [1, 1, 2, 3, -3]
	};
	const labels = $derived<Record<string, string>>({
		example: say('Example', 'مثال'),
		heights: say('Pure heights', 'فقط ارتفاع'),
		swirl: say('Pure swirl', 'فقط چرخش'),
		hole: say('Around the hole', 'دورِ حفره')
	});
	let pid = $state('example');
	let flow = $state<number[]>([...presets.example]);
	let sel = $state<number | null>(3);

	function choose(id: string) {
		pid = id;
		flow = [...presets[id]];
	}
	function nudge(d: number) {
		if (sel === null) return;
		flow[sel] += d;
		pid = '';
	}

	const H = $derived(hodge(Hg, flow));
	const tri = Hg.tris![0];
	// circulation of the curl part around the filled triangle, per edge (it is 3φ in total)
	const swirl = $derived(clean(circulation(Hg, H.curl, tri) / 3));
	// loop sum of the harmonic part around the hole 1 → 3 → 4 → 1
	const holeSum = $derived(clean(pathSum(Hg, H.harmonic, [0, 2, 3, 0])));
	const e = $derived({ x: norm2(flow), g: norm2(H.gradient), c: norm2(H.curl), h: norm2(H.harmonic) });

	type Panel = { key: string; title: string; sign: string; color: string; values: number[] };
	const panels = $derived<Panel[]>([
		{ key: 'x', title: say('Your flow', 'جریانِ شما'), sign: '', color: 'var(--gold-bright)', values: flow },
		{ key: 'g', title: say('Gradient', 'گرادیان'), sign: '=', color: 'var(--teal)', values: H.gradient },
		{ key: 'c', title: say('Curl', 'کرل'), sign: '+', color: 'var(--violet)', values: H.curl },
		{ key: 'h', title: say('Harmonic', 'همساز'), sign: '+', color: 'var(--rose)', values: H.harmonic }
	]);
	const isZero = (x: number) => Math.abs(x) < 1e-9;
	// ranking read off from the potential (the gradient part)
	const ranking = $derived.by(() => {
		const order = [0, 1, 2, 3].sort((a, b) => H.potential[b] - H.potential[a]);
		let s = '';
		order.forEach((v, i) => {
			if (i > 0) s += Math.abs(H.potential[order[i - 1]] - H.potential[v]) < 1e-9 ? ' = ' : ' > ';
			s += String(v + 1);
		});
		return s;
	});
	const bar = (x: number) => (e.x > 0 ? (100 * x) / e.x : 0);
</script>

<Controls>
	<Segmented bind:value={pid} options={Object.keys(presets).map((value) => ({ value, label: labels[value] }))} label={say('Choose a flow', 'یک جریان انتخاب کنید')} onchange={choose} />
</Controls>
<div class="panels">
	{#each panels as P (P.key)}
		<div class="panel">
			<div class="ptitle ui" style="--c:{P.color}">
				{#if P.sign}<span class="sign">{P.sign}</span>{/if}
				{P.title}
			</div>
			<Svg viewBox="8 -12 284 264" maxHeight={268} label={say(`${P.title}: numbers on the edges`, `${P.title}: عددهای روی یال‌ها`)}>
				<!-- the hole -->
				<polygon points={[0, 2, 3].map((v) => Hg.pos[v].join(',')).join(' ')} class="hole" />
				<!-- in the gradient panel the height of vertex 4 sits where the label would be -->
				<text x="150" y={P.key === 'g' ? 176 : 196} class="hole-lbl">{say('hole', 'حفره')}</text>
				<OGraphView
					pos={Hg.pos}
					edges={Hg.edges}
					tris={Hg.tris}
					vertexRadius={10}
					vertexText={(v) => String(v + 1)}
					triFill={() => (P.key === 'c' && !isZero(swirl) ? 'rgba(164,147,255,0.2)' : 'rgba(116,169,255,0.1)')}
					edgeColor={(i) => (isZero(P.values[i]) ? 'rgba(206,198,176,0.25)' : P.color)}
					edgeWidth={(i) => (P.key === 'x' && sel === i ? 3.6 : 2.4)}
					edgeLabel={(i) => (isZero(P.values[i]) ? '0' : fracText(P.values[i]))}
					edgeLabelColor={(i) => (isZero(P.values[i]) ? 'var(--ink-ghost)' : P.color)}
					edgeLabelSide={(i) => (i === 2 ? -1 : 1)}
					vertexLabel={(v) => (P.key === 'g' ? fracText(H.potential[v]) : null)}
					vertexLabelColor={() => 'var(--teal)'}
					selectedEdge={P.key === 'x' ? sel : null}
					clickEdge={P.key === 'x'}
					onedge={(i) => (sel = i)}
				/>
				<!-- the beads -->
				{#each Hg.edges as [a, b], i (i)}
					{@const v = P.values[i]}
					{#if !isZero(v)}
						{@const [p, q] = [Hg.pos[a], Hg.pos[b]]}
						{@const cut = 15 / Math.hypot(q[0] - p[0], q[1] - p[1])}
						<line
							x1={p[0] + (q[0] - p[0]) * cut}
							y1={p[1] + (q[1] - p[1]) * cut}
							x2={q[0] - (q[0] - p[0]) * cut}
							y2={q[1] - (q[1] - p[1]) * cut}
							class="beads"
							class:back={v < 0}
							style="--time:{Math.max(0.25, 1.9 / Math.abs(v))}s"
						/>
					{/if}
				{/each}
			</Svg>
			<div class="pnote ui">
				{#if P.key === 'x'}
					{say('Tap an edge, then use ±1.', `روی یک یال بزنید و بعد ${ltr('±1')} را.`)}
				{:else if P.key === 'g'}
					{say('heights (a ranking):', 'ارتفاع‌ها (یک رتبه‌بندی):')} <span dir="ltr" class="nw">{ranking}</span>
				{:else if P.key === 'c'}
					{say('around the filled triangle:', 'دورِ مثلثِ توپُر:')} <span dir="ltr" class="nw">{fracText(Math.abs(swirl))}</span> {say('on each edge', 'روی هر یال')}
				{:else}
					{say('loop sum around the hole:', 'مجموع دورِ حفره:')} <span dir="ltr" class="nw">{fracText(holeSum)}</span>
				{/if}
			</div>
		</div>
	{/each}
</div>
<Controls>
	<div class="row">
		<span class="ui lbl">
			{say('Selected edge:', 'یالِ انتخاب‌شده:')}
			{#if sel !== null}<span dir="ltr" class="nw pick">{Hg.edges[sel][0] + 1} → {Hg.edges[sel][1] + 1}</span>{/if}
		</span>
		<span class="pm" dir="ltr">
			<Button onclick={() => nudge(-1)} disabled={sel === null}>−1</Button>
			<Button onclick={() => nudge(1)} disabled={sel === null}>+1</Button>
		</span>
		<span class="ui energy-lbl">
			{say('Energy (sum of squares):', 'انرژی (جمعِ مربع‌ها):')}
			<span dir="ltr" class="nw"
				><b class="gold">{fracText(e.x)}</b> = <b class="teal">{fracText(e.g)}</b> + <b class="violet">{fracText(e.c)}</b> +
				<b class="rose">{fracText(e.h)}</b></span
			>
		</span>
	</div>
	<div class="bar" aria-hidden="true">
		<span class="seg teal" style="width:{bar(e.g)}%"></span>
		<span class="seg violet" style="width:{bar(e.c)}%"></span>
		<span class="seg rose" style="width:{bar(e.h)}%"></span>
	</div>
</Controls>

<style>
	.panels {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.2rem;
		padding: 0.7rem 0.6rem 0.4rem;
	}
	/* container queries: with the sidebar open the plate is narrower than the window */
	@container figure (max-width: 56rem) {
		.panels {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: 0.8rem;
		}
	}
	/* a phone: one panel per row, so that the edge numbers stay readable */
	@container figure (max-width: 30rem) {
		.panels {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 0.6rem;
			padding: 0.6rem 1rem 0.4rem;
		}
	}
	.panel {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		min-width: 0;
	}
	.ptitle {
		font-size: 0.7rem;
		font-weight: 650;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--c);
		text-align: center;
	}
	.sign {
		font-size: 1rem;
		margin-inline-end: 0.35rem;
		color: var(--ink-dim);
	}
	.pnote {
		text-align: center;
		font-size: 0.72rem;
		color: var(--ink-dim);
		line-height: 1.35;
		min-height: 2.7em;
		padding: 0 0.3rem;
	}
	.hole {
		fill: rgba(242, 141, 182, 0.05);
		stroke: none;
	}
	.hole-lbl {
		font-family: var(--font-ui);
		font-size: 10px !important;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		fill: var(--day, rgba(196, 45, 115, 0.85)) var(--night, rgba(242, 141, 182, 0.55)) !important;
		text-anchor: middle;
	}
	.beads {
		stroke: #fffaf0;
		stroke-width: 5;
		stroke-linecap: round;
		stroke-dasharray: 0.01 18;
		opacity: 0.85;
		pointer-events: none;
		animation: run var(--time) linear infinite;
	}
	.beads.back {
		animation-direction: reverse;
	}
	@keyframes run {
		from {
			stroke-dashoffset: 18.01;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.beads {
			animation: none;
		}
	}
	.nw {
		display: inline-block;
		white-space: nowrap;
	}
	.pick {
		color: var(--gold-bright);
		font-weight: 600;
	}
	.pm {
		display: inline-flex;
		gap: 0.4rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.7rem;
		width: 100%;
	}
	.lbl {
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.energy-lbl {
		margin-inline-start: auto;
		font-size: 0.82rem;
		color: var(--ink-dim);
	}
	.gold {
		color: var(--gold-bright);
	}
	.teal {
		color: var(--teal);
	}
	.violet {
		color: var(--violet);
	}
	.rose {
		color: var(--rose);
	}
	.bar {
		direction: ltr;
		display: flex;
		width: 100%;
		height: 8px;
		border-radius: 999px;
		overflow: hidden;
		background: rgba(255, 255, 255, 0.06);
	}
	.seg {
		height: 100%;
		transition: width 0.4s var(--ease);
	}
	.seg.teal {
		background: var(--teal);
	}
	.seg.violet {
		background: var(--violet);
	}
	.seg.rose {
		background: var(--rose);
	}
</style>
