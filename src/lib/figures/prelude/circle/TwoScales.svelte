<script lang="ts">
	// One dial, two scales (from the sixth film): degrees and radians, and the way from one to the other over the question what part of a whole turn it is.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { part, pies } from './scales';

	let deg = $state(60);
	const shown = new Tween(60, { easing: cubicInOut });
	function go(d: number) {
		shown.set(d, { duration: prefersReducedMotion.current ? 0 : 300 + 4 * Math.abs(d - deg) });
		deg = d;
	}
	function set(d: number) {
		deg = Math.min(360, Math.max(0, d));
		shown.set(deg, { duration: 0 });
	}
	let W = $state(640);
	const narrow = $derived(W < 560);
	const H = $derived(narrow ? 306 : 330);
	const R = $derived(narrow ? 84 : 100);
	const [cx, cy] = $derived([W / 2, H / 2]);
	const rad = (d: number) => (d * Math.PI) / 180;
	const at = (d: number, r: number): [number, number] => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))];
	const NAMES = Array.from({ length: 12 }, (_, i) => 30 * i);

	let svg = $state<SVGSVGElement>();
	let held = false;
	function drag(e: PointerEvent) {
		if (!held) return;
		const b = svg!.getBoundingClientRect();
		const [x, y] = [((e.clientX - b.left) / b.width) * W - cx, cy - ((e.clientY - b.top) / b.height) * H];
		let d = (Math.atan2(y, x) * 180) / Math.PI;
		if (d < 0) d += 360;
		// (past zero one comes from below, and to a whole turn from above)
		if (deg > 270 && d < 45) d = 360;
		else if (deg < 90 && d > 315) d = 0;
		const near = 15 * Math.round(d / 15);
		set(Math.abs(d - near) < 3.5 ? near : Math.round(d));
	}
	function key(e: KeyboardEvent) {
		const s = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
		if (!s) return;
		e.preventDefault();
		set(e.shiftKey ? deg + s : 15 * Math.round((deg + 15 * s) / 15));
	}
	const p = $derived(part(deg));
	/** the whole turn in equal parts, where the angle is one of them */
	const cuts = $derived(p.nice && p.a === 1 && p.b > 1 && p.b <= 12 ? p.b : 0);
	const turnText = $derived(p.nice ? (p.b === 1 ? `${p.a}` : `\\tfrac{${p.a}}{${p.b}}`) : (deg / 360).toFixed(3));
	const eq = $derived.by(() => {
		if (!deg) return [`\\(0^\\circ = 0\\)`];
		const q = p.nice ? '=' : '\\approx';
		return [
			`\\(${deg}^\\circ ${q} \\bdy{${turnText}}\\)${deg === 360 ? t(' whole turn', ' دورِ کامل') : t(' of a turn', ' دور')}`,
			`\\(= \\bdy{${turnText}}\\cdot 2\\pi ${q} \\cyc{${p.nice ? pies(deg) : rad(deg).toFixed(2)}}\\)`
		];
	});
	const sub = $derived(t('Ask first what part of a whole turn it is. Then take that part of 360 degrees, or of two pi.', 'اول بپرسید چه کسری از یک دورِ کامل است. بعد همان کسر را از ۳۶۰ درجه بگیرید، یا از دو پی.'));
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg bind:svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('A dial with degrees and radians, and a hand that can be turned', 'صفحهٔ مدرجی با درجه و رادیان و عقربه‌ای که می‌شود چرخاند')}>
		{#if deg > 0}
			{#if shown.current > 359.9}<circle {cx} {cy} r={R} class="wedge" />
			{:else}<path d="M {cx} {cy} H {cx + R} A {R} {R} 0 {shown.current > 180 ? 1 : 0} 0 {at(shown.current, R).join(' ')} Z" class="wedge" />{/if}
		{/if}
		{#each { length: cuts } as _, i (i)}<path d="M {cx} {cy} L {at((360 * i) / cuts, R).join(' ')}" class="cut" />{/each}
		<circle {cx} {cy} r={R} class="ring" />
		{#each { length: 72 } as _, i (i)}
			{@const l = i % 6 === 0 ? 11 : i % 3 === 0 ? 8 : 4}
			<path d="M {at(5 * i, R).join(' ')} L {at(5 * i, R - l).join(' ')}" class="tick" />
		{/each}
		{#each NAMES as d (d)}
			{@const hot = d === deg % 360 && (deg > 0 || d === 0)}
			{@const out = Math.abs(Math.cos(rad(d)))}
			{@const [ax, ay] = at(d, R + 23 + 5 * out)}
			{@const [bx, by] = at(d, R + 49 + 11 * out)}
			<text x={ax} y={ay} dy="0.34em" class="deg" class:hot>{num(d)}°</text>
			<SvgTeX x={bx} y={by} tex={d ? pies(d) : '0'} size={d % 180 === 0 ? 16 : 17.5} color={hot ? 'var(--gold-bright)' : 'var(--gold)'} w={40} h={30} />
		{/each}
		<path d="M {cx} {cy} L {at(shown.current, R).join(' ')}" class="hand" />
		<circle {cx} {cy} r="4" class="hub" />
		<g
			class="grip"
			role="slider"
			tabindex="0"
			aria-label={t('the hand of the dial', 'عقربه')}
			aria-valuemin={0}
			aria-valuemax={360}
			aria-valuenow={deg}
			aria-valuetext="{num(deg)}°"
			onpointerdown={(e) => {
				if (e.button) return;
				held = true;
				(e.currentTarget as Element).setPointerCapture(e.pointerId);
			}}
			onpointermove={drag}
			onpointerup={() => (held = false)}
			onpointercancel={() => (held = false)}
			onkeydown={key}
		>
			<circle cx={at(shown.current, R)[0]} cy={at(shown.current, R)[1]} r="24" class="hit" />
			<circle cx={at(shown.current, R)[0]} cy={at(shown.current, R)[1]} r="8" class="knob" />
		</g>
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq" dir="ltr">{#each eq as e, i (i)}<span>{@html renderMathInText(e)}</span>{' '}{/each}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented bind:value={() => deg, go} label={t('Angle', 'زاویه')} options={[30, 45, 60, 90, 180, 270].map((d) => ({ value: d, label: `\u2066${num(d)}°\u2069` }))} />
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 0.6rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.wedge {
		fill: color-mix(in srgb, var(--gold) 26%, transparent);
	}
	.ring {
		fill: none;
		stroke: var(--blue);
		stroke-width: 1.8;
	}
	.tick {
		stroke: var(--ink-dim);
		stroke-width: 1.1;
	}
	.cut {
		stroke: var(--teal);
		stroke-width: 1.4;
		opacity: 0.8;
	}
	.deg {
		font-family: 'KaTeX_Main', serif;
		font-size: 14px;
		text-anchor: middle;
		fill: var(--ink-dim);
	}
	.deg.hot {
		fill: var(--ink-bright);
	}
	.hand {
		stroke: var(--gold-bright);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.hub {
		fill: var(--ink-bright);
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
		stroke: var(--gold-bright);
		stroke-width: 3;
	}
	.grip:hover .knob,
	.grip:focus-visible .knob {
		fill: var(--gold-bright);
	}
	.readout {
		text-align: center;
		padding: 0.1rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.18rem;
		color: var(--ink-bright);
		min-height: 2.4rem;
	}
	.eq span {
		display: inline-block;
		white-space: nowrap;
		margin: 0 0.05em;
	}
	.sub {
		margin-top: 0.2rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.eq {
			min-height: 4.6rem;
			line-height: 2.3rem;
		}
	}
</style>
