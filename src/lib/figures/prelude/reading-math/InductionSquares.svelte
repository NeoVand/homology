<script lang="ts">
	// 1 + 3 + 5 + … + (2n − 1) = n²: each odd number is an L-shaped layer
	// that turns an n × n square into an (n+1) × (n+1) square. The square on the
	// diagonal of each layer carries the number of squares in that layer.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import { isFa, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { fade } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';

	let n = $state(4);
	const colors = [both('#f2d08f'), both('#5fd6cf'), both('#a493ff'), both('#f28db6'), both('#74a9ff'), both('#84d9a2'), both('#f4b55f'), both('#ff9e8a')];
	// cells shrink once the square would outgrow the canvas
	const cell = $derived(232 / Math.max(n, 4));
	const off = $derived((280 - n * cell) / 2);

	const cells = $derived.by(() => {
		const out: { i: number; j: number; k: number }[] = [];
		for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push({ i, j, k: Math.max(i, j) });
		return out;
	});
	const sum = $derived(
		n <= 6
			? Array.from({ length: n }, (_, k) => 2 * k + 1).join(' + ')
			: `1 + 3 + 5 + \\dots + ${2 * n - 1}`
	);
	const readout = $derived(
		(n > 1 ? String.raw`\(${sum} = ${n * n} = ${n}^2\)` : String.raw`\(1 = 1^2\)`) +
			(isFa()
				? n > 1
					? String.raw`. تازه‌ترین لایه \(2\cdot${n}-1 = ${2 * n - 1}\) مربع کوچک دارد، و این درست به همان اندازه‌ای است که مربعِ \(${n - 1}\times${n - 1}\) را به مربعِ \(${n}\times${n}\) تبدیل می‌کند.`
					: '. این پایهٔ استقراست: یک مربع.'
				: n > 1
				? String.raw` — the newest layer has \(2\cdot${n}-1 = ${2 * n - 1}\) squares, and adds exactly enough to turn ${art(n - 1)} \(${n - 1}\times${n - 1}\) square into ${art(n)} \(${n}\times${n}\) one.`
				: String.raw` — the base case: one square.`)
	);
	/** how far along its L a square lies: a new layer is laid square by square */
	const place = (c: { i: number; j: number; k: number }) => (c.i === c.k ? c.j : 2 * c.k - c.i);
	// "an 8 × 8", "an 11 × 11", but "a 4 × 4"
	function art(k: number) {
		return k === 8 || k === 11 || k === 18 || (k >= 80 && k < 90) ? 'an' : 'a';
	}
</script>

<div class="ind">
	<Svg viewBox="0 0 280 280" maxHeight={320} label={t('An n by n square built from L-shaped layers of 1, 3, 5, ... small squares', 'مربعی n در n که از لایه‌هایی به شکل L ساخته شده است؛ لایه‌ها ۱، ۳، ۵ و … مربع کوچک دارند')}>
		{#each cells as c (c.i + ',' + c.j)}
			<rect
				in:fade={{ duration: prefersReducedMotion.current ? 0 : 260, delay: prefersReducedMotion.current ? 0 : place(c) * 55 }}
				x={off + c.j * cell + 1.2}
				y={280 - off - (c.i + 1) * cell + 1.2}
				width={cell - 2.4}
				height={cell - 2.4}
				rx="3"
				class="sq"
				class:newest={c.k === n - 1}
				style="fill:{colors[c.k % colors.length]}"
			/>
		{/each}
		{#each Array(n) as _, k (k)}
			<text
				in:fade={{ duration: 260, delay: prefersReducedMotion.current ? 0 : k * 55 }}
				x={off + (k + 0.5) * cell}
				y={280 - off - (k + 0.5) * cell}
				dy="0.35em"
				class="count"
				style="font-size:{cell * 0.42}px !important">{2 * k + 1}</text
			>
		{/each}
	</Svg>
	<p class="readout" aria-live="polite">{@html renderMathInText(readout)}</p>
	<Controls>
		<Stepper bind:value={n} min={1} max={8} label="n" />
	</Controls>
</div>

<style>
	.ind > :global(svg) {
		padding: 1rem 0.4rem 0;
	}
	.sq {
		fill-opacity: var(--day, 0.9) var(--night, 0.72);
		stroke: rgba(255, 255, 255, 0.28);
		stroke-width: 1;
		transition: fill-opacity 0.3s;
	}
	.sq.newest {
		fill-opacity: 0.95;
		stroke: #fff;
		filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.35));
	}
	.count {
		font-family: var(--font-ui);
		font-weight: 700;
		text-anchor: middle;
		fill: #0b1122 !important;
		pointer-events: none;
	}
	.readout {
		margin: 0.5rem 1.3rem 0.9rem !important;
		text-align: center;
		font-size: 0.98rem;
		color: var(--ink-dim);
		min-height: 3em;
	}
</style>
