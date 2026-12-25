<script lang="ts">
	// Fox colourings: give every arc of a knot diagram a colour, a number mod p,
	// so that at each crossing twice the over-arc equals the sum of the two
	// under-arcs (for p = 3: the three arcs at a crossing are all the same
	// colour or all different). Using more than one colour is possible for the
	// trefoil but never for the unknot, however it is drawn: a first proof that
	// knots exist, by linear algebra over ℤ/p.
	import { both } from '$lib/theme';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { knotById, tangledUnknotFlat } from '$lib/knots/table';
	import { draw, pathOf } from '$lib/knots/draw';
	import { resample } from '$lib/knots/relax';
	import { colouringEquations, isColouring, nullspaceMod } from '$lib/knots/colour';
	import type { V3 } from '$lib/knots/diagram';
	import { plainName } from '$lib/knots/names';
	import { isFa, num, t } from '$lib/i18n';

	const choices = ['3_1', '4_1', '5_1', '5_2', '6_1', '7_1', 'tangle'] as const;
	type Choice = (typeof choices)[number];
	let which = $state<Choice>('3_1');
	let p = $state<3 | 5 | 7>(3);
	let showEq = $state(false);

	const cache = new Map<Choice, ReturnType<typeof draw>>();
	function drawingOf(c: Choice) {
		if (!cache.has(c)) {
			const k = c === 'tangle' ? undefined : knotById.get(c)!;
			// a clean flat drawing where there is one (the tangled unknot as a closed braid with four crossings); else the
			// settled shape, which is stored turned so that its shadow from above is the most legible one
			const comps: V3[][] = !k ? tangledUnknotFlat() : k.flat ? k.flat() : k.build().map((x) => resample(x, 160));
			cache.set(c, draw(comps, 0.13));
		}
		return cache.get(c)!;
	}
	const d = $derived(drawingOf(which));
	const basis = $derived(nullspaceMod(colouringEquations(d, p), p));
	// a closed loop with no undercrossing is one more free colour
	const total = $derived(p ** (basis.length + d.loops.length));

	/** the colouring with coordinates c in the basis of all colourings */
	const combine = (c: number[]) => d.arcs.map((_, i) => basis.reduce((a, b, k) => a + c[k] * b[i], 0) % p);
	// the first colouring shown for a knot: the one that uses the most colours (all alike when there is no other)
	const first = $derived.by(() => {
		let best = d.arcs.map(() => 0);
		for (let m = 0; m < p ** basis.length; m++) {
			const v = combine(basis.map((_, k) => Math.floor(m / p ** k) % p));
			if (new Set(v).size > new Set(best).size) best = v;
		}
		return best;
	});
	let col = $derived(first);
	/** another colouring, at random, with more than one colour if the knot has one */
	function find() {
		if (basis.length < 2) {
			const c = (col[0] + 1) % p;
			col = d.arcs.map(() => c);
			return;
		}
		for (let tries = 0; tries < 80; tries++) {
			const v = combine(basis.map(() => Math.floor(Math.random() * p)));
			if (new Set(v).size > 1 && v.some((x, i) => x !== col[i])) {
				col = v;
				return;
			}
		}
	}

	const palette = [both('#f4d79c'), both('#5fd6cf'), both('#a493ff'), both('#f28db6'), both('#74a9ff'), both('#84d9a2'), both('#f4b55f')];
	const W = 560;
	const H = 380;
	const fit = $derived.by(() => {
		const b = d.box;
		const k = Math.min((W - 90) / (b.maxx - b.minx), (H - 80) / (b.maxy - b.miny));
		return { k, ox: W / 2 - ((b.minx + b.maxx) / 2) * k, oy: H / 2 + ((b.miny + b.maxy) / 2) * k };
	});
	const P = (q: [number, number]) => [fit.ox + q[0] * fit.k, fit.oy - q[1] * fit.k];
	const ok = (n: number) => {
		const c = d.crossings[n];
		return (((2 * (col[c.over] ?? 0) - (col[c.in] ?? 0) - (col[c.out] ?? 0)) % p) + p) % p === 0;
	};
	const broken = $derived(d.crossings.filter((_, n) => !ok(n)).length);
	const used = $derived(new Set(col).size);
	const valid = $derived(col.length === d.arcs.length && isColouring(d, p, col));

	function bump(i: number) {
		col = col.map((c, j) => (j === i ? (c + 1) % p : c));
	}
	const key = (e: KeyboardEvent, i: number) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			bump(i);
		}
	};
	const label = (c: Choice) => (c === 'tangle' ? t('tangled unknot', 'گرهِ بدیهیِ درهم‌پیچیده') : plainName(c));
	const eqTeX = $derived.by(() => {
		const rows = d.crossings.map((c) => {
			const r = new Array(d.arcs.length).fill(0);
			r[c.over] += 2;
			r[c.in] -= 1;
			r[c.out] -= 1;
			return r;
		});
		const body = rows.map((r) => r.join(' & ')).join(' \\\\ ');
		return `\\begin{pmatrix} ${body} \\end{pmatrix}`;
	});
