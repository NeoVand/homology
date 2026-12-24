<script lang="ts">
	import { page } from '$app/state';
	import { chapterById, chapterIdFromRoute } from '$lib/content/toc';
	import { isFa, num, t } from '$lib/i18n';
	import { editionPath, href } from '$lib/util/paths';
	import { ui, setSidebar, syncSidebar } from '$lib/stores/ui.svelte';
	import Logo from './Logo.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { MenuIcon, SearchIcon, SidebarIcon } from '$lib/icons';

	const id = $derived(chapterIdFromRoute(page.route.id));
	const chapter = $derived(chapterById.get(id));
	/** chapter pages have a sidebar on wide screens; other pages use the drawer */
	const book = $derived(page.route.id?.includes('/(book)/') ?? false);

	// Reading progress. The page height is measured only when the page actually
	// changes size (a ResizeObserver reports after layout), never by forcing a
	// layout from a scroll handler; scroll updates are batched per frame.
	let scrolled = $state(false);
	$effect(() => {
		syncSidebar();
		let raf = 0;
		let range = 0;
		const update = () => {
			raf = 0;
			scrolled = window.scrollY > 8;
			ui.progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
		};
		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(update);
		};
		const measure = () => {
			range = document.documentElement.scrollHeight - window.innerHeight;
			onScroll();
		};
		const ro = new ResizeObserver(measure);
		ro.observe(document.body);
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', measure, { passive: true });
		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', measure);
		};
	});

	const is = (path: string) => page.url.pathname.endsWith(path);

	const sidebarLabel = $derived(ui.sidebarOpen ? t('Hide the contents', 'پنهان کردن فهرست') : t('Show the contents', 'نشان دادن فهرست'));

	// The language switch leads to the same page of the other edition, and to the
	// same section of it: section ids are shared by both.
	const other = $derived(isFa() ? 'en' : 'fa');
	const otherHref = $derived(
		href(editionPath(page.route.id), other) + (book && ui.activeSection && ui.progress > 0.01 ? `#${ui.activeSection}` : '')
	);
</script>

