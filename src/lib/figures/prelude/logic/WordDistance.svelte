<script lang="ts">
	// How far is it from a lemma to a llama? Count the places where the two words differ. A third word is a detour, and a detour
	// is never shorter. From the eighth film.
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { differ, letters } from './words';

	const MAX = 9;
	/** two words, and one for the detour */
	const sets: [string, string, string][] = isFa()
		? [
				['کتاب', 'کباب', 'حساب'],
				['زمین', 'زمان', 'جهان']
			]
		: [
				['lemma', 'llama', 'comma'],
				['chain', 'cycle', 'chair']
			];

	let k = $state(0);
	let a = $state(sets[0][0]);
	let b = $state(sets[0][1]);
	let c = $state(sets[0][2]);
	let detour = $state(false);

	const ab = $derived(differ(a, b));
	const ac = $derived(differ(a, c));
	const cb = $derived(differ(c, b));
	const empty = $derived(!a.trim() || !b.trim());

	function another() {
		k = (k + 1) % sets.length;
		[a, b, c] = sets[k];
	}
	const marks = (w: 'a' | 'b' | 'c'): Set<number> => (detour ? (w === 'a' ? new Set(ac ?? []) : w === 'b' ? new Set(cb ?? []) : new Set()) : new Set(w === 'c' ? [] : (ab ?? [])));
</script>

{#snippet row(word: string, which: 'a' | 'b' | 'c')}
	{@const m = marks(which)}
	<div class="tiles" aria-hidden="true">
		{#each letters(word).slice(0, MAX) as ch, i (i)}
			<span class="tile" class:diff={m.has(i)} class:via={which === 'c'}>{ch}</span>
		{/each}
	</div>
{/snippet}

{#snippet gap(d: number[] | null)}
	<div class="gap" aria-hidden="true">
		{#if d}<span class="n">{num(d.length)}</span>{:else}<span class="no">?</span>{/if}
	</div>
{/snippet}

<div class="wd">
	{@render row(a, 'a')}
	{#if detour}
		{@render gap(ac)}
		{@render row(c, 'c')}
		{@render gap(cb)}
	{:else}
		{@render gap(ab)}
	{/if}
	{@render row(b, 'b')}

	<p class="says" aria-live="polite">
		{#if empty}
			{t('Type two words.', 'دو کلمه بنویسید.')}
		{:else if !ab || (detour && (!ac || !cb))}
			{t('Only words of the same length can be compared like this.', 'فقط کلمه‌هایی را می‌شود این‌طور مقایسه کرد که تعدادِ حرف‌هایشان یکی باشد.')}
		{:else if detour}
			{#if isFa()}
				مستقیم: {num(ab.length)}. از راهِ «{c}»: {num(ac!.length)} و {num(cb!.length)}، روی هم {num(ac!.length + cb!.length)}.
				{ab.length < ac!.length + cb!.length ? 'دور زدن راه را کوتاه‌تر نکرد.' : 'این بار سرِ راه بود: نه کوتاه‌تر شد، نه بلندتر.'}
			{:else}
				Straight across: {ab.length}. By way of “{c}”: {ac!.length} and {cb!.length}, together {ac!.length + cb!.length}.
				{ab.length < ac!.length + cb!.length ? 'The detour is longer.' : 'This time the third word lies on the way: no longer, and no shorter.'}
			{/if}
		{:else if ab.length === 0}
			{t('No difference at all: distance zero, because it is the same word.', 'هیچ فرقی ندارند: فاصله صفر است، چون هر دو یک کلمه‌اند.')}
		{:else if isFa()}
			از «{a}» تا «{b}»: {num(ab.length)}. برگشتش هم همین‌قدر است.
		{:else}
			From “{a}” to “{b}” it is {ab.length}. And back again it is just as far.
		{/if}
	</p>

	<div class="in ui">
		<label>{t('from', 'از')} <input bind:value={a} maxlength={MAX} spellcheck="false" autocomplete="off" autocapitalize="off" /></label>
		{#if detour}<label>{t('by way of', 'از راهِ')} <input bind:value={c} maxlength={MAX} spellcheck="false" autocomplete="off" autocapitalize="off" /></label>{/if}
		<label>{t('to', 'تا')} <input bind:value={b} maxlength={MAX} spellcheck="false" autocomplete="off" autocapitalize="off" /></label>
	</div>
	<Controls>
		<Button variant="gold" onclick={() => (detour = !detour)}>{detour ? t('Go straight', 'مستقیم برو') : t('Go by way of a third word', 'از راهِ یک کلمهٔ سوم برو')}</Button>
		<Button variant="ghost" onclick={another}>{t('Other words', 'کلمه‌های دیگر')}</Button>
	</Controls>
</div>

<style>
	.wd {
		padding: 1.3rem 1rem 0;
	}
	.tiles {
		display: flex;
		justify-content: center;
		gap: 0.45rem;
	}
	.tile {
		display: grid;
		place-items: center;
		width: clamp(2rem, 9vw, 3.4rem);
		aspect-ratio: 5 / 6;
		border-radius: 9px;
		font-family: var(--font-elegant);
		font-size: clamp(1.5rem, 6.4vw, 2.4rem);
		line-height: 1;
		padding-bottom: 0.12em;
		color: var(--ink-bright);
		background: linear-gradient(160deg, var(--day, #fffdf8) var(--night, #18213d), var(--day, #f3eddf) var(--night, #0b1122));
		border: 1.5px solid var(--day, rgba(150, 112, 40, 0.32)) var(--night, rgba(216, 178, 110, 0.3));
		transition:
			border-color 0.35s,
			box-shadow 0.35s,
			color 0.35s;
	}
	.tile.via {
		border-style: dashed;
	}
	.tile.diff {
		color: var(--rose);
		border-color: var(--rose);
		box-shadow: 0 0 16px -5px var(--rose);
	}
	.gap {
		display: grid;
		place-items: center;
		height: 3rem;
	}
	.n,
	.no {
		font-family: var(--font-display);
		font-size: 1.7rem;
		line-height: 1;
		color: var(--gold-bright);
	}
	.no {
		color: var(--ink-faint);
	}
	.says {
		margin: 1rem 1rem 0.6rem !important;
		min-height: 3.2em;
		text-align: center;
		font-size: 0.98rem;
		color: var(--ink-dim);
	}
	.in {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem 1.1rem;
		padding-bottom: 0.9rem;
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	.in label {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}
	input {
		width: 7.6rem;
		padding: 0.34rem 0.6rem;
		border-radius: 8px;
		border: 1px solid var(--day, rgba(120, 90, 30, 0.3)) var(--night, rgba(216, 178, 110, 0.26));
		background: var(--day, #fffdf8) var(--night, rgba(8, 13, 28, 0.7));
		color: var(--ink-bright);
		font: inherit;
		font-size: 0.95rem;
		text-align: center;
	}
	input:focus-visible {
		outline: 2px solid var(--gold);
		outline-offset: 1px;
	}
</style>
