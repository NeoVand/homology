<script lang="ts">
	// Figure: a cellular sheaf on a graph. Vertices are currencies and hold the
	// price of the same coffee in that currency; an edge compares two prices by
	// converting one into the other's currency. A global section is a price
	// list that agrees across every edge. "Let prices settle" runs the sheaf
	// heat equation, which flows to the nearest global section.
	import { onMount } from 'svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, t } from '$lib/i18n';
	import { delta, diffuse, safeStep, sheafDims, type GraphSheaf } from './cellular';
	import { prefersReducedMotion } from './svgutil';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { MinusIcon, PlusIcon, PlayIcon, PauseIcon, ShuffleIcon } from '$lib/icons';

	const names = ['€', '$', '£', 'CHF'];
	const pos: [number, number][] = [
		[260, 58],
		[92, 292],
		[428, 292],
		[566, 120]
	];
	// where each edge's comparison card sits, relative to the edge's midpoint
	const tagOff: [number, number][] = [
		[-62, -6],
		[0, 0],
		[62, -6],
		[0, -42]
	];
	// On a narrow plate the drawing is scaled down to about half: the cards, the nodes and
	// their text are drawn larger, so that they stay readable (sizes in user units, set
	// inline because the plate's default text size would otherwise win).
	let width = $state(640);
	const narrow = $derived(width > 0 && width < 520);
	const tagOffN: [number, number][] = [
		[-80, -4],
		[0, 0],
		[80, -4],
		[0, -42]
	];
	const Z = $derived(
		narrow
			? { cw: 190, ch: 86, r: 42, rate: 20, cmp: 22, cur: 17, big: 22, price: 24, dy: [-20, 8, 30], ny: [-9, 19] }
			: { cw: 124, ch: 60, r: 34, rate: 12.5, cmp: 14, cur: 10.5, big: 15, price: 17, dy: [-12, 8, 23], ny: [-6, 15] }
	);
	const fs = (n: number) => (n ? `${n}px` : null);
	// rates[e] = units of v's currency for one unit of u's currency
	type RateSet = 'honest' | 'arbitrage';
	let rateSet = $state<RateSet>('honest');
	const rateTable: Record<RateSet, number[]> = {
		//          €→$   $→£ (per $)  €→£    €→CHF
		honest: [1.1, 0.8, 0.88, 0.95],
		arbitrage: [1.1, 0.8, 0.7, 0.95]
	};
	const edgeList: [number, number][] = [
		[0, 1],
		[1, 2],
		[0, 2],
		[0, 3]
	];
	const rates = $derived(rateTable[rateSet]);
	// compare along edge (u, v) in u's currency: F_u = 1, F_v = 1 / rate
	const S = $derived<GraphSheaf>({
		vertices: 4,
		edges: edgeList.map(([u, v], i) => ({ u, v, fu: 1, fv: 1 / rates[i] }))
	});
	const dims = $derived(sheafDims(S));
	const loop = $derived(rates[0] * rates[1] / rates[2]); // € → $ → £ compared with € → £

	let prices = $state([3.0, 3.2, 2.7, 2.6]);
	const mism = $derived(delta(S, prices));
	const isSection = $derived(mism.every((m) => Math.abs(m) < 0.005));

	let running = $state(false);
	let raf = 0;
	function settle() {
		if (running) {
			running = false;
			cancelAnimationFrame(raf);
			return;
		}
		running = true;
		const h = safeStep(S);
		const reduce = prefersReducedMotion();
		const tick = () => {
			let x = prices.slice();
			for (let k = 0; k < (reduce ? 4000 : 6); k++) x = diffuse(S, x, h);
			prices = x;
			const done = delta(S, x).every((m) => Math.abs(m) < 0.0004);
			if (!running || done || reduce) {
				running = false;
				return;
			}
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
	}
	onMount(() => () => cancelAnimationFrame(raf));

	function nudge(i: number, d: number) {
		running = false;
		cancelAnimationFrame(raf);
		prices[i] = Math.max(0, +(prices[i] + d).toFixed(2));
	}
	function scramble() {
		running = false;
		cancelAnimationFrame(raf);
		prices = [3.0, 3.6, 2.1, 3.1];
	}

	const money = (v: number) => v.toFixed(2);
</script>

<div class="wrap" bind:clientWidth={width}>
	<Svg viewBox={narrow ? '0 0 640 404' : '0 0 640 360'} maxHeight={400} label={t(
		'Four currencies joined by exchange rates. Each node holds the price of a coffee in its currency; each edge checks whether the two prices agree after conversion.',
		'چهار ارز که با نرخ‌های تبدیل به هم وصل شده‌اند. هر رأس قیمت یک قهوه را به ارز خودش نگه می‌دارد و هر یال وارسی می‌کند که دو قیمت بعد از تبدیل با هم بخوانند.'
	)}>
		<!-- edges -->
		{#each edgeList as [u, v], i (i)}
			{@const a = pos[u]}
			{@const b = pos[v]}
			{@const ok = Math.abs(mism[i]) < 0.005}
			{@const mx = (a[0] + b[0]) / 2 + (narrow ? tagOffN : tagOff)[i][0]}
			{@const my = (a[1] + b[1]) / 2 + (narrow ? tagOffN : tagOff)[i][1]}
			<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="edge" class:ok />
			<g class="tag" class:ok>
				<rect x={mx - Z.cw / 2} y={my - Z.ch / 2} width={Z.cw} height={Z.ch} rx="12" />
				<text x={mx} y={my + Z.dy[0]} text-anchor="middle" class="rate" direction="ltr" style:font-size={fs(Z.rate)}>1 {names[u]} = {rates[i].toFixed(2)} {names[v]}</text>
				<text x={mx} y={my + Z.dy[1]} text-anchor="middle" class="cmp" direction="ltr" style:font-size={fs(Z.cmp)} style:fill={ok ? 'var(--green)' : 'var(--rose)'}>{money(prices[u])} {ok ? '=' : '≠'} {money(prices[v] / rates[i])}</text>
				<text x={mx} y={my + Z.dy[2]} text-anchor="middle" class="cur" style:font-size={fs(Z.cur)}>{t(`(in ${names[u]})`, `(به ${names[u]})`)}</text>
			</g>
		{/each}
		<!-- vertices -->
		{#each pos as p, i (i)}
			<circle cx={p[0]} cy={p[1]} r={Z.r} class="node" />
			<text x={p[0]} y={p[1] + Z.ny[0]} text-anchor="middle" class="cur-big" style:font-size={fs(Z.big)}>{names[i]}</text>
			<text x={p[0]} y={p[1] + Z.ny[1]} text-anchor="middle" class="price" style:font-size={fs(Z.price)}>{money(prices[i])}</text>
		{/each}
		<text
			x={narrow ? 470 : 548}
			y={narrow ? 392 : 232}
			text-anchor="middle"
			class="sect"
			style:font-size={fs(narrow ? 23 : 15)}
			style:fill={isSection ? 'var(--green)' : 'var(--rose)'}>{isSection ? t('a global section', 'یک مقطع سراسری') : t('not a global section', 'مقطع سراسری نیست')}</text
		>
	</Svg>

	<div class="readout ui">
		<div class="steps">
			{#each names as n, i (n)}
				<div class="st">
					<span class="nm">{n}</span>
					<button aria-label={t(`lower the ${n} price`, `کم‌کردن قیمت ${n}`)} onclick={() => nudge(i, -0.1)}><Icon icon={MinusIcon} size={14} stroke={1.8} /></button>
					<span class="pv nums">{money(prices[i])}</span>
					<button aria-label={t(`raise the ${n} price`, `زیادکردن قیمت ${n}`)} onclick={() => nudge(i, 0.1)}><Icon icon={PlusIcon} size={14} stroke={1.8} /></button>
				</div>
			{/each}
		</div>
		<div class="facts">
			<span>{t('Around the triangle:', 'دور مثلث:')} <TeX tex={`1.10 \\times 0.80 \\div ${rates[2].toFixed(2)} = ${loop.toFixed(3)}`} /></span>
			<span><TeX tex={`\\dim H^0 = ${dims.h0}`} /> <span class="dim">{t('(consistent price lists)', '(فهرست‌های سازگار قیمت)')}</span></span>
			<span><TeX tex={`\\dim H^1 = ${dims.h1}`} /></span>
		</div>
		<div class="verdict" class:ok={dims.h0 > 0}>
			{#if dims.h0 > 0}
				{t(
					'The rates are consistent around the loop, so consistent price lists exist: pick the euro price and every other price is forced.',
					'نرخ‌ها دور طوقه با هم سازگارند، پس فهرست سازگار قیمت وجود دارد: قیمت یورو را که انتخاب کنید، بقیهٔ قیمت‌ها ناچار تعیین می‌شوند.'
				)}
			{:else if isFa()}
				آربیتراژ: تبدیل پول در یک دور کامل مثلث، آن را <TeX tex={loop.toFixed(3)} /> برابر می‌کند. در این حالت تنها فهرستی که همه‌جا با خودش
				می‌خواند فهرست صفر است. بگذارید قیمت‌ها آرام بگیرند و ببینید چطور ته می‌کشند.
			{:else}
				Arbitrage: converting around the triangle multiplies money by <TeX tex={loop.toFixed(3)} />. Then the only price list that agrees
				everywhere is the zero list. Let the prices settle and watch them drain away.
			{/if}
		</div>
	</div>

	<Controls>
		<Segmented
			bind:value={rateSet}
			options={[
				{ value: 'honest', label: t('Honest rates', 'نرخ‌های سازگار') },
				{ value: 'arbitrage', label: t('Arbitrage', 'آربیتراژ') }
			]}
			label={t('Exchange rates', 'نرخ‌های تبدیل')}
		/>
		<Button icon={running ? PauseIcon : PlayIcon} onclick={settle} active={running}>{running ? t('Stop', 'ایست') : t('Let prices settle', 'آرام‌گرفتن قیمت‌ها')}</Button>
		<Button icon={ShuffleIcon} onclick={scramble}>{t('Scramble prices', 'به‌هم‌ریختن قیمت‌ها')}</Button>
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.5rem;
	}
	.edge {
		stroke: var(--rose);
		stroke-width: 3;
		opacity: 0.75;
		transition: stroke 0.3s;
	}
	.edge.ok {
		stroke: var(--green);
	}
	.tag rect {
		fill: rgba(9, 13, 26, 0.92);
		stroke: rgba(242, 141, 182, 0.6);
	}
	.tag.ok rect {
		stroke: rgba(132, 217, 162, 0.6);
	}
	.wrap text.rate {
		font-family: var(--font-ui);
		font-size: 12.5px;
		fill: var(--ink-dim);
	}
	.wrap text.cmp {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 600;
	}
	.wrap text.cur {
		font-family: var(--font-ui);
		font-size: 10.5px;
		fill: var(--ink-faint);
	}
	.node {
		fill: rgba(22, 30, 58, 0.95);
		stroke: var(--gold);
		stroke-width: 2;
		filter: drop-shadow(0 0 8px rgba(242, 205, 135, 0.35));
	}
	.wrap text.sect {
		font-family: var(--font-ui);
		font-size: 15px;
	}
	.wrap text.cur-big {
		font-family: var(--font-ui);
		font-size: 15px;
		font-weight: 600;
		fill: var(--gold-bright);
	}
	.wrap text.price {
		font-family: var(--font-ui);
		font-size: 17px;
		font-weight: 700;
		fill: var(--ink-bright);
	}
	.readout {
		display: grid;
		gap: 0.5rem;
		padding: 0.3rem 1.2rem 0.7rem;
		font-size: 0.84rem;
	}
	.steps {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.5rem;
	}
	.st {
		direction: ltr;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}
	@media (max-width: 560px) {
		.steps {
			display: grid;
			grid-template-columns: repeat(2, max-content);
			justify-content: space-between;
		}
	}
	.nm {
		color: var(--gold-bright);
		font-weight: 600;
		min-width: 2rem;
		text-align: right;
	}
	.st button {
		display: inline-grid;
		place-items: center;
		padding: 0;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		border: 1px solid var(--line);
		background: rgba(216, 178, 110, 0.06);
		color: var(--gold-bright);
		cursor: pointer;
	}
	.st button:hover {
		background: rgba(216, 178, 110, 0.16);
	}
	.pv {
		min-width: 2.6rem;
		text-align: center;
		color: var(--ink-bright);
	}
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.4rem;
		color: var(--ink);
	}
	.dim {
		color: var(--ink-faint);
	}
	.verdict {
		color: var(--rose);
		line-height: 1.5;
	}
	.verdict.ok {
		color: var(--green);
	}
</style>
