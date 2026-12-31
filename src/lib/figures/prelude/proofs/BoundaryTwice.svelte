<script lang="ts">
	// One short lemma, read line by line: the page, and the pencil beside it. Take the minus away, and see at which line the proof breaks.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { EDGES, lines } from './boundary';

	let step = $state(0);
	let without = $state(false);
	const page = $derived(lines(!without));

	const P: [number, number][] = [
		[46, 226],
		[274, 226],
		[160, 34]
	];
	const M = [160, 162];
	/** an edge in the direction in which we walk it, moved a little into the triangle */
	const edges = $derived(
		EDGES.map(([a, b, s]) => {
			const back = s < 0 && !without;
			const [p, q] = back ? [P[b], P[a]] : [P[a], P[b]];
			const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
			const [u, v] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
			const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
			let [nx, ny] = [-v, u];
			if (nx * (M[0] - mid[0]) + ny * (M[1] - mid[1]) < 0) [nx, ny] = [-nx, -ny];
			const at = (d: number, k: number): [number, number] => [p[0] + u * d + nx * k, p[1] + v * d + ny * k];
			// the two signs of its ends: minus where the step begins, plus where it ends
			return { a: P[a], b: P[b], from: at(34, 15), to: at(l - 34, 15), minus: at(34, -15), plus: at(l - 34, -15), out: [mid[0] - nx * 24, mid[1] - ny * 24], tex: `${back ? '-' : ''}[${a},${b}]` };
		})
	);
</script>

<div class="twice">
	<div class="stage">
		<div class="pic">
			<Svg viewBox="0 0 320 262" maxHeight={290} label={t('A triangle with numbered corners and an arrow on every edge', 'مثلثی با رأس‌های شماره‌دار و پیکانی روی هر یال')}>
				<path d="M{P.map((p) => p.join(' ')).join('L')}Z" class="face" class:on={step === 0} />
				{#each edges as e (e.tex)}
					<line x1={e.a[0]} y1={e.a[1]} x2={e.b[0]} y2={e.b[1]} class="edge" />
					{#if step >= 1}
						<line x1={e.from[0]} y1={e.from[1]} x2={e.to[0]} y2={e.to[1]} class="walk" class:quiet={step > 1} marker-end="url(#arrow-gold)" />
						{#if step === 1}<SvgTeX x={e.out[0]} y={e.out[1]} tex={e.tex} size={14} w={66} h={26} color="var(--gold-bright)" />{/if}
					{/if}
					{#if step >= 3}
						<text x={e.minus[0]} y={e.minus[1]} dy="0.35em" class="sign minus">−</text>
						<text x={e.plus[0]} y={e.plus[1]} dy="0.35em" class="sign plus">+</text>
					{/if}
				{/each}
				{#if step === 2}
					<text x={edges[0].minus[0]} y={edges[0].minus[1]} dy="0.35em" class="sign minus">−</text>
					<text x={edges[0].plus[0]} y={edges[0].plus[1]} dy="0.35em" class="sign plus">+</text>
				{/if}
				{#each P as p, i (i)}
					<circle cx={p[0]} cy={p[1]} r="14" class="corner" class:left={step === 4 && without && i !== 1} />
					<text x={p[0]} y={p[1]} dy="0.35em" class="name">{i}</text>
				{/each}
			</Svg>
		</div>
		<ol class="page">
			{#each page as l, i (i)}
				<li class:on={i === step} class:broken={without && i === 4}>
					<button type="button" onclick={() => (step = i)} aria-pressed={i === step}><span class="no ui">{num(i + 1)}</span><span>{@html renderMathInText(l.page)}</span></button>
				</li>
			{/each}
		</ol>
	</div>
	<p class="pencil" aria-live="polite">{@html renderMathInText(page[step].pencil)}</p>
	<Controls>
		<StepControls bind:step count={5} interval={6500} />
		<Toggle bind:checked={without} label={t('Leave out the minus', 'بدونِ منفی')} />
	</Controls>
</div>

<style>
	.stage {
		display: grid;
		grid-template-columns: minmax(0, 19rem) minmax(0, 26rem);
		justify-content: center;
		align-items: center;
		gap: 1.6rem;
		padding: 0.8rem 1.2rem 0.2rem;
	}
	.pic {
		direction: ltr;
	}
	.face {
		fill: color-mix(in srgb, var(--violet) 14%, transparent);
	}
	.face.on {
		fill: color-mix(in srgb, var(--violet) 34%, transparent);
	}
	.edge {
		stroke: var(--violet);
		stroke-width: 2;
		opacity: 0.7;
	}
	.walk {
		stroke: var(--gold-bright);
		stroke-width: 2.6;
	}
	.walk.quiet {
		opacity: 0.45;
	}
	.sign {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 21px;
		font-weight: 700;
	}
	.plus {
		fill: var(--teal);
	}
	.minus {
		fill: var(--rose);
	}
	.corner {
		fill: var(--panel-solid);
		stroke: var(--violet);
		stroke-width: 2;
	}
	.corner.left {
		stroke: var(--rose);
		stroke-width: 4;
	}
	.name {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 600;
		fill: var(--ink-bright);
	}
	.page {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.page li {
		margin: 0;
		list-style: none;
	}
	.page li::marker {
		content: '';
	}
	.page button {
		display: flex;
		gap: 0.7rem;
		width: 100%;
		padding: 0.42rem 0.6rem;
		border: 0;
		border-radius: 8px;
		background: none;
		font: inherit;
		font-size: 0.97rem;
		line-height: 1.5;
		text-align: start;
		color: var(--ink-dim);
		cursor: pointer;
	}
	.page .on button {
		background: color-mix(in srgb, var(--gold) 13%, transparent);
		color: var(--ink-bright);
	}
	.page .broken button {
		color: var(--rose);
	}
	.no {
		flex: none;
		font-size: 0.74rem;
		line-height: 1.9;
		color: var(--gold);
	}
	.pencil {
		max-width: 38rem;
		min-height: 4.8em;
		margin: 0.7rem auto 0.4rem !important;
		padding: 0 1.2rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		line-height: 1.6;
		color: var(--ink);
	}
	@container figure (max-width: 38rem) {
		.stage {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.4rem;
			padding: 0.6rem 0.6rem 0;
		}
		.pic {
			width: min(100%, 17rem);
			margin-inline: auto;
		}
		.pencil {
			min-height: 9em;
			padding: 0 1rem;
		}
	}
</style>
