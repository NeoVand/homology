<script lang="ts">
	// Conway's skein relation at work on the rings with one, two, three, four and
	// five crossings. The crossing in the circle is taken right-handed, left-
	// handed and smoothed, and two of the three answers are already known.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { t } from '$lib/i18n';
	import { conway, polyTeX, ring, type Crossing, type P2 } from './ring';

	let step = $state(0);
	const n = $derived(step + 1);
	let cw = $state(800);
	const narrow = $derived(cw < 560);

	const names = [
		t('two circles', 'دو دایره'),
		t('unknot', 'گرهِ بدیهی'),
		t('Hopf link', 'پیوند هوپف'),
		t('trefoil', 'سه‌پَر'),
		t('Solomon’s knot', 'گرهِ سلیمان'),
		t('cinquefoil', 'پنج‌پَر')
	];
	const rest = $derived(Array<Crossing>(n - 1).fill(1));
	const trio = $derived([
		{ id: '+', first: 1 as Crossing, m: n },
		{ id: '-', first: -1 as Crossing, m: n - 2 < 0 ? 1 : n - 2 },
		{ id: '0', first: 0 as Crossing, m: n - 1 }
	]);
	const hue = ['var(--gold-bright)', 'var(--teal)'];
	const d = (ps: P2[]) => 'M ' + ps.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L ');
	/** an arrowhead in the middle of the part of the strand between two crossings */
	function head(ps: P2[]): string {
		const [p, q] = [ps[ps.length - 3], ps[ps.length - 1]];
		const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
		const [ux, uy] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
		const s = 7;
		const [x, y] = [q[0] + ux * 3, q[1] + uy * 3];
		return `M ${x - ux * s - uy * s * 0.8} ${y - uy * s + ux * s * 0.8} L ${x} ${y} L ${x - ux * s + uy * s * 0.8} ${y - uy * s - ux * s * 0.8}`;
	}
	const val = (m: number) => polyTeX(conway(m));
	const wrap = (m: number) => (val(m).includes(' ') ? `(${val(m)})` : val(m));
	const place = $derived((i: number): P2 => (narrow ? [i === 2 ? 165 : 88 + i * 154, i === 2 ? 362 : 118] : [112 + i * 208, 118]));
	const equation = $derived(
		n === 1 ? '1 - 1 = z\\cdot\\nabla(L_0)' : `\\nabla(L_+) = ${narrow ? '' : '\\nabla(L_-) + z\\,\\nabla(L_0) = '}${val(n - 2)} + z\\cdot ${n === 2 ? '1' : wrap(n - 1)} = ${val(n)}`
	);
</script>

<div bind:clientWidth={cw}>
	<Svg
		viewBox={narrow ? '0 0 330 494' : '0 0 640 250'}
		maxHeight={narrow ? 560 : 300}
		label={t(
			`Three links that differ at one crossing only: ${names[n]}, ${names[trio[1].m]} and ${names[n - 1]}.`,
			`سه پیوند که فقط در یک تقاطع با هم فرق دارند: ${names[n]}، ${names[trio[1].m]} و ${names[n - 1]}.`
		)}
	>
		{#each trio as L, i (L.id)}
			{@const [x, y] = place(i)}
			<g transform="translate({x} {y})">
				<SvgTeX x={0} y={-104} tex={`L_${L.id}`} size={19} color="var(--ink)" w={50} h={28} />
				{#each ring([L.first, ...rest], 54, 17) as w, j (j)}
					<path d={d(w.under.pts)} class="strand" style="stroke:{hue[w.under.comp]}" />
					<path d={d(w.bridge)} class="gap" />
					<path d={d(w.over.pts)} class="strand" style="stroke:{hue[w.over.comp]}" />
					{#if j === (n > 2 ? 1 : 0)}
						<path d={head(w.over.pts)} class="head" style="stroke:{hue[w.over.comp]}" />
						<path d={head(w.under.pts)} class="head" style="stroke:{hue[w.under.comp]}" />
					{/if}
				{/each}
				<circle cx="0" cy="-54" r="25" class="lens" />
				<text x="0" y="98" class="t-ui name" text-anchor="middle">{names[L.m]}</text>
				<SvgTeX x={0} y={119} tex={n === 1 && i === 2 ? '\\nabla = 0' : `\\nabla = ${val(L.m)}`} size={16} w={150} h={26} color={i === (n === 1 ? 2 : 0) ? 'var(--gold-bright)' : 'var(--ink-dim)'} />
			</g>
		{/each}
	</Svg>
</div>
<p class="eq" aria-live="polite"><TeX tex={equation} />{#if n === 1}{t(', so ', '، پس ')}<TeX tex={'\\nabla(L_0) = 0'} />{/if}</p>
<div class="ctl">
	<StepControls bind:step count={5} labels={names.slice(1).map((s, i) => (i === 0 ? t('one twist', 'یک پیچ') : s))} interval={3200} />
</div>

<style>
	.strand {
		fill: none;
		stroke-width: 4.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.gap {
		fill: none;
		stroke: var(--panel-solid);
		stroke-width: 11;
	}
	.head {
		fill: none;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.lens {
		fill: color-mix(in srgb, var(--violet) 10%, transparent);
		stroke: var(--violet);
		stroke-width: 1.6;
		stroke-dasharray: 5 4;
	}
	.name {
		font-size: 14px;
		fill: var(--ink-dim);
	}
	.eq {
		margin: 0;
		padding: 0 1rem 0.6rem;
		text-align: center;
		color: var(--ink);
		overflow-x: auto;
	}
	.ctl {
		padding: 0 1rem 1rem;
	}
</style>
