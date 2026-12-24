<script lang="ts">
	// The same space through four lenses: integer homology, and Betti numbers
	// over ℚ, ℤ/2 and ℤ/3. Every summand is a coin. A free one (gold) is seen by
	// all lenses; a torsion coin (rose) vanishes over ℚ, and modulo a prime that
	// divides its order it shows up twice: in its own degree and one degree up.
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import { groupTeX } from '$lib/math/homology';
	import { hollowTetrahedron, torusGrid, kleinGrid, projectivePlane, mobiusBand, genus2, type Example } from '../homology-groups/complexes';
	import { wrappedDisk, lensesOf } from './spaces';
	import { renderMathInText } from '$lib/katex/render';
	import { isolateMath, t } from '$lib/i18n';

	const spaces: Record<string, Example> = {
		sphere: hollowTetrahedron(),
		torus: torusGrid(),
		klein: kleinGrid(),
		rp2: projectivePlane(),
		mobius: mobiusBand(),
		genus2: genus2(),
		wrap3: wrappedDisk(3)
	};
	const names = $derived<Record<string, string>>({
		sphere: t('Sphere', 'کره'),
		torus: t('Torus', 'چنبره'),
		klein: t('Klein bottle', 'بطری کلاین'),
		rp2: t('Projective plane', 'صفحهٔ تصویری'),
		mobius: t('Möbius band', 'نوار موبیوس'),
		genus2: t('Genus 2', 'گونهٔ ۲'),
		wrap3: t('Triple-wrapped disk', 'قرصِ سه بار پیچیده')
	});
	let id = $state('klein');
	const L = $derived(lensesOf(spaces[id].K));
	const top = $derived(L.Z.length - 1);

	type Coin = 'free' | 'here' | 'up' | 'gone';
	const lenses = $derived([
		{ key: 'Q', tex: '\\Q', p: 0, b: L.Q },
		{ key: 'Z2', tex: '\\Z/2', p: 2, b: L.Z2 },
		{ key: 'Z3', tex: '\\Z/3', p: 3, b: L.Z3 }
	]);
	const seen = (d: number, p: number) => p > 0 && d % p === 0;
	/** what the lens with prime p (0 for ℚ) shows in degree k */
	function coins(k: number, p: number): Coin[] {
		const free = Array<Coin>(L.Z[k].rank).fill('free');
		const here = L.Z[k].torsion.map((d): Coin => (seen(d, p) ? 'here' : 'gone'));
		const up = k > 0 ? L.Z[k - 1].torsion.filter((d) => seen(d, p)).map((): Coin => 'up') : [];
		return [...free, ...here, ...up];
	}

	// layout: columns ℤ, ℚ, ℤ/2, ℤ/3; the highest degree on top, so "one degree up" is up
	let cw = $state(800);
	const narrow = $derived(cw < 560);
	const W = $derived(narrow ? 400 : 760);
	const colX = $derived(narrow ? [40, 168, 246, 324] : [62, 290, 446, 602]);
	const colW = $derived(narrow ? [120, 72, 72, 72] : [214, 146, 146, 146]);
	const head = 44;
	const rowH = 82;
	const H = $derived(head + (top + 1) * rowH + 6);
	const yOf = (k: number) => head + (top - k) * rowH + rowH / 2;
	const r = $derived(narrow ? 9 : 13);
	/** centres of n coins, two to a row */
	function places(n: number, cx: number, cy: number): [number, number][] {
		const gap = 2 * r + 4;
		const rows = Math.ceil(n / 2);
		return Array.from({ length: n }, (_, i) => {
			const row = Math.floor(i / 2);
			const inRow = row === rows - 1 && n % 2 ? 1 : 2;
			return [cx + ((i % 2) - (inRow - 1) / 2) * gap, cy + (row - (rows - 1) / 2) * gap];
		});
	}
	const coinX = $derived((c: number) => (narrow ? colX[c] + (c ? 25 : colW[0] / 2) : colX[c] + 52));
	/** where coin i of n sits in lens column c, degree k */
	const at = $derived((c: number, k: number, n: number, i: number) => places(n, coinX(c), yOf(k))[i]);

	const primesOf = (d: number) => [2, 3, 5, 7, 11, 13].filter((p) => d % p === 0);
	const note = $derived.by(() => {
		const tors = L.Z.flatMap((g, k) => g.torsion.map((d) => ({ k, d })));
		if (!tors.length) return t('No torsion: all four lenses report the same Betti numbers.', 'تابی در کار نیست: هر چهار عینک عددهای بتیِ یکسانی نشان می‌دهند.');
		return tors
			.map(({ k, d }) => {
				const ps = primesOf(d).map((p) => `\\(${p}\\)`).join(t(' and ', ' و '));
				return t(
					`The \\(\\Z/${d}\\) in \\(H_${k}\\) disappears over \\(\\Q\\). Modulo ${ps} it is seen twice: in \\(H_${k}\\) and again in \\(H_${k + 1}\\).`,
					`جمعوندِ \\(\\Z/${d}\\) در \\(H_${k}\\) روی \\(\\Q\\) ناپدید می‌شود. به پیمانهٔ ${ps} دو بار دیده می‌شود: یک بار در \\(H_${k}\\) و بار دیگر در \\(H_${k + 1}\\).`
				);
			})
			.join(' ');
	});
