<script lang="ts">
	// The space around a trefoil, through its loops. Each arc of the diagram has
	// a lasso: a loop that starts high above the knot, goes down around that arc
	// once and comes back up. Slide a lasso along its strand, under a crossing:
	// its tail now has to pass beneath the strand on top, so the lassos obey one
	// relation per crossing. Then send each lasso to a flip
	// of the triangle (Chapter 1.3): if every crossing's relation holds there,
	// the flips are a faithful picture of the loops, and flips do not commute.
	import { draw, pathOf } from '$lib/knots/draw';
	import { sampleClosed } from '$lib/knots/curves';
	import type { V2 } from '$lib/knots/diagram';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { ResetIcon } from '$lib/icons';
	import { isFa, num, t } from '$lib/i18n';
	import { hoop, hoopPath, leftOf, outgoing, R_ACROSS, runner, slid } from './lasso';

	const TAU = Math.PI * 2;
	// the classic three-lobed trefoil
	const d = draw(
		[
			sampleClosed((u) => {
				const a = TAU * u;
				return [0.55 * (Math.sin(a) + 2 * Math.sin(2 * a)), 0.55 * (Math.cos(a) - 2 * Math.cos(2 * a)), -0.55 * Math.sin(3 * a)];
			}, 600)
		],
		0.17
	);
	const W = 600;
	const H = 430;
	const k = 104;
	const ox = W / 2;
	const oy = H / 2 + 6;
	const P = (p: V2): V2 => [ox + p[0] * k, oy - p[1] * k];
	const names = ['x', 'y', 'z'];

	// the flips of the triangle, as in Chapter 1.3: f₁ (vertical axis), f₂, f₃
	const flips = [
		{ tex: 'f_1', color: '#5fd6cf', angle: 90 },
		{ tex: 'f_2', color: '#a493ff', angle: 210 },
		{ tex: 'f_3', color: '#f28db6', angle: 330 }
	];
	/** f_a f_b f_a in D₃: f_b itself if a = b, otherwise the third flip */
	const conj = (a: number, b: number) => (a === b ? b : 3 - a - b);

	let mode = $state<'lassos' | 'flips'>('lassos');
	let picked = $state(0);
	/** how far the travelling lasso has been slid under the picked crossing, 0 … 1 */
	let slide = $state(0);
	let assign = $state<number[]>([0, 1, 2]);

	/** both halves of a lasso: beneath the strand, and on top with an arrowhead */
	const halves = (m: V2, dir: V2) => ({
		under: hoopPath(m, dir, 0.2, Math.PI - 0.2),
		top: hoopPath(m, dir, Math.PI, 2 * Math.PI),
		tail: hoop(m, dir, 1.62 * Math.PI),
		tip: hoop(m, dir, 1.72 * Math.PI)
	});
	// one lasso at the middle of each arc
	const lassos = d.arcs.map((a, i) => {
		const m = P(a.mid);
		const dir: V2 = [a.dir[0], -a.dir[1]]; // page coordinates
		// the name goes on the outside of the drawing
		const l = leftOf(dir);
		const out = Math.sign((m[0] - ox) * l[0] + (m[1] - oy) * l[1]) || 1;
		const label: V2 = [m[0] + out * l[0] * (R_ACROSS + 21), m[1] + out * l[1] * (R_ACROSS + 21)];
		return { i, ...halves(m, dir), label };
	});
	// a chevron on every arc: the direction in which the string is run
	const chevrons = d.arcs.map((a) => {
		const run = runner(a.pts.map(P));
		const s = run.length * 0.28;
		const [x, y] = run.at(s);
		const [u, v] = run.dir(s);
		const z = 7;
		return `M${x - u * z - v * z} ${y - v * z + u * z} L${x + u * z * 0.7} ${y + v * z * 0.7} L${x - u * z + v * z} ${y - v * z - u * z}`;
	});

	// ── sliding: the lasso runs along the strand below, its tail comes down at the centre ──
	const REACH = 82;
	const drop: V2 = [ox, oy];
	const roads = d.crossings.map((c) => {
		const before = d.arcs[c.in].pts.map(P);
		const after = d.arcs[c.out].pts.map(P);
		const run = runner([...before, ...after]);
		const gap = Math.hypot(after[0][0] - before[before.length - 1][0], after[0][1] - before[before.length - 1][1]);
		return { run, middle: runner(before).length + gap / 2 };
	});
	const moving = $derived.by(() => {
		const { run, middle } = roads[picked];
		const s = middle + (2 * slide - 1) * REACH;
		const m = run.at(s);
		const dir = run.dir(s);
		const foot = hoop(m, dir, 0);
		return { ...halves(m, dir), string: `M${drop[0]} ${drop[1]} L${foot[0].toFixed(1)} ${foot[1].toFixed(1)}` };
	});
	function pick(n: number) {
		picked = n;
		slide = 0;
	}

	const relation = (n: number) => {
		const c = d.crossings[n];
		return outgoing(names[c.over], names[c.in], names[c.out], c.sign);
	};
	const afterSlide = $derived.by(() => {
		const c = d.crossings[picked];
		return slid(names[c.over], names[c.in], names[c.out], c.sign);
	});
	const holds = (n: number) => {
		const c = d.crossings[n];
		return assign[c.out] === conj(assign[c.over], assign[c.in]);
	};
	const allHold = $derived(d.crossings.every((_, n) => holds(n)));
	const distinct = $derived(new Set(assign).size);

	function cycle(i: number) {
		assign = assign.map((f, j) => (j === i ? (f + 1) % 3 : f));
	}
	function key(e: KeyboardEvent, fn: () => void) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			fn();
		}
	}
	const arcColor = (i: number) => (mode === 'flips' ? flips[assign[i]].color : '#e9dfc6');
	// the strand on top at the picked crossing is drawn last, so that the travelling lasso slips beneath it
	const lower = $derived([0, 1, 2].filter((i) => mode === 'flips' || i !== d.crossings[picked].over));
	const upper = $derived(mode === 'flips' ? [] : [d.crossings[picked].over]);

	const flipBadge = (cx: number, cy: number, f: number) => {
		// a small triangle with its mirror axis
		const r = 15;
		const v = [90, 210, 330].map((a) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)]);
		const ang = (flips[f].angle * Math.PI) / 180;
		const ax: V2 = [cx + 1.25 * r * Math.cos(ang), cy - 1.25 * r * Math.sin(ang)];
		const bx: V2 = [cx - 0.75 * r * Math.cos(ang), cy + 0.75 * r * Math.sin(ang)];
		return { tri: v.map((p) => p.join(',')).join(' '), ax, bx };
	};
