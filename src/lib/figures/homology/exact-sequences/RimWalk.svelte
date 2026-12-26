<script lang="ts">
	// Where the numbers in d₂ come from. The 2-cell is a polygon; a bead walks once
	// around its rim, and its image runs through the loops of the 1-skeleton, forward
	// or backward as the word says. The graphs count the net turns around each loop:
	// they end at the exponent sums, the degrees that make up d₂(e²).
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';
	import { parseWord, polygonComplex, wordTeX } from './cellular';
	import { chevron, polygonGeometry, type Pt } from './polygon';

	const words = ['aba^-1b^-1', 'abab^-1', 'aa', 'aaa^-1', 'aaa'].map((w) => ({ w, tex: wordTeX(parseWord(w).letters) }));
	let word = $state('abab^-1');
	let s = $state(0.62);
	let playing = $state(false);

	const P = $derived(polygonComplex(parseWord(word).letters));
	const m = $derived(P.letters.length);
	const COLORS = ['var(--gold-bright)', 'var(--teal)'];
	const spaceName = $derived(
		{
			'aba^-1b^-1': t('the torus', 'چنبره'),
			'abab^-1': t('the Klein bottle', 'بطری کلاین'),
			aa: t('the projective plane', 'صفحهٔ تصویری'),
			'aaa^-1': t('the dunce cap', 'کلاه بوقی'),
			aaa: t('a disk whose rim goes three times around a circle', 'قرصی که لبه‌اش سه بار دورِ یک دایره می‌گردد')
		}[word]
	);

	// the bead: side k, a fraction f of the way along it
	const k = $derived(Math.min(m - 1, Math.floor(s * m)));
	const f = $derived(s * m - k);
	const poly = $derived(polygonGeometry(m, 110, 112, 82));
	const bead = $derived(poly.sides[k].at(f));

	// the loops: circles through one common point
	const R = 46;
	const base = $derived<Pt>([110, P.edges.length === 1 ? 112 + R : 112]);
	const centre = (e: number): Pt => [P.edges.length === 1 ? 110 : 110 + (e ? R : -R), 112];
	const startAngle = (e: number) => (P.edges.length === 1 ? -Math.PI / 2 : e ? Math.PI : 0);
	function onLoop(e: number, x: number): Pt {
		const a = startAngle(e) + 2 * Math.PI * x;
		const c = centre(e);
		return [c[0] + R * Math.cos(a), c[1] - R * Math.sin(a)];
	}
	const loopTan = (e: number, x: number): Pt => {
		const a = startAngle(e) + 2 * Math.PI * x;
		return [-Math.sin(a), -Math.cos(a)];
	};
	const now = $derived(P.letters[k]);
	const nowEdge = $derived(P.edges.indexOf(now.name));
	const image = $derived(onLoop(nowEdge, now.exp === 1 ? f : 1 - f));

	// net turns around loop e after walking x sides
	const turnsAt = (e: number, x: number) =>
		P.letters.reduce((sum, l, i) => sum + (l.name === P.edges[e] ? l.exp * Math.min(1, Math.max(0, x - i)) : 0), 0);
	const top = $derived(Math.max(1, ...P.edges.flatMap((_, e) => P.letters.map((__, i) => turnsAt(e, i + 1)))));
	const gx = (x: number) => 34 + (164 * x) / m;
	const gy = (y: number) => 186 - (y * 140) / Math.max(2, top);
	const graph = (e: number, upto: number) => {
		const pts: Pt[] = [[gx(0), gy(0)]];
		for (let i = 1; i <= m && i <= upto; i++) pts.push([gx(i), gy(turnsAt(e, i))]);
		if (upto < m) pts.push([gx(upto), gy(turnsAt(e, upto))]);
		return pts.map((p) => p.join(',')).join(' ');
	};
	const result = $derived(
		`d_2(e^2) = ${P.edges
			.map((name, e) => {
				const c = P.d2[e][0];
				return `${e ? (c < 0 ? '-' : '+') : c < 0 ? '-' : ''}${Math.abs(c) === 1 ? '' : Math.abs(c)}${name}`;
			})
			.join('')}`
	);
</script>

