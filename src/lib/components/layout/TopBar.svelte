<script lang="ts">
	import { page } from '$app/state';
	import { scale } from 'svelte/transition';
	import { chapterById, chapterIdFromRoute } from '$lib/content/toc';
	import { isFa, num, t } from '$lib/i18n';
	import { editionPath, href } from '$lib/util/paths';
	import { ui, setSidebar, syncSidebar } from '$lib/stores/ui.svelte';
	import Logo from './Logo.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import LightSwitch from './LightSwitch.svelte';
	import DuoIcon from '$lib/components/ui/DuoIcon.svelte';
	import { mapItem, shelf } from '$lib/content/shelf';
	import { ChevronDownIcon, MenuIcon, SearchIcon, ShelfIcon, SidebarIcon } from '$lib/icons';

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

	// the reference pages live on a small shelf that opens under its button
	let shelfOpen = $state(false);
	let shelfBox = $state<HTMLElement>();
	$effect(() => {
		if (!shelfOpen) return;
		const away = (e: Event) => {
			if (!(e.target instanceof Node && shelfBox?.contains(e.target))) shelfOpen = false;
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.key !== 'Escape') return;
			shelfOpen = false;
			shelfBox?.querySelector('button')?.focus();
		};
		addEventListener('pointerdown', away, true);
		addEventListener('focusin', away);
		addEventListener('keydown', onKey);
		return () => {
			removeEventListener('pointerdown', away, true);
			removeEventListener('focusin', away);
			removeEventListener('keydown', onKey);
		};
	});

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
			<Icon icon={SearchIcon} size={16} stroke={1.8} />
			<span class="hide-md">{t('Search', 'جست‌وجو')}</span>
			<kbd class="hide-md">/</kbd>
		</button>
		<a class="pick hide-xs" href={href(mapItem.path)} class:active={is(mapItem.path)}>
			<DuoIcon duo={mapItem.duo} />
			<span class="hide-md">{t('Map', 'نقشه')}</span>
			<span class="sr-md">{t('Map', 'نقشه')}</span>
		</a>
		<div class="shelf hide-xs" bind:this={shelfBox}>
			<button class="pick" class:active={shelf.some((it) => is(it.path))} aria-expanded={shelfOpen} aria-controls="shelf" onclick={() => (shelfOpen = !shelfOpen)}>
				<DuoIcon duo={{ icon: ShelfIcon, tone: 'var(--teal)', fill: [0], accent: [], motion: 'hop' }} />
				<span class="hide-md">{t('Reference', 'مرجع')}</span>
				<span class="sr-md">{t('Reference', 'مرجع')}</span>
				<Icon icon={ChevronDownIcon} size={14} class="chev" />
			</button>
			{#if shelfOpen}
				<div class="shelf-pop" id="shelf" transition:scale={{ start: 0.96, duration: 160 }}>
					{#each shelf as it (it.path)}
						<a href={href(it.path)} class:active={is(it.path)} onclick={() => (shelfOpen = false)}>
							<span class="tile" style="--tone:{it.duo.tone}"><DuoIcon duo={it.duo} size={22} /></span>
							<span class="txt"><b>{it.name}</b><small>{it.what}</small></span>
						</a>
					{/each}
				</div>
			{/if}
		</div>
		<LightSwitch />
		<a class="lang" href={otherHref} hreflang={other} lang={other} title={t('این صفحه به فارسی', 'This page in English')}>{t('فارسی', 'English')}</a>
	</nav>

	{#if book}<div class="bar" style="transform: scaleX({ui.progress})" aria-hidden="true"></div>{/if}
</header>

<style>
	.topbar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: var(--topbar-h);
		z-index: 50;
		view-transition-name: topbar;
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding-block: 0;
		padding-inline: max(0.75rem, env(safe-area-inset-left)) max(1rem, env(safe-area-inset-right));
		background: rgba(5, 8, 15, 0.78);
		backdrop-filter: blur(14px) saturate(140%);
		-webkit-backdrop-filter: blur(14px) saturate(140%);
		border-bottom: 1px solid transparent;
		transition: border-color 0.3s var(--ease);
	}
	.topbar.scrolled {
		border-bottom-color: var(--line-faint);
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
		background: linear-gradient(
			180deg,
			var(--day, #b98224) var(--night, #fff3d6) 0%,
			var(--day, #93640e) var(--night, #f2d08f) 45%,
			var(--day, #6d4708) var(--night, #c4974c) 100%
		);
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
	.links > a,
	.pick {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		height: 2.25rem;
		padding: 0 0.7rem;
		border: 0;
		border-radius: 10px;
		background: transparent;
		font-size: 0.86rem;
		line-height: 1;
		color: var(--ink-dim);
		text-decoration: none;
		cursor: pointer;
		transition:
			color 0.18s var(--ease),
			background 0.18s var(--ease);
	}
	.links > a:hover,
	.links > a.active,
	.pick:hover,
	.pick.active,
	.pick[aria-expanded='true'] {
		color: var(--ink-bright);
		background: rgba(255, 255, 255, 0.05);
	}
	.pick :global(.chev) {
		margin-inline: -0.1rem;
		opacity: 0.5;
		transition: rotate 0.25s var(--ease);
	}
	.pick[aria-expanded='true'] :global(.chev) {
		rotate: 180deg;
	}
	.search {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		width: 11rem;
		height: 2.25rem;
		font-size: 0.86rem;
		color: var(--ink-faint);
		background: rgba(255, 255, 255, 0.035);
		border: 1px solid rgba(255, 255, 255, 0.07);
		border-radius: 10px;
		padding-block: 0;
		padding-inline: 0.7rem 0.5rem;
		margin-inline-end: 0.35rem;
		cursor: pointer;
		transition:
			color 0.18s var(--ease),
			border-color 0.18s var(--ease);
	}
	.search:hover {
		color: var(--ink-bright);
		border-color: var(--line);
	}
	.search kbd {
		margin-inline-start: auto;
		font-family: var(--font-ui);
		font-size: 0.68rem;
		line-height: 1.2rem;
		min-width: 1.2rem;
		text-align: center;
		border-radius: 5px;
		background: rgba(255, 255, 255, 0.06);
		color: var(--ink-faint);
	}
	.shelf {
		position: relative;
	}
	.shelf-pop {
		position: absolute;
		top: calc(100% + 0.65rem);
		inset-inline-end: -3.2rem;
		width: 21rem;
		padding: 0.5rem;
		border-radius: 18px;
		border: 1px solid var(--line);
		background: linear-gradient(180deg, #10182c, #0a1020);
		box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.95);
		transform-origin: 70% 0;
	}
	.shelf-pop a {
		display: flex;
		align-items: center;
		gap: 0.85rem;
		padding: 0.55rem 0.6rem;
		border-radius: 12px;
		color: var(--ink);
		text-decoration: none;
		transition: background 0.18s var(--ease);
	}
	.shelf-pop a:hover,
	.shelf-pop a.active {
		background: rgba(255, 255, 255, 0.045);
	}
	.tile {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.7rem;
		height: 2.7rem;
		border-radius: 12px;
		background: color-mix(in srgb, var(--tone) 10%, transparent);
	}
	.txt {
		display: flex;
		flex-direction: column;
		gap: 0.12rem;
		min-width: 0;
	}
	.txt b {
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--ink-bright);
	}
	.txt small {
		font-size: 0.78rem;
		line-height: 1.4;
		color: var(--ink-faint);
	}
	.sr-md {
		display: none;
	}
	@media (max-width: 1060px) {
		.hide-md {
			display: none;
		}
		.sr-md {
			display: block;
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.search,
		.links > a.pick {
			position: relative;
			width: 2.25rem;
			padding: 0;
			justify-content: center;
		}
		.search {
			border-color: transparent;
			background: transparent;
			color: var(--ink-dim);
			margin-inline-end: 0;
		}
		.pick {
			padding-inline: 0.55rem 0.45rem;
		}
	}
	/* the other edition, named in its own language */
	.links > a.lang {
		margin-inline-start: 0.35rem;
		height: 1.95rem;
		padding-inline: 0.85rem;
		border: 1px solid var(--line);
		border-radius: 999px;
		font-size: 0.8rem;
		color: var(--gold-pale);
		letter-spacing: 0;
	}
	.links > a.lang:hover {
		border-color: var(--line-strong);
		background: rgba(216, 178, 110, 0.08);
	}
	.links > a.lang:lang(fa) {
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
		.wordmark {
			font-size: 0.8rem;
			letter-spacing: 0.12em;
		}
	}
	/* phones: the search and the other edition stay; the map and the reference pages are
	   one tap away in the menu */
	@media (max-width: 460px) {
		.links > .hide-xs {
			display: none;
		}
	}
</style>
