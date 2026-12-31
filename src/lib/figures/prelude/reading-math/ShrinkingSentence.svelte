<script lang="ts">
	// One sentence shrinks for eight hundred years (from the seventh film): al-Khwarizmi's riddle in words, the page of every symbol that is born
	// on the way, the formula of today; then the words are put back, and last comes his own drawing, beside the same in tiles.
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fade } from 'svelte/transition';
	import Paper from './Paper.svelte';
	import { hand, ET } from './et';

	const BACK = 6;
	const DRAWN = 7;
	let step = $state(0);
	const soft = $derived({ duration: prefersReducedMotion.current ? 0 : 420 });

	/** the five parts of the sentence: the words, the sign, and the step at which the one becomes the other */
	const parts = $derived([
		{ word: t('A square', 'یک مربع'), sign: 'x^2', at: 5, back: t('something times itself', 'چیزی ضرب در خودش') },
		{ word: t('and', 'و'), sign: '+', at: 1, back: t('plus', 'به‌علاوهٔ') },
		{ word: t('ten of its roots', 'ده ریشهٔ آن'), sign: '10x', at: 5, back: t('ten times the same', 'ده برابرِ همان') },
		{ word: t('are equal to', 'برابر است با'), sign: '=', at: 3, back: t('makes', 'می‌شود') },
		{ word: t('thirty-nine', 'سی‌ونه'), sign: '39', at: 5, back: t('thirty-nine', 'سی‌ونه') }
	]);
	let ww = $state<number[]>([]);
	let sw = $state<number[]>([]);
	/** in Persian the sentence runs from right to left until it has become a formula, as it did in Baghdad */
	const turned = $derived(isFa() && step < 5);

	const PAGE = [1240, 540] as const;
	const pages = $derived([
		{
			step: 0,
			src: 'khwarizmi',
			year: t('c. 820', 'حدود ۸۲۰'),
			short: '820',
			size: [300, 463] as const,
			alt: t('A page of al-Khwarizmi’s algebra in Arabic, without a single symbol', 'صفحه‌ای از کتابِ جبرِ خوارزمی به عربی، بدون هیچ نمادی'),
			marks: [{ at: [68.2, 7.8, 86.4, 19.7] as const }]
		},
		{
			step: 2,
			src: 'widmann',
			year: num(1489),
			short: '1489',
			size: [300, 490] as const,
			alt: t('A page of Widmann’s arithmetic with the first printed plus and minus signs', 'صفحه‌ای از کتابِ حسابِ ویدمان با اولین علامت‌های چاپیِ جمع و تفریق'),
			marks: [0, 2, 4, 5].map((r) => ({ at: [33.7, 5.4 + 13.24 * r, 39.9, 15.4 + 13.24 * r] as const }))
		},
		{
			step: 3,
			src: 'recorde',
			year: num(1557),
			short: '1557',
			size: [300, 451] as const,
			alt: t('The page on which Robert Recorde introduces the equals sign', 'صفحه‌ای که رابرت رکورد علامتِ مساوی را در آن معرفی می‌کند'),
			marks: [{ at: [16.2, 49.3, 30.2, 58.9] as const }, { at: [31.9, 49.3, 91.8, 58.9] as const }, { at: [6.9, 59.1, 19.5, 68.3] as const }]
		},
		{
			step: 4,
			src: 'viete',
			year: num(1591),
			short: '1591',
			size: [300, 429] as const,
			alt: t('Lines by François Viète: Si A quad. + B 2 in A, æquetur Z plano. A + B esto E. Igitur E quad., æquabitur Z plano + B quad.', 'چند خط از فرانسوا ویِت به لاتین، با حرف‌های A و B و Z و E به‌جای عددها'),
			marks: [{ at: [12.6, 34, 17, 46] as const }, { at: [35.2, 34, 39.3, 46] as const }, { at: [48.4, 34, 52.7, 46] as const }, { at: [73.4, 34, 78, 46] as const }]
		},
		{
			step: 5,
			src: 'descartes',
			year: num(1637),
			short: '1637',
			size: [300, 426] as const,
			alt: t('Lines from the Geometry of Descartes: z squared, then his own sign for equal, then az plus bb', 'چند خط از هندسهٔ دکارت: زِد به توان دو، بعد علامتی که خودش برای مساوی داشت، بعد az به‌علاوهٔ bb'),
			marks: [{ at: [33.5, 28.6, 39.4, 41.2] as const }, { at: [50.3, 28.6, 54.3, 41.2] as const }]
		}
	]);
	const page = $derived(pages.find((p) => p.step === step));

	const heads = $derived([
		{ year: pages[0].year, who: t('Baghdad · al-Khwarizmi', 'بغداد · خوارزمی') },
		{ year: '', who: t('Anywhere people write Latin', 'هر جا که به لاتین می‌نویسند') },
		{ year: pages[1].year, who: t('Leipzig · Johannes Widmann', 'لایپزیگ · یوهانس ویدمان') },
		{ year: pages[2].year, who: t('London · Robert Recorde', 'لندن · رابرت رکورد') },
		{ year: pages[3].year, who: t('Tours · François Viète', 'تور · فرانسوا ویِت') },
		{ year: pages[4].year, who: t('Leiden · René Descartes', 'لیدن · رنه دکارت') },
		{ year: t('Today', 'امروز'), who: t('The way back', 'راهِ برگشت') },
		{ year: pages[0].year, who: t('Baghdad · his own drawing', 'بغداد · طرحِ خودِ خوارزمی') }
	]);
	const says = $derived([
		t('Everything is written out in words, even the numbers. The marked ones say “thirty-nine”. (This is his Arabic text as it was printed in London in 1831.)', 'همه چیز را با کلمه نوشته‌اند، حتی عددها را. آنکه رنگ شده می‌گوید «سی‌ونه». (متنِ عربیِ خودِ اوست، آن‌طور که در سال ۱۸۳۱ در لندن چاپ شد.)'),
		t('In Latin, “and” is *et*. Write it all day long, and you get faster and faster, until only a cross is left. That is most likely where our plus sign comes from.', '«و» به لاتین می‌شود \u2066et\u2069. اگر مجبور باشید از صبح تا شب بنویسیدش، دستتان تندتر و تندتر می‌شود تا آخرش فقط یک ضربدرِ ایستاده می‌ماند. علامتِ جمع به احتمالِ زیاد از همین‌جا آمده است.'),
		t('The first printed plus, in a book for merchants. \\(4+5\\) is a chest that weighs five pounds more than four hundredweight, and the long stroke below it stands for one that weighs too little. (This copy was printed in 1526.)', 'اولین علامتِ جمعی که چاپ شد، در کتابی برای بازرگان‌ها. \\(4+5\\) یعنی صندوقی که از چهار بارِ صدپوندی پنج پوند سنگین‌تر است، و خطِ درازِ زیرش مالِ صندوقی است که کم دارد. (این نسخه چاپِ ۱۵۲۶ است.)'),
		t('He has had enough of writing “is equal to”, and sets a pair of parallel lines instead, “because no two things can be more equal”.', 'از نوشتنِ «برابر است با» خسته شده و به‌جایش دو خطِ موازی می‌گذارد، «چون هیچ دو چیزی نمی‌توانند از این برابرتر باشند».'),
		t('Now there are letters for numbers. What is wanted gets a vowel, \\(A\\), and what is given gets a consonant, \\(B\\) and \\(Z\\). Put \\(5\\) for \\(B\\) and \\(39\\) for \\(Z\\), and the first line is our sentence again. (His lines, set anew from the edition of 1646.)', 'حالا به‌جای عدد حرف داریم. آنچه دنبالش می‌گردیم حرفِ صدادار می‌گیرد، \\(A\\)، و آنچه داریم حرفِ بی‌صدا، \\(B\\) و \\(Z\\). به‌جای \\(B\\) بگذارید \\(5\\) و به‌جای \\(Z\\) بگذارید \\(39\\)، و خطِ اول باز همان جملهٔ ماست. (خط‌های خودِ اوست از چاپِ ۱۶۴۶، با حروفِ تازه.)'),
		t('The last letters of the alphabet, \\(x, y, z\\), are for what is wanted, the first ones, \\(a, b, c\\), for what is given, and a small number at the top says how often something is multiplied by itself. (His lines, set anew. For “equal” he still had a symbol of his own.)', 'آخرین حرف‌های الفبا، \\(x, y, z\\)، برای چیزی است که دنبالش می‌گردیم، اولین حرف‌ها، \\(a, b, c\\)، برای چیزی که داریم، و عددِ کوچکِ بالا می‌گوید چیزی را چند بار در خودش ضرب کرده‌اند. (خط‌های خودِ اوست، با حروفِ تازه. برای «مساوی» هنوز نمادِ خودش را داشت.)'),
		t('Put the words back, one after the other, and the formula is a riddle that you can solve on a walk. What is it? Three: nine, and thirty.', 'کلمه‌ها را یکی‌یکی سرِ جایشان برگردانید، و فرمول می‌شود معمایی که سرِ پیاده‌روی هم می‌شود حلش کرد. آن چیز چند است؟ سه: نُه، و سی.'),
		t('And he did not have to guess. The gold square is \\(3\\cdot3\\), the ten roots are twice \\(5\\cdot3\\), together \\(39\\). The corner that is missing is \\(5\\cdot5\\), and \\(39+25=64=8\\cdot8\\). Take the \\(5\\) away from the \\(8\\), and it is \\(3\\).', 'تازه او مجبور هم نبود حدس بزند. مربعِ طلایی \\(3\\cdot3\\) است، ده ریشه هم دو تا \\(5\\cdot3\\)، و روی هم می‌شود \\(39\\). گوشه‌ای که کم است \\(5\\cdot5\\) است و \\(39+25=64=8\\cdot8\\). از \\(8\\) که \\(5\\) تا کم کنید، \\(3\\) می‌ماند.')
	]);

	/** the tiles as in his drawing: the unknown square at the top right, five to its left, five below it, and the corner */
	const TILES = Array.from({ length: 64 }, (_, k) => {
		const [i, j] = [k % 8, Math.floor(k / 8)];
		const kind = i > 4 && j < 3 ? 'gold' : i < 5 && j < 3 ? 'left' : i > 4 ? 'below' : 'corner';
		const late = kind === 'gold' ? 0.04 * (i - 5 + j) : kind === 'left' ? 0.35 + 0.07 * (4 - i) + 0.03 * j : kind === 'below' ? 0.95 + 0.07 * (j - 3) + 0.03 * (i - 5) : 1.65 + 0.035 * (4 - i + j - 3);
		return { i, j, kind, late };
	});
