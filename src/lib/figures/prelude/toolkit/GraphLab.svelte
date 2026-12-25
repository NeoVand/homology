<script lang="ts">
	// The graph of a function: go across to x, then up to f(x), and leave a dot. For a straight line,
	// every step to the right climbs by the same amount, the slope.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { curves, show, texNum, type CurveName } from './toolkit';

	let kind = $state<CurveName>('line');
	let a = $state(0.5);
	let b = $state(1);
	let x = $state(2);
	const f = (v: number) => curves[kind](v, a, b);
	const y = $derived(f(x));
	const X = 5.2;
	const Y = 4.2;
	const U = 42;
	const px = (v: number) => v * U;
	const py = (v: number) => -v * U;
	const lo = $derived(kind === 'root' ? 0 : -X);
	const path = $derived.by(() => {
		const pts: string[] = [];
		const n = kind === 'line' || kind === 'abs' ? 104 : 260;
		for (let i = 0; i <= n; i++) {
			const v = lo + ((X - lo) * i) / n;
			const w = f(v);
			if (Math.abs(w) <= Y + 0.35) pts.push(`${px(v).toFixed(2)} ${py(w).toFixed(2)}`);
		}
		return 'M ' + pts.join(' L ');
	});
	const inside = $derived(Number.isFinite(y) && Math.abs(y) <= Y);

	let svgEl = $state<SVGSVGElement>();
	let dragging = false;
	const snap = (v: number) => Math.min(5, Math.max(-5, Math.round(v * 2) / 2)) + 0;
	function place(e: PointerEvent) {
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgEl!.getScreenCTM()!.inverse());
		x = snap(p.x / U);
	}
	function key(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' ? 0.5 : e.key === 'ArrowLeft' ? -0.5 : 0;
		if (!d) return;
		e.preventDefault();
		x = snap(x + d);
	}
	const br = (v: number) => (v < 0 ? `(${texNum(v)})` : texNum(v));
	const plus = (v: number) => (v < 0 ? ` - ${texNum(-v)}` : ` + ${texNum(v)}`);
	const rule = $derived(kind === 'line' ? `${a === 1 ? '' : a === -1 ? '-' : texNum(a)}${a === 0 ? '' : 'x'}${b === 0 || a === 0 ? '' : plus(b)}` : { square: 'x^2', root: '\\sqrt{x}', abs: '|x|' }[kind]);
	const name = $derived(kind === 'line' && a === 0 ? `f(x) = ${texNum(b)}` : `f(x) = ${rule}`);
	const at = $derived.by(() => {
		if (kind === 'root' && x < 0) return t(`\\(f(${texNum(x)})\\) does not exist: no number, multiplied by itself, gives \\(${texNum(x)}\\).`, `\\(f(${texNum(x)})\\) وجود ندارد: هیچ عددی ضرب در خودش \\(${texNum(x)}\\) نمی‌شود.`);
		const put = kind === 'line' ? `${texNum(a)}\\cdot ${br(x)}${plus(b)}` : kind === 'square' ? `${br(x)}^2` : kind === 'root' ? `\\sqrt{${texNum(x)}}` : `|${texNum(x)}|`;
		const v = texNum(y);
		const round = Math.abs(y * 100 - Math.round(y * 100)) > 1e-6;
		return `\\(f(${texNum(x)}) = ${put} ${round ? '\\approx' : '='} ${v}\\)`;
	});
	const says = $derived(
		{
			line: a === 0 ? t('Slope \\(0\\): the line is level.', 'شیبِ \\(0\\): خط افقی است.') : t(`One step to the right, and the line goes ${a > 0 ? 'up' : 'down'} by \\(${texNum(Math.abs(a))}\\): the slope is \\(${texNum(a)}\\).`, `با هر یک قدم به راست، خط \\(${texNum(Math.abs(a))}\\) ${a > 0 ? 'بالا' : 'پایین'} می‌رود: شیب \\(${texNum(a)}\\) است.`),
			square: t('A bowl: \\(x\\) and \\(-x\\) have the same square, and no square is negative.', 'یک کاسه: مربعِ \\(x\\) و \\(-x\\) یکی است، و هیچ مربعی منفی نیست.'),
			root: t('Half of the bowl, lying on its side: the root undoes the square.', 'نصفِ همان کاسه، به پهلو خوابیده: جذر کارِ مربع را برعکس می‌کند.'),
			abs: t('A sharp corner at \\(0\\): the distance from \\(0\\), whichever side you are on.', 'در \\(0\\) یک گوشهٔ تیز دارد: فاصله از \\(0\\)، از هر طرف که باشید.')
		}[kind]
	);
</script>

