<script lang="ts">
	// The vertices of a cut-open picture as little discs with their numbers inside. (Numbers beside the
	// vertices would sit on the edges and on the arrows of the triangles.) Use inside <Svg>, over a
	// FlatComplex that hides its own: hiddenVerts={allVertices(L)}.
	import { fitLabel } from '$lib/components/svg/fit';
	import type { FlatLayout } from '../homology-groups/flat';
	let { L, r = 9.5, color }: { L: FlatLayout; r?: number; color?: (label: number) => string | null | undefined } = $props();
</script>

<g pointer-events="none">
	{#each L.verts as d, j (j)}
		{@const c = color?.(d.v)}
		<circle cx={d.p[0]} cy={d.p[1]} {r} style={c ? `stroke:${c}` : ''} />
		<text x={d.p[0]} y={d.p[1]} dy="0.36em" style="font-size:{fitLabel(r - 0.7, d.v, 15)}px{c ? `;fill:${c}` : ''}">{d.v}</text>
	{/each}
</g>

<style>
	circle {
		fill: #10182d;
		stroke: rgba(244, 215, 156, 0.85);
		stroke-width: 1.3;
	}
	text {
		font-family: 'Inter Variable', var(--font-ui);
		font-weight: 600;
		text-anchor: middle;
		fill: var(--gold-pale);
	}
</style>