<div class="walk">
	<div class="pane">
		<Svg viewBox="0 0 220 220" maxHeight={250} label={t('A polygon whose sides carry the letters of the word; a bead walks around its rim', 'چندضلعی‌ای که حرف‌های کلمه روی ضلع‌هایش نوشته شده؛ مهره‌ای دورِ لبه‌اش می‌گردد')}>
			<path d={poly.outline} class="face" />
			<SvgTeX x={110} y={112} tex={'e^2'} size={19} color="var(--violet)" w={40} h={30} />
			{#each P.letters as l, i (i)}
				{@const side = poly.sides[i]}
				{@const c = COLORS[P.edges.indexOf(l.name)]}
				<path d={side.d} fill="none" stroke={c} stroke-width={i === k ? 4 : 2.4} opacity={i === k ? 1 : 0.65} stroke-linecap="round" />
				<path d={chevron(side.mid, side.tan, l.exp, 7)} fill="none" stroke={c} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
				<SvgTeX x={side.mid[0] + side.out[0] * 18} y={side.mid[1] + side.out[1] * 18} tex={l.exp === 1 ? l.name : `${l.name}^{-1}`} size={16} color={c} w={40} h={24} />
			{/each}
			{#each poly.corners as c, i (i)}<circle cx={c[0]} cy={c[1]} r="4" class="v" />{/each}
			<circle cx={bead[0]} cy={bead[1]} r="7" class="bead" />
		</Svg>
		<p class="cap ui">{t('once around the rim', 'یک بار دورِ لبه')}</p>
	</div>
	<div class="pane">
		<Svg viewBox="0 0 220 220" maxHeight={250} label={t('The loops of the 1-skeleton, joined at one point; the image of the bead runs along them', 'حلقه‌های ۱-اسکلت که در یک نقطه به هم وصل‌اند؛ تصویرِ مهره روی آن‌ها راه می‌رود')}>
			{#each P.edges as name, e (name)}
				{@const c = centre(e)}
				<circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={COLORS[e]} stroke-width={e === nowEdge ? 4 : 2.4} opacity={e === nowEdge ? 1 : 0.65} />
				<path d={chevron(onLoop(e, 0.5), loopTan(e, 0.5), 1, 7)} fill="none" stroke={COLORS[e]} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
				<SvgTeX x={c[0]} y={c[1]} tex={name} size={18} color={COLORS[e]} w={40} h={24} />
			{/each}
			<circle cx={base[0]} cy={base[1]} r="5" class="v" />
			<circle cx={image[0]} cy={image[1]} r="7" class="bead" />
		</Svg>
		<p class="cap ui" class:back={now.exp < 0}>
			{now.exp > 0 ? t('its image runs with the arrow', 'تصویرش در جهتِ پیکان می‌رود') : t('its image runs against the arrow', 'تصویرش خلافِ جهتِ پیکان می‌رود')}
		</p>
	</div>
	<div class="pane">
		<Svg viewBox="0 0 220 220" maxHeight={250} label={t('Graphs of the net number of turns around each loop during the walk', 'نمودارِ اینکه تا هر لحظه چند بار دورِ هر حلقه گشته‌ایم، با حسابِ جهت')}>
			{#each Array.from({ length: Math.max(2, top) + 1 }, (_, y) => y) as y (y)}
				<line x1={gx(0)} y1={gy(y)} x2={gx(m)} y2={gy(y)} class="gridline" class:zero={y === 0} />
				<text x="22" y={gy(y) + 4.5} class="ax">{y}</text>
			{/each}
			{#each P.letters as l, i (i)}
				<SvgTeX x={gx(i + 0.5)} y={204} tex={l.exp === 1 ? l.name : `${l.name}^{-1}`} size={14} color={COLORS[P.edges.indexOf(l.name)]} w={34} h={20} />
			{/each}
			{#each P.edges as name, e (name)}
				<polyline points={graph(e, m)} class="g faint" stroke={COLORS[e]} />
				<polyline points={graph(e, s * m)} class="g" stroke={COLORS[e]} />
				<circle cx={gx(s * m)} cy={gy(turnsAt(e, s * m))} r="4.5" fill={COLORS[e]} />
				<circle cx={gx(m)} cy={gy(P.d2[e][0])} r="7.5" class="goal" stroke={COLORS[e]} />
			{/each}
		</Svg>
		<p class="cap ui">{t('net turns around each loop', 'چند بار دورِ هر حلقه، با حسابِ جهت')}</p>
	</div>
</div>
<p class="res" class:done={s > 0.995}>
	<TeX tex={result} />
	<span>({spaceName})</span>
</p>
<Controls>
	<Timeline bind:value={s} bind:playing label={t('Walking once around the polygon', 'یک بار گشتن دورِ چندضلعی')} from={t('start', 'شروع')} to={t('home again', 'سرِ جای اول')} duration={7} />
	<span class="words">
		{#each words as w (w.w)}
			<Button variant="ghost" active={word === w.w} onclick={() => (word = w.w)}><TeX tex={w.tex} /></Button>
		{/each}
	</span>
</Controls>

<style>
	.walk {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.2rem 0.8rem;
		padding: 0.7rem 0.8rem 0;
	}
	.pane {
		flex: 1 1 150px;
		max-width: 250px;
	}
	.cap {
		margin: 0;
		text-align: center;
		font-size: 0.76rem;
		color: var(--ink-dim);
		min-height: 2.6em;
	}
	.cap.back {
		color: var(--amber);
	}
	.face {
		fill: rgba(143, 124, 247, 0.14);
	}
	.v {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1;
	}
	.bead {
		fill: #fff;
		stroke: #060912;
		stroke-width: 1.4;
		filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.85));
	}
	.gridline {
		stroke: rgba(235, 229, 213, 0.12);
	}
	.gridline.zero {
		stroke: rgba(235, 229, 213, 0.45);
	}
	.ax {
		font-family: var(--font-ui);
		font-size: 13px;
		text-anchor: middle;
	}
	.g {
		fill: none;
		stroke-width: 3;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.g.faint {
		opacity: 0.25;
		stroke-dasharray: 3 6;
		stroke-width: 2;
	}
	.goal {
		fill: none;
		stroke-width: 1.6;
	}
	.res {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: baseline;
		gap: 0.2rem 0.8rem;
		margin: 0;
		padding: 0.2rem 1rem 0.8rem;
		font-size: 1.02rem;
		color: var(--ink-dim);
	}
	.res.done {
		color: var(--gold-bright);
	}
	.res span {
		font-size: 0.86rem;
	}
	.words {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
</style>
