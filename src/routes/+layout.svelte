<script lang="ts">
	import '../app.css';
	import Starfield from '$lib/components/layout/Starfield.svelte';
	import TopBar from '$lib/components/layout/TopBar.svelte';
	import NavDrawer from '$lib/components/layout/NavDrawer.svelte';
	import SearchDialog from '$lib/components/layout/SearchDialog.svelte';
	import SvgDefs from '$lib/components/svg/SvgDefs.svelte';

	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import { onNavigate } from '$app/navigation';
	import { isFa, langOfRoute, setServerLang, t } from '$lib/i18n';
	import { editionPath } from '$lib/util/paths';

	let { children } = $props();

	// The address decides the language (see $lib/i18n). When prerendering, say so
	// before anything below is rendered; in the browser, keep <html> in step when
	// the reader switches editions without a page load.
	if (!browser) setServerLang(langOfRoute(page.route.id));
	$effect(() => {
		document.documentElement.lang = isFa() ? 'fa' : 'en';
		document.documentElement.dir = isFa() ? 'rtl' : 'ltr';
	});

	// From page to page the old one fades and the new one rises, while the bar and the contents stay
	// where they are (the movement itself is in app.css). Not when the reader wants less motion, and not
	// between the two editions, which are mirror images of one another.
	onNavigate((nav) => {
		const [from, to] = [nav.from?.route.id ?? null, nav.to?.route.id ?? null];
		if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (from === to || langOfRoute(from) !== langOfRoute(to)) return;
		return new Promise((resolve) => {
			const change = document.startViewTransition(async () => {
				resolve();
				await nav.complete;
			});
			change.ready.catch(() => {}); // skipped, for example when another click comes first
			change.finished.catch(() => {});
		});
	});

	// A focus ring belongs to the keyboard. When the mouse or a finger takes over, the browser leaves the
	// ring on a shape that already had the focus; let it go just before the press, which focuses the
	// shape again, now quietly. (Handles that are dragged keep the browser from doing so: they get the
	// focus back when they are let go, so that the arrow keys still move them.) Text fields keep the
	// focus: there the caret matters.
	function quietFocus(e: PointerEvent) {
		const a = document.activeElement;
		if (!(a instanceof HTMLElement || a instanceof SVGElement) || a === document.body) return;
		if (a.matches('input:not([type="range"], [type="checkbox"], [type="radio"], [type="button"]), textarea, select, [contenteditable]')) return;
		if (!a.matches(':focus-visible')) return;
		a.blur();
		if (!(e.target instanceof Node && a.contains(e.target))) return;
		const giveBack = () => {
			if (document.activeElement !== document.body || !a.isConnected) return;
			const quietly: FocusOptions & { focusVisible: boolean } = { preventScroll: true, focusVisible: false };
			a.focus(quietly);
			if (a.matches(':focus-visible')) a.blur(); // a browser that cannot do it quietly: no ring matters more
		};
		addEventListener('pointerup', giveBack, { once: true });
	}

	const SITE = 'https://neovand.github.io/homology';
	const path = $derived(editionPath(page.route.id));
</script>

<svelte:head>
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={t('Homology & Cohomology — an illustrated journey', 'همولوژی و کوهمولوژی — سفری مصور')} />
	<meta property="og:locale" content={t('en_US', 'fa_IR')} />
	{#if page.route.id}
		<link rel="canonical" href="{SITE}{t('', '/fa')}{path}" />
		<link rel="alternate" hreflang="en" href="{SITE}{path}" />
		<link rel="alternate" hreflang="fa" href="{SITE}/fa{path}" />
		<link rel="alternate" hreflang="x-default" href="{SITE}{path}" />
	{/if}
	<meta property="og:image" content="{SITE}/{t('og.png', 'og-fa.png')}" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="{SITE}/{t('og.png', 'og-fa.png')}" />
</svelte:head>

<svelte:document onpointerdowncapture={quietFocus} />

<a class="skip ui" href="#main">{t('Skip to content', 'رفتن به متن')}</a>
<SvgDefs />
<Starfield />
<TopBar />
<NavDrawer />
<SearchDialog />

<div id="main" class="page">
	{@render children()}
</div>

<style>
	.page {
		padding-top: var(--topbar-h);
		min-height: 100vh;
	}
	.skip {
		position: absolute;
		inset-inline-start: -999px;
		top: 0.5rem;
		z-index: 100;
		background: var(--bg-3);
		color: var(--gold-bright);
		padding: 0.5rem 0.9rem;
		border-radius: 8px;
		border: 1px solid var(--line);
	}
	.skip:focus {
		inset-inline-start: 0.5rem;
	}
</style>
