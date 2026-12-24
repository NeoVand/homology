<script lang="ts">
	// Figure: the boundary matrix ∂ and the coboundary matrix δ = ∂ᵀ side by side,
	// linked to a picture of the complex. A column of ∂ (the faces of a simplex)
	// is a row of δ (what the coboundary looks at). Tap a simplex to put a 1 on it
	// and see its coboundary: ±1 on the simplices it is a face of.
	import Svg from '$lib/components/svg/Svg.svelte';
	import OGraphView from '$lib/figures/cohomology/cochains/OGraphView.svelte';
	import MatrixView from '$lib/components/prose/MatrixView.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { SimplicialComplex } from '$lib/math/complex';
	import { transpose } from '$lib/math/linalg';
	import { t } from '$lib/i18n';

	const K = new SimplicialComplex([
		[0, 1, 2],
		[1, 2, 3]
	]);
	const pos: [number, number][] = [
		[64, 158],
		[200, 58],
		[200, 258],
		[336, 158]
	];
	const edges = K.simplices[1] as [number, number][];
	const tris = K.simplices[2] as [number, number, number][];
	const name = (s: number[]) => s.join('');

	let k = $state(0);
	// hovered cell: a k-simplex (face) and a (k+1)-simplex (coface)
	let face = $state<number | null>(null);
	let coface = $state<number | null>(null);
	// the k-simplex carrying the unit cochain
	let unit = $state<number | null>(2);

	const D = $derived(K.boundaryMatrix(k + 1)); // rows: k-simplices, cols: (k+1)-simplices
	const Dt = $derived(transpose(D)); // δ_k
	const rowsK = $derived(K.simplices[k].map((s) => `[${s.join(',')}]`));
	const rowsK1 = $derived(K.simplices[k + 1].map((s) => `[${s.join(',')}]`));
	const cob = $derived(unit === null ? null : K.coboundary(k, K.simplices[k].map((_, i) => (i === unit ? 1 : 0))));

	$effect(() => {
		void k;
		unit = 2;
		face = null;
		coface = null;
	});

	// gold: the simplex carrying the 1, or the face under the pointer; teal: its cofaces
	const paint = (dim: number, i: number) => {
		if (dim === k && (i === unit || i === face)) return 'var(--gold-bright)';
		if (dim === k + 1 && (i === coface || cob?.[i])) return 'var(--teal)';
		return null;
	};
	const pm = (x: number) => (x > 0 ? '+1' : '−1');
	const unitName = $derived(unit === null ? '' : name(K.simplices[k][unit]));
	const formula = $derived(
		k === 0
			? `(\\delta f)([a,b]) = f(\\partial[a,b]) = f(b) - f(a)`
			: `(\\delta \\psi)([a,b,c]) = \\psi([b,c]) - \\psi([a,c]) + \\psi([a,b])`
	);
	const unitTeX = $derived(
		unit === null || !cob
			? ''
			: `\\delta\\big(\\mathbf 1_{${unitName}}\\big) = ` +
					(cob
						.map((x, j) => (x ? `${x < 0 ? '-' : '+'}\\,\\mathbf 1_{${name(K.simplices[k + 1][j])}}` : ''))
						.filter(Boolean)
						.join(' ')
						.replace(/^\+\\,/, '') || '0')
	);
</script>

<Controls>
	<Segmented
		bind:value={k}
		options={[
			{ value: 0, label: t('Degree 0: vertices → edges', 'درجهٔ ۰: از رأس‌ها به یال‌ها') },
			{ value: 1, label: t('Degree 1: edges → triangles', 'درجهٔ ۱: از یال‌ها به مثلث‌ها') }
		]}
		label={t('Which degree', 'کدام درجه')}
	/>
