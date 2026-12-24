<script lang="ts">
	// A whole matrix at a glance, drawn so that every row and column fits: zeros are faint dots, so the
	// pattern of the other entries stands out. Rows and columns keep their identity: when two of them are
	// swapped they glide past each other.
	let {
		cells,
		rowNames,
		colNames,
		rowIds = cells.map((_, i) => i),
		colIds = (cells[0] ?? []).map((_, j) => j),
		cellClass,
		hotRows = [],
		hotCols = [],
		freeCols = [],
		stairs,
		shrink = 0,
		label
	}: {
		/** entries as they are to be read, by position */
		cells: string[][];
		/** names of the original rows and columns */
		rowNames: string[];
		colNames: string[];
		/** which original row (column) sits at each position now */
		rowIds?: number[];
		colIds?: number[];
		cellClass?: (i: number, j: number) => 'pivot' | 'done' | 'torsion' | undefined;
		/** rows and columns this step has changed */
		hotRows?: number[];
		hotCols?: number[];
		/** columns without a pivot, at the end */
		freeCols?: number[];
		/** the pivots of an echelon form: draws the staircase under them */
		stairs?: [number, number][];
		/** never draw it smaller than this fraction of its natural size (its container scrolls instead) */
		shrink?: number;
		label: string;
	} = $props();

	const R = $derived(cells.length);
	const C = $derived(cells[0]?.length ?? 0);
	// roomy for small matrices, tight for large ones
	const w = $derived(C <= 5 ? 48 : C <= 11 ? 33 : C <= 18 ? 24 : 25);
	const h = $derived(R <= 6 ? 36 : R <= 16 ? 25 : 19.5);
	const fs = $derived(C <= 5 ? 19 : C <= 11 ? 17 : 15);
	// long names of columns stand on end
	const longest = $derived(Math.max(1, ...colNames.map((c) => c.length)));
	const upright = $derived(longest * 7.6 < w - 3);
	/** an entry on a coloured chip needs air around it, above all a negative one */
	const size = (v: string, chip: boolean) => (chip ? Math.min(fs, (w - 13) / (0.6 * v.length), (h - 3) * 0.74) : fs);
	const left = $derived(20 + 8 * Math.max(1, ...rowNames.map((r) => r.length)));
	const top = $derived(upright ? 26 : 12 + 8 * longest);
	const W = $derived(left + C * w + 14);
	const H = $derived(top + R * h + 6);
	const x = (j: number) => left + j * w;
	const y = (i: number) => top + i * h;

	const rowAt = $derived(invert(rowIds));
	const colAt = $derived(invert(colIds));
	function invert(ids: number[]) {
		const out: number[] = [];
		ids.forEach((id, pos) => (out[id] = pos));
		return out;
	}
	const hotR = $derived(new Set(hotRows));
	const hotC = $derived(new Set(hotCols));
	const free = $derived(new Set(freeCols));

	const stairPath = $derived.by(() => {
		if (!stairs?.length) return '';
		let d = `M ${x(stairs[0][1])} ${y(0)}`;
		stairs.forEach(([i], k) => {
			const next = stairs[k + 1]?.[1] ?? C;
			d += ` V ${y(i + 1)} H ${x(next)}`;
		});
		return d;
	});
	const paren = (side: 1 | -1) => {
		const px = side < 0 ? left - 2 : x(C) + 2;
		const bend = Math.min(16, (R * h) / 3);
		const o = 7 * side;
		return `M ${px} ${y(0) + 1} C ${px + o} ${y(0) + bend * 0.5} ${px + o} ${y(0) + bend} ${px + o} ${y(0) + bend * 1.4} V ${y(R) - bend * 1.4} C ${px + o} ${y(R) - bend} ${px + o} ${y(R) - bend * 0.5} ${px} ${y(R) - 1}`;
	};
</script>

