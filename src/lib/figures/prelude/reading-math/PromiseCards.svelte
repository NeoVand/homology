<script lang="ts">
	// “If it rains, I bring an umbrella.” Judge the promise in four situations;
	// the four verdicts are the truth table of P ⇒ Q.
	import Controls from '$lib/components/ui/Controls.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { num, t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import Mark from '$lib/components/ui/Mark.svelte';

	type Verdict = 'kept' | 'broken';
	const cases = [
		{ P: true, Q: true, answer: 'kept' as Verdict },
		{ P: true, Q: false, answer: 'broken' as Verdict },
		{ P: false, Q: true, answer: 'kept' as Verdict },
		{ P: false, Q: false, answer: 'kept' as Verdict }
	];
	const why = $derived([
		t('It rained and I had my umbrella. Promise kept.', 'باران بارید و چتر داشتم. به قولم وفا کردم.'),
		t(
			'It rained and I had no umbrella. Promise broken — the only way to break it.',
			'باران بارید و چتر نداشتم. قولم را شکستم؛ و تنها راهِ شکستنش همین است.'
		),
		t(
			'No rain, umbrella anyway. I promised nothing about dry days, so nothing was broken.',
			'باران نبارید، ولی باز هم چتر داشتم. دربارهٔ روزهای بی‌باران قولی نداده بودم، پس قولی هم نشکسته است.'
		),
		t(
			'No rain, no umbrella. The promise was never put to the test, so it was not broken: it counts as kept (“vacuously true”).',
			'نه باران بارید و نه چتر داشتم. نوبتِ آزمودنِ قول نرسید، پس شکسته هم نشد: وفاشده به شمار می‌آید («درست به انتفای مقدم»).'
		)
	]);
	const verdictWord = (v: Verdict) => (v === 'kept' ? t('kept', 'وفا شد') : t('broken', 'شکسته شد'));
	let picks = $state<(Verdict | null)[]>([null, null, null, null]);
	let showTable = $state(false);
	let conv = $state(false);
	let contra = $state(false);
	const done = $derived(picks.every((p) => p !== null));
	const score = $derived(picks.filter((p, i) => p === cases[i].answer).length);

	// Persian truth tables write د for درست (true) and ن for نادرست (false)
	const T = (b: boolean) => (b ? t('T', 'د') : t('F', 'ن'));
	const implies = (a: boolean, b: boolean) => !a || b;
</script>

