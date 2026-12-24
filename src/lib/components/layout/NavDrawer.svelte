<script lang="ts">
	import { isFa, t } from '$lib/i18n';
	import { page } from '$app/state';
	import { fade, fly } from 'svelte/transition';
	import { chapterIdFromRoute } from '$lib/content/toc';
	import { ui } from '$lib/stores/ui.svelte';
	import { href } from '$lib/util/paths';
	import TocList from './TocList.svelte';
	import Logo from './Logo.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import DuoIcon from '$lib/components/ui/DuoIcon.svelte';
	import { mapItem, shelf } from '$lib/content/shelf';
	import { CloseIcon, SearchIcon } from '$lib/icons';

	const current = $derived(chapterIdFromRoute(page.route.id));

	let drawer: HTMLElement | undefined = $state();

	// A modal drawer: the page behind is inert and does not scroll, focus moves
	// to the current chapter and comes back to the menu button on close.
	$effect(() => {
		if (!ui.navOpen || !drawer) return;
		const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		const behind = [document.querySelector('.topbar'), document.getElementById('main')].filter(
			(el): el is HTMLElement => el instanceof HTMLElement
		);
		for (const el of behind) el.inert = true;
		const body = drawer.querySelector<HTMLElement>('.drawer-body');
		const here = drawer.querySelector<HTMLElement>('a[aria-current="page"]');
		if (body && here) body.scrollTop += here.getBoundingClientRect().top - body.getBoundingClientRect().top - body.clientHeight / 4;
		(here ?? drawer.querySelector<HTMLElement>('.close'))?.focus({ preventScroll: true });

		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') ui.navOpen = false;
		};
		window.addEventListener('keydown', onKey);
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			for (const el of behind) el.inert = false;
			window.removeEventListener('keydown', onKey);
			document.body.style.overflow = prev;
			if (opener?.isConnected) opener.focus({ preventScroll: true });
		};
	});
</script>

{#if ui.navOpen}
	<div class="scrim" transition:fade={{ duration: 180 }} onclick={() => (ui.navOpen = false)} aria-hidden="true"></div>
	<div
		class="drawer"
		role="dialog"
		aria-modal="true"
		aria-label={t('Table of contents', 'فهرست مطالب')}
		bind:this={drawer}
		transition:fly={{ x: isFa() ? 320 : -320, duration: 260, opacity: 1 }}
	>
		<div class="drawer-head">
			<a class="home ui" href={href('/')} onclick={() => (ui.navOpen = false)}>
				<Logo size={30} />
				<span class="ttl gold-text">{t('Homology & Cohomology', 'همولوژی و کوهمولوژی')}</span>
			</a>
			<button class="close" aria-label={t('Close the contents', 'بستن فهرست')} onclick={() => (ui.navOpen = false)}>
				<Icon icon={CloseIcon} size={18} />
			</button>
		</div>
		<div class="drawer-body">
			<button
				class="find ui"
				onclick={() => {
					ui.navOpen = false;
					ui.searchOpen = true;
				}}
			>
				<Icon icon={SearchIcon} size={16} stroke={1.8} />
				{t('Search the book', 'جست‌وجو در کتاب')}
			</button>
			<TocList {current} />
			<div class="extras ui">
				{#each [mapItem, ...shelf] as it (it.path)}
					<a href={href(it.path)} class:active={page.url.pathname.endsWith(it.path)} onclick={() => (ui.navOpen = false)}>
						<DuoIcon duo={it.duo} size={23} />
						<span>{it.name}</span>
					</a>
				{/each}
			</div>
		</div>
	</div>
{/if}

<style>
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 60;
		background: rgba(2, 4, 9, 0.6);
		backdrop-filter: blur(3px);
	}
	.drawer {
		position: fixed;
		z-index: 61;
		top: 0;
		bottom: 0;
		inset-inline-start: 0;
		width: min(23rem, 88vw);
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		background: linear-gradient(180deg, #0b1122, #070b16);
		border-inline-end: 1px solid var(--line);
		box-shadow: 30px 0 80px -30px rgba(0, 0, 0, 0.9);
	}
	.drawer-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding-block: 1rem 0.9rem;
		padding-inline: 1.1rem 0.9rem;
		border-bottom: 1px solid var(--line-faint);
	}
	.home {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-width: 0;
		text-decoration: none;
	}
	/* the name of the book, on one line at any width */
	.ttl {
		font-family: var(--font-display);
		font-size: clamp(0.74rem, 4.1cqi, 0.94rem);
		font-weight: 600;
		letter-spacing: 0.03em;
		white-space: nowrap;
	}
	.close {
		display: grid;
		place-items: center;
		width: 2.1rem;
		height: 2.1rem;
		border-radius: 9px;
		border: 1px solid var(--line-faint);
		background: transparent;
		color: var(--ink-dim);
		cursor: pointer;
	}
	.close:hover {
		color: var(--gold-bright);
		background: rgba(216, 178, 110, 0.08);
	}
	.drawer-body {
		overflow-y: auto;
		padding: 0.9rem 0.8rem 1.5rem;
		scrollbar-width: thin;
		flex: 1;
	}
	.find {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		width: 100%;
		margin-bottom: 0.9rem;
		padding: 0.6rem 0.8rem;
		border: 1px solid var(--line-faint);
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.03);
		color: var(--ink-faint);
		font-size: 0.88rem;
		cursor: pointer;
		transition:
			color 0.2s var(--ease),
			border-color 0.2s var(--ease);
	}
	.find:hover {
		color: var(--ink-bright);
		border-color: var(--line);
	}
	.extras {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.45rem;
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--line-faint);
	}
	.extras a {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding: 0.8rem 0.3rem 0.65rem;
		border-radius: 12px;
		font-size: 0.74rem;
		line-height: 1.3;
		text-align: center;
		text-wrap: balance;
		color: var(--ink-dim);
		text-decoration: none;
		transition:
			background 0.2s var(--ease),
			color 0.2s var(--ease);
	}
	.extras a:hover,
	.extras a.active {
		color: var(--ink-bright);
		background: rgba(255, 255, 255, 0.04);
	}
</style>
