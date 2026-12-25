<script lang="ts">
	// Points push forward along a map; measurements pull back.
	// The reflex behind subscripts (homology, f_*) and superscripts (cohomology, f^*).
	// The map f itself never changes: only what is carried along it does.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { isFa, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';

	type Mode = 'push' | 'pull';
	type Pt = [number, number];
	let mode = $state<Mode>('push');
	let width = $state(720);
	const narrow = $derived(width < 560);
	const p = new Tween(1, { duration: 1500, easing: cubicInOut });

	// Six points of X and five of Y. The map keeps their order (so no arrows
	// cross) and sends two neighbours in X to the same point of Y. On a phone
	// the two sets lie one above the other and the order runs left to right.
	const f = [0, 1, 2, 2, 3, 4];
	/** the measurement g: a temperature at each point of Y */
	const g = [31, 24, 18, 11, 4];
	const wide = {
		box: '0 0 620 322',
		cX: [150, 134] as Pt,
		cY: [470, 134] as Pt,
		rx: 112,
		ry: 112,
		X: [[116, 54], [186, 78], [118, 108], [190, 142], [116, 170], [180, 206]] as Pt[],
		Y: [[446, 58], [504, 92], [448, 126], [506, 164], [452, 204]] as Pt[]
	};
	const tall = {
		box: '0 0 360 440',
		cX: [180, 96] as Pt,
		cY: [180, 336] as Pt,
		rx: 146,
		ry: 68,
		X: [[66, 90], [108, 124], [152, 72], [200, 118], [246, 74], [292, 106]] as Pt[],
		Y: [[72, 326], [124, 362], [176, 310], [234, 360], [288, 328]] as Pt[]
	};
	const L = $derived(narrow ? tall : wide);

	function mix(u: number): string {
		const stops = [
			[242, 208, 143],
			[95, 214, 207],
			[164, 147, 255]
		];
		const k = u < 0.5 ? 0 : 1;
		const s = u * 2 - k;
		return both(`rgb(${stops[k].map((v, i) => Math.round(v + (stops[k + 1][i] - v) * s)).join(',')})`);
	}
	const temp = (j: number) => mix(j / (g.length - 1));

	function run(m: Mode) {
		mode = m;
		p.set(0, { duration: 0 });
		p.set(1, { duration: prefersReducedMotion.current ? 0 : 1500 });
	}
	/** control points of the arrow from a to b */
	function bezier(a: Pt, b: Pt): [Pt, Pt, Pt, Pt] {
		if (narrow) {
			const m = (a[1] + b[1]) / 2;
			return [a, [a[0], m], [b[0], m], b];
		}
		const m = (a[0] + b[0]) / 2;
		return [a, [m, a[1]], [m, b[1]], b];
	}
	function along(a: Pt, b: Pt, s: number): Pt {
		const [q0, q1, q2, q3] = bezier(a, b);
		const r = 1 - s;
		const at = (i: 0 | 1) => r * r * r * q0[i] + 3 * r * r * s * q1[i] + 3 * r * s * s * q2[i] + s * s * s * q3[i];
		return [at(0), at(1)];
	}
	/** the arrow, from the edge of one disc to just short of the other */
	function curve(from: Pt, b: Pt, gap: number) {
		const a: Pt = narrow ? [from[0], from[1] + gap - 3] : [from[0] + gap - 3, from[1]];
		const end: Pt = narrow ? [b[0], b[1] - gap] : [b[0] - gap, b[1]];
		const q = bezier(a, end);
		return `M ${q[0].join(' ')} C ${q[1].join(' ')}, ${q[2].join(' ')}, ${q[3].join(' ')}`;
	}

	const text = $derived(
		mode === 'push'
			? isFa()
				? String.raw`**نقطه‌ها پیش می‌روند.** نقطهٔ \(x\) از \(X\) در امتداد پیکان به نقطهٔ \(f(x)\) از \(Y\) می‌رود. ممکن است دو نقطه به یک جا برسند، پس شاید اطلاعاتی از دست برود. همولوژی همین‌طور کار می‌کند: نگاشت \(f\colon X\to Y\) نگاشتِ \(f_*\colon H_n(X)\to H_n(Y)\) را می‌دهد؛ در همان جهت، و با اندیسِ پایین.`
				: String.raw`**Points push forward.** A point \(x\) of \(X\) goes to the point \(f(x)\) of \(Y\), along the arrow. Two points may land together, so information can be lost. Homology works this way: a map \(f\colon X\to Y\) gives \(f_*\colon H_n(X)\to H_n(Y)\), in the same direction, with a subscript.`
			: isFa()
				? String.raw`**اندازه‌ها پس می‌آیند.** دمایی مانند \(g\) روی \(Y\) دمایی هم روی \(X\) می‌سازد: برای هر نقطه، مقدار \(g\) را در جایی بخوانید که آن نقطه به آن می‌رسد. این همان \(g\circ f\) است. نگاشت هنوز از \(X\) به \(Y\) می‌رود، ولی اندازه از \(Y\) به \(X\) سفر کرده است. کوهمولوژی همین‌طور کار می‌کند: \(f^*\colon H^n(Y)\to H^n(X)\)؛ خلاف جهتِ پیکان، و با اندیسِ بالا.`
				: String.raw`**Measurements pull back.** A temperature \(g\) on \(Y\) gives a temperature on \(X\): at each point, read \(g\) where that point lands. This is \(g\circ f\). The map still goes from \(X\) to \(Y\), but the measurement has travelled from \(Y\) to \(X\). Cohomology works this way: \(f^*\colon H^n(Y)\to H^n(X)\), against the arrow, with a superscript.`
	);
