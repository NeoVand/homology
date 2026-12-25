<script lang="ts">
	// Multiplying by k takes the whole number line and stretches it about 0; when k is negative the line
	// turns round. So a negative number, multiplied by a negative number, lands on the positive side.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { show, texNum } from './toolkit';

	let k = $state(2);
	let pick = $state(3);
	const tk = new Tween(2, { easing: cubicInOut });
	function choose(v: number) {
		k = v;
		tk.set(v, { duration: prefersReducedMotion.current ? 0 : 900 });
	}

	let W = $state(640);
	const H = 212;
	const Y1 = 52;
	const Y2 = 158;
	const unit = $derived((W - 16) / 13.2);
	const sx = (v: number) => W / 2 + v * unit;
	const small = $derived(W < 480);

	let svgEl = $state<SVGSVGElement>();
	let dragging = false;
	const at = (e: PointerEvent) => {
		const b = svgEl!.getBoundingClientRect();
		return ((e.clientX - b.left) / b.width) * W;
	};
	function down(e: PointerEvent) {
		if (e.button !== 0) return;
		dragging = true;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (!dragging) return;
		set((at(e) - W / 2) / unit / pick);
	}
	function set(v: number) {
		k = Math.round(Math.min(2, Math.max(-2, v)) * 10) / 10 + 0;
		tk.set(k, { duration: 0 });
	}
	function key(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.1 : 0;
		if (!d) return;
		e.preventDefault();
		set(k + d * Math.sign(pick));
	}
	const POINTS = [-3, -2, -1, 0, 1, 2, 3];
	const paren = (v: number) => (v < 0 ? `(${texNum(v)})` : texNum(v));
	const says = $derived.by(() => {
		const up = pick > 0;
		if (k === 0) return t('Everything lands on \\(0\\).', 'همه‌چیز روی \\(0\\) می‌افتد.');
		if (k > 0)
			return up
				? t('The line is only stretched or shrunk: right stays right.', 'محور فقط کش آمده یا جمع شده است: سمتِ راست همان راست می‌ماند.')
				: t('The line is only stretched or shrunk: left stays left.', 'محور فقط کش آمده یا جمع شده است: سمتِ چپ همان چپ می‌ماند.');
		return up
			? t('The minus sign has turned the line round: what was on the right is now on the left.', 'علامتِ منفی محور را پشت‌ورو کرده است: عددی که سمتِ راست بود حالا سمتِ چپ است.')
			: t('The minus sign has turned the line round: what was on the left is now on the right. Minus times minus is plus.', 'علامتِ منفی محور را پشت‌ورو کرده است: عددی که سمتِ چپ بود حالا سمتِ راست است. منفی در منفی می‌شود مثبت.');
	});
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg bind:svg={svgEl} viewBox="0 0 {W} {H}" maxHeight={H} label={t('Two number lines; threads join every number of the upper one to its multiple on the lower one', 'دو محور عددها؛ از هر عددِ محورِ بالا نخی به مضربش روی محورِ پایین کشیده شده است')}>
		<line x1="4" x2={W - 4} y1={Y1} y2={Y1} class="axis" />
		<line x1="4" x2={W - 4} y1={Y2} y2={Y2} class="axis" />
		{#each { length: 13 } as _, i (i)}
			<line x1={sx(i - 6)} x2={sx(i - 6)} y1={Y2 - 5} y2={Y2 + 5} class="tick" />
			<text x={sx(i - 6)} y={Y2 + 27} class="num" class:hit-num={Math.abs(k * pick - (i - 6)) < 0.01}>{show(i - 6)}</text>
		{/each}
		{#each POINTS as n (n)}
			<path d="M {sx(n)} {Y1} C {sx(n)} {Y1 + 46} {sx(n * tk.current)} {Y2 - 46} {sx(n * tk.current)} {Y2}" class="thread" class:neg={n < 0} class:zero={n === 0} class:on={n === pick} />
		{/each}
		{#each POINTS as n (n)}
			<circle cx={sx(n * tk.current)} cy={Y2} r="3.4" class="dot" class:neg={n < 0} class:zero={n === 0} />
		{/each}
		{#each POINTS as n (n)}
			{#if n !== 0}
				<g
					class="top"
					class:neg={n < 0}
					class:on={n === pick}
					role="button"
					tabindex="0"
					aria-pressed={n === pick}
					aria-label={t(`follow the number ${n}`, `دنبال کردنِ عددِ ${n}`)}
					onclick={() => (pick = n)}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							pick = n;
						}
					}}
				>
					<rect x={sx(n) - Math.max(16, unit / 2)} y={Y1 - 44} width={Math.max(32, unit)} height="60" class="hit" />
					<circle cx={sx(n)} cy={Y1} r={n === pick ? 6 : 4.5} class="knob" />
					<text x={sx(n)} y={Y1 - 16} class="num">{show(n)}</text>
				</g>
			{:else}
				<circle cx={sx(0)} cy={Y1} r="3.4" class="dot zero" />
				<text x={sx(0)} y={Y1 - 16} class="num">0</text>
			{/if}
		{/each}
		<g
			class="grip"
			class:neg={pick < 0}
			role="slider"
			tabindex="0"
			aria-label={t('the factor k; drag to stretch the line or turn it round', 'ضریبِ k؛ بکشید تا محور کش بیاید یا پشت‌ورو شود')}
			aria-valuemin={-2}
			aria-valuemax={2}
			aria-valuenow={k}
			onpointerdown={down}
			onpointermove={move}
			onpointerup={() => (dragging = false)}
			onpointercancel={() => (dragging = false)}
			onkeydown={key}
		>
			<circle cx={sx(pick * tk.current)} cy={Y2} r="22" class="hit" />
			<circle cx={sx(pick * tk.current)} cy={Y2} r="12.5" class="ring" />
			<circle cx={sx(pick * tk.current)} cy={Y2} r="8" class="knob" />
		</g>
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${paren(k)}\\cdot ${paren(pick)} = ${texNum(k * pick)}\\)`)}</div>
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => k, choose}
		label={t('Multiply by', 'ضرب در')}
		options={[2, 1, 0.5, 0, -1, -2].map((v) => ({ value: v, label: `\u2066${small ? '' : '× '}${v === 0.5 ? '½' : show(v)}\u2069` }))}
	/>
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 1rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.axis {
		stroke: rgba(200, 192, 170, 0.6);
		stroke-width: 1.5;
	}
	.tick {
		stroke: rgba(200, 192, 170, 0.5);
		stroke-width: 1.2;
	}
	.num {
		font-family: 'KaTeX_Main', serif;
		font-size: 16px;
		text-anchor: middle;
		fill: var(--ink-dim);
		pointer-events: none;
	}
	.hit-num {
		fill: var(--ink-bright);
	}
	.thread {
		fill: none;
		stroke: var(--gold);
		stroke-width: 1.4;
		opacity: 0.42;
		transition: opacity 0.2s;
	}
	.thread.neg {
		stroke: var(--violet);
	}
	.thread.zero {
		stroke: var(--ink-faint);
		stroke-dasharray: 3 4;
	}
	.thread.on {
		stroke-width: 3;
		opacity: 1;
	}
	.dot,
	.top .knob {
		fill: var(--gold);
	}
	.dot.neg,
	.top.neg .knob {
		fill: var(--violet);
	}
	.dot.zero {
		fill: var(--ink-dim);
	}
	.hit {
		fill: transparent;
	}
	.top {
		cursor: pointer;
		outline: none;
	}
	.top .num {
		fill: var(--gold-bright);
	}
	.top.neg .num {
		fill: var(--violet);
	}
	.top .knob {
		stroke: transparent;
		stroke-width: 7;
		transition: stroke 0.15s;
	}
	.top:hover .knob,
	.top:focus-visible .knob {
		stroke: var(--gold-glow);
	}
	.top.neg:hover .knob,
	.top.neg:focus-visible .knob {
		stroke: color-mix(in srgb, var(--violet) 35%, transparent);
	}
	.grip {
		cursor: grab;
		touch-action: pan-y;
		outline: none;
	}
	.grip:active {
		cursor: grabbing;
	}
	.grip .knob {
		fill: var(--gold-bright);
	}
	.grip .ring {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.4;
		opacity: 0.55;
	}
	.grip.neg .knob {
		fill: var(--violet);
	}
	.grip.neg .ring {
		stroke: var(--violet);
	}
	.grip:hover .ring,
	.grip:focus-visible .ring {
		opacity: 1;
		stroke-width: 2.4;
	}
	.readout {
		padding: 0.4rem 1.1rem 0.85rem;
		text-align: center;
		min-height: 5.6rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.92rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
