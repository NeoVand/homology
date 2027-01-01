<script lang="ts">
	// Figure 3.2.6 — boundary matrices next to the complex they describe.
	// Column j of ∂_k lists the boundary of the j-th k-simplex. Hover (or tap) a
	// cell: the column's simplex lights up in violet, its faces in teal, the row's
	// simplex in gold. The product ∂₁∂₂ is the zero matrix, and hovering one of its
	// entries shows the two terms that cancel.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import MatrixView from '$lib/components/prose/MatrixView.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import GraphCanvas from '../cycles-and-boundaries/GraphCanvas.svelte';
	import { matmul } from '$lib/math/linalg';
	import { isFa, t } from '$lib/i18n';
	import { house, chainTeX } from './chains';

	const K = house.K;
	const V = K.simplices[0].map((s) => s[0]);
	const edges = K.simplices[1] as [number, number][];
	const tris = K.simplices[2] as [number, number, number][];
	const D1 = K.boundaryMatrix(1);
	const D2 = K.boundaryMatrix(2);

	let mod2 = $state(false);
	type Hover = { m: 'd1' | 'd2' | 'p'; i: number; j: number } | null;
	let hover = $state<Hover>(null);

	// a finger that leaves the screen "leaves" the matrix too: what it chose stays until the next tap
	let touch = false;
	function watchTouch(el: HTMLElement) {
		const note = (e: PointerEvent) => (touch = e.pointerType === 'touch');
		el.addEventListener('pointerdown', note, true);
		return { destroy: () => el.removeEventListener('pointerdown', note, true) };
	}
	function point(m: 'd1' | 'd2' | 'p', i: number | null, j: number | null) {
		if (i !== null && j !== null) hover = { m, i, j };
		else if (!touch) hover = null;
	}

	const red = (M: number[][]) => (mod2 ? M.map((r) => r.map((x) => ((x % 2) + 2) % 2)) : M);
	const M1 = $derived(red(D1));
	const M2 = $derived(red(D2));
	const P = $derived(red(matmul(D1, D2)));

	const vLab = V.map((v) => String(v));
	const eLab = edges.map((e) => `[${e.join(',')}]`);
	const tLab = tris.map((x) => `[${x.join(',')}]`);

	// what to light up in the picture
	const lit = $derived.by(() => {
		const r = { tri: -1, edgeV: -1, edgeT: [] as number[], edgeG: -1, vertT: [] as number[], vertG: -1 };
		if (!hover) return r;
		const { m, i, j } = hover;
		if (m === 'd2') {
			r.tri = j;
			r.edgeT = D2.map((row, e) => (row[j] ? e : -1)).filter((e) => e >= 0);
			r.edgeG = i;
		} else if (m === 'd1') {
			r.edgeV = j;
			r.vertT = D1.map((row, v) => (row[j] ? v : -1)).filter((v) => v >= 0);
			r.vertG = i;
		} else {
			r.tri = j;
			r.vertG = i;
			r.edgeT = D2.map((row, e) => (row[j] && D1[i][e] ? e : -1)).filter((e) => e >= 0);
		}
		return r;
	});

	// the entry under the pointer, in words and as a formula
	const about = $derived.by(() => {
		if (!hover) return null;
		const { m, i, j } = hover;
		if (m !== 'p') {
			const k = m === 'd2' ? 2 : 1;
			const col = (k === 2 ? tLab : eLab)[j];
			const row = k === 2 ? eLab[i] : `[${vLab[i]}]`;
			const M = k === 2 ? M2 : M1;
			return { k, col, row, x: M[i][j], formula: String.raw`\partial${col} = ${chainTeX(K, k - 1, M.map((r) => r[j]))}` };
		}
		const terms = edges.map((_, e) => [M1[i][e], M2[e][j], e] as const).filter(([a, b]) => a && b);
		const sum = terms.map(([a, b, e]) => String.raw`\underbrace{(${a})(${b})}_{${eLab[e]}}`).join(' + ');
		const value = mod2 ? '1 + 1 = 0' : `${terms.map(([a, b]) => a * b).join(' + ').replace('+ -', '- ')} = 0`;
		return { k: 0, col: tLab[j], row: `[${vLab[i]}]`, x: 0, formula: terms.length ? `${sum} = ${value}` : '' };
	});