</script>

{#snippet strand(i: number)}
	<path d={pathOf(d.arcs[i].pts, false, k, ox, oy)} class="halo" />
	<path d={pathOf(d.arcs[i].pts, false, k, ox, oy)} class="arc" style="stroke:{arcColor(i)}" />
	<path d={chevrons[i]} class="chevron" style="stroke:{arcColor(i)}" />
{/snippet}
{#snippet head(l: { tail: V2; tip: V2 }, colour: string)}
	<line x1={l.tail[0]} y1={l.tail[1]} x2={l.tip[0]} y2={l.tip[1]} class="lasso-head" style="stroke: var(--{colour === 'gold' ? 'gold-bright' : 'teal'})" marker-end="url(#arrow-{colour})" />
{/snippet}

<div class="kl">
	<svg
		viewBox="0 0 {W} {H}"
		role="group"
		aria-label={t(
			'A trefoil knot drawn with three arcs. Around each arc is a small loop, a lasso, labelled x, y or z. The three crossings can be selected to slide a lasso under the strand on top and read the relation there; in the second mode each arc is sent to a flip of a triangle and each crossing shows whether its relation holds.',
			'گرهِ سه‌پَر با سه کمان. دور هر کمان طوقهٔ کوچکی، یک کمند، هست با نام x یا y یا z. با انتخاب هر یک از سه تقاطع می‌شود کمندی را از زیرِ رشتهٔ رویی لغزاند و رابطهٔ آنجا را خواند؛ در حالت دوم هر کمان به یکی از سه پشت‌ورو کردنِ مثلث فرستاده می‌شود و هر تقاطع نشان می‌دهد که رابطه‌اش برقرار است یا نه.'
		)}
	>
		<!-- what lies beneath the strings -->
		{#if mode === 'lassos'}
			{#each lassos as l (l.i)}
				<path d={l.under} class="lasso under" />
			{/each}
			<path d={moving.string} class="mover" />
			<path d={moving.under} class="mover" />
		{/if}
		<!-- the knot -->
		{#each lower as i (i)}{@render strand(i)}{/each}
		{#if mode === 'lassos'}
			<path d={moving.top} class="mover" />
			{@render head(moving, 'gold')}
			{#each upper as i (i)}{@render strand(i)}{/each}
			<circle cx={drop[0]} cy={drop[1]} r="6.5" class="drop" />
			<circle cx={drop[0]} cy={drop[1]} r="2.4" fill="var(--gold-bright)" />
			{#each lassos as l (l.i)}
				<path d={l.top} class="lasso" />
				{@render head(l, 'teal')}
				<SvgTeX x={l.label[0]} y={l.label[1]} tex={names[l.i]} size={25} color="var(--teal)" w={44} h={34} />
			{/each}
		{:else}
			{#each lassos as l (l.i)}
				{@const b = flipBadge(l.label[0], l.label[1], assign[l.i])}
				<g
					class="badge"
					role="button"
					tabindex="0"
					aria-label={t(`Lasso ${names[l.i]} goes to the flip f${assign[l.i] + 1}; press to change it`, `کمند ${names[l.i]} به پشت‌ورو کردنِ f${assign[l.i] + 1} می‌رود؛ برای عوض کردن بزنید`)}
					onclick={() => cycle(l.i)}
					onkeydown={(e) => key(e, () => cycle(l.i))}
				>
					<circle cx={l.label[0]} cy={l.label[1]} r="25" class="badge-bg" />
					<polygon points={b.tri} class="tri" />
					<line x1={b.ax[0]} y1={b.ax[1]} x2={b.bx[0]} y2={b.bx[1]} style="stroke:{flips[assign[l.i]].color}" class="axis" />
				</g>
			{/each}
		{/if}
		<!-- crossings -->
		{#each d.crossings as c, n (n)}
			{@const [cx, cy] = P(c.at)}
			<g
				class="xing"
				class:on={picked === n}
				role="button"
				tabindex="0"
				aria-label={t(`Crossing ${n + 1}`, `تقاطع ${num(n + 1)}`)}
				onclick={() => pick(n)}
				onkeydown={(e) => key(e, () => pick(n))}
			>
				<circle {cx} {cy} r="19" class="hit" />
				{#if mode === 'flips'}
					<text x={cx} y={cy + 5} class="mark" class:good={holds(n)}>{holds(n) ? '✓' : '✗'}</text>
				{:else}
					<circle {cx} {cy} r="16" class="ring" />
				{/if}
			</g>
		{/each}
	</svg>

	{#if mode === 'lassos'}
		{@const c = d.crossings[picked]}
		<div class="slide">
			<Timeline
				bind:value={slide}
				duration={2.6}
				from={t(`round ${names[c.in]}`, `دور ${names[c.in]}`)}
				to={t(`round ${names[c.out]}`, `دور ${names[c.out]}`)}
				label={t('Sliding the lasso under the crossing', 'لغزاندن کمند از زیر تقاطع')}
			/>
		</div>
	{/if}
	<div class="read ui" aria-live="polite">
		{#if mode === 'lassos'}
			{@const c = d.crossings[picked]}
			{#if isFa()}
				{#if slide < 0.5}
					<p>
						این کمند <TeX tex={names[c.in]} /> است: از نقطهٔ پایه پایین می‌آید، یک بار دور رشته می‌پیچد و برمی‌گردد. از زیرِ رشتهٔ
						<TeX tex={names[c.over]} /> ردش کنید.
					</p>
				{:else}
					<p>
						همان کمند، پس از لغزیدن. در طولش بخوانید: از زیرِ <TeX tex={names[c.over]} />، بعد دور <TeX tex={names[c.out]} />، بعد از زیرِ
						<TeX tex={names[c.over]} /> و برگشت. پس
						<span class="nw"><TeX tex={afterSlide} />،</span> که همان رابطهٔ زیر است:
					</p>
				{/if}
			{:else if slide < 0.5}
				<p>
					This is the lasso <TeX tex={names[c.in]} />: down from the basepoint, once round the strand, and back. Slide it under the strand
					<span class="nw"><TeX tex={names[c.over]} />.</span>
				</p>
			{:else}
				<p>
					The same lasso after the slide. Read along it: beneath <TeX tex={names[c.over]} />, round <span class="nw"><TeX tex={names[c.out]} />,</span> beneath
					<TeX tex={names[c.over]} /> again and home. So <span class="nw"><TeX tex={afterSlide} />,</span> which is the relation
				</p>
			{/if}
			<div class="rel" class:off={slide < 0.5}><TeX tex={relation(picked)} display /></div>
			<p class="all">
				{t('All three:', 'هر سه رابطه:')}
				<TeX tex={d.crossings.map((_, n) => relation(n)).join(',\\quad ')} />
			</p>
		{:else if !allHold}
			<p class="bad">
				{t('At least one crossing breaks its relation: these flips are not a picture of the loops.', 'دست‌کم یک تقاطع رابطه‌اش را نقض می‌کند: این سه پشت‌ورو کردن تصویری از طوقه‌ها نیستند.')}
			</p>
		{:else if distinct === 1}
			<p>
				{t(
					'Every crossing checks out, but with one flip everywhere this proves nothing: a single loop round any knot does as much.',
					'همهٔ تقاطع‌ها درست‌اند، ولی وقتی همه‌جا یک پشت‌ورو کردن نشسته باشد، این چیزی را ثابت نمی‌کند: هر گرهی از پسِ این کار برمی‌آید.'
				)}
			</p>
		{:else if isFa()}
			<p class="good">
				همهٔ تقاطع‌ها درست‌اند، و پشت‌ورو کردن‌ها با هم جابه‌جا نمی‌شوند: <span class="nw"><TeX tex={`${flips[0].tex}${flips[1].tex} \\ne ${flips[1].tex}${flips[0].tex}`} />.</span> پس
				کمندها هم نمی‌توانند جابه‌جا شوند: <span class="nw"><TeX tex="xy \ne yx" />.</span> دور دایره‌ای بی‌گره، هر طوقه توانی از یک کمند است و همه با هم جابه‌جا
				می‌شوند. گرهِ سه‌پَر واقعاً گره خورده است.
			</p>
		{:else}
			<p class="good">
				Every crossing checks out, and the flips do not commute: <span class="nw"><TeX tex={`${flips[0].tex}${flips[1].tex} \\ne ${flips[1].tex}${flips[0].tex}`} />.</span> So
				the lassos cannot commute either: <span class="nw"><TeX tex="xy \ne yx" />.</span> Around an unknotted circle every loop is a power of one lasso, and they all
				commute. The trefoil is really knotted.
			</p>
		{/if}
	</div>

	<div class="ctl ui">
		<Segmented
			bind:value={mode}
			label={t('What to show', 'چه چیزی نشان داده شود')}
			options={[
				{ value: 'lassos', label: t('Lassos and relations', 'کمندها و رابطه‌ها') },
				{ value: 'flips', label: t('Send them to the triangle', 'فرستادن به مثلث') }
			]}
		/>
		{#if mode === 'flips'}
			<Button icon={ResetIcon} onclick={() => (assign = [0, 1, 2])}>{t('Reset', 'از نو')}</Button>
		{/if}
	</div>
</div>

<style>
	.kl {
		display: grid;
	}
	svg {
		width: 100%;
		max-height: 440px;
		display: block;
	}
	.halo {
		fill: none;
		stroke: #070b15;
		stroke-width: 14;
		stroke-linecap: round;
	}
	.arc {
		fill: none;
		stroke-width: 6;
		stroke-linecap: round;
		transition: stroke 0.25s;
	}
	.lasso {
		fill: none;
		stroke: var(--teal);
		stroke-width: 2.8;
		stroke-linecap: round;
	}
	.lasso.under {
		opacity: 0.6;
	}
	.lasso-head {
		stroke-width: 2.4;
	}
	.mover {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.8;
		stroke-linecap: round;
	}
	.drop {
		fill: #0b1122;
		stroke: var(--gold-bright);
		stroke-width: 1.6;
	}
	.chevron {
		fill: none;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.slide {
		display: flex;
		margin: 0.2rem 1.2rem 0;
	}
	.rel {
		transition: opacity 0.3s;
	}
	.rel.off {
		opacity: 0.25;
	}
	.xing {
		cursor: pointer;
		outline: none;
	}
	.hit {
		fill: transparent;
	}
	.ring {
		fill: none;
		stroke: rgba(244, 215, 156, 0.25);
		stroke-width: 1.5;
		stroke-dasharray: 3 4;
		transition: stroke 0.2s;
	}
	.xing:hover .ring,
	.xing:focus-visible .ring,
	.xing.on .ring {
		stroke: var(--gold-bright);
	}
	.mark {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 21px;
		font-weight: 700;
		fill: var(--rose);
		paint-order: stroke;
		stroke: #070b15;
		stroke-width: 5px;
	}
	.mark.good {
		fill: var(--green);
	}
	.badge {
		cursor: pointer;
		outline: none;
	}
	.badge-bg {
		fill: rgba(12, 17, 32, 0.92);
		stroke: rgba(244, 215, 156, 0.3);
	}
	.badge:hover .badge-bg,
	.badge:focus-visible .badge-bg {
		stroke: var(--gold-bright);
	}
	.tri {
		fill: rgba(244, 215, 156, 0.08);
		stroke: #e9dfc6;
		stroke-width: 1.4;
	}
	.axis {
		stroke-width: 2.4;
		stroke-linecap: round;
	}
	.read {
		min-height: 6.6rem;
		margin: 0 1.1rem;
		font-size: 0.88rem;
		color: var(--ink-dim);
		text-align: center;
	}
	.read p {
		margin: 0.3rem 0;
	}
	.nw {
		white-space: nowrap;
	}
	.read .all {
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	.read .good {
		color: #c5f0d4;
	}
	.read .bad {
		color: var(--rose);
	}
	.ctl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		justify-content: center;
		padding: 0.4rem 0 0.9rem;
	}
</style>
