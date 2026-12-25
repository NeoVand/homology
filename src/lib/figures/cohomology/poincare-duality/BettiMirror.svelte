<script lang="ts">
	// Betti numbers of closed manifolds read the same backwards. Pick a space,
	// reflect its bar chart in the mirror, and compare. Under the axis every
	// degree k is tied to its partner n − k.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { isFa, isolateMath, t } from '$lib/i18n';
	import { bettiCatalogue, euler, isPalindrome, type BettiEntry } from './duality';

	let id = $state('t2');
	let coeff = $state<'Q' | 'Z2'>('Q');
	let flipped = $state(false);
	const E = $derived(bettiCatalogue.find((e) => e.id === id)!);
	const b = $derived(coeff === 'Z2' && E.b2 ? E.b2 : E.b);
	const pal = $derived(isPalindrome(b));
	const n = $derived(E.n);

	function pick(e: BettiEntry) {
		id = e.id;
		flipped = false;
		if (!e.b2) coeff = 'Q';
	}
	const manifolds = bettiCatalogue.filter((e) => e.closed);
	const others = bettiCatalogue.filter((e) => !e.closed);

	// a narrower drawing in a narrow figure, so that labels stay legible on a phone
	let cw = $state(640);
	const W = $derived(cw < 520 ? 380 : 600);
	const H = 318;
	const base = 206;
	const unit = $derived(Math.min(46, 138 / Math.max(1, ...b)));
	const slot = $derived(Math.min(96, (W - 60) / (n + 1)));
	const x0 = $derived(W / 2 - (slot * (n + 1)) / 2);
	const cx = (k: number) => x0 + slot * (k + 0.5);
	const mirrorX = $derived(W / 2);

	// the ties between partners: nested brackets, the outermost pair lowest
	const tieTop = base + 38;
	const ties = $derived(
		Array.from({ length: Math.floor((n + 1) / 2) }, (_, k) => {
			const y = tieTop + (n % 2 ? 14 : 32) + 26 * (Math.floor((n - 1) / 2) - k);
			const [a, z] = [cx(k), cx(n - k)];
			return { k, y, d: `M${a} ${tieTop} V${y - 9} Q${a} ${y} ${a + 9} ${y} H${z - 9} Q${z} ${y} ${z} ${y - 9} V${tieTop}`, ok: b[k] === b[n - k] };
		})
	);
	const chiTeX = $derived(
		`\\chi = ${b.map((x, k) => (k === 0 ? `${x}` : `${k % 2 ? '-' : '+'} ${x}`)).join(' ')} = ${euler(b)}`
	);
	const seqTeX = $derived(`(${b.map((x, k) => `b_${k}`).join(',\\,')}) = (${b.join(',\\,')})`);
</script>