<header class="topbar ui" class:scrolled>
	{#if book}
		<button
			class="tool t-sidebar"
			aria-label={sidebarLabel}
			title={sidebarLabel}
			aria-controls="chapter-sidebar"
			aria-expanded={ui.sidebarOpen}
			onclick={() => setSidebar(!ui.sidebarOpen)}
		>
			<Icon icon={SidebarIcon} size={19} />
		</button>
	{/if}
	<button
		class="tool t-drawer"
		class:book
		aria-label={t('Open the contents', 'باز کردن فهرست')}
		aria-expanded={ui.navOpen}
		onclick={() => (ui.navOpen = true)}
	>
		<Icon icon={MenuIcon} size={19} />
	</button>

	<a class="brand" href={href('/')} aria-label={t('Homology & Cohomology — home', 'همولوژی و کوهمولوژی — صفحهٔ اصلی')}>
		<Logo size={28} />
		<span class="wordmark">{t('Homology', 'همولوژی')}</span>
	</a>

	{#if chapter}
		<div class="where" aria-hidden="true">
			<span class="sep"></span>
			<span class="num nums">{num(chapter.num)}</span>
			<span class="title">{chapter.title}</span>
		</div>
	{/if}

	<nav class="links" aria-label={t('Site', 'بخش‌های سایت')}>
		<button class="search" onclick={() => (ui.searchOpen = true)} aria-label={t('Search the book (press / or Ctrl K)', 'جست‌وجو در کتاب (کلید / یا Ctrl K)')}>
			<Icon icon={SearchIcon} size={15} stroke={1.8} />
			<span class="hide-md">{t('Search', 'جست‌وجو')}</span>
			<kbd class="hide-md">/</kbd>
		</button>
		<a class="hide-xs" href={href('/map/')} class:active={is('/map/')}>{t('Map', 'نقشه')}</a>
		<a class="hide-sm" href={href('/problems/')} class:active={is('/problems/')}>{t('Problems', 'مسئله‌ها')}</a>
		<a class="hide-xs" href={href('/glossary/')} class:active={is('/glossary/')}>{t('Glossary', 'واژه‌نامه')}</a>
		<a class="hide-sm" href={href('/notation/')} class:active={is('/notation/')}>{t('Notation', 'نمادها')}</a>
		<a class="hide-sm" href={href('/sources/')} class:active={is('/sources/')}>{t('Sources', 'منابع')}</a>
		<a class="lang" href={otherHref} hreflang={other} lang={other} title={t('این صفحه به فارسی', 'This page in English')}>{t('فارسی', 'English')}</a>
	</nav>

	<div class="bar" style="transform: scaleX({ui.progress})" aria-hidden="true"></div>
</header>

<style>
	.topbar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: var(--topbar-h);
		z-index: 50;
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding-block: 0;
		padding-inline: max(0.75rem, env(safe-area-inset-left)) max(1rem, env(safe-area-inset-right));
		background: linear-gradient(180deg, rgba(5, 8, 15, 0.82), rgba(5, 8, 15, 0.6));
		backdrop-filter: blur(14px) saturate(140%);
		-webkit-backdrop-filter: blur(14px) saturate(140%);
		border-bottom: 1px solid transparent;
		transition:
			border-color 0.3s var(--ease),
			background 0.3s var(--ease);
	}
	.topbar.scrolled {
		border-bottom-color: var(--line-faint);
		background: rgba(5, 8, 15, 0.88);
	}
	.tool {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 9px;
		border: 1px solid transparent;
		background: transparent;
		color: var(--ink-dim);
		cursor: pointer;
		transition:
			background 0.18s var(--ease),
			color 0.18s var(--ease),
			border-color 0.18s var(--ease);
	}
	.tool:hover {
		color: var(--gold-pale);
		background: rgba(216, 178, 110, 0.08);
		border-color: var(--line-faint);
	}
	.t-sidebar {
		display: none;
	}
	.t-sidebar[aria-expanded='true'] {
		color: var(--gold);
	}
	@media (min-width: 64rem) {
		.t-sidebar {
			display: grid;
		}
		.t-drawer.book {
			display: none;
		}
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin-inline-start: 0.15rem;
		text-decoration: none;
	}
	.wordmark {
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		font-size: 0.92rem;
		background: linear-gradient(180deg, #fff3d6 0%, #f2d08f 45%, #c4974c 100%);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}
	.where {
		display: flex;
		align-items: baseline;
		gap: 0.55rem;
		min-width: 0;
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.where .sep {
		align-self: center;
		width: 1px;
		height: 1rem;
		margin-block: 0;
		margin-inline: 0.2rem 0.35rem;
		background: var(--line);
	}
	.where .num {
		color: var(--gold);
		font-size: 0.78rem;
	}
	.where .title {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.links {
		margin-inline-start: auto;
		display: flex;
		align-items: center;
		gap: 0.2rem;
	}
	.links a {
		font-size: 0.8rem;
		letter-spacing: 0.06em;
		color: var(--ink-dim);
		text-decoration: none;
		padding: 0.4rem 0.7rem;
		border-radius: 8px;
		transition:
			color 0.18s var(--ease),
			background 0.18s var(--ease);
	}
	.links a:hover,
	.links a.active {
		color: var(--gold-pale);
		background: rgba(216, 178, 110, 0.08);
	}
	.search {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		height: 2.1rem;
		font-size: 0.8rem;
		color: var(--ink-dim);
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid var(--line-faint);
		border-radius: 9px;
		padding-block: 0;
		padding-inline: 0.6rem 0.55rem;
		margin-inline-end: 0.45rem;
		cursor: pointer;
		transition:
			color 0.18s var(--ease),
			border-color 0.18s var(--ease);
	}
	.search:hover {
		color: var(--gold-pale);
		border-color: var(--line);
	}
	.search kbd {
		font-family: var(--font-ui);
		font-size: 0.68rem;
		line-height: 1.2rem;
		min-width: 1.2rem;
		text-align: center;
		border-radius: 4px;
		border: 1px solid var(--line);
		color: var(--ink-faint);
	}
	@media (max-width: 1060px) {
		.hide-md {
			display: none;
		}
		.search {
			width: 2.1rem;
			padding: 0;
			justify-content: center;
		}
	}
	/* the other edition, named in its own language */
	.links a.lang {
		margin-inline-start: 0.35rem;
		padding-block: 0.28rem;
		border: 1px solid var(--line);
		border-radius: 999px;
		color: var(--gold-pale);
		letter-spacing: 0;
	}
	.links a.lang:hover {
		border-color: var(--line-strong);
		background: rgba(216, 178, 110, 0.08);
	}
	.links a.lang:lang(fa) {
		font-family: 'Vazirmatn Variable', var(--font-ui);
	}
	.bar {
		position: absolute;
		left: 0;
		right: 0;
		bottom: -1px;
		height: 2px;
		transform-origin: var(--start) 50%;
		background: linear-gradient(var(--toward-end), #a5803f, #f4d79c, #fff1cf);
		box-shadow: 0 0 10px rgba(244, 215, 156, 0.6);
		pointer-events: none;
	}
	@media (max-width: 860px) {
		.where {
			display: none;
		}
	}
	@media (max-width: 560px) {
		.hide-sm {
			display: none;
		}
		.wordmark {
			font-size: 0.8rem;
			letter-spacing: 0.12em;
		}
		.links a {
			padding: 0.4rem 0.5rem;
		}
		.search {
			margin-inline-end: 0.2rem;
		}
	}
	/* phones: the search and the other edition stay; the map and the glossary are
	   one tap away in the menu */
	@media (max-width: 460px) {
		.hide-xs {
			display: none;
		}
	}
</style>
