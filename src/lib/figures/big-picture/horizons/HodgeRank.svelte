<script lang="ts">
	// Figure: HodgeRank. Five teams, six games. Edit the score margins; the
	// least-squares ranking (gradient part) and the two kinds of inconsistency
	// (curl around the filled triangle, harmonic around the unfilled cycle) update.
	import { both } from '$lib/theme';
	import { isFa, num, t } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import { hodgeRank, percentages } from './hodgerank';
	import { arrowPath } from './arrow';

	// lx, ly: where a team's rating is written, off the disc and away from the arrows
	const places = [
		{ short: 'A', x: 250, y: 52, lx: 0, ly: -34 },
		{ short: 'B', x: 80, y: 120, lx: 0, ly: 36 },
		{ short: 'C', x: 200, y: 222, lx: -40, ly: 22 },
		{ short: 'D', x: 360, y: 300, lx: 48, ly: 0 },
		{ short: 'E', x: 440, y: 140, lx: 8, ly: 36 }
	];
	const teams = $derived(places.map((p, i) => ({ ...p, name: [t('Aurora', 'آرورا'), t('Boreal', 'بوریال'), t('Cygnus', 'سیگنوس'), t('Draco', 'دراکو'), t('Electra', 'الکترا')][i] })));
	const pairs: [number, number][] = [
		[0, 1],
		[1, 2],
		[0, 2],
		[2, 3],
		[3, 4],
		[0, 4]
	];
	type Preset = 'season' | 'consistent' | 'rps' | 'cycle';
	const presets: Record<Preset, number[]> = {
		// margin = (points of first team) − (points of second team), for each pair above
		season: [2, 1, -1, 3, 0, 1],
		consistent: [1, 2, 3, 1, -2, 2],
		rps: [1, 1, -1, 0, 0, 0],
		cycle: [-1, -1, -2, -3, -3, 3]
	};
	let preset = $state<Preset>('season');
	let margins = $state<number[]>([...presets.season]);
	let view = $state<'flow' | 'gradient' | 'curl' | 'harmonic'>('flow');
	function load(p: Preset) {
		margins = [...presets[p]];
	}

	const games = $derived(pairs.map(([a, b], k) => ({ a, b, sa: Math.max(0, margins[k]), sb: Math.max(0, -margins[k]) })));
	const R = $derived(hodgeRank(5, games));
	const edges = $derived(R.K.simplices[1]);
	const shown = $derived(view === 'flow' ? R.flow : view === 'gradient' ? R.parts.gradient : view === 'curl' ? R.parts.curl : R.parts.harmonic);
	const colors = { flow: both('#f2d08f'), gradient: both('#5fd6cf'), curl: both('#a493ff'), harmonic: both('#f28db6') } as const;
	const scale = $derived(Math.max(1, ...R.flow.map(Math.abs)));
	const order = $derived(teams.map((x, i) => ({ ...x, r: R.ratings[i] })).sort((a, b) => b.r - a.r));
	const rMax = $derived(Math.max(0.5, ...R.ratings.map(Math.abs)));
	const share = $derived(percentages([R.energy.gradient, R.energy.curl, R.energy.harmonic]));
	const fmt = (x: number) => (Math.abs(x) < 0.005 ? '0' : (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2));
	const size = (x: number) => (Math.abs(x) < 0.005 ? '0' : Math.abs(x).toFixed(view === 'flow' ? 0 : 2));

	function arrow(i: number) {
		const [a, b] = edges[i];
		const v = shown[i];
		const [s, e] = v >= 0 ? [places[a], places[b]] : [places[b], places[a]];
		const dx = e.x - s.x;
		const dy = e.y - s.y;
		const g = 31 / Math.hypot(dx, dy);
		return {
			d: arrowPath(s.x + dx * g, s.y + dy * g, e.x - dx * g, e.y - dy * g, 1 + (5.5 * Math.abs(v)) / scale),
			show: Math.abs(v) > 0.03
		};
	}
	// each number stands beside the middle of its edge, on the outer side (k scales the gap with the text)
	const beside: Record<string, [number, number]> = { '0,1': [-6, -14], '1,2': [-9, 14], '0,2': [15, 4], '2,3': [-6, 15], '3,4': [17, 6], '0,4': [6, -14] };

	// On a narrow plate the graph is scaled down; scale its labels up (k ≥ 1), so that they stay readable.
	let width = $state(450);
	const k = $derived(Math.min(1.45, Math.max(1, (0.92 * 450) / (width || 450))));
	const note = $derived(10.5 * k);
</script>

