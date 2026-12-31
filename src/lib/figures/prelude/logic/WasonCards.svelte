<script lang="ts">
	// A version of Wason’s selection task. Rule: “If a card has an even number on
	// one side, then its other side is gold.” Which cards must be turned over? The same promise also comes in the clothes of the rain
	// and the wet street, with the painted cards of the eighth film.
	import { asset } from '$app/paths';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';

	type Face = { kind: 'num'; n: number } | { kind: 'col'; c: 'gold' | 'violet' } | { kind: 'pic'; p: 'rain' | 'clear' | 'wet' | 'dry' };
	interface Card {
		id: string;
		front: Face;
		back: Face;
		must: boolean;
		/** what a screen reader calls the card */
		name: string;
		why: string;
	}
	let dress = $state<'weather' | 'numbers'>('weather');
	const numbers: Card[] = [
		{
			id: '8',
			name: t('card 8', 'کارت ۸'),
			front: { kind: 'num', n: 8 },
			back: { kind: 'col', c: 'gold' },
			must: true,
			why: t(
				'Must turn: 8 is even, so the rule demands gold on the back. If it were violet, the promise would be broken. (This checks \\(P\\Rightarrow Q\\) directly.)',
				'باید برگردد: ۸ زوج است، پس طبق قاعده پشتش باید طلایی باشد. اگر بنفش بود، قول شکسته بود. (با این کارت خودِ \\(P\\Rightarrow Q\\) را امتحان می‌کنیم.)'
			)
		},
		{
			id: '3',
			name: t('card 3', 'کارت ۳'),
			front: { kind: 'num', n: 3 },
			back: { kind: 'col', c: 'violet' },
			must: false,
			why: t(
				'No need: the rule says nothing about odd numbers. Whatever is on the back, nothing can be broken here (vacuous truth).',
				'لازم نیست: قاعده دربارهٔ عددهای فرد چیزی نمی‌گوید. پشتش هر رنگی باشد، قولی شکسته نمی‌شود (به انتفای مقدم).'
			)
		},
		{
			id: 'gold',
			name: t('the gold card', 'کارت طلایی'),
			front: { kind: 'col', c: 'gold' },
			back: { kind: 'num', n: 5 },
			must: false,
			why: t(
				'No need: the rule allows gold backs for any number. Turning it over would test the converse, “gold ⇒ even”, which nobody promised.',
				'لازم نیست: قاعده نمی‌گوید پشتِ کارتِ طلایی چه عددی باید باشد. با برگرداندنش عکسِ قاعده را امتحان می‌کنید، یعنی «اگر طلایی باشد، زوج است»، و چنین قولی را کسی نداده است.'
			)
		},
		{
			id: 'violet',
			name: t('the violet card', 'کارت بنفش'),
			front: { kind: 'col', c: 'violet' },
			back: { kind: 'num', n: 6 },
			must: true,
			why: t(
				'Must turn: if its number is even, the rule is broken. This is the contrapositive, \\(\\neg Q\\Rightarrow\\neg P\\): not gold ⇒ not even. (And here it fails: there is a 6!)',
				'باید برگردد: اگر عددش زوج باشد، قول شکسته است. این همان عکس نقیض، \\(\\neg Q\\Rightarrow\\neg P\\)، است: اگر طلایی نباشد، زوج نیست. (اینجا هم واقعاً شکسته: پشتش ۶ است!)'
			)
		}
	];
	const weather: Card[] = [
		{
			id: 'rain',
			name: t('the card with the rain', 'کارتِ باران'),
			front: { kind: 'pic', p: 'rain' },
			back: { kind: 'pic', p: 'wet' },
			must: true,
			why: t(
				'Must turn: it rained that day. If the street behind it were dry, the promise would be broken. (This checks \\(P\\Rightarrow Q\\) directly.)',
				'باید برگردد: آن روز باران آمده. اگر پشتش خیابانِ خشک بود، قول شکسته بود. (با این کارت خودِ \\(P\\Rightarrow Q\\) را امتحان می‌کنیم.)'
			)
		},
		{
			id: 'clear',
			name: t('the card with the clear sky', 'کارتِ آسمانِ صاف'),
			front: { kind: 'pic', p: 'clear' },
			back: { kind: 'pic', p: 'wet' },
			must: false,
			why: t(
				'No need: the promise is about rainy days. On a clear day the street may be as it likes (vacuous truth). That day the neighbour was washing the car.',
				'لازم نیست: قول دربارهٔ روزهای بارانی است. وقتی هوا صاف است خیابان هر جور باشد قولی شکسته نمی‌شود (به انتفای مقدم). آن روز همسایه ماشینش را می‌شست.'
			)
		},
		{
			id: 'wet',
			name: t('the card with the wet street', 'کارتِ خیابانِ خیس'),
			front: { kind: 'pic', p: 'wet' },
			back: { kind: 'pic', p: 'rain' },
			must: false,
			why: t(
				'No need: rain or no rain, both are fine. Turning it over would test the converse, “wet ⇒ rain”, which nobody promised.',
				'لازم نیست: چه باران آمده باشد چه نه، اشکالی ندارد. با برگرداندنش عکسِ قاعده را امتحان می‌کنید، یعنی «اگر خیس باشد، باران آمده»، و چنین قولی را کسی نداده است.'
			)
		},
		{
			id: 'dry',
			name: t('the card with the dry street', 'کارتِ خیابانِ خشک'),
			front: { kind: 'pic', p: 'dry' },
			back: { kind: 'pic', p: 'clear' },
			must: true,
			why: t(
				'Must turn: if it says rain on the back, the promise is broken. This is the contrapositive, \\(\\neg Q\\Rightarrow\\neg P\\): dry street ⇒ no rain. (Here it was kept.)',
				'باید برگردد: اگر پشتش باران باشد، قول شکسته است. این همان عکس نقیض، \\(\\neg Q\\Rightarrow\\neg P\\)، است: خیابان خشک است، پس باران نیامده. (این بار سرِ قول مانده‌اند.)'
			)
		}
	];
	const cards = $derived(dress === 'weather' ? weather : numbers);

	let chosen = $state<string[]>([]);
	let flipped = $state<string[]>([]);
	let checked = $state(false);

	const correct = $derived(checked && cards.every((c) => chosen.includes(c.id) === c.must));
	/** shown the answer without having chosen anything: nothing to call wrong */
	const given = $derived(checked && chosen.length === 0);
	function toggle(id: string) {
		if (checked) return;
		chosen = chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id];
	}
	function check() {
		checked = true;
		flipped = [...chosen];
	}
	function reveal() {
		checked = true;
		flipped = cards.map((c) => c.id);
	}
	function reset() {
		chosen = [];
		flipped = [];
		checked = false;
	}