</Controls>
<div class="md">
	<div class="pic">
		<Svg viewBox="30 14 340 280" maxHeight={300} label={t('Two triangles sharing an edge', 'دو مثلث با یک یال مشترک')}>
			<OGraphView
				{pos}
				{edges}
				{tris}
				autoPlace
				vertexRadius={13}
				vertexTextSize={13}
				vertexText={(v) => String(v)}
				vertexNumber={(v) => v}
				vertexFill={(v) => paint(0, v) ?? '#a59f8f'}
				vertexLabel={(v) => (k === 0 && v === unit ? '1' : null)}
				edgeColor={(e) => paint(1, e) ?? 'rgba(206,198,176,0.5)'}
				edgeWidth={(e) => (k === 0 && e === coface ? 6 : paint(1, e) ? 4 : 2.2)}
				edgeLabel={(e) => (k === 0 && cob?.[e] ? pm(cob[e]) : k === 1 && e === unit ? '1' : null)}
				edgeLabelColor={() => (k === 0 ? 'var(--teal)' : 'var(--gold-bright)')}
				triFill={(i) => (k === 1 && i === coface ? 'rgba(95, 214, 207, 0.45)' : paint(2, i) ? 'rgba(95, 214, 207, 0.2)' : null)}
				triLabel={(i) => (k === 1 && cob?.[i] ? pm(cob[i]) : null)}
				triLabelColor={() => 'var(--teal)'}
				selectedVertex={k === 0 ? unit : null}
				clickVertex={k === 0}
				clickEdge={k === 1}
				onvertex={(v) => (unit = v)}
				onedge={(e) => (unit = e)}
			/>
		</Svg>
		<p class="note ui">
			{k === 0
				? t('Tap a vertex to put a 1 on it: its coboundary is ±1 on the edges it is a face of.', 'روی یک رأس بزنید تا مقدارش ۱ شود: هم‌مرزش روی یال‌هایی که این رأس وجهشان است، ۱ یا منفیِ ۱ می‌شود.')
				: t('Tap an edge to put a 1 on it: its coboundary is ±1 on the triangles it is a face of.', 'روی یک یال بزنید تا مقدارش ۱ شود: هم‌مرزش روی مثلث‌هایی که این یال وجهشان است، ۱ یا منفیِ ۱ می‌شود.')}
		</p>
		<div class="unit"><TeX tex={unitTeX} /></div>
	</div>
	<div class="mats">
		<div class="mat">
			<div class="mtitle ui">{t('Boundary', 'مرز')} <TeX tex={`\\partial_${k + 1}`} />{t(': columns list faces', ': ستون‌ها وجه‌ها را فهرست می‌کنند')}</div>
			<MatrixView
				M={D}
				rowLabels={rowsK}
				colLabels={rowsK1}
				highlightRows={unit === null ? [] : [unit]}
				cellClass={(i, j) => (i === face && j === coface ? 'pivot' : D[i][j] && i === unit ? 'teal' : undefined)}
				onhover={(i, j) => ((face = i), (coface = j))}
			/>
		</div>
		<div class="mat">
			<div class="mtitle ui">{t('Coboundary', 'هم‌مرز')} <TeX tex={`\\delta_${k} = \\partial_${k + 1}^{\\mathsf T}`} />{t(': rows list faces', ': سطرها وجه‌ها را فهرست می‌کنند')}</div>
			<MatrixView
				M={Dt}
				rowLabels={rowsK1}
				colLabels={rowsK}
				highlightCols={unit === null ? [] : [unit]}
				cellClass={(i, j) => (i === coface && j === face ? 'pivot' : Dt[i][j] && j === unit ? 'teal' : undefined)}
				onhover={(i, j) => ((coface = i), (face = j))}
			/>
		</div>
		<div class="formula"><TeX tex={formula} /></div>
	</div>
</div>

<style>
	.md {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		gap: 0.6rem 1rem;
		padding: 0.8rem 1rem 0.9rem;
		align-items: start;
	}
	@media (max-width: 760px) {
		.md {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.note {
		font-size: 0.8rem;
		color: var(--ink-dim);
		text-align: center;
		margin: 0.3rem 0 0.2rem;
		line-height: 1.4;
	}
	.unit {
		text-align: center;
		color: var(--teal);
		font-size: 0.95rem;
		min-height: 1.6em;
	}
	.mats {
		display: grid;
		gap: 0.9rem;
	}
	.mtitle {
		font-size: 0.8rem;
		color: var(--ink-dim);
		margin-bottom: 0.3rem;
	}
	.mtitle :global(.katex) {
		color: var(--ink-bright);
		font-size: 1.1em;
	}
	.formula {
		font-size: 0.9rem;
		color: var(--ink-dim);
		overflow-x: auto;
	}
</style>
