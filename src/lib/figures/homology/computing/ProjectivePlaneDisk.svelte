<script lang="ts">
	// ℝP² as a hexagon with opposite rim points glued. Orient all ten triangles
	// counterclockwise: interior edges cancel and the rim survives, and the rim
	// reads c and then c again. So ∂(Σ t) = 2c. Then: try to bound c alone.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import FlatComplex from '../homology-groups/FlatComplex.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { boundaryZ2 } from '$lib/math/homology';
	import { isFa, isolateMath, num, t } from '$lib/i18n';
	import VertexDiscs from './VertexDiscs.svelte';
	import { rp2Witness } from './rp2';

	const W = rp2Witness();
	const { ex, K, eps, c, rimEdges } = W;
	const noDots = new Set(K.simplices[0].map((_, i) => i));
	let step = $state(0);
	let S = $state<Set<number>>(new Set());

	const steps = $derived([
		{
			label: t('Hexagon', 'شش‌ضلعی'),
			title: t('The projective plane as a hexagon', 'صفحهٔ تصویری به شکل شش‌ضلعی'),
			body: t(
				'The ten triangles of the six-vertex \\(\\RP^2\\), spread out flat. Opposite points of the rim are glued, so the rim labels read \\(4, 5, 6\\) and then \\(4, 5, 6\\) again. The gold arrows follow the loop \\(c = [4,5] + [5,6] - [4,6]\\), that is, \\(4 \\to 5 \\to 6 \\to 4\\).',
				'ده مثلثِ صفحهٔ تصویریِ شش‌رأسی، \\(\\RP^2\\)، که صاف روی کاغذ پهن شده‌اند. نقطه‌های روبه‌روی لبه به هم چسبیده‌اند، پس دورِ لبه می‌خوانیم \\(4, 5, 6\\) و بعد دوباره \\(4, 5, 6\\). پیکان‌های طلایی حلقهٔ \\(c = [4,5] + [5,6] - [4,6]\\) را نشان می‌دهند، یعنی \\(4 \\to 5 \\to 6 \\to 4\\).'
			)
		},
		{
			label: t('Orient', 'جهت دادن'),
			title: t('Orient every triangle anticlockwise', 'به همهٔ مثلث‌ها جهتِ پادساعتگرد بدهید'),
			body: t(
				'Inside a flat hexagon nothing is in the way: give every triangle the anticlockwise orientation (violet arrows) and add them all up, \\(T = \\sum \\pm t\\).',
				'در شش‌ضلعیِ تخت هیچ چیز جلویتان را نمی‌گیرد: به همهٔ مثلث‌ها جهتِ پادساعتگرد بدهید (پیکان‌های بنفش) و همه را با هم جمع کنید، \\(T = \\sum \\pm t\\).'
			)
		},
		{
			label: t('Cancel', 'حذف'),
			title: t('Interior edges cancel', 'یال‌های داخلی حذف می‌شوند'),
			body: t(
				'Each interior edge is shared by two triangles that run along it in opposite directions, so it cancels from \\(\\partial T\\). Only the rim of the hexagon is left.',
				'هر یالِ داخلی مالِ دو مثلث است که در دو جهتِ مخالف از آن رد می‌شوند، پس در \\(\\partial T\\) خط می‌خورد. فقط لبهٔ شش‌ضلعی می‌ماند.'
			)
		},
		{
			label: isolateMath('2c'),
			title: t('The rim is c, twice', isolateMath('لبه همان c است، دو بار')),
			body: t(
				'Going once around the rim we read \\(4 \\to 5 \\to 6 \\to 4\\) and then, after the gluing, \\(4 \\to 5 \\to 6 \\to 4\\) again. Both halves are the same loop \\(c\\), run in the same direction. So \\(\\partial T = 2c\\): twice \\(c\\) is a boundary.',
				'یک بار که دورِ لبه بگردیم، می‌خوانیم \\(4 \\to 5 \\to 6 \\to 4\\) و بعد، چون نقطه‌های روبه‌رو به هم چسبیده‌اند، دوباره \\(4 \\to 5 \\to 6 \\to 4\\). هر دو نصفه همان حلقهٔ \\(c\\) هستند و در یک جهت طی می‌شوند. پس \\(\\partial T = 2c\\): دو برابرِ \\(c\\) مرز است.'
			)
		},
		{
			label: t('c alone?', isolateMath('خودِ c چه؟')),
			title: t('But c on its own bounds nothing', isolateMath('ولی خودِ c مرزِ هیچ چیز نیست')),
			body: t(
				'Click triangles to choose a set \\(S\\) and watch its mod-2 boundary (teal). Can you make it equal \\(c\\) (dashed gold)? You cannot: a computer checks all \\(2^{10} = 1024\\) sets of triangles and none works. An integer chain with boundary \\(c\\) would give such a set by reducing mod 2, so \\(c\\) is not a boundary over \\(\\Z\\) either. Hence \\([c] \\ne 0\\) but \\(2[c] = 0\\).',
				'روی مثلث‌ها بزنید تا مجموعهٔ \\(S\\) را بسازید و مرزش را به پیمانهٔ ۲ (فیروزه‌ای) ببینید. می‌توانید کاری کنید که مرزش همان \\(c\\) (خط‌چینِ طلایی) شود؟ نه: کامپیوتر هر \\(2^{10} = 1024\\) مجموعه را امتحان می‌کند و هیچ‌کدام جواب نمی‌دهد. اگر زنجیری با ضرایب صحیح بود که مرزش \\(c\\) باشد، به پیمانهٔ ۲ که می‌خواندیمش یکی از همین مجموعه‌ها می‌شد؛ پس \\(c\\) روی \\(\\Z\\) هم مرز نیست. یعنی \\([c] \\ne 0\\)، ولی \\(2[c] = 0\\).'
			)
		}
	]);

	const dS = $derived(new Set(boundaryZ2(K, 2, [...S])));
	const matches = $derived(dS.size === rimEdges.size && [...rimEdges].every((e) => dS.has(e)));

	function edgeCoef(e: number) {
		if (step === 4) return 0;
		if (step === 2 && !rimEdges.has(e)) return 0;
		if (step === 0 || step === 3) return c[e];
		return 0;
	}
	function edgeColor(e: number) {
		if (step === 2 && !rimEdges.has(e)) return both('rgba(164,147,255,0.35)');
		if (step === 4) {
			if (dS.has(e)) return 'var(--teal)';
			if (rimEdges.has(e)) return 'var(--gold)';
		}
		return null;
	}
	function pick(_k: string, i: number) {
		if (step !== 4) return;
		const next = new Set(S);
		if (next.has(i)) next.delete(i);
		else next.add(i);
		S = next;
	}
