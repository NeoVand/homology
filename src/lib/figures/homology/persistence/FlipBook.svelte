<script lang="ts">
	// Step through a Vietoris–Rips filtration one simplex at a time while the
	// barcode grows underneath.
	import CloudSvg from './CloudSvg.svelte';
	import Barcode, { type BarDatum } from './Barcode.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { isolateMath, t } from '$lib/i18n';
	import { flipbook, pentagon } from './flipbook';
	import type { Box } from './draw';

	const { simplices, reduction, stop } = flipbook(pentagon);
	const steps = $derived(flipbook(pentagon).steps);
	const box: Box = { x0: -1.75, x1: 1.85, y0: -1.55, y1: 1.45 };
	const XMAX = 1;
	const drawn = reduction.pairs.filter((p) => p.death - p.birth > 1e-12).sort((a, b) => a.dim - b.dim || b.death - a.death);

	let step = $state(0);
	const cur = $derived(steps[step]);
	// several simplices share the last radius: a bar stays alive until the very step that kills it
	const bars: BarDatum[] = $derived(
		drawn.map((p, i) => ({ id: i, dim: p.dim, birth: p.birth, death: p.deathIdx >= 0 && p.deathIdx <= cur.upto ? p.death : Infinity }))
	);
	const present = $derived(simplices.slice(0, cur.upto + 1));
	const edges = $derived(
		present.filter((s, k) => s.verts.length === 2 && k !== cur.added).map((s) => [s.verts[0], s.verts[1]] as [number, number])
	);
	const tris = $derived(present.filter((s, k) => s.verts.length === 3 && k !== cur.added).map((s) => s.verts));
	const addedS = $derived(cur.added >= 0 ? simplices[cur.added] : null);
	const hiEdges = $derived(addedS && addedS.verts.length === 2 ? [[addedS.verts[0], addedS.verts[1]] as [number, number]] : []);
	const hiTris = $derived(addedS && addedS.verts.length === 3 ? [addedS.verts] : []);
	const hiColor = $derived(cur.kind === 'merge' ? 'var(--teal)' : 'var(--gold-bright)');
	const labels = pentagon.map((_, i) => String(i));
	const kindLabel = $derived({
		start: t('birth of five pieces', 'تولد پنج تکه'),
		merge: t('an H₀ bar ends', isolateMath('پایان یک میلهٔ H₀')),
		loop: t('an H₁ bar begins', isolateMath('آغاز یک میلهٔ H₁')),
		'instant-loop': t('a loop closes…', 'طوقه‌ای بسته می‌شود…'),
		'instant-fill': t('…and is filled at once', '… و در دم پُر می‌شود'),
		fill: t('an H₁ bar ends', isolateMath('پایان یک میلهٔ H₁'))
	});
</script>

<div class="fb">
	<div class="grid">
		<div class="pic">
			<CloudSvg
				pts={pentagon}
				{box}
				r={cur.r}
				{edges}
				{tris}
				{labels}
				{hiEdges}
				hiEdgeColor={hiColor}
				{hiTris}
				ring={cur.ring !== undefined ? [cur.ring] : []}
				ringColor="var(--rose)"
				ballFill="rgba(116, 150, 255, 0.07)"
				ballEdge="rgba(170, 190, 255, 0.2)"
				maxHeight={300}
				labelSize={21}
				pointRadius={5.5}
				label={t('Five points and the Vietoris–Rips complex built so far', 'پنج نقطه و همبافت ویتوریس–ریپس، تا جایی که ساخته شده')}
			/>
		</div>
		<div class="code">
			<div class="ptitle ui">{t('The barcode so far', 'بارکد تا اینجا')}</div>
			<Barcode {bars} xmax={XMAX} now={cur.r} growing height={170} ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]} />
			<div class="kind ui k-{cur.kind}">{kindLabel[cur.kind]}</div>
		</div>
	</div>
	<p class="body">{@html renderMathInText(cur.body)}</p>
	<div class="controls ui">
		<StepControls bind:step count={steps.length} labels={steps.map((s) => s.title)} interval={2600} />
	</div>
	<span class="sr-only">{t(`The film stops at r = ${stop.toFixed(2)}.`, isolateMath(`فیلم در r = ${stop.toFixed(2)} می‌ایستد.`))}</span>
</div>

<style>
	.fb {
		container-type: inline-size;
		padding: 0.9rem 1rem 0.3rem;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
		gap: 0.8rem 1.4rem;
		align-items: center;
	}
	.pic,
	.code {
		min-width: 0;
	}
	.ptitle {
		font-size: 0.68rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--gold);
		font-weight: 600;
		margin-bottom: 0.2rem;
	}
	.kind {
		margin-top: 0.4rem;
		font-size: 0.72rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
		text-align: center;
	}
	.kind.k-merge,
	.kind.k-fill {
		color: var(--teal);
	}
	.kind.k-loop,
	.kind.k-instant-loop {
		color: var(--gold-bright);
	}
	.body {
		min-height: 5.6em;
		margin: 0.7rem 0 0.4rem;
		font-size: 0.95rem;
		line-height: 1.6;
		color: var(--ink);
	}
	.controls {
		padding: 0.6rem 0 0.7rem;
		border-top: 1px solid var(--line-faint);
	}
	@container (max-width: 560px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.body {
			min-height: 7.5em;
		}
	}
</style>
