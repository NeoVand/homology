<script lang="ts">
	// The arms race of invariants. Two knots face each other, and under them each
	// invariant, from the simplest to the strongest, says what it sees: where the
	// two values agree it cannot tell the knots apart, and the first row that
	// disagrees proves them different. Khovanov homology is drawn as its table of
	// dimensions, as in the figure before.
	import { isFa, num, t } from '$lib/i18n';
	import TeX from '$lib/components/prose/TeX.svelte';
	import table from '$lib/knots/invariants.json';
	import { capital, commonName, plainName } from '$lib/knots/names';
	import { draw, pathOf } from '$lib/knots/draw';
	import { resample } from '$lib/knots/relax';
	import { shapeOf } from '$lib/knots/table';

	type Row = { id: string; name: string; crossings: number; col3: number; det: number; alexander: string; jones: string; kh: Record<string, number> };
	const knots = table as unknown as Row[];
	const byId = new Map(knots.map((k) => [k.id, k]));

	const pairs: [string, string][] = [
		['3_1', '3_1*'],
		['granny', 'square'],
		['6_1', '9_46'],
		['5_1*', '10_132'],
		['unknot', '4_1']
	];
	let a = $state('3_1');
	let b = $state('3_1*');
	const A = $derived(byId.get(a)!);
	const B = $derived(byId.get(b)!);

	// ── names ────────────────────────────────────────────────────────────────
	/** what people call it, or its number */
	function called(id: string): string {
		if (id.endsWith('*')) return t(`the mirror image of ${called(id.slice(0, -1))}`, `تصویر آینه‌ای ${called(id.slice(0, -1))}`);
		return commonName(id) ?? plainName(id);
	}
	/** for the menus: the name and the number */
	const option = (k: Row) => (/_/.test(k.id) && commonName(k.id.replace('*', '')) ? `${called(k.id)}${t(', ', '، ')}${plainName(k.id.replace('*', ''))}` : called(k.id));
	function pairLabel(x: string, y: string): string {
		if (x === '3_1') return t('the trefoil and its mirror image', 'گرهِ سه‌پَر و تصویر آینه‌ای‌اش');
		if (x === 'granny') return t('granny and square', 'مادربزرگ و مربع');
		if (x === '5_1*') return t('5₁ mirrored and 10₁₃₂', `آینهٔ ${plainName('5_1')} و ${plainName('10_132')}`);
		const short = (id: string) => (id === 'unknot' ? t('the unknot', 'گرهِ بدیهی') : plainName(id));
		return `${short(x)} ${t('and', 'و')} ${short(y)}`;
	}

	// ── the drawings ─────────────────────────────────────────────────────────
	const SIZE = 200;
	const drawn = new Map<string, { arcs: string[]; loops: string[]; w: number }>();
	function drawing(id: string) {
		let d = drawn.get(id);
		if (!d) {
			const comps = shapeOf(id).map((c) => resample(c, 220));
			const { minx, miny, maxx, maxy } = draw(comps).box;
			const k = (SIZE - 12) / Math.max(maxx - minx, maxy - miny);
			// a thinner line for the knots with many crossings; the gaps are in proportion to it
			const w = byId.get(id)!.crossings > 7 ? 4 : 5.2;
			const G = draw(comps, (1.75 * w) / k);
			const ox = SIZE / 2 - ((minx + maxx) / 2) * k;
			const oy = SIZE / 2 + ((miny + maxy) / 2) * k;
			d = { w, arcs: G.arcs.map((x) => pathOf(x.pts, false, k, ox, oy)), loops: G.loops.map((x) => pathOf(x.pts, true, k, ox, oy)) };
			drawn.set(id, d);
		}
		return d;
	}

	// ── what each invariant says ─────────────────────────────────────────────
	const rows = $derived(
		[
			{ k: 'col3', name: t('Three-colourings', 'رنگ‌آمیزی‌ها با سه رنگ'), the: t('the number of three-colourings', 'تعداد رنگ‌آمیزی‌ها با سه رنگ'), x: `${A.col3}`, y: `${B.col3}` },
			{ k: 'det', name: t('Determinant', 'دترمینان'), the: t('the determinant', 'دترمینان'), x: `${A.det}`, y: `${B.det}` },
			{ k: 'alex', name: t('Alexander polynomial', 'چندجمله‌ای الکساندر'), the: t('the Alexander polynomial', 'چندجمله‌ای الکساندر'), x: A.alexander, y: B.alexander },
			{ k: 'jones', name: t('Jones polynomial', 'چندجمله‌ای جونز'), the: t('the Jones polynomial', 'چندجمله‌ای جونز'), x: A.jones, y: B.jones },
			{ k: 'kh', name: t('Khovanov homology', 'همولوژی خووانوف'), the: t('Khovanov homology', 'همولوژی خووانوف'), x: JSON.stringify(A.kh), y: JSON.stringify(B.kh) }
		].map((r) => ({ ...r, same: r.x === r.y }))
	);
	const first = $derived(rows.findIndex((r) => !r.same));
	const verdict = $derived.by(() => {
		if (a === b) return t('Choose two different knots.', 'دو گرهِ متفاوت انتخاب کنید.');
		if (first < 0) return t('None of these invariants can tell them apart.', 'هیچ‌یک از این ناورداها این دو را از هم تشخیص نمی‌دهد.');
		const winner = rows[first].the;
		if (first === 0) return t(`${capital(winner)} already tells them apart.`, `همان ${winner} این دو را از هم تشخیص می‌دهد.`);
		const lost = rows.slice(0, first).map((r) => r.the);
		const list = lost.length === 1 ? lost[0] : `${lost.slice(0, -1).join(t(', ', '، '))} ${t('and', 'و')} ${lost[lost.length - 1]}`;
		return t(
			`${capital(list)} cannot tell them apart; ${winner} can.`,
			`${list} این دو را از هم تشخیص ${lost.length === 1 ? 'نمی‌دهد' : 'نمی‌دهند'}؛ ${winner} تشخیص می‌دهد.`
		);
	});

	// ── Khovanov homology as a table of dots, both on the same axes ──────────
	const C = 17;
	const axes = $derived.by(() => {
		const all = [...Object.keys(A.kh), ...Object.keys(B.kh)].map((g) => g.split(',').map(Number));
		const is = all.map((g) => g[0]);
		const js = all.map((g) => g[1]);
		const i0 = Math.min(...is);
		const i1 = Math.max(...is);
		const j0 = Math.min(...js);
		const j1 = Math.max(...js);
		return { i0, j1, cols: Array.from({ length: i1 - i0 + 1 }, (_, k) => i0 + k), js: Array.from({ length: (j1 - j0) / 2 + 1 }, (_, k) => j1 - 2 * k) };
	});
	const chart = $derived({ w: axes.cols.length * C + 26, h: axes.js.length * C + 20 });
	const minus = (x: number) => String(x).replace('-', '−');
	const dim = (k: Row) => Object.values(k.kh).reduce((s, x) => s + x, 0);