</script>

<div class="ck">
	<svg viewBox="0 0 {W} {H}" role="img" aria-label={t('A knot diagram whose arcs are coloured; each crossing is marked with a tick if its colours obey the rule and a cross if not.', 'نمودار گرهی با کمان‌های رنگ‌شده؛ هر تقاطعی که رنگ‌هایش قاعده را رعایت کنند تیک خورده است و بقیه ضربدر.')}>
		{#each d.arcs as a, i (i)}
			<path d={pathOf(a.pts, false, fit.k, fit.ox, fit.oy)} class="halo" />
			<g
				role="button"
				tabindex="0"
				class="arc"
				aria-label={t(`Arc ${i + 1}, colour ${col[i] ?? 0}; press to change`, `کمان ${num(i + 1)}، رنگ ${num(col[i] ?? 0)}؛ برای عوض کردن بزنید`)}
				onclick={() => bump(i)}
				onkeydown={(e) => key(e, i)}
			>
				<path d={pathOf(a.pts, false, fit.k, fit.ox, fit.oy)} class="hit" />
				<path d={pathOf(a.pts, false, fit.k, fit.ox, fit.oy)} class="line" style="stroke:{palette[col[i] ?? 0]}" />
			</g>
		{/each}
		{#each d.loops as l (l.comp)}
			<path d={pathOf(l.pts, true, fit.k, fit.ox, fit.oy)} class="line" style="stroke:{palette[0]}" />
		{/each}
		{#each d.arcs as a, i (i)}
			{@const [x, y] = P([a.mid[0] - a.dir[1] * 0.2, a.mid[1] + a.dir[0] * 0.2])}
			<text {x} y={y + 4} class="num" style="fill:{palette[col[i] ?? 0]}">{col[i] ?? 0}</text>
		{/each}
		{#each d.crossings as c, n (n)}
			{@const [x, y] = P(c.at)}
			<text {x} y={y + 6} class="mark" class:good={ok(n)}>{ok(n) ? '✓' : '✗'}</text>
		{/each}
	</svg>

	<p class="read ui" aria-live="polite">
		{#if isFa()}
			{#if broken}
				<span class="bad">{broken === 1 ? 'یک تقاطع' : `${num(broken)} تقاطع`} قاعده را رعایت نمی‌کند</span>: دو برابرِ کمان رویی باید به پیمانهٔ {num(p)} با مجموع
				دو کمان زیری برابر باشد.
			{:else if used === 1}
				همهٔ تقاطع‌ها درست‌اند، ولی با یک رنگ جای تعجب نیست.
				{#if basis.length === 1}این نمودار با {num(p)} رنگ <strong>فقط</strong> همان {num(p)} رنگ‌آمیزیِ تک‌رنگ را دارد.{/if}
			{:else}
				<span class="good">یک رنگ‌آمیزی با {num(used)} رنگ.</span> این گره با {num(p)} رنگ روی‌هم {num(total)} رنگ‌آمیزی دارد: {num(p)} تا تک‌رنگ و
				{num(total - p)} تای دیگر.
			{/if}
		{:else if broken}
			<span class="bad">{broken} crossing{broken === 1 ? '' : 's'} break{broken === 1 ? 's' : ''} the rule</span>: twice the over-arc must equal the
			sum of the two under-arcs, mod {p}.
		{:else if used === 1}
			Every crossing checks out, but with a single colour that is no surprise.
			{#if basis.length === 1}With {p} colours this diagram has <strong>only</strong> the {p} one-colour colourings.{/if}
		{:else}
			<span class="good">A colouring with {used} colours.</span> With {p} colours this knot has {total} colourings: {p} with one colour and
			{total - p} more.
		{/if}
	</p>

	{#if showEq}
		<div class="eq">
			<p class="ui small">
				{t(
					`One row per crossing, one column per arc; a colouring is a column of colours that every row turns into a multiple of ${p}:`,
					`برای هر تقاطع یک سطر و برای هر کمان یک ستون؛ رنگ‌آمیزی ستونی از رنگ‌هاست که هر سطر آن را به مضربی از ${num(p)} تبدیل کند:`
				)}
			</p>
			<TeX tex={eqTeX} display />
			<p class="ui small">
				{#if isFa()}
					جواب‌هایش فضایی با بُعد {num(basis.length)} روی <TeX tex={`\\Z/${p}`} /> می‌سازند، پس <TeX tex={`${p}^{${basis.length}} = ${total}`} /> رنگ‌آمیزی هست.
				{:else}
					Its solutions form a space of dimension {basis.length} over ℤ/{p}, so there are {p}<sup>{basis.length}</sup> = {total} colourings.
				{/if}
			</p>
		</div>
	{/if}

	<div class="ctl ui">
		<div class="chips" role="radiogroup" aria-label={t('Which knot', 'کدام گره')}>
			{#each choices as c (c)}
				<button role="radio" aria-checked={which === c} class:on={which === c} onclick={() => (which = c)}>{label(c)}</button>
			{/each}
		</div>
		<div class="row">
			<Segmented
				bind:value={p}
				label={t('Number of colours', 'تعداد رنگ‌ها')}
				options={[
					{ value: 3, label: t('3 colours', '۳ رنگ') },
					{ value: 5, label: t('5 colours', '۵ رنگ') },
					{ value: 7, label: t('7 colours', '۷ رنگ') }
				]}
			/>
			<Button onclick={find}>{t('Find a colouring', 'یک رنگ‌آمیزی پیدا کنید')}</Button>
			<Button active={showEq} onclick={() => (showEq = !showEq)}>{t('Equations', 'معادله‌ها')}</Button>
		</div>
	</div>
	{#if valid && used > 1}<span class="sr-only">{t('valid', 'معتبر')}</span>{/if}
</div>

<style>
	.ck {
		display: grid;
	}
	svg {
		width: 100%;
		max-height: 400px;
		display: block;
	}
	.halo {
		fill: none;
		stroke: #070b15;
		stroke-width: 13;
		stroke-linecap: round;
	}
	.arc {
		cursor: pointer;
		outline: none;
	}
	.hit {
		fill: none;
		stroke: transparent;
		stroke-width: 22;
	}
	.line {
		fill: none;
		stroke-width: 6;
		stroke-linecap: round;
		transition: stroke 0.2s;
	}
	.arc:hover .line,
	.arc:focus-visible .line {
		stroke-width: 8;
	}
	.num {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 700;
		paint-order: stroke;
		stroke: #070b15;
		stroke-width: 5px;
		pointer-events: none;
	}
	.mark {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 17px;
		font-weight: 700;
		fill: var(--rose);
		paint-order: stroke;
		stroke: #070b15;
		stroke-width: 5px;
		pointer-events: none;
	}
	.mark.good {
		fill: var(--green);
	}
	/* the drawing is scaled down on a phone, its numbers less */
	@media (max-width: 560px) {
		.num {
			font-size: 20px;
		}
		.mark {
			font-size: 22px;
		}
	}
	.read {
		margin: 0.2rem 1.1rem 0.4rem;
		min-height: 2.8em;
		text-align: center;
		font-size: 0.86rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	.good {
		color: #c5f0d4;
	}
	.bad {
		color: var(--rose);
	}
	.eq {
		margin: 0 1rem 0.5rem;
		text-align: center;
		overflow-x: auto;
	}
	.small {
		font-size: 0.78rem;
		color: var(--ink-faint);
		margin: 0.2rem 0;
	}
	.ctl {
		display: grid;
		gap: 0.5rem;
		justify-items: center;
		padding: 0.2rem 0.8rem 0.9rem;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35rem;
	}
	.chips button {
		font: inherit;
		font-size: 0.8rem;
		padding: 0.28rem 0.65rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		background: rgba(255, 255, 255, 0.02);
		color: var(--ink-dim);
		cursor: pointer;
	}
	.chips button.on {
		color: var(--gold-bright);
		border-color: var(--line-strong);
		background: rgba(216, 178, 110, 0.12);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		justify-content: center;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
</style>
