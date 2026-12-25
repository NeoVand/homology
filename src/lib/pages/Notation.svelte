<script lang="ts">
	import type { notationPage } from './loads.server';
	import { num, t } from '$lib/i18n';
	import Ornament from '$lib/components/layout/Ornament.svelte';
	import { chapterHref } from '$lib/util/paths';
	let { data }: { data: ReturnType<typeof notationPage> } = $props();
</script>

<svelte:head>
	<title>{t('Notation · Homology & Cohomology', 'نمادها · همولوژی و کوهمولوژی')}</title>
	<meta name="description" content={t('Every symbol in the book: how to read it aloud, what it means, and where it is introduced.', 'همهٔ نمادهای کتاب: هر کدام را چطور می‌خوانند، یعنی چه و کجا معرفی شده است.')} />
</svelte:head>

<main class="wrap">
	<header class="head">
		<p class="eyebrow">{t('Reference', 'مرجع')}</p>
		<h1 class="gold-text">{t('Notation', 'نمادها')}</h1>
		<p class="sub">{t('How to read every symbol aloud, what it means, and where it first appears.', 'هر نماد را چطور بلند بخوانیم، یعنی چه، و اولین بار کجا آمده است.')}</p>
		<Ornament width={200} />
	</header>

	<nav class="jump ui" aria-label={t('Sections', 'بخش‌ها')}>
		{#each data.groups as g, i (g.title)}
			<a href="#n-{i}">{g.title}</a>
		{/each}
		<a href="#letters">{t('Where the letters come from', 'هر حرف از کجا آمده است؟')}</a>
	</nav>

	{#each data.groups as g, i (g.title)}
		<section id="n-{i}" class="group">
			<h2>{g.title}</h2>
			<div class="table-wrap">
				<table>
					<thead>
						<tr><th>{t('Symbol', 'نماد')}</th><th>{t('Read aloud', 'می‌خوانیم')}</th><th>{t('Meaning', 'یعنی')}</th><th>{t('Introduced', 'اولین بار')}</th></tr>
					</thead>
					<tbody>
						{#each g.rows as r (r.html)}
							<tr>
								<td class="sym">{@html r.html}</td>
								<td class="read">{@html r.read}</td>
								<td class="mean">{@html r.meaning}</td>
								<td class="ch ui"><a href={chapterHref(r.chapter)}>§{num(r.num)}</a></td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>
	{/each}

	<section id="letters" class="group">
		<h2>{t('Where the letters come from', 'هر حرف از کدام کلمه آمده است؟')}</h2>
		<p class="intro">
			{t(
				'Many symbols are the first letters of a word, most often an English one, sometimes German or French. Knowing the word is the easiest way to remember the symbol.',
				'خیلی از نمادها حرف اولِ یک کلمه‌اند: بیشترِ وقت‌ها یک کلمهٔ انگلیسی، گاهی هم آلمانی یا فرانسوی. کلمه را که بدانید، نماد خودبه‌خود یادتان می‌ماند.'
			)}
		</p>
		{#each data.letters as g (g.title)}
			<h3>{g.title}</h3>
			<ul class="letters">
				{#each g.letters as l (l.html)}
					<li>
						<span class="glyph">{@html l.html}</span>
						<span class="word" lang={l.lang} dir="ltr"><b>{l.head}</b>{l.tail}</span>
						<span class="stands">{@html l.means}</span>
						<a class="from ui" href={chapterHref(l.chapter)}>§{num(l.num)}</a>
					</li>
				{/each}
			</ul>
		{/each}
	</section>
</main>

<style>
	.wrap {
		max-width: 64rem;
		margin: 0 auto;
		padding: 0 1.25rem 5rem;
	}
	.head {
		text-align: center;
		padding: 3.5rem 0 1.5rem;
	}
	.head h1 {
		font-family: var(--font-display);
		font-size: clamp(2.4rem, 1.6rem + 3vw, 3.6rem);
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
		margin: 1rem 0 1rem;
	}
	.jump a {
		font-size: 0.78rem;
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
		margin-top: 2.6rem;
		scroll-margin-top: calc(var(--topbar-h) + 1rem);
	}
	h2 {
		font-family: var(--font-display);
		font-size: 1.4rem;
		letter-spacing: 0.06em;
		color: var(--gold-bright);
		margin: 0 0 0.8rem;
	}
	.intro {
		max-width: 44rem;
		margin: 0 0 1rem;
		color: var(--ink-dim);
	}
	h3 {
		font-family: var(--font-ui);
		font-size: 0.82rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		color: var(--gold);
		margin: 1.5rem 0 0.6rem;
	}
	.letters {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(17.5rem, 1fr));
		gap: 0.6rem;
	}
	.letters li {
		position: relative;
		display: grid;
		grid-template-columns: 4.9rem 1fr;
		column-gap: 0.8rem;
		align-content: center;
		margin: 0;
		padding: 0.75rem 0.95rem 0.8rem 0.6rem;
		border: 1px solid var(--line-faint);
		border-radius: var(--radius-sm);
		background: rgba(8, 12, 24, 0.6);
	}
	.letters li:dir(rtl) {
		padding: 0.75rem 0.6rem 0.8rem 0.95rem;
	}
	.glyph {
		grid-row: span 2;
		align-self: center;
		text-align: center;
		white-space: nowrap;
		font-size: 1.45rem;
		color: var(--ink-bright);
	}
	.word {
		justify-self: start;
		font-family: var(--font-elegant);
		font-size: 1.25rem;
		line-height: 1.3;
		color: var(--ink);
	}
	.word b {
		color: var(--gold-bright);
		font-weight: 600;
	}
	.stands {
		font-size: 0.9rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	.from {
		position: absolute;
		inset-block-start: 0.7rem;
		inset-inline-end: 0.8rem;
		font-size: 0.75rem;
		color: var(--gold);
		text-decoration: none;
	}
	.from:hover {
		color: var(--gold-pale);
	}
	.table-wrap {
		overflow-x: auto;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line-faint);
		background: rgba(8, 12, 24, 0.6);
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.95rem;
	}
	th {
		white-space: nowrap;
		font-family: var(--font-ui);
		font-size: 0.7rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--gold);
		text-align: start;
		padding: 0.6rem 0.9rem;
		border-bottom: 1px solid var(--line);
		font-weight: 600;
	}
	td {
		padding: 0.6rem 0.9rem;
		border-bottom: 1px solid var(--line-faint);
		vertical-align: middle;
	}
	tbody tr:last-child td {
		border-bottom: 0;
	}
	tbody tr:hover {
		background: rgba(216, 178, 110, 0.04);
	}
	.sym {
		white-space: nowrap;
		color: var(--ink-bright);
		font-size: 1.05rem;
	}
	.read {
		color: var(--ink);
		font-style: italic;
	}
	.mean {
		color: var(--ink-dim);
	}
	.ch a {
		color: var(--gold);
		text-decoration: none;
		font-size: 0.82rem;
		white-space: nowrap;
	}
	.ch a:hover {
		color: var(--gold-pale);
	}
	@media (max-width: 640px) {
		table,
		thead,
		tbody,
		tr,
		td {
			display: block;
		}
		thead {
			display: none;
		}
		tr {
			padding: 0.7rem 0.9rem;
			border-bottom: 1px solid var(--line-faint);
		}
		td {
			border: 0;
			padding: 0.1rem 0;
		}
		.sym {
			font-size: 1.15rem;
			margin-bottom: 0.2rem;
		}
	}
</style>
