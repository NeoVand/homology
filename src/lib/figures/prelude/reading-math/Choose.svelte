<script lang="ts">
	// What the tall brackets count (from the seventh film): in how many ways can one choose two of six candles? Candle by candle, 5 + 4 + 3 + 2 + 1.
	// And four of them? Whoever chooses four leaves two behind, so there is one group of four for every pair. The fifteen small cakes stand in the
	// same places both times, one for each pair, and that is the whole reason.
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { linear } from 'svelte/easing';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import CakeTop, { type Line } from './CakeTop.svelte';
	import { candles, cuts, on, without } from './cake';

	const N = 6;
	const angles = candles(N);
	/** the fifteen pairs: first those of the first candle, then the new ones of the second, and so on */
	const PAIRS = cuts(N);
	/** after each candle, how many pairs there are in all: 0, 5, 9, 12, 14, 15 */
	const SO_FAR = Array.from({ length: N }, (_, i) => PAIRS.filter(([a]) => a < i).length);

	type View = 'two' | 'four';
	let view = $state<View>('two');
	/** choosing two: 0 is the question, then the candles one after the other, and at the end everything */
	let step = $state(0);
	/** choosing four: which pair stays behind */
	let away = $state(0);
	/** one pair that the reader has pointed out */
	let one = $state(-1);
	/** how many pairs are there; they come one after the other */
	const shown = new Tween(0, { easing: linear });
	const many = $derived(Math.round(shown.current));

	function go(v: number) {
		const [from, to] = [v > step ? SO_FAR[Math.max(0, Math.min(v, N) - 1)] : SO_FAR[Math.min(v, N - 1)], SO_FAR[Math.min(v, N - 1)]];
		step = v;
		one = -1;
		shown.set(from, { duration: 0 });
		shown.set(to, { duration: prefersReducedMotion.current ? 0 : 330 * (to - from), delay: from < to ? 200 : 0 });
	}
	function look(v: View) {
		view = v;
		one = -1;
		if (v === 'two') go(step);
	}

	/** the candle whose turn it is */
	const turn = $derived(view === 'two' && step > 0 && step < N ? step - 1 : -1);
	const gone = $derived(PAIRS[away]);
	const four = $derived(without(N, gone));
	const pair = $derived(one >= 0 ? PAIRS[one] : null);

	const lines = $derived(
		PAIRS.flatMap(([i, j], k): Line[] => {
			if (view === 'four') return four.includes(i) && four.includes(j) ? [{ i, j, teal: true }] : [];
			if (k >= many) return [];
			return [{ i, j, off: one >= 0 ? k !== one : turn >= 0 && i !== turn, strong: k === one }];
		})
	);
	const flames = $derived(
		angles.map((_, i) => {
			const label = t(`candle ${i + 1}`, `شمعِ ${num(i + 1)}`);
			if (view === 'four') return { burns: !gone.includes(i), mark: gone.includes(i) ? ('rose' as const) : ('teal' as const), pressed: !gone.includes(i), label };
			if (pair) return { burns: pair.includes(i), mark: pair.includes(i) ? ('gold' as const) : undefined, label };
			return { burns: turn < 0 || i >= turn, mark: i === turn ? ('gold' as const) : undefined, label };
		})
	);
	/** a candle that one taps stays behind, and the one that has been away for longer comes back */
	let last = $state(1);
	function tap(i: number) {
		if (gone.includes(i)) return;
		const stays = gone[last];
		away = PAIRS.findIndex(([a, b]) => a === Math.min(i, stays) && b === Math.max(i, stays));
		last = PAIRS[away].indexOf(i);
	}
	function cell(k: number) {
		if (view === 'four') away = k;
		else if (k < many) one = one === k ? -1 : k;
	}

	// the small cakes
	const dots = angles.map(on).map(([x, y]) => [20 + 13.2 * x, 20 - 13.2 * y]);
	const line = (list: readonly number[]) => 'M' + list.map((i) => dots[i].map((v) => v.toFixed(1)).join(' ')).join('L');
	const COLUMNS = Array.from({ length: N - 1 }, (_, a) => ({ a, cells: PAIRS.map((p, k) => ({ p, k })).filter((c) => c.p[0] === a) }));

	const NEW = $derived([
		t('It can go with each of the five others.', 'با هر کدام از پنج شمعِ دیگر جفت می‌شود.'),
		t('Four are left that are new. The pair with the first candle we have already.', 'چهار جفتِ تازه می‌ماند. جفتش با شمعِ اول را داریم.'),
		t('Three new ones.', 'سه جفتِ تازه.'),
		t('Two new ones.', 'دو جفتِ تازه.'),
		t('One new one. The last candle has been paired with everybody.', 'یک جفتِ تازه. شمعِ آخر هم دیگر با همه جفت شده است.')
	]);
	const WHO = $derived([t('The first candle.', 'شمعِ اول.'), t('The second candle.', 'شمعِ دوم.'), t('The third.', 'شمعِ سوم.'), t('The fourth.', 'شمعِ چهارم.'), t('The fifth.', 'شمعِ پنجم.')]);
	const says = $derived.by(() => {
		if (view === 'four') return t(`Two candles stay behind, and four are chosen. This is group ${away + 1} of ${PAIRS.length}: one for every pair that can stay behind.`, `دو شمع کنار می‌مانند و چهار تا انتخاب می‌شوند. این گروهِ ${num(away + 1)} از ${num(PAIRS.length)} است: برای هر جفتی که کنار بماند یکی.`);
		if (one >= 0) return t(`Pair ${one + 1} of ${PAIRS.length}.`, `جفتِ ${num(one + 1)} از ${num(PAIRS.length)}.`);
		if (!step) return t('In how many ways can you choose two of the six candles? Guess, then take them one after the other.', 'به چند راه می‌شود از این شش شمع دو تا انتخاب کرد؟ حدس بزنید، بعد یکی‌یکی جلو بروید.');
		if (step === N) return t('Fifteen pairs. It is the same as when six people all shake hands.', 'پانزده جفت. درست مثلِ وقتی که شش نفر همه با هم دست بدهند.');
		return `${WHO[turn]} ${NEW[turn]}`;
	});
	const eq = $derived(
		view === 'four' ? '\\bdy{\\binom{6}{4}} = \\cyc{\\binom{6}{2}} = 15' : step === N ? '\\cyc{\\binom{6}{2}} = 5+4+3+2+1 = 15' : '\\cyc{\\binom{6}{2}} = \\mathord{?}'
	);