</script>

<div class="pp" bind:clientWidth={width}>
	<Svg viewBox={L.box} maxHeight={narrow ? 560 : 380} label={t(
			'Two sets X and Y with a map f between them; points move forward along f, a temperature on Y moves backward to X',
			'دو مجموعهٔ X و Y با نگاشت f میان آن‌ها؛ نقطه‌ها در امتداد f پیش می‌روند و دمای روی Y به X پس می‌آید'
		)}>
		<defs>
			<linearGradient id="pp-temp" x1="0" y1="0" x2={narrow ? 1 : 0} y2={narrow ? 0 : 1}>
				<stop offset="0.08" stop-color="#f2d08f" stop-opacity="0.4" />
				<stop offset="0.5" stop-color="#5fd6cf" stop-opacity="0.32" />
				<stop offset="0.92" stop-color="#a493ff" stop-opacity="0.45" />
			</linearGradient>
		</defs>
		<ellipse cx={L.cX[0]} cy={L.cX[1]} rx={L.rx} ry={L.ry} class="blob" />
		<ellipse cx={L.cY[0]} cy={L.cY[1]} rx={L.rx} ry={L.ry} class="blob" class:temp={mode === 'pull'} />
		{#if narrow}
			<SvgTeX x={24} y={34} tex="X" size={24} color="var(--ink-bright)" w={34} h={30} />
			<SvgTeX x={24} y={404} tex="Y" size={24} color="var(--ink-bright)" w={34} h={30} />
		{:else}
			<SvgTeX x={42} y={34} tex="X" size={24} color="var(--ink-bright)" w={34} h={30} />
			<SvgTeX x={578} y={34} tex="Y" size={24} color="var(--ink-bright)" w={34} h={30} />
		{/if}

		<!-- the map f, always pointing the same way -->
		{#each L.X as x, i (i)}
			<path d={curve(x, L.Y[f[i]], mode === 'pull' ? 18 : 11)} class="arr" class:dim={mode === 'pull'} marker-end="url(#arrow-blue)" />
		{/each}
		{#if narrow}
			<path d="M 344 152 V 268" class="big" marker-end="url(#arrow-blue)" />
			<SvgTeX x={326} y={208} tex="f" size={20} color="var(--blue)" w={24} h={30} />
		{:else}
			<path d="M 214 268 H 402" class="big" marker-end="url(#arrow-blue)" />
			<SvgTeX x={310} y={250} tex={'f\\colon X\\to Y'} size={16} color="var(--blue)" w={160} h={26} />
		{/if}
		{#if mode === 'pull'}
			{#if narrow}
				<path d="M 16 268 V 152" class="big back" marker-end="url(#arrow-rose)" />
				<SvgTeX x={24} y={208} tex={'g\\circ f'} size={16} color="var(--rose)" w={60} h={30} anchor="start" />
				<SvgTeX x={180} y={422} tex={'g\\colon Y\\to\\R'} size={16} color="var(--ink-dim)" w={120} h={24} />
			{:else}
				<path d="M 402 306 H 214" class="big back" marker-end="url(#arrow-rose)" />
				<SvgTeX x={310} y={290} tex={'g\\ \\mapsto\\ g\\circ f'} size={16} color="var(--rose)" w={160} h={26} />
				<SvgTeX x={470} y={268} tex={'g\\colon Y\\to\\R'} size={16} color="var(--ink-dim)" w={120} h={24} />
			{/if}
		{/if}

		<!-- points of Y; in the second mode each shows its temperature -->
		{#each L.Y as y, j (j)}
			{#if mode === 'pull'}
				<circle cx={y[0]} cy={y[1]} r="14" class="val" style="fill:{temp(j)}" />
				<text x={y[0]} y={y[1]} dy="0.36em" class="num">{g[j]}</text>
			{:else}
				<circle cx={y[0]} cy={y[1]} r="8" class="ypt" />
			{/if}
		{/each}

		<!-- points of X, travelling forward, or receiving a temperature -->
		{#each L.X as x, i (i)}
			{@const y = L.Y[f[i]]}
			{#if mode === 'push'}
				{@const q = along(x, y, p.current)}
				<circle cx={x[0]} cy={x[1]} r="8" class="xpt ghost" />
				<circle cx={q[0]} cy={q[1]} r="8" class="xpt" />
			{:else}
				{@const q = along(x, y, 1 - p.current)}
				<circle cx={x[0]} cy={x[1]} r="8" class="xpt ghost" />
				<circle cx={q[0]} cy={q[1]} r="14" class="val" style="fill:{temp(f[i])}" />
				<text x={q[0]} y={q[1]} dy="0.36em" class="num">{g[f[i]]}</text>
			{/if}
		{/each}
	</Svg>
	<p class="readout" aria-live="polite">{@html renderMathInText(text)}</p>
	<Controls>
		<Segmented
			bind:value={mode}
			options={[
				{ value: 'push', label: t('Push points forward', 'نقطه‌ها را پیش ببرید') },
				{ value: 'pull', label: t('Pull a measurement back', 'اندازه را پس بیاورید') }
			]}
			label={t('Direction', 'جهت')}
			onchange={(m) => run(m)}
		/>
		<Button variant="ghost" onclick={() => run(mode)}>{t('Replay', 'دوباره')}</Button>
	</Controls>
</div>

<style>
	.pp > :global(svg) {
		padding: 0.8rem 0.4rem 0;
	}
	.blob {
		fill: rgba(116, 169, 255, 0.06);
		stroke: rgba(116, 169, 255, 0.35);
		stroke-width: 1.3;
	}
	.blob.temp {
		fill: url(#pp-temp);
	}
	.big {
		fill: none;
		stroke-width: 2.4;
		stroke: var(--blue);
	}
	.big.back {
		stroke: var(--rose);
	}
	.arr {
		fill: none;
		stroke: rgba(116, 169, 255, 0.6);
		stroke-width: 1.4;
	}
	.arr.dim {
		stroke: rgba(116, 169, 255, 0.4);
	}
	.ypt {
		fill: rgba(20, 28, 52, 0.95);
		stroke: rgba(200, 192, 170, 0.55);
		stroke-width: 1.2;
	}
	.xpt {
		fill: #f2d08f;
		stroke: #fff6dc;
		stroke-width: 1.2;
		filter: drop-shadow(0 0 5px rgba(242, 208, 143, 0.8));
	}
	.xpt.ghost {
		fill: rgba(9, 14, 27, 0.7);
		stroke: rgba(242, 208, 143, 0.5);
		stroke-dasharray: 2 2;
		filter: none;
	}
	.val {
		stroke: rgba(255, 255, 255, 0.85);
		stroke-width: 1.2;
	}
	.num {
		font-family: var(--font-ui);
		font-size: 12.5px !important;
		font-weight: 650;
		fill: #0b1122 !important;
		text-anchor: middle;
	}
	.readout {
		margin: 0.6rem 1.3rem 0.9rem !important;
		text-align: center;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 6em;
	}
</style>
