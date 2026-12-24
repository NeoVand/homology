<script lang="ts">
	// A matrix that can answer: point at a cell, tap it, or walk to it with Tab and the arrow keys;
	// rows and columns light up. Optional TeX headers for rows (e.g. edges) and columns (e.g. triangles).
	import { tex as renderTeX } from '$lib/katex/render';

	let {
		M,
		rowLabels,
		colLabels,
		highlightRows = [],
		highlightCols = [],
		cellClass,
		onhover,
		format = (v: number) => (v === 0 ? '0' : v > 0 ? String(v) : '−' + Math.abs(v)),
		dimZeros = true,
		caption
	}: {
		M: number[][];
		/** TeX labels for rows */
		rowLabels?: string[];
		/** TeX labels for columns */
		colLabels?: string[];
		highlightRows?: number[];
		highlightCols?: number[];
		/** extra class per cell, e.g. "pivot", "gold", "teal" */
		cellClass?: (i: number, j: number) => string | undefined;
		/** the cell pointed at (null when none); giving it also makes the cells reachable from the keyboard */
		onhover?: (i: number | null, j: number | null) => void;
		format?: (v: number) => string;
		dimZeros?: boolean;
		/** TeX shown to the left of the matrix, e.g. "\\partial_2 =" */
		caption?: string;
	} = $props();

	let hi = $state<number | null>(null);
	let hj = $state<number | null>(null);
	const hr = $derived(new Set(highlightRows));
	const hc = $derived(new Set(highlightCols));

	// the one cell that Tab reaches; the arrows move on from there
	let ti = $state(0);
	let tj = $state(0);
	const stop = $derived([Math.min(ti, M.length - 1), Math.min(tj, (M[0]?.length ?? 1) - 1)]);
	let table = $state<HTMLTableElement>();

	function point(i: number | null, j: number | null) {
		hi = i;
		hj = j;
		onhover?.(i, j);
	}
	function walk(e: KeyboardEvent, i: number, j: number) {
		const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
		if (!step) return;
		e.preventDefault();
		table?.tBodies[0].rows[i + step[0]]?.querySelectorAll('td')[j + step[1]]?.focus();
	}
</script>

