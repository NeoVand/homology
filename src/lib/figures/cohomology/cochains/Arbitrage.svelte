<script lang="ts">
	// Figure: four currencies trading around a square. Take logarithms and the
	// exchange rates become an edge labelling; "no free money around any loop"
	// is exactly "the labelling is a gradient" (log-rates are differences of
	// log-values). With no triangles the arbitrage hides from every local check;
	// open a EUR–JPY market and it is caught by a triangle. Each corner shows
	// what $1,000 has become by the time it gets there; a coin carries it round.
	import { onMount } from 'svelte';
	import { t as say } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import OGraphView from './OGraphView.svelte';
	import { currencies, currencySymbols, market } from './presets';
	import { ltr } from './graph';

	let gbpJpy = $state(202);
	let logs = $state(false);
	let diagonal = $state(false);

	const rates = $derived([market.rates[0], market.rates[1], gbpJpy, market.rates[3], 170]);
	const edges = $derived<[number, number][]>(diagonal ? [...market.edges, [1, 3]] : market.edges);
	const tris = $derived<[number, number, number][]>(diagonal ? [[0, 1, 3], [1, 2, 3]] : []);

	const fmtRate = (x: number) => (x < 0.05 ? '×1/153' : `×${x >= 10 ? x.toFixed(0) : x.toFixed(2)}`);
	const fmtLog = (x: number) => {
		const l = Math.log(x);
		return (l < 0 ? '−' : '+') + Math.abs(l).toFixed(3);
	};
	// around the square: $ → € → £ → ¥ → $
	const product = $derived(rates[0] * rates[1] * rates[2] * rates[3]);
	const final = $derived(1000 * product);
	const profit = $derived(final - 1000);
	const fair = $derived(Math.abs(profit) < 0.005);
	// triangles (when the EUR–JPY market is open): $ → € → ¥ → $ and € → £ → ¥ → €
	const triA = $derived((rates[0] * rates[4]) / 153);
	const triB = $derived((rates[1] * rates[2]) / rates[4]);
	const money = (x: number) => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
	// what $1,000 is worth at each corner, and back home
	const amounts = $derived([
		'$1,000',
		'€900',
		'£765',
		`¥${(765 * gbpJpy).toLocaleString('en-US')}`,
		`$${money(final)}`
	]);

	// the coin: trip runs from 0 to 4, one unit per trade; 4 = back home
	let trip = $state(4);
	let raf = 0;
	let reduced = false;
	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		return () => cancelAnimationFrame(raf);
	});
	function send() {
		cancelAnimationFrame(raf);
		if (reduced) return void (trip = 4);
		const start = performance.now();
		const tick = (now: number) => {
			const s = Math.max(0, (now - start) / 1150);
			const leg = Math.floor(s);
			const u = Math.min(1, (s - leg) / 0.8); // a short rest at every corner
			trip = Math.min(4, leg + u * u * (3 - 2 * u));
			if (trip < 4) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
	}
	const coin = $derived.by(() => {
		const leg = Math.min(3, Math.floor(trip));
		const u = trip - leg;
		const [a, b] = market.edges[leg].map((v) => market.pos[v]);
		return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
	});
	const pill = (v: number) => {
		if (v === 0) return trip >= 4 ? `$1,000 → ${amounts[4]}` : '$1,000';
		return trip >= v ? amounts[v] : null;
	};
	const logSum = $derived(
		`\\ln 0.9 + \\ln 0.85 + \\ln ${gbpJpy} + \\ln\\tfrac{1}{153} = \\ln\\tfrac{${gbpJpy}}{200} = ${Math.log(gbpJpy / 200) >= 0 ? '' : '-'}${Math.abs(Math.log(gbpJpy / 200)).toFixed(4)}`
	);
</script>

<div class="arb">
	<Svg viewBox="30 14 420 312" maxHeight={380} label={say('Four currencies trading around a square, with exchange rates on the edges', 'چهار ارز که دورِ یک مربع با هم مبادله می‌شوند، با نرخ مبادله روی هر یال')}>
		<OGraphView
			pos={market.pos}
			{edges}
			{tris}
			vertexRadius={21}
			vertexTextSize={19}
			triFill={(t) => {
				const p = t === 0 ? triA : triB;
				return Math.abs(p - 1) < 1e-6 ? 'rgba(132,217,162,0.12)' : 'rgba(242,141,182,0.2)';
			}}
			triLabel={(t) => {
				const p = t === 0 ? triA : triB;
				return Math.abs(p - 1) < 1e-6 ? say('no arbitrage', 'بی‌آربیتراژ') : logs ? fmtLog(p) : `×${p.toFixed(3)}`;
			}}
			triLabelColor={(t) => (Math.abs((t === 0 ? triA : triB) - 1) < 1e-6 ? 'var(--green)' : 'var(--rose)')}
			edgeColor={(e) => (e === 2 ? 'var(--gold-bright)' : e === 4 ? 'var(--violet)' : fair ? 'var(--green)' : 'rgba(242,208,143,0.75)')}
			edgeWidth={(e) => (e === 2 ? 3.4 : 2.6)}
			edgeLabel={(e) => (logs ? fmtLog(rates[e]) : fmtRate(rates[e]))}
			edgeLabelColor={(e) => (e === 2 ? 'var(--gold-bright)' : e === 4 ? 'var(--violet)' : 'var(--ink-bright)')}
			edgeLabelSide={(e) => (e === 4 ? -1 : 1)}
			edgeLabelAt={(e) => (e === 4 ? 0.68 : 0.5)}
			vertexText={(v) => currencySymbols[v]}
			vertexName={(v) => currencies[v]}
			vertexLabel={pill}
			vertexLabelColor={(v) => (v === 0 && trip >= 4 ? (fair ? 'var(--green)' : 'var(--rose)') : 'var(--gold-bright)')}
			autoPlace
		/>
		{#if trip < 4}
			<circle cx={coin[0]} cy={coin[1]} r="9" class="coin" />
			<circle cx={coin[0]} cy={coin[1]} r="5.5" class="rim" />
		{/if}
	</Svg>
</div>
<Controls>
	<div class="row">
		<Slider bind:value={gbpJpy} min={190} max={210} step={1} label={say('Yen per pound (£ → ¥)', `ین برای هر پوند (${ltr('£ → ¥')})`)} />
		<Toggle bind:checked={logs} label={say('Show logarithms', 'نمایش لگاریتم‌ها')} />
		<Toggle bind:checked={diagonal} label={say('Open a € ↔ ¥ market', `باز کردنِ بازار ${ltr('€ ↔ ¥')}`)} />
	</div>
	<div class="readout ui">
		<div class="line">
			<Button variant="gold" onclick={send}>{say('Send $1,000 round', `فرستادنِ ${ltr('$1,000')} به دورِ حلقه`)}</Button>
			<span class="val" class:ok={fair} class:bad={!fair} dir="ltr">{profit >= 0.005 ? '+' : profit <= -0.005 ? '−' : ''}${money(Math.abs(profit))}</span>
			<span class="note">
				{#if fair}
					{say('No free money: these rates come from values.', 'پولِ بادآورده در کار نیست: این نرخ‌ها از ارزش‌ها می‌آیند.')}
				{:else if profit > 0}
					{say('Money from nothing: an arbitrage loop.', 'پول از هیچ: یک حلقهٔ آربیتراژ.')}
				{:else}
					{say('A loss this way round, so go round the other way and gain.', 'از این طرف ضرر است؛ پس از طرف دیگر دور بزنید و سود کنید.')}
				{/if}
			</span>
		</div>
		<div class="line">
			<span class="lbl">{say('Sum of logs round the loop:', 'مجموعِ لگاریتم‌ها دور حلقه:')}</span>
			<span class="m" class:ok={fair} class:bad={!fair} dir="ltr"><TeX tex={logSum} /></span>
		</div>
	</div>
</Controls>

<style>
	.arb {
		padding: 0.5rem 0.6rem 0.2rem;
	}
	.coin {
		fill: #e3bd76;
		stroke: #fff1d0;
		stroke-width: 1.4;
		filter: drop-shadow(0 0 6px rgba(244, 215, 156, 0.7));
	}
	.rim {
		fill: none;
		stroke: rgba(90, 62, 20, 0.7);
		stroke-width: 1.2;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.1rem;
		width: 100%;
	}
	.readout {
		width: 100%;
		border-top: 1px solid var(--line-faint);
		padding-top: 0.6rem;
		display: grid;
		gap: 0.35rem;
		font-size: 0.82rem;
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 0.7rem;
	}
	.lbl {
		color: var(--ink-dim);
	}
	.m {
		overflow-x: auto;
		max-width: 100%;
		color: var(--ink-bright);
	}
	.val {
		font-weight: 700;
		font-size: 0.95rem;
	}
	.ok {
		color: var(--green) !important;
	}
	.bad {
		color: var(--rose) !important;
	}
	.note {
		color: var(--ink-dim);
	}
</style>