</script>

{#snippet side(k: Row, which: 'a' | 'b')}
	{@const d = drawing(k.id)}
	<div class="side">
		<svg viewBox="0 0 {SIZE} {SIZE}" class="knot" style="stroke-width:{d.w}" role="img" aria-label={t(`A drawing of ${called(k.id)}.`, `نمودارِ ${called(k.id)}.`)}>
			{#each d.arcs as p, i (i)}<path d={p} />{/each}
			{#each d.loops as p, i (i)}<path d={p} />{/each}
		</svg>
		<p class="name"><TeX tex={k.name} /></p>
		<p class="cn ui">
			{k.crossings === 0 ? t('no crossings', 'بی‌تقاطع') : t(`${k.crossings} crossings`, `${num(k.crossings)} تقاطع`)}
		</p>
		<select
			class="ui"
			aria-label={which === 'a' ? t('First knot', 'گرهِ اول') : t('Second knot', 'گرهِ دوم')}
			value={k.id}
			onchange={(e) => (which === 'a' ? (a = e.currentTarget.value) : (b = e.currentTarget.value))}
		>
			{#each knots as o (o.id)}<option value={o.id}>{capital(option(o))}</option>{/each}
		</select>
	</div>
{/snippet}

{#snippet khChart(k: Row, other: Row)}
	<svg viewBox="0 0 {chart.w} {chart.h}" style="max-width:{chart.w}px" class="kh" role="img" aria-label={t(`Khovanov homology, of total dimension ${dim(k)}.`, `همولوژی خووانوف، با بُعد کل ${num(dim(k))}.`)}>
		{#each axes.js as j, r (j)}
			<text x="17" y={r * C + C / 2 + 3} class="ax end">{minus(j)}</text>
			{#each axes.cols as i, c (i)}
				{@const v = k.kh[`${i},${j}`] ?? 0}
				<rect x={24 + c * C} y={r * C} width={C} height={C} class="cell" class:on={v > 0} class:diff={v !== (other.kh[`${i},${j}`] ?? 0)} />
				{#if v}<text x={24 + (c + 0.5) * C} y={(r + 0.5) * C + 3.5} class="v">{v}</text>{/if}
			{/each}
		{/each}
		{#each axes.cols as i, c (i)}
			<text x={24 + (c + 0.5) * C} y={axes.js.length * C + 12} class="ax">{minus(i)}</text>
		{/each}
	</svg>
{/snippet}

<div class="ar">
	<div class="chips ui" role="group" aria-label={t('Famous pairs', 'جفت‌های مشهور')}>
		{#each pairs as [x, y] (x + y)}
			<button class:on={a === x && b === y} onclick={() => ((a = x), (b = y))}>{pairLabel(x, y)}</button>
		{/each}
	</div>

	<div class="versus">
		{@render side(A, 'a')}
		{@render side(B, 'b')}
	</div>

	<div class="rows">
		{#each rows as r, i (r.k)}
			<div class="row" class:same={r.same} class:first={i === first}>
				<div class="mid ui">
					<span class="inv">{r.name}</span>
					<span class="badge" role="img" aria-label={r.same ? t('the same', 'یکسان') : t('different', 'متفاوت')}>{r.same ? '=' : '≠'}</span>
				</div>
				<div class="val one">{#if r.k === 'kh'}{@render khChart(A, B)}{:else}<TeX tex={r.x} />{/if}</div>
				<div class="val two">{#if r.k === 'kh'}{@render khChart(B, A)}{:else}<TeX tex={r.y} />{/if}</div>
			</div>
		{/each}
	</div>
	<p class="axes ui">
		{#if isFa()}
			در جدولِ خووانوف <TeX tex="i" /> افقی و <TeX tex="j" /> عمودی است؛ دورِ خانه‌هایی که در دو جدول فرق دارند خط کشیده‌ایم.
		{:else}
			In the Khovanov tables <TeX tex="i" /> runs across and <TeX tex="j" /> up; cells where the two tables differ are outlined.
		{/if}
	</p>
	<p class="read ui" aria-live="polite">{verdict}</p>
</div>

<style>
	.ar {
		display: grid;
		gap: 0.6rem;
		padding: 0.8rem 1rem 1rem;
	}
	.ar p {
		margin: 0;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35rem;
	}
	.chips button {
		font: inherit;
		font-size: 0.78rem;
		padding: 0.26rem 0.65rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		background: rgba(255, 255, 255, 0.02);
		color: var(--ink-dim);
		cursor: pointer;
	}
	.chips button:hover {
		color: var(--ink-bright);
		border-color: var(--line);
	}
	.chips button.on {
		color: var(--gold-bright);
		border-color: var(--line-strong);
		background: rgba(216, 178, 110, 0.12);
	}
	/* the two knots stand over the columns of their values; the names of the invariants run between */
	.versus,
	.row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 11rem minmax(0, 1fr);
		align-items: center;
	}
	.side {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		gap: 0.1rem;
		min-width: 0;
	}
	.side:last-child {
		grid-column: 3;
	}
	.knot {
		width: 100%;
		max-width: 12.5rem;
		display: block;
	}
	.knot path {
		fill: none;
		stroke: #f4d79c;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.name {
		color: var(--gold-bright);
		font-size: 1.05rem;
	}
	.cn {
		font-size: 0.72rem;
		color: var(--ink-faint);
	}
	select {
		margin-top: 0.35rem;
		max-width: 100%;
		text-overflow: ellipsis;
		font-family: var(--font-ui);
		font-size: 0.78rem;
		color: var(--ink);
		background: rgba(12, 17, 32, 0.9);
		border: 1px solid var(--line);
		border-radius: 8px;
		padding: 0.3rem 0.5rem;
	}
	.rows {
		display: grid;
		margin-top: 0.4rem;
	}
	.row {
		padding: 0.5rem 0.4rem;
		border-top: 1px solid var(--line-faint);
		font-size: 0.86rem;
	}
	.mid {
		grid-column: 2;
		grid-row: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		text-align: center;
	}
	.inv {
		font-size: 0.78rem;
		font-weight: 600;
		color: var(--ink-dim);
	}
	.badge {
		display: grid;
		place-items: center;
		width: 1.35rem;
		height: 1.35rem;
		border-radius: 50%;
		border: 1px solid var(--line-faint);
		font-size: 0.85rem;
		line-height: 1;
		color: var(--ink-faint);
	}
	.row:not(.same) .badge {
		color: var(--green);
		border-color: rgba(132, 217, 162, 0.5);
	}
	.val {
		grid-row: 1;
		display: grid;
		justify-items: center;
		text-align: center;
		min-width: 0;
		color: var(--ink);
	}
	.one {
		grid-column: 1;
	}
	.two {
		grid-column: 3;
	}
	.row.same .val {
		color: var(--ink-faint);
	}
	.row.first {
		background: rgba(132, 217, 162, 0.08);
		border-radius: 10px;
	}
	.row.first .badge {
		background: color-mix(in srgb, var(--green) 15%, transparent);
		color: var(--green);
		font-weight: 700;
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--green) 50%, transparent);
	}
	.kh {
		width: 100%;
		display: block;
		direction: ltr;
	}
	.cell {
		fill: transparent;
		stroke: rgba(244, 215, 156, 0.12);
		stroke-width: 1;
	}
	.cell.on {
		fill: #f4d79c;
	}
	.cell.diff {
		stroke: var(--green);
		stroke-width: 1.8;
	}
	.v {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 10px;
		font-weight: 700;
		fill: #0b1122;
	}
	.ax {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 8.5px;
		fill: var(--ink-faint);
	}
	.ax.end {
		text-anchor: end;
	}
	.axes {
		text-align: center;
		font-size: 0.74rem;
		color: var(--ink-faint);
		text-wrap: balance;
	}
	.read {
		text-align: center;
		font-size: 0.88rem;
		color: var(--ink-bright);
		text-wrap: balance;
	}
	@media (max-width: 640px) {
		.versus,
		.row {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: 0.6rem;
		}
		.side:last-child,
		.two {
			grid-column: 2;
		}
		.mid {
			grid-column: 1 / -1;
			flex-direction: row;
			justify-content: center;
			gap: 0.5rem;
			margin-bottom: 0.35rem;
		}
		.val {
			grid-row: 2;
		}
		.row {
			padding-inline: 0.2rem;
		}
	}
</style>
