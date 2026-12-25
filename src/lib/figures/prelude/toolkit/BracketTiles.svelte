<script lang="ts">
	// (a + b)(c + d) is the area of a rectangle; cut both sides and it falls into four tiles.
	// Tie the two cuts together and the rectangle is a square: (a + b)² = a² + 2ab + b².
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';

	let kind = $state<'two' | 'square'>('square');
	let a = $state(6);
	let c0 = $state(5);
	const S = 10; // the whole width
	const sq = $derived(kind === 'square');
	const T = $derived(sq ? S : 8); // the whole height
	const c = $derived(sq ? a : c0);
	const b = $derived(S - a);
	const d = $derived(T - c);

	const U = 25;
	const X0 = 62;
	const Y0 = 34;
	const glide = { duration: () => (prefersReducedMotion.current ? 0 : 320), easing: cubicInOut };
	const h = Tween.of(() => T * U, glide);
	const ax = $derived(X0 + a * U);
	const cy = $derived(Y0 + c * U);
	const right = X0 + S * U;
	const bottom = $derived(Y0 + h.current);

	const tiles = $derived([
		{ k: 'ac', x: X0, y: Y0, w: ax - X0, h: cy - Y0, tex: sq ? 'a^2' : 'ac', v: a * c, cls: 'gold' },
		{ k: 'bc', x: ax, y: Y0, w: right - ax, h: cy - Y0, tex: sq ? 'ab' : 'bc', v: b * c, cls: 'violet' },
		{ k: 'ad', x: X0, y: cy, w: ax - X0, h: bottom - cy, tex: sq ? 'ab' : 'ad', v: a * d, cls: 'violet' },
		{ k: 'bd', x: ax, y: cy, w: right - ax, h: bottom - cy, tex: sq ? 'b^2' : 'bd', v: b * d, cls: 'teal' }
	]);

	let svgEl = $state<SVGSVGElement>();
	let dragging = false;
	const clamp = (v: number, hi: number) => Math.min(hi, Math.max(1, Math.round(v)));
	function move(e: PointerEvent) {
		if (!dragging) return;
		const m = svgEl!.getScreenCTM()!.inverse();
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
		const [u, v] = [(p.x - X0) / U, (p.y - Y0) / U];
		if (sq) a = clamp((u + v) / 2, S - 1);
		else {
			a = clamp(u, S - 1);
			c0 = clamp(v, T - 1);
		}
	}
	function key(e: KeyboardEvent) {
		const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		const dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
		if (!dx && !dy) return;
		e.preventDefault();
		if (sq) a = clamp(a + dx + dy, S - 1);
		else {
			a = clamp(a + dx, S - 1);
			c0 = clamp(c0 + dy, T - 1);
		}
	}
	const line = $derived(
		sq
			? `\\((a + b)^2 = a^2 + 2ab + b^2\\)`
			: `\\((a + b)(c + d) = ac + bc + ad + bd\\)`
	);
	const nums = $derived(
		sq ? `\\((${a} + ${b})^2 = ${a * a} + 2\\cdot ${a * b} + ${b * b} = ${S * S}\\)` : `\\((${a} + ${b})(${c} + ${d}) = ${a * c} + ${b * c} + ${a * d} + ${b * d} = ${S * T}\\)`
	);
</script>

<div class="scene">
	<Svg bind:svg={svgEl} viewBox="0 0 374 300" maxHeight={340} label={t('A rectangle cut into four tiles by one upright and one level cut', 'مستطیلی که با یک برشِ عمودی و یک برشِ افقی چهار تکه شده است')}>
		{#each tiles as q (q.k)}
			<rect x={q.x} y={q.y} width={Math.max(0, q.w)} height={Math.max(0, q.h)} class="tile {q.cls}" />
		{/each}
		{#each { length: S + 1 } as _, i (i)}<line x1={X0 + i * U} x2={X0 + i * U} y1={Y0} y2={bottom} class="grid" />{/each}
		{#each { length: T + 1 } as _, i (i)}<line x1={X0} x2={right} y1={Y0 + i * U} y2={Y0 + i * U} class="grid" />{/each}
		<rect x={X0} y={Y0} width={right - X0} height={h.current} class="rim" />
		<path d="M {ax} {Y0} V {bottom} M {X0} {cy} H {right}" class="cut" />
		{#each tiles as q (q.k)}
			{#if q.w > 24 && q.h > 24}<SvgTeX x={q.x + q.w / 2} y={q.y + q.h / 2} tex={q.tex} size={Math.min(q.w, q.h) > 44 ? 21 : 16} color="var(--ink-bright)" />{/if}
		{/each}
		<SvgTeX x={(X0 + ax) / 2} y={Y0 - 17} tex="a" size={19} color="var(--gold-bright)" />
		<SvgTeX x={(ax + right) / 2} y={Y0 - 17} tex="b" size={19} color="var(--teal)" />
		<SvgTeX x={X0 - 20} y={(Y0 + cy) / 2} tex={sq ? 'a' : 'c'} size={19} color="var(--gold-bright)" />
		<SvgTeX x={X0 - 20} y={(cy + bottom) / 2} tex={sq ? 'b' : 'd'} size={19} color="var(--teal)" />
		<g
			class="grip"
			role="slider"
			tabindex="0"
			aria-label={t('where the two cuts cross', 'جای برخوردِ دو برش')}
			aria-valuemin={1}
			aria-valuemax={S - 1}
			aria-valuenow={a}
			onpointerdown={(e) => {
				if (e.button) return;
				dragging = true;
				(e.currentTarget as Element).setPointerCapture(e.pointerId);
			}}
			onpointermove={move}
			onpointerup={() => (dragging = false)}
			onpointercancel={() => (dragging = false)}
			onkeydown={key}
		>
			<circle cx={ax} cy={cy} r="24" class="hit" />
			<circle cx={ax} cy={cy} r="8.5" class="knob" />
		</g>
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(line)}</div>
	<div class="sub">{@html renderMathInText(nums)}</div>
</div>
<Controls>
	<Segmented
		bind:value={kind}
		label={t('Shape', 'شکل')}
		options={[
			{ value: 'square', label: t('A square', 'مربع') },
			{ value: 'two', label: t('Any rectangle', 'مستطیلِ دلخواه') }
		]}
	/>
</Controls>

<style>
	.scene {
		direction: ltr;
		padding: 0.6rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.tile.gold {
		fill: color-mix(in srgb, var(--gold) 30%, transparent);
	}
	.tile.violet {
		fill: color-mix(in srgb, var(--violet) 26%, transparent);
	}
	.tile.teal {
		fill: color-mix(in srgb, var(--teal) 28%, transparent);
	}
	.grid {
		stroke: var(--ink);
		stroke-width: 0.6;
		opacity: 0.13;
	}
	.rim {
		fill: none;
		stroke: var(--gold);
		stroke-width: 1.6;
	}
	.cut {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2;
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
		stroke-width: 2.8;
	}
	.grip:hover .knob,
	.grip:focus-visible .knob {
		fill: var(--gold-bright);
	}
	.readout {
		padding: 0.3rem 0.8rem 0.8rem;
		text-align: center;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		color: var(--ink-dim);
		font-size: 0.96rem;
	}
</style>
