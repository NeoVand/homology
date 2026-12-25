<script lang="ts">
	// One matrix, three number systems: row-reduce a boundary matrix over ℤ/2
	// or ℚ to find its rank, or bring it to Smith normal form over ℤ to find its
	// invariant factors. One step per pivot; the whole matrix is always in view.
	import { untrack } from 'svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import MatrixGrid from './MatrixGrid.svelte';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { isolateMath, num, t } from '$lib/i18n';
	import { rowReduceSteps, smithSteps } from './matrixSteps';
	import { hollowTetrahedron, projectivePlane, kleinGrid, torusGrid } from '../homology-groups/complexes';

	type Mode = 'Z2' | 'Q' | 'Z';
	type Source = 'sphere' | 'rp2' | 'klein' | 'torus';
	let {
		matrix = 'rp2',
		mode: mode0 = 'Z2',
		modes = ['Z2', 'Q', 'Z'],
		matrices = ['sphere', 'rp2', 'klein', 'torus']
	}: { matrix?: Source; mode?: Mode; modes?: Mode[]; matrices?: Source[] } = $props();

	const complexes = {
		sphere: hollowTetrahedron().K,
		rp2: projectivePlane().K,
		klein: kleinGrid().K,
		torus: torusGrid().K
	};
	const names = $derived<Record<Source, string>>({
		sphere: t('Sphere', 'کره'),
		rp2: t('Projective plane', 'صفحهٔ تصویری'),
		klein: t('Klein bottle', 'بطری کلاین'),
		torus: t('Torus', 'چنبره')
	});
	const modeNames = $derived<Record<Mode, string>>({
		Z2: t('over ℤ/2', isolateMath('روی ℤ/2')),
		Q: t('over ℚ', isolateMath('روی ℚ')),
		Z: t('over ℤ', isolateMath('روی ℤ'))
	});

	let which = $state(untrack(() => matrix));
	let mode = $state<Mode>(untrack(() => mode0));
	let step = $state(0);

	const K = $derived(complexes[which]);
	const M = $derived(K.boundaryMatrix(2));
	const rowNames = $derived(K.simplices[1].map((s) => s.join('')));
	const colNames = $derived(K.simplices[2].map((s) => s.join('')));
	const steps = $derived(mode === 'Z' ? smithSteps(M).steps : rowReduceSteps(M, mode));
	const at = $derived(Math.min(step, steps.length - 1));
	const S = $derived(steps[at]);
	const last = $derived(at === steps.length - 1);

	const size = (i: number, j: number) => Math.abs(S.values[i][j]);
	const pivots = $derived(new Set(S.done.map(([r, c]) => `${r},${c}`)));
	function cellClass(i: number, j: number) {
		if (!pivots.has(`${i},${j}`)) return undefined;
		if (size(i, j) > 1) return 'torsion';
		return S.pivot && S.pivot[0] === i && S.pivot[1] === j ? 'pivot' : 'done';
	}
	const freeCols = $derived.by(() => {
		if (!last) return [];
		const taken = new Set(S.done.map(([, c]) => c));
		return colNames.map((_, j) => j).filter((j) => !taken.has(j));
	});

	// what the finished matrix says about the homology
	const verdict = $derived.by(() => {
		const n1 = K.simplices[1].length;
		const n2 = K.simplices[2].length;
		const r1 = K.simplices[0].length - 1;
		const r = S.done.length;
		const F = mode === 'Z2' ? '\\Z/2' : '\\Q';
		const big = S.done.map(([i, j]) => size(i, j)).filter((d) => d > 1);
		if (mode === 'Z') {
			const free = n1 - r1 - r;
			const parts = [...(free ? [free === 1 ? '\\Z' : `\\Z^{${free}}`] : []), ...big.map((d) => `\\hole{\\Z/${d}}`)];
			return {
				lines: [
					`H_1 \\cong \\Z^{${n1}-${r1}-${r}}${big.map((d) => ` \\oplus \\hole{\\Z/${d}}`).join('')} = ${parts.join(' \\oplus ') || '0'}`,
					`H_2 \\cong \\Z^{${n2}-${r}} = ${n2 - r ? (n2 - r === 1 ? '\\Z' : `\\Z^{${n2 - r}}`) : '0'}`
				],
				say: big.length
					? t(
							`The rose \\(${big[0]}\\) is an invariant factor bigger than \\(1\\): it leaves the torsion \\(\\Z/${big[0]}\\) in \\(H_1\\).`,
							`آن \\(${big[0]}\\)ِ صورتی عاملِ ناوردایی بزرگ‌تر از \\(1\\) است، و تابِ \\(\\Z/${big[0]}\\) در \\(H_1\\) از همان می‌آید.`
						)
					: t(
							'No invariant factor exceeds \\(1\\), so \\(H_1\\) has no torsion. The golden column is zero: a 2-cycle.',
							'هیچ عاملِ ناوردایی از \\(1\\) بزرگ‌تر نیست، پس \\(H_1\\) تاب ندارد. ستونِ طلایی صفر شده است، یعنی یک ۲-دور داریم.'
						)
			};
		}
		return {
			lines: [`b_1 = ${n1} - ${r1} - ${r} = ${n1 - r1 - r}`, `b_2 = ${n2} - ${r} = ${n2 - r}`],
			say: big.length
				? t(
						`The last pivot is \\(${S.values[S.done[r - 1][0]][S.done[r - 1][1]]}\\): a good pivot over \\(\\Q\\), but over \\(\\Z/2\\) it is zero.`,
						`آخرین درایهٔ محوری \\(${S.values[S.done[r - 1][0]][S.done[r - 1][1]]}\\) است: روی \\(\\Q\\) هیچ ایرادی ندارد، ولی روی \\(\\Z/2\\) صفر است.`
					)
				: t(
						`The golden column has no pivot: the triangles have a combination without boundary, a 2-cycle over \\(${F}\\).`,
						`ستونِ طلایی درایهٔ محوری ندارد: ترکیبی از مثلث‌ها پیدا شده که مرزش صفر است، یعنی یک ۲-دور روی \\(${F}\\).`
					)
		};
	});

	const summary = $derived(
		t(
			`The boundary matrix of the ${names[which].toLowerCase()}, ${M.length} rows by ${M[0].length} columns, step ${at + 1}`,
			`ماتریس مرزیِ ${names[which]}، ${num(M.length)} سطر و ${num(M[0].length)} ستون، قدمِ ${num(at + 1)}`
		)
	);
	function pick(v: Source) {
		which = v;
		step = 0;
	}
	function setMode(v: Mode) {
		mode = v;
		step = 0;
	}