<svg viewBox="0 0 {W} {H}" style="max-width:{Math.round(W * 1.06)}px; min-width:{Math.round(W * shrink)}px" role="img" aria-label={label}>
	{#each freeCols as j (j)}
		<rect class="free" x={x(j) + 1} y={y(0)} width={w - 2} height={R * h} rx="4" />
	{/each}
	{#each hotRows as i (i)}
		<rect class="hot" x={x(0)} y={y(i) + 0.5} width={C * w} height={h - 1} rx="3" />
	{/each}
	{#each hotCols as j (j)}
		<rect class="hot" x={x(j) + 0.5} y={y(0)} width={w - 1} height={R * h} rx="3" />
	{/each}
	<path class="paren" d={paren(-1)} />
	<path class="paren" d={paren(1)} />

	{#each colNames as name, c (c)}
		{@const j = colAt[c]}
		<g class="glide" style="transform: translate({x(j) + w / 2}px, {top - 8}px)">
			{#if upright}
				<text class="name mid" class:on={hotC.has(j)} class:gold={free.has(j)}>{name}</text>
			{:else}
				<text class="name" class:on={hotC.has(j)} class:gold={free.has(j)} transform="rotate(-90)" y="4.5">{name}</text>
			{/if}
		</g>
	{/each}

	{#each rowNames as name, r (r)}
		{@const i = rowAt[r]}
		<g class="glide" style="transform: translate(0px, {y(i) + h / 2}px)">
			<text class="name end" class:on={hotR.has(i)} x={left - 13} y="4.6">{name}</text>
			{#each colNames as _, c (c)}
				{@const j = colAt[c]}
				{@const v = cells[i][j]}
				{@const k = cellClass?.(i, j)}
				<g class="glide" style="transform: translate({x(j) + w / 2}px, 0px)">
					{#if k}
						<rect class="chip {k}" x={-w / 2 + 1.5} y={-h / 2 + 1.5} width={w - 3} height={h - 3} rx="5" />
					{/if}
					{#if v === '0'}
						<circle class="zero" class:gold={free.has(j)} r={C <= 5 ? 2 : 1.5} />
					{:else}
						{#key v}
							<text class="v {k ?? ''}" dy="0.36em" style="font-size:{size(v, !!k)}px">{v}</text>
						{/key}
					{/if}
				</g>
			{/each}
		</g>
	{/each}

	{#if stairPath}<path class="stairs" d={stairPath} />{/if}
</svg>

<style>
	svg {
		direction: ltr;
		display: block;
		width: 100%;
		height: auto;
		margin: 0 auto;
	}
	.glide {
		transition: transform 0.55s var(--ease);
	}
	text {
		font-family: 'Inter Variable', var(--font-ui);
		font-variant-numeric: tabular-nums;
	}
	.name {
		font-size: 12.5px;
		letter-spacing: 0.02em;
		fill: var(--ink-faint);
		transition: fill 0.2s;
	}
	.name.mid {
		text-anchor: middle;
	}
	.name.end {
		text-anchor: end;
	}
	.name.on {
		fill: var(--ink-bright);
	}
	.name.gold {
		fill: var(--gold-bright);
		font-weight: 650;
	}
	.v {
		text-anchor: middle;
		fill: var(--ink-bright);
		animation: in 0.45s var(--ease);
	}
	@keyframes in {
		from {
			opacity: 0;
		}
	}
	.v.done {
		fill: var(--teal);
		font-weight: 700;
	}
	.v.pivot {
		fill: var(--gold-pale);
		font-weight: 750;
	}
	.v.torsion {
		fill: #ffe0ec;
		font-weight: 750;
	}
	.zero {
		fill: rgba(190, 184, 165, 0.34);
	}
	.zero.gold {
		fill: var(--gold-bright);
	}
	.chip {
		fill: none;
	}
	.chip.pivot {
		fill: rgba(216, 178, 110, 0.34);
		stroke: rgba(244, 215, 156, 0.8);
		stroke-width: 1;
	}
	.chip.done {
		fill: rgba(95, 214, 207, 0.1);
	}
	.chip.torsion {
		fill: rgba(242, 141, 182, 0.34);
		stroke: var(--rose);
		stroke-width: 1.2;
	}
	.hot {
		fill: rgba(116, 169, 255, 0.13);
	}
	.free {
		fill: rgba(216, 178, 110, 0.1);
		stroke: rgba(216, 178, 110, 0.45);
		stroke-width: 1;
	}
	.paren {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 1.6;
	}
	.stairs {
		fill: none;
		stroke: rgba(95, 214, 207, 0.55);
		stroke-width: 1.3;
		stroke-linejoin: round;
	}
	@media (prefers-reduced-motion: reduce) {
		.glide {
			transition: none;
		}
		.v {
			animation: none;
		}
	}
</style>