{#snippet chip(e: BettiEntry)}
	<button class="chip" class:on={e.id === id} class:off={!e.closed} role="radio" aria-checked={e.id === id} aria-label={e.name()} title={e.name()} onclick={() => pick(e)}>
		<TeX tex={e.tex} />
	</button>
{/snippet}

<div class="bm" bind:clientWidth={cw}>
	<div class="chips ui" role="radiogroup" aria-label={t('Choose a space', 'یک فضا انتخاب کنید')}>
		{#each manifolds as e (e.id)}{@render chip(e)}{/each}
		<span class="others">
			<span class="cap">{t('not closed manifolds:', 'خمینهٔ بسته نیستند:')}</span>
			{#each others as e (e.id)}{@render chip(e)}{/each}
		</span>
	</div>
	<Svg
		viewBox="0 0 {W} {H}"
		maxHeight={330}
		label={t(
			'A bar chart of the Betti numbers of the chosen space, with a mirror line in the middle and a bracket joining each degree to its partner. Reflecting the chart shows whether the sequence reads the same backwards.',
			'نمودارِ ستونیِ عددهای بتیِ فضایی که انتخاب کرده‌اید، با یک خطِ آینه در وسط و قلاب‌هایی که هر درجه را به جفتش وصل می‌کنند. نمودار را در آینه که برگردانید معلوم می‌شود فهرست از هر دو طرف یکی است یا نه.'
		)}
	>
		<defs>
			<linearGradient id="bm-bar" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="var(--day, #f1d48e) var(--night, #fff1d0)" />
				<stop offset="0.45" stop-color="var(--day, #d7a23c) var(--night, #f2d08f)" />
				<stop offset="1" stop-color="var(--day, #ad7415) var(--night, #a5803f)" stop-opacity="0.75" />
			</linearGradient>
			<filter id="bm-glow" filterUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
				<feGaussianBlur stdDeviation="4" result="g" />
				<feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
			</filter>
		</defs>
		<line x1="30" y1={base} x2={W - 30} y2={base} class="axis" />
		<!-- the mirror -->
		<line x1={mirrorX} y1="30" x2={mirrorX} y2={base} class="mirror" />
		<text x={mirrorX + (isFa() ? 5 : -5)} y="17" class="t-ui mlabel" class:fa={isFa()} class:small={cw < 520}>{t('mirror', 'آینه')}</text>
		<SvgTeX x={mirrorX + (isFa() ? -5 : 5)} y={13} tex={`k \\leftrightarrow ${n}-k`} size={15} w={110} h={22} color="var(--violet)" anchor={isFa() ? 'end' : 'start'} />
		<g class="bars" class:flipped style="transform-origin: {mirrorX}px 0px">
			{#each b as x, k (k)}
				<rect x={cx(k) - slot * 0.3} y={base - x * unit} width={slot * 0.6} height={Math.max(x * unit, 0.001)} rx="5" fill="url(#bm-bar)" filter="url(#bm-glow)" opacity={x ? 1 : 0} />
			{/each}
		</g>
		<!-- the reflection, as outlines -->
		{#each b as _, k (k)}
			{@const xr = b[n - k]}
			<rect
				x={cx(k) - slot * 0.36}
				y={base - xr * unit - 4}
				width={slot * 0.72}
				height={xr * unit + 4}
				rx="7"
				class="ghost"
				class:bad={xr !== b[k]}
				opacity={xr || xr !== b[k] ? 1 : 0}
			/>
		{/each}
		<!-- the values, above whatever bar now stands there -->
		{#key `${id}${coeff}${flipped}`}
			<g class="vals" class:late={flipped}>
				{#each b as _, k (k)}
					{@const v = flipped ? b[n - k] : b[k]}
					<text x={cx(k)} y={base - v * unit - 11} class="val">{v}</text>
				{/each}
			</g>
		{/key}
		{#each b as _, k (k)}
			<SvgTeX x={cx(k)} y={base + 21} tex={`b_{${k}}`} size={18} w={50} h={26} color="var(--ink-dim)" />
		{/each}
		<!-- who is matched with whom -->
		{#each ties as tie (tie.k)}
			<path d={tie.d} class="tie" class:bad={!tie.ok} />
			<circle cx={mirrorX} cy={tie.y} r="10" class="seal" class:bad={!tie.ok} />
			<path d="M{mirrorX - 5} {tie.y - 2.6} h10 M{mirrorX - 5} {tie.y + 2.6} h10{tie.ok ? '' : ` M${mirrorX - 3.5} ${tie.y + 7} L${mirrorX + 3.5} ${tie.y - 7}`}" class="eq" class:bad={!tie.ok} />
		{/each}
		{#if n % 2 === 0}
			<path d="M{mirrorX - 7} {tieTop - 4} C{mirrorX - 15} {tieTop + 15} {mirrorX + 15} {tieTop + 15} {mirrorX + 7} {tieTop - 4}" class="tie" />
		{/if}
	</Svg>
	<div class="ctl ui">
		<Button onclick={() => (flipped = !flipped)} variant="ghost">{flipped ? t('Reflect back', 'برگردان سرِ جایش') : t('Reflect in the mirror', 'در آینه برگردان')}</Button>
		{#if E.b2}
			<Segmented
				bind:value={coeff}
				label={t('Coefficients', 'ضریب‌ها')}
				options={[
					{ value: 'Q', label: t('over ℚ', isolateMath('روی ℚ')) },
					{ value: 'Z2', label: t('over ℤ/2', isolateMath('روی ℤ/2')) }
				]}
			/>
		{/if}
		<span class="verdict" class:yes={pal} class:no={!pal}>{pal ? t('reads the same backwards', 'از هر دو طرف یکی است') : t('not a palindrome', 'از دو طرف یکی نیست')}</span>
	</div>
	<div class="read ui" aria-live="polite">
		<div class="row"><span class="who"><strong>{E.name()}</strong>&ensp;<TeX tex={E.tex} /></span> <TeX tex={seqTeX} /></div>
		<div class="row"><TeX tex={chiTeX} /></div>
		<p>{@html renderMathInText(E.note())}</p>
	</div>
</div>

<style>
	.bm {
		padding: 0.7rem 1rem 0.2rem;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.35rem;
		margin-bottom: 0.5rem;
	}
	.others {
		display: inline-flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.35rem;
		margin-inline-start: 0.6rem;
	}
	.cap {
		font-size: 0.72rem;
		color: var(--ink-dim);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 2.1rem;
		/* only formulas in here: measured by their own font they sit in the middle, in both languages */
		font-family: KaTeX_Main;
		line-height: 1;
		padding: 0.34rem 0.65rem 0.16rem;
		border-radius: 999px;
		border: 1px solid var(--line);
		background: rgba(216, 178, 110, 0.05);
		color: var(--ink);
		cursor: pointer;
		font-size: 0.86rem;
		transition: all 0.18s var(--ease);
	}
	.chip.off {
		border-style: dashed;
		color: var(--ink-dim);
	}
	.chip:hover {
		border-color: var(--gold);
	}
	.chip.on {
		background: color-mix(in srgb, var(--gold) 22%, transparent);
		color: var(--gold-pale);
		border-color: color-mix(in srgb, var(--gold) 75%, transparent);
	}
	/* the list of Betti numbers moves to its own line rather than breaking after "=" */
	.row :global(.katex) {
		white-space: nowrap;
	}
	.who {
		margin-inline-end: 0.8rem;
	}
	.axis {
		stroke: rgba(235, 229, 213, 0.35);
		stroke-width: 1.5;
	}
	.mirror {
		stroke: var(--violet);
		stroke-width: 1.5;
		stroke-dasharray: 5 5;
	}
	.bm text.mlabel {
		text-anchor: end;
		font-size: 13px;
		fill: var(--violet);
	}
	.bm text.mlabel.fa {
		text-anchor: start;
	}
	.bm text.mlabel.small {
		font-size: 15px;
	}
	.bars {
		transition: transform 0.85s var(--ease);
	}
	.bars.flipped {
		transform: scaleX(-1);
	}
	.vals {
		animation: come 0.3s both;
	}
	.vals.late {
		animation-delay: 0.6s;
	}
	@keyframes come {
		from {
			opacity: 0;
		}
	}
	.bm text.val {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-weight: 650;
		font-size: 16px;
		fill: var(--gold-bright);
		stroke: #0a0f1d;
		stroke-width: 7px;
		stroke-linejoin: round;
		paint-order: stroke;
	}
	.ghost {
		fill: none;
		stroke: var(--teal);
		stroke-width: 1.6;
		stroke-dasharray: 4 4;
	}
	.ghost.bad {
		stroke: var(--rose);
		stroke-width: 2.4;
	}
	.tie {
		fill: none;
		stroke: var(--green);
		stroke-width: 1.5;
		opacity: 0.7;
	}
	.tie.bad {
		stroke: var(--rose);
	}
	.seal {
		fill: #0a0f1d;
		stroke: var(--green);
		stroke-width: 1.4;
	}
	.seal.bad {
		stroke: var(--rose);
	}
	.eq {
		stroke: var(--green);
		stroke-width: 1.8;
		stroke-linecap: round;
	}
	.eq.bad {
		stroke: var(--rose);
	}
	.ctl {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1rem;
		padding: 0.6rem 0.2rem 0.3rem;
	}
	.verdict {
		font-size: 0.72rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	.verdict.yes {
		color: var(--green);
	}
	.verdict.no {
		color: var(--rose);
	}
	.read {
		display: grid;
		gap: 0.3rem;
		padding: 0.3rem 0.2rem 0.9rem;
		color: var(--ink-bright);
	}
	.read p {
		margin: 0.2rem 0 0;
		font-family: var(--font-body);
		color: var(--ink-dim);
		font-size: 0.92rem;
		line-height: 1.5;
	}
	.read strong {
		font-weight: 600;
		margin-inline-end: 0.6rem;
	}
	.row {
		overflow-x: auto;
	}
</style>
