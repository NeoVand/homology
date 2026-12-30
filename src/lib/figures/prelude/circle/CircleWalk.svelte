<script lang="ts">
	// Walk round the circle of radius 1. How far you are to the right is the cosine of your angle, how
	// high you are is its sine; written down along the way, the height draws a wave. And where the word comes from (from the sixth film): together
	// with its mirror image the piece of the rim is a bow, and half the string is the sine.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { show } from '$lib/figures/prelude/toolkit/toolkit';

	const TAU = 2 * Math.PI;
	let deg = $state(37);
	const th = new Tween((37 * Math.PI) / 180, { easing: cubicInOut });
	function go(d: number) {
		deg = d;
		th.set((d * Math.PI) / 180, { duration: prefersReducedMotion.current ? 0 : 250 + 6 * Math.abs(d - (th.current * 180) / Math.PI) });
	}
	let bow = $state(false);
	/** (the string of a bow that goes more than all the way round means nothing) */
	const bent = $derived(bow && th.current > 0.06 && th.current < Math.PI - 0.06);
	const c = $derived(Math.cos(th.current));
	const s = $derived(Math.sin(th.current));

	let W = $state(640);
	const wide = $derived(W >= 560);
	const R = $derived(wide ? Math.min(118, W * 0.17) : Math.min(104, W * 0.29));
	const cx = $derived(wide ? R + 40 : W / 2);
	const cy = $derived(R + 32);
	// the wave stands beside the circle, at the same heights, or below it on a narrow screen
	const wx = $derived(wide ? 2 * R + 92 : 30);
	const ww = $derived(W - wx - 22);
	const wr = $derived(wide ? R : 50);
	const wy = $derived(wide ? cy : 2 * R + 64 + 66);
	const H = $derived(wide ? 2 * R + 64 : wy + 80);
	const wavex = (a: number) => wx + (a / TAU) * ww;
	const wave = (f: (a: number) => number, to: number) => {
		const n = Math.max(2, Math.ceil(to / 0.05));
		return (
			'M ' +
			Array.from({ length: n + 1 }, (_, i) => (to * i) / n)
				.map((a) => `${wavex(a)} ${wy - wr * f(a)}`)
				.join(' L ')
		);
	};

	let svgEl = $state<SVGSVGElement>();
	let dragging = false;
	function set(d: number) {
		deg = ((Math.round(d) % 360) + 360) % 360;
		th.set((deg * Math.PI) / 180, { duration: 0 });
	}
	function drag(e: PointerEvent) {
		if (!dragging) return;
		const b = svgEl!.getBoundingClientRect();
		const [x, y] = [((e.clientX - b.left) / b.width) * W - cx, cy - ((e.clientY - b.top) / b.height) * H];
		set((Math.atan2(y, x) * 180) / Math.PI);
	}
	function key(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		set(deg + 5 * d);
	}
	const now = $derived((th.current * 180) / Math.PI);
	// 0, 1 and one half come out exactly, everything else is rounded
	const exact = (v: number) => Math.abs(2 * v - Math.round(2 * v)) < 1e-6;
	const f2 = (v: number) => (exact(v) ? String(Math.round(2 * v) / 2 + 0) : v.toFixed(2));
	const is = (v: number) => `${exact(v) ? '=' : '\\approx'} ${f2(v)}`;
	const wrap = (v: number) => (v < -0.005 ? `(${f2(v)})` : f2(v));
	const eq = $derived(`\\(\\textcolor{#f4d79c}{\\cos ${Math.round(now)}^\\circ ${is(c)}}\\)\u2003\\(\\textcolor{#5fd6cf}{\\sin ${Math.round(now)}^\\circ ${is(s)}}\\)`);
	const pyth = $derived.by(() => {
		if (bent) return t('The bow is a piece of the circle, and half of its string is the sine.', 'کمان تکه‌ای از دایره است و نصفِ زهِ آن سینوس.');
		if (bow) return t('There is a bow only for less than half a turn.', 'کمان فقط وقتی هست که کمتر از نیم‌دور رفته باشید.');
		return t('Pythagoras, in the shaded triangle:', 'فیثاغورس در مثلثِ رنگی:') + ` \\(${wrap(c)}^2 + ${wrap(s)}^2 ${exact(c) && exact(s) ? '=' : '\\approx'} 1\\)`;
	});
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg
		bind:svg={svgEl}
		viewBox="0 0 {W} {H}"
		maxHeight={H}
		label={t('A point walking round a circle, its two shadows, and the wave its height draws', 'نقطه‌ای که دورِ دایره می‌گردد، دو سایه‌اش، و موجی که ارتفاعش می‌کشد')}
	>
		<line x1={cx - R - 24} x2={cx + R + 24} y1={cy} y2={cy} class="axis" />
		<line x1={cx} x2={cx} y1={cy - R - 22} y2={cy + R + 22} class="axis" />
		<circle {cx} {cy} r={R} class="ring" />
		<path d="M {cx} {cy} H {cx + R * c} V {cy - R * s} Z" class="tri" />
		{#if bent}
			{#each ['wood', 'shine'] as w (w)}
				<path d="M {cx + R * c} {cy + R * s} A {R} {R} 0 {th.current > Math.PI / 2 ? 1 : 0} 0 {cx + R * c} {cy - R * s}" class={w} />
			{/each}
			<line x1={cx + R * c} y1={cy} x2={cx + R * c} y2={cy + R * s} class="string" />
		{/if}
		{#if now > 0.5}
			<path d="M {cx + 26} {cy} A 26 26 0 {now > 180 ? 1 : 0} 0 {cx + 26 * Math.cos(Math.min(th.current, 6.28))} {cy - 26 * Math.sin(Math.min(th.current, 6.28))}" class="arc" />
			<SvgTeX x={cx + 42 * Math.cos(th.current / 2)} y={cy - 42 * Math.sin(th.current / 2)} tex="\theta" size={17} color="var(--violet)" />
		{/if}
		<line x1={cx} y1={cy} x2={cx + R * c} y2={cy} class="cos" />
		<line x1={cx + R * c} y1={cy} x2={cx + R * c} y2={cy - R * s} class="sin" />
		<line x1={cx} y1={cy} x2={cx + R * c} y2={cy - R * s} class="arm" />

		<line x1={wx - 6} x2={wx + ww + 10} y1={wy} y2={wy} class="axis" />
		<line x1={wx} x2={wx} y1={wy - wr - 12} y2={wy + wr + 12} class="axis" />
		<text x={wx - 8} y={wy - wr} dy="0.34em" class="num end">1</text>
		<text x={wx - 8} y={wy + wr} dy="0.34em" class="num end">{show(-1)}</text>
		<path d={wave(Math.cos, TAU)} class="ghost cosw" />
		<path d={wave(Math.sin, TAU)} class="ghost sinw" />
		{#if now > 0.3}
			<path d={wave(Math.cos, th.current)} class="cosw" />
			<path d={wave(Math.sin, th.current)} class="sinw" />
		{/if}
		{#each [90, 180, 270, 360] as d (d)}
			<line x1={wavex((d * Math.PI) / 180)} x2={wavex((d * Math.PI) / 180)} y1={wy - 4} y2={wy + 4} class="axis" />
			<text x={wavex((d * Math.PI) / 180)} y={wy + (d === 270 ? -11 : 21)} class="num">{d}°</text>
		{/each}
		{#if wide}<line x1={cx + R * c} y1={cy - R * s} x2={wavex(th.current)} y2={wy - wr * s} class="link" />{/if}
		<circle cx={wavex(th.current)} cy={wy - wr * c} r="4.5" class="dot gold" />
		<circle cx={wavex(th.current)} cy={wy - wr * s} r="5.5" class="dot teal" />
		<g
			class="grip"
			role="slider"
			tabindex="0"
			aria-label={t('the point on the circle', 'نقطهٔ روی دایره')}
			aria-valuemin={0}
			aria-valuemax={360}
			aria-valuenow={deg}
			onpointerdown={(e) => {
				if (e.button) return;
				dragging = true;
				(e.currentTarget as Element).setPointerCapture(e.pointerId);
			}}
			onpointermove={drag}
			onpointerup={() => (dragging = false)}
			onpointercancel={() => (dragging = false)}
			onkeydown={key}
		>
			<circle cx={cx + R * c} cy={cy - R * s} r="24" class="hit" />
			<circle cx={cx + R * c} cy={cy - R * s} r="8.5" class="knob" />
		</g>
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{@html renderMathInText(pyth)}</div>
</div>
<Controls>
	<Segmented bind:value={() => deg, go} label={t('Angle', 'زاویه')} options={[0, 30, 45, 60, 90, 180].map((d) => ({ value: d, label: `\u2066${d}°\u2069` }))} />
	<Button onclick={() => go(deg >= 359 ? 0 : 360)}>{deg >= 359 ? t('Walk back', 'برگردید') : t('Walk on round', 'دور را کامل کنید')}</Button>
	<Toggle bind:checked={bow} label={t('Bow and string', 'کمان و زه')} />
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 0.8rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.axis {
		stroke: rgba(200, 192, 170, 0.5);
		stroke-width: 1.2;
	}
	.ring {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 1.8;
	}
	.tri {
		fill: color-mix(in srgb, var(--violet) 18%, transparent);
	}
	.arc {
		fill: none;
		stroke: var(--violet);
		stroke-width: 2;
	}
	.wood,
	.shine {
		fill: none;
		stroke: var(--day, #8a5426) var(--night, #a5703c);
		stroke-width: 9;
		stroke-linecap: round;
	}
	.shine {
		stroke: var(--day, #c4935a) var(--night, #d9a86c);
		stroke-width: 2.4;
	}
	.string {
		stroke: var(--ink-bright);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.cos {
		stroke: var(--gold);
		stroke-width: 5;
		stroke-linecap: round;
	}
	.sin {
		stroke: var(--teal);
		stroke-width: 5;
		stroke-linecap: round;
	}
	.arm {
		stroke: var(--violet);
		stroke-width: 2;
	}
	.cosw,
	.sinw {
		fill: none;
		stroke: var(--gold);
		stroke-width: 2.2;
	}
	.sinw {
		stroke: var(--teal);
		stroke-width: 3;
	}
	.ghost {
		stroke-width: 1.2;
		opacity: 0.35;
	}
	.link {
		stroke: var(--teal);
		stroke-width: 1.2;
		stroke-dasharray: 3 5;
		opacity: 0.8;
	}
	.dot.gold {
		fill: var(--gold);
	}
	.dot.teal {
		fill: var(--teal);
	}
	.num {
		font-family: 'KaTeX_Main', serif;
		font-size: 14px;
		text-anchor: middle;
		fill: var(--ink-dim);
		paint-order: stroke;
		stroke: var(--panel-solid);
		stroke-width: 5px;
		stroke-linejoin: round;
	}
	.num.end {
		text-anchor: end;
	}
	.grip {
		cursor: grab;
		touch-action: none;
		outline: none;
	}
	.grip:active {
		cursor: grabbing;
	}
	.hit {
		fill: transparent;
	}
	.knob {
		fill: var(--panel-solid);
		stroke: var(--violet);
		stroke-width: 3;
	}
	.grip:hover .knob,
	.grip:focus-visible .knob {
		fill: var(--violet);
	}
	.readout {
		text-align: center;
		padding: 0.1rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.12rem;
	}
	.sub :global(.katex) {
		white-space: nowrap;
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
</style>
