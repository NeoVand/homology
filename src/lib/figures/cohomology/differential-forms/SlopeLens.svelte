<script lang="ts">
	// The derivative through a magnifying glass. A point on a curve, a step h to
	// the right, and the slope of the line through the two points. The smaller the
	// step, the stronger the glass, so that the step always looks the same size;
	// what changes is the curve, which straightens, unless it has a corner.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { num, t } from '$lib/i18n';
	import { CURVES, STEPS, neat, slopeOver, type CurveId } from './slope';

	const uid = $props.id();
	let id = $state<CurveId>('square');
	const c = $derived(CURVES[id]);
	let at = $state<Record<CurveId, number>>({ square: 3, cube: 1, corner: 2 });
	const a = $derived(at[id]);
	let hi = $state(0);
	const h = $derived(STEPS[hi]);

	let cw = $state(800);
	const narrow = $derived(cw < 560);

	// ---- the graph ----
	const [X0, Y0, KX] = [46, 288, 62];
	const W = 4.35;
	const px = (x: number) => X0 + x * KX;
	const py = (y: number) => Y0 - y * c.ky;
	const TOP = 34;

	const smooth = Tween.of(() => Math.log(h), { duration: () => (prefersReducedMotion.current ? 0 : 900), easing: cubicInOut });
	const hs = $derived(Math.exp(smooth.current));
	/** magnification: the step is always drawn 62 px long under the glass */
	const mag = $derived(1 / hs);
	const RL = 112;
	const lens = $derived(narrow ? { x: 165, y: 448 } : { x: 500, y: 160 });
	const lx = (x: number) => lens.x + (x - a) * KX * mag;
	const ly = (y: number) => lens.y - (y - c.f(a)) * c.ky * mag;

	const line = (from: number, to: number, X: (x: number) => number, Y: (y: number) => number) => {
		const N = 160;
		let d = '';
		for (let i = 0; i <= N; i++) {
			const x = from + ((to - from) * i) / N;
			d += `${i ? 'L' : 'M'} ${X(x).toFixed(2)} ${Y(c.f(x)).toFixed(2)} `;
		}
		return d;
	};
	const span = $derived((RL * 1.5) / (KX * mag));
	const m = $derived((c.f(a + hs) - c.f(a)) / hs);

	// the small circle on the graph, and the two lines that lead from it to the glass
	const spot = $derived(Math.max(6, Math.min(RL / mag, 62)));
	const beam = $derived.by(() => {
		const [x, y] = [px(a), py(c.f(a))];
		const L = Math.hypot(lens.x - x, lens.y - y);
		const base = Math.atan2(lens.y - y, lens.x - x);
		const tilt = Math.acos((spot - RL) / L);
		return [1, -1].map((s) => {
			const [u, v] = [Math.cos(base + s * tilt), Math.sin(base + s * tilt)];
			return `M ${x + u * spot} ${y + v * spot} L ${lens.x + u * RL} ${lens.y + v * RL}`;
		});
	});

	let svg = $state<SVGSVGElement>();
	let held = false;
	const set = (x: number) => (at[id] = Math.round(Math.min(c.max, Math.max(0, x)) * 10) / 10);
	function take(e: PointerEvent) {
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg!.getScreenCTM()!.inverse());
		set((p.x - X0) / KX);
	}
	function key(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.1 : 0;
		if (!d) return;
		e.preventDefault();
		set(a + d);
	}
	const atCorner = $derived(id === 'corner' && a === 2);
</script>