</script>

<div class="grid">
	<div class="pic">
		<Svg
			viewBox="70 8 260 330"
			maxHeight={330}
			label={t(
				'A complex with vertices 0 to 4: two filled triangles [0,1,2] and [1,2,3] forming a square, and an empty triangle 2-3-4 on top.',
				'همبافتی با رأس‌های ۰ تا ۴، شبیه یک خانه: دو مثلث توپُرِ ۰-۱-۲ و ۱-۲-۳ با هم یک مربع می‌سازند و مثلث خالیِ ۲-۳-۴ بالای آن است.'
			)}
		>
			<text x="200" y="118" text-anchor="middle" class="empty">{t('empty', 'خالی')}</text>
			<GraphCanvas
				pos={house.pos}
				{edges}
				{tris}
				triLook={(i) => (lit.tri === i ? { fill: 'rgba(164,147,255,0.45)', glow: true, label: tLab[i], labelColor: '#ece8ff' } : { fill: 'rgba(116,169,255,0.13)' })}
				edgeLook={(e) =>
					lit.edgeG === e
						? { color: 'var(--gold-bright)', width: 5, glow: true }
						: lit.edgeV === e
							? { color: 'var(--violet)', width: 4.6, glow: true }
							: lit.edgeT.includes(e)
								? { color: 'var(--teal)', width: 4, glow: true }
								: { color: 'rgba(206,198,176,0.45)', width: 2.2 }}
				vertexLook={(v) => ({
					label: String(v),
					labelOffset: v === 4 ? [0, -22] : [v % 2 === 0 ? -20 : 20, v < 2 ? 14 : -10],
					...(lit.vertG === v ? { ring: 'var(--gold-bright)', glow: true } : lit.vertT.includes(v) ? { ring: 'var(--teal)', glow: true } : {})
				})}
			/>
		</Svg>
	</div>
	<div class="mats" use:watchTouch>
		<MatrixView
			M={M1}
			rowLabels={vLab}
			colLabels={eLab}
			caption={String.raw`\partial_1 =`}
			highlightCols={lit.edgeV >= 0 ? [lit.edgeV] : []}
			cellClass={(i, j) => (M1[i][j] ? (D1[i][j] > 0 || mod2 ? 'gold' : 'rose') : undefined)}
			onhover={(i, j) => point('d1', i, j)}
		/>
		<div class="row2">
			<MatrixView
				M={M2}
				rowLabels={eLab}
				colLabels={tLab}
				caption={String.raw`\partial_2 =`}
				cellClass={(i, j) => (M2[i][j] ? (D2[i][j] > 0 || mod2 ? 'gold' : 'rose') : undefined)}
				onhover={(i, j) => point('d2', i, j)}
			/>
			<MatrixView
				M={P}
				rowLabels={vLab}
				colLabels={tLab}
				caption={String.raw`\partial_1\partial_2 =`}
				cellClass={() => 'teal'}
				dimZeros={false}
				onhover={(i, j) => point('p', i, j)}
			/>
		</div>
	</div>
</div>

