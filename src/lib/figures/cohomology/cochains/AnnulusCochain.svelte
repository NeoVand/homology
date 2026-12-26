<script lang="ts">
	// Figure: a triangulated annulus. Numbers on the edges can pass the local test
	// on every filled triangle and still fail the global test around the hole.
	// The numbers are also drawn as fences, the contour lines of the would-be
	// height: each fence is one unit up. Change an edge and a fence breaks off in
	// a triangle; raise a vertex and the fences only bend; nothing local removes
	// the fence that joins the hole to the outside.
	import { both } from '$lib/theme';
	import { num, t as say } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import OGraphView from './OGraphView.svelte';
	import { curl, pathSum, findEdge, fracText, fracTeX, clean, snap, hodge, ltr } from './graph';
	import { denominator, fencePath, fences, fenceTicks } from './fences';
	import { annulus } from './presets';

	const A = annulus();
	const names = A.names!;

	let psi = $state<number[]>([...A.psi]);
	let mode = $state<'edit' | 'bump'>('edit');
	let selE = $state(0);
	let selV = $state(1);
	let loopId = $state<'inner' | 'outer' | 'bounds'>('inner');

	const loops: Record<string, number[]> = {
		inner: [0, 1, 2, 0],
		outer: [3, 4, 5, 3],
		bounds: [0, 3, 4, 1, 0]
	};
	const near = (x: number) => Math.abs(x) < 1e-9;
	const curls = $derived(A.tris!.map((t) => clean(curl(A, psi, t))));
	const nPass = $derived(curls.filter(near).length);
	const allPass = $derived(nPass === curls.length);
	const loop = $derived(loops[loopId]);
	const loopEdges = $derived(new Set(loop.slice(1).map((v, i) => findEdge(A, loop[i], v)!.e)));
	const terms = $derived(loop.slice(1).map((v, i) => clean(pathSum(A, psi, [loop[i], v]))));
	const total = $derived(clean(terms.reduce((a, b) => a + b, 0)));
	const loopTeX = $derived(
		terms.map((x, i) => (i === 0 ? fracTeX(x) : x < 0 ? '- ' + fracTeX(-x) : '+ ' + fracTeX(x))).join(' ') + ' = ' + fracTeX(total)
	);

	// fences are whole; when the numbers are fractions, each fence is worth 1/unit
	const unit = $derived(denominator(psi));
	const drawn = $derived.by(() => {
		if (!unit || Math.max(...psi.map((x) => Math.abs(x))) * unit > 9) return null;
		return fences(
			A,
			psi.map((x) => Math.round(x * unit)),
			{ gap: unit > 1 ? 11 : 14, centre: (e) => (e < 3 ? 0.52 : e < 6 ? 0.58 : e < 9 ? 0.52 : 0.37) }
		);
	});

	function change(d: number) {
		if (mode === 'edit') psi[selE] = clean(psi[selE] + d);
		else psi = psi.map((x, e) => clean(x + d * ((A.edges[e][1] === selV ? 1 : 0) - (A.edges[e][0] === selV ? 1 : 0))));
	}
	function smooth() {
		const H = hodge(A, psi);
		// remove the gradient part: what is left has the same triangle tests and loop sums,
		// spread out as evenly as possible (for a cocycle: the harmonic representative)
		psi = H.harmonic.map((h, e) => snap(h + H.curl[e]));
	}
	const whole = $derived(psi.every((x) => Number.isInteger(clean(x))));

	function edgeColor(e: number) {
		if (loopEdges.has(e)) return near(total) ? 'var(--green)' : 'var(--rose)';
		if (selE === e && mode === 'edit') return 'var(--gold-bright)';
		return near(psi[e]) ? both('rgba(206,198,176,0.42)') : both('rgba(242,208,143,0.8)');
	}
	const edgeName = (e: number) => `${names[A.edges[e][0]]} → ${names[A.edges[e][1]]}`;
</script>

