<script lang="ts">
	// Pythagoras without a formula: four copies of a right triangle in a square. Pushed into the corners
	// they leave the square on the long side free; pushed together, the squares on the two short sides.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { fourTriangles, texNum } from './toolkit';

	const S = 7;
	let a = $state(3);
	const b = $derived(S - a);
	const c2 = $derived(a * a + b * b);
	const c = $derived(Math.sqrt(c2));
	const whole = $derived(Number.isInteger(c));
	const s = new Tween(0, { easing: cubicInOut });
	const slide = (to: number) => s.set(to, { duration: prefersReducedMotion.current ? 0 : 2400 });
	const apart = $derived(s.target < 0.5);

	const U = 40;
	const px = (v: number) => v * U;
	const py = (v: number) => (S - v) * U;
	const tris = $derived(fourTriangles(a, b, s.current));
	const poly = (ps: [number, number][]) => ps.map(([x, y]) => `${px(x)},${py(y)}`).join(' ');
	/** the unit squares of the tilted square, when its side is a whole number */
	const tilt = $derived(
		whole
			? Array.from({ length: c - 1 }, (_, i) => (i + 1) / c).flatMap((u) => [
					[a + u * b, u * a, u * b, b + u * a],
					[a - u * a, u * b, S - u * a, a + u * b]
				])
			: []
	);
	const early = $derived(Math.max(0, 1 - 3 * s.current));
	const late = $derived(Math.max(0, 3 * s.current - 2));
	const label = $derived(
		whole ? `\\(${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c2} = ${c}^2\\)` : `\\(${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c2}, \\quad c = \\sqrt{${c2}} \\approx ${texNum(c)}\\)`
	);
</script>

<div class="scene">
	<Svg viewBox="-34 -30 {S * U + 68} {S * U + 62}" maxHeight={390} label={t('Four equal right triangles in a square; the free space is the square on the long side, or the two squares on the short sides', 'چهار مثلثِ قائم‌الزاویه‌ی یکسان در یک مربع؛ جای خالی یا مربعِ ضلعِ بلند است یا دو مربعِ ضلع‌های کوتاه')}>
		<rect x="0" y="0" width={S * U} height={S * U} class="free" />
		{#if late > 0}
			<rect x={px(0)} y={py(S)} width={a * U} height={a * U} class="sq violet" style="opacity:{late}" />
			<rect x={px(a)} y={py(b)} width={b * U} height={b * U} class="sq teal" style="opacity:{late}" />
			{#each { length: a - 1 } as _, i (i)}
				<path d="M {px(i + 1)} {py(S)} V {py(b)} M {px(0)} {py(b + i + 1)} H {px(a)}" class="unit" style="opacity:{late * 0.5}" />
			{/each}
			{#each { length: b - 1 } as _, i (i)}
				<path d="M {px(a + i + 1)} {py(b)} V {py(0)} M {px(a)} {py(i + 1)} H {px(S)}" class="unit" style="opacity:{late * 0.5}" />
			{/each}
		{/if}
		{#if early > 0}
			{#each tilt as [x1, y1, x2, y2], i (i)}<line x1={px(x1)} y1={py(y1)} x2={px(x2)} y2={py(y2)} class="unit" style="opacity:{early * 0.5}" />{/each}
		{/if}
		{#each tris as tr, i (i)}<polygon points={poly(tr)} class="tri" />{/each}
		<rect x="0" y="0" width={S * U} height={S * U} class="rim" />
		{#if early > 0.05}
			<g style="opacity:{early}">
				<SvgTeX x={(S * U) / 2} y={(S * U) / 2} tex="c^2" size={30} color="var(--ink-bright)" />
				<SvgTeX x={px(a / 2)} y={py(0) + 16} tex="a" size={20} color="var(--violet)" />
				<SvgTeX x={px(a + b / 2)} y={py(0) + 16} tex="b" size={20} color="var(--teal)" />
				<SvgTeX x={-16} y={py(b / 2)} tex="b" size={20} color="var(--teal)" />
				<SvgTeX x={-16} y={py(b + a / 2)} tex="a" size={20} color="var(--violet)" />
				<SvgTeX x={px(a / 2) + 11} y={py(b / 2) - 10} tex="c" size={20} color="var(--gold-bright)" />
			</g>
		{/if}
		{#if late > 0.05}
			<g style="opacity:{late}">
				<SvgTeX x={px(a / 2)} y={py(b + a / 2)} tex="a^2" size={Math.min(30, 15 + 5 * a)} color="var(--ink-bright)" />
				<SvgTeX x={px(a + b / 2)} y={py(b / 2)} tex="b^2" size={Math.min(30, 15 + 5 * b)} color="var(--ink-bright)" />
				<SvgTeX x={px(a / 2)} y={-15} tex="a" size={20} color="var(--violet)" />
				<SvgTeX x={S * U + 16} y={py(b / 2)} tex="b" size={20} color="var(--teal)" />
			</g>
		{/if}
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(label)}</div>
	<div class="sub">
		{apart
			? t('The space the triangles leave free is one square: its side is the long side c.', 'جایی که مثلث‌ها خالی گذاشته‌اند یک مربع است و ضلعش همان ضلعِ بلند، c، است.')
			: t('The same triangles in the same frame, so the same free space: now it is two squares, on the short sides.', 'همان مثلث‌ها در همان قاب؛ پس جای خالی هم همان‌قدر است. حالا دو مربع است، روی دو ضلعِ کوتاه.')}
	</div>
</div>
<Controls>
	<Button variant="gold" onclick={() => slide(apart ? 1 : 0)}>{apart ? t('Push the triangles together', 'مثلث‌ها را کنارِ هم بلغزانید') : t('Push them back', 'برشان گردانید')}</Button>
	<Slider bind:value={a} min={1} max={6} step={1} label={t('Side a', 'ضلعِ a')} />
</Controls>

<style>
	.scene {
		direction: ltr;
		padding: 0.4rem 0 0;
	}
	.free {
		fill: color-mix(in srgb, var(--gold) 34%, transparent);
	}
	.sq.violet {
		fill: color-mix(in srgb, var(--violet) 46%, var(--panel-solid));
	}
	.sq.teal {
		fill: color-mix(in srgb, var(--teal) 46%, var(--panel-solid));
	}
	.unit {
		fill: none;
		stroke: var(--ink-bright);
		stroke-width: 0.8;
	}
	.tri {
		fill: color-mix(in srgb, var(--ink) 12%, var(--panel-solid));
		stroke: var(--gold);
		stroke-width: 1.6;
		stroke-linejoin: round;
	}
	.rim {
		fill: none;
		stroke: var(--gold);
		stroke-width: 2;
	}
	.readout {
		text-align: center;
		padding: 0.1rem 1rem 0.8rem;
		min-height: 5.4rem;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.35rem;
		font-size: 0.94rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
