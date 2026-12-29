<script lang="ts">
	// A wheel of radius 1 rolls along a ruler and lays its painted rim down on it. The length laid down is
	// the angle turned, in radians; a whole turn lays down 2π, a little more than six radii.
	// And why that is so for every wheel (from the sixth film): under a magnifying glass the way across and the way round grow
	// together, so the one still fits into the other three times, and a bit is left over.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';

	const id = $props.id();
	const TAU = 2 * Math.PI;
	let view = $state<'roll' | 'lens'>('roll');
	let goal = $state(Math.PI / 2);
	const th = new Tween(Math.PI / 2, { easing: cubicInOut });
	function roll(v: number) {
		goal = v;
		th.set(v, { duration: prefersReducedMotion.current ? 0 : 300 + 420 * Math.abs(v - th.current) });
	}
	let W = $state(640);
	const u = $derived(W / 8.7);
	// (both pictures are equally high, so that nothing below them moves)
	const H = $derived(Math.max(2 * u + 74, W < 560 ? 196 : 290));
	const road = $derived(H - 56);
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

	// ── under the glass: how strong it is, and the two circles
	const glass = new Tween(3, { easing: cubicInOut });
	function look(v: 'roll' | 'lens') {
		view = v;
		if (v !== 'lens' || prefersReducedMotion.current) return;
		glass.set(1, { duration: 0 });
		glass.set(3, { duration: 2600, delay: 350 });
	}
	const G = $derived(Math.min(H / 2 - 8, 0.27 * W));
	const small = $derived((0.74 * G) / 3);
	const big = $derived(small * glass.current);
	const [sx, gx] = $derived([0.5 * W - 0.86 * G - 1.1 * small - 0.1 * W, 0.5 * W + 0.12 * G + 0.05 * W]);
	/** the way round, in pieces as long as the way across: three of them, and what is left */
	const piece = (x: number, r: number, i: number) => {
		const [a, b] = [Math.PI - 2 * i, i === 3 ? -Math.PI : Math.PI - 2 * (i + 1)];
		const p = (g: number) => `${x + r * Math.cos(g)} ${H / 2 - r * Math.sin(g)}`;
		return `M ${p(a)} A ${r} ${r} 0 0 1 ${p(b)}`;
	};
	/** the two lines from the small circle to the edge of the glass that touch both */
	const sight = $derived.by(() => {
		const a = Math.acos((small - G) / (gx - sx));
		return [1, -1].map((s) => `M ${sx + small * Math.cos(a)} ${H / 2 - s * small * Math.sin(a)} L ${gx + G * Math.cos(a)} ${H / 2 - s * G * Math.sin(a)}`);
	});
	const across = $derived(glass.current.toFixed(2));
	// (cut off and not rounded, because the digits go on)
	const round = $derived((Math.floor(100 * Math.PI * +across) / 100).toFixed(2));

	const eq = $derived(view === 'lens' ? `\\(\\dfrac{${round}\\ldots}{\\bdy{${across}}} = 3.14\\ldots = \\pi\\)` : nice ? `\\(${nice[0]}^\\circ = ${nice[1]}${nice[0] ? ` \\approx ${th.current.toFixed(2)}` : ''}\\)` : `\\(${deg.toFixed(1).replace(/\.0$/, '')}^\\circ \\approx ${th.current.toFixed(2)}\\)`);
	const says = $derived.by(() => {
		if (view === 'lens')
			return t(
				'The glass makes the rim and the line across longer by the same factor. So the line still fits round the rim three times, and a bit is left over.',
				'ذره‌بین پهنا و دورِ دایره را به یک نسبت بزرگ می‌کند. پس پهنا باز هم سه بار دورِ لبه جا می‌شود و یک ذره می‌ماند.'
			);
		const d = Math.round(deg);
		if (Math.abs(th.current - 1) < 0.01) return t('One radian: the rim has laid down exactly one radius.', 'یک رادیان: لبهٔ چرخ درست به اندازهٔ یک شعاع روی خط‌کش پهن شده است.');
		if (d === 90) return t('A quarter turn.', 'یک‌چهارمِ دور.');
		if (d === 180) return t('Half a turn lays down a little more than three radii: \\(\\pi\\) of them.', 'نیم دور کمی بیشتر از سه شعاع پهن می‌کند: درست \\(\\pi\\) تا.');
		if (d === 360) return t('A whole turn: the rim is \\(2\\pi\\) radii long.', 'یک دورِ کامل: درازای لبه \\(2\\pi\\) برابرِ شعاع است.');
		return t('The length laid down is the angle, in radians.', 'درازای تکه‌ای که پهن شده همان زاویه است، به رادیان.');
	});
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	{#if view === 'lens'}
		<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('A small circle, and the same circle under a magnifying glass: on both, the way across fits round the rim three times, and a bit is left over', 'دایره‌ای کوچک و همان دایره زیرِ ذره‌بین: روی هر دو، پهنای دایره سه بار دورِ لبه جا می‌شود و یک ذره می‌ماند')}>
			<defs>
				<linearGradient id="{id}-brass" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" class="b1" />
					<stop offset="0.45" class="b2" />
					<stop offset="0.62" class="b3" />
					<stop offset="1" class="b2" />
				</linearGradient>
				<linearGradient id="{id}-grip" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" class="g2" />
					<stop offset="0.35" class="g1" />
					<stop offset="1" class="g2" />
				</linearGradient>
				<radialGradient id="{id}-glass">
					<stop offset="0.55" class="l1" />
					<stop offset="1" class="l2" />
				</radialGradient>
			</defs>
			{#each sight as d, i (i)}<path {d} class="sight" />{/each}
			<g transform="translate({gx} {H / 2}) rotate(36)">
				<rect x={G - 1} y={-0.05 * G} width={0.16 * G} height={0.1 * G} fill="url(#{id}-brass)" />
				<rect x={G + 0.12 * G} y={-0.085 * G} width={0.52 * G} height={0.17 * G} rx={0.05 * G} fill="url(#{id}-grip)" />
				<rect x={G + 0.1 * G} y={-0.1 * G} width={0.07 * G} height={0.2 * G} rx={0.02 * G} fill="url(#{id}-brass)" />
				<rect x={G + 0.6 * G} y={-0.1 * G} width={0.07 * G} height={0.2 * G} rx={0.03 * G} fill="url(#{id}-brass)" />
			</g>
			<circle cx={gx} cy={H / 2} r={G} class="pane" fill="url(#{id}-glass)" />
			{#each [[sx, small, 0.6], [gx, big, 1]] as [x, r, k], j (j)}
				<line x1={x - r} x2={x + r} y1={H / 2} y2={H / 2} class="across" style="stroke-width:{2.4 + 1.4 * k}" />
				{#each [0, 1, 2, 3] as i (i)}<path d={piece(x, r, i)} class="piece p{i}" style="stroke-width:{2.4 + 2.2 * k}" />{/each}
				{#each [0, 1, 2, 3] as i (i)}
					{@const a = Math.PI - 2 * i}
					{@const d = 3.5 + 4 * k}
					<line x1={x + (r - d) * Math.cos(a)} y1={H / 2 - (r - d) * Math.sin(a)} x2={x + (r + d) * Math.cos(a)} y2={H / 2 - (r + d) * Math.sin(a)} class="cut" />
				{/each}
			{/each}
			{#each [1, 2, 3] as i (i)}
				<!-- (the second one keeps clear of the line across) -->
				{@const a = i === 2 ? 0.42 : Math.PI - 2 * i + 1}
				<text x={gx + (big - 17) * Math.cos(a)} y={H / 2 - (big - 17) * Math.sin(a) + 5.5} class="count p{i - 1}" style="opacity:{Math.min(1, Math.max(0, (big - 40) / 14))}">{i}</text>
			{/each}
			<circle cx={gx} cy={H / 2} r={G} class="frame" stroke="url(#{id}-brass)" stroke-width={0.075 * G} />
			<path d="M {gx - 0.86 * G * Math.cos(0.9)} {H / 2 - 0.86 * G * Math.sin(0.9)} A {0.86 * G} {0.86 * G} 0 0 1 {gx - 0.86 * G * Math.cos(1.45)} {H / 2 - 0.86 * G * Math.sin(1.45)}" class="gleam" />
		</Svg>
	{:else}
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
	{/if}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('What to see', 'چه چیزی را ببینیم')}
		options={[
			{ value: 'roll', label: t('Roll it out', 'غلتاندن') },
			{ value: 'lens', label: t('Under a magnifying glass', 'زیرِ ذره‌بین') }
		]}
	/>
	{#if view === 'roll'}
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
	{:else}
		<Slider bind:value={() => glass.current, (v) => glass.set(v, { duration: 0 })} min={1} max={3} step={0.01} label={t('How strong the glass is', 'ذره‌بین چند برابر می‌کند')} format={(v) => t(`${v.toFixed(1)} times`, `${num(v.toFixed(1)).replace('.', t('.', '٫'))} برابر`)} />
	{/if}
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
	.sight {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.2;
		stroke-dasharray: 3 5;
	}
	.b1 {
		stop-color: var(--day, #dcb566) var(--night, #f6dfb0);
	}
	.b2 {
		stop-color: var(--day, #96691a) var(--night, #ab8450);
	}
	.b3 {
		stop-color: var(--day, #d0a14a) var(--night, #f4d79c);
	}
	.g1 {
		stop-color: var(--day, #6a55b8) var(--night, #6b5bb4);
	}
	.g2 {
		stop-color: var(--day, #3a2c78) var(--night, #2f2757);
	}
	.l1 {
		stop-color: var(--panel-solid);
		stop-opacity: 0.92;
	}
	.l2 {
		stop-color: color-mix(in srgb, var(--blue, #6f9cff) 26%, var(--panel-solid));
	}
	.frame,
	.gleam {
		fill: none;
	}
	.gleam {
		stroke: var(--day, rgba(255, 255, 255, 0.95)) var(--night, rgba(255, 255, 255, 0.3));
		stroke-width: 3;
		stroke-linecap: round;
	}
	.across {
		stroke: var(--teal);
	}
	.piece {
		fill: none;
	}
	.piece.p0 {
		stroke: var(--gold-bright);
	}
	.piece.p1 {
		stroke: var(--violet);
	}
	.piece.p2 {
		stroke: var(--gold-bright);
	}
	.piece.p3 {
		stroke: var(--rose);
	}
	.cut {
		stroke: var(--ink-bright);
		stroke-width: 1.7;
	}
	.count {
		font-family: 'KaTeX_Main', serif;
		font-size: 17px;
		text-anchor: middle;
		fill: var(--ink-bright);
	}
	.readout {
		text-align: center;
		padding: 0.1rem 1rem 0.8rem;
		min-height: 7rem;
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
	@container (max-width: 480px) {
		.readout {
			min-height: 9.2rem;
		}
	}
</style>
