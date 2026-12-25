<script lang="ts">
	// Khovanov homology, built in front of you. The states of the bracket stand
	// in columns by how many crossings were smoothed the B way; neighbouring
	// states differ at one crossing, where two circles merge (gold) or one splits
	// (teal). Each circle carries a 2-dimensional space, each state their tensor
	// product, and the merges and splits assemble into a chain complex graded
	// two ways. Its homology is the knot invariant; its graded Euler
	// characteristic is the Jones polynomial, times q + 1/q.
	import { both } from '$lib/theme';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { smoothDrawing, loopsOfState, stateCurves } from '$lib/knots/smooth';
	import { sampleClosed, plat } from '$lib/knots/curves';
	import { roundTrefoil } from '$lib/knots/table';
	import { khovanov, eulerCharacteristic } from '$lib/knots/khovanov';
	import { jones } from '$lib/knots/invariants';
	import { L } from '$lib/knots/laurent';
	import type { V2, V3 } from '$lib/knots/diagram';
	import { num, t } from '$lib/i18n';

	type Which = 'kink' | 'trefoil' | 'eight';
	let which = $state<Which>('trefoil');
	let view = $state<'chains' | 'homology'>('homology');
	let hover = $state<number | null>(null);

	const TAU = Math.PI * 2;
	const shapes: Record<Which, () => V3[][]> = {
		kink: () => [
			sampleClosed((u) => {
				const t = TAU * u;
				const r = 0.55 + Math.cos(t);
				return [1.3 * r * Math.cos(t), 1.3 * r * Math.sin(t), 0.35 * Math.sin(t)];
			}, 360)
		],
		trefoil: () => roundTrefoil(),
		eight: () => plat([2, 2, -1, 2])
	};
	const sd = $derived(smoothDrawing(shapes[which](), 0.2));
	const n = $derived(sd.diagram.pd.length);
	const nPlus = $derived(sd.diagram.signs.filter((s) => s > 0).length);
	const nMinus = $derived(n - nPlus);
	const pop = (x: number) => [...Array(8).keys()].reduce((a, b) => a + ((x >> b) & 1), 0);
	const states = $derived(Array.from({ length: 1 << n }, (_, st) => ({ st, r: pop(st), k: loopsOfState(sd, st).count })));

	// layout of the cube: one column per value of r, its degree i = r − n₋ written above it.
	// On a phone the columns stand closer and the writing is larger, so that it can still be read
	let width = $state(800);
	const narrow = $derived(width < 560);
	const CW = 92;
	const CH = 62;
	const TOP = 22;
	const GX = $derived(narrow ? 24 : 46);
	const GY = 14;
	const cols = $derived(Array.from({ length: n + 1 }, (_, r) => states.filter((s) => s.r === r)));
	const W = $derived((n + 1) * CW + n * GX + 20);
	const tallest = $derived(Math.max(...cols.map((c) => c.length)));
	const H = $derived(TOP + tallest * CH + (tallest - 1) * GY + 20);
	const place = $derived.by(() => {
		const m = new Map<number, { x: number; y: number }>();
		cols.forEach((col, r) => {
			const top = TOP + (H - TOP - (col.length * CH + (col.length - 1) * GY)) / 2;
			col.forEach((s, i) => m.set(s.st, { x: 10 + r * (CW + GX), y: top + i * (CH + GY) }));
		});
		return m;
	});
	const edges = $derived(
		states.flatMap((s) =>
			Array.from({ length: n }, (_, c) => c)
				.filter((c) => !((s.st >> c) & 1))
				.map((c) => {
					const t = s.st | (1 << c);
					return { a: s.st, b: t, merge: states[t].k < s.k };
				})
		)
	);

	const palette = [both('#f4d79c'), both('#5fd6cf'), both('#a493ff'), both('#f28db6'), both('#74a9ff')];
	function pathsIn(st: number, x: number, y: number) {
		const b = sd.box;
		const pad = 8;
		const k = Math.min((CW - 2 * pad) / (b.maxx - b.minx), (CH - 2 * pad - 10) / (b.maxy - b.miny));
		const ox = x + CW / 2 - ((b.minx + b.maxx) / 2) * k;
		const oy = y + (CH - 10) / 2 + ((b.miny + b.maxy) / 2) * k;
		const P = (p: V2) => `${(ox + p[0] * k).toFixed(1)} ${(oy - p[1] * k).toFixed(1)}`;
		return stateCurves(sd, st).map((c) => ({ d: 'M ' + c.pts.map(P).join(' L '), c: palette[c.loop % palette.length] }));
	}

	// the bigraded tables: chain groups and homology
	const kh = $derived(khovanov(sd.diagram));
	const chains = $derived.by(() => {
		const m = new Map<string, number>();
		const binom = (a: number, b: number) => {
			let r = 1;
			for (let i = 0; i < b; i++) r = (r * (a - i)) / (i + 1);
			return r;
		};
		for (const s of states)
			for (let x = 0; x <= s.k; x++) {
				const i = s.r - nMinus;
				const j = s.k - 2 * x + s.r + nPlus - 2 * nMinus;
				m.set(`${i},${j}`, (m.get(`${i},${j}`) ?? 0) + binom(s.k, x));
			}
		return m;
	});
	const table = $derived(view === 'chains' ? chains : kh);
	const iRange = $derived([-nMinus, n - nMinus]);
	const js = $derived.by(() => {
		const all = [...chains.keys()].map((g) => +g.split(',')[1]);
		const lo = Math.min(...all);
		const hi = Math.max(...all);
		const out: number[] = [];
		for (let j = hi; j >= lo; j -= 2) out.push(j);
		return out;
	});
	const is = $derived(Array.from({ length: iRange[1] - iRange[0] + 1 }, (_, k) => iRange[0] + k));
	const chi = $derived(eulerCharacteristic(kh));
	const jq = $derived(L.mul(L.from({ 1: 1, [-1]: 1 }), L.substitute(jones(sd.diagram), 2)));
	const total = $derived([...kh.values()].reduce((a, b) => a + b, 0));
	/** a degree, with a true minus sign */
	const deg = (x: number) => t(String(x).replace('-', '−'), num(x));
	const names: Record<Which, string> = $derived({
		kink: t('a twisted unknot', 'یک گرهِ بدیهیِ پیچ‌خورده'),
		trefoil: t('the right-handed trefoil', 'گرهِ سه‌پَرِ راست‌دست'),
		eight: t('the figure-eight knot', 'گرهِ هشت')
	});
	const basisVectors = $derived([...chains.values()].reduce((a, b) => a + b, 0));