</script>

{#snippet coin(kind: Coin, x: number, y: number)}
	<circle cx={x} cy={y} {r} class="coin {kind}" />
{/snippet}

<div class="cl">
	<div class="top">
		<Segmented value={id} options={Object.keys(spaces).map((k) => ({ value: k, label: names[k] }))} onchange={(v) => (id = v)} label={t('Choose a space', 'یک فضا انتخاب کنید')} />
	</div>
	<div bind:clientWidth={cw}>
		<svg
			viewBox="0 0 {W} {H}"
			style="max-width:{W}px"
			role="img"
			aria-label={t(`Homology of the space “${names[id]}” with coefficients in the integers, in ℚ, in ℤ/2 and in ℤ/3`, `همولوژیِ «${names[id]}» با ضریب در عددهای صحیح، در ${isolateMath('ℚ')}، در ${isolateMath('ℤ/2')} و در ${isolateMath('ℤ/3')}`)}
		>
			{#each [0, 1, 2, 3] as c (c)}
				<rect x={colX[c]} y="2" width={colW[c]} height={H - 6} rx="10" class="panel" class:whole={c === 0} />
			{/each}
			<SvgTeX x={colX[0] + colW[0] / 2} y={24} tex="\Z" size={20} color="var(--gold-bright)" />
			{#each lenses as lens, c (lens.key)}
				<SvgTeX x={colX[c + 1] + colW[c + 1] / 2} y={24} tex={lens.tex} size={20} color="var(--gold-bright)" />
			{/each}

			{#each L.Z as g, k (k)}
				{@const y = yOf(k)}
				<line x1={0} y1={y - rowH / 2} x2={W} y2={y - rowH / 2} class="rule" />
				<SvgTeX x={narrow ? 18 : 30} {y} tex={`H_${k}`} size={19} color="var(--ink-dim)" w={60} />
				<!-- the whole truth -->
				{@const n = g.rank + g.torsion.length}
				{#each places(n, coinX(0), y - (narrow ? 12 : 0)) as [x, cy], i (i)}
					{@render coin(i < g.rank ? 'free' : 'here', x, cy)}
				{/each}
				<SvgTeX
					x={narrow ? colX[0] + colW[0] / 2 : colX[0] + 96}
					y={narrow ? y + (n ? 23 : 0) : y}
					tex={groupTeX(g)}
					size={narrow ? 17 : 20}
					color="var(--ink-bright)"
					anchor={narrow ? 'middle' : 'start'}
					w={120}
				/>
				<!-- through each lens -->
				{#each lenses as lens, c (lens.key)}
					{@const list = coins(k, lens.p)}
					{@const pos = places(list.length, coinX(c + 1), y)}
					{#each list as kind, i (i)}
						{@render coin(kind, pos[i][0], pos[i][1])}
					{/each}
					<text x={narrow ? colX[c + 1] + colW[c + 1] - 12 : colX[c + 1] + 108} y={y + 8} class="b" class:more={lens.b[k] !== L.Q[k]}>{lens.b[k]}</text>
				{/each}
			{/each}

			<!-- the same torsion, once more one degree up -->
			{#each lenses as lens, c (lens.key)}
				{#each L.Z as g, k (k)}
					{#if k < top && g.torsion.some((d) => seen(d, lens.p))}
						{@const from = coins(k, lens.p)}
						{@const to = coins(k + 1, lens.p)}
						{@const a = at(c + 1, k, from.length, from.indexOf('here'))}
						{@const b = at(c + 1, k + 1, to.length, to.indexOf('up'))}
						<path d="M {a[0]} {a[1] - r - 3} C {a[0]} {a[1] - r - 20} {b[0]} {b[1] + r + 26} {b[0]} {b[1] + r + 6}" class="lift" marker-end="url(#arrow-rose)" />
					{/if}
				{/each}
			{/each}
		</svg>
	</div>
	<ul class="legend">
		<li><i class="free"></i>{t('free part', 'بخش آزاد')}</li>
		<li><i class="here"></i>{t('torsion, in its own degree', 'تاب، در درجهٔ خودش')}</li>
		<li><i class="up"></i>{t('the same torsion, one degree up', 'همان تاب، یک درجه بالاتر')}</li>
		<li><i class="gone"></i>{t('torsion this lens cannot see', 'تابی که این عینک نمی‌بیند')}</li>
	</ul>
	<p class="note">{@html renderMathInText(note)}</p>
</div>

<style>
	.cl {
		padding: 0.8rem 1.1rem 0.9rem;
	}
	.top {
		display: flex;
		justify-content: center;
		margin-bottom: 0.8rem;
	}
	svg {
		direction: ltr;
		display: block;
		width: 100%;
		height: auto;
		margin: 0 auto;
	}
	.panel {
		fill: rgba(255, 255, 255, 0.018);
		stroke: var(--line-faint);
	}
	.panel.whole {
		fill: rgba(216, 178, 110, 0.05);
		stroke: var(--line);
	}
	.rule {
		stroke: var(--line-faint);
	}
	.coin {
		stroke-width: 1.8;
	}
	.coin.free {
		fill: rgba(244, 215, 156, 0.85);
		stroke: var(--gold-pale);
	}
	.coin.here {
		fill: rgba(242, 141, 182, 0.85);
		stroke: #ffd2e4;
	}
	.coin.up {
		fill: rgba(242, 141, 182, 0.14);
		stroke: var(--rose);
	}
	.coin.gone {
		fill: none;
		stroke: var(--ink-ghost);
		stroke-width: 1.4;
		stroke-dasharray: 3 3.4;
	}
	.lift {
		fill: none;
		stroke: var(--rose);
		stroke-width: 1.7;
	}
	.b {
		font-family: 'Inter Variable', var(--font-ui);
		font-size: 22px;
		font-weight: 550;
		text-anchor: middle;
		fill: var(--ink-bright);
	}
	.b.more {
		fill: var(--rose);
		font-weight: 700;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.3rem 1.4rem;
		margin: 0.8rem 0 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-ui);
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		margin: 0;
		padding: 0;
	}
	.legend li::before {
		display: none;
	}
	.legend i {
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 50%;
		border: 1.6px solid transparent;
	}
	.legend .free {
		background: rgba(244, 215, 156, 0.85);
	}
	.legend .here {
		background: rgba(242, 141, 182, 0.85);
	}
	.legend .up {
		border-color: var(--rose);
		background: rgba(242, 141, 182, 0.14);
	}
	.legend .gone {
		border: 1.4px dashed var(--ink-faint);
	}
	.note {
		margin: 0.7rem auto 0;
		max-width: 40rem;
		min-height: 3.2em;
		text-align: center;
		text-wrap: balance;
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
	@container figure (max-width: 30rem) {
		.cl {
			padding: 0.8rem 0.6rem 0.9rem;
		}
	}
</style>
