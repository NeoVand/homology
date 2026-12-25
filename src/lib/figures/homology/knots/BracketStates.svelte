<script lang="ts">
	// The Kauffman bracket, state by state. Every crossing can be smoothed in
	// two ways, A and B; a choice at every crossing is a state, a picture made
	// of disjoint loops. The bracket adds up, over all 2ⁿ states,
	// A^(#A − #B) · d^(loops − 1), with d = −A² − A⁻². Corrected by the writhe
	// it becomes the Jones polynomial, which tells the trefoil from its mirror.
	import { both } from '$lib/theme';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { smoothDrawing, loopsOfState, stateCurves, termTeX } from '$lib/knots/smooth';
	import { mirror, type V2, type V3 } from '$lib/knots/diagram';
	import { sampleClosed, plat, torusKnot } from '$lib/knots/curves';
	import { roundTrefoil } from '$lib/knots/table';
	import { bracket, jones } from '$lib/knots/invariants';
	import { L } from '$lib/knots/laurent';
	import { isFa, num, t } from '$lib/i18n';

	type Which = 'kink' | 'hopf' | 'trefoil' | 'eight';
	let which = $state<Which>('trefoil');
	let mirrored = $state(false);

	const TAU = Math.PI * 2;
	const shapes: Record<Which, () => V3[][]> = {
		// a loop with one twist (a limaçon), which is just an unknot
		kink: () => [
			sampleClosed((u) => {
				const t = TAU * u;
				const r = 0.55 + Math.cos(t);
				return [1.3 * r * Math.cos(t), 1.3 * r * Math.sin(t), 0.35 * Math.sin(t)];
			}, 360)
		],
		hopf: () => torusKnot(2, 2, 1.1, 0.55),
		trefoil: () => roundTrefoil(),
		eight: () => plat([2, 2, -1, 2])
	};
	const names: Record<Which, string> = $derived({
		kink: t('a twisted unknot', 'یک گرهِ بدیهیِ پیچ‌خورده'),
		hopf: t('the Hopf link', 'پیوند هوپف'),
		trefoil: t('the trefoil', 'گرهِ سه‌پَر'),
		eight: t('the figure-eight knot', 'گرهِ هشت')
	});

	const sd = $derived(smoothDrawing(mirrored ? mirror(shapes[which]()) : shapes[which](), 0.2));
	const n = $derived(sd.diagram.pd.length);
	// the state chosen; none again as soon as the diagram changes
	let picked = $derived.by<number | null>(() => {
		void sd;
		return null;
	});

	const palette = [both('#f4d79c'), both('#5fd6cf'), both('#a493ff'), both('#f28db6'), both('#74a9ff')];
	const fit = (W: number, H: number, pad: number) => {
		const b = sd.box;
		const k = Math.min((W - 2 * pad) / (b.maxx - b.minx), (H - 2 * pad) / (b.maxy - b.miny));
		const ox = W / 2 - ((b.minx + b.maxx) / 2) * k;
		const oy = H / 2 + ((b.miny + b.maxy) / 2) * k;
		return (p: V2) => `${(ox + p[0] * k).toFixed(1)} ${(oy - p[1] * k).toFixed(1)}`;
	};
	function statePaths(state: number, W: number, H: number, pad: number) {
		const P = fit(W, H, pad);
		return stateCurves(sd, state).map((c) => ({ d: 'M ' + c.pts.map(P).join(' L '), c: palette[c.loop % palette.length] }));
	}
	const states = $derived(
		Array.from({ length: 1 << n }, (_, st) => {
			const a = Array.from({ length: n }, (_, c) => ((st >> c) & 1 ? 'B' : 'A'));
			const nA = a.filter((x) => x === 'A').length;
			const loops = loopsOfState(sd, st).count;
			return { st, word: a.join(''), loops, term: termTeX(nA, n - nA, loops) };
		})
	);
	const br = $derived(bracket(sd.diagram));
	const w = $derived(sd.diagram.writhe);
	const f = $derived(L.mul(L.mono(-3 * w, w % 2 === 0 ? 1 : -1), br));
	const V = $derived(jones(sd.diagram));
	const mainPaths = $derived(picked === null ? null : statePaths(picked, 520, 300, 30));
	const cardW = 150;
	const cardH = 100;
</script>