</script>

<div class="kc" bind:clientWidth={width}>
	<div class="cube">
		<svg viewBox="0 0 {W} {H}" style="max-width:{W * 1.5}px" role="img" aria-label={t(`The cube of resolutions of ${names[which]}: ${1 << n} states in ${n + 1} columns, joined by merge and split maps.`, `مکعبِ هموارسازی‌های ${names[which]}: ${num(1 << n)} حالت در ${num(n + 1)} ستون، که نگاشت‌های یکی‌شدن و دوتاشدن آن‌ها را به هم وصل می‌کنند.`)}>
			{#each edges as e (e.a + '-' + e.b)}
				{@const A = place.get(e.a)!}
				{@const B = place.get(e.b)!}
				<line
					x1={A.x + CW}
					y1={A.y + CH / 2 - 5}
					x2={B.x}
					y2={B.y + CH / 2 - 5}
					class="edge"
					class:merge={e.merge}
					class:lit={hover === e.a || hover === e.b}
					marker-end={e.merge ? 'url(#arrow-gold)' : 'url(#arrow-teal)'}
				/>
			{/each}
			{#each cols as _, r (r)}
				<text x={10 + r * (CW + GX) + CW / 2} y="15" class="deg" class:big={narrow}><tspan class="i">i</tspan> = {String(r - nMinus).replace('-', '−')}</text>
			{/each}
			{#each states as s (s.st)}
				{@const at = place.get(s.st)!}
				<g
					role="presentation"
					onpointerenter={() => (hover = s.st)}
					onpointerleave={() => (hover = null)}
					class="card"
					class:lit={hover === s.st}
				>
					<rect x={at.x} y={at.y} width={CW} height={CH} rx="9" class="cardbg" />
					{#each pathsIn(s.st, at.x, at.y) as p, i (i)}
						<path d={p.d} class="ln" style="stroke:{p.c}" />
					{/each}
					<text x={at.x + CW / 2} y={at.y + CH - 7} class="dim" class:big={narrow}>{narrow ? '' : t(`${s.k} circle${s.k === 1 ? '' : 's'} · `, `${num(s.k)} حلقه · `)}{t('dim', 'بُعد')} {num(2 ** s.k)}</text>
				</g>
			{/each}
		</svg>
		<div class="legend ui">
			<span><i class="sw gold"></i>{t('two circles merge', 'دو حلقه یکی می‌شوند')}</span>
			<span><i class="sw teal"></i>{t('one circle splits', 'یک حلقه دو تا می‌شود')}</span>
			<span class="faint">{t('columns: by the number of B-smoothings', 'ستون‌ها: بر پایهٔ تعداد هموارسازی‌های B')}</span>
		</div>
	</div>

	<div class="tables">
		<table class="ui">
			<caption>{view === 'chains' ? t('Dimensions of the chain groups over ℚ', 'بُعد گروه‌های زنجیرها روی ℚ') : t('Dimensions of Khovanov homology over ℚ', 'بُعد همولوژی خووانوف روی ℚ')}</caption>
			<thead>
				<tr><th class="corner"><TeX tex={'j\\backslash i'} /></th>{#each is as i (i)}<th>{deg(i)}</th>{/each}</tr>
			</thead>
			<tbody>
				{#each js as j (j)}
					<tr>
						<th>{deg(j)}</th>
						{#each is as i (i)}
							{@const v = table.get(`${i},${j}`) ?? 0}
							<td class:hit={v > 0} class:kh={view === 'homology' && v > 0}>{v ? num(v) : ''}</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
		<div class="sum" aria-live="polite">
			<p>
				{#if view === 'chains'}
					{t(`${basisVectors} basis vectors in all. Switch to homology to see what survives.`, `روی‌هم ${num(basisVectors)} بردار پایه. به «همولوژی» بروید تا ببینید چه می‌ماند.`)}
				{:else}
					{t(
						`Only ${total} survive${total === 1 ? 's' : ''}${which === 'kink' ? ': exactly the homology of a round unknot, though this diagram has a crossing' : ''}.`,
						`فقط ${num(total)} تا می‌ماند${which === 'kink' ? '؛ دقیقاً همولوژیِ یک دایرهٔ گرد، با آنکه این نمودار یک تقاطع دارد' : ''}.`
					)}
				{/if}
			</p>
			<p><TeX tex={`\\sum_{i,j} (-1)^i q^j \\dim \\mathit{Kh}^{i,j} = ${L.tex(chi, 'q')}`} /></p>
			<p class="dim2"><TeX tex={`(q + q^{-1})\\,V(q^2) = ${L.tex(jq, 'q')}`} /></p>
		</div>
	</div>

	<div class="ctl ui">
		<Segmented
			bind:value={which}
			label={t('Which diagram', 'کدام نمودار')}
			options={[
				{ value: 'kink', label: t('Twisted unknot', 'بدیهیِ پیچ‌خورده') },
				{ value: 'trefoil', label: t('Trefoil', 'سه‌پَر') },
				{ value: 'eight', label: t('Figure-eight', 'هشت') }
			]}
		/>
		<Segmented
			bind:value={view}
			label={t('Which table', 'کدام جدول')}
			options={[
				{ value: 'chains', label: t('Chain groups', 'گروه‌های زنجیرها') },
				{ value: 'homology', label: t('Homology', 'همولوژی') }
			]}
		/>
	</div>
</div>

<style>
	.kc {
		display: grid;
		gap: 0.5rem;
	}
	.cube {
		padding: 0.4rem 0.8rem 0;
	}
	svg {
		width: 100%;
		max-height: 520px;
		margin-inline: auto;
		display: block;
	}
	.edge {
		stroke: rgba(95, 214, 207, 0.45);
		stroke-width: 1.4;
	}
	.edge.merge {
		stroke: rgba(244, 215, 156, 0.5);
	}
	.edge.lit {
		stroke-width: 2.4;
		stroke-opacity: 1;
	}
	.cardbg {
		fill: rgba(12, 17, 32, 0.9);
		stroke: rgba(244, 215, 156, 0.18);
	}
	.card.lit .cardbg {
		stroke: var(--gold-bright);
	}
	.ln {
		fill: none;
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.dim {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 9px;
		fill: var(--ink-dim);
	}
	.dim.big {
		font-size: 14px;
	}
	.deg {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 11px;
		fill: var(--gold);
	}
	.deg.big {
		font-size: 17px;
	}
	.deg .i {
		font-family: var(--font-body);
		font-style: italic;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.3rem 1.2rem;
		font-size: 0.74rem;
		color: var(--ink-dim);
		margin-top: 0.3rem;
	}
	.legend span {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}
	.legend .faint {
		color: var(--ink-faint);
	}
	.sw {
		display: inline-block;
		width: 1.2rem;
		height: 2px;
	}
	.sw.gold {
		background: var(--gold-bright);
	}
	.sw.teal {
		background: var(--teal);
	}
	.tables {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 1rem;
		align-items: center;
		padding: 0 1rem;
	}
	@media (max-width: 640px) {
		.tables {
			grid-template-columns: 1fr;
			justify-items: center;
		}
	}
	/* the degree i grows from left to right in both editions */
	table {
		direction: ltr;
		border-collapse: collapse;
		font-size: 0.78rem;
	}
	caption {
		unicode-bidi: plaintext;
		white-space: nowrap;
		font-size: 0.7rem;
		letter-spacing: 0.04em;
		color: var(--ink-dim);
		padding-bottom: 0.4rem;
	}
	.tables th,
	.tables td {
		box-sizing: border-box;
		width: 2.1rem;
		min-width: 2.1rem;
		height: 1.9rem;
		padding: 0;
		text-align: center;
		border: 1px solid rgba(244, 215, 156, 0.1);
		color: var(--ink-faint);
		font-variant-numeric: tabular-nums;
	}
	.tables th {
		font-weight: 600;
		color: var(--ink-dim);
		background: rgba(255, 255, 255, 0.02);
	}
	.corner {
		font-weight: 400;
		font-size: 0.72rem;
		letter-spacing: 0;
		text-transform: none;
	}
	td.hit {
		color: var(--ink);
	}
	td.kh {
		color: var(--gold-bright);
		background: color-mix(in srgb, var(--gold) 15%, transparent);
		font-weight: 700;
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 50%, transparent);
	}
	.sum {
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.sum p {
		margin: 0.3rem 0;
		overflow-x: auto;
	}
	.dim2 {
		color: var(--ink-faint);
	}
	.ctl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		justify-content: center;
		padding: 0.2rem 0.8rem 0.9rem;
	}
</style>
