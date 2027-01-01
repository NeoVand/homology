<script lang="ts">
	// Llamas and animals (from the eighth film): two closed curves, the llamas inside the animals, and a teapot outside. Choose a sentence and try
	// to break it: pick somebody. Who breaks what is worked out in meadow.ts.
	import { asset } from '$app/paths';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { num, t } from '$lib/i18n';
	import { everybody, verdict, type Sentence } from './meadow';
	import ModelCredit from './ModelCredit.svelte';

	const all = $derived(everybody());
	let which = $state<Sentence>('itself');
	/** who has been asked about this sentence, in the order of asking */
	let asked = $state<number[]>([]);
	const last = $derived(asked.length ? all[asked[asked.length - 1]] : null);
	const said = $derived(last && verdict(which, last));
	const broken = $derived(asked.some((i) => verdict(which, all[i]) === 'breaks'));

	function choose(s: Sentence) {
		which = s;
		asked = [];
	}
	function ask(i: number) {
		asked = [...asked.filter((x) => x !== i), i];
	}

	let W = $state(760);
	const narrow = $derived(W < 560);
	const [BW, BH] = $derived(narrow ? [340, 432] : [940, 430]);
	const k = $derived(W / BW);

	/** a closed curve between an ellipse and a rounded box */
	function curve(x: number, y: number, a: number, b: number) {
		const f = (c: number) => Math.sign(c) * Math.abs(c) ** 0.88;
		return (
			'M' +
			Array.from({ length: 180 }, (_, i) => {
				const s = (i * Math.PI) / 90;
				return `${(x + a * f(Math.cos(s))).toFixed(1)} ${(y + b * f(Math.sin(s))).toFixed(1)}`;
			}).join('L') +
			'Z'
		);
	}
	const animals = $derived(narrow ? curve(170, 168, 166, 164) : curve(388, 214, 372, 205));
	const llamas = $derived(narrow ? curve(170, 122, 128, 70) : curve(242, 202, 182, 110));
	const names = $derived(narrow ? { llamas: [170, 166], animals: [64, 356] } : { llamas: [242, 281], animals: [772, 58] });

	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
	const answer = $derived.by(() => {
		if (!last)
			return {
				itself: t('Can you break it? Pick somebody who is a llama and not an animal.', 'می‌توانید نقضش کنید؟ کسی را پیدا کنید که لاما باشد و حیوان نباشد.'),
				converse: t('Now the two sides have changed places. Can you break this one? Pick somebody.', 'حالا جای دو طرف عوض شده است. این یکی را می‌شود نقض کرد؟ روی یکی بزنید.'),
				contrapositive: t('The sides have changed places, and each of them has got a “not”. Can you break it? Pick somebody.', 'جای دو طرف عوض شده و جلوی هر کدام هم یک «نه» آمده است. می‌شود نقضش کرد؟ روی یکی بزنید.')
			}[which];
		const n = last.name;
		const N = cap(n);
		if (which === 'converse')
			return said === 'breaks'
				? t(`${N} is an animal, and it isn’t a llama. So the sentence is false. One is enough.`, `${n} حیوان است و لاما نیست. پس این جمله نادرست است. همین یکی بس است.`)
				: said === 'keeps'
					? t(`${N} is an animal, and a llama, too. That fits. But look at the others.`, `${n} هم حیوان است و هم لاما. با جمله جور است. ولی به بقیه هم نگاه کنید.`)
					: t(`${N} isn’t an animal. This sentence says nothing about it.`, `${n} حیوان نیست. این جمله دربارهٔ آن چیزی نمی‌گوید.`);
		if (which === 'itself')
			return said === 'keeps'
				? t(`${N} is a llama, and an animal, just as promised.`, `${n} لاما است و حیوان هم هست، همان‌طور که جمله قول داده بود.`)
				: t(`${N} isn’t a llama. This sentence only speaks of llamas, so it can’t be broken here.`, `${n} لاما نیست. این جمله فقط دربارهٔ لاماهاست، پس اینجا نمی‌شود نقضش کرد.`);
		return said === 'keeps'
			? t(`${N} isn’t an animal, and it isn’t a llama either, just as promised.`, `${n} حیوان نیست و لاما هم نیست، همان‌طور که جمله قول داده بود.`)
			: t(`${N} is an animal. This sentence only speaks of what isn’t one, so it can’t be broken here.`, `${n} حیوان است. این جمله فقط دربارهٔ چیزهایی است که حیوان نیستند، پس اینجا نمی‌شود نقضش کرد.`);
	});
	const why = $derived(
		!last || which === 'converse'
			? broken
				? t('Whoever stands between the two curves breaks it.', 'هر کس که بینِ دو خط ایستاده باشد نقضش می‌کند.')
				: ''
			: which === 'itself'
				? t('To break it, somebody would have to stand inside the golden curve and outside the blue one. There is no such place.', 'برای نقض کردنش کسی باید داخلِ خطِ طلایی باشد و بیرونِ خطِ آبی. چنین جایی نداریم.')
				: t('To break it, something would have to stand outside the blue curve and inside the golden one. That is the same place as before, and it doesn’t exist.', 'برای نقض کردنش چیزی باید بیرونِ خطِ آبی باشد و داخلِ خطِ طلایی. این همان جای قبلی است، و چنین جایی نداریم.')
	);
	const mark = { keeps: '✓', breaks: '✗', silent: '–' };
