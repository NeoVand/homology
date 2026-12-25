<script lang="ts">
	// Figure: the "two trees" proof of Euler's formula on the flattened cube. A spanning tree (teal) uses V − 1
	// edges; the edges it leaves out, crossed by dual edges (violet), join up all F faces into a tree with F − 1
	// edges. Tap a grey edge: the teal tree gets a loop (gold), the loop fences some faces off, and the violet
	// tree falls in two. Take any edge of the loop away and both are trees again.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { cubeLayouts, cubeEdges, planarFaces, edgeFaces, type P2 } from './cauchy';
	import { analyseGraph, fundamentalLoop, rng, shuffled } from './graph';

	const S = 135;
	const C: P2 = [300, 215];
	const X = (p: P2): [number, number] => [C[0] + p[0] * S, C[1] - p[1] * S];
	const pos = cubeLayouts.flat.map(X);
	const ef = edgeFaces();
	const OUT = planarFaces.length - 1; // index of the outside face
	const ring = 46; // distance of the "outside" ring from the outer square

	const randomTree = (s: number) => analyseGraph([0, 1, 2, 3, 4, 5, 6, 7], cubeEdges, shuffled(cubeEdges.length, rng(s))).inTree;
	let seed = $state(3);
	let tree = $state<boolean[]>(randomTree(3));
	/** the edge that has been added on top of the tree, if any */
	let extra = $state<number | null>(null);
	let hover = $state<number | null>(null);
	let cw = $state(600);
	const k = $derived(cw < 560 ? 1.6 : 1);

	const teal = $derived(tree.map((x, i) => x || i === extra));
	const loop = $derived(extra === null ? new Set<number>() : new Set(fundamentalLoop(cubeEdges, tree, extra)));
	/** the faces inside the loop: cut off from the outside by the teal edges */
	const fenced = $derived.by(() => {
		const dual = analyseGraph(
			planarFaces.map((_, i) => i),
			ef.filter((_, i) => !teal[i])
		);
		return new Set(planarFaces.map((_, i) => i).filter((i) => dual.pieceOf.get(i) !== dual.pieceOf.get(OUT)));
	});
	const loopPath = $derived.by(() => {
		if (extra === null) return '';
		const next = new Map<number, number[]>();
		for (const i of loop) for (const [a, b] of [cubeEdges[i], [cubeEdges[i][1], cubeEdges[i][0]]]) next.set(a, [...(next.get(a) ?? []), b]);
		const out = [cubeEdges[extra][0]];
		let from = -1;
		do {
			const at = out[out.length - 1];
			const to = next.get(at)!.find((x) => x !== from)!;
			from = at;
			out.push(to);
		} while (out[out.length - 1] !== out[0]);
		return out.map((v) => pos[v].join(',')).join(' ');
	});

	function tap(i: number) {
		if (extra === null) {
			if (!tree[i]) extra = i;
			return;
		}
		if (loop.has(i)) {
			tree = teal.map((x, j) => x && j !== i);
			extra = null;
		} else if (!tree[i]) extra = i;
	}
	const active = (i: number) => (extra === null ? !tree[i] : loop.has(i) || !tree[i]);

	const centroid = (f: number[]): [number, number] => [f.reduce((s, v) => s + pos[v][0], 0) / f.length, f.reduce((s, v) => s + pos[v][1], 0) / f.length];
	const faceNode = planarFaces.map((f, i) => (i === OUT ? null : centroid(f)));
	const mid = (i: number): [number, number] => {
		const [a, b] = cubeEdges[i];
		return [(pos[a][0] + pos[b][0]) / 2, (pos[a][1] + pos[b][1]) / 2];
	};
	// the outside ring (a rounded square around the picture)
	const [ox0, oy0] = pos[3];
	const [ox1, oy1] = pos[1];
	const ringRect = { x: ox0 - ring, y: oy0 - ring, w: ox1 - ox0 + 2 * ring, h: oy1 - oy0 + 2 * ring };

	/** the dual edge crossing cube edge i, as an SVG path */
	const dualPaths = cubeEdges.map((_, i): { d: string; end: [number, number] | null } => {
		const [fa, fb] = ef[i];
		const m = mid(i);
		if (fa !== OUT && fb !== OUT) {
			const A = faceNode[fa]!;
			const B = faceNode[fb]!;
			const cx = 2 * m[0] - (A[0] + B[0]) / 2;
			const cy = 2 * m[1] - (A[1] + B[1]) / 2;
			return { d: `M ${A[0]} ${A[1]} Q ${cx} ${cy} ${B[0]} ${B[1]}`, end: null };
		}
		const inner = faceNode[fa === OUT ? fb : fa]!;
		// straight out through the midpoint to the ring
		const dx = m[0] - inner[0];
		const dy = m[1] - inner[1];
		const L = Math.hypot(dx, dy);
		const end: [number, number] = [m[0] + (dx / L) * ring, m[1] + (dy / L) * ring];
		return { d: `M ${inner[0]} ${inner[1]} L ${end[0]} ${end[1]}`, end };
	});
	const nTeal = $derived(teal.filter(Boolean).length);
	const nViolet = $derived(cubeEdges.length - nTeal);
	const say = (i: number) => (tree[i] ? t('Edge of the teal tree', 'یالِ درختِ فیروزه‌ای') : t('Edge that is not in the tree', 'یالی که در درخت نیست'));
