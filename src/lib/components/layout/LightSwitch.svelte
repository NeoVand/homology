<script lang="ts">
	// Night and day in one button: a sun to call the day, a moon to call the night back. Both are
	// always there and the styles choose, so the right one shows before any script has run.
	import DuoIcon from '$lib/components/ui/DuoIcon.svelte';
	import { MoonIcon, SunIcon } from '$lib/icons';
	import { t } from '$lib/i18n';
	import { setDay, theme } from '$lib/theme';

	// the prerendered page is the night's: catch up after it has been taken over
	let day = $state(false);
	$effect(() => {
		day = theme.day;
	});

	function turn(e: MouseEvent & { currentTarget: HTMLElement }) {
		const r = e.currentTarget.getBoundingClientRect();
		setDay(!theme.day, r.left + r.width / 2, r.top + r.height / 2);
	}
</script>

<button class="light" aria-label={t('Light mode', 'حالت روشن')} aria-pressed={day} title={day ? t('Dark mode', 'حالت تاریک') : t('Light mode', 'حالت روشن')} onclick={turn}>
	<span class="sun"><DuoIcon duo={{ icon: SunIcon, tone: 'var(--gold-bright)', fill: [0], accent: [1], motion: 'spin' }} /></span>
	<span class="moon"><DuoIcon duo={{ icon: MoonIcon, tone: 'var(--violet)', fill: [0], accent: [], motion: 'tilt' }} /></span>
</button>

<style>
	.light {
		position: relative;
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border: 0;
		border-radius: 10px;
		background: transparent;
		color: var(--ink-dim);
		cursor: pointer;
		overflow: hidden;
		transition:
			color 0.18s var(--ease),
			background 0.18s var(--ease);
	}
	.light:hover {
		color: var(--ink-bright);
		background: rgba(255, 255, 255, 0.05);
	}
	span {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		transition:
			translate 0.5s var(--ease),
			opacity 0.3s var(--ease);
	}
	/* the one that is not called for waits below the horizon */
	.moon,
	:global(html[data-theme='day']) .sun {
		translate: 0 110%;
		opacity: 0;
	}
	:global(html[data-theme='day']) .moon {
		translate: 0 0;
		opacity: 1;
	}
</style>
