<script lang="ts">
	// Figure: reading a commutative square by following arrows.
	// Convert Celsius to Fahrenheit and warm up, in either order. Each corner is a
	// thermometer: converting only rewrites the scale (the liquid stays where it is),
	// warming lifts the liquid. So the two roads agree when both end at one level.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { isolateMath, num, t } from '$lib/i18n';
	import { animate, lerp, type Pt } from './diagram';

	let c = $state(20);
	let warm = $state<'18' | '10'>('18');
	const F = (x: number) => (x * 9) / 5 + 32;
	const C = (f: number) => ((f - 32) * 5) / 9;
	const routeA = $derived(F(c) + Number(warm)); // across, then down
	const routeB = $derived(F(c + 10)); // down, then across
	const commutes = $derived(Math.abs(routeA - routeB) < 1e-9);
	const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1));
	/** a reading in running text: 86 °F */
	const said = (x: number, unit: string) => `\u2066${num(+fmt(x)).replace('-', '−')}°${unit}\u2069`;

	// On a narrow plate the drawing is scaled down; scale the labels up (k ≥ 1) so they stay readable.
	let width = $state(640);
	const k = $derived(Math.min(1.6, Math.max(1, 560 / (width || 640))));

	// the four corners, and the two roads as sequences of points
	const TL: Pt = [150, 96];
	const TR: Pt = [490, 96];
	const BL: Pt = [150, 312];
	const BR: Pt = [490, 312];
	const W = 176;
	const H = 128;

	let s = $state(0); // 0..2 : how far along their roads the two travellers are
	let arrived = $state(false); // once both roads have been walked, the last corner keeps showing them
	let running = $state(false);
	let cancel: (() => void) | null = null;
	function go() {
		cancel?.();
		running = true;
		arrived = false;
		cancel = animate(2600, (u) => (s = u * 2), () => {
			running = false;
			arrived = true;
		});
	}
	const along = (a: Pt, b: Pt, d: Pt, u: number) => (u <= 1 ? lerp(a, b, u) : lerp(b, d, u - 1));
	const goldAt = $derived(along(TL, TR, BR, s));
	const tealAt = $derived(along(TL, BL, BR, s));

	// ── the thermometers ──────────────────────────────────────────────────
	const TOP = -46;
	const BOTTOM = 34;
	/** height of the liquid for a temperature in degrees Celsius (every tube has the same scale) */
	const level = (celsius: number) => BOTTOM - ((celsius + 30) / 90) * (BOTTOM - TOP);
	const ticks = [-20, 0, 20, 40];
	type Corner = { id: string; at: Pt; unit: 'C' | 'F'; value: number; color: string };
	const corners = $derived<Corner[]>([
		{ id: 'TL', at: TL, unit: 'C', value: c, color: both('#ebe5d5') },
		{ id: 'TR', at: TR, unit: 'F', value: F(c), color: both('#f2d08f') },
		{ id: 'BL', at: BL, unit: 'C', value: c + 10, color: both('#5fd6cf') }
	]);
	const unitName = (u: 'C' | 'F') => (u === 'C' ? t('Celsius', 'سلسیوس') : t('Fahrenheit', 'فارنهایت'));
	const kb = $derived(Math.min(k, 1.3));
</script>

