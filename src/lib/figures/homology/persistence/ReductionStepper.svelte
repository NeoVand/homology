<script lang="ts">
	// The standard persistence algorithm, one decision at a time, on a filtration
	// of seven simplices: vertices 0, 1, 2 at time 0; edges 01, 12, 02 at times
	// 1, 2, 3; the triangle 012 at time 4.
	import MatrixView from '$lib/components/prose/MatrixView.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Barcode, { type BarDatum } from './Barcode.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { reduce, reductionTrace, boundaryColumns, type FSimplex } from './ph';

	const simplices: FSimplex[] = [
		{ verts: [0], value: 0 },
		{ verts: [1], value: 0 },
		{ verts: [2], value: 0 },
		{ verts: [0, 1], value: 1 },
		{ verts: [1, 2], value: 2 },
		{ verts: [0, 2], value: 3 },
		{ verts: [0, 1, 2], value: 4 }
	];
	const names = simplices.map((s) => s.verts.join(''));
	const tex = names.map((n) => `\\mathtt{${n}}`);
	const D = boundaryColumns(simplices);
	const trace = reductionTrace(simplices);
	const final = reduce(simplices);
	const m = simplices.length;
	const bars: BarDatum[] = final.pairs
		.filter((p) => p.death - p.birth > 0)
		.map((p, i) => ({ id: i, dim: p.dim, birth: p.birth, death: p.death }))
		.sort((a, b) => a.dim - b.dim || b.death - a.death);

	interface View {
		R: number[][];
		j: number | null;
		other?: number;
		row?: number;
		pairs: [number, number][];
		title: string;
		body: string;
		time: number;
		changed: Set<string>;
	}
	const nm = (i: number) => `\\(\\mathtt{${names[i]}}\\)`;
	const set = (c: number[]) => (c.length ? `\\(\\{${c.map((i) => `\\mathtt{${names[i]}}`).join(',\\,')}\\}\\)` : '\\(0\\)');

	const views = $derived.by(() => {
		const out: View[] = [];
		out.push({
			R: D,
			j: null,
			pairs: [],
			title: t('The boundary matrix', 'ماتریس مرزی'),
			body: t(
				`Rows and columns list the seven simplices in the order they appear. Column ${nm(5)} has 1s in rows ${nm(0)} and ${nm(2)}, its two endpoints; the vertex columns are empty, since a point has no boundary. The lowest 1 of a column is its **low**; we will make all the lows different, working from left to right.`,
				`سطرها و ستون‌ها هفت سادک را به ترتیبِ ورودشان فهرست می‌کنند. ستونِ ${nm(5)} در سطرهای ${nm(0)} و ${nm(2)}، یعنی دو سرِ این یال، درایهٔ ۱ دارد. ستون رأس‌ها خالی است، چون نقطه مرز ندارد. در هر ستون به **پایین‌ترین درایهٔ ناصفر** نگاه می‌کنیم. می‌خواهیم کاری کنیم که پایین‌ترین درایهٔ ناصفرِ ستون‌ها همه در سطرهای متفاوت باشند، و از چپ به راست پیش می‌رویم.`
			),
			time: -1,
			changed: new Set()
		});
		let prev = D;
		for (const st of trace) {
			const j = st.j;
			const changed = new Set<string>();
			for (let i = 0; i < m; i++) if (prev[j].includes(i) !== st.R[j].includes(i)) changed.add(`${i},${j}`);
			let title = '';
			let body = '';
			if (st.kind === 'vertex') {
				title = t(`Column ${names[j]}: a vertex`, `ستون ${names[j]}: یک رأس`);
				body = t(
					`Column ${nm(j)} is empty: vertex ${nm(j)} has no boundary. Each new point creates a new piece, so a class is **born** at time 0.`,
					`ستونِ ${nm(j)} خالی است: رأسِ ${nm(j)} مرز ندارد. هر نقطهٔ تازه یک تکهٔ تازه می‌سازد، پس در زمانِ ۰ رده‌ای **متولد می‌شود**.`
				);
			} else if (st.kind === 'pivot') {
				const i = st.row!;
				const pair = `\\((\\mathtt{${names[i]}}, \\mathtt{${names[j]}})\\)`;
				const bar = `\\([${simplices[i].value}, ${simplices[j].value})\\)`;
				const H = `\\(H_${simplices[i].verts.length - 1}\\)`;
				title = t(`Column ${names[j]}: low = ${names[i]}`, `ستون ${names[j]}: پایین‌ترین درایهٔ ناصفر در سطر ${names[i]}`);
				body = t(
					`The lowest 1 of column ${nm(j)} is in row ${nm(i)}, and no earlier column has that low. So ${nm(j)} **kills** the class born with ${nm(i)}: the pair ${pair} gives the bar ${bar} in ${H}.`,
					`پایین‌ترین درایهٔ ناصفرِ ستونِ ${nm(j)} در سطرِ ${nm(i)} است و پایین‌ترین درایهٔ ناصفرِ هیچ ستونِ پیشینی در این سطر نیست. پس ${nm(j)} رده‌ای را که با ${nm(i)} متولد شده بود **می‌کُشد**: زوجِ ${pair} میلهٔ ${bar} را در ${H} می‌دهد.`
				);
			} else if (st.kind === 'clash') {
				title = t(`Column ${names[j]}: add column ${names[st.other!]}`, `ستون ${names[j]}: ستون ${names[st.other!]} را به آن بیفزایید`);
				body = t(
					`Column ${nm(j)} has its low in row ${nm(st.row!)}, but the earlier column ${nm(st.other!)} already has that low. So add column ${nm(st.other!)} to column ${nm(j)}, mod 2: the result is ${set(st.R[j])}.`,
					`پایین‌ترین درایهٔ ناصفرِ ستونِ ${nm(j)} در سطرِ ${nm(st.row!)} است، ولی این سطر پیش‌تر از آنِ ستونِ ${nm(st.other!)} شده است. پس ستونِ ${nm(st.other!)} را به پیمانهٔ ۲ به ستونِ ${nm(j)} می‌افزاییم. حاصل ${set(st.R[j])} است.`
				);
			} else {
				const added = `\\(${st.v.map((i) => `\\mathtt{${names[i]}}`).join(' + ')}\\)`;
				title = t(`Column ${names[j]} becomes zero`, `ستون ${names[j]} صفر می‌شود`);
				body = t(
					`Column ${nm(j)} has become zero. That means ${nm(j)} did not kill anything: it **created** a new 1-dimensional class at time ${simplices[j].value}. The columns we added record the cycle that was born: ${added}, the loop around the triangle.`,
					`ستونِ ${nm(j)} صفر شد. یعنی ${nm(j)} چیزی را نکشته است، بلکه در زمانِ ${num(simplices[j].value)} یک ردهٔ یک‌بعدیِ تازه **ساخته است**. ستون‌هایی که با هم جمع کردیم خودِ دوری را که متولد شد ثبت کرده‌اند: ${added}، یعنی طوقهٔ دورِ مثلث.`
				);
			}
			// while a column is still being reduced, the barcode shows what is known so far (up to the previous column)
			const time = st.kind === 'clash' ? simplices[Math.max(0, j - 1)].value : simplices[j].value;
			out.push({ R: st.R, j, other: st.other, row: st.row, pairs: st.pairs, title, body, time, changed });
			prev = st.R;
		}
		out.push({
			R: final.R,
			j: null,
			pairs: trace[trace.length - 1].pairs,
			title: t('Read off the barcode', 'خواندن بارکد'),
			body: t(
				'Every nonzero column \\(j\\) pairs \\(\\mathrm{low}(j)\\) with \\(j\\): bars \\([0,1)\\) and \\([0,2)\\) in \\(H_0\\), and \\([3,4)\\) in \\(H_1\\). A zero column that is nobody’s low never dies: vertex \\(\\mathtt{0}\\) gives the bar \\([0,\\infty)\\). That is the whole barcode.',
				'هر ستونِ ناصفرِ \\(j\\)، سادکِ \\(\\mathrm{low}(j)\\) را با \\(j\\) جفت می‌کند: میله‌های \\([0,1)\\) و \\([0,2)\\) در \\(H_0\\) و میلهٔ \\([3,4)\\) در \\(H_1\\). ستونِ صفری که پایین‌ترین درایهٔ ناصفرِ هیچ ستونی در سطرِ آن نیست هرگز نمی‌میرد: رأسِ \\(\\mathtt{0}\\) میلهٔ \\([0,\\infty)\\) را می‌دهد. بارکد همین است، کامل.'
			),
			time: 5,
			changed: new Set()
		});
		return out;
	});

	let step = $state(0);
	const v = $derived(views[step]);
	const M = $derived(Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => (v.R[j].includes(i) ? 1 : 0))));
	const lows = $derived(new Set(v.R.map((c, j) => (c.length && (v.j === null || j <= v.j) ? `${c[c.length - 1]},${j}` : '')).filter(Boolean)));
	function cellClass(i: number, j: number) {
		if (v.changed.has(`${i},${j}`)) return 'rose';
		if (lows.has(`${i},${j}`)) return 'pivot';
		return undefined;
	}
	const hiCols = $derived(v.j === null ? [] : v.other !== undefined ? [v.j, v.other] : [v.j]);
	const hiRows = $derived(v.row !== undefined ? [v.row] : []);

	// the little complex: vertices 0 (left), 1 (right), 2 (top)
	const P: [number, number][] = [
		[30, 120],
		[150, 120],
		[90, 22]
	];
	const presentUpTo = $derived(v.j === null ? m - 1 : v.j);
	const pairedText = $derived(
		v.pairs.length ? v.pairs.map(([i, j]) => `\\((\\mathtt{${names[i]}},\\mathtt{${names[j]}})\\)`).join(t(', ', '، ')) : t('none yet', 'هنوز هیچ‌کدام')
	);
