<script lang="ts">
	// The homology calculator. Pick a space from the gallery, or type your own
	// simplices; see the f-vector, χ, boundary matrices, ranks, invariant
	// factors, homology over ℤ, ℚ, ℤ/2 and ℤ/3, orientability, and mod-2
	// generators drawn on the picture (flat or in 3D).
	import Svg from '$lib/components/svg/Svg.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import FlatComplex from '../homology-groups/FlatComplex.svelte';
	import Complex3DView from './Complex3DView.svelte';
	import { SimplicialComplex } from '$lib/math/complex';
	import { groupTeX } from '$lib/math/homology';
	import { gallery, parseFacets, facetsText, autoLayout, summarize } from './calculator';
	import { exampleName, type Example } from '../homology-groups/complexes';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { ExerciseIcon } from '$lib/icons';
	import { isFa, num, t } from '$lib/i18n';
	import MatrixGrid from './MatrixGrid.svelte';
	import VertexDiscs from './VertexDiscs.svelte';

	const genColors = ['var(--gold-bright)', 'var(--rose)', 'var(--teal)', 'var(--blue)', 'var(--green)', 'var(--amber)'];
	const genColors3D = ['gold', 'rose', 'teal', 'blue', 'green', 'amber'];

	let mode = $state<'gallery' | 'build'>('gallery');
	let pick = $state('klein');
	let text = $state('012, 023, 013');
	let applied = $state('012, 023, 013');
	let view = $state<'2d' | '3d'>('2d');
	let active = $state<{ k: number; i: number } | null>(null);
	let showAll = $state(true);

	const entry = $derived(gallery.find((g) => g.id === pick)!);
	const parsed = $derived(parseFacets(applied));
	const built = $derived.by((): Example | null => {
		if (parsed.error) return null;
		const K = new SimplicialComplex(parsed.facets);
		return { id: 'custom', name: '', space: 'K', K, L: autoLayout(K) };
	});
	const ex = $derived<Example | null>(mode === 'gallery' ? entry.make() : built);
	const title = $derived(
		!ex
			? ''
			: mode === 'build'
				? t('Your complex', 'همبافت شما')
				: ex.id === 'wrap3'
					? t('Triple-wrapped disk', 'قرصی که لبه‌اش سه بار پیچیده است')
					: exampleName(ex)
	);
	const preferred = $derived(ex?.cycles?.filter((c) => c.k === 1).map((c) => c.chain.flatMap((x, i) => (x ? [i] : []))) ?? []);
	const S = $derived(ex ? summarize(ex.K, preferred) : null);
	const can3d = $derived(mode === 'gallery' && !!entry.view3d);
	const dims = $derived(S ? S.Z.map((_, k) => k) : []);

	// highlighted generators: one chosen, or all
	const highlight = $derived.by(() => {
		const edges = new Map<number, number>();
		const tris = new Map<number, number>();
		if (!S) return { edges, tris };
		const sel = active;
		S.gens.forEach((list, k) => {
			list.forEach((g, i) => {
				const on = sel ? sel.k === k && sel.i === i : showAll && k === 1;
				if (!on) return;
				const target = k === 1 ? edges : k === 2 ? tris : null;
				if (!target) return;
				for (const s of g) if (!target.has(s)) target.set(s, i);
			});
		});
		return { edges, tris };
	});
	const edges3D = $derived(new Map([...highlight.edges].map(([s, i]) => [s, genColors3D[i % genColors3D.length]])));
	const tris3D = $derived(new Map([...highlight.tris].map(([s, i]) => [s, i === 0 ? 'violet' : genColors3D[i % genColors3D.length]])));

	function choose(id: string) {
		mode = 'gallery';
		pick = id;
		active = null;
		if (!gallery.find((g) => g.id === id)?.view3d) view = '2d';
	}
	function editCopy() {
		if (!ex) return;
		text = facetsText(ex.K);
		applied = text;
		mode = 'build';
		view = '2d';
		active = null;
	}
	function apply() {
		applied = text;
		mode = 'build';
		active = null;
	}
	/** simplices as row and column names: 014, or 10,11,12 when a label has two digits */
	const names = (k: number) => {
		const big = ex!.K.simplices[0].some(([v]) => v > 9);
		return ex!.K.simplices[k].map((s) => s.join(big ? ',' : ''));
	};
	const noDots = $derived(new Set(ex?.K.simplices[0].map((_, i) => i) ?? []));
	/** the discs keep the size they have on the 3 × 3 grids, except on crowded pictures */
	const discR = $derived(ex ? Math.max(8.5, Math.min(10.5, ex.L.scale * 0.14)) : 10);
	const hasLoops = $derived((S?.gens[1]?.length ?? 0) > 0);
	const inv = (x: { ones: number; others: number[] }) => {
		const parts: string[] = [];
		if (x.ones) parts.push(`1^{${x.ones}}`);
		const counts = new Map<number, number>();
		for (const d of x.others) counts.set(d, (counts.get(d) ?? 0) + 1);
		for (const [d, c] of counts) parts.push(c === 1 ? `\\hole{${d}}` : `\\hole{${d}}^{${c}}`);
		return parts.length ? parts.join(',\\ ') : `\\text{${t('none', 'هیچ')}}`;
	};
	/** name a generator after the gallery's named loop it equals, if any */
	const genName = (k: number, i: number) => {
		if (k === 1 && ex?.cycles && S) {
			const g = [...S.gens[1][i]].sort((x, y) => x - y).join();
			const hit = ex.cycles.find((c) => c.k === 1 && c.chain.flatMap((x, j) => (x ? [j] : [])).join() === g);
			if (hit) return hit.tex;
		}
		if (k >= 2) return (S?.gens[k].length ?? 0) > 1 ? `\\Sigma_{${i + 1}}` : '\\Sigma';
		return `g_{${i + 1}}`;
	};