</script>

{#snippet sentence()}
	{#if which === 'itself'}
		{#if t('e', 'f') === 'e'}If it’s <b class="gold">a llama</b>, then it’s <b class="blue">an animal</b>.{:else}اگر <b class="gold">لاما</b> باشد، <b class="blue">حیوان</b> است.{/if}
	{:else if which === 'converse'}
		{#if t('e', 'f') === 'e'}If it’s <b class="blue">an animal</b>, then it’s <b class="gold">a llama</b>.{:else}اگر <b class="blue">حیوان</b> باشد، <b class="gold">لاما</b> است.{/if}
	{:else}{#if t('e', 'f') === 'e'}If it <b class="rose">isn’t</b> <b class="blue">an animal</b>, then it <b class="rose">isn’t</b> <b class="gold">a llama</b>.{:else}اگر <b class="blue">حیوان</b> <b class="rose">نباشد</b>، <b class="gold">لاما</b> هم <b class="rose">نیست</b>.{/if}{/if}
{/snippet}

<div class="md" class:narrow>
	<p class="sentence">{@render sentence()}{#if broken}<span class="no ui">{t('false', 'نادرست')}</span>{/if}</p>
	<div class="stage" bind:clientWidth={W} style="height:{BH * k}px">
		<svg viewBox="0 0 {BW} {BH}" aria-hidden="true">
			<path d={animals + llamas} fill-rule="evenodd" class="between" class:on={which === 'converse' && broken} />
			<path d={animals} class="ring blue" />
			<path d={llamas} class="ring gold" />
			<text x={names.llamas[0]} y={names.llamas[1]} class="name gold">{t('llamas', 'لاماها')}</text>
			<text x={names.animals[0]} y={names.animals[1]} class="name blue">{t('animals', 'حیوان‌ها')}</text>
		</svg>
		{#each all as x, i (x.pic)}
			{@const [cx, cy, h] = narrow ? x.narrow : x.wide}
			{@const v = asked.includes(i) ? verdict(which, x) : null}
			<button
				type="button"
				class="one {v ?? ''}"
				class:last={last === x}
				class:dim={last && last !== x}
				style="left:{cx * k}px;top:{cy * k}px;height:{h * k}px"
				aria-label={x.name}
				onclick={() => ask(i)}
			>
				<img src={asset(`/pictures/logic/${x.pic}.webp`)} alt="" draggable="false" loading="lazy" decoding="async" />
				{#if v}<span class="mark" aria-hidden="true">{mark[v]}</span>{/if}
			</button>
		{/each}
	</div>
	<div class="says" aria-live="polite">
		<p>{answer}</p>
		<p class="why">{why}</p>
	</div>
	<Controls>
		<Segmented
			bind:value={() => which, choose}
			label={t('Which sentence', 'کدام جمله')}
			options={[
				{ value: 'itself', label: t('The sentence', 'خودِ جمله') },
				{ value: 'converse', label: t('Its converse', 'عکسِ آن') },
				{ value: 'contrapositive', label: t('Its contrapositive', 'عکس نقیضِ آن') }
			]}
		/>
		<Button variant="subtle" onclick={() => (asked = [])} disabled={!asked.length}>{t('Start again', 'از نو')}</Button>
		<span class="count ui">{t(`${asked.length} of ${all.length} asked`, `از ${num(asked.length)} نفر از ${num(all.length)} نفر پرسیده‌اید`)}</span>
	</Controls>
	<ModelCredit head />
</div>

<style>
	.md {
		padding-top: 1rem;
	}
	.sentence {
		margin: 0 1rem 0.6rem !important;
		text-align: center;
		text-indent: 0;
		font-family: var(--font-elegant);
		font-size: 1.75rem;
		line-height: 1.3;
		color: var(--ink-bright);
	}
	:global(html[lang='fa']) .sentence {
		font-family: var(--font-body);
		font-size: 1.45rem;
	}
	.sentence b {
		font-weight: inherit;
	}
	b.gold {
		color: var(--gold-bright);
	}
	b.blue {
		color: var(--day, var(--blue)) var(--night, #a9c6ff);
	}
	b.rose {
		color: var(--rose);
	}
	.no {
		margin-inline-start: 0.7rem;
		padding: 0.16rem 0.6rem 0.2rem;
		border-radius: 99px;
		border: 1px solid color-mix(in srgb, var(--rose) 60%, transparent);
		background: color-mix(in srgb, var(--rose) 14%, transparent);
		font-size: 0.76rem;
		font-weight: 600;
		vertical-align: 0.22em;
		color: var(--rose);
	}
	.stage {
		position: relative;
		direction: ltr;
		margin: 0 1.2rem;
	}
	.stage svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.ring {
		fill: none;
		stroke-width: 2.6;
	}
	.ring.blue {
		stroke: var(--day, var(--blue)) var(--night, #8fb4ff);
	}
	.ring.gold {
		stroke: var(--gold-bright);
	}
	.narrow .ring {
		stroke-width: 1.9;
	}
	.between {
		fill: color-mix(in srgb, var(--rose) 15%, transparent);
		opacity: 0;
		transition: opacity 0.6s var(--ease);
	}
	.between.on {
		opacity: 1;
	}
	.name {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 30px;
		text-anchor: middle;
	}
	:global(html[lang='fa']) .name {
		font-family: var(--font-body);
		font-style: normal;
		font-size: 24px;
	}
	.narrow .name {
		font-size: 21px;
	}
	:global(html[lang='fa']) .narrow .name {
		font-size: 17px;
	}
	.name.gold {
		fill: var(--gold-bright);
	}
	.name.blue {
		fill: var(--day, var(--blue)) var(--night, #a9c6ff);
	}
	.one {
		position: absolute;
		transform: translate(-50%, -50%);
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		border-radius: 12px;
		-webkit-tap-highlight-color: transparent;
	}
	.one img {
		display: block;
		width: auto;
		height: 100%;
		max-width: none;
		margin: 0;
		border-radius: 0;
		transition: transform 0.3s var(--ease), filter 0.4s var(--ease);
	}
	.one:hover img,
	.one.last img {
		transform: scale(1.1);
	}
	.one.dim img {
		filter: var(--day, saturate(0.75) opacity(0.62)) var(--night, brightness(0.5));
	}
	.one.dim:hover img {
		filter: none;
	}
	.mark {
		position: absolute;
		inset-inline-start: 62%;
		top: 62%;
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		border: 1.5px solid currentColor;
		background: var(--panel-solid);
		font: 700 0.86rem/1 var(--font-ui);
		color: var(--ink-dim);
	}
	.narrow .mark {
		width: 1.2rem;
		height: 1.2rem;
		font-size: 0.7rem;
	}
	.keeps .mark {
		color: var(--teal);
	}
	.breaks .mark {
		color: var(--rose);
	}
	.says {
		max-width: 38rem;
		min-height: 7.1rem;
		margin: 0.9rem auto 0.5rem;
		padding: 0 1.2rem;
		text-align: center;
	}
	.says p {
		margin: 0 0 0.35rem !important;
		text-indent: 0;
		text-wrap: balance;
		line-height: 1.5;
		color: var(--ink-bright);
	}
	.says .why {
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
	.count {
		font-size: 0.76rem;
		color: var(--ink-faint);
	}
	@container figure (max-width: 38rem) {
		.sentence {
			font-size: 1.32rem;
		}
		:global(html[lang='fa']) .sentence {
			font-size: 1.2rem;
		}
		.stage {
			margin-inline: 0.5rem;
		}
		.says {
			min-height: 10.5rem;
		}
	}
</style>