<div class="mv ui" style="--rows:{M.length}">
	{#if caption}
		<div class="cap">{@html renderTeX(caption)}</div>
	{/if}
	<div class="scroll">
		<table
			bind:this={table}
			role={onhover ? 'grid' : undefined}
			onpointerleave={() => point(null, null)}
			onfocusout={(e) => !table?.contains(e.relatedTarget as Node | null) && point(null, null)}
		>
			{#if colLabels}
				<thead>
					<tr>
						{#if rowLabels}<th></th>{/if}
						{#each colLabels as c, j (j)}
							<th class="ch" class:hl={hc.has(j) || hj === j}>{@html renderTeX(c)}</th>
						{/each}
					</tr>
				</thead>
			{/if}
			<tbody>
				{#each M as row, i (i)}
					<tr>
						{#if rowLabels}
							<th class="rh" class:hl={hr.has(i) || hi === i}>{@html renderTeX(rowLabels[i] ?? '')}</th>
						{/if}
						{#each row as v, j (j)}
							<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
							<td
								class="{cellClass?.(i, j) ?? ''}"
								class:zero={dimZeros && v === 0}
								class:rowhl={hr.has(i) || hi === i}
								class:colhl={hc.has(j) || hj === j}
								class:first={j === 0}
								class:last={j === row.length - 1}
								tabindex={onhover ? (stop[0] === i && stop[1] === j ? 0 : -1) : undefined}
								onpointerenter={() => point(i, j)}
								onfocus={() => ((ti = i), (tj = j), point(i, j))}
								onkeydown={(e) => walk(e, i, j)}>{format(v)}</td
							>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<style>
	/* a matrix is mathematics: it reads left to right in either edition */
	.mv {
		direction: ltr;
		display: flex;
		align-items: center;
		gap: 0.8rem;
		justify-content: center;
		max-width: 100%;
	}
	.cap {
		font-size: 1.1rem;
		color: var(--ink-bright);
		flex: none;
	}
	.scroll {
		overflow-x: auto;
		max-width: 100%;
		padding: 0.2rem;
	}
	table {
		border-collapse: separate;
		border-spacing: 0;
		font-variant-numeric: tabular-nums;
		font-size: 0.86rem;
		margin: 0;
		width: auto;
	}
	/* (doubled class = higher specificity than the page-wide .prose table styles) */
	.mv.mv th {
		font-family: var(--font-body);
		font-size: 0.86rem;
		font-weight: 400;
		letter-spacing: normal;
		text-transform: none;
		text-align: center;
		padding: 0.25rem 0.45rem;
		color: var(--ink-faint);
		border: 0;
		background: none;
		transition: color 0.15s;
		white-space: nowrap;
	}
	th :global(.katex) {
		font-size: 0.95em;
	}
	.mv.mv th.hl {
		color: var(--gold-bright);
	}
	.mv.mv .rh {
		text-align: right;
	}
	.mv.mv tr:hover {
		background: none;
	}
	/* every rule below that changes a cell keeps the doubled .mv.mv, or this base colour would win */
	.mv.mv td {
		/* (the Persian face has a very short minus sign) */
		font-family: 'Inter Variable', var(--font-ui);
		min-width: 2.1rem;
		text-align: center;
		padding: 0.32rem 0.4rem;
		color: var(--ink-bright);
		border: 0;
		transition: background 0.12s;
		cursor: default;
	}
	.mv.mv td:focus {
		outline: none;
	}
	.mv.mv td:focus-visible {
		outline: 2px solid var(--gold);
		outline-offset: -2px;
		border-radius: 4px;
	}
	.mv.mv td.zero {
		color: var(--ink-ghost);
	}
	/* parentheses, like those of a matrix in the text: each is one tall box hung in a corner cell of the
	   first row (the rows are equally high), whose single border thins out along its rounded corners */
	.mv.mv td.first,
	.mv.mv td.last {
		position: relative;
		/* the tint of a highlighted cell stops short of the parenthesis (set tints with background-color: the
		   shorthand would reset this) */
		background-clip: padding-box;
	}
	.mv.mv td.first {
		border-left: 0.25rem solid transparent;
	}
	.mv.mv td.last {
		border-right: 0.25rem solid transparent;
	}
	.mv.mv tbody tr:first-child td.first::before,
	.mv.mv tbody tr:first-child td.last::after {
		content: '';
		position: absolute;
		top: 0;
		width: 9px;
		height: calc(var(--rows) * 100%);
		pointer-events: none;
	}
	.mv.mv tbody tr:first-child td.first::before {
		left: -0.25rem;
		border-left: 1.7px solid var(--ink-dim);
		border-radius: 9px 0 0 9px / min(1.5rem, 50%) 0 0 min(1.5rem, 50%);
	}
	.mv.mv tbody tr:first-child td.last::after {
		right: -0.25rem;
		border-right: 1.7px solid var(--ink-dim);
		border-radius: 0 9px 9px 0 / 0 min(1.5rem, 50%) min(1.5rem, 50%) 0;
	}
	.mv.mv td.rowhl,
	.mv.mv td.colhl {
		background-color: rgba(216, 178, 110, 0.08);
	}
	.mv.mv td.rowhl.colhl {
		background-color: rgba(216, 178, 110, 0.22);
	}
	.mv.mv td.gold {
		color: var(--gold-bright);
		font-weight: 650;
	}
	.mv.mv td.teal {
		color: var(--teal);
		font-weight: 650;
	}
	.mv.mv td.violet {
		color: var(--violet);
		font-weight: 650;
	}
	.mv.mv td.rose {
		color: var(--rose);
		font-weight: 650;
	}
	.mv.mv td.pivot {
		background-color: rgba(216, 178, 110, 0.28);
		color: var(--gold-pale);
		font-weight: 700;
		border-radius: 4px;
	}
	/* the radius is measured outside the transparent border */
	.mv.mv td.pivot.first {
		border-radius: 8px 4px 4px 8px;
	}
	.mv.mv td.pivot.last {
		border-radius: 4px 8px 8px 4px;
	}
	.mv.mv td.pivot.first.last {
		border-radius: 8px;
	}
</style>
