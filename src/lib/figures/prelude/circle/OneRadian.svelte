<script lang="ts">
	// Take the radius and bend it along the rim (from the sixth film). It reaches this far, and the angle that belongs to it is one radian, whatever
	// the size of the circle. Six of them go round, and a bit.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';

	const TAU = 2 * Math.PI;
	/** how many radii have been laid along the rim */
	let laid = $state(1);
	let going = $state(false);
	let size = $state(1);
	const one = new Tween(1, { easing: cubicInOut });
	function first() {
		going = false;
		laid = 0;
		one.set(0, { duration: 0 });
		one.set(1, { duration: prefersReducedMotion.current ? 0 : 2600 });
	}
	// (the button lays the first one slowly; the bar goes on from there)
	const now = $derived(laid || one.current);

	let W = $state(640);
	const narrow = $derived(W < 560);
	const H = $derived(narrow ? 300 : 320);
	const R = $derived((narrow ? 106 : 120) * size);
	const [cx, cy] = $derived([W / 2, H / 2]);
	const soft = (x: number, a: number, b: number) => {
		const z = Math.min(1, Math.max(0, (x - a) / (b - a)));
		return z * z * z * (z * (6 * z - 15) + 10);
	};
	/** a radius on its way: it slides out to the rim, stands up there, and bends until it lies on it */
	function bent(i: number, z: number): string {
		const [mv, bn] = [soft(z, 0, 0.55), soft(z, 0.35, 1)];
		const kap = Math.max(1e-4, bn) / R;
		const dir = i + (Math.PI / 2) * mv;
		const [sx, sy] = [R * mv * Math.cos(i), R * mv * Math.sin(i)];
		return (
			'M' +
			Array.from({ length: 33 }, (_, j) => {
				const l = (R * j) / 32;
				const [x, y] = [Math.sin(kap * l) / kap, (1 - Math.cos(kap * l)) / kap];
				return `${(cx + sx + x * Math.cos(dir) - y * Math.sin(dir)).toFixed(2)} ${(cy - sy - x * Math.sin(dir) - y * Math.cos(dir)).toFixed(2)}`;
			}).join('L')
		);
	}
	const on = (a: number, r = R) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy - r * Math.sin(a)).toFixed(2)}`;
	const arc = (a: number, b: number) => `M ${on(a)} A ${R} ${R} 0 0 0 ${on(b)}`;
	const whole = $derived(Math.min(6, Math.floor(now + 1e-9)));
	const deg = $derived((now * 180) / Math.PI);
	const full = $derived(now > TAU - 0.004);

	const eq = $derived.by(() => {
		if (Math.abs(now - 1) < 0.004) return t('\\(1\\) radian \\(\\approx 57.3^\\circ\\)', '\\(1\\) رادیان \\(\\approx 57.3^\\circ\\)');
		if (full) return t('\\(2\\pi = 6.28\\ldots\\) radians \\(= 360^\\circ\\)', '\\(2\\pi = 6.28\\ldots\\) رادیان \\(= 360^\\circ\\)');
		return t(`\\(${now.toFixed(2)}\\) radians \\(\\approx ${deg.toFixed(0)}^\\circ\\)`, `\\(${now.toFixed(2)}\\) رادیان \\(\\approx ${deg.toFixed(0)}^\\circ\\)`);
	});
	const sub = $derived.by(() => {
		if (now < 0.996) return t('Take the radius, and bend it along the rim.', 'شعاع را بردارید و روی لبه خمش کنید.');
		if (full) return t('Six radii, and a bit. With the bit it is two pi of them.', 'شش شعاع و یک ذره. با آن ذره می‌شود دو پی تا.');
		if (now < 1.004) return t('The rim is exactly as long here as the radius. Make the circle smaller: the radius shrinks with it, and the angle stays.', 'لبه اینجا درست به اندازهٔ شعاع است. دایره را کوچک کنید: شعاع هم با آن کوچک می‌شود و زاویه همان می‌ماند.');
		return t(`${whole} ${whole === 1 ? 'radius lies' : 'radii lie'} on the rim.`, `${num(whole)} شعاع روی لبه نشسته است.`);
	});
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('A circle, and its radius laid along the rim again and again', 'دایره‌ای که شعاعش بارها روی لبه‌اش خم می‌شود')}>
		<circle {cx} {cy} r={R} class="ring" />
		{#if now >= 0.996}
			<path d="M {cx} {cy} L {on(0)} A {R} {R} 0 0 0 {on(1)} Z" class="wedge" style="opacity:{now < 1.3 ? 1 : 0.55}" />
		{/if}
		{#each { length: whole + 1 } as _, i (i)}
			{#if i <= 6}<line x1={cx} y1={cy} x2={on(i).split(' ')[0]} y2={on(i).split(' ')[1]} class="spoke" />{/if}
		{/each}
		{#each { length: whole } as _, i (i)}<path d={arc(i, i + 1)} class="piece c{i % 3}" />{/each}
		{#if now > 6}
			<path d={arc(6, Math.min(now, TAU))} class="piece bit" />
		{:else if now - whole > 1e-6}
			<path d={bent(whole, now - whole)} class="piece c{whole % 3}" />
		{/if}
		{#each { length: whole } as _, i (i)}
			<text x={cx + (R + 19) * Math.cos(i + 0.5)} y={cy - (R + 19) * Math.sin(i + 0.5)} dy="0.34em" class="n c{i % 3}">{num(i + 1)}</text>
		{/each}
		<circle {cx} {cy} r="4" class="hub" />
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq" dir="ltr">{@html renderMathInText(eq)}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Button onclick={first} variant="gold">{t('Bend the radius', 'شعاع را خم کنید')}</Button>
	<Timeline bind:value={() => now, (v) => (laid = v)} bind:playing={going} min={0} max={TAU} duration={11} even label={t('Lay one radius after the other along the rim', 'شعاع‌ها را یکی پس از دیگری روی لبه بگذارید')} />
	<Slider bind:value={size} min={0.4} max={1} step={0.01} label={t('Size of the circle', 'اندازهٔ دایره')} format={() => ''} />
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 0.6rem 0 0;
	}
	.ring {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.6;
	}
	.wedge {
		fill: color-mix(in srgb, var(--gold) 26%, transparent);
	}
	.spoke {
		stroke: var(--ink-dim);
		stroke-width: 1.3;
		opacity: 0.75;
	}
	.piece {
		fill: none;
		stroke-width: 5;
	}
	.piece.c0 {
		stroke: var(--gold-bright);
	}
	.piece.c1 {
		stroke: var(--teal);
	}
	.piece.c2 {
		stroke: var(--violet);
	}
	.piece.bit {
		stroke: var(--rose);
	}
	.n {
		font-family: 'KaTeX_Main', serif;
		font-size: 19px;
		text-anchor: middle;
	}
	.n.c0 {
		fill: var(--gold-bright);
	}
	.n.c1 {
		fill: var(--teal);
	}
	.n.c2 {
		fill: var(--violet);
	}
	.hub {
		fill: var(--ink-bright);
	}
	.readout {
		text-align: center;
		padding: 0.1rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
		min-height: 3.3em;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 5.2em;
		}
	}
</style>