<Controls>
	<div class="row">
		<Segmented
			bind:value={mode}
			options={[
				{ value: 'edit', label: say('Change an edge', 'تغییرِ یک یال') },
				{ value: 'bump', label: say('Raise a vertex', 'بالا بردنِ یک رأس') }
			]}
			label={say('What a tap chooses', 'وقتی می‌زنید چه چیزی انتخاب شود')}
		/>
		<Segmented
			bind:value={loopId}
			options={[
				{ value: 'inner', label: say('Inner loop', 'حلقهٔ داخلی') },
				{ value: 'outer', label: say('Outer loop', 'حلقهٔ بیرونی') },
				{ value: 'bounds', label: say('A loop that bounds', 'حلقه‌ای که مرز است') }
			]}
			label={say('Which loop to test', 'کدام حلقه را امتحان کنیم')}
		/>
	</div>
</Controls>
<div class="ann">
	<Svg
		viewBox="40 6 400 344"
		maxHeight={450}
		label={say(
			'A triangulated annulus with numbers on its edges and fences crossing them; the triangle tests pass but the loop around the hole sums to 1',
			'تاج دایره‌ای که به مثلث‌ها تقسیم شده، با عددهایی روی یال‌ها و پرچین‌هایی که از رویشان رد می‌شوند؛ همهٔ مثلث‌ها در آزمونشان قبول‌اند ولی مجموع دورِ حفره ۱ است'
		)}
	>
		<defs>
			<radialGradient id="ann-hole" cx="50%" cy="50%" r="55%">
				<stop offset="0" stop-color="#f28db6" stop-opacity="0.26" />
				<stop offset="1" stop-color="#f28db6" stop-opacity="0" />
			</radialGradient>
		</defs>
		<polygon points={[0, 1, 2].map((v) => A.pos[v].join(',')).join(' ')} fill="url(#ann-hole)" />
		{#each A.tris! as t, i (i)}
			<polygon points={t.map((v) => A.pos[v].join(',')).join(' ')} class="tri" class:bad={!near(curls[i])} />
		{/each}
		{#if drawn}
			<g class="fences" class:thin={(unit ?? 1) > 1}>
				{#each drawn as f, i (i)}
					<path d={fencePath(f)} class="fence" />
					<path d={fenceTicks(f)} class="tick" />
					{#if f.loose}<circle cx={f.to[0]} cy={f.to[1]} r="4" class="end" />{/if}
				{/each}
			</g>
		{/if}
		<text x="240" y="230" class="hole-lbl">{say('hole', 'حفره')}</text>
		<OGraphView
			pos={A.pos}
			edges={A.edges}
			vertexRadius={12}
			{edgeColor}
			edgeWidth={(e) => (loopEdges.has(e) ? 3.6 : 2.2)}
			edgeLabel={(e) => (whole ? (near(psi[e]) ? '0' : fracText(psi[e])) : null)}
			edgeLabelTeX={(e) => (whole ? null : fracTeX(psi[e]))}
			edgeLabelColor={(e) => (loopEdges.has(e) ? (near(total) ? 'var(--green)' : 'var(--rose)') : near(psi[e]) ? 'var(--ink-faint)' : 'var(--gold-bright)')}
			edgeLabelOffset={() => 0}
			edgeLabelAt={(e) => (e < 3 ? 0.27 : e < 6 ? 0.37 : e < 9 ? 0.27 : 0.62)}
			arrowAt={(e) => (e < 3 ? 0.8 : e < 6 ? 0.76 : e < 9 ? 0.76 : 0.82)}
			vertexText={(v) => names[v]}
			selectedEdge={mode === 'edit' ? selE : null}
			selectedVertex={mode === 'bump' ? selV : null}
			clickEdge={mode === 'edit'}
			clickVertex={mode === 'bump'}
			onedge={(e) => (selE = e)}
			onvertex={(v) => (selV = v)}
		/>
		{#each A.tris! as t, i (i)}
			{@const x = (A.pos[t[0]][0] + A.pos[t[1]][0] + A.pos[t[2]][0]) / 3}
			{@const y = (A.pos[t[0]][1] + A.pos[t[1]][1] + A.pos[t[2]][1]) / 3}
			<text {x} y={y + 1} class="test" class:bad={!near(curls[i])}>{near(curls[i]) ? '✓' : fracText(curls[i])}</text>
		{/each}
	</Svg>
</div>
<Controls>
	<div class="row">
		<span class="ui lbl">
			{#if mode === 'edit'}
				{say('Edge', 'یالِ')} <span dir="ltr" class="nm">{edgeName(selE)}</span>
			{:else}
				{say('Vertex', 'رأسِ')} <span dir="ltr" class="nm">{names[selV]}</span>
			{/if}
		</span>
		<span dir="ltr" class="pm">
			<Button onclick={() => change(-1)}>−1</Button>
			<Button onclick={() => change(1)}>+1</Button>
		</span>
		<span class="sp"></span>
		<Button variant="gold" onclick={smooth}>{say('Smooth it out', 'پخش کردنِ یکدست')}</Button>
		<Button variant="subtle" onclick={() => (psi = [...A.psi])}>{say('Start over', 'از نو')}</Button>
	</div>
	<div class="row tests ui" aria-live="polite">
		<span class="t" class:ok={allPass} class:bad={!allPass}>
			{say(`Local tests: ${nPass} of ${curls.length} triangles pass`, `آزمون‌های موضعی: ${num(nPass)} مثلث از ${num(curls.length)} مثلث قبول`)}
			<Mark ok={allPass} />
		</span>
		<span class="t" class:ok={near(total)} class:bad={!near(total)}>
			{say('Loop', 'حلقهٔ')} <span dir="ltr" class="nm">{loop.map((v) => names[v]).join(' → ')}</span>:
			<span dir="ltr" class="nm"><TeX tex={loopTeX} /></span>
		</span>
		<span class="dim">
			{#if !drawn}
				{say('Too many fences to draw.', 'پرچین‌ها آن‌قدر زیادند که نمی‌شود کشیدشان.')}
			{:else if (unit ?? 1) > 1}
				{say(`Each thin fence is one step of 1/${unit}.`, `هر پرچینِ نازک یک پلهٔ ${ltr(`1/${unit}`)} است.`)}
			{:else}
				{say('Each fence is one step up, on the side of its ticks.', 'از هر پرچین که به طرفِ خارهایش رد شوید، یک پله بالا رفته‌اید.')}
			{/if}
		</span>
	</div>
</Controls>

<style>
	.ann {
		padding: 0.4rem 0.6rem 0.2rem;
	}
	.tri {
		fill: rgba(132, 217, 162, 0.07);
		transition: fill 0.35s var(--ease);
	}
	.tri.bad {
		fill: rgba(242, 141, 182, 0.18);
	}
	.fences {
		pointer-events: none;
	}
	.fence {
		fill: none;
		stroke: #e6b45c;
		stroke-width: 2.4;
		stroke-linecap: round;
	}
	.tick {
		fill: none;
		stroke: #e6b45c;
		stroke-width: 1.5;
		stroke-linecap: round;
		opacity: 0.8;
	}
	.thin .fence {
		stroke-width: 1.3;
	}
	.thin .tick {
		stroke-width: 1;
		opacity: 0.6;
	}
	.end {
		fill: var(--rose);
		stroke: rgba(7, 11, 22, 0.9);
		stroke-width: 1.4;
	}
	.test {
		font-family: var(--font-ui);
		font-size: 16px !important;
		font-weight: 750;
		text-anchor: middle;
		dominant-baseline: middle;
		fill: var(--green) !important;
		stroke: rgba(9, 14, 27, 0.92);
		stroke-width: 5px;
		stroke-linejoin: round;
		paint-order: stroke;
		pointer-events: none;
	}
	.test.bad {
		fill: var(--rose) !important;
	}
	.hole-lbl {
		font-family: var(--font-ui);
		font-size: 12px !important;
		letter-spacing: 0.08em;
		fill: rgba(242, 141, 182, 0.85) !important;
		text-anchor: middle;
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
		min-width: 6.6rem;
	}
	.nm {
		display: inline-block;
		white-space: nowrap;
	}
	.lbl .nm {
		color: var(--gold-bright);
		font-weight: 600;
	}
	.pm {
		display: inline-flex;
		gap: 0.4rem;
	}
	.sp {
		flex: 1;
	}
	.tests {
		border-top: 1px solid var(--line-faint);
		padding-top: 0.6rem;
		font-size: 0.82rem;
		gap: 0.4rem 1.4rem;
	}
	.t.ok {
		color: var(--green);
	}
	.t.bad {
		color: var(--rose);
	}
	.dim {
		color: var(--ink-faint);
	}
	.t :global(.katex) {
		font-size: 1.02em;
	}
</style>