</script>

<div class="lab">
	<div class="top ui">
		{#if matrices.length > 1}
			<Segmented value={which} options={matrices.map((k) => ({ value: k, label: names[k] }))} onchange={pick} label={t('Choose a space', 'یک فضا انتخاب کنید')} />
		{/if}
		{#if modes.length > 1}
			<Segmented
				value={mode}
				options={modes.map((m) => ({ value: m, label: modeNames[m] }))}
				onchange={setMode}
				label={t('Choose the number system', 'یک دستگاه عددی انتخاب کنید')}
			/>
		{/if}
	</div>
	<div class="grid">
		<div class="mat">
			<MatrixGrid
				cells={S.cells}
				{rowNames}
				{colNames}
				rowIds={S.rowOrder}
				colIds={S.colOrder}
				{cellClass}
				hotRows={S.rows}
				hotCols={mode === 'Z' ? S.cols : []}
				{freeCols}
				stairs={last && mode !== 'Z' ? S.done : undefined}
				label={summary}
			/>
		</div>
		<div class="side">
			<div class="kicker ui">{t(`Step ${at + 1} of ${steps.length}`, `قدمِ ${num(at + 1)} از ${num(steps.length)}`)}</div>
			<p class="note">{@html renderMathInText(S.note)}</p>
			{#if S.ops.length}
				<ul class="ops" aria-label={t('operations in this step', 'عمل‌های این قدم')}>
					{#each S.ops as op, i (i)}<li>{@html tex(op)}</li>{/each}
				</ul>
			{/if}
			{#if last}
				<div class="verdict">
					{#each verdict.lines as l, i (i)}<div class="line">{@html tex(l)}</div>{/each}
					<p>{@html renderMathInText(verdict.say)}</p>
				</div>
			{:else if at === 0}
				<p class="legend">
					{t('One row for each edge, one column for each triangle; a dot is a zero.', 'هر سطر مالِ یک یال است و هر ستون مالِ یک مثلث؛ نقطه‌ها صفرند.')}
				</p>
			{/if}
		</div>
	</div>
	<div class="steps ui">
		<StepControls bind:step count={steps.length} interval={1700} />
	</div>
</div>

<style>
	.lab {
		padding: 0.8rem 1.1rem 1rem;
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		margin-bottom: 0.8rem;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
		gap: 0.8rem 1.4rem;
		align-items: center;
	}
	.side {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		min-height: 17.5rem;
		justify-content: center;
	}
	.kicker {
		font-size: 0.68rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.note,
	.legend {
		margin: 0;
		font-size: 0.98rem;
		line-height: 1.55;
	}
	.legend {
		color: var(--ink-faint);
		font-size: 0.9rem;
	}
	.side .ops {
		margin: 0;
		padding: 0.1rem 0.8rem;
		border-inline-start: 2px solid rgba(116, 169, 255, 0.5);
		list-style: none;
		font-size: 0.86rem;
		color: var(--ink-dim);
		overflow-wrap: anywhere;
	}
	.side .ops li {
		margin: 0.12rem 0;
		padding: 0;
	}
	.side .ops li::before {
		display: none;
	}
	.verdict {
		padding: 0.6rem 0.8rem;
		border-radius: 8px;
		background: rgba(216, 178, 110, 0.07);
		border: 1px solid var(--line-faint);
		font-size: 0.95rem;
		line-height: 1.5;
	}
	.verdict .line {
		direction: ltr;
		text-align: center;
		margin-bottom: 0.25rem;
		color: var(--ink-bright);
	}
	.verdict p {
		margin: 0.4rem 0 0;
	}
	.steps {
		display: flex;
		justify-content: center;
		margin-top: 0.8rem;
	}
	/* twenty steps are more dots than a phone is wide */
	.steps :global(.dots) {
		flex-wrap: wrap;
	}
	/* narrow plates: the text goes under the matrix, in a box of constant height so that nothing jumps */
	@container figure (max-width: 40rem) {
		.lab {
			padding: 0.7rem 0.6rem 0.9rem;
		}
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.side {
			min-height: 13.5rem;
			justify-content: flex-start;
		}
	}
</style>