<div class="bs">
	<div class="main">
		<svg viewBox="0 0 520 300" role="img" aria-label={t(`The diagram of ${names[which]}${picked === null ? ', with its crossings numbered' : `, smoothed as in state ${states[picked].word}`}.`, `نمودار ${names[which]}، ${picked === null ? 'با تقاطع‌های شماره‌دار' : `هموارشده به حالت ${states[picked].word}`}.`)}>
			{#if mainPaths}
				{#each mainPaths as p, i (i)}
					<path d={p.d} class="halo" />
					<path d={p.d} class="ln" style="stroke:{p.c}" />
				{/each}
			{:else}
				{@const P = fit(520, 300, 30)}
				{#each [...sd.edges] as [e, pts] (e)}
					<path d={'M ' + pts.map(P).join(' L ')} class="halo" />
					<path d={'M ' + pts.map(P).join(' L ')} class="ln" />
				{/each}
				{#each sd.diagram.pd as x, c (c)}
					{@const sgn = sd.diagram.signs[c]}
					{@const [i, j, k, l] = x}
					{@const pin = (lab: number, incoming: boolean) => sd.ports[c].get(incoming ? -lab : lab)}
					{@const oIn = pin(sgn > 0 ? l : j, true)}
					{@const oOut = pin(sgn > 0 ? j : l, false)}
					{@const uIn = pin(i, true)}
					{@const uOut = pin(k, false)}
					{@const at = sd.diagram.at[c]}
					{#if oIn && oOut && uIn && uOut}
						<!-- the crossing: the strand on top runs straight through, the one beneath stops short -->
						<path d="M {P(oIn)} L {P(oOut)}" class="halo" />
						<path d="M {P(oIn)} L {P(oOut)}" class="ln" />
						<path d="M {P(uIn)} L {P([uIn[0] + (at[0] - uIn[0]) * 0.4, uIn[1] + (at[1] - uIn[1]) * 0.4])}" class="ln" />
						<path d="M {P(uOut)} L {P([uOut[0] + (at[0] - uOut[0]) * 0.4, uOut[1] + (at[1] - uOut[1]) * 0.4])}" class="ln" />
					{/if}
					{@const [cx, cy] = P(at).split(' ').map(Number)}
					<circle {cx} cy={cy - 24} r="10" class="tag" />
					<text x={cx} y={cy - 20} class="tagn">{c + 1}</text>
				{/each}
			{/if}
		</svg>
		<div class="sum ui" aria-live="polite">
			<!-- the two smoothings: turning the top strand counterclockwise sweeps the shaded corners, and A joins those -->
			<div class="key">
				<svg viewBox="-12 -12 24 24" aria-hidden="true">
					<path d="M 0 0 L 8.5 -8.5 A 12 12 0 0 0 -8.5 -8.5 Z M 0 0 L 8.5 8.5 A 12 12 0 0 1 -8.5 8.5 Z" class="swept" />
					<path d="M -8.5 -8.5 L -2.8 -2.8 M 2.8 2.8 L 8.5 8.5 M -8.5 8.5 L 8.5 -8.5" class="k" />
				</svg>
				<span class="to">→</span>
				<span class="opt">
					<svg viewBox="-12 -12 24 24" role="img" aria-label={t('A-smoothing', 'هموارسازی A')}><path d="M -8.5 -8.5 Q 1 0 -8.5 8.5 M 8.5 -8.5 Q -1 0 8.5 8.5" class="k" /></svg>
					<TeX tex={'A:\\ {\\times A}'} />
				</span>
				<span class="opt">
					<svg viewBox="-12 -12 24 24" role="img" aria-label={t('B-smoothing', 'هموارسازی B')}><path d="M -8.5 -8.5 Q 0 1 8.5 -8.5 M -8.5 8.5 Q 0 -1 8.5 8.5" class="k" /></svg>
					<TeX tex={'B:\\ {\\times A^{-1}}'} />
				</span>
			</div>
			<p class="dim">{t('each loop after the first:', 'هر حلقه، به‌جز اولی:')} <TeX tex={'{\\times d},\\ \\ d = -A^2 - A^{-2}'} /></p>
			{#if picked !== null}
				<p>
					{#if isFa()}
						حالت <strong>{states[picked].word}</strong>: {num(states[picked].loops)} حلقه، با سهمِ <TeX tex={states[picked].term} />. برای دیدنِ گره، دوباره رویش بزنید.
					{:else}
						State <strong>{states[picked].word}</strong>: {states[picked].loops} loop{states[picked].loops === 1 ? '' : 's'}, contributing
						<TeX tex={states[picked].term} />. Tap it again to see the knot.
					{/if}
				</p>
			{/if}
			<p><TeX tex={`\\langle D\\rangle = ${L.tex(br, 'A')}`} /></p>
			<p class="dim">
				<TeX tex={`w = ${w},\\quad (-A^3)^{-w}\\langle D\\rangle = ${L.tex(f, 'A')}`} />
			</p>
			<p class="v"><TeX tex={`V(t) = ${L.tex(V, 't')}`} /></p>
		</div>
	</div>

	<div class="grid" class:wide={n >= 4}>
		{#each states as s (s.st)}
			<button class="card" class:on={picked === s.st} onclick={() => (picked = picked === s.st ? null : s.st)} aria-label={t(`State ${s.word}: ${s.loops} loops`, `حالت ${s.word}: ${num(s.loops)} حلقه`)}>
				<svg viewBox="0 0 {cardW} {cardH}" aria-hidden="true">
					{#each statePaths(s.st, cardW, cardH, 10) as p, i (i)}
						<path d={p.d} class="ln thin" style="stroke:{p.c}" />
					{/each}
				</svg>
				<span class="word ui">{s.word}</span>
				<span class="term"><TeX tex={s.term} /></span>
			</button>
		{/each}
	</div>

	<div class="ctl ui">
		<Segmented
			bind:value={which}
			label={t('Which diagram', 'کدام نمودار')}
			options={[
				{ value: 'kink', label: t('Twisted unknot', 'بدیهیِ پیچ‌خورده') },
				{ value: 'hopf', label: t('Hopf link', 'پیوند هوپف') },
				{ value: 'trefoil', label: t('Trefoil', 'سه‌پَر') },
				{ value: 'eight', label: t('Figure-eight', 'هشت') }
			]}
		/>
		<Toggle bind:checked={mirrored} label={t('Mirror image', 'تصویر آینه‌ای')} />
	</div>
</div>

<style>
	.bs {
		display: grid;
		gap: 0.4rem;
	}
	.main {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		align-items: center;
		gap: 0.5rem;
		padding: 0.3rem 0.9rem 0;
	}
	@media (max-width: 640px) {
		.main {
			grid-template-columns: 1fr;
		}
	}
	svg {
		width: 100%;
		display: block;
	}
	.halo {
		fill: none;
		stroke: #070b15;
		stroke-width: 11;
		stroke-linecap: round;
	}
	.ln {
		fill: none;
		stroke: #e9dfc6;
		stroke-width: 5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ln.thin {
		stroke-width: 3;
	}
	.card svg {
		max-width: 9rem;
	}
	.tag {
		fill: rgba(12, 17, 32, 0.92);
		stroke: rgba(244, 215, 156, 0.4);
	}
	.tagn {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 700;
		fill: var(--gold-bright);
	}
	.sum {
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	.sum p {
		margin: 0.3rem 0;
		overflow-x: auto;
	}
	.sum .dim {
		color: var(--ink-faint);
		font-size: 0.8rem;
	}
	.sum .v {
		color: var(--gold-pale);
		font-size: 0.95rem;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem 0.8rem;
		direction: ltr;
		width: fit-content;
		color: var(--ink);
	}
	.key svg {
		width: 2.3rem;
		height: 2.3rem;
		flex: none;
	}
	.key .k {
		fill: none;
		stroke: #e9dfc6;
		stroke-width: 1.7;
		stroke-linecap: round;
	}
	.key .swept {
		fill: rgba(216, 178, 110, 0.2);
	}
	.key .to {
		color: var(--ink-faint);
	}
	.opt {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.4rem;
		padding: 0 0.9rem;
	}
	.grid.wide {
		grid-template-columns: repeat(8, minmax(0, 1fr));
	}
	@media (max-width: 640px) {
		.grid.wide {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.card {
		display: grid;
		justify-items: center;
		gap: 0.1rem;
		padding: 0.35rem 0.3rem 0.4rem;
		border-radius: 10px;
		border: 1px solid var(--line-faint);
		background: rgba(255, 255, 255, 0.02);
		color: var(--ink-dim);
		cursor: pointer;
		font: inherit;
	}
	.card:hover,
	.card:focus-visible {
		border-color: var(--line);
	}
	.card.on {
		border-color: var(--line-strong);
		background: rgba(216, 178, 110, 0.1);
	}
	.word {
		font-size: 0.7rem;
		letter-spacing: 0.12em;
		color: var(--ink-faint);
	}
	.term {
		font-size: 0.8rem;
		color: var(--ink);
	}
	.ctl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1rem;
		justify-content: center;
		align-items: center;
		padding: 0.3rem 0.8rem 0.9rem;
	}
</style>
