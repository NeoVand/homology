<script lang="ts">
	// Intervals on the number line. The notation is stretched over the piece of the line it stands for:
	// each bracket hangs above its own end, square when the end belongs to the interval, round when it does
	// not. Drag an end to move it, tap it to let it in or out, drag x to ask whether a number is inside.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { bracketTex, conditionTex, contains, kindOf, type Interval, type Kind } from './intervals';

	let a = $state(1);
	let b = $state(4);
	let inA = $state(true);
	let inB = $state(false);
	let endless = $state<'' | 'left' | 'right'>('');
	let x = $state(2.5);

	const I = $derived<Interval>({
		a: endless === 'left' ? null : a,
		b: endless === 'right' ? null : b,
		inA: endless !== 'left' && inA,
		inB: endless !== 'right' && inB
	});
	const kind = $derived(kindOf(I));
	const inside = $derived(contains(I, x));

	const PRESETS: Record<Kind, [boolean, boolean, '' | 'left' | 'right']> = {
		closed: [true, true, ''],
		open: [false, false, ''],
		'right-open': [true, false, ''],
		'left-open': [false, true, ''],
		'endless-right': [true, false, 'right'],
		'endless-left': [false, false, 'left']
	};
	function choose(k: Kind) {
		[inA, inB, endless] = PRESETS[k];
	}

	// ── the drawing, in true pixels: letters keep their size on a phone ──
	let W = $state(640);
	const H = 196;
	const LO = -1; // where the ends may stand
	const HI = 6;
	const Y = 116; // the number line
	const TOP = 34; // the brackets
	const LANE = Y + 56; // the bead of x
	const PAD = 14;
	const unit = $derived((W - 2 * PAD) / (HI - LO + 1.2));
	const sx = (v: number) => PAD + (v - LO + 0.6) * unit;
	const step = $derived(unit > 60 ? 0.1 : 0.25);
	const R = 7.5; // the dots at the ends

	const glide = { duration: () => (prefersReducedMotion.current ? 0 : 260), easing: cubicOut };
	// an end that is not there stands just outside the picture
	const ta = Tween.of(() => (endless === 'left' ? LO - 1.4 : a), glide);
	const tb = Tween.of(() => (endless === 'right' ? HI + 1.4 : b), glide);
	/** 0: square bracket, full dot; 1: round bracket, hollow dot */
	const ra = Tween.of(() => (I.inA ? 0 : 1), glide);
	const rb = Tween.of(() => (I.inB ? 0 : 1), glide);
	const xa = $derived(sx(ta.current));
	const xb = $derived(sx(tb.current));
	// where the bracket hangs: over its end, or at the edge of the picture when the interval has no end there
	const ha = $derived(Math.max(xa, 9));
	const hb = $derived(Math.min(xb, W - 9));

	/** An opening bracket at x = 0, from square (k = 0) to round (k = 1); dir = −1 turns it round. */
	function bracket(k: number, dir: 1 | -1) {
		const w = 7;
		const h = 15;
		const p = (u: number, v: number) => `${(dir * u).toFixed(2)} ${v.toFixed(2)}`;
		return `M ${p(w, -h)} L ${p(w * k, -h)} Q ${p(0, -h)} ${p(0, -h + h * k)} L ${p(0, h - h * k)} Q ${p(0, h)} ${p(w * k, h)} L ${p(w, h)}`;
	}
	const minus = (v: number) => String(v).replace('-', '−');

	const NAMES: Record<Kind, () => string> = {
		closed: () => t('Closed interval', 'بازهٔ بسته'),
		open: () => t('Open interval', 'بازهٔ باز'),
		'right-open': () => t('Half-open interval', 'بازهٔ نیم‌باز'),
		'left-open': () => t('Half-open interval', 'بازهٔ نیم‌باز'),
		'endless-right': () => t('Endless interval', 'بازهٔ بی‌پایان'),
		'endless-left': () => t('Endless interval', 'بازهٔ بی‌پایان')
	};
	const verdict = $derived.by(() => {
		const X = `\\(${x}\\)`;
		const J = `\\(${bracketTex(I)}\\)`;
		if (x === I.a || x === I.b)
			return inside
				? t(`${X} is in ${J}: this end has a square bracket.`, `${X} عضوِ ${J} است: این سر کروشه دارد.`)
				: t(`${X} is not in ${J}: this end has a round bracket.`, `${X} عضوِ ${J} نیست: این سر پرانتز دارد.`);
		return inside
			? t(`${X} is in ${J}, because \\(${conditionTex(I, String(x))}\\).`, `${X} عضوِ ${J} است، چون \\(${conditionTex(I, String(x))}\\).`)
			: t(`${X} is not in ${J}: it lies outside.`, `${X} عضوِ ${J} نیست: بیرونِ آن است.`);
	});

	// ── dragging and tapping ──
	let svgEl = $state<SVGSVGElement>();
	type Grip = 'a' | 'b' | 'x';
	let drag: Grip | null = null;
	let from = 0;
	let moved = false;
	function at(e: PointerEvent) {
		const box = svgEl!.getBoundingClientRect();
		return ((e.clientX - box.left) / box.width) * W;
	}
	const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
	function place(g: Grip, v: number) {
		if (g === 'a') a = clamp(Math.round(v), LO, b - 1);
		else if (g === 'b') b = clamp(Math.round(v), a + 1, HI);
		else x = Math.round(clamp(Math.round(v / step) * step, LO - 0.5, HI + 0.5) * 100) / 100 + 0;
	}
	function down(e: PointerEvent, g: Grip) {
		if (e.button !== 0) return;
		drag = g;
		from = at(e);
		moved = false;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (!drag) return;
		const px = at(e);
		if (!moved && Math.abs(px - from) < 5) return;
		moved = true;
		place(drag, (px - PAD) / unit + LO - 0.6);
	}
	function up(e: PointerEvent) {
		if (!drag) return;
		if (!moved && e.type === 'pointerup') toggle(drag);
		drag = null;
	}
	function toggle(g: Grip) {
		if (g === 'a') inA = !inA;
		if (g === 'b') inB = !inB;
	}
	function key(e: KeyboardEvent, g: Grip) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
		if (d) place(g, (g === 'a' ? a : g === 'b' ? b : x) + d * (g === 'x' ? step : 1));
		else if (g !== 'x' && (e.key === ' ' || e.key === 'Enter')) toggle(g);
		else return;
		e.preventDefault();
	}
	const ends = $derived([
		{ g: 'a' as const, v: a, on: endless !== 'left', in: inA, px: xa, k: ra.current },
		{ g: 'b' as const, v: b, on: endless !== 'right', in: inB, px: xb, k: rb.current }
	]);
	// the name of the bead stands on the side where there is room
	const flip = $derived(sx(x) > W - 74);