<div bind:clientWidth={cw}>
	<Svg
		bind:svg
		viewBox={narrow ? '0 0 330 596' : '0 0 640 320'}
		maxHeight={narrow ? 640 : 400}
		label={t(
			'A curve with a point on it and a second point a step h to the right. A magnifying glass shows the place around the point, larger the smaller the step.',
			'یک منحنی با نقطه‌ای روی آن و نقطهٔ دیگری که به اندازهٔ گامِ h سمتِ راستش است. ذره‌بینی دور و برِ نقطه را نشان می‌دهد؛ هرچه گام کوچک‌تر، درشت‌نمایی بیشتر.'
		)}
	>
		<defs>
			<clipPath id="{uid}-g"><rect x={X0 - 6} y={TOP - 6} width={W * KX + 12} height={Y0 - TOP + 12} /></clipPath>
			<clipPath id="{uid}-l"><circle cx={lens.x} cy={lens.y} r={RL} /></clipPath>
		</defs>

		<!-- the graph -->
		<line x1={X0} y1={Y0} x2={X0 + W * KX} y2={Y0} class="axis" />
		<line x1={X0} y1={Y0} x2={X0} y2={TOP - 6} class="axis" />
		{#each [1, 2, 3, 4] as x (x)}
			<line x1={px(x)} y1={Y0 - 3} x2={px(x)} y2={Y0 + 3} class="axis" />
			<text x={px(x)} y={Y0 + 18} class="t-ui tick" text-anchor="middle">{x}</text>
		{/each}
		{#each c.ticks as y (y)}
			<line x1={X0 - 3} y1={py(y)} x2={X0 + 3} y2={py(y)} class="axis" />
			<text x={X0 - 10} y={py(y) + 4} class="t-ui tick" text-anchor="end">{y}</text>
		{/each}
		<g clip-path="url(#{uid}-g)">
			<path d={line(0, W, px, py)} class="curve" />
			<path d="M {px(a - 6)} {py(c.f(a) - 6 * m)} L {px(a + 6)} {py(c.f(a) + 6 * m)}" class="secant" />
			<path d="M {px(a)} {py(c.f(a))} H {px(a + hs)}" class="run" />
			<path d="M {px(a + hs)} {py(c.f(a))} V {py(c.f(a + hs))}" class="rise" />
			<circle cx={px(a + hs)} cy={py(c.f(a + hs))} r="4" class="second" />
		</g>
		{#each beam as d, i (i)}<path {d} class="beam" />{/each}
		<circle cx={px(a)} cy={py(c.f(a))} r={spot} class="spot" />

		<!-- the glass -->
		<circle cx={lens.x} cy={lens.y} r={RL} class="glass" />
		<g clip-path="url(#{uid}-l)">
			<path d="M {lx(a) - 300} {ly(c.f(a)) + (300 * m * c.ky) / KX} L {lx(a) + 300} {ly(c.f(a)) - (300 * m * c.ky) / KX}" class="secant" />
			<path d={line(a - span, a + span, lx, ly)} class="curve thick" />
			<path d="M {lx(a)} {ly(c.f(a))} H {lx(a + hs)}" class="run" />
			<path d="M {lx(a + hs)} {ly(c.f(a))} V {ly(c.f(a + hs))}" class="rise" />
			<circle cx={lx(a + hs)} cy={ly(c.f(a + hs))} r="5" class="second" />
			<circle cx={lx(a)} cy={ly(c.f(a))} r="6" class="first" />
		</g>
		<circle cx={lens.x} cy={lens.y} r={RL} class="ring" />
		<SvgTeX x={lx(a) + 31} y={ly(c.f(a)) + (m < 0 ? -15 : 15)} tex="h" size={17} color="var(--gold-bright)" w={24} h={24} />
		<text x={lens.x} y={lens.y + RL + 22} class="t-ui mag" text-anchor="middle">{t(`MAGNIFIED ×${Math.round(1 / h)}`, `بزرگ‌نماییِ ${num(Math.round(1 / h))} برابر`)}</text>

		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<rect
			x={X0}
			y={TOP - 6}
			width={W * KX}
			height={Y0 - TOP + 12}
			fill="transparent"
			class="aim"
			onpointerdown={(e) => {
				held = true;
				(e.currentTarget as Element).setPointerCapture(e.pointerId);
				take(e);
			}}
			onpointermove={(e) => held && take(e)}
			onpointerup={() => (held = false)}
			onpointercancel={() => (held = false)}
		/>
		<circle
			cx={px(a)}
			cy={py(c.f(a))}
			r="6.5"
			class="first handle"
			role="slider"
			tabindex="0"
			aria-label={t('The spot on the curve', 'جای نقطه روی منحنی')}
			aria-valuemin={0}
			aria-valuemax={c.max}
			aria-valuenow={a}
			onkeydown={key}
		/>
	</Svg>
</div>

<div class="table" dir="ltr">
	{#each STEPS as s, i (s)}
		<button type="button" class:on={i === hi} aria-pressed={i === hi} onclick={() => (hi = i)}>
			<span class="h"><TeX tex={`h = ${s}`} /></span>
			<span class="v"><TeX tex={neat(slopeOver(id, a, s))} /></span>
		</button>
	{/each}
	<div class="goal">
		<span class="h"><TeX tex={`h \\to 0`} /></span>
		<span class="v">{#if atCorner}<TeX tex="?" />{:else}<TeX tex={neat(c.d(a))} />{/if}</span>
	</div>
</div>
<p class="readout" aria-live="polite">
	{#if atCorner}
		{t('Steps to the right all give 1, steps to the left all give −1. The corner stays a corner under every glass, and has no slope.', 'گام به راست همیشه ۱ می‌دهد و گام به چپ همیشه ⁦−1⁩. این گوشه زیرِ هر ذره‌بینی گوشه می‌ماند و شیب ندارد.')}
	{:else}
		<TeX tex={`\\dfrac{F(${neat(a + h)}) - F(${neat(a)})}{${h}} = \\dfrac{${neat(c.f(a + h) - c.f(a))}}{${h}} = ${neat(slopeOver(id, a, h))}`} />
	{/if}
</p>
<Controls>
	<Segmented
		bind:value={id}
		label={t('Curve', 'منحنی')}
		options={[
			{ value: 'square', label: t('parabola', 'سهمی') },
			{ value: 'cube', label: t('cube', 'توانِ سوم') },
			{ value: 'corner', label: t('a corner', 'یک گوشه') }
		]}
	/>
</Controls>

<style>
	.axis {
		stroke: var(--ink-faint);
		stroke-width: 1;
	}
	.tick {
		font-size: 12px;
		fill: var(--ink-faint);
	}
	.curve {
		fill: none;
		stroke: var(--blue);
		stroke-width: 2.6;
	}
	.curve.thick {
		stroke-width: 4;
	}
	.secant {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 1.3;
		stroke-dasharray: 5 5;
	}
	.run,
	.rise {
		fill: none;
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.run {
		stroke: var(--gold-bright);
	}
	.rise {
		stroke: var(--violet);
	}
	.first {
		fill: var(--gold-bright);
		stroke: var(--panel-solid);
		stroke-width: 2;
	}
	.second {
		fill: var(--violet);
		stroke: var(--panel-solid);
		stroke-width: 1.5;
	}
	.handle {
		pointer-events: none;
	}
	.aim {
		cursor: ew-resize;
		touch-action: pan-y;
	}
	.spot {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 1.2;
	}
	.beam {
		stroke: var(--ink-faint);
		stroke-width: 1;
		opacity: 0.55;
	}
	.glass {
		fill: color-mix(in srgb, var(--blue) 7%, var(--panel-solid));
	}
	.ring {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 2.4;
	}
	.mag {
		font-size: 11.5px;
		letter-spacing: 0.06em;
	}
	:global([lang='fa']) .mag {
		letter-spacing: 0;
	}
	.table {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0.4rem;
		max-width: 34rem;
		margin: 0.2rem auto 0;
		padding: 0 0.8rem;
	}
	.table button,
	.goal {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		padding: 0.45rem 0.2rem;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: transparent;
		color: var(--ink-dim);
	}
	.table button {
		cursor: pointer;
	}
	.table button.on {
		border-color: var(--gold);
		background: color-mix(in srgb, var(--gold) 14%, transparent);
		color: var(--ink-bright);
	}
	.table button:focus-visible {
		outline: 2px solid var(--gold-bright);
		outline-offset: 2px;
	}
	.goal {
		border-style: dashed;
		color: var(--teal);
	}
	.h {
		font-size: 0.8rem;
		opacity: 0.85;
	}
	.readout {
		margin: 0;
		min-height: 4.2rem;
		padding: 0.8rem 1rem 0.6rem;
		text-align: center;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@media (max-width: 560px) {
		.table {
			gap: 0.25rem;
			padding: 0 0.4rem;
		}
		.h {
			font-size: 0.7rem;
		}
		.v {
			font-size: 0.85rem;
		}
	}
</style>
