<script lang="ts">
	// The sum under the two curvature figures, set out as the first film sets it out: the positive part in gold, the negative
	// part in teal, a line, and the total. Below it the same sum as lengths: the positive part is laid off from 0, the negative
	// part back from its end, so its end stands at the total.
	import type { Snippet } from 'svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { dec } from './say';

	let {
		formula,
		parts,
		words,
		ticks,
		from = 0,
		children
	}: {
		/** what is added up */
		formula: string;
		/** its positive and its negative part, or nothing while there is no answer */
		parts: { pos: number; neg: number } | null;
		/** where each of the two parts comes from */
		words: [string, string];
		ticks: { at: number; label: string; goal?: boolean }[];
		/** the line of the lengths begins here */
		from?: number;
		/** what the total is equal to */
		children?: Snippet;
	} = $props();

	const total = $derived(parts ? parts.pos + parts.neg : 0);
	// a scale that changes only when it must
	const top = $derived([1.5, 2, 4, 6, 9, 14, 22, 40].find((m) => (parts?.pos ?? 0) < 0.97 * m && ticks.every((q) => q.at < m)) ?? 80);
	const at = $derived((v: number) => 4 + (94 * (v - from)) / (top - from));
</script>

<div class="readout ui">
	<div class="what"><TeX tex={`\\displaystyle ${formula}`} /></div>
	<div class="sum">
		<span class="v warm" dir="ltr">{parts ? `+ ${dec(parts.pos, 3)}` : '—'}</span>
		<span>{words[0]}</span>
		<span class="v cool" dir="ltr">{parts ? `− ${dec(-parts.neg, 3)}` : '—'}</span>
		<span>{words[1]}</span>
		<span class="v all" dir="ltr" aria-live="polite">{parts ? dec(total, 3) : '—'}</span>
		<span class="note">{@render children?.()}</span>
	</div>
	<!-- on this line numbers grow to the right in both editions -->
	<div class="lengths" dir="ltr" aria-hidden="true">
		<span class="fill warm" class:off={!parts} style="left:{at(0)}%; width:{at(parts?.pos ?? 0) - at(0)}%"></span>
		<span class="fill cool" class:off={!parts} style="left:{at(total)}%; width:{at(parts?.pos ?? 0) - at(total)}%"></span>
		{#each ticks as q (q.label)}
			<i class="tick" class:goal={q.goal} style="left:{at(q.at)}%"></i>
			<b class:goal={q.goal} style="left:{at(q.at)}%"><TeX tex={q.label} /></b>
		{/each}
	</div>
</div>

<style>
	.readout {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 0.6rem 1.6rem;
		padding: 0.5rem 1.3rem 0.7rem;
		font-size: 0.84rem;
	}
	.what {
		color: var(--ink-bright);
		font-size: 1.02rem;
	}
	.sum {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: baseline;
		gap: 0.12rem 0.7rem;
		color: var(--ink-dim);
	}
	.v {
		min-width: 3.8em;
		font-size: 1.12rem;
		font-variant-numeric: tabular-nums;
		text-align: right;
		white-space: nowrap;
	}
	.sum .warm {
		color: var(--gold-bright);
	}
	.sum .cool {
		color: var(--teal);
	}
	.v.all {
		margin-top: 0.15rem;
		padding-top: 0.1rem;
		border-top: 1px solid var(--ink-faint);
		color: var(--ink-bright);
		font-weight: 650;
	}
	.lengths {
		grid-column: 1 / -1;
		position: relative;
		height: 3rem;
	}
	.fill,
	.tick,
	b {
		position: absolute;
	}
	.fill {
		height: 0.62rem;
		border-radius: 3px;
		transition: opacity 0.3s;
	}
	.fill.off {
		opacity: 0;
	}
	.fill.warm {
		top: 0.2rem;
		background: linear-gradient(90deg, #b98a45, #f4d08a);
	}
	.fill.cool {
		top: 1.02rem;
		background: linear-gradient(90deg, #6fe3da, #2f8f96);
	}
	.tick {
		top: 0;
		height: 1.85rem;
		border-left: 1px solid rgba(235, 229, 213, 0.45);
	}
	.tick.goal {
		top: -0.1rem;
		height: 2.05rem;
		width: 2px;
		margin-left: -1px;
		border: 0;
		background: #fff6dc;
		box-shadow: 0 0 8px rgba(255, 240, 200, 0.8);
	}
	b {
		top: 1.95rem;
		transform: translateX(-50%);
		font-size: 0.72rem;
		font-weight: 400;
		color: var(--ink-dim);
		line-height: 1.4;
	}
	b.goal {
		color: #fff6dc;
		font-size: 0.86rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			grid-template-columns: 1fr;
			padding-inline: 1rem;
		}
		.note {
			grid-column: 1 / -1;
			/* (its place is kept while there is nothing to say) */
			min-height: 1.7em;
		}
	}
</style>