</script>

<div class="line" bind:clientWidth={W} style="height:{H}px">
	<Svg bind:svg={svgEl} viewBox="0 0 {W} {H}" maxHeight={H} label={t('A number line with an interval on it; a bracket hangs above each end', 'محور عددها و بازه‌ای روی آن؛ بالای هر سرِ بازه کروشه یا پرانتزش آمده است')}>
		<defs>
			<linearGradient id="il-axis" x1="0" x2={W} y1="0" y2="0" gradientUnits="userSpaceOnUse">
				<stop offset="0" class="s0" /><stop offset="0.06" class="s1" /><stop offset="0.94" class="s1" /><stop offset="1" class="s0" />
			</linearGradient>
			<linearGradient id="il-beam" x1="0" x2={W} y1="0" y2="0" gradientUnits="userSpaceOnUse">
				<stop offset="0" class="b0" /><stop offset="0.07" class="b1" /><stop offset="0.93" class="b1" /><stop offset="1" class="b0" />
			</linearGradient>
		</defs>

		<!-- the line and its numbers -->
		<rect x="0" y={Y - 0.8} width={W} height="1.6" fill="url(#il-axis)" />
		{#each { length: HI - LO + 1 } as _, i (i)}
			{@const v = LO + i}
			<line x1={sx(v)} x2={sx(v)} y1={Y - 6} y2={Y + 6} class="tick" />
		{/each}
		{#each [{ v: Math.SQRT2, s: '√2' }, { v: Math.PI, s: 'π' }] as m (m.s)}
			<line x1={sx(m.v)} x2={sx(m.v)} y1={Y - 9} y2={Y} class="tick small" />
			<text x={sx(m.v)} y={Y - 14} class="odd">{m.s}</text>
		{/each}

		<!-- the interval -->
		<g class="beam">
			<line x1={xa + R * ra.current} x2={xb - R * rb.current} y1={Y} y2={Y + 0.01} class="halo" stroke="url(#il-beam)" />
			<line x1={xa + R * ra.current} x2={xb - R * rb.current} y1={Y} y2={Y + 0.01} class="core" stroke="url(#il-beam)" />
		</g>

		<!-- the number in question -->
		<g class="ask" class:inside>
			<line x1={sx(x)} x2={sx(x)} y1={Y + 5} y2={LANE - 9} class="stem" />
			<circle cx={sx(x)} cy={Y} r="4" class="spot" />
		</g>
		{#each { length: HI - LO + 1 } as _, i (i)}
			<text x={sx(LO + i)} y={Y + 26} class="num">{minus(LO + i)}</text>
		{/each}

		<!-- the notation, stretched over the interval -->
		{#each ends as e (e.g)}
			{#if e.on}<line x1={e.px} x2={e.px} y1={TOP + 22} y2={Y - R - 4} class="hang" />{/if}
		{/each}
		<g class="note">
			<path d={bracket(ra.current, 1)} transform="translate({ha - 2} {TOP})" />
			<path d={bracket(rb.current, -1)} transform="translate({hb + 2} {TOP})" />
			<text x={ha + 8} y={TOP + 7.5} class="big">{I.a === null ? '−∞' : minus(I.a)},</text>
			<text x={hb - 8} y={TOP + 7.5} class="big end">{I.b === null ? '∞' : minus(I.b)}</text>
		</g>

		{#each ends as e (e.g)}
			{#if e.on}
				<g
					class="end-dot"
					role="slider"
					tabindex="0"
					aria-label={e.g === 'a' ? t('left end of the interval; space lets it in or out', 'سرِ چپِ بازه؛ با کلید فاصله جزء بازه می‌شود یا نمی‌شود') : t('right end of the interval; space lets it in or out', 'سرِ راستِ بازه؛ با کلید فاصله جزء بازه می‌شود یا نمی‌شود')}
					aria-valuemin={LO}
					aria-valuemax={HI}
					aria-valuenow={e.v}
					aria-valuetext={e.in ? t(`${e.v}, included`, `${e.v}، جزء بازه`) : t(`${e.v}, not included`, `${e.v}، بیرونِ بازه`)}
					onpointerdown={(ev) => down(ev, e.g)}
					onpointermove={move}
					onpointerup={up}
					onpointercancel={up}
					onkeydown={(ev) => key(ev, e.g)}
				>
					<rect x={e.px - (e.g === 'a' ? 14 : 26)} y={TOP - 22} width="40" height={Y - TOP + 44} class="hit" />
					<circle cx={e.px} cy={Y} r={R + 5} class="ring" />
					<circle cx={e.px} cy={Y} r={R} class="dot" />
					<circle cx={e.px} cy={Y} r={Math.max(0, R * (1 - e.k))} class="fill" />
				</g>
			{/if}
		{/each}

		<g
			class="bead"
			class:inside
			role="slider"
			tabindex="0"
			aria-label={t('the number x', 'عددِ x')}
			aria-valuemin={LO - 0.5}
			aria-valuemax={HI + 0.5}
			aria-valuenow={x}
			aria-valuetext={inside ? t(`${x}, in the interval`, `${x}، عضوِ بازه`) : t(`${x}, not in the interval`, `${x}، بیرونِ بازه`)}
			onpointerdown={(ev) => down(ev, 'x')}
			onpointermove={move}
			onpointerup={up}
			onpointercancel={up}
			onkeydown={(ev) => key(ev, 'x')}
		>
			<circle cx={sx(x)} cy={LANE} r="20" class="hit" />
			<circle cx={sx(x)} cy={LANE} r="8" class="knob" />
			<text x={sx(x) + (flip ? -16 : 16)} y={LANE + 5.5} class="name" class:end={flip}><tspan class="it">x</tspan> = {minus(x)}</text>
		</g>
	</Svg>
</div>

<div class="readout" aria-live="polite">
	<div class="what">
		<span class="kind ui">{NAMES[kind]()}</span>
		<span class="def">{@html renderMathInText(t(`all real numbers \\(x\\) with \\(${conditionTex(I)}\\)`, `همهٔ عددهای حقیقیِ \\(x\\) که \\(${conditionTex(I)}\\)`))}</span>
	</div>
	<div class="sub">
		{@html renderMathInText(verdict)}
	</div>
</div>
<Controls>
	<Segmented
		bind:value={() => kind, choose}
		label={t('Kind of interval', 'نوعِ بازه')}
		options={[
			{ value: 'closed', label: '\u2066[a, b]\u2069' },
			{ value: 'open', label: '\u2066(a, b)\u2069' },
			{ value: 'right-open', label: '\u2066[a, b)\u2069' },
			{ value: 'left-open', label: '\u2066(a, b]\u2069' },
			{ value: 'endless-right', label: '\u2066[a, ∞)\u2069' },
			{ value: 'endless-left', label: '\u2066(−∞, b)\u2069' }
		]}
	/>
</Controls>

<style>
	.line {
		direction: ltr; /* the number line runs from left to right in either edition */
		margin: 1rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.line :global(svg) {
		overflow: hidden;
	}
	.s0 {
		stop-color: #c8c0aa;
		stop-opacity: 0;
	}
	.s1 {
		stop-color: #c8c0aa;
		stop-opacity: 0.75;
	}
	.b0 {
		stop-color: var(--gold-bright);
		stop-opacity: 0;
	}
	.b1 {
		stop-color: var(--gold-bright);
		stop-opacity: 1;
	}
	.tick {
		stroke: rgba(200, 192, 170, 0.6);
		stroke-width: 1.3;
	}
	.tick.small {
		stroke-width: 1;
		stroke: rgba(200, 192, 170, 0.42);
	}
	.num,
	.odd {
		font-family: 'KaTeX_Main', serif;
		text-anchor: middle;
		paint-order: stroke;
		stroke: var(--panel-solid);
		stroke-width: 5px;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.num {
		font-size: 16px;
		fill: var(--ink-dim);
	}
	.odd {
		font-size: 13.5px;
		fill: var(--ink-faint);
		stroke-width: 3px;
	}
	.halo {
		stroke-width: 18;
		opacity: 0.16;
	}
	.core {
		stroke-width: 6;
	}
	.hang {
		stroke: var(--gold);
		stroke-width: 1.1;
		stroke-dasharray: 2 4;
		opacity: 0.55;
	}
	.note path {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.big {
		font-family: 'KaTeX_Main', serif;
		font-size: 25px;
		fill: var(--ink-bright);
		pointer-events: none;
	}
	.end {
		text-anchor: end;
	}
	.hit {
		fill: transparent;
	}
	.end-dot,
	.bead {
		cursor: grab;
		touch-action: pan-y;
		outline: none;
	}
	.end-dot:active,
	.bead:active {
		cursor: grabbing;
	}
	.end-dot .dot {
		fill: var(--panel-solid);
		stroke: var(--gold-bright);
		stroke-width: 2.6;
	}
	.end-dot .fill {
		fill: var(--gold-bright);
	}
	.end-dot .ring {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.2;
		opacity: 0;
		transition: opacity 0.15s;
	}
	.end-dot:hover .ring {
		opacity: 0.45;
	}
	.end-dot:focus-visible .ring {
		opacity: 1;
	}
	.stem {
		stroke-width: 1.4;
		stroke: var(--ink-faint);
		stroke-dasharray: 3 3;
	}
	.ask.inside .stem {
		stroke: var(--violet);
		stroke-dasharray: none;
	}
	.spot {
		fill: none;
		stroke: none;
	}
	.ask.inside .spot {
		fill: var(--violet);
		stroke: var(--panel-solid);
		stroke-width: 1.4;
	}
	.knob {
		fill: var(--panel-solid);
		stroke: var(--violet);
		stroke-width: 2.4;
		transition: fill 0.2s;
	}
	.bead.inside .knob {
		fill: var(--violet);
	}
	.bead:hover .knob,
	.bead:focus-visible .knob {
		stroke-width: 3.4;
	}
	.name {
		font-family: 'KaTeX_Main', serif;
		font-size: 17px;
		fill: var(--ink);
	}
	.name .it {
		font-family: 'KaTeX_Math', serif;
		font-style: italic;
	}
	.readout {
		padding: 0.7rem 1.1rem 0.85rem;
		text-align: center;
		min-height: 5.4rem;
	}
	.what {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		gap: 0.15rem 0.8rem;
	}
	.kind {
		color: var(--gold-bright);
		font-size: 0.86rem;
		letter-spacing: 0.02em;
	}
	.def {
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.92rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