</script>

<div class="wrap" bind:clientWidth={cw}>
	<Svg viewBox="60 12 480 406" maxHeight={430} label={t('The flattened cube with a spanning tree of its vertices and the dual tree of its faces', 'مکعبِ پهن‌شده، با یک درخت فراگیر روی رأس‌هایش و درختِ دوگان روی وجه‌هایش')}>
		<rect x={ringRect.x} y={ringRect.y} width={ringRect.w} height={ringRect.h} rx="26" class="ring" />
		<text x={ringRect.x + 16} y={ringRect.y - 7} text-anchor="start" class="ringlbl" style="font-size:{12.5 * k}px !important">{t('the outside face', 'وجهِ بیرونی')}</text>
		{#if extra !== null}<polygon points={loopPath} class="fence" />{/if}
		<!-- dual edges first, underneath -->
		{#each dualPaths as dp, i (i)}
			{#if !teal[i]}
				<path d={dp.d} class="dual" class:hot={hover === i} class:cutoff={fenced.has(ef[i][0])} />
				{#if dp.end}<circle cx={dp.end[0]} cy={dp.end[1]} r="5" class="dualend" />{/if}
			{/if}
		{/each}
		{#each cubeEdges as [a, b], i (i)}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<g
				class="edge"
				class:active={active(i)}
				role={active(i) ? 'button' : undefined}
				tabindex={active(i) ? 0 : undefined}
				aria-label={say(i)}
				onpointerenter={(e) => e.pointerType === 'mouse' && (hover = i)}
				onpointerleave={() => (hover = null)}
				onclick={() => tap(i)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap(i))}
			>
				<line x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} class="hit" style="stroke-width:{20 * k}" />
				<line
					x1={pos[a][0]}
					y1={pos[a][1]}
					x2={pos[b][0]}
					y2={pos[b][1]}
					class="seg"
					class:tree={tree[i]}
					class:loop={loop.has(i)}
					class:hov={hover === i && active(i)}
				/>
			</g>
		{/each}
		{#each faceNode as n, i (i)}
			{#if n}<rect x={n[0] - 7} y={n[1] - 7} width="14" height="14" rx="2.5" transform="rotate(45 {n[0]} {n[1]})" class="fnode" class:cutoff={fenced.has(i)} />{/if}
		{/each}
		{#each pos as p, i (i)}
			<circle cx={p[0]} cy={p[1]} r={7 * Math.sqrt(k)} class="v" />
		{/each}
	</Svg>
	<div class="readout ui" aria-live="polite">
		<div class="eq">
			<span class="teal">{t(`${nTeal} teal edges`, `${num(nTeal)} یال فیروزه‌ای`)}</span>
			+ <span class="violet">{t(`${nViolet} crossed edges`, `${num(nViolet)} یال که مسیری از رویشان رد شده`)}</span>
			<span class="nw">= {t('12 edges', '۱۲ یال')}</span>
		</div>
		<div class="eq2" class:ltr={extra === null}>
			<!-- two unbreakable halves, so a narrow plate wraps at the arrow -->
			{#if extra === null}
				<span class="nw"><TeX tex={`E = (V - 1) + (F - 1)`} /></span>
				<span class="nw"><TeX tex={`\\Longrightarrow\\; V - E + F = 2`} /></span>
			{:else}
				<span class="nw"><TeX tex={`${nTeal} = V`} />{t(', one too many for a tree', '، برای درخت یکی زیاد است')}</span>
			{/if}
		</div>
		<p class="msg">
			{#if extra !== null}
				{#if isFa()}
					این یال یک <span class="gold">حلقهٔ طلایی</span> می‌بندد. حلقه مثل حصار است: {fenced.size === 1
						? 'وجهی که داخلش مانده'
						: `${num(fenced.size)} وجهی که داخلش مانده‌اند`} دیگر به بیرون راه ندارد و درختِ بنفش دو تکه شده است. روی هر یالِ حلقه که بزنید برداشته می‌شود و هر دو دوباره درخت می‌شوند.
				{:else}
					This edge closes a <span class="gold">gold loop</span>. The loop is a fence: {fenced.size === 1 ? 'the face' : `the ${fenced.size} faces`} inside {fenced.size === 1
						? 'is'
						: 'are'} cut off from the outside, and the violet tree has fallen in two. Tap any edge of the loop to take it away, and both are trees again.
				{/if}
			{:else if isFa()}
				فیروزه‌ای: یک درخت فراگیر که با ۷ یال به هر ۸ گوشه می‌رسد و حلقه ندارد. بنفش: مسیرهایی که از روی بقیهٔ یال‌ها رد می‌شوند و ۶ وجه را (بیرون هم
				یکی از آن‌هاست) با ۵ یال به هم وصل می‌کنند؛ این هم یک درخت است. روی یک یالِ خاکستری بزنید.
			{:else}
				Teal: a spanning tree, which reaches all 8 corners with 7 edges and no loops. Violet: paths across the edges it leaves out, joining the 6
				faces (the outside counts) into a tree with 5 edges. Tap a grey edge.
			{/if}
		</p>
	</div>
</div>
<div class="bar ui">
	<Button
		variant="ghost"
		onclick={() => {
			seed += 1;
			tree = randomTree(seed);
			extra = null;
		}}>{t('Another spanning tree', 'یک درختِ فراگیرِ دیگر')}</Button
	>
</div>

<style>
	.wrap {
		padding: 0.6rem 0.8rem 0;
	}
	.ring {
		fill: none;
		stroke: rgba(164, 147, 255, 0.7);
		stroke-width: 2.2;
	}
	.ringlbl {
		font-family: var(--font-ui);
		fill: var(--violet) !important;
		letter-spacing: 0.04em;
	}
	.fence {
		fill: rgba(242, 208, 143, 0.1);
	}
	.dual {
		fill: none;
		stroke: var(--violet);
		stroke-width: 2.8;
		stroke-dasharray: 7 5;
		opacity: 0.95;
		transition: stroke 0.25s;
	}
	.dual.hot {
		stroke-width: 4;
	}
	.dual.cutoff {
		stroke: var(--rose);
	}
	.dualend {
		fill: var(--violet);
	}
	.edge {
		outline: none;
	}
	.edge.active {
		cursor: pointer;
	}
	.hit {
		stroke: transparent;
	}
	.seg {
		stroke: rgba(235, 229, 213, 0.36);
		stroke-width: 2.4;
		stroke-linecap: round;
		transition: stroke 0.25s;
	}
	.seg.tree {
		stroke: var(--teal);
		stroke-width: 4;
	}
	.seg.loop {
		stroke: var(--gold-bright);
		stroke-width: 4.6;
		filter: url(#glow);
	}
	.seg.hov,
	.edge:focus-visible .seg {
		stroke: var(--gold-bright);
	}
	.seg.loop.hov {
		stroke-dasharray: 7 7;
	}
	.fnode {
		fill: var(--violet);
		stroke: #0a0e1c;
		stroke-width: 1.2;
		transition: fill 0.25s;
	}
	.fnode.cutoff {
		fill: var(--rose);
	}
	.v {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.4;
		pointer-events: none;
	}
	.fnode,
	.dual,
	.dualend,
	.fence {
		pointer-events: none;
	}
	.readout {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		padding: 0.2rem 1.2rem 0.8rem;
		text-align: center;
	}
	.eq {
		font-size: 0.9rem;
		color: var(--ink-bright);
	}
	.eq2 {
		color: var(--ink-bright);
	}
	.eq2.ltr {
		direction: ltr;
	}
	.teal {
		color: var(--teal);
	}
	.violet {
		color: var(--violet);
	}
	.gold {
		color: var(--gold-bright);
	}
	.msg {
		font-size: 0.82rem;
		color: var(--ink-dim);
		max-width: 39rem;
		margin: 0 !important;
		min-height: 5.1em;
	}
	.bar {
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.nw {
		white-space: nowrap;
	}
</style>
