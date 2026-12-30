<script lang="ts">
	// A real page of John Wallis (Arithmetica Infinitorum, 1656), and the hen that Thomas Hobbes saw on it (from the seventh film).
	import { t } from '$lib/i18n';
	import type { Snippet } from 'svelte';
	import Paper from './Paper.svelte';

	let { children }: { children: Snippet } = $props();

	/** her way across the page: a slow bend from the lower left to the upper right, one foot after the other */
	const STEPS = Array.from({ length: 9 }, (_, i) => {
		const u = i / 8;
		const at = (v: number) => [10 + 78 * v, 51 - 38 * v + 5.5 * Math.sin(5.2 * v)];
		const [[x, y], [a, b]] = [at(u), at(u + 0.01)];
		const turn = Math.atan2(b - y, a - x);
		const aside = i % 2 ? 2.7 : -2.7;
		return { x: x - aside * Math.sin(turn), y: y + aside * Math.cos(turn), turn: (turn * 180) / Math.PI + (i % 2 ? 7 : -7) };
	});
</script>

<Paper src="wallis" size={[1100, 665]} alt={t('Half a page by John Wallis, full of plus and equals signs, with the footprints of a hen across it', 'نصفِ صفحه‌ای از جان والیس پر از علامت‌های جمع و مساوی، با ردِ پای یک مرغ رویش')} caption={children}>
	<svg viewBox="0 0 100 60.5" aria-hidden="true">
		{#each STEPS as s, i (i)}
			<path transform="translate({s.x.toFixed(2)} {s.y.toFixed(2)}) rotate({s.turn.toFixed(1)}) scale(0.92)" d="M0 0L5.4 0M0 0Q2.6 -1 4.1 -3.2M0 0Q2.6 1 4.1 3.2M0 0L-2.6 0.3" />
		{/each}
	</svg>
</Paper>

<style>
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		mix-blend-mode: multiply;
	}
	path {
		fill: none;
		stroke: var(--day, #a8402a) var(--night, #8f2f1c);
		stroke-width: 0.86;
		stroke-linecap: round;
		opacity: 0.86;
	}
</style>