</script>

{#snippet face(f: Face)}
	{#if f.kind === 'num'}
		<span class="num">{num(f.n)}</span>
	{:else if f.kind === 'pic'}
		<img src={asset(`/pictures/logic/${f.p}.webp`)} alt="" width="480" height="720" loading="lazy" decoding="async" />
	{:else}
		<span class="swatch {f.c}"></span>
	{/if}
{/snippet}

<div class="ws">
	<p class="rule">
		<span class="k ui">{t('The rule', 'قاعده')}</span>
		{#if dress === 'weather'}
			{t('“When ', '«اگر ')}<span class="p">{t('it rains', 'باران بیاید')}</span>{t(', ', '، ')}<span class="q">{t('the street gets wet', 'خیابان خیس می‌شود')}</span>{t('.”', '.»')}
		{:else}
			{t('“If a card shows an ', '«اگر یک طرفِ کارت ')}<span class="p">{t('even number', 'عدد زوج')}</span>{t(' on one side, then its other side is ', ' باشد، طرفِ دیگرش ')}<span
				class="q">{t('gold', 'طلایی')}</span
			>{t('.”', ' است.»')}
		{/if}
	</p>
	<p class="task ui">
		{#if dress === 'weather'}
			{t('Four days. Each card has the weather on one side and the street on the other. Tap the cards you must turn over to find out whether the promise was kept: no more, no fewer.', 'چهار روز. هر کارت یک طرفش هواست و طرفِ دیگرش خیابان. روی کارت‌هایی بزنید که باید برگردانید تا بفهمید سرِ قول مانده‌اند یا نه؛ نه یکی بیشتر، نه یکی کمتر.')}
		{:else if isFa()}
			هر کارت یک طرفش عدد است و طرفِ دیگرش رنگ. روی کارت‌هایی بزنید که <em>باید</em> برگردانید تا بفهمید قاعده شکسته شده یا نه؛ نه یکی
			بیشتر، نه یکی کمتر.
		{:else}
			Each card has a number on one side and a colour on the other. Tap the cards you <em>must</em> turn over to find out whether the
			rule is being broken: no more, no fewer.
		{/if}
	</p>
	<div class="row">
		{#each cards as c (c.id)}
			{@const isFlipped = flipped.includes(c.id)}
			{@const isChosen = chosen.includes(c.id)}
			<div class="slot">
				<button
					class="card"
					class:tall={dress === 'weather'}
					class:chosen={isChosen}
					class:flipped={isFlipped}
					class:good={checked && (given ? c.must : c.must === isChosen)}
					class:bad={checked && !given && c.must !== isChosen}
					aria-pressed={isChosen}
					aria-label={c.name + (isChosen ? t(', chosen', '، انتخاب شده') : '')}
					onclick={() => toggle(c.id)}
				>
					<span class="inner">
						<span class="side front">{@render face(c.front)}</span>
						<span class="side back">{@render face(c.back)}</span>
					</span>
				</button>
				{#if checked}
					<p class="why">{@html renderMathInText(c.why)}</p>
				{/if}
			</div>
		{/each}
	</div>
	{#if checked}
		<p class="verdict" class:ok={correct || given} aria-live="polite">
			{#if correct}
				{dress === 'weather'
					? t('Well done: the rain and the dry street. Most people take the wet street, and so test the converse instead of the contrapositive.', 'آفرین: باران و خیابانِ خشک. بیشترِ آدم‌ها خیابانِ خیس را برمی‌دارند، یعنی به‌جای عکس نقیض، عکس را امتحان می‌کنند.')
					: t(
							'Well done: the 8 and the violet card. Most people pick the 8 and the gold card, and so test the converse instead of the contrapositive.',
							'آفرین: کارت ۸ و کارت بنفش. بیشترِ آدم‌ها کارت ۸ و کارت طلایی را برمی‌دارند، یعنی به‌جای عکس نقیض، عکس را امتحان می‌کنند.'
						)}
			{:else}
				{given ? '' : t('Not quite. ', 'نه، این نشد. ')}{dress === 'weather'
					? t('Only two cards can break the promise: the rain (if the street behind it is dry) and the dry street (if it rained). The note under each card says why.', 'فقط دو کارت می‌توانند قول را بشکنند: باران (اگر پشتش خیابانِ خشک باشد) و خیابانِ خشک (اگر آن روز باران آمده باشد). زیرِ هر کارت نوشته‌ایم چرا.')
					: t(
							'The cards that can break the rule are the 8 (if its back is violet) and the violet card (if its number is even). The note under each card says why.',
							'فقط دو کارت می‌توانند قاعده را بشکنند: کارت ۸ (اگر پشتش بنفش باشد) و کارت بنفش (اگر عددش زوج باشد). زیرِ هر کارت نوشته‌ایم چرا.'
						)}
			{/if}
		</p>
	{/if}
	<Controls>
		<Segmented bind:value={dress} label={t('The clothes of the promise', 'لباسِ قول')} options={[{ value: 'weather', label: t('Rain and street', 'باران و خیابان') }, { value: 'numbers', label: t('Numbers and colours', 'عدد و رنگ') }]} onchange={reset} />
		{#if !checked}
			<Button variant="gold" onclick={check} disabled={chosen.length === 0}>{t('Turn over my cards', 'کارت‌هایم را برگردان')}</Button>
			<Button variant="subtle" onclick={reveal}>{t('Just show me', 'جواب را نشان بده')}</Button>
		{:else}
			<Button variant="ghost" onclick={reveal}>{t('Turn over all four', 'هر چهار کارت را برگردان')}</Button>
			<Button variant="subtle" onclick={reset}>{t('Try again', 'از نو')}</Button>
		{/if}
	</Controls>
</div>

<style>
	.rule {
		margin: 1.2rem 1rem 0.3rem !important;
		text-align: center;
		font-family: var(--font-elegant);
		font-size: 1.3rem;
		color: var(--ink-bright);
	}
	.k {
		display: block;
		font-size: 0.68rem;
		font-weight: 650;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--gold);
		font-family: var(--font-ui);
	}
	.p {
		color: var(--blue);
	}
	.q {
		color: var(--gold-bright);
	}
	.task {
		margin: 0 1.2rem 0.8rem !important;
		text-align: center;
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	.row {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.8rem;
		padding: 0.4rem 1.2rem 0.8rem;
	}
	@media (max-width: 640px) {
		.row {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.slot {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.card {
		width: 100%;
		max-width: 8.4rem;
		aspect-ratio: 3 / 4;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		perspective: 700px;
	}
	.inner {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		transition: transform 0.7s var(--ease);
		transform-style: preserve-3d;
	}
	.card.flipped .inner {
		transform: rotateY(180deg);
	}
	.side {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		border-radius: 12px;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		background: linear-gradient(160deg, #18213d, #0b1122);
		border: 1.5px solid rgba(216, 178, 110, 0.35);
		box-shadow: 0 10px 30px -14px rgba(0, 0, 0, 0.9);
	}
	.back {
		transform: rotateY(180deg);
	}
	.card.tall {
		aspect-ratio: 2 / 3;
	}
	.side img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 10px;
		margin: 0;
	}
	.card.chosen .side {
		border-color: var(--gold-bright);
		box-shadow:
			0 0 0 3px rgba(242, 208, 143, 0.25),
			0 0 26px -6px rgba(242, 208, 143, 0.8);
	}
	.card.good .side {
		border-color: var(--green);
	}
	.card.bad .side {
		border-color: var(--rose);
	}
	.num {
		font-family: var(--font-display);
		font-size: 2.6rem;
		color: var(--ink-bright);
	}
	.swatch {
		width: 62%;
		height: 62%;
		border-radius: 10px;
	}
	.swatch.gold {
		background: radial-gradient(circle at 35% 30%, var(--day, #ffeec4) var(--night, #fff3d6), var(--day, #d79d35) var(--night, #f2d08f) 45%, var(--day, #8c5d0d) var(--night, #b98c45));
		box-shadow: 0 0 22px rgba(242, 208, 143, 0.5);
	}
	.swatch.violet {
		background: radial-gradient(circle at 35% 30%, var(--day, #d9d1ff) var(--night, #eeeaff), var(--day, #8371ee) var(--night, #a493ff) 45%, var(--day, #4c39b4) var(--night, #5b4bc4));
		box-shadow: 0 0 22px rgba(164, 147, 255, 0.5);
	}
	.why {
		margin: 0 !important;
		font-size: 0.8rem;
		line-height: 1.45;
		color: var(--ink-dim);
		text-align: center;
	}
	.verdict {
		margin: 0.2rem 1.3rem 0.9rem !important;
		text-align: center;
		color: var(--rose);
		font-size: 0.95rem;
	}
	.verdict.ok {
		color: var(--green);
	}
</style>
