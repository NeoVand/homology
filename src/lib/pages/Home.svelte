<script lang="ts">
	import { isFa, num, t } from '$lib/i18n';
	import Hero3D from '$lib/components/home/Hero3D.svelte';
	import Stage from '$lib/components/home/Stage.svelte';
	import SameName from '$lib/components/home/SameName.svelte';
	import Caught from '$lib/components/home/Caught.svelte';
	import Endless from '$lib/components/home/Endless.svelte';
	import Ascent from '$lib/components/home/Ascent.svelte';
	import { chapterById, parts } from '$lib/content/toc';
	import { chapterHref, href } from '$lib/util/paths';
	import { progress } from '$lib/stores/progress.svelte';
	import DuoIcon from '$lib/components/ui/DuoIcon.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { mapItem } from '$lib/content/shelf';
	import '@fontsource/gulzar/arabic-400.css';
	import { smoothNextJump } from '$lib/stores/ui.svelte';
	import { ArrowRightIcon, ChevronDownIcon, VideoIcon } from '$lib/icons';
	import { PLAYLIST } from '$lib/content/films';

	const totalMinutes = parts.flatMap((p) => p.chapters).reduce((a, c) => a + c.minutes, 0);
	const chapterCount = parts.flatMap((p) => p.chapters).length;

	// where the torus sits in the layout; its canvas covers the whole hero behind the text
	let artEl = $state<HTMLElement>();
	// a returning reader continues with the chapter they last opened
	const resume = $derived.by(() => {
		let best = '';
		let at = 0;
		for (const [id, when] of Object.entries(progress.visited)) if (when > at && chapterById.has(id)) [best, at] = [id, when];
		return best ? chapterById.get(best)! : null;
	});
</script>

<svelte:head>
	<title>{t('Homology & Cohomology — an illustrated journey', 'همولوژی و کوهمولوژی — سفری مصور')}</title>
	<meta
		name="description"
		content={t(
			'An interactive, illustrated textbook that teaches homology and cohomology from first principles — every prerequisite included.',
			'کتابی تعاملی و پر از شکل که همولوژی و کوهمولوژی را از صفر و با همهٔ پیش‌نیازها یاد می‌دهد.'
		)}
	/>
	<meta property="og:title" content={t('Homology & Cohomology — an illustrated journey', 'همولوژی و کوهمولوژی — سفری مصور')} />
	<meta
		property="og:description"
		content={t(
			'Shapes go in, algebra comes out: an interactive textbook that starts at zero and ends at cohomology.',
			'شکل می‌دهیم، جبر تحویل می‌گیریم: کتابی تعاملی که از صفر شروع می‌شود و به کوهمولوژی می‌رسد.'
		)}
	/>
</svelte:head>