</script>

<div class="shrink">
	<div class="when">
		{#key step}
			<span in:fade={soft}>{#if heads[step].year}<b>{heads[step].year}</b>{/if}<span class="who">{heads[step].who}</span></span>
		{/key}
	</div>

	<div class="stage">
		{#key step}
			<div class="scene" in:fade={soft}>
				{#if page}
					<div class="whole"><Paper src="whole-{page.src}" alt="" size={page.size} /></div>
					<div class="lines"><Paper src={page.src} alt={page.alt} size={PAGE} marks={page.marks} /></div>
				{:else if step === 1}
					<div class="lines et">
						<svg viewBox="-3.3 -0.92 6.46 2.0" role="img" aria-label={t('The Latin word et, written five times, faster and faster, until it is a plus sign', 'کلمهٔ لاتینِ et، پنج بار پشتِ سرِ هم و هر بار تندتر، تا جایی که علامتِ جمع می‌شود')}>
							{#each hand(ET) as { d, late, time }, i (i)}<path {d} pathLength="1" style="--late:{late}s;--time:{time}s" />{/each}
						</svg>
					</div>
				{:else if step === BACK}
					<div class="row">
						{#each pages as p (p.src)}
							<button type="button" style="--r:{p.size[0] / p.size[1]}" onclick={() => (step = p.step)} aria-label={t(`Back to ${p.short}`, `برگشت به ${num(p.short)}`)}>
								<span class="leaf"><Paper src="whole-{p.src}" alt="" size={p.size} /></span>
								<span class="y">{num(p.short)}</span>
							</button>
						{/each}
					</div>
				{:else}
					<div class="pair">
						<div class="his"><Paper src="drawing" size={[520, 528]} alt={t('His drawing: a large square cut into four, with a five in one strip and twenty-five in the corner', 'طرحِ او: مربعِ بزرگی که چهار تکه شده، در یکی از نوارها عددِ پنج و در گوشه بیست‌وپنج')} /></div>
						<svg viewBox="-9 -9 98 98" class="tiles" role="img" aria-label={t('The same drawing in tiles: three by three, two strips of five by three, and a corner of five by five', 'همان طرح با کاشی: سه در سه، دو نوارِ پنج در سه، و گوشه‌ای پنج در پنج')}>
							{#each TILES as { i, j, kind, late } (`${i},${j}`)}
								<rect x={i * 10 + 0.5} y={j * 10 + 0.5} width="9" height="9" rx="1.2" class={kind} style="--late:{late}s" />
							{/each}
							<text x="25" y="-2.6">5</text>
							<text x="65" y="-2.6" class="g">3</text>
							<text x="84.4" y="15" dy="0.35em" class="g">3</text>
							<text x="84.4" y="55" dy="0.35em">5</text>
						</svg>
					</div>
				{/if}
			</div>
		{/key}
	</div>

	<div class="table">
		{#if step === BACK}
			<div class="words" in:fade={soft}>
				{#each parts as p, i (i)}
					<div class="col"><span class="sign">{@html tex(p.sign)}</span><span class="thread" aria-hidden="true"></span><span class="back" style="--late:{0.15 + 0.35 * i}s">{p.back}</span></div>
				{/each}
			</div>
		{:else}
			{#key turned}
				<p class="strip" dir={turned ? 'rtl' : 'ltr'} in:fade={soft}>
					{#each parts as p, i (i)}
						{@const on = step >= p.at}
						<span class="part" class:on class:born={step === p.at} class:one={step === DRAWN && i === 0} class:two={step === DRAWN && i === 2} style={ww[i] && sw[i] ? `width:${on ? sw[i] : ww[i]}px` : ''}>
							<span class="w" bind:clientWidth={ww[i]} aria-hidden={on}>{p.word}</span>
							<span class="s" bind:clientWidth={sw[i]} aria-hidden={!on}>{@html tex(p.sign)}</span>
						</span>{' '}
					{/each}
				</p>
			{/key}
		{/if}
	</div>

	<p class="says" aria-live="polite">{@html renderMathInText(says[step])}</p>

	<Controls>
		<StepControls
			bind:step
			count={8}
			interval={6500}
			labels={['820', 'et', '1489', '1557', '1591', '1637'].map((s) => num(s)).concat([t('back into words', 'برگشت به کلمه‌ها'), t('his drawing', 'طرحِ خودش')])}
		/>
	</Controls>
</div>

<style>
	.shrink {
		padding-top: 0.5rem;
	}
	.when {
		display: grid;
		min-height: 2.6rem;
		padding: 0 1.4rem;
	}
	.when > span {
		grid-area: 1 / 1;
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0 0.8rem;
	}
	.when b {
		font-family: var(--font-elegant);
		font-weight: 600;
		font-size: 1.95rem;
		line-height: 1.25;
		color: var(--gold-bright);
	}
	.who {
		font-size: 1rem;
		line-height: 2.4rem;
		color: var(--ink-dim);
	}
	/* one place for all the pictures, so that nothing jumps */
	.stage {
		position: relative;
		height: calc((100cqi - 13.8rem) / 2.2963 + 0.6rem);
		margin: 0.3rem 1.4rem 1rem;
		direction: ltr;
	}
	.scene {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 1.2rem;
	}
	.whole {
		flex: none;
		width: 9.4rem;
	}
	.lines {
		flex: 1;
		min-width: 0;
	}
	.et {
		max-width: 40rem;
		border-radius: 3px;
		background: var(--day, #fbf1d8) var(--night, #d8c298);
	}
	.et svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.et path {
		fill: none;
		stroke: var(--day, #1b1722) var(--night, #1b1722);
		stroke-width: 0.062;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1 2;
		animation: write var(--time) linear var(--late) both;
	}
	@keyframes write {
		0% {
			stroke-dashoffset: 1.001;
			opacity: 0;
		}
		1% {
			opacity: 1;
		}
		100% {
			stroke-dashoffset: 0;
			opacity: 1;
		}
	}
	/* five pages, as high as the row has room for */
	.row {
		--gap: clamp(0.6rem, 3cqi, 1.7rem);
		--high: min(12.4rem, calc((100cqi - 2.9rem - 4 * var(--gap)) / 3.34));
		display: flex;
		align-items: flex-start;
		justify-content: center;
		gap: var(--gap);
	}
	.row button {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		font-family: var(--font-elegant);
		font-size: 1.15rem;
		font-weight: 600;
		line-height: 1.2;
		color: var(--gold);
	}
	.leaf {
		display: block;
		width: calc(var(--high) * var(--r));
		transition: transform 0.25s var(--ease);
	}
	.row button:hover .leaf {
		transform: translateY(-3px);
	}
	.pair {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(1rem, 6cqi, 3.4rem);
		width: 100%;
		height: 100%;
	}
	.his {
		width: min(42%, 14.5rem);
	}
	.tiles {
		width: min(50%, 17.4rem);
		height: 100%;
		overflow: visible;
	}
	.tiles rect {
		transform-box: fill-box;
		transform-origin: center;
		animation: lay 0.45s var(--ease) var(--late) both;
	}
	@keyframes lay {
		from {
			opacity: 0;
			transform: translateY(-9px) scale(0.6);
		}
	}
	.gold {
		fill: var(--gold);
	}
	.left,
	.below {
		fill: color-mix(in srgb, var(--teal) 72%, transparent);
	}
	.corner {
		fill: color-mix(in srgb, var(--violet) 55%, transparent);
	}
	.tiles text {
		font-family: 'KaTeX_Main', serif;
		font-size: 7.4px;
		text-anchor: middle;
		fill: var(--teal);
	}
	.tiles text.g {
		fill: var(--gold-bright);
	}

	.table {
		display: grid;
		align-items: center;
		min-height: 5.6rem;
		padding: 0 1rem;
	}
	.strip {
		grid-area: 1 / 1;
		justify-self: center;
		max-width: 100%;
		margin: 0;
		padding: 0.5rem 1.3rem;
		border-radius: 3px;
		background: var(--day, #fbf1d8) var(--night, #e2cfa6);
		box-shadow: 0 0 0 1px var(--day, rgba(120, 84, 24, 0.2)) var(--night, rgba(255, 236, 190, 0.14)), 0 8px 20px -12px var(--day, rgba(92, 66, 22, 0.45)) var(--night, rgba(0, 0, 0, 0.9));
		color: var(--day, #1b1722) var(--night, #1b1722);
		text-align: center;
		text-indent: 0;
		font-family: var(--font-elegant);
		font-weight: 600;
		font-size: 1.5rem;
		line-height: 1.75;
	}
	:global(html[lang='fa']) .strip {
		font-family: var(--font-body);
		font-weight: 500;
		font-size: 1.25rem;
	}
	.part {
		display: inline-grid;
		grid-template-columns: 100%;
		justify-items: center;
		vertical-align: baseline;
		position: relative;
		isolation: isolate;
		transition: width 0.7s var(--ease);
	}
	/* a marker pen */
	.part::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0.16em -0.14em;
		border-radius: 0.2em;
		background: var(--mark, transparent);
		transition: background-color 0.7s var(--ease);
	}
	.part.born {
		--mark: var(--day, rgba(246, 178, 40, 0.5)) var(--night, rgba(240, 150, 20, 0.36));
	}
	/* the same colours as the tiles */
	.part.one {
		--mark: var(--day, rgba(214, 146, 24, 0.42)) var(--night, rgba(214, 146, 24, 0.5));
	}
	.part.two {
		--mark: var(--day, rgba(30, 150, 145, 0.34)) var(--night, rgba(30, 150, 145, 0.42));
	}
	.w,
	.s {
		grid-area: 1 / 1;
		width: max-content;
		white-space: nowrap;
		transition: opacity 0.35s var(--ease);
	}
	.s {
		color: var(--day, #1b1722) var(--night, #1b1722);
		direction: ltr;
		font-size: 1.02em;
	}
	.part:not(.on) .s,
	.part.on .w {
		opacity: 0;
	}
	.part.on .s,
	.part:not(.on) .w {
		transition-delay: 0.3s;
	}
	/* the way back: under every sign its words */
	.words {
		grid-area: 1 / 1;
		direction: ltr;
		display: grid;
		grid-template-columns: repeat(5, auto);
		justify-content: center;
		column-gap: clamp(0.3rem, 2.2cqi, 1.3rem);
	}
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 0;
	}
	.sign {
		padding: 0.1rem 0.7rem;
		border-radius: 3px;
		background: var(--day, #fbf1d8) var(--night, #e2cfa6);
		color: var(--day, #1b1722) var(--night, #1b1722);
		font-size: 1.45rem;
		line-height: 1.7;
		white-space: nowrap;
	}
	.thread {
		width: 1px;
		height: 0.8rem;
		background: var(--line-strong);
	}
	.back {
		font-size: 1.02rem;
		line-height: 1.3;
		text-align: center;
		text-wrap: balance;
		color: var(--ink-bright);
		animation: come 0.5s var(--ease) var(--late) both;
	}
	:global(html[lang='fa']) .back {
		direction: rtl;
	}
	@keyframes come {
		from {
			opacity: 0;
			transform: translateY(-5px);
		}
	}
	.says {
		max-width: 40rem;
		min-height: 5.2em;
		margin: 0.7rem auto 0.4rem !important;
		padding: 0 1.2rem;
		text-align: center;
		text-indent: 0;
		text-wrap: pretty;
		font-size: 0.97rem;
		line-height: 1.6;
		color: var(--ink-dim);
	}

	@container figure (max-width: 38rem) {
		.when {
			padding: 0 1rem;
		}
		.when b {
			font-size: 1.6rem;
		}
		.who {
			font-size: 0.92rem;
			line-height: 2.1rem;
		}
		.stage {
			height: calc((100cqi - 1.8rem) / 2.2963 + 0.5rem);
			min-height: 9.6rem;
			margin: 0.2rem 0.9rem 0.8rem;
		}
		.whole {
			display: none;
		}
		.strip {
			padding: 0.35rem 0.9rem;
			font-size: 1.24rem;
			line-height: 1.6;
		}
		:global(html[lang='fa']) .strip {
			font-size: 1.1rem;
		}
		.table {
			min-height: 6.4rem;
			padding: 0 0.6rem;
		}
		.sign {
			padding: 0.05rem 0.45rem;
			font-size: 1.2rem;
		}
		.back {
			font-size: 0.86rem;
		}
		.says {
			min-height: 9em;
			font-size: 0.93rem;
			padding: 0 1rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.et path,
		.tiles rect,
		.back {
			animation: none;
		}
	}
</style>