</script>

<div class="rp">
	<div class="top ui">
		<StepControls bind:step count={steps.length} labels={steps.map((s) => s.label)} interval={3600} />
	</div>
	<div class="grid">
		<div class="pic">
			<Svg viewBox={ex.L.viewBox} maxHeight={380} label={t('The projective plane drawn as a hexagon with opposite rim points glued', 'صفحهٔ تصویری به شکل شش‌ضلعی‌ای که نقطه‌های روبه‌روی لبه‌اش به هم چسبیده‌اند')}>
				<FlatComplex
					L={ex.L}
					{edgeCoef}
					{edgeColor}
					edgeDash={(e) => (step === 2 && !rimEdges.has(e)) || (step === 4 && rimEdges.has(e) && !dS.has(e))}
					triOrient={step >= 1 && step <= 3 ? (i) => eps[i] : undefined}
					triFill={(i) => (step >= 1 && step <= 3 ? 'var(--violet)' : step === 4 && S.has(i) ? 'var(--violet)' : null)}
					triOpacity={() => (step === 4 ? 0.42 : 0.2)}
					interactive={step === 4 ? ['tri'] : []}
					onpick={pick}
					hiddenVerts={noDots}
					ariaName={t('projective plane', 'صفحهٔ تصویری')}
				/>
				<VertexDiscs L={ex.L} r={11.5} />
			</Svg>
		</div>
		<div class="text">
			<div class="kicker ui">{t(`Step ${step + 1} of ${steps.length}`, `قدمِ ${num(step + 1)} از ${num(steps.length)}`)}</div>
			<h4 class="title">{steps[step].title}</h4>
			<p class="body">{@html renderMathInText(steps[step].body)}</p>
			{#if step === 3}
				<div class="eq"><TeX tex={'\\begin{aligned}\\partial T &= 2c \\\\ &= 2\\big([4,5] + [5,6] - [4,6]\\big)\\end{aligned}'} /></div>
			{:else if step === 4}
				<div class="try ui">
					<span>
						{t(
							`${S.size} ${S.size === 1 ? 'triangle' : 'triangles'} chosen · boundary has ${dS.size} ${dS.size === 1 ? 'edge' : 'edges'}`,
							`${num(S.size)} مثلث انتخاب کرده‌اید · مرزش ${num(dS.size)} یال دارد`
						)}
					</span>
					{#if matches}<span class="win">{t('That would be a filling of c. (This cannot happen.)', isolateMath('یعنی c را پر کرده‌اید! (چنین چیزی ممکن نیست.)'))}</span>{/if}
					<Button onclick={() => (S = new Set())}>{t('Clear', 'پاک کردن')}</Button>
					<Button onclick={() => (S = new Set(K.simplices[2].map((_, i) => i)))}>{t('All ten', 'هر ده تا')}</Button>
				</div>
				{#if S.size === 10}
					<p class="note">
						{#if isFa()}
							هر ده مثلث با هم: مرز به پیمانهٔ ۲ خالی است، پس کلِ سطح به پیمانهٔ ۲ یک ۲-دور است. آن
							\(H_2(\RP^2;\Z/2) \cong \Z/2\)ِ «اضافی» از همین‌جا می‌آید.
						{:else}
							All ten triangles: mod 2 the boundary is empty, so the whole surface is a mod-2 2-cycle. That is the “extra”
							\(H_2(\RP^2;\Z/2) \cong \Z/2\).
						{/if}
					</p>
				{/if}
			{/if}
		</div>
	</div>
</div>

<style>
	.rp {
		padding: 0.8rem 1.1rem 1rem;
	}
	.top {
		margin-bottom: 0.4rem;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 0.6rem 1.4rem;
		align-items: center;
	}
	.text {
		min-height: 21rem;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}
	@container figure (max-width: 40rem) {
		.rp {
			padding: 0.6rem 0.6rem 0.8rem;
		}
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.text {
			justify-content: flex-start;
		}
	}
	.kicker {
		font-size: 0.68rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.title {
		font-family: var(--font-elegant) !important;
		font-size: 1.3rem !important;
		text-transform: none !important;
		letter-spacing: 0.01em !important;
		color: var(--ink-bright) !important;
		margin: 0.3rem 0 0.4rem !important;
		font-weight: 600 !important;
	}
	.body {
		margin: 0;
		font-size: 0.98rem;
		line-height: 1.6;
	}
	.eq {
		margin-top: 0.8rem;
		font-size: 1rem;
		color: var(--ink-bright);
		overflow-x: auto;
	}
	.try {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 0.8rem;
		align-items: center;
		margin-top: 0.8rem;
		font-size: 0.82rem;
		color: var(--ink-dim);
	}
	.win {
		color: var(--green);
	}
	.note {
		margin: 0.6rem 0 0;
		font-size: 0.9rem;
		color: var(--ink-dim);
	}
</style>
