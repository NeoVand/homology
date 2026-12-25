<script lang="ts">
	// The map x ↦ 2x through three lenses. Over ℚ it is invertible, over ℤ/2 it
	// is zero, and over ℤ it is one-to-one but misses every odd number: its
	// cokernel ℤ/2ℤ is exactly the kind of torsion homology can have.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { isolateMath, t } from '$lib/i18n';

	type Lens = 'Z' | 'Q' | 'Z2';
	let lens = $state<Lens>('Z');

	// on narrow plates the number lines are drawn tighter, so the drawing (and its numbers) shrink less
	let cw = $state(800);
	const narrow = $derived(cw < 560);
	const W = $derived(narrow ? 452 : 760);
	const unit = $derived(narrow ? 29 : 52);
	const mid = $derived(narrow ? 246 : 394);
	const y0 = 66;
	const y1 = 211;
	// ℤ/2 has only two numbers, so they stand further apart
	const xs = (v: number) => (lens === 'Z2' ? mid + (v - 0.5) * 4 * unit : mid + v * unit);
	const start = $derived(xs(lens === 'Z2' ? 0 : -6) - 22);
	const end = $derived(xs(lens === 'Z2' ? 1 : 6) + 22);

	const dom: Record<Lens, number[]> = {
		Z: [-3, -2, -1, 0, 1, 2, 3],
		Q: [-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3],
		Z2: [0, 1]
	};
	const cod: Record<Lens, number[]> = {
		Z: [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6],
		Q: [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6],
		Z2: [0, 1]
	};
	const twice = (v: number) => (lens === 'Z2' ? (2 * v) % 2 : 2 * v);
	const hit = $derived(new Set(dom[lens].map(twice)));
	const digits = (v: number) => (v < 0 ? '−' + -v : String(v));

	const read = $derived(
		{
			Z: {
				tex: '\\im(\\times 2) = 2\\Z, \\qquad \\Z / 2\\Z \\cong \\Z/2',
				text: t(
					'One-to-one, but only the even numbers are reached. What is left over, even versus odd, is a group with two elements: torsion.',
					'یک‌به‌یک است، ولی فقط به عددهای زوج می‌رسد. چیزی که باقی می‌ماند، یعنی زوج یا فرد بودن، گروهی است با دو عضو. تاب همین است.'
				)
			},
			Q: {
				tex: 'y = 2x \\iff x = \\tfrac{y}{2}, \\qquad \\rank(\\times 2) = 1',
				text: t(
					'Invertible. Every number is twice something, \\(3 = 2 \\cdot \\tfrac32\\) for instance, so nothing is left over. Division destroys the torsion.',
					'وارون‌پذیر است. هر عددی دو برابرِ عددی هست، مثلاً \\(3 = 2 \\cdot \\tfrac32\\)، پس چیزی باقی نمی‌ماند. همین که بشود تقسیم کرد، تاب از بین می‌رود.'
				)
			},
			Z2: {
				tex: '2 \\cdot 1 = 2 = 0, \\qquad \\rank(\\times 2) = 0',
				text: t(
					'Modulo 2, doubling sends everything to 0: this is the zero map. The 2 has vanished without a trace.',
					'به پیمانهٔ ۲ هر چیزی را دو برابر کنیم ۰ می‌شود: این نگاشت صفر است. از آن ۲ دیگر اثری نیست.'
				)
			}
		}[lens]
	);
</script>

<div class="t2" bind:clientWidth={cw}>
	<div class="ctl ui">
		<Segmented
			bind:value={lens}
			options={[
				{ value: 'Z', label: t('over ℤ', isolateMath('روی ℤ')) },
				{ value: 'Q', label: t('over ℚ', isolateMath('روی ℚ')) },
				{ value: 'Z2', label: t('over ℤ/2', isolateMath('روی ℤ/2')) }
			]}
			label={t('Number system', 'دستگاه عددی')}
		/>
	</div>
	<Svg viewBox="0 0 {W} 262" maxHeight={300} label={t('The doubling map drawn as arrows from one row of numbers to another', 'نگاشتِ دو برابر کردن، به شکل پیکان‌هایی که از یک ردیف عدد به ردیفی دیگر می‌روند')}>
		<line x1={start} y1={y0} x2={end} y2={y0} class="axis" />
		<line x1={start} y1={y1} x2={end} y2={y1} class="axis" />
		<SvgTeX x={start - 10} y={y0} tex="x" size={20} color="var(--ink-dim)" w={30} anchor="end" />
		<SvgTeX x={start - 10} y={y1} tex="2x" size={20} color="var(--ink-dim)" w={40} anchor="end" />
		{#each dom[lens] as v (v)}
			{@const x1 = xs(v)}
			{@const x2 = xs(twice(v))}
			{@const len = Math.hypot(x2 - x1, y1 - y0)}
			<line
				x1={x1 + ((x2 - x1) * 9) / len}
				y1={y0 + ((y1 - y0) * 9) / len}
				x2={x2 - ((x2 - x1) * 12) / len}
				y2={y1 - ((y1 - y0) * 12) / len}
				class="arr"
				class:half={!Number.isInteger(v)}
				marker-end="url(#arrow-violet)"
			/>
		{/each}
		{#each dom[lens] as v (v)}
			<circle cx={xs(v)} cy={y0} r={Number.isInteger(v) ? 6.5 : 4.5} class="dot" class:half={!Number.isInteger(v)} />
			{#if Number.isInteger(v)}<text x={xs(v)} y={y0 - 16} class="num">{digits(v)}</text>{/if}
		{/each}
		{#each cod[lens] as v (v)}
			<circle cx={xs(v)} cy={y1} r="7.5" class="tgt" class:hit={hit.has(v)} class:miss={!hit.has(v)} />
			<text x={xs(v)} y={y1 + 31} class="num" class:missn={!hit.has(v)}>{digits(v)}</text>
		{/each}
	</Svg>
	<div class="read">
		<div class="f"><TeX tex={read.tex} /></div>
		<p>{@html renderMathInText(read.text)}</p>
	</div>
</div>

<style>
	.ctl {
		display: flex;
		justify-content: center;
		padding: 0.8rem 1rem 0;
	}
	.axis {
		stroke: var(--ink-ghost);
		stroke-width: 1.5;
	}
	.arr {
		stroke: var(--violet);
		stroke-width: 1.8;
		fill: none;
		opacity: 0.85;
	}
	.arr.half {
		stroke-dasharray: 4 4;
		opacity: 0.7;
	}
	.dot {
		fill: url(#vertex-fill);
		stroke: rgba(6, 9, 18, 0.9);
		stroke-width: 1.2;
	}
	.dot.half {
		fill: var(--violet);
	}
	.tgt.hit {
		fill: var(--teal);
		filter: url(#glow);
	}
	.tgt.miss {
		fill: rgba(242, 141, 182, 0.15);
		stroke: var(--rose);
		stroke-width: 2;
	}
	.num {
		font-family: 'Inter Variable', var(--font-ui);
		font-size: 15px;
		text-anchor: middle;
		fill: var(--ink-dim) !important;
	}
	.num.missn {
		fill: var(--rose) !important;
	}
	.read {
		text-align: center;
		padding: 0.2rem 1.2rem 1.1rem;
	}
	.f {
		font-size: 1.08rem;
		color: var(--ink-bright);
	}
	.read p {
		margin: 0.4rem auto 0;
		max-width: 36rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 3.2em;
	}
	@container figure (max-width: 560px) {
		.num {
			font-size: 17px;
		}
	}
</style>
