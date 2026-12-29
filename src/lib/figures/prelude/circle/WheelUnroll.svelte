<script lang="ts">
	// A wheel of radius 1 rolls along a ruler and lays its painted rim down on it. The length laid down is
	// the angle turned, in radians; a whole turn lays down 2π, a little more than six radii.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';

	const TAU = 2 * Math.PI;
	let goal = $state(Math.PI / 2);
	const th = new Tween(Math.PI / 2, { easing: cubicInOut });
	function roll(v: number) {
		goal = v;
		th.set(v, { duration: prefersReducedMotion.current ? 0 : 300 + 420 * Math.abs(v - th.current) });
	}
	let W = $state(640);
	const u = $derived(W / 8.7);
	const H = $derived(2 * u + 74);
	const road = $derived(2 * u + 18);
	const x0 = $derived(1.2 * u);
	const cx = $derived(x0 + th.current * u);
	const cy = $derived(road - u);
	/** a point of the rim, at the angle a (anticlockwise from the right) */
	const on = (a: number, r = 1) => `${cx + r * u * Math.cos(a)} ${cy - r * u * Math.sin(a)}`;
	const left = $derived(TAU - th.current);
	const DOWN = -Math.PI / 2;

	let svgEl = $state<SVGSVGElement>();
	let grab: number | null = null;
	const at = (e: PointerEvent) => {
		const b = svgEl!.getBoundingClientRect();
		return (((e.clientX - b.left) / b.width) * W - x0) / u;
	};
	function set(v: number) {
		goal = Math.min(TAU, Math.max(0, Math.round((v * 180) / Math.PI) * (Math.PI / 180)));
		th.set(goal, { duration: 0 });
	}
	function key(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		set(goal + (d * 5 * Math.PI) / 180);
	}
	const deg = $derived((th.current * 180) / Math.PI);
	const NICE: [number, string][] = [
		[0, '0'],
		[30, '\\tfrac{\\pi}{6}'],
		[45, '\\tfrac{\\pi}{4}'],
		[60, '\\tfrac{\\pi}{3}'],
		[90, '\\tfrac{\\pi}{2}'],
		[120, '\\tfrac{2\\pi}{3}'],
		[180, '\\pi'],
		[270, '\\tfrac{3\\pi}{2}'],
		[360, '2\\pi']
	];
	const nice = $derived(NICE.find(([d]) => Math.abs(d - deg) < 0.01));
	const eq = $derived(nice ? `\\(${nice[0]}^\\circ = ${nice[1]}${nice[0] ? ` \\approx ${th.current.toFixed(2)}` : ''}\\)` : `\\(${deg.toFixed(1).replace(/\.0$/, '')}^\\circ \\approx ${th.current.toFixed(2)}\\)`);
	const says = $derived.by(() => {
		const d = Math.round(deg);
		if (Math.abs(th.current - 1) < 0.01) return t('One radian: the rim has laid down exactly one radius.', 'یک رادیان: لبهٔ چرخ درست به اندازهٔ یک شعاع روی خط‌کش پهن شده است.');
		if (d === 90) return t('A quarter turn.', 'یک‌چهارمِ دور.');
		if (d === 180) return t('Half a turn lays down a little more than three radii: \\(\\pi\\) of them.', 'نیم دور کمی بیشتر از سه شعاع پهن می‌کند: درست \\(\\pi\\) تا.');
		if (d === 360) return t('A whole turn: the rim is \\(2\\pi\\) radii long.', 'یک دورِ کامل: درازای لبه \\(2\\pi\\) برابرِ شعاع است.');
		return t('The length laid down is the angle, in radians.', 'درازای تکه‌ای که پهن شده همان زاویه است، به رادیان.');
	});
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg bind:svg={svgEl} viewBox="0 0 {W} {H}" maxHeight={H} label={t('A wheel rolling along a ruler and laying its rim down on it', 'چرخی که روی یک خط‌کش می‌غلتد و لبه‌اش را روی آن پهن می‌کند')}>
		<line x1="0" x2={W} y1={road} y2={road} class="road" />
		{#each { length: 7 } as _, i (i)}
			<line x1={x0 + i * u} x2={x0 + i * u} y1={road} y2={road + 9} class="tick" />
			<text x={x0 + i * u - (i === 3 ? 3 : 0)} y={road + 27} class="num">{i}</text>
		{/each}
		<line x1={x0 + Math.PI * u} x2={x0 + Math.PI * u} y1={road} y2={road + 30} class="mark" />
		<line x1={x0 + TAU * u} x2={x0 + TAU * u} y1={road} y2={road + 30} class="mark" />
		<SvgTeX x={x0 + Math.PI * u + 3} y={road + 42} tex="\pi" size={18} color="var(--violet)" />
		<SvgTeX x={x0 + TAU * u} y={road + 42} tex="2\pi" size={18} color="var(--violet)" />
		<circle {cx} {cy} r={u} class="disk" />
		{#if th.current > 0.01}
			{#if th.current < TAU - 0.01}
				<path d="M {cx} {cy} L {on(DOWN)} A {u} {u} 0 {th.current > Math.PI ? 1 : 0} 1 {on(DOWN - th.current)} Z" class="angle" />
			{:else}<circle {cx} {cy} r={u} class="angle" />{/if}
		{/if}
		<circle {cx} {cy} r={u} class="bare" />
		{#if left > 0.01}
			{#if left < TAU - 0.01}
				<path d="M {on(DOWN)} A {u} {u} 0 {left > Math.PI ? 1 : 0} 0 {on(DOWN + left)}" class="paint" />
			{:else}<circle {cx} {cy} r={u} class="paint" />{/if}
		{/if}
		<line x1={x0} x2={cx} y1={road} y2={road} class="paint laid" />
		<line x1={cx} y1={cy} x2={cx} y2={road} class="spoke" />
		<path d="M {cx} {cy} L {on(DOWN - th.current)}" class="spoke first" />
		<circle cx={on(DOWN - th.current).split(' ')[0]} cy={on(DOWN - th.current).split(' ')[1]} r="5" class="dab" />
		<circle cx={x0} cy={road} r="5" class="dab" />
		<g
			class="grip"
			role="slider"
			tabindex="0"
			aria-label={t('roll the wheel', 'چرخ را بغلتانید')}
			aria-valuemin={0}
			aria-valuemax={360}
			aria-valuenow={Math.round(deg)}
			onpointerdown={(e) => {
				if (e.button) return;
				grab = at(e) - th.current;
				(e.currentTarget as Element).setPointerCapture(e.pointerId);
			}}
			onpointermove={(e) => grab !== null && set(at(e) - grab)}
			onpointerup={() => (grab = null)}
			onpointercancel={() => (grab = null)}
			onkeydown={key}
		>
			<circle {cx} {cy} r={u} class="hit" />
			<circle {cx} {cy} r="7.5" class="knob" />
		</g>
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => goal, roll}
		label={t('Roll', 'چقدر بغلتد')}
		options={[
			{ value: 1, label: t('1 radian', '۱ رادیان') },
			{ value: Math.PI / 2, label: t('¼ turn', 'ربعِ دور') },
			{ value: Math.PI, label: t('½ turn', 'نیم دور') },
			{ value: TAU, label: t('1 turn', 'یک دور') }
		]}
	/>
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 1rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.road {
		stroke: rgba(200, 192, 170, 0.6);
		stroke-width: 1.4;
	}
	.tick {
		stroke: rgba(200, 192, 170, 0.6);
		stroke-width: 1.3;
	}
	.num {
		font-family: 'KaTeX_Main', serif;
		font-size: 15px;
		text-anchor: middle;
		fill: var(--ink-dim);
	}
	.mark {
		stroke: var(--violet);
		stroke-width: 1.6;
	}
	.disk {
		fill: color-mix(in srgb, var(--gold) 7%, transparent);
	}
	.angle {
		fill: color-mix(in srgb, var(--violet) 26%, transparent);
	}
	.bare {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.2;
		stroke-dasharray: 3 4;
	}
	.paint {
		fill: none;
		stroke: var(--gold);
		stroke-width: 5;
		stroke-linecap: round;
	}
	.paint.laid {
		stroke: var(--gold-bright);
	}
	.spoke {
		stroke: var(--ink-dim);
		stroke-width: 1.4;
	}
	.spoke.first {
		stroke: var(--violet);
		stroke-width: 2;
	}
	.dab {
		fill: var(--violet);
	}
	.grip {
		cursor: ew-resize;
		touch-action: pan-y;
		outline: none;
	}
	.hit {
		fill: transparent;
	}
	.knob {
		fill: var(--panel-solid);
		stroke: var(--gold-bright);
		stroke-width: 2.6;
	}
	.grip:hover .knob,
	.grip:focus-visible .knob {
		fill: var(--gold-bright);
	}
	.readout {
		text-align: center;
		padding: 0.1rem 1rem 0.8rem;
		min-height: 4.6rem;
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
	}
</style>
