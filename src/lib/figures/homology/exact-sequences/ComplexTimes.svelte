<script lang="ts">
	// To multiply by z is to turn the plane and stretch it, so that 1 lands on z. Every other point goes
	// along, and where w lands is the product zw.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { angle, inverse, part, size2, texC, texRoot, times, type C } from './complex';

	type Mode = 'any' | 'square' | 'back';
	let mode = $state<Mode>('any');
	let z = $state<C>([1, 1]);
	let w0 = $state<C>([2, 1]);
	const w = $derived<C>(mode === 'any' ? w0 : mode === 'square' ? z : inverse(z));
	const zw = $derived<C>(mode === 'back' ? [1, 0] : times(z, w));

	const s = new Tween(0, { easing: cubicInOut });
	const out = $derived(s.target > 0.5);
	const go = (to: number) => s.set(to, { duration: prefersReducedMotion.current ? 0 : 1700 });

	/** what the plane has been multiplied by so far */
	const m = $derived(part(z, s.current));
	const now = $derived(times(m, w));

	const [HX, HY] = [272, 196];
	let held = $state<'z' | 'w' | null>(null);
	/** pixels per unit: as large as the points allow, changed only when nothing is being dragged */
	const fit = $derived.by(() => {
		const most = (i: 0 | 1) => Math.max(...[z, w, zw].map((p) => Math.abs(p[i])));
		return Math.max(36, Math.min(64, HX / (most(0) + 0.9), HY / (most(1) + 0.75)));
	});
	const zoom = new Tween(52, { easing: cubicInOut });
	$effect(() => {
		if (!held) zoom.set(fit, { duration: prefersReducedMotion.current ? 0 : 450 });
	});
	const U = $derived(zoom.current);
	const at = ([x, y]: C) => `${(x * U).toFixed(2)} ${(-y * U).toFixed(2)}`;
	/** the grid, carried along: lines k + it and ik + t, each times m */
	const grid = $derived.by(() => {
		const r = Math.sqrt(size2(m));
		const K = Math.min(26, Math.ceil(12 / r));
		const far = 14 / r + K;
		const lines: { d: string; axis: boolean }[] = [];
		for (let k = -K; k <= K; k++) {
			lines.push({ d: `M ${at(times(m, [k, -far]))} L ${at(times(m, [k, far]))}`, axis: k === 0 });
			lines.push({ d: `M ${at(times(m, [-far, k]))} L ${at(times(m, [far, k]))}`, axis: k === 0 });
		}
		return lines;
	});
	const tri = $derived(`M 0 0 L ${at(m)} L ${at(now)} Z`);
	const start = $derived(`M 0 0 L ${at([1, 0])} L ${at(w)} Z`);

	let svgEl = $state<SVGSVGElement>();
	const half = (v: number) => Math.round(v * 2) / 2 + 0;
	function put(which: 'z' | 'w', p: C) {
		// inside this circle no product leaves the picture; 0 is left out, since it has no direction
		const r = Math.sqrt(size2(p));
		const q = (r > 2.24 ? [half((p[0] * 2.2) / r), half((p[1] * 2.2) / r)] : [half(p[0]), half(p[1])]) as C;
		if (!size2(q) || size2(q) > 5.01) return;
		if (which === 'z') z = q;
		else w0 = q;
	}
	function drag(e: PointerEvent) {
		if (!held) return;
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgEl!.getScreenCTM()!.inverse());
		put(held, [p.x / U, -p.y / U]);
	}
	function key(which: 'z' | 'w', e: KeyboardEvent) {
		const dx = e.key === 'ArrowRight' ? 0.5 : e.key === 'ArrowLeft' ? -0.5 : 0;
		const dy = e.key === 'ArrowUp' ? 0.5 : e.key === 'ArrowDown' ? -0.5 : 0;
		if (!dx && !dy) return;
		e.preventDefault();
		const p = which === 'z' ? z : w0;
		let q: C = [p[0] + dx, p[1] + dy];
		if (!size2(q)) q = [q[0] + dx, q[1] + dy];
		put(which, q);
	}

	const V = '#a493ff';
	const G = '#f4d79c';
	const T = '#5fd6cf';
	const col = (c: string, x: string) => `\\textcolor{${c}}{${x}}`;
	const br = (c: C) => (c[0] && c[1] ? `(${texC(c)})` : c[0] < 0 || c[1] < 0 ? `(${texC(c)})` : texC(c));
	const eq = $derived(
		mode === 'square'
			? `\\(${col(V, br(z))}^2 = ${col(G, texC(zw))}\\)`
			: `\\(${col(V, br(z))} \\cdot ${col(T, br(w))} ${mode === 'back' && size2(z) * 100 !== Math.round(size2(z) * 100) ? '\\approx' : '='} ${col(G, texC(zw))}\\)`
	);
	const inv = $derived.by(() => {
		const r = texRoot(size2(z));
		return r === '1' ? '1' : `\\tfrac{1}{${r}}`;
	});
	const sizes = $derived(`\\(${texRoot(size2(z))} \\cdot ${mode === 'back' ? inv : texRoot(size2(w))} = ${texRoot(size2(zw))}\\)`);
	const deg = (v: number) => {
		const r = Math.round(v * 10) / 10 + 0;
		return `${r < 0 ? `(${r}^\\circ)` : `${r}^\\circ`}`;
	};
	const angles = $derived.by(() => {
		const [a, b] = [angle(z), mode === 'back' ? -angle(z) : angle(w)];
		const exact = [a, b, a + b].every((v) => Math.abs(v * 10 - Math.round(v * 10)) < 1e-9);
		return `\\(${deg(a)} + ${deg(b)} ${exact ? '=' : '\\approx'} ${deg(a + b)}\\)`;
	});
	const name = $derived(mode === 'any' ? 'zw' : mode === 'square' ? 'z^2' : '1');
	const wName = $derived(mode === 'any' ? 'w' : mode === 'square' ? '' : 'z^{-1}');
	/** a label beside a point, on the side away from 0 */
	const side = (p: C) => {
		const r = Math.sqrt(size2(p)) || 1;
		return { x: p[0] * U + (p[0] / r) * 21, y: -p[1] * U - (p[1] / r) * 21 };
	};
	const say = $derived(
		out
			? t('The whole plane has turned and stretched together: \\(1\\) has gone to \\(z\\), and the third corner of the triangle has gone to the product.', 'کلِ صفحه با هم چرخیده و کش آمده: \\(1\\) به \\(z\\) رفته، و گوشهٔ سومِ مثلث به حاصل‌ضرب.')
			: t('The thin triangle has corners \\(0\\), \\(1\\) and the number to be multiplied. Watch where it goes.', 'گوشه‌های مثلث \\(0\\) و \\(1\\) و عددی است که می‌خواهیم ضرب کنیم. ببینید کجا می‌رود.')
	);