<div class="pc">
	<p class="promise">
		<span class="k ui">{t('The promise', 'قول')}</span>
		<span class="ptxt"
			>{t('“If ', '«اگر ')}<span class="p">{t('it rains', 'باران ببارد')}</span>{t(', then ', '، آنگاه ')}<span class="q">{t('I bring an umbrella', 'چتر می‌آورم')}</span>{t('.”', '.»')}</span
		>
		<span class="sym">{@html tex(String.raw`\textcolor{#74a9ff}{P}\Rightarrow \textcolor{#a493ff}{Q}`)}</span>
	</p>

	<div class="cards">
		{#each cases as c, i (i)}
			{@const pick = picks[i]}
			<div class="card" class:right={pick !== null && pick === c.answer} class:wrong={pick !== null && pick !== c.answer}>
				<svg viewBox="0 0 160 84" class="scene" role="img" aria-label={(c.P ? t('rain', 'باران') : t('sunshine', 'آفتاب')) + t(', ', '، ') + (c.Q ? t('with an umbrella', 'با چتر') : t('without an umbrella', 'بی چتر'))}>
					{#if c.P}
						<g transform="translate(40 34)">
							<path d="M -24 8 a 12 12 0 0 1 2 -20 a 15 15 0 0 1 27 -6 a 11 11 0 0 1 19 10 a 9 9 0 0 1 -2 16 z" class="cloud" />
							{#each [-14, -2, 10] as dx (dx)}
								<line x1={dx} y1="14" x2={dx - 5} y2="28" class="rain" />
							{/each}
						</g>
					{:else}
						<g transform="translate(40 38)">
							<circle r="11" class="sun" />
							{#each Array(8) as _, k (k)}
								<line x1={Math.cos((k * Math.PI) / 4) * 16} y1={Math.sin((k * Math.PI) / 4) * 16} x2={Math.cos((k * Math.PI) / 4) * 22} y2={Math.sin((k * Math.PI) / 4) * 22} class="ray" />
							{/each}
						</g>
					{/if}
					<g transform="translate(116 38)" class:none={!c.Q}>
						<path d="M -24 0 Q -24 -24 0 -24 Q 24 -24 24 0 Q 18 -5 12 0 Q 6 -5 0 0 Q -6 -5 -12 0 Q -18 -5 -24 0 Z" class="canopy" />
						<path d="M 0 0 V 18 a 5 5 0 0 1 -10 0" class="handle" />
						{#if !c.Q}
							<line x1="-26" y1="22" x2="26" y2="-28" class="slash" />
						{/if}
					</g>
				</svg>
				<div class="facts ui">
					<span class:t={c.P} class:f={!c.P}>P: {c.P ? t('rains', 'باران') : t('dry', 'بی‌باران')}</span>
					<span class:t={c.Q} class:f={!c.Q}>Q: {c.Q ? t('umbrella', 'چتر') : t('no umbrella', 'بی‌چتر')}</span>
				</div>
				{#if pick === null}
					<div class="ask">
						<button class="v kept" onclick={() => (picks[i] = 'kept')}>{t('Kept', 'وفا شد')}</button>
						<button class="v broken" onclick={() => (picks[i] = 'broken')}>{t('Broken', 'شکسته شد')}</button>
					</div>
				{:else}
					<div class="res" aria-live="polite">
						<span class="mark"><Mark ok={pick === c.answer} size={13} label={pick === c.answer ? t('right', 'درست') : t('wrong', 'نادرست')} /></span>
						<span class="verdict">{pick === c.answer ? '' : t('No: ', 'نه: ')}{verdictWord(c.answer)}</span>
						<p class="why">{why[i]}</p>
					</div>
				{/if}
			</div>
		{/each}
	</div>

	{#if done || showTable}
		<div class="tablewrap">
			{#if done}<p class="score ui">{t(`You judged ${score} of 4 correctly.`, `داوری‌های درستِ شما: ${num(score)} از ۴.`)}</p>{/if}
			<table class="tt">
				<thead>
					<tr>
						<th>{@html tex('P')}</th>
						<th>{@html tex('Q')}</th>
						<th class="main">{@html tex(String.raw`P\Rightarrow Q`)}</th>
						{#if conv}<th class="cv">{@html tex(String.raw`Q\Rightarrow P`)}<span class="cap">{t('converse', 'عکس')}</span></th>{/if}
						{#if contra}<th class="ct">{@html tex(String.raw`\neg Q\Rightarrow\neg P`)}<span class="cap">{t('contrapositive', 'عکس نقیض')}</span></th>{/if}
					</tr>
				</thead>
				<tbody>
					{#each cases as c, i (i)}
						<tr>
							<td>{T(c.P)}</td>
							<td>{T(c.Q)}</td>
							<td class="main" class:f={!implies(c.P, c.Q)}>{T(implies(c.P, c.Q))}</td>
							{#if conv}<td class="cv" class:f={!implies(c.Q, c.P)} class:diff={implies(c.Q, c.P) !== implies(c.P, c.Q)}>{T(implies(c.Q, c.P))}</td>{/if}
							{#if contra}<td class="ct" class:f={!implies(!c.Q, !c.P)}>{T(implies(!c.Q, !c.P))}</td>{/if}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}

	<Controls>
		<Toggle bind:checked={conv} label={t('add the converse', 'عکس را هم بیاور')} />
		<Toggle bind:checked={contra} label={t('add the contrapositive', 'عکس نقیض را هم بیاور')} />
		{#if !done}<Button variant="subtle" onclick={() => (showTable = !showTable)}>{showTable ? t('Hide the table', 'پنهان کردن جدول') : t('Show the truth table', 'نمایش جدول ارزش')}</Button>{/if}
		<Button variant="subtle" onclick={() => ((picks = [null, null, null, null]), (showTable = false))}>{t('Start again', 'از نو')}</Button>
	</Controls>
</div>

<style>
	.promise {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		gap: 0.3rem 0.8rem;
		margin: 1.2rem 1rem 0.6rem !important;
		text-align: center;
	}
	.k {
		font-size: 0.68rem;
		font-weight: 650;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.ptxt {
		font-family: var(--font-elegant);
		font-size: 1.35rem;
		color: var(--ink-bright);
	}
	.p {
		color: var(--blue);
	}
	.q {
		color: var(--violet);
	}
	.sym {
		font-size: 1.1rem;
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.6rem;
		padding: 0.4rem 1rem 0.8rem;
	}
	@media (max-width: 760px) {
		.cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.35rem;
		padding: 0.6rem 0.6rem 0.7rem;
		border-radius: 12px;
		border: 1px solid var(--line-faint);
		background: rgba(255, 255, 255, 0.025);
		transition: all 0.3s var(--ease);
	}
	.card.right {
		border-color: rgba(132, 217, 162, 0.55);
		background: rgba(132, 217, 162, 0.06);
	}
	.card.wrong {
		border-color: rgba(242, 141, 182, 0.55);
		background: rgba(242, 141, 182, 0.06);
	}
	.scene {
		width: 100%;
		height: auto;
		max-height: 92px;
	}
	.cloud {
		fill: #3a4a6e;
		stroke: #9fb6e6;
		stroke-width: 1.4;
	}
	.rain {
		stroke: var(--blue);
		stroke-width: 2.2;
		stroke-linecap: round;
	}
	.sun {
		fill: #f2d08f;
		filter: drop-shadow(0 0 8px rgba(242, 208, 143, 0.8));
	}
	.ray {
		stroke: #f2d08f;
		stroke-width: 2;
		stroke-linecap: round;
	}
	.canopy {
		fill: rgba(164, 147, 255, 0.85);
		stroke: #e4dfff;
		stroke-width: 1.2;
	}
	.handle {
		fill: none;
		stroke: #d9d3ff;
		stroke-width: 2.2;
		stroke-linecap: round;
	}
	.none .canopy {
		fill: rgba(164, 147, 255, 0.15);
		stroke: rgba(228, 223, 255, 0.35);
	}
	.none .handle {
		stroke: rgba(217, 211, 255, 0.3);
	}
	.slash {
		stroke: var(--rose);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.facts {
		display: flex;
		justify-content: space-between;
		gap: 0.3rem;
		font-size: 0.68rem;
		letter-spacing: 0.02em;
	}
	.facts .t {
		color: var(--ink-bright);
	}
	.facts .f {
		color: var(--ink-faint);
	}
	.ask {
		display: flex;
		gap: 0.35rem;
	}
	.v {
		flex: 1;
		padding-inline: 0.2rem;
		white-space: nowrap;
		min-height: 2.2rem;
		border-radius: 9px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.03);
		color: var(--ink);
		font-family: var(--font-ui);
		font-size: 0.78rem;
		cursor: pointer;
		transition: all 0.18s var(--ease);
	}
	.v.kept:hover {
		border-color: var(--green);
		color: var(--green);
	}
	.v.broken:hover {
		border-color: var(--rose);
		color: var(--rose);
	}
	.res {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.1rem 0.45rem;
		align-items: center;
	}
	.mark {
		display: grid;
		place-items: center;
		width: 1.4rem;
		height: 1.4rem;
		border-radius: 50%;
		font-family: var(--font-ui);
		font-weight: 700;
		font-size: 0.75rem;
		background: color-mix(in srgb, var(--green) 15%, transparent);
		color: var(--green);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--green) 50%, transparent);
	}
	.card.wrong .mark {
		background: color-mix(in srgb, var(--rose) 15%, transparent);
		color: var(--rose);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rose) 50%, transparent);
	}
	.verdict {
		font-family: var(--font-ui);
		font-size: 0.74rem;
		font-weight: 650;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-bright);
	}
	.why {
		grid-column: 1 / -1;
		margin: 0.2rem 0 0 !important;
		font-size: 0.84rem;
		line-height: 1.45;
		color: var(--ink-dim);
	}
	.tablewrap {
		padding: 0 1rem 0.9rem;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.score {
		margin: 0 0 0.4rem !important;
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.tt {
		width: auto !important;
		margin: 0 !important;
		border-collapse: collapse;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.tt th,
	.tt td {
		padding: 0.35rem 0.9rem !important;
		text-align: center !important;
		border-bottom: 1px solid var(--line-faint);
	}
	@container figure (max-width: 34rem) {
		.tablewrap {
			padding-inline: 0.5rem;
		}
		.tt th,
		.tt td {
			padding-inline: 0.42rem !important;
			white-space: nowrap;
		}
		.tt th {
			font-size: 0.86rem !important;
		}
		.cap {
			font-size: 0.6rem !important;
			letter-spacing: 0.02em !important;
			text-transform: none !important;
		}
	}
	.tt th {
		text-transform: none !important;
		letter-spacing: 0 !important;
		font-size: 0.95rem !important;
		color: var(--ink-bright) !important;
		vertical-align: bottom;
	}
	.cap {
		display: block;
		font-size: 0.62rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.tt td {
		color: var(--green);
		font-weight: 650;
	}
	.tt td:nth-child(1),
	.tt td:nth-child(2) {
		color: var(--ink-dim);
		font-weight: 400;
	}
	.tt td.f {
		color: var(--rose);
	}
	.tt .main {
		background: rgba(216, 178, 110, 0.08);
	}
	.tt td.diff {
		box-shadow: inset 0 0 0 1.5px var(--amber);
		border-radius: 6px;
	}
</style>
