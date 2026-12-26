<script lang="ts">
	// All eighteen triangles of the torus grid and of the Klein bottle grid, walked anticlockwise and
	// added up. Step by step the arrows that run along the same edge in opposite directions cancel:
	// inside the square, then on the straight-glued sides, then (or not!) on the bottom and the top.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import VertexDiscs from './VertexDiscs.svelte';
	import { grids, sidesOf, type Side } from './seams';

	type Which = 'torus' | 'klein';
	const G = grids();
	const sides = { torus: sidesOf(G.torus.L), klein: sidesOf(G.klein.L) };
	const order: Side['where'][] = ['inside', 'left-right', 'bottom-top'];

	let step = $state(0);
	let shown = $state<Which>('klein');
	let cw = $state(800);
	const narrow = $derived(cw < 520);
	const names = $derived<Record<Which, string>>({ torus: t('Torus', 'چنبره'), klein: t('Klein bottle', 'بطری کلاین') });

	/** is this arrow still there at this step? */
	const alive = (w: Which, s: Side) => step <= order.indexOf(s.where) || (w === 'klein' && s.where === 'bottom-top');
	const left = $derived({
		torus: sides.torus.filter((s) => alive('torus', s)).length,
		klein: sides.klein.filter((s) => alive('klein', s)).length
	});
	const story = $derived([
		{
			label: t('Walk', 'دور زدن'),
			text: t(
				'Walk around every triangle anticlockwise. Each edge now carries two arrows, one from each of its two triangles; on the rim of the square, look for the second one on the opposite side.',
				'دورِ هر مثلث پادساعتگرد بگردید. حالا هر یال دو پیکان دارد، چون در دو مثلث هست و هر مثلث یک پیکان به آن می‌دهد. پیکانِ دومِ یال‌های لبهٔ مربع را روی ضلعِ روبه‌رو پیدا کنید.'
			)
		},
		{
			label: t('Inside', 'داخلِ مربع'),
			text: t(
				'Inside the square, the two arrows on an edge always run in opposite directions. They cancel, and only the rim is left.',
				'داخلِ مربع، دو پیکانِ هر یال همیشه در دو جهتِ مخالف‌اند. همدیگر را حذف می‌کنند و فقط لبه می‌ماند.'
			)
		},
		{
			label: t('Left and right', 'چپ و راست'),
			text: t(
				'The left side was walked down and the right side up. These sides are glued straight, so here too the arrows cancel, on both surfaces.',
				'از ضلعِ چپ پایین آمده‌ایم و از ضلعِ راست بالا رفته‌ایم. این دو ضلع صاف به هم چسبیده‌اند، پس اینجا هم پیکان‌ها همدیگر را حذف می‌کنند، در هر دو سطح.'
			)
		},
		{
			label: t('The seam', 'درز'),
			text: t(
				'Read the numbers along the arrows. Below, both squares say \\(0 \\to 1 \\to 2 \\to 0\\). Above, the torus says \\(0 \\to 2 \\to 1 \\to 0\\), the opposite, so nothing is left. The Klein bottle says \\(0 \\to 1 \\to 2 \\to 0\\) once more: the loop \\(a\\), twice.',
				'شماره‌ها را در جهتِ پیکان‌ها بخوانید. پایین، در هر دو مربع نوشته \\(0 \\to 1 \\to 2 \\to 0\\). بالا، در چنبره نوشته \\(0 \\to 2 \\to 1 \\to 0\\)، یعنی برعکسش، پس چیزی باقی نمی‌ماند. در بطری کلاین باز هم نوشته \\(0 \\to 1 \\to 2 \\to 0\\): حلقهٔ \\(a\\)، دو بار.'
			)
		}
	]);

	/** the square with just enough margin for the discs at its corners */
	function box(L: (typeof G)['torus']['L']) {
		const a = 3 * L.scale;
		return `-13 ${-a - 13} ${a + 26} ${a + 26}`;
	}
	function arrow(s: Side) {
		const [x0, y0] = s.from;
		const [x1, y1] = s.to;
		const L = Math.hypot(x1 - x0, y1 - y0);
		const [ux, uy] = [(x1 - x0) / L, (y1 - y0) / L];
		// the heads sit short of the middle, so that two opposite arrows do not cross theirs
		const [mx, my] = [x0 + (x1 - x0) * 0.42, y0 + (y1 - y0) * 0.42];
		const h = 6;
		return `M ${x0} ${y0} L ${x1} ${y1} M ${mx - ux * h - uy * h * 0.8} ${my - uy * h + ux * h * 0.8} L ${mx} ${my} L ${mx - ux * h + uy * h * 0.8} ${my - uy * h - ux * h * 0.8}`;
	}
</script>