</script>

{#snippet grip(which: 'z' | 'w', p: C, cls: string, free: boolean)}
	<g
		class="grip {cls}"
		class:free
		role={free ? 'slider' : 'img'}
		tabindex={free ? 0 : -1}
		aria-label={which}
		aria-valuemin={free ? -2 : undefined}
		aria-valuemax={free ? 2 : undefined}
		aria-valuenow={free ? p[0] : undefined}
		aria-valuetext={free ? texC(p) : undefined}
		onpointerdown={(e) => {
			if (e.button || !free) return;
			held = which;
			(e.currentTarget as Element).setPointerCapture(e.pointerId);
		}}
		onpointermove={drag}
		onpointerup={() => (held = null)}
		onpointercancel={() => (held = null)}
		onkeydown={(e) => free && key(which, e)}
	>
		{#if free}<circle cx={p[0] * U} cy={-p[1] * U} r="22" class="hit" />{/if}
		<circle cx={p[0] * U} cy={-p[1] * U} r={free ? 8 : 5} class="knob" />
	</g>
{/snippet}

<div class="scene">
	<Svg bind:svg={svgEl} viewBox="{-HX} {-HY} {2 * HX} {2 * HY}" maxHeight={400} label={t('The plane of complex numbers with two points, and the plane turned and stretched by one of them', 'صفحهٔ عددهای مختلط با دو نقطه، و همان صفحه وقتی یکی از آن دو آن را چرخانده و کشیده است')}>
		<line x1="-900" x2="900" y1="0" y2="0" class="base" />
		<line x1="0" x2="0" y1={-HY} y2={HY} class="base" />
		{#each grid as l, i (i)}<path d={l.d} class="grid" class:axis={l.axis} />{/each}
		<circle r={U} class="unit" />
		<path d={start} class="ghost" />
		<path d={tri} class="tri" />
		<circle r="3.4" class="zero" />
		<circle cx={U} r="3.4" class="zero" />
		<text x="-10" y="19" class="num">0</text>
		<text x={U + 9} y="19" class="num">1</text>
		<text x="-11" y={-U - 6} class="num it">i</text>
		<circle cx={zw[0] * U} cy={-zw[1] * U} r="8.5" class="goal" class:there={s.current > 0.99} />
		{#if mode !== 'back'}<SvgTeX {...side(zw)} tex={name} size={18} color="var(--gold-bright)" />{/if}
		<circle cx={now[0] * U} cy={-now[1] * U} r="5" class="mover" />
		{#if mode !== 'square'}
			{@render grip('w', w, 'teal', mode === 'any')}
			<SvgTeX {...side(w)} tex={wName} size={18} color="var(--teal)" />
		{/if}
		{@render grip('z', z, 'violet', true)}
		<SvgTeX {...side(z)} tex="z" size={18} color="var(--violet)" />
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="two">
		<span>{t('distances from the origin:', 'فاصله از مبدأ:')} {@html renderMathInText(sizes)}</span>
		<span>{t('angles:', 'زاویه‌ها:')} {@html renderMathInText(angles)}</span>
	</div>
	<div class="sub">{@html renderMathInText(say)}</div>
</div>
<Controls>
	<Segmented
		bind:value={mode}
		label={t('What to multiply by z', 'چه چیزی را در z ضرب کنیم')}
		options={[
			{ value: 'any', label: t('any two', 'هر دو عددی') },
			{ value: 'square', label: '\u2066z · z\u2069' },
			{ value: 'back', label: '\u2066z · z⁻¹\u2069' }
		]}
	/>
	<Button onclick={() => go(out ? 0 : 1)} variant={out ? 'ghost' : 'gold'}>{out ? t('Turn back', 'برگردانید') : t('Multiply by z', 'در z ضرب کنید')}</Button>
</Controls>

<style>
	.scene {
		direction: ltr;
		overflow: hidden;
		border-bottom: 1px solid rgba(200, 192, 170, 0.12);
		user-select: none;
		-webkit-user-select: none;
	}
	.base {
		stroke: rgba(200, 192, 170, 0.35);
		stroke-width: 1;
	}
	.grid {
		fill: none;
		stroke: var(--violet);
		stroke-width: 1;
		opacity: 0.2;
	}
	.grid.axis {
		opacity: 0.6;
		stroke-width: 1.5;
	}
	.unit {
		fill: none;
		stroke: rgba(200, 192, 170, 0.55);
		stroke-width: 1.2;
		stroke-dasharray: 3 4;
	}
	.ghost {
		fill: var(--teal-soft);
		stroke: var(--teal);
		stroke-width: 1.2;
		stroke-linejoin: round;
		opacity: 0.6;
	}
	.tri {
		fill: color-mix(in srgb, var(--gold) 26%, transparent);
		stroke: var(--gold);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.zero {
		fill: var(--ink);
	}
	.num {
		font-family: 'KaTeX_Main', serif;
		font-size: 14px;
		text-anchor: middle;
		fill: var(--ink-dim);
	}
	.num.it {
		font-family: 'KaTeX_Math', serif;
		font-style: italic;
		font-size: 16px;
	}
	.goal {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.6;
		stroke-dasharray: 3 3;
	}
	.goal.there {
		stroke-dasharray: none;
	}
	.mover {
		fill: var(--gold-bright);
	}
	.hit {
		fill: transparent;
	}
	.grip {
		outline: none;
		--c: var(--violet);
	}
	.grip.teal {
		--c: var(--teal);
	}
	.grip.free {
		cursor: grab;
		touch-action: none;
	}
	.grip.free:active {
		cursor: grabbing;
	}
	.knob {
		fill: var(--c);
		stroke: var(--c);
		stroke-width: 2.6;
	}
	.grip.free .knob {
		fill: var(--panel-solid);
	}
	.grip.free:hover .knob,
	.grip.free:focus-visible .knob {
		fill: var(--c);
	}
	.readout {
		text-align: center;
		padding: 0.3rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.2rem;
	}
	.two {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.1rem 1.8rem;
		margin-top: 0.35rem;
	}
	.sub {
		margin-top: 0.35rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.num {
			font-size: 20px;
		}
		.num.it {
			font-size: 22px;
		}
	}
</style>