{#snippet tube(x: number, celsius: number, color: string)}
	<g transform="translate({x} 0)">
		<rect x="-6" y={TOP - 6} width="12" height={BOTTOM - TOP + 12} rx="6" class="glass" />
		<circle cy={BOTTOM + 10} r="11" class="glass" />
		<circle cy={BOTTOM + 10} r="7.5" fill={color} />
		<rect x="-3" y={level(celsius)} width="6" height={BOTTOM + 10 - level(celsius)} rx="3" fill={color} />
	</g>
{/snippet}
{#snippet scale(x: number, unit: 'C' | 'F')}
	{#each ticks as c0 (c0)}
		<line x1={x} x2={x + 7} y1={level(c0)} y2={level(c0)} class="tickl" />
		{#if k < 1.3}<text x={x + 11} y={level(c0) + 3.5} class="tickt">{(unit === 'C' ? c0 : F(c0)).toString().replace('-', '−')}</text>{/if}
	{/each}
{/snippet}

<div class="roads" bind:clientWidth={width}>
	<Svg viewBox="0 0 640 410" maxHeight={450} label={t('A square of temperature conversions with a thermometer at each corner; two routes lead from the top left to the bottom right', 'مربعی از تبدیل‌های دما با یک دماسنج در هر گوشه؛ دو راه از گوشهٔ بالا سمت چپ به گوشهٔ پایین سمت راست می‌روند')}>
		<!-- arrows -->
		<path d="M {TL[0] + W / 2 + 8} {TL[1]} L {TR[0] - W / 2 - 10} {TR[1]}" class="ar a" marker-end="url(#arrow-gold)" />
		<path d="M {TR[0]} {TR[1] + H / 2 + 8} L {BR[0]} {BR[1] - H / 2 - 10}" class="ar a" class:odd={!commutes && arrived} marker-end="url(#arrow-gold)" />
		<path d="M {TL[0]} {TL[1] + H / 2 + 8} L {BL[0]} {BL[1] - H / 2 - 10}" class="ar b" marker-end="url(#arrow-teal)" />
		<path d="M {BL[0] + W / 2 + 8} {BL[1]} L {BR[0] - W / 2 - 10} {BR[1]}" class="ar b" marker-end="url(#arrow-teal)" />
		<SvgTeX x={320} y={TL[1] - 26 - 4 * (k - 1)} tex={'\\tfrac95 x + 32'} size={15 * k} color="var(--gold-bright)" w={140 * k} h={28 * k} />
		<SvgTeX x={320} y={BL[1] + 28 + 4 * (k - 1)} tex={'\\tfrac95 x + 32'} size={15 * k} color="var(--teal)" w={140 * k} h={28 * k} />
		<SvgTeX x={TL[0] - 44 - 14 * (k - 1)} y={204} tex={'+10\\,^\\circ\\mathrm{C}'} size={16 * k} color="var(--teal)" w={90 * k} h={24 * k} />
		<SvgTeX x={TR[0] + 46 + 14 * (k - 1)} y={204} tex={`+${warm}\\,^\\circ\\mathrm{F}`} size={16 * k} color={commutes ? 'var(--gold-bright)' : 'var(--rose)'} w={90 * k} h={24 * k} />
		{#if arrived}
			<g transform="translate(320 204)">
				<text text-anchor="middle" y="5" class="t-ui verdict" class:bad={!commutes} style="font-size:{14 * k}px">{commutes ? t('commutes', 'جابه‌جا می‌شود') : t('does not commute', 'جابه‌جا نمی‌شود')}</text>
			</g>
		{/if}

		<!-- the first three corners -->
		{#each corners as q (q.id)}
			<g transform="translate({q.at[0]} {q.at[1]})">
				<rect x={-W / 2} y={-H / 2} width={W} height={H} rx="16" class="node" />
				{@render tube(-58, q.unit === 'C' ? q.value : C(q.value), q.color)}
				{@render scale(-46, q.unit)}
				<SvgTeX x={34} y={-6} tex={`${fmt(q.value)}\\,^\\circ\\mathrm{${q.unit}}`} size={21 * kb} color="var(--ink-bright)" w={104} h={30 * k} />
				<text x="34" y={24 + 3 * (k - 1)} text-anchor="middle" class="t-ui" style="font-size:{12 * Math.min(k, 1.25)}px">{unitName(q.unit)}</text>
			</g>
		{/each}

		<!-- the last corner: one tube for each road -->
		<g transform="translate({BR[0]} {BR[1]})">
			<rect x={-W / 2} y={-H / 2} width={W} height={H} rx="16" class="node goal" class:same={arrived && commutes} class:diff={arrived && !commutes} />
			{#if arrived}
				{@render tube(-69, C(routeA), '#f2d08f')}
				{@render tube(-41, C(routeB), '#5fd6cf')}
				<line x1="-69" x2="-20" y1={level(C(routeA))} y2={level(C(routeA))} class="lv gold" />
				<line x1="-41" x2="-20" y1={level(C(routeB))} y2={level(C(routeB))} class="lv teal" />
				<SvgTeX x={34} y={commutes ? -6 : -18} tex={`${fmt(routeA)}\\,^\\circ\\mathrm{F}`} size={(commutes ? 21 : 18) * kb} color={commutes ? 'var(--green)' : 'var(--gold-bright)'} w={104} h={30 * k} />
				{#if !commutes}
					<SvgTeX x={34} y={8} tex={`${fmt(routeB)}\\,^\\circ\\mathrm{F}`} size={18 * kb} color="var(--teal)" w={104} h={30 * k} />
				{/if}
				<text x="34" y={(commutes ? 24 : 34) + 3 * (k - 1)} text-anchor="middle" class="t-ui" style="font-size:{12 * Math.min(k, 1.25)}px">{unitName('F')}</text>
			{:else}
				<text x="0" y="8" text-anchor="middle" class="what" style="font-size:26px">{t('?', '؟')}</text>
			{/if}
		</g>

		<!-- the travellers -->
		{#if running}
			<circle cx={goldAt[0]} cy={goldAt[1]} r="9" class="tok gold" />
			<circle cx={tealAt[0]} cy={tealAt[1]} r="9" class="tok teal" />
		{/if}
	</Svg>
	<div class="out ui" aria-live="polite">
		{#if arrived}
			<span class="ga">{t('gold road: convert, then warm by', 'راه طلایی: اول تبدیل، بعد گرم کردن به اندازهٔ')} {said(+warm, 'F')}{t(':', '؛ می‌رسیم به')} <b>{said(routeA, 'F')}</b></span>
			<span class="te">{t('teal road: warm by', 'راه فیروزه‌ای: اول گرم کردن به اندازهٔ')} {said(10, 'C')}{t(', then convert:', '، بعد تبدیل؛ می‌رسیم به')} <b>{said(routeB, 'F')}</b></span>
			<span class:ok={commutes} class:no={!commutes}
				>{commutes
					? t('Every starting temperature gives the same answer both ways: move the slider and see.', 'از هر دمایی شروع کنید، هر دو راه یک جواب می‌دهند. لغزنده را حرکت بدهید و ببینید.')
					: isolateMath(t('Warming by 10°F lifts the liquid less than warming by 10°C.', 'با ۱۰°F گرم کردن، مایع کمتر بالا می‌رود تا با ۱۰°C.'))}</span
			>
		{:else}
			<span>{t('Converting only changes the scale beside the tube; warming lifts the liquid.', 'تبدیل کردن فقط درجه‌بندی کنار لوله را عوض می‌کند؛ گرم کردن مایع را بالا می‌برد.')}</span>
			<span>{t('Will the two roads arrive at the same reading?', 'به نظرتان هر دو راه به یک دما می‌رسند؟')}</span>
		{/if}
	</div>
	<Controls>
		<Slider bind:value={c} min={-20} max={40} step={1} label={t('Start at', 'دمای شروع')} format={(v) => `\u2066${num(v).replace('-', '−')}°C\u2069`} />
		<Segmented
			bind:value={warm}
			label={t('The gold arrow that warms', 'پیکان طلایی که گرم می‌کند')}
			options={[
				{ value: '18', label: '\u2066' + t('+18°F', '+۱۸°F') + '\u2069' },
				{ value: '10', label: '\u2066' + t('+10°F', '+۱۰°F') + '\u2069' }
			]}
		/>
		<Button variant="gold" onclick={go} disabled={running}>{t('Follow both roads', 'هر دو راه را بروید')}</Button>
	</Controls>
</div>

<style>
	.roads {
		padding-top: 0.8rem;
	}
	.ar {
		fill: none;
		stroke-width: 2.2;
	}
	.ar.a {
		stroke: #f2d08f;
	}
	.ar.b {
		stroke: #5fd6cf;
	}
	.ar.odd {
		stroke-dasharray: 5 5;
	}
	.node {
		fill: rgba(18, 26, 47, 0.95);
		stroke: rgba(235, 229, 213, 0.3);
		stroke-width: 1.2;
	}
	.node.goal {
		stroke: rgba(235, 229, 213, 0.45);
		stroke-dasharray: 4 4;
	}
	.node.goal.same {
		stroke: #84d9a2;
		stroke-dasharray: none;
	}
	.node.goal.diff {
		stroke: #f28db6;
		stroke-dasharray: none;
	}
	.glass {
		fill: rgba(5, 9, 18, 0.9);
		stroke: rgba(235, 229, 213, 0.45);
		stroke-width: 1;
	}
	.tickl {
		stroke: rgba(235, 229, 213, 0.5);
		stroke-width: 1;
	}
	.tickt {
		font-family: var(--font-ui);
		font-size: 9.5px !important;
		fill: var(--ink-faint) !important;
	}
	.lv {
		stroke-width: 1.6;
		stroke-dasharray: 3 3;
	}
	.lv.gold {
		stroke: #f2d08f;
	}
	.lv.teal {
		stroke: #5fd6cf;
	}
	.what {
		fill: var(--ink-faint) !important;
	}
	.verdict {
		fill: #84d9a2 !important;
	}
	.verdict.bad {
		fill: #f28db6 !important;
	}
	.tok {
		filter: url(#glow-strong);
	}
	.tok.gold {
		fill: #f2d08f;
	}
	.tok.teal {
		fill: #5fd6cf;
	}
	.out {
		display: grid;
		align-content: center;
		gap: 0.2rem;
		justify-items: center;
		text-align: center;
		min-height: 5.2rem;
		font-size: 0.84rem;
		color: var(--ink-dim);
		padding: 0 1rem 0.6rem;
	}
	.ga b {
		color: var(--gold-bright);
	}
	.te b {
		color: var(--teal);
	}
	.ok {
		color: var(--green);
	}
	.no {
		color: var(--rose);
	}
	@container figure (max-width: 30rem) {
		.out {
			min-height: 7.2rem;
		}
	}
</style>
