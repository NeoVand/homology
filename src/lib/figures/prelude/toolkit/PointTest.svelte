<script lang="ts">
	// An equation is a test on points. Drag a point about; every place it visits keeps a dot in the colour
	// of the answer, and the shape of the equation appears out of the dots that pass.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { tests, texNum, type TestName } from './toolkit';

	let which = $state<TestName>('circle');
	const T = $derived(tests[which]);
	let x = $state(1);
	let y = $state(1);
	let shown = $state(false);
	/** the places tried so far, for the equation in force */
	let seen = $state<Record<string, number>>({});
	const l = $derived(T.left(x, y));
	const r = $derived(T.right(x, y));
	const sign = (p: number, q: number) => Math.sign(Math.round((T.left(p, q) - T.right(p, q)) * 1e6));
	const s = $derived(sign(x, y));
	const mark = (p: number, q: number) => (seen[`${p},${q}`] = sign(p, q));
	function choose(v: TestName) {
		which = v;
		seen = {};
		shown = false;
		mark(x, y);
	}
	const passed = $derived(Object.values(seen).filter((v) => v === 0).length);

	const X = 5.5;
	const Y = 3.5;
	const U = 46;
	let svgEl = $state<SVGSVGElement>();
	let dragging = false;
	const snap = (v: number, m: number) => Math.min(m, Math.max(-m, Math.round(v * 2) / 2)) + 0;
	function to(p: number, q: number) {
		// mark the places in between too, so that a quick stroke leaves no gaps
		const n = Math.max(1, Math.round(Math.max(Math.abs(p - x), Math.abs(q - y)) * 2));
		const [x0, y0] = [x, y];
		for (let i = 1; i <= n; i++) mark(snap(x0 + ((p - x0) * i) / n, X), snap(y0 + ((q - y0) * i) / n, Y));
		[x, y] = [p, q];
	}
	function place(e: PointerEvent) {
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgEl!.getScreenCTM()!.inverse());
		to(snap(p.x / U, X), snap(-p.y / U, Y));
	}
	function key(e: KeyboardEvent) {
		const dx = e.key === 'ArrowRight' ? 0.5 : e.key === 'ArrowLeft' ? -0.5 : 0;
		const dy = e.key === 'ArrowUp' ? 0.5 : e.key === 'ArrowDown' ? -0.5 : 0;
		if (!dx && !dy) return;
		e.preventDefault();
		to(snap(x + dx, X), snap(y + dy, Y));
	}
	mark(1, 1);
	const fill = (v: number) => (v === 0 ? 'on' : v < 0 ? 'less' : 'more');
	const verdict = $derived(
		s === 0
			? t('The two sides agree: this point is on the shape.', 'دو طرف با هم برابرند: این نقطه عضوِ شکل است.')
			: s < 0
				? t('The left side is smaller: not on the shape.', 'طرفِ چپ کمتر است: این نقطه عضوِ شکل نیست.')
				: t('The left side is larger: not on the shape.', 'طرفِ چپ بیشتر است: این نقطه عضوِ شکل نیست.')
	);
</script>

<div class="scene">
	<Svg bind:svg={svgEl} viewBox="-272 -178 544 356" maxHeight={380} label={t('The plane; every point tried so far has a dot in the colour of its answer', 'صفحه؛ هر نقطه‌ای که امتحان شده به رنگِ جوابش دیده می‌شود')}>
		<line x1="-268" x2="262" y1="0" y2="0" class="axis" marker-end="url(#arrow-dim)" />
		<line y1="174" y2="-168" x1="0" x2="0" class="axis" marker-end="url(#arrow-dim)" />
		{#each [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5] as k (k)}
			<line x1={k * U} x2={k * U} y1="-4" y2="4" class="axis" />
			{#if Math.abs(k) < 4}<line y1={k * U} y2={k * U} x1="-4" x2="4" class="axis" />{/if}
		{/each}
		<text x={U} y="21" class="num">1</text>
		<text x="-11" y={-U} dy="0.34em" class="num">1</text>
		{#if shown}<path d={T.path(U)} class="shape" />{/if}
		{#each Object.entries(seen) as [at, v] (at)}
			{@const [p, q] = at.split(',').map(Number)}
			<circle cx={p * U} cy={-q * U} r={v === 0 ? 5 : 3} class="seen {fill(v)}" />
		{/each}
		<rect x="-272" y="-178" width="544" height="356" class="hit" role="presentation" onpointerdown={place} />
		<g
			class="grip {fill(s)}"
			role="slider"
			tabindex="0"
			aria-label={t('the point under test', 'نقطه‌ای که آزمایش می‌شود')}
			aria-valuemin={-X}
			aria-valuemax={X}
			aria-valuenow={x}
			aria-valuetext="({x}, {y})"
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
			<circle cx={x * U} cy={-y * U} r="24" class="hit" />
			<circle cx={x * U} cy={-y * U} r="9" class="knob" />
		</g>
		<SvgTeX x={x * U + (x > 3 ? -14 : 14)} y={-y * U - 18} tex={`(${texNum(x)}, ${texNum(y)})`} size={16} anchor={x > 3 ? 'end' : 'start'} color="var(--ink-bright)" />
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq {fill(s)}">{@html renderMathInText(`\\(${T.sum(x, y)} ${s === 0 ? '=' : s < 0 ? '<' : '>'} ${T.other(x, y)}\\)`)}</div>
	<div class="sub">{@html renderMathInText(`${t('The test is', 'آزمون این است:')} \\(${T.tex}\\). ${verdict}`)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => which, choose}
		label={t('Equation', 'معادله')}
		options={[
			{ value: 'circle', label: '\u2066x² + y² = 4\u2069' },
			{ value: 'line', label: '\u20662x + y = 3\u2069' },
			{ value: 'bowl', label: '\u2066y = x²\u2069' }
		]}
	/>
	<Button onclick={() => (shown = !shown)} variant={passed > 3 && !shown ? 'gold' : 'ghost'}>{shown ? t('Hide the shape', 'شکل را پنهان کنید') : t('Draw the shape', 'شکل را بکشید')}</Button>
</Controls>

<style>
	.scene {
		direction: ltr;
		padding: 0.4rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.axis {
		stroke: rgba(200, 192, 170, 0.5);
		stroke-width: 1.3;
	}
	.num {
		font-family: 'KaTeX_Main', serif;
		font-size: 14px;
		text-anchor: middle;
		fill: var(--ink-dim);
	}
	.shape {
		fill: none;
		stroke: var(--gold);
		stroke-width: 3;
		opacity: 0.75;
	}
	.seen.on {
		fill: var(--gold-bright);
	}
	.seen.less {
		fill: var(--teal);
		opacity: 0.65;
	}
	.seen.more {
		fill: var(--violet);
		opacity: 0.65;
	}
	.hit {
		fill: transparent;
	}
	.grip {
		cursor: grab;
		touch-action: none;
		outline: none;
		--c: var(--gold-bright);
	}
	.grip.less {
		--c: var(--teal);
	}
	.grip.more {
		--c: var(--violet);
	}
	.grip:active {
		cursor: grabbing;
	}
	.knob {
		fill: var(--panel-solid);
		stroke: var(--c);
		stroke-width: 3;
	}
	.grip:hover .knob,
	.grip:focus-visible .knob,
	.grip.on .knob {
		fill: var(--c);
	}
	.readout {
		text-align: center;
		padding: 0.2rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
	}
	.eq.on {
		color: var(--gold-bright);
	}
	.eq.less {
		color: var(--teal);
	}
	.eq.more {
		color: var(--violet);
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