</script>

<div class="calc">
	<div class="gal ui" role="toolbar" aria-label={t('Choose a space', 'یک فضا انتخاب کنید')}>
		{#each gallery as g (g.id)}
			<button class="chip" class:on={mode === 'gallery' && pick === g.id} onclick={() => choose(g.id)}>{t(...g.label)}</button>
		{/each}
		<button class="chip build" class:on={mode === 'build'} onclick={() => (mode = 'build')}><Icon icon={ExerciseIcon} size={14} stroke={1.7} /> {t('Build your own', 'خودتان بسازید')}</button>
	</div>

	{#if mode === 'build'}
		<div class="editor ui">
			<label for="facets">
				{t('Simplices (maximal ones are enough; faces are added automatically)', 'سادک‌ها (بزرگ‌ترین‌ها کافی‌اند؛ وجه‌ها خودشان افزوده می‌شوند)')}
			</label>
			<div class="ed-row">
				<textarea id="facets" bind:value={text} rows="2" spellcheck="false" dir="ltr"></textarea>
				<Button variant="gold" onclick={apply}>{t('Compute', 'حساب کن')}</Button>
			</div>
			<div class="ed-help">
				{#if isFa()}
					برای مثلثی با رأس‌های ۰، ۱، ۲ بنویسید <code>012</code>، برای یک یال <code>34</code>، و برای شماره‌های بزرگ‌تر از ۹
					<code>[10,11,12]</code>. اول <button class="ex" onclick={() => ((text = '012, 023, 013'), apply())}>سه وجهِ یک چهاروجهی</button> را
					امتحان کنید و بعد <code>123</code> را بیفزایید؛ یا <button class="ex" onclick={() => ((text = '012, 123, 234, 340, 401'), apply())}>یک نوار
					موبیوس</button> را، و بعد مخروطِ
					<button class="ex" dir="ltr" onclick={() => ((text = '012, 123, 234, 340, 401, 025, 135, 245, 035, 145'), apply())}>025, 135, 245, 035, 145</button>
					را بیفزایید.
				{:else}
					Write <code>012</code> for the triangle on vertices 0, 1, 2, <code>34</code> for an edge, <code>[10,11,12]</code> for labels above 9. Try
					<button class="ex" onclick={() => ((text = '012, 023, 013'), apply())}>three faces of a tetrahedron</button>, then add <code>123</code>; or
					<button class="ex" onclick={() => ((text = '012, 123, 234, 340, 401'), apply())}>a Möbius band</button>, then add the cone
					<button class="ex" onclick={() => ((text = '012, 123, 234, 340, 401, 025, 135, 245, 035, 145'), apply())}>025, 135, 245, 035, 145</button>.
				{/if}
			</div>
			{#if parsed.error}<div class="err">{parsed.error}</div>{/if}
		</div>
	{/if}

	{#if ex && S}
		<div class="main">
			<div class="pic">
				<div class="pic-top ui">
					<span class="nm">{title}{#if mode === 'gallery'}&nbsp; <TeX tex={ex.space} />{/if}</span>
					{#if can3d}
						<Segmented
							bind:value={view}
							options={[
								{ value: '2d', label: t('flat', 'تخت') },
								{ value: '3d', label: t('3D', 'سه‌بعدی') }
							]}
							label={t('View', 'نما')}
						/>
					{/if}
				</div>
				{#if view === '3d' && can3d && entry.view3d}
					{#key pick}
						<Complex3DView {ex} name={title} view={entry.view3d} edges={edges3D} tris={tris3D} />
					{/key}
				{:else}
					<Svg viewBox={ex.L.viewBox} maxHeight={360} label={t(`A flat picture of the space “${title}”`, `تصویر تختِ «${title}»`)}>
						<FlatComplex
							L={ex.L}
							edgeColor={(e) => (highlight.edges.has(e) ? genColors[highlight.edges.get(e)! % genColors.length] : null)}
							triFill={(i) => (highlight.tris.has(i) ? 'var(--violet)' : null)}
							triOpacity={() => 0.28}
							hiddenVerts={ex.K.count(0) <= 16 ? noDots : undefined}
							showLabels={false}
						/>
						{#if ex.K.count(0) <= 16}<VertexDiscs L={ex.L} r={discR} />{/if}
					</Svg>
				{/if}
				<div class="gens ui">
					<span class="gl">{t('mod-2 generators', 'مولدها به پیمانهٔ ۲')}</span>
					{#each S.gens as list, k (k)}
						{#if k >= 1}
							{#each list as _, i (i)}
								<button
									class="g"
									class:on={active?.k === k && active?.i === i}
									style="--gc:{k === 1 ? genColors[i % genColors.length] : 'var(--violet)'}"
									onclick={() => (active = active?.k === k && active?.i === i ? null : { k, i })}
									><TeX tex={`${genName(k, i)}\\in H_${k}`} /></button
								>
							{/each}
						{/if}
					{/each}
					{#if S.gens.every((l, k) => k === 0 || l.length === 0)}
						<span class="none">{t('none above degree 0: there, mod 2, every cycle bounds', 'بالاتر از درجهٔ ۰ هیچ: در آنجا، به پیمانهٔ ۲، هر دوری مرز است')}</span>
					{/if}
					{#if hasLoops}<div class="all"><Toggle bind:checked={showAll} label={t('show all loops', 'نمایش همهٔ طوقه‌ها')} /></div>{/if}
				</div>
			</div>

			<div class="facts ui">
				<div class="row">
					<span class="lb">{#if isFa()}بردار <span class="f">f</span>{:else}<span class="f">f</span>-vector{/if}</span>
					<span><TeX tex={`(${S.f.join(', ')})`} /></span>
				</div>
				<div class="row">
					<span class="lb">{t('Euler characteristic', 'مشخصهٔ اویلر')}</span>
					<span><TeX tex={`\\chi = ${S.f.map((n, k) => (k ? (k % 2 ? ` - ${n}` : ` + ${n}`) : `${n}`)).join('')} = ${S.chi}`} /></span>
				</div>
				{#if S.closed}
					<div class="row">
						<span class="lb">{t('closed surface', 'رویهٔ بسته')}</span>
						<span class={S.orientable ? 'yes' : 'no'}>{S.orientable ? t('orientable', 'جهت‌پذیر') : t('non-orientable', 'جهت‌ناپذیر')}</span>
					</div>
				{/if}
				<table class="ht">
					<thead>
						<tr>
							<th></th>
							<th>{t('over', 'روی')} <TeX tex={'\\Z'} /></th>
							<th><TeX tex={'\\Q'} /></th>
							<th><TeX tex={'\\Z/2'} /></th>
							<th><TeX tex={'\\Z/3'} /></th>
						</tr>
					</thead>
					<tbody>
						{#each dims as k (k)}
							<tr>
								<td class="k"><TeX tex={`H_${k}`} /></td>
								<td class="z" class:tor={S.Z[k].torsion.length > 0}><TeX tex={groupTeX(S.Z[k])} /></td>
								<td>{num(S.Q[k])}</td>
								<td class:diff={S.Z2[k] !== S.Q[k]}>{num(S.Z2[k])}</td>
								<td class:diff={S.Z3[k] !== S.Q[k]}>{num(S.Z3[k])}</td>
							</tr>
						{/each}
					</tbody>
				</table>
				<div class="sub">
					{#if isFa()}
						سه ستون آخر عددهای بتی (بُعدها) هستند. تاب باعث شده است که بعضی از آن‌ها با ستونِ <TeX tex={'\\Q'} /> فرق داشته باشند (اگر داشته باشند، صورتی‌اند).
					{:else}
						The last three columns are Betti numbers (dimensions). Where one differs from the <TeX tex={'\\Q'} /> column (rose), torsion is the cause.
					{/if}
				</div>
				<div class="ranks">
					{#each S.ranksQ as r, i (i)}
						<div class="rk">
							<TeX tex={`\\partial_${i + 1}`} />
							{#if isFa()}
								<span>رتبه {num(r)} روی <TeX tex={'\\Q'} /> و {num(S.ranksZ2[i])} روی <TeX tex={'\\Z/2'} /></span>
								<span class="if">عامل‌های ناوردا: <TeX tex={inv(S.invariant[i])} /></span>
							{:else}
								<span>rank {r} over <TeX tex={'\\Q'} />, {S.ranksZ2[i]} over <TeX tex={'\\Z/2'} /></span>
								<span class="if">invariant factors <TeX tex={inv(S.invariant[i])} /></span>
							{/if}
						</div>
					{/each}
				</div>
				{#if mode === 'gallery'}
					<div class="edit"><Button variant="subtle" icon={ExerciseIcon} onclick={editCopy}>{t('Edit a copy of this complex', 'ویرایشِ یک رونوشت از این همبافت')}</Button></div>
				{/if}
			</div>
		</div>
		<details class="mats ui">
			<summary>{t('Boundary matrices', 'ماتریس‌های مرزی')}</summary>
			{#each S.ranksQ as _, i (i)}
				{@const k = i + 1}
				{@const rows = ex.K.count(k - 1)}
				{@const cols = ex.K.count(k)}
				<p class="mt"><TeX tex={`\\partial_${k}\\colon C_${k} \\to C_${k - 1},\\quad ${rows} \\times ${cols}`} /></p>
				{#if rows * cols <= 3000}
					<div class="m">
						<MatrixGrid
							cells={ex.K.boundaryMatrix(k).map((r) => r.map((x) => (x < 0 ? `−${-x}` : String(x))))}
							rowNames={names(k - 1)}
							colNames={names(k)}
							shrink={0.6}
							label={t(`The matrix of the boundary map in degree ${k}, ${rows} rows by ${cols} columns`, `ماتریس نگاشت مرزی در درجهٔ ${num(k)}، با ${num(rows)} سطر و ${num(cols)} ستون`)}
						/>
					</div>
				{:else}
					<p class="big">{t('Too large to display here.', 'بزرگ‌تر از آن است که اینجا نمایش داده شود.')}</p>
				{/if}
			{/each}
		</details>
	{/if}
</div>

<style>
	.calc {
		padding: 0.8rem 1.1rem 1rem;
	}
	.gal {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-bottom: 0.8rem;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		border: 1px solid var(--line);
		background: rgba(216, 178, 110, 0.04);
		color: var(--ink-dim);
		border-radius: 999px;
		padding: 0.32rem 0.75rem;
		font-size: 0.78rem;
		cursor: pointer;
		transition: all 0.18s var(--ease);
		min-height: 32px;
	}
	.chip:hover {
		color: var(--ink-bright);
		border-color: var(--gold);
	}
	.chip.on {
		background: color-mix(in srgb, var(--gold) 22%, transparent);
		color: var(--gold-pale);
		border-color: color-mix(in srgb, var(--gold) 75%, transparent);
		font-weight: 650;
	}
	.chip.build {
		border-style: dashed;
	}
	.editor {
		margin-bottom: 0.9rem;
		font-size: 0.82rem;
		color: var(--ink-dim);
	}
	.editor label {
		display: block;
		margin-bottom: 0.3rem;
	}
	.ed-row {
		display: flex;
		gap: 0.6rem;
		align-items: stretch;
	}
	textarea {
		flex: 1;
		font-family: var(--font-mono);
		font-size: 0.86rem;
		background: rgba(4, 7, 14, 0.7);
		color: var(--ink-bright);
		border: 1px solid var(--line);
		border-radius: 8px;
		padding: 0.5rem 0.6rem;
		resize: vertical;
	}
	.ed-help {
		margin-top: 0.4rem;
		line-height: 1.6;
	}
	.ex {
		background: none;
		border: 0;
		padding: 0;
		color: var(--gold-bright);
		text-decoration: underline dotted;
		cursor: pointer;
		font-size: inherit;
	}
	.err {
		margin-top: 0.4rem;
		color: var(--amber);
	}
	.main {
		display: grid;
		grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
		gap: 0.8rem 1.4rem;
		align-items: start;
	}
	@container figure (max-width: 40rem) {
		.calc {
			padding: 0.6rem 0.6rem 0.8rem;
		}
		.main {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.pic-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.6rem;
		margin-bottom: 0.3rem;
	}
	.nm {
		font-size: 0.82rem;
		color: var(--ink-bright);
	}
	.gens {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		align-items: center;
		margin-top: 0.5rem;
		font-size: 0.78rem;
	}
	.gl {
		font-size: 0.64rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-faint);
		margin-inline-end: 0.2rem;
	}
	.g {
		border: 1px solid color-mix(in srgb, var(--gc) 55%, transparent);
		background: color-mix(in srgb, var(--gc) 8%, transparent);
		color: var(--ink-bright);
		border-radius: 8px;
		padding: 0.15rem 0.5rem;
		cursor: pointer;
		min-height: 30px;
	}
	.g.on {
		background: color-mix(in srgb, var(--gc) 30%, transparent);
		box-shadow: 0 0 12px -3px var(--gc);
	}
	.none {
		color: var(--ink-faint);
	}
	.all {
		margin-inline-start: auto;
	}
	.facts {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		font-size: 0.84rem;
		color: var(--ink);
	}
	.row {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: baseline;
		border-bottom: 1px solid var(--line-faint);
		padding-bottom: 0.3rem;
	}
	.lb {
		font-size: 0.66rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	/* a letter with a meaning keeps its case */
	.f {
		text-transform: none;
		font-size: 1.15em;
	}
	.yes {
		color: var(--green);
	}
	.no {
		color: var(--rose);
	}
	.ht {
		margin: 0.3rem 0 0 !important;
		font-size: 0.95rem !important;
	}
	.ht th,
	.ht td {
		padding: 0.35em 0.6em !important;
		text-align: center !important;
		text-transform: none !important;
	}
	.ht td.k {
		color: var(--ink-dim);
	}
	.ht td.tor {
		background: rgba(242, 141, 182, 0.1);
	}
	.ht td.diff {
		color: var(--rose);
		font-weight: 700;
	}
	.sub {
		font-size: 0.74rem;
		color: var(--ink-faint);
	}
	.ranks {
		display: grid;
		gap: 0.25rem;
		margin-top: 0.2rem;
	}
	.rk {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 0.6rem;
		align-items: baseline;
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.rk .if {
		color: var(--ink-faint);
	}
	.edit {
		margin-top: 0.2rem;
	}
	.mats {
		margin-top: 0.9rem;
		border-top: 1px solid var(--line-faint);
		padding-top: 0.5rem;
	}
	.mats summary {
		cursor: pointer;
		font-size: 0.78rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--gold);
		padding: 0.3rem 0;
	}
	.m {
		margin: 0.6rem 0;
		overflow-x: auto;
	}
	.mt {
		margin: 0.9rem 0 0.2rem;
		text-align: center;
		color: var(--ink-bright);
		font-size: 0.95rem;
	}
	.big {
		text-align: center;
		font-size: 0.85rem;
		color: var(--ink-faint);
	}
</style>