{#snippet words(x: number, y: number, cls: string, lines: [string, string])}
	<text {x} y={y - 0.25 * note} text-anchor="middle" class="t-ui {cls}" style="font-size:{note}px"
		><tspan>{lines[0]}</tspan><tspan {x} dy="1.25em">{lines[1]}</tspan></text
	>
{/snippet}

<div class="hr">
	<div class="cols">
		<div bind:clientWidth={width}>
			<Svg
				viewBox="40 2 450 336"
				maxHeight={360}
				label={t('Five teams and the six games between them; arrows point towards the team that did better', 'پنج تیم و شش بازی بینشان؛ پیکانِ هر بازی رو به تیمی است که بهتر بازی کرده')}
			>
				<!-- the filled triangle A, B, C -->
				<polygon points="{places[0].x},{places[0].y} {places[1].x},{places[1].y} {places[2].x},{places[2].y}" class="tri" class:lit={view === 'curl'} />
				<polygon points={[0, 2, 3, 4].map((v) => `${places[v].x},${places[v].y}`).join(' ')} class="hole" class:lit={view === 'harmonic'} />
				{@render words(174, 126, 'tri-t', [t('all three', 'هر سه با هم'), t('have played', 'بازی کرده‌اند')])}
				{@render words(318, 176, 'hole-t', [t('no triangle', 'اینجا مثلثی'), t('here', 'نیست')])}
				{#each edges as e (e.join(','))}
					<line x1={places[e[0]].x} y1={places[e[0]].y} x2={places[e[1]].x} y2={places[e[1]].y} class="edge" />
				{/each}
				{#each edges as e, i (e.join(','))}
					{@const A = arrow(i)}
					{@const [ox, oy] = beside[e.join(',')]}
					{#if A.show}<path d={A.d} fill={colors[view]} stroke={colors[view]} class="arrow" />{/if}
					<SvgTeX
						x={(places[e[0]].x + places[e[1]].x) / 2 + (ox * (1 + k)) / 2}
						y={(places[e[0]].y + places[e[1]].y) / 2 + (oy * (1 + k)) / 2}
						tex={size(shown[i])}
						size={13 * k}
						color={colors[view]}
						w={50 * k}
						h={18 * k}
					/>
				{/each}
				{#each places as p, i (p.short)}
					{@const rr = R.ratings[i] / rMax}
					<g transform="translate({p.x} {p.y})">
						<circle r="22" class="team" style="--g:{0.15 + 0.5 * Math.max(0, rr)}" />
						<SvgTeX x={0} y={0} tex={p.short} size={17} color="#0b1122" w={24} h={24} />
						{#if view === 'gradient'}<SvgTeX x={p.lx} y={p.ly} tex={fmt(R.ratings[i])} size={12.5 * k} color="#fbe8c0" w={60} h={18} />{/if}
					</g>
				{/each}
			</Svg>
		</div>
		<div class="side ui">
			<div class="stitle">{t('Ranking (the gradient part)', 'رتبه‌بندی (بخش گرادیان)')}</div>
			{#each order as x, i (x.short)}
				<div class="rrow">
					<span class="rk">{num(i + 1)}</span>
					<span class="nm"><span class="chip" dir="ltr">{x.short}</span>{x.name}</span>
					<span class="barwrap"><span class="bar" class:neg={x.r < 0} style="width:{(50 * Math.abs(x.r)) / rMax}%; {x.r < 0 ? 'right:50%' : 'left:50%'}"></span></span>
					<span class="rv" dir="ltr">{fmt(x.r)}</span>
				</div>
			{/each}
			<div class="stitle second">{t('How consistent were the results?', 'نتیجه‌ها چقدر با هم سازگار بودند؟')}</div>
			<div class="split">
				<div><i class="sw g"></i>{t('explained by the ranking', 'رتبه‌بندی توضیحش می‌دهد:')} <b>{t(`${share[0]}%`, `${num(share[0])}٪`)}</b></div>
				<div><i class="sw c"></i>{t('a local cycle', 'یک دورِ موضعی')} <bdi class="nw">(A, B, C)</bdi>{isFa() ? ':' : ''} <b>{t(`${share[1]}%`, `${num(share[1])}٪`)}</b></div>
				<div><i class="sw h"></i>{t('a long cycle', 'یک دورِ بلند')} <bdi class="nw">(A, C, D, E)</bdi>{isFa() ? ':' : ''} <b>{t(`${share[2]}%`, `${num(share[2])}٪`)}</b></div>
			</div>
		</div>
	</div>
	<div class="games ui">
		{#each pairs as [a, b], i (i)}
			<div class="game">
				<Stepper bind:value={margins[i]} min={-5} max={5} label={`\u2066${places[a].short} − ${places[b].short}\u2069`} />
			</div>
		{/each}
	</div>
	<p class="note ui">
		{#if isFa()}
			هر عدد اختلافِ امتیازِ یک بازی است: امتیازِ تیمِ اول منهای امتیازِ تیمِ دوم. در شکل، پیکانِ هر بازی رو به تیمی است که بهتر بازی کرده، و هر چه اختلاف بیشتر باشد
			پیکان کلفت‌تر است.
		{:else}
			Each number is a score margin: the points of the first team minus those of the second. In the drawing the arrow of a game points to
			the better team, and its thickness shows the margin.
		{/if}
	</p>
	<Controls>
		<Segmented
			bind:value={view}
			label={t('What to draw', 'چه چیزی کشیده شود')}
			options={[
				{ value: 'flow', label: t('results', 'نتیجه‌ها') },
				{ value: 'gradient', label: t('ranking part', 'بخش رتبه‌بندی') },
				{ value: 'curl', label: t('local cycle', 'دور موضعی') },
				{ value: 'harmonic', label: t('long cycle', 'دور بلند') }
			]}
		/>
		<Segmented
			bind:value={preset}
			onchange={(p) => load(p)}
			label={t('Season', 'فصلِ بازی‌ها')}
			options={[
				{ value: 'season', label: t('an ordinary season', 'یک فصلِ معمولی') },
				{ value: 'consistent', label: t('consistent', 'سازگار') },
				{ value: 'rps', label: t('rock–paper–scissors', 'سنگ، کاغذ، قیچی') },
				{ value: 'cycle', label: t('round the houses', 'دورِ شهر') }
			]}
		/>
	</Controls>
</div>

<style>
	.hr {
		padding-top: 0.8rem;
	}
	.cols {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 0.6rem 1.2rem;
		padding: 0 1rem;
		align-items: center;
	}
	@media (max-width: 720px) {
		.cols {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.tri {
		fill: rgba(164, 147, 255, 0.14);
	}
	.hole {
		fill: none;
	}
	.tri.lit {
		fill: rgba(164, 147, 255, 0.3);
	}
	.hole.lit {
		fill: rgba(242, 141, 182, 0.13);
	}
	.tri-t,
	.hole-t {
		letter-spacing: 0.02em !important;
		fill: #b9acff !important;
	}
	.hole-t {
		fill: rgba(242, 141, 182, 0.9) !important;
	}
	.arrow {
		stroke-width: 6;
		stroke-opacity: 0.14;
		stroke-linejoin: round;
	}
	.edge {
		stroke: rgba(200, 192, 170, 0.2);
		stroke-width: 1.2;
	}
	.team {
		fill: rgb(var(--day, 176 121 16) var(--night, 244 215 156) / calc(0.55 + var(--g)));
		stroke: #fff6dc;
		stroke-width: 1.5;
		filter: url(#glow);
	}
	.side {
		font-size: 0.82rem;
	}
	.stitle {
		font-size: 0.72rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--gold);
		margin-bottom: 0.35rem;
	}
	.stitle.second {
		margin-top: 0.9rem;
	}
	.rrow {
		display: grid;
		grid-template-columns: 1.1rem 6rem 1fr 3.2rem;
		align-items: center;
		gap: 0.4rem;
		margin: 0.18rem 0;
	}
	.rk {
		color: var(--ink-faint);
	}
	.nm {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--ink-bright);
	}
	.chip {
		display: inline-grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 50%;
		background: color-mix(in srgb, var(--gold) 15%, transparent);
		color: var(--gold-bright);
		font-size: 0.72rem;
		font-weight: 650;
		font-style: normal;
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 50%, transparent);
	}
	.nw {
		white-space: nowrap;
	}
	.barwrap {
		position: relative;
		height: 10px;
		background: rgba(255, 255, 255, 0.05);
		border-radius: 5px;
	}
	.bar {
		position: absolute;
		top: 0;
		height: 100%;
		background: #5fd6cf;
		border-radius: 5px;
		transition: all 0.35s var(--ease);
	}
	.bar.neg {
		background: rgba(95, 214, 207, 0.45);
	}
	.rv {
		text-align: right;
		color: var(--teal);
		font-variant-numeric: tabular-nums;
	}
	.split {
		display: grid;
		gap: 0.2rem;
		color: var(--ink-dim);
	}
	.split b {
		color: var(--ink-bright);
	}
	.sw {
		display: inline-block;
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 3px;
		margin-inline-end: 0.4rem;
		vertical-align: -1px;
	}
	.sw.g {
		background: #5fd6cf;
	}
	.sw.c {
		background: #a493ff;
	}
	.sw.h {
		background: #f28db6;
	}
	.games {
		display: grid;
		grid-template-columns: repeat(3, max-content);
		gap: 0.4rem 1rem;
		justify-content: center;
		padding: 0.6rem 1rem 0.2rem;
	}
	@media (max-width: 560px) {
		.games {
			grid-template-columns: repeat(2, max-content);
			gap: 0.4rem 0.5rem;
		}
	}
	.game {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.15rem 0.5rem;
		border: 1px solid var(--line-faint);
		border-radius: 10px;
		background: rgba(5, 9, 18, 0.4);
	}
	.note {
		text-align: center;
		font-size: 0.76rem;
		color: var(--ink-dim);
		max-width: 44rem;
		margin: 0.4rem auto 0.6rem;
		padding: 0 1rem;
	}
</style>