<div class="readout ui" aria-live="polite">
	{#if !about}
		<p class="hint">
			{#if isFa()}نشانگر را روی یک درایه ببرید (یا رویش بزنید). هر ستونِ \(\partial_k\) مالِ یک \(k\)-سادک است و مرزش در آن به شکلِ فهرستی از عددها نوشته شده؛ هر
				سطر هم مالِ یکی از وجه‌هاست.
			{:else}Hover over (or tap) any entry. Each column of \(\partial_k\) belongs to one \(k\)-simplex and writes out its boundary as a list of numbers; each row
				belongs to one of the faces.{/if}
		</p>
	{:else if about.k > 0}
		<p>
			<TeX tex={about.formula} />
			<span class="say">
				{#if isFa()}این ستونِ <TeX tex={String.raw`\chn{${about.col}}`} /> در <TeX tex={`\\partial_${about.k}`} /> است؛
					<TeX tex={String.raw`\cyc{${about.row}}`} />
					{#if about.x}با ضریبِ <TeX tex={String(about.x)} /> در این مرز هست.{:else}در این مرز نیست، پس درایه <TeX tex="0" /> است.{/if}
				{:else}This is the column of <TeX tex={String.raw`\chn{${about.col}}`} /> in <TeX tex={`\\partial_${about.k}`} />;
					<TeX tex={String.raw`\cyc{${about.row}}`} />
					{#if about.x}occurs in it with coefficient <TeX tex={String(about.x)} />.{:else}is not in this boundary: the entry is <TeX tex="0" />.{/if}{/if}
			</span>
		</p>
	{:else if about.formula}
		<p>
			<TeX tex={about.formula} />
			<span class="say">
				{#if isFa()}دو ضلعِ <TeX tex={String.raw`\chn{${about.col}}`} /> در <TeX tex={String.raw`\cyc{${about.row}}`} /> به هم می‌رسند و سهم‌هایشان با هم خط می‌خورد.
				{:else}Two sides of <TeX tex={String.raw`\chn{${about.col}}`} /> meet at <TeX tex={String.raw`\cyc{${about.row}}`} />, and their contributions cancel.{/if}
			</span>
		</p>
	{:else}
		<p class="hint">
			{#if isFa()}<TeX tex={String.raw`\cyc{${about.row}}`} /> رأسِ <TeX tex={String.raw`\chn{${about.col}}`} /> نیست، پس جمله‌ای نداریم که خط بخورد.
			{:else}<TeX tex={String.raw`\cyc{${about.row}}`} /> is not a vertex of <TeX tex={String.raw`\chn{${about.col}}`} />: there are no terms to cancel.{/if}
		</p>
	{/if}
</div>

<Controls>
	<Toggle bind:checked={mod2} label={t('Reduce the entries mod 2', 'درایه‌ها به پیمانهٔ ۲')} />
	<span class="note"
		>{#if mod2}{#if isFa()}به پیمانهٔ ۲ هر \(\pm 1\) می‌شود \(1\)، و حاصل‌ضرب باز هم صفر است.{:else}Mod 2 every \(\pm 1\) becomes \(1\), and the
				product is still zero.{/if}{:else if isFa()}با عددهای صحیح: \(+1\) طلایی، \(-1\) صورتی.{:else}Over \(\Z\): \(+1\) gold, \(-1\) rose.{/if}</span
	>
</Controls>

<style>
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.9fr);
		gap: 0.5rem 1rem;
		align-items: center;
		padding: 1rem 1rem 0.2rem;
	}
	.empty {
		fill: rgba(242, 141, 182, 0.75) !important;
		font-family: var(--font-ui);
		font-size: 14px !important;
	}
	.mats {
		display: grid;
		gap: 0.9rem;
		justify-items: center;
		min-width: 0;
	}
	.row2 {
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		gap: 0.9rem 1.6rem;
		justify-content: center;
		align-items: center;
		max-width: 100%;
	}
	@media (max-width: 760px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.pic {
			max-width: 230px;
			width: 100%;
			margin: 0 auto;
		}
	}
	/* phones: ∂₁ (5 × 7) would need a sideways scroll; put each caption above its matrix and tighten the cells */
	@container figure (max-width: 30rem) {
		.grid {
			padding: 0.8rem 0.3rem 0.2rem;
		}
		.mats :global(.mv) {
			flex-direction: column;
			gap: 0.2rem;
		}
		.grid .mats :global(.mv.mv td) {
			min-width: 1.7rem;
			padding: 0.3rem 0.18rem;
		}
		.grid .mats :global(.mv.mv th) {
			padding: 0.2rem 0.12rem;
		}
	}
	.readout {
		padding: 0.5rem 1.2rem 0.6rem;
		min-height: 5.6rem;
		color: var(--ink-bright);
	}
	.readout p {
		margin: 0;
		line-height: 1.7;
	}
	.say {
		display: block;
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.readout .hint {
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.note {
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
</style>
