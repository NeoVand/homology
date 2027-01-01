<script lang="ts">
	import type { sourcesPage } from './loads.server';
	import { isFa, lang, num, t } from '$lib/i18n';
	import Ornament from '$lib/components/layout/Ornament.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import { sourcesFor } from '$lib/content/sources';
	import { asSentence, authorList, bibliography, workLink, type Work } from '$lib/content/bib';
	import { chapterById } from '$lib/content/toc';
	import { chapterHref } from '$lib/util/paths';

	let { data }: { data: ReturnType<typeof sourcesPage> } = $props();
	const sources = $derived(sourcesFor(lang()));

	// every work the chapters cite, alphabetically by the first author's family name
	const sortName = (w: Work) => (w.label ?? w.authors[0]?.split(/\s+/).pop() ?? w.title).toLocaleLowerCase('en');
	const cited = $derived(
		[...bibliography.values()]
			.filter((w) => data.citedIn[w.key])
			.sort((a, b) => sortName(a).localeCompare(sortName(b), 'en') || String(a.year).localeCompare(String(b.year)))
	);
	const linkLabel = (w: Work) => (w.free ? t('free online', 'رایگان') : w.url ? t('publisher', 'ناشر') : w.doi ? 'doi' : 'arXiv');
</script>

<svelte:head>
	<title>{t('Sources & further reading · Homology & Cohomology', 'منابع و خواندنی‌های بیشتر · همولوژی و کوهمولوژی')}</title>
	<meta name="description" content={t('The books, papers, lectures and explainers this book draws on, and where to go next.', 'کتاب‌ها، مقاله‌ها، درس‌ها و ویدئوهایی که در نوشتن این کتاب از آن‌ها کمک گرفته‌ایم، و اینکه بعد از آن سراغ چه بروید.')} />
</svelte:head>