{#snippet picture(w: Which)}
	{@const L = G[w].L}
	{@const doubled = w === 'klein' && step === 3}
	{@const closed = w === 'torus' && step === 3}
	<div class="cell">
		{#if !narrow}<div class="name ui">{names[w]}</div>{/if}
		<Svg
			viewBox={box(L)}
			maxHeight={340}
			label={w === 'torus'
				? t(
						`The torus grid with every triangle walked anticlockwise; ${left.torus} arrows have not been cancelled`,
						`شبکهٔ چنبره که دورِ همهٔ مثلث‌هایش پادساعتگرد گشته‌ایم؛ هنوز ${num(left.torus)} پیکان حذف نشده است`
					)
				: t(
						`The Klein bottle grid with every triangle walked anticlockwise; ${left.klein} arrows have not been cancelled`,
						`شبکهٔ بطری کلاین که دورِ همهٔ مثلث‌هایش پادساعتگرد گشته‌ایم؛ هنوز ${num(left.klein)} پیکان حذف نشده است`
					)}
		>
			{#each L.tris as d, j (j)}
				<polygon points={[d.a, d.b, d.c].map((i) => L.verts[i].p.join(',')).join(' ')} class="tri" class:closed />
			{/each}
			{#each L.edges as d, j (j)}
				{@const [a, b] = [L.verts[d.a], L.verts[d.b]]}
				<line x1={a.p[0]} y1={a.p[1]} x2={b.p[0]} y2={b.p[1]} class="edge" />
			{/each}
			{#each sides[w] as s, j (j)}
				<path d={arrow(s)} class="arrow" class:gone={!alive(w, s)} class:rose={doubled && s.where === 'bottom-top'} />
			{/each}
			<VertexDiscs {L} />
		</Svg>
		<div class="sum" class:rose={doubled} class:gold={closed}>
			{#if step === 3}
				<TeX tex={w === 'torus' ? '\\partial\\big(\\textstyle\\sum \\pm t\\big) = 0' : '\\partial\\big(\\textstyle\\sum \\pm t\\big) = 2a'} />
			{:else}
				<span class="ui">{t(`${left[w]} arrows left`, `${num(left[w])} پیکان مانده است`)}</span>
			{/if}
		</div>
	</div>
{/snippet}

<div class="story" bind:clientWidth={cw}>
	{#if narrow}
		<div class="pick"><Segmented bind:value={shown} options={[{ value: 'torus', label: names.torus }, { value: 'klein', label: names.klein }]} label={t('Surface', 'سطح')} /></div>
		{@render picture(shown)}
	{:else}
		<div class="pair">
			{@render picture('torus')}
			{@render picture('klein')}
		</div>
	{/if}
	<p class="text" aria-live="polite">{@html renderMathInText(story[step].text)}</p>
	<div class="ctl"><StepControls bind:step count={story.length} labels={story.map((s) => s.label)} interval={4200} /></div>
</div>

<style>
	.story {
		padding: 0.9rem 1.1rem 1rem;
	}
	.pick {
		display: flex;
		justify-content: center;
		margin-bottom: 0.6rem;
	}
	.pair {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 0.5rem 1.6rem;
	}
	.name {
		text-align: center;
		font-size: 0.8rem;
		letter-spacing: 0.04em;
		color: var(--gold);
		margin-bottom: 0.3rem;
	}
	.tri {
		fill: rgba(116, 169, 255, 0.075);
		transition: fill 0.8s var(--ease);
	}
	.tri.closed {
		fill: rgba(244, 215, 156, 0.2);
	}
	.edge {
		stroke: rgba(200, 192, 170, 0.32);
		stroke-width: 1.2;
	}
	.arrow {
		fill: none;
		stroke: var(--violet);
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition:
			opacity 0.7s var(--ease),
			stroke 0.5s var(--ease);
	}
	.arrow.gone {
		opacity: 0;
	}
	.arrow.rose {
		stroke: var(--rose);
		stroke-width: 3.2;
	}
	.sum {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 2.2rem;
		margin-top: 0.3rem;
		font-size: 1.05rem;
		color: var(--ink-bright);
	}
	.sum span {
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.sum.rose {
		color: var(--rose);
	}
	.sum.gold {
		color: var(--gold-bright);
	}
	.text {
		max-width: 40rem;
		min-height: 5em;
		margin: 0.4rem auto 0.6rem;
		text-align: center;
		text-wrap: balance;
		font-size: 0.98rem;
		line-height: 1.6;
	}
	.ctl {
		display: flex;
		justify-content: center;
	}
	@container figure (max-width: 520px) {
		.story {
			padding: 0.8rem 0.8rem 0.9rem;
		}
		.text {
			min-height: 9.8em;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.arrow,
		.tri {
			transition: none;
		}
	}
</style>
