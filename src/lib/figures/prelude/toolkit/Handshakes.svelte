<script lang="ts">
	// Everybody shakes hands with everybody. Each of n people gives n − 1 hands, and every handshake has
	// then been counted twice, once from each end.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';

	let n = $state(7);
	let held = $state(0);
	let over = $state<number | null>(null);
	const who = $derived(over ?? Math.min(held, n - 1));
	const R = 128;
	const pts = $derived(
		Array.from({ length: n }, (_, i) => {
			const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
			return [R * Math.cos(a), R * Math.sin(a)];
		})
	);
	const pairs = $derived(pts.flatMap((_, i) => pts.slice(i + 1).map((_, j) => [i, i + 1 + j])));
</script>

<div class="scene">
	<Svg viewBox="-190 -160 380 320" maxHeight={330} label={t(`${n} people in a circle, a thread between every two`, `${n} نفر دورِ یک دایره، و میانِ هر دو نفر یک نخ`)}>
		{#each pairs as [i, j] (`${i}-${j}`)}
			<line x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} class="thread" class:on={i === who || j === who} />
		{/each}
		{#each pts as [x, y], i (i)}
			<g
				class="man"
				class:on={i === who}
				role="button"
				tabindex="0"
				aria-pressed={i === held}
				aria-label={t(`person ${i + 1}`, `نفرِ ${i + 1}`)}
				onclick={() => (held = i)}
				onpointerenter={() => (over = i)}
				onpointerleave={() => (over = null)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						held = i;
					}
				}}
			>
				<circle cx={x} cy={y} r="20" class="hit" />
				<circle cx={x} cy={y} r={i === who ? 9 : 6.5} class="dot" />
			</g>
		{/each}
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(\\dfrac{${n}\\cdot ${n - 1}}{2} = ${pairs.length}\\)`)}</div>
	<div class="sub">
		{@html renderMathInText(
			t(
				`\\(${n}\\) people, each shaking \\(${n - 1}\\) ${n === 2 ? 'hand' : 'hands'}: that makes \\(${n * (n - 1)}\\), with every handshake counted twice.`,
				`\\(${n}\\) نفر که هرکدام با \\(${n - 1}\\) نفرِ دیگر دست می‌دهد: می‌شود \\(${n * (n - 1)}\\)، ولی هر دست دادن دو بار شمرده شده است.`
			)
		)}
	</div>
</div>
<Controls>
	<Slider bind:value={n} min={2} max={12} step={1} label={t('People', 'چند نفر')} />
</Controls>

<style>
	.scene {
		padding: 0.6rem 0 0;
	}
	.thread {
		stroke: var(--violet);
		stroke-width: 1;
		opacity: 0.38;
	}
	.thread.on {
		stroke: var(--gold);
		stroke-width: 2.2;
		opacity: 1;
	}
	.man {
		cursor: pointer;
		outline: none;
	}
	.hit {
		fill: transparent;
	}
	.dot {
		fill: var(--panel-solid);
		stroke: var(--violet);
		stroke-width: 2.2;
	}
	.man.on .dot {
		fill: var(--gold);
		stroke: var(--gold-bright);
	}
	.man:focus-visible .dot {
		stroke: var(--ink-bright);
		stroke-width: 3;
	}
	.readout {
		text-align: center;
		padding: 0.2rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.4rem;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