<main class="wrap">
	<header class="head">
		<p class="eyebrow">{t('Reference', 'مرجع')}</p>
		<h1 class="gold-text">{t('Sources & Further Reading', 'منابع و خواندنی‌های بیشتر')}</h1>
		<p class="sub">{t('The books, papers, lectures and explainers this book stands on, and where to go next.', 'کتاب‌ها، مقاله‌ها، درس‌ها و ویدئوهایی که این کتاب بدون آن‌ها نوشته نمی‌شد، و اینکه بعد از آن سراغ چه بروید.')}</p>
		<Ornament width={200} />
	</header>

	<nav class="jump ui" aria-label={t('Sections', 'بخش‌ها')}>
		{#each sources as g, i (g.title)}
			<a href="#s-{i}">{g.title}</a>
		{/each}
		{#if cited.length}<a href="#works-cited">{t('Works cited', 'نوشته‌هایی که به آن‌ها ارجاع داده‌ایم')}</a>{/if}
	</nav>

	{#each sources as g, i (g.title)}
		<section id="s-{i}" class="group">
			<h2>{g.title}</h2>
			<p class="intro">{g.intro}</p>
			<FurtherReading items={g.items} />
		</section>
	{/each}

	{#if cited.length}
		<section id="works-cited" class="group">
			<h2>{t('Works cited', 'نوشته‌هایی که به آن‌ها ارجاع داده‌ایم')}</h2>
			<p class="intro">{t('Every work the chapters cite, with the numbers of the chapters that cite it.', 'هر کتاب و مقاله‌ای که در فصل‌ها اسمش آمده، همراه با شمارهٔ آن فصل‌ها.')}</p>
			<ol class="bib" dir="ltr">
				{#each cited as w (w.key)}
					{@const link = workLink(w)}
					<li id="ref-{w.key}">
						<span class="who">{authorList(w)}</span>
						<span>({w.year}).</span>
						<cite>{asSentence(w.title)}</cite>
						{#if w.venue}<span>{asSentence(w.venue)}</span>{/if}
						{#if link}<a class="out ui" href={link} target="_blank" rel="noopener noreferrer">{linkLabel(w)}</a>{/if}
						<span class="where ui">
							{#each data.citedIn[w.key] as id (id)}
								{@const ch = chapterById.get(id)}
								{#if ch}<a href={chapterHref(id, 'references')}>{num(ch.num)}</a>{/if}
							{/each}
						</span>
					</li>
				{/each}
			</ol>
		</section>
	{/if}

	<section class="group colophon">
		<h2>{t('Colophon', 'این کتاب چطور ساخته شد')}</h2>
		{#if isFa()}
			<p>
				این کتاب با <a href="https://svelte.dev/docs/kit" target="_blank" rel="noopener noreferrer">SvelteKit</a>،
				<a href="https://threejs.org" target="_blank" rel="noopener noreferrer">three.js</a> و سایه‌زن‌هایی که خودمان با GLSL نوشته‌ایم
				ساخته شده است. فرمول‌ها را <a href="https://katex.org" target="_blank" rel="noopener noreferrer">KaTeX</a> حروف‌چینی می‌کند، همه را
				همان موقعِ ساختِ سایت. متن فارسی با قلم وزیرمتن از صابر راستی‌کردار است و سرآغازها و نقل‌قول‌ها با قلم مرکزی. هر گروه همولوژی، هر بارکد و
				هر تجزیه‌ای که در شکل‌های تعاملی می‌بینید همان لحظه حساب می‌شود؛ برای این کار موتور کوچکی نوشته‌ایم و درستیِ کارش را آزموده‌ایم.
			</p>
			<p>
				چهره‌های کنار یادداشت‌های تاریخی نقاشی‌اند. آن‌ها را با یک مدلِ تصویرساز از روی پرتره‌های قدیمی کشیده‌ایم، بیشتر از بایگانیِ
				<a href="https://mathshistory.st-andrews.ac.uk/" target="_blank" rel="noopener noreferrer">MacTutor</a>
				(تاریخ ریاضیات). پس عکس نیستند و فقط شبیهِ آن آدم‌ها هستند. از فیثاغورس و لیو هویی هیچ تصویر واقعی‌ای نمانده است و نقاشی‌شان از روی
				تصویرهای خیالیِ دوره‌های بعد کشیده شده. روی اسمِ زیرِ هر چهره بزنید تا زندگی‌نامه‌اش را بخوانید.
			</p>
			<p>
				لامای سه‌بعدیِ فصلِ ۰.۸ و آلپاکای همان‌جا از روی مدلِ <a href="https://skfb.ly/pMQYt" target="_blank" rel="noopener noreferrer">Golden Alpaca LLama 3d model free</a> ساختهٔ iRahulRajput
				درست شده‌اند، با مجوزِ <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>؛ شکل و پشم و راه رفتنش را عوض کرده‌ایم.
			</p>
		{:else}
			<p>
				Built with <a href="https://svelte.dev/docs/kit" target="_blank" rel="noopener noreferrer">SvelteKit</a>,
				<a href="https://threejs.org" target="_blank" rel="noopener noreferrer">three.js</a> and our own GLSL shaders. The formulas are typeset by
				<a href="https://katex.org" target="_blank" rel="noopener noreferrer">KaTeX</a>, all of them when the site is built, and
				the text is set in Cinzel, Cormorant Garamond, Source Sans 3 and Inter. Every homology group, barcode and
				decomposition you see in an interactive figure is computed on the spot, by a small, tested engine written for this
				book.
			</p>
			<p>
				The portraits in the history boxes are drawings, made with an image model from historical portraits, most of them in the
				<a href="https://mathshistory.st-andrews.ac.uk/" target="_blank" rel="noopener noreferrer">MacTutor History of Mathematics</a>
				archive. They are likenesses, not photographs. No authentic likeness of Pythagoras or Liu Hui survives, so their drawings follow
				portraits that later ages imagined. The name under each portrait links to a biography.
			</p>
			<p>
				The llama in three dimensions in 0.8, and the alpaca beside it, are made from the model <a href="https://skfb.ly/pMQYt" target="_blank" rel="noopener noreferrer">Golden Alpaca LLama 3d model free</a> by iRahulRajput,
				licensed under <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. We have changed its shape, its wool and the way it walks.
			</p>
		{/if}
	</section>
</main>

<style>
	.wrap {
		max-width: 50rem;
		margin: 0 auto;
		padding: 0 1.25rem 5rem;
	}
	.head {
		text-align: center;
		padding: 3.5rem 0 1.5rem;
	}
	.head h1 {
		font-family: var(--font-display);
		font-size: clamp(2.1rem, 1.4rem + 2.8vw, 3.3rem);
		letter-spacing: 0.04em;
		margin: 0.6rem 0;
	}
	.sub {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 1.3rem;
		color: var(--ink-dim);
		margin: 0 0 1.4rem;
	}
	.head :global(.ornament) {
		margin: 0 auto;
	}
	.jump {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem;
		margin: 1rem 0;
	}
	.jump a {
		font-size: 0.76rem;
		padding: 0.3rem 0.75rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		color: var(--ink-dim);
		text-decoration: none;
	}
	.jump a:hover {
		color: var(--gold-bright);
		border-color: var(--line);
	}
	.group {
		margin-top: 3rem;
		scroll-margin-top: calc(var(--topbar-h) + 1rem);
	}
	h2 {
		font-family: var(--font-display);
		font-size: 1.45rem;
		letter-spacing: 0.05em;
		color: var(--gold-bright);
		margin: 0 0 0.3rem;
	}
	.intro {
		color: var(--ink-dim);
		font-style: italic;
		margin: 0 0 0.6rem;
	}
	.group :global(a) {
		color: var(--gold-bright);
	}
	.bib {
		list-style: none;
		margin: 1rem 0 0;
		padding: 0;
		font-size: 0.92rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	.bib li {
		padding-block: 0.55rem;
		padding-inline: 1.4rem 0;
		text-indent: -1.4rem;
		border-bottom: 1px solid var(--line-faint);
		scroll-margin-top: calc(var(--topbar-h) + 1rem);
		text-wrap: pretty;
	}
	.bib li:target {
		color: var(--ink);
	}
	.bib .who {
		color: var(--ink);
	}
	.bib cite {
		font-style: italic;
		color: var(--ink-bright);
	}
	.bib .out {
		font-size: 0.72rem;
		letter-spacing: 0.04em;
		text-decoration: none;
		white-space: nowrap;
	}
	.where {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.35rem;
		margin-inline-start: 0.4rem;
		text-indent: 0;
		vertical-align: top;
	}
	.where a {
		font-size: 0.7rem;
		padding: 0.05rem 0.45rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		color: var(--ink-dim) !important;
		text-decoration: none;
	}
	.where a:hover {
		color: var(--gold-bright) !important;
		border-color: var(--line);
	}
	.colophon p {
		color: var(--ink-dim);
		line-height: 1.7;
	}
</style>