</script>

<div class="choose">
	<div class="stage">
		<CakeTop
			uid="ch"
			{angles}
			label={view === 'four'
				? t('A round cake from above with six candles. Four of them burn and are joined by lines, two have gone out.', 'کیکِ گردی از بالا با شش شمع. چهار شمع روشن‌اند و با خط به هم وصل شده‌اند، دو شمع خاموش‌اند.')
				: t(`A round cake from above with six candles and ${many} lines, one for every pair so far`, `کیکِ گردی از بالا با شش شمع و ${num(many)} خط، برای هر جفت یکی`)}
			{lines}
			candles={flames}
			onpick={view === 'four' ? tap : undefined}
		>
			{#snippet under()}<circle cx="200" cy="199.6" r="149" class="dim" />{/snippet}
		</CakeTop>
		<div class="side">
			<div class="stairs" class:four={view === 'four'} role="group" aria-label={view === 'four' ? t('Fifteen groups of four, one for every pair that stays behind', 'پانزده گروهِ چهارتایی، برای هر جفتی که کنار می‌ماند یکی') : t('The pairs, candle by candle', 'جفت‌ها، شمع به شمع')}>
				{#each COLUMNS as { a, cells } (a)}
					{@const come = view === 'four' || many > SO_FAR[a]}
					<div class="col">
						<div class="count" class:on={come} class:now={a === turn} aria-hidden="true">
							{#if a}<i>+</i>{/if}<b>{num(cells.length)}</b>
						</div>
						{#each cells as { p, k } (k)}
							{@const here = view === 'four' ? k === away : k === one}
							{@const there = view === 'four' || k < many}
							<button
								type="button"
								class:here
								class:there
								class:new={view === 'two' && p[0] === turn}
								disabled={!there}
								aria-pressed={here}
								aria-label={view === 'four'
									? t(`candles ${p[0] + 1} and ${p[1] + 1} stay behind`, `شمعِ ${num(p[0] + 1)} و ${num(p[1] + 1)} کنار می‌مانند`)
									: t(`candles ${p[0] + 1} and ${p[1] + 1}`, `شمعِ ${num(p[0] + 1)} و ${num(p[1] + 1)}`)}
								onclick={() => cell(k)}
							>
								<svg viewBox="0 0 40 40" aria-hidden="true">
									{#if view === 'four'}
										<path d="{line(without(N, p))}Z" class="group" />
										{#each dots as [x, y], i (i)}<circle cx={x} cy={y} r={p.includes(i) ? 2.6 : 2.3} class={p.includes(i) ? 'out' : 'in'} />{/each}
									{:else}
										{#if there}<path d={line(p)} class="pair" />{/if}
										{#each dots as [x, y], i (i)}<circle cx={x} cy={y} r={there && p.includes(i) ? 2.8 : 1.5} class={there && p.includes(i) ? 'both' : 'rest'} />{/each}
									{/if}
								</svg>
							</button>
						{/each}
					</div>
				{/each}
			</div>
			<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
			<p class="says" aria-live="polite">{says}</p>
		</div>
	</div>
	<Controls>
		<Segmented
			bind:value={() => view, look}
			label={t('What to choose', 'چه انتخاب کنیم')}
			options={[
				{ value: 'two', label: t('Choose two', 'دو تا انتخاب کنید') },
				{ value: 'four', label: t('Choose four', 'چهار تا انتخاب کنید') }
			]}
		/>
		{#if view === 'two'}
			<StepControls bind:step={() => step, go} count={N + 1} interval={2900} />
		{:else}
			<StepControls bind:step={() => away, (v) => (away = v)} count={PAIRS.length} interval={1300} />
		{/if}
	</Controls>
</div>

<style>
	.stage {
		display: grid;
		grid-template-columns: minmax(0, 24.5rem) minmax(0, 23rem);
		justify-content: center;
		align-items: center;
		gap: 1.4rem;
		padding: 0.9rem 1.2rem 0.6rem;
	}
	/* same by day */
	.dim {
		fill: rgba(7, 5, 26, 0.3);
	}
	/* /same by day */
	.side {
		min-width: 0;
	}
	/* one small cake for every pair, in the order in which they come */
	.stairs {
		direction: ltr;
		display: grid;
		grid-template-columns: repeat(5, 2.9rem);
		justify-content: center;
		column-gap: 0.7rem;
		min-height: 17.6rem;
	}
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
	}
	.count {
		position: relative;
		height: 2.3rem;
		font-family: var(--font-elegant);
		font-size: 1.75rem;
		font-weight: 600;
		line-height: 2.3rem;
		color: var(--ink-bright);
		opacity: 0;
		transition: opacity 0.35s var(--ease);
	}
	.count.on {
		opacity: 1;
	}
	.count.now b {
		color: var(--gold-bright);
	}
	.count b {
		font-weight: 600;
		transition: color 0.35s var(--ease);
	}
	.count i {
		position: absolute;
		right: calc(100% + 0.72rem);
		font-family: 'KaTeX_Main', serif;
		font-size: 1.2rem;
		font-style: normal;
		font-weight: 400;
		color: var(--ink-faint);
	}
	.stairs button {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 1px solid var(--line-faint);
		border-radius: 9px;
		background: none;
		transition:
			background-color 0.25s var(--ease),
			border-color 0.25s var(--ease),
			opacity 0.25s var(--ease);
	}
	.stairs button:disabled {
		opacity: 0.55;
	}
	.stairs button.there {
		cursor: pointer;
		border-color: var(--line);
	}
	.stairs button.there:hover {
		border-color: var(--gold);
	}
	.stairs.four button:hover {
		border-color: var(--teal);
	}
	.stairs button.new.there {
		border-color: color-mix(in srgb, var(--gold) 60%, transparent);
	}
	.stairs button.here {
		background: color-mix(in srgb, var(--gold) 16%, transparent);
		border-color: var(--gold);
	}
	.stairs.four button.here {
		background: color-mix(in srgb, var(--teal) 16%, transparent);
		border-color: var(--teal);
	}
	.stairs svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.pair {
		fill: none;
		stroke: var(--gold);
		stroke-width: 1.9;
		stroke-linecap: round;
	}
	.both {
		fill: var(--gold-bright);
	}
	.rest {
		fill: var(--ink-faint);
	}
	.group {
		fill: color-mix(in srgb, var(--teal) 30%, transparent);
		stroke: var(--teal);
		stroke-width: 1.4;
		stroke-linejoin: round;
	}
	.in {
		fill: var(--teal);
	}
	.out {
		fill: none;
		stroke: var(--rose);
		stroke-width: 1.5;
	}
	.eq {
		margin-top: 0.7rem;
		text-align: center;
		font-size: 1.06rem;
		white-space: nowrap;
		color: var(--ink-bright);
	}
	.says {
		min-height: 5em;
		margin: 0.6rem 0 0 !important;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		font-size: 0.97rem;
		line-height: 1.6;
		color: var(--ink-dim);
	}
	@container figure (max-width: 38rem) {
		.stage {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.4rem;
			padding: 0.7rem 0.7rem 0.4rem;
		}
		/* so that the cake can still be seen when one goes on to the next candle */
		.stage > :global(.pic) {
			width: min(100%, 18.5rem);
		}
		.stairs {
			margin-top: 0.4rem;
		}
		.eq {
			margin-top: 0.5rem;
			font-size: 1rem;
		}
	}
</style>