</script>

<div class="rs">
	<div class="grid">
		<div class="mat">
			<MatrixView {M} rowLabels={tex} colLabels={tex} highlightCols={hiCols} highlightRows={hiRows} {cellClass} />
			<div class="legend ui">
				<span><i class="sw pivot"></i>{t('a low (pivot)', 'پایین‌ترین درایهٔ ناصفرِ ستون')}</span>
				<span><i class="sw rose"></i>{t('just changed', 'تازه عوض‌شده')}</span>
			</div>
		</div>
		<div class="side">
			<svg viewBox="0 0 180 150" class="cx" role="img" aria-label={t('The triangle 012, with the simplices present so far', 'مثلث ۰۱۲، با سادک‌هایی که تا اینجا وارد شده‌اند')}>
				{#if presentUpTo >= 6}
					<polygon points={P.map((p) => p.join(',')).join(' ')} class="tri" class:cur={v.j === 6} />
				{/if}
				{#each [[0, 1, 3], [1, 2, 4], [0, 2, 5]] as [a, b, k] (k)}
					{#if presentUpTo >= k}
						<line x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} class="edge" class:cur={v.j === k} />
					{/if}
				{/each}
				{#each [0, 1, 2] as k (k)}
					{#if presentUpTo >= k}
						<circle cx={P[k][0]} cy={P[k][1]} r="6" class="v" class:cur={v.j === k} />
						<text x={P[k][0] + (k === 0 ? -14 : k === 1 ? 14 : 0)} y={P[k][1] + (k === 2 ? -10 : 5)} class="vl">{k}</text>
					{/if}
				{/each}
			</svg>
			<div class="pairs ui">{t('Pairs found:', 'جفت‌های پیداشده:')} {@html renderMathInText(pairedText)}</div>
			<Barcode {bars} xmax={5} now={v.time < 0 ? 0 : v.time} growing height={120} ticks={[0, 1, 2, 3, 4, 5]} axis="t" />
		</div>
	</div>
	<div class="explain">
		<div class="st ui">{v.title}</div>
		<p>{@html renderMathInText(v.body)}</p>
	</div>
	<div class="controls ui">
		<StepControls bind:step count={views.length} labels={views.map((x) => x.title)} interval={3200} />
	</div>
</div>

<style>
	.rs {
		container-type: inline-size;
		padding: 0.9rem 1rem 0.3rem;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		gap: 1rem 1.4rem;
		align-items: center;
	}
	.mat,
	.side {
		min-width: 0;
	}
	.legend {
		display: flex;
		justify-content: center;
		gap: 1.2rem;
		font-size: 0.72rem;
		color: var(--ink-faint);
		margin-top: 0.4rem;
	}
	.sw {
		display: inline-block;
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 3px;
		margin-inline-end: 0.35rem;
		vertical-align: -0.1rem;
	}
	.sw.pivot {
		background: rgba(216, 178, 110, 0.45);
	}
	.sw.rose {
		background: var(--rose);
	}
	.cx {
		display: block;
		width: 100%;
		max-width: 200px;
		margin: 0 auto;
	}
	.tri {
		fill: rgba(140, 150, 255, 0.22);
		transition: fill 0.3s;
	}
	.tri.cur {
		fill: rgba(95, 214, 207, 0.4);
	}
	.edge {
		stroke: rgba(235, 229, 213, 0.75);
		stroke-width: 2.2;
		stroke-linecap: round;
	}
	.edge.cur {
		stroke: var(--gold-bright);
		stroke-width: 3.6;
	}
	.v {
		fill: #fff8e8;
		stroke: rgba(165, 128, 63, 0.95);
		stroke-width: 1.4;
	}
	.v.cur {
		fill: var(--gold-bright);
		stroke: #fff;
	}
	.vl {
		fill: var(--ink-dim);
		font-family: var(--font-mono);
		font-size: 13px;
		text-anchor: middle;
	}
	.pairs {
		font-size: 0.8rem;
		color: var(--ink-dim);
		text-align: center;
		margin: 0.3rem 0 0.2rem;
	}
	.explain {
		margin-top: 0.6rem;
		min-height: 7.4em;
	}
	.st {
		font-size: 0.72rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--gold);
		font-weight: 600;
	}
	.explain p {
		margin: 0.3rem 0 0;
		font-size: 0.95rem;
		line-height: 1.6;
	}
	.controls {
		padding: 0.6rem 0 0.7rem;
		border-top: 1px solid var(--line-faint);
		margin-top: 0.4rem;
	}
	.mat :global(.rose) {
		background: rgba(242, 141, 182, 0.42);
		border-radius: 4px;
	}
	@container (max-width: 600px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.explain {
			min-height: 9.5em;
		}
	}
</style>
