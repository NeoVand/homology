<script lang="ts">
	// One panel of the Hodge figure: a planar complex with an edge flow drawn as
	// arrows (thickness ∝ size), optional vertex shading (a potential: brighter is
	// higher) and triangle shading (a circulation).
	import { both } from '$lib/theme';
	import { t, num } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import type { SimplicialComplex } from '$lib/math/complex';
	import { arrowPath } from './arrow';

	let {
		K,
		pos,
		flow,
		scale = 1,
		color = both('#f2d08f'),
		potential,
		circulation,
		sign = '',
		title = '',
		sym = '',
		label = '',
		interactive = false,
		onedge,
		viewBox,
		maxHeight = 320
	}: {
		K: SimplicialComplex;
		/** vertex positions in SVG units */
		pos: [number, number][];
		flow: number[];
		/** the flow value drawn at full thickness */
		scale?: number;
		color?: string;
		potential?: number[];
		circulation?: number[];
		/** = or +, before the title */
		sign?: string;
		title?: string;
		/** a symbol shown after the title, in math (not upper-cased) */
		sym?: string;
		label?: string;
		interactive?: boolean;
		onedge?: (i: number) => void;
		viewBox: string;
		maxHeight?: number;
	} = $props();

	const edges = $derived(K.simplices[1] ?? []);
	const tris = $derived(K.simplices[2] ?? []);
	const potMax = $derived(potential ? Math.max(1e-9, ...potential.map(Math.abs)) : 1);
	const circMax = $derived(circulation ? Math.max(0.03 * scale, ...circulation.map(Math.abs)) : 1);
	// a value is worth drawing when it is not just the rounding error of the least squares
	const visible = (v: number) => Math.abs(v) > 0.02 * Math.max(scale, 1e-9);

	function arrow(i: number): string {
		const v = flow[i] ?? 0;
		const [a, b] = edges[i];
		const [s, e] = v >= 0 ? [pos[a], pos[b]] : [pos[b], pos[a]];
		const dx = e[0] - s[0];
		const dy = e[1] - s[1];
		const f = 0.17;
		return arrowPath(s[0] + dx * f, s[1] + dy * f, e[0] - dx * f, e[1] - dy * f, Math.min(6.4, 0.8 + (5.2 * Math.abs(v)) / Math.max(scale, 1e-9)));
	}
	/** three quarters of a turn at the middle of a triangle, in the sense in which c runs round it on the screen */
	function spin(tri: number[], c: number): string {
		const [p, q, r] = tri.map((v) => pos[v]);
		const cx = (p[0] + q[0] + r[0]) / 3;
		const cy = (p[1] + q[1] + r[1]) / 3;
		const clockwise = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0 === c > 0;
		return `M ${cx + (clockwise ? 6 : -6)} ${cy} A 6 6 0 1 ${clockwise ? 1 : 0} ${cx} ${cy - 6}`;
	}
	/** from deep blue (low) to bright teal (high) */
	function potColor(x: number) {
		const u = (x / potMax + 1) / 2;
		const mix = (a: number, b: number) => Math.round(a + (b - a) * u);
		return both(`rgb(${mix(38, 170)}, ${mix(62, 250)}, ${mix(120, 240)})`, `rgb(${mix(186, 6)}, ${mix(206, 118)}, ${mix(240, 122)})`);
	}
</script>

<div class="panel-wrap">
	{#if title}<div class="ptitle ui" style="color:{color}">
			{#if sign}<span class="sign">{sign}</span>{/if}<span>{title}</span>{#if sym}<span class="sym"><TeX tex={sym} /></span>{/if}
		</div>{/if}
	<Svg {viewBox} {maxHeight} {label}>
		{#each tris as tri, i (tri.join(','))}
			{@const pts = tri.map((v) => pos[v].join(',')).join(' ')}
			{@const c = circulation ? circulation[i] / circMax : 0}
			<polygon points={pts} class="tri" style={circulation && Math.abs(c) > 0.15 ? `fill: rgba(164,147,255,${0.06 + 0.38 * Math.abs(c)})` : ''} />
			{#if circulation && Math.abs(c) > 0.15}
				<path d={spin(tri, c)} class="spin" marker-end="url(#arrow-violet)" />
			{/if}
		{/each}
		{#each edges as e (e.join(','))}
			<line x1={pos[e[0]][0]} y1={pos[e[0]][1]} x2={pos[e[1]][0]} y2={pos[e[1]][1]} class="edge" />
		{/each}
		{#each edges as e, i (e.join(','))}
			{#if visible(flow[i] ?? 0)}
				<path d={arrow(i)} fill={color} stroke={color} class="arrow" />
			{/if}
			{#if interactive}
				<line
					x1={pos[e[0]][0]}
					y1={pos[e[0]][1]}
					x2={pos[e[1]][0]}
					y2={pos[e[1]][1]}
					class="hit"
					role="button"
					tabindex="0"
					aria-label={t(`edge ${e.join('–')}: flow ${(flow[i] ?? 0).toFixed(2)}`, `یالِ ${num(e[0])} به ${num(e[1])}: جریان ${num(+(flow[i] ?? 0).toFixed(2))}`)}
					onclick={() => onedge?.(i)}
					onkeydown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), onedge?.(i))}
				/>
			{/if}
		{/each}
		{#each pos as p, v (v)}
			<circle cx={p[0]} cy={p[1]} r={potential ? 6 : 3.2} class="vtx" style={potential ? `fill:${potColor(potential[v] ?? 0)}` : ''} />
		{/each}
	</Svg>
</div>

<style>
	.panel-wrap {
		min-width: 0;
	}
	.ptitle {
		display: flex;
		justify-content: center;
		align-items: baseline;
		gap: 0.4em;
		font-size: 0.72rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		font-weight: 650;
		margin-bottom: 0.1rem;
		white-space: nowrap;
	}
	.sign {
		font-weight: 400;
		font-size: 1.2em;
		letter-spacing: 0;
	}
	.sym {
		text-transform: none;
		letter-spacing: 0;
		font-weight: 400;
		font-size: 1.15em;
	}
	.tri {
		fill: rgba(116, 169, 255, 0.05);
		stroke: none;
	}
	.edge {
		stroke: rgba(200, 192, 170, 0.22);
		stroke-width: 1;
	}
	.arrow {
		stroke-width: 5;
		stroke-opacity: 0.14;
		stroke-linejoin: round;
	}
	.vtx {
		fill: rgba(235, 229, 213, 0.55);
		stroke: rgba(6, 9, 18, 0.9);
		stroke-width: 1;
	}
	.spin {
		fill: none;
		stroke: #cfc6ff;
		stroke-width: 1.4;
	}
	.hit {
		stroke: transparent;
		stroke-width: 16;
		cursor: pointer;
		stroke-linecap: round;
		outline: none;
	}
	.hit:hover,
	.hit:focus-visible {
		stroke: rgba(242, 208, 143, 0.22);
	}
	@container figure (max-width: 30rem) {
		.ptitle {
			font-size: 0.66rem;
			letter-spacing: 0.04em;
		}
	}
</style>