<div class="scene">
	<Svg bind:svg={svgEl} viewBox="-236 -192 472 384" maxHeight={390} label={t('The graph of a function, with the way from x up to f(x)', 'نمودارِ یک تابع، با راهی که از x به f(x) می‌رود')}>
		{#each { length: 11 } as _, i (i)}<line x1={px(i - 5)} x2={px(i - 5)} y1={py(4.3)} y2={py(-4.3)} class="grid" />{/each}
		{#each { length: 9 } as _, i (i)}<line x1={px(-5.3)} x2={px(5.3)} y1={py(i - 4)} y2={py(i - 4)} class="grid" />{/each}
		<line x1={px(-5.4)} x2={px(5.4)} y1="0" y2="0" class="axis" marker-end="url(#arrow-dim)" />
		<line y1={py(-4.4)} y2={py(4.4)} x1="0" x2="0" class="axis" marker-end="url(#arrow-dim)" />
		{#each [-4, -2, 2, 4] as k (k)}
			<text x={px(k)} y="18" class="num">{show(k)}</text>
			<text x="-8" y={py(k)} dy="0.34em" class="num v">{show(k)}</text>
		{/each}
		<path d={path} class="graph" />
		{#if kind === 'line' && a !== 0 && Math.abs(f(x + 1)) <= Y + 0.4 && inside}
			<path d="M {px(x)} {py(y)} H {px(x + 1)} V {py(f(x + 1))}" class="stair" />
		{/if}
		{#if inside}
			<line x1={px(x)} x2={px(x)} y1="0" y2={py(y)} class="up" />
			<line x1="0" x2={px(x)} y1={py(y)} y2={py(y)} class="over" />
			<circle cx="0" cy={py(y)} r="4.5" class="val" />
			<circle cx={px(x)} cy={py(y)} r="6.5" class="dot" />
		{/if}
		<rect x="-236" y="-192" width="472" height="384" class="hit" role="presentation" onpointerdown={place} />
		<g
			class="grip"
			role="slider"
			tabindex="0"
			aria-label="x"
			aria-valuemin={-5}
			aria-valuemax={5}
			aria-valuenow={x}
			onpointerdown={(e) => {
				if (e.button) return;
				dragging = true;
				(e.currentTarget as Element).setPointerCapture(e.pointerId);
			}}
			onpointermove={(e) => dragging && place(e)}
			onpointerup={() => (dragging = false)}
			onpointercancel={() => (dragging = false)}
			onkeydown={key}
		>
			<circle cx={px(x)} cy="0" r="24" class="hit" />
			<circle cx={px(x)} cy="0" r="8.5" class="knob" />
		</g>
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${name}\\)`)}<span class="gap"></span>{@html renderMathInText(at)}</div>
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={kind}
		label={t('Function', 'تابع')}
		options={[
			{ value: 'line', label: t('a line', 'خط') },
			{ value: 'square', label: '\u2066x²\u2069' },
			{ value: 'root', label: '\u2066√x\u2069' },
			{ value: 'abs', label: '\u2066|x|\u2069' }
		]}
	/>
	{#if kind === 'line'}
		<Slider bind:value={a} min={-2} max={2} step={0.5} label={t('Slope a', 'شیبِ a')} format={(v) => show(v)} />
		<Slider bind:value={b} min={-3} max={3} step={1} label={t('Start b', 'شروعِ b')} format={(v) => show(v)} />
	{/if}
</Controls>

<style>
	.scene {
		direction: ltr;
		padding: 0.4rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.grid {
		stroke: var(--ink);
		stroke-width: 0.7;
		opacity: 0.12;
	}
	.axis {
		stroke: rgba(200, 192, 170, 0.6);
		stroke-width: 1.4;
	}
	.num {
		font-family: 'KaTeX_Main', serif;
		font-size: 14px;
		text-anchor: middle;
		fill: var(--ink-dim);
	}
	.num.v {
		text-anchor: end;
	}
	.graph {
		fill: none;
		stroke: var(--gold);
		stroke-width: 3;
		stroke-linejoin: round;
	}
	.stair {
		fill: none;
		stroke: var(--rose);
		stroke-width: 2.4;
	}
	.up {
		stroke: var(--violet);
		stroke-width: 2.4;
	}
	.over {
		stroke: var(--teal);
		stroke-width: 1.6;
		stroke-dasharray: 4 4;
	}
	.val {
		fill: var(--teal);
	}
	.dot {
		fill: var(--gold-bright);
	}
	.hit {
		fill: transparent;
	}
	.grip {
		cursor: ew-resize;
		touch-action: none;
		outline: none;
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
		padding: 0.2rem 1rem 0.8rem;
		min-height: 5rem;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink-bright);
	}
	.eq :global(.katex) {
		white-space: nowrap;
	}
	.gap {
		display: inline-block;
		width: 1.6rem;
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.num {
			font-size: 20px;
		}
	}
</style>