<section class="hero-wrap">
	<div class="hero-layer">
		{#if artEl}<Hero3D anchor={artEl} />{/if}
	</div>
	<div class="hero">
		<div class="hero-art" bind:this={artEl} aria-hidden="true"></div>
		<div class="hero-text">
			<p class="eyebrow">
				<span>{t('An illustrated journey', 'سفری مصور')}</span>
				<span class="eb-dot" aria-hidden="true">·</span>
				<span>{t('from first principles', 'از صفر')}</span>
			</p>
			<h1 class="title">
				{#if isFa()}
					<span class="gold-text">همولوژی</span>
					<span class="gold-text">و کوهمولوژی</span>
				{:else}
					<span class="gold-text">Homology</span>
					<span class="amp">&amp;</span>
					<span class="gold-text">Cohomology</span>
				{/if}
			</h1>
			<p class="sub">
				{t(
					'How mathematics learned to turn shapes into algebra, and to measure what cannot be done. A complete course for the curious, with every prerequisite taught along the way.',
					'داستانِ اینکه ریاضی‌دان‌ها چطور یاد گرفتند شکل را به جبر تبدیل کنند و حتی «نشدن» را اندازه بگیرند. یک دورهٔ کامل برای آدم‌های کنجکاو؛ هر پیش‌نیازی را هم سرِ راه یاد می‌گیرید.'
				)}
			</p>
			<div class="ctas ui">
				<a class="btn gold" href={chapterHref(resume?.id ?? 'prelude/shape-of-a-question')}>
					{resume ? t(`Continue with ${resume.num} ${resume.title}`, `ادامه از ${num(resume.num)} ${resume.title}`) : t('Begin the journey', 'سفر را شروع کنید')}
					<Icon icon={ArrowRightIcon} size={18} stroke={1.8} />
				</a>
				<a class="btn ghost" href={href(mapItem.path)}><DuoIcon duo={mapItem.duo} size={19} />{t('See the map', 'نقشهٔ سفر')}</a>
				<a class="btn ghost" href={PLAYLIST} target="_blank" rel="noopener"><Icon icon={VideoIcon} size={19} stroke={1.5} />{t('Films', 'فیلم‌ها')}</a>
			</div>
			<!-- two groups, so that on a phone the line breaks between them and
			     never leaves a separator dangling at the start or end of a line -->
			<div class="stats ui nums">
				<span class="grp">
					<span><b>{num(chapterCount)}</b> {t('chapters', 'فصل')}</span>
					<span class="dot" aria-hidden="true">·</span>
					<span>{t('a prelude +', 'یک پیش‌درآمد و')} <b>{num(parts.length - 1)}</b> {t('parts', 'بخش')}</span>
				</span>
				<span class="dot between" aria-hidden="true">·</span>
				<span class="grp">
					<span>{t('about', 'حدود')} <b>{num(Math.round(totalMinutes / 60))}</b> {t('hours', 'ساعت')}</span>
					<span class="dot" aria-hidden="true">·</span>
					<span>{t('no background needed', 'بدون هیچ پیش‌نیازی')}</span>
				</span>
			</div>
		</div>
	</div>
	<a class="on" href="#names" onclick={smoothNextJump} aria-label={t('Scroll on', 'پایین‌تر')}><Icon icon={ChevronDownIcon} size={24} stroke={1.3} /></a>
</section>

<span id="names"></span>
<Stage name="names">
	{#snippet art()}<SameName />{/snippet}
	<blockquote>
		{#if isFa()}
			<p>ریاضیات یعنی هنرِ گذاشتنِ یک اسم روی چیزهای مختلف.</p>
			<footer class="ui"><span class="who">آنری پوانکاره</span>، <i>علم و روش</i> (۱۹۰۸)</footer>
		{:else}
			<p>Mathematics is the art of giving the same name to different things.</p>
			<footer class="ui"><span class="who">Henri Poincaré</span>, <i>Science and Method</i> (1908)</footer>
		{/if}
	</blockquote>
</Stage>

<Stage name="caught" words="start">
	{#snippet art()}<Caught />{/snippet}
	<h2>{t('What is homology?', 'همولوژی چیست؟')}</h2>
	{#if isFa()}
		<p>
			یک حلقه بکشید و رهایش کنید. اگر جمع شد و از بین رفت، فقط لبهٔ یک تکه از سطح بوده است. اگر گیر کرد، یعنی حفره‌ای پیدا
			کرده. <strong>همولوژی</strong> حلقه‌هایی را می‌شمارد که گیر می‌کنند.
		</p>
	{:else}
		<p>
			Draw a loop and let go. If it slips together and vanishes, it was only the edge of a patch. If it catches, it has
			found a hole. <strong>Homology</strong> counts the loops that catch.
		</p>
	{/if}
</Stage>

<Stage name="endless" words="end">
	{#snippet art()}<Endless />{/snippet}
	<h2>{t('What is cohomology?', 'کوهمولوژی چیست؟')}</h2>
	{#if isFa()}
		<p>
			همهٔ پله‌ها رو به بالاست، ولی پلکان به همان جایی می‌رسد که از آن شروع شده بود! هر قسمتش به‌تنهایی درست است؛ کلش غیرممکن
			است. <strong>کوهمولوژی</strong> اندازه می‌گیرد که این وسط چه چیزی جور درنمی‌آید.
		</p>
	{:else}
		<p>
			Every step goes up, and yet the staircase comes back to where it began. Each piece makes sense; the whole cannot.
			<strong>Cohomology</strong> measures what goes wrong in between.
		</p>
	{/if}
</Stage>

<Ascent>
	{#snippet closing()}
		<div class="closing">
			<blockquote>
				{#if isFa()}
					<p>موفقیتِ ما را باید با این سنجید که آیا کارمان کمک می‌کند مردم ریاضیات را بفهمند و روشن‌تر و بهتر به آن فکر کنند.</p>
					<footer class="ui"><span class="who">ویلیام ترستن</span>، <i>دربارهٔ اثبات و پیشرفت در ریاضیات</i> (۱۹۹۴)</footer>
				{:else}
					<p>
						The measure of our success is whether what we do enables people to understand and think more clearly and
						effectively about mathematics.
					</p>
					<footer class="ui"><span class="who">William P. Thurston</span>, <i>On proof and progress in mathematics</i> (1994)</footer>
				{/if}
			</blockquote>
			<a class="btn gold ui" href={chapterHref('prelude/shape-of-a-question')}
				>{t('Start with the first question', 'از اولین سؤال شروع کنید')} <Icon icon={ArrowRightIcon} size={18} stroke={1.8} /></a
			>
		</div>
	{/snippet}
</Ascent>

<footer class="site-foot ui">
	<span>{t('Homology & Cohomology — an illustrated journey', 'همولوژی و کوهمولوژی — سفری مصور')}</span>
	<span class="sep between" aria-hidden="true">·</span>
	<span class="grp">
		<a href={href('/cheatsheet/')}>{t('Cheat sheet', 'خلاصهٔ یک‌صفحه‌ای')}</a>
		<span class="sep" aria-hidden="true">·</span>
		<a href={href('/problems/')}>{t('Open problems', 'مسئله‌های باز')}</a>
	</span>
	<span class="sep between" aria-hidden="true">·</span>
	<span class="grp">
		<a href={href('/sources/')}>{t('Sources', 'منابع')}<span class="long">{t(' & further reading', ' و خواندنی‌های بیشتر')}</span></a>
		<span class="sep" aria-hidden="true">·</span>
		<a href="https://github.com/NeoVand/homology" target="_blank" rel="noopener noreferrer">{t('Source code', 'کد منبع')}</a>
	</span>
</footer>

<style>
	/* the hero: a full-width canvas behind the text, so a stretched torus or the
	   ring of stars is never cut off by a frame */
	.hero-wrap {
		position: relative;
		overflow: hidden;
	}
	.hero-layer {
		position: absolute;
		inset: 0;
		z-index: 0;
	}
	/* the text lets drags through to the torus; its links and buttons still work */
	.hero {
		pointer-events: none;
	}
	.hero :global(a),
	.hero :global(button) {
		pointer-events: auto;
	}
	.hero {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		max-width: 86rem;
		margin: 0 auto;
		padding: 1rem 1.25rem 0;
		min-height: calc(100vh - var(--topbar-h));
	}
	/* there is more below */
	.on {
		position: absolute;
		z-index: 2;
		bottom: 0.9rem;
		left: 50%;
		translate: -50% 0;
		padding: 0.6rem;
		color: var(--gold);
		opacity: 0.7;
		animation: nod 2.4s ease-in-out 1.5s 3;
	}
	.on:hover {
		opacity: 1;
	}
	#names {
		scroll-margin-top: calc(-1.5rem - var(--topbar-h));
	}
	@keyframes nod {
		50% {
			transform: translateY(7px);
		}
	}
	@media (max-width: 979px) {
		.on {
			display: none;
		}
	}
	.hero-art {
		order: 0;
		margin: 0 -1.25rem;
		height: min(600px, 50vh);
	}
	.hero-text {
		order: 1;
		position: relative;
		z-index: 2;
		text-align: center;
		padding-bottom: 3rem;
	}
	@media (min-width: 980px) {
		.hero {
			grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
			gap: 1rem;
		}
		.hero-text {
			order: 0;
			text-align: start;
			padding-block: 0 2rem;
			padding-inline: 1.5rem 0;
		}
		.hero-art {
			order: 1;
			margin: 0;
			height: min(600px, 74vh);
		}
	}
	.hero .eyebrow {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.7em;
	}
	@media (max-width: 979px) {
		.hero .eyebrow {
			justify-content: center;
		}
	}
	.title {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: clamp(2.3rem, 9.2vw, 4.7rem);
		line-height: 1.02;
		letter-spacing: 0.03em;
		margin: 0.6rem 0 1.2rem;
		display: flex;
		flex-direction: column;
		filter: drop-shadow(0 4px 30px rgba(242, 205, 135, 0.22));
	}
	/* Nastaliq: tall, sloping words that hang below their line */
	:global(html[lang='fa']) .title {
		font-family: 'Gulzar', var(--font-display);
		font-weight: 400;
		font-size: clamp(2.7rem, 11vw, 5.4rem);
		line-height: 1.55;
		margin: 0 0 0.9rem;
	}
	@media (min-width: 980px) {
		:global(html[lang='fa']) .title {
			font-size: clamp(3rem, 6.2vw, 5.6rem);
		}
	}
	:global(html[lang='fa']) .title .gold-text {
		/* the gradient is clipped to the box, so the box must hold the whole word */
		padding: 0.6em 0.5em 0.6em;
		margin: -0.6em -0.5em -0.6em;
	}
	.amp {
		font-family: var(--font-elegant);
		font-style: italic;
		font-weight: 500;
		font-size: 0.62em;
		color: var(--ink-dim);
		line-height: 1.1;
		margin-block: 0.05em 0.1em;
		margin-inline: 0.1em 0;
	}
	@media (min-width: 980px) {
		.title {
			font-size: clamp(2.3rem, 5.1vw, 4.7rem);
		}
	}
	@media (max-width: 979px) {
		.title {
			align-items: center;
		}
	}
	.sub {
		font-family: var(--font-elegant);
		font-size: clamp(1.25rem, 1.05rem + 0.7vw, 1.6rem);
		line-height: 1.45;
		color: var(--ink);
		max-width: 34rem;
		margin: 0 0 1.8rem;
	}
	@media (max-width: 979px) {
		.sub {
			margin-inline-start: auto;
			margin-inline-end: auto;
		}
	}
	.ctas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
	}
	@media (max-width: 979px) {
		.ctas {
			justify-content: center;
		}
	}
	.btn {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.85rem 1.25rem;
		border-radius: 12px;
		font-size: 0.92rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-decoration: none;
		transition:
			color 0.2s var(--ease),
			background 0.2s var(--ease),
			border-color 0.2s var(--ease),
			box-shadow 0.3s var(--ease);
	}
	.btn.gold {
		color: var(--glass-ink);
		background: var(--glass);
		border: 1px solid var(--glass-line);
		box-shadow: var(--glass-glow);
		backdrop-filter: blur(6px);
	}
	.btn.gold:hover {
		background: var(--glass-hover);
		border-color: var(--gold-bright);
		box-shadow: var(--glass-glow-hover);
	}
	.btn :global(svg) {
		transition: translate 0.25s var(--ease);
	}
	.btn:hover :global(svg.icon) {
		translate: calc(3px * var(--sign)) 0;
	}
	.btn.ghost {
		color: var(--gold-bright);
		border: 1px solid var(--line-strong);
		background: rgba(216, 178, 110, 0.05);
	}
	.btn.ghost:hover {
		background: rgba(216, 178, 110, 0.12);
	}
	.stats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.6rem;
		margin-top: 1.6rem;
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	@media (max-width: 979px) {
		.stats {
			justify-content: center;
		}
	}
	.stats b {
		color: var(--gold);
		font-weight: 600;
	}
	.stats .grp,
	.site-foot .grp {
		display: inline-flex;
		flex-wrap: nowrap;
		gap: inherit;
		white-space: nowrap;
	}
	.dot {
		opacity: 0.5;
	}
	/* phones: each half on its own line, no separator between them */
	@media (max-width: 34rem) {
		.stats,
		.site-foot {
			flex-direction: column;
			align-items: center;
		}
		.between {
			display: none;
		}
		.hero .eyebrow {
			flex-direction: column;
			align-items: center;
		}
		.eyebrow .eb-dot {
			display: none;
		}
		.site-foot .long {
			display: none;
		}
	}
	@media (max-width: 30rem) {
		.ctas {
			flex-direction: column;
			align-items: center;
		}
		.ctas .btn {
			justify-content: center;
			width: min(100%, 18rem);
		}
	}

	.closing {
		max-width: 46rem;
		margin-inline: auto;
	}
	blockquote {
		margin: 0;
	}
	blockquote p {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: clamp(1.4rem, 1.1rem + 1vw, 1.9rem);
		line-height: 1.4;
		color: #ebdfc5;
		margin: 0 0 0.8rem;
	}
	blockquote footer {
		font-size: 0.82rem;
		color: var(--ink-faint);
	}
	.who {
		color: var(--gold);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		font-size: 0.74rem;
		font-weight: 600;
	}

	.closing .btn {
		margin-top: 1.6rem;
	}
	.site-foot {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem 0.7rem;
		padding: 2rem 1.25rem 3rem;
		font-size: 0.78rem;
		color: var(--ink-faint);
		border-top: 1px solid var(--line-faint);
	}
	.site-foot a {
		color: var(--gold);
		text-decoration: none;
	}
	.site-foot a:hover {
		color: var(--gold-pale);
	}
	.sep {
		opacity: 0.4;
	}
</style>
