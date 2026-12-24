<script lang="ts">
	// Figure 3.2.1 — a ℤ/2 chain playground. Tap triangles (or edges) to build a
	// chain c; its boundary ∂c — faces counted an odd number of times — glows
	// teal. "Boundary again" computes ∂∂c, which is always 0.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import GraphCanvas from '../cycles-and-boundaries/GraphCanvas.svelte';
	import { boundaryZ2, Z2HomologyBasis } from '$lib/math/homology';
	import { isFa, isolateMath, num, t } from '$lib/i18n';
	import { fan, inset, setTeX, type Pt } from './chains';

	const K = fan.K;
	const edges = K.simplices[1] as [number, number][];
	const tris = K.simplices[2] as [number, number, number][];
	const H1 = new Z2HomologyBasis(K, 1);

	let mode = $state<'tri' | 'edge'>('tri');
	let c2 = $state<number[]>([0, 1]);
	let c1 = $state<number[]>([]);
	let again = $state(false);

	const set2 = $derived(new Set(c2));
	const set1 = $derived(new Set(c1));
	const d2 = $derived(boundaryZ2(K, 2, c2)); // edges
	const d2set = $derived(new Set(d2));
	const d1 = $derived(boundaryZ2(K, 1, c1)); // vertices
	const d1set = $derived(new Set(d1));
	// how many edges of ∂c touch each vertex (the "each vertex counted twice" picture)
	const touch = $derived.by(() => {
		const deg = new Array<number>(K.count(0)).fill(0);
		for (const e of d2) for (const v of edges[e]) deg[v]++;
		return deg;
	});
	// where the count of a vertex stands: clear of its name and of the edges
	const countAt: Pt[] = [
		[0, 31],
		[-31, 5],
		[31, 5],
		[9, 31],
		[31, -5],
		[-31, -5],
		[-9, 31]
	];
	const dd = $derived(boundaryZ2(K, 1, d2));
	const isCycle1 = $derived(c1.length > 0 && d1.length === 0);
	const isBdry1 = $derived(isCycle1 && H1.isBoundary(c1));

	// the sixth triangle, 0-1-6, is not there: its three edges surround a hole
	const hole = inset([fan.pos[0], fan.pos[1], fan.pos[6]], 0.72);
	const holeMid: Pt = [(hole[0][0] + hole[1][0] + hole[2][0]) / 3, (hole[0][1] + hole[1][1] + hole[2][1]) / 3];

	function pick(kind: string, i: number) {
		again = false;
		if (kind === 'tri') c2 = set2.has(i) ? c2.filter((x) => x !== i) : [...c2, i];
		else if (kind === 'edge') c1 = set1.has(i) ? c1.filter((x) => x !== i) : [...c1, i];
	}
	const vio = (s: string) => `\\chn{${s}}`;
	const tea = (s: string) => `\\bdy{${s}}`;
	const column = $derived('(' + tris.map((_, i) => (set2.has(i) ? '\\chn{1}' : '0')).join(',\\,') + ')');
	const inChain = $derived(t(', in the chain', '، در زنجیر'));
</script>

<div class="wrap">
	<Svg
		viewBox="110 22 380 318"
		maxHeight={430}
		label={t(
			'A hexagonal fan of five filled triangles around a centre vertex 0, with an empty sixth triangle. Tap triangles or edges to build a chain; its boundary is highlighted.',
			'بادبزنی شش‌ضلعی از پنج مثلثِ توپُر دور رأس میانیِ ۰، با مثلث ششمی که خالی است. روی مثلث‌ها یا یال‌ها بزنید تا زنجیر بسازید؛ مرزِ آن روشن می‌شود.'
		)}
	>
		<polygon points={hole.map((p) => p.join(',')).join(' ')} class="hole" />
		<text x={holeMid[0]} y={holeMid[1] + 5} text-anchor="middle" class="empty">{t('empty', 'خالی')}</text>
		<GraphCanvas
			pos={fan.pos}
			{edges}
			{tris}
			hit={34}
			interactive={mode === 'tri' ? ['tri'] : ['edge']}
			onpick={pick}
			triName={(i) => t('triangle ', 'مثلث ') + num(tris[i].join('')) + (set2.has(i) ? inChain : '')}
			edgeName={(i) => t('edge ', 'یال ') + num(edges[i].join('')) + (set1.has(i) ? inChain : '')}
			triLook={(i) =>
				mode === 'tri' && set2.has(i)
					? { fill: 'rgba(164,147,255,0.42)', glow: true, label: `[${tris[i].join(',')}]`, labelColor: '#e6e0ff' }
					: { fill: 'rgba(116,169,255,0.09)' }}
			edgeLook={(i) => {
				if (mode === 'tri' && d2set.has(i)) return { color: 'var(--teal)', width: 4.6, glow: true };
				if (mode === 'edge' && set1.has(i)) return { color: 'var(--violet)', width: 4.4, glow: true };
				return { color: 'rgba(206,198,176,0.4)', width: 2 };
			}}
			vertexLook={(v) => {
				const base = { label: String(v), labelOffset: (v === 0 ? [0, -20] : [(fan.pos[v][0] - 300) * 0.16, (fan.pos[v][1] - 180) * 0.16]) as [number, number] };
				if (mode === 'edge' && d1set.has(v)) return { ...base, color: 'var(--teal)', ring: 'var(--teal)', glow: true, labelColor: 'var(--teal)' };
				if (mode === 'tri' && again && touch[v] > 0) return { ...base, ring: 'var(--gold-bright)', labelColor: 'var(--gold-bright)' };
				return base;
			}}
		/>
		{#if mode === 'tri' && again}
			{#each touch as n, v (v)}
				{#if n > 0}
					{@const [x, y] = [fan.pos[v][0] + countAt[v][0], fan.pos[v][1] + countAt[v][1]]}
					<g class="count">
						<circle cx={x} cy={y} r="12" />
						<text {x} y={y + 5} text-anchor="middle">{num(n)}</text>
					</g>
				{/if}
			{/each}
		{/if}
	</Svg>

	<div class="readout ui" aria-live="polite">
		{#if mode === 'tri'}
			<div class="line"><span class="lab">{t('chain', 'زنجیر')}</span><span class="val"><TeX tex={String.raw`c = ${setTeX(K, 2, c2, vio)}`} /></span></div>
			<div class="line">
				<span class="lab">{t('as a column', 'به شکل ستون')}</span>
				<span class="val">
					<TeX tex={column} />
					<span class="note"
						>{#if isFa()}یک درایه برای هر مثلث، به ترتیبِ \([0,1,2], [0,2,3], \dots, [0,5,6]\){:else}one entry per triangle, in the order
							\([0,1,2], [0,2,3], \dots, [0,5,6]\){/if}</span
					>
				</span>
			</div>
			<div class="line"><span class="lab">{t('boundary', 'مرز')}</span><span class="val"><TeX tex={String.raw`\partial c = ${setTeX(K, 1, d2, tea)}`} /></span></div>
			{#if again}
				<div class="line ok">
					<span class="lab">{t('again', 'دوباره')}</span>
					<span class="val">
						<TeX tex={String.raw`\partial\partial c = ${setTeX(K, 0, dd)}`} />
						<span class="note"
							>{#if d2.length === 0}{t('There is no edge left to take the boundary of.', 'یالی نمانده است که مرزش را بگیریم.')}
							{:else if isFa()}هر رأسِ \(\partial c\) به تعداد زوجی از یال‌های آن وصل است (عددهای طلایی)، پس چیزی باقی نمی‌ماند.
							{:else}Every vertex of \(\partial c\) touches an even number of its edges (the gold counts), so nothing survives.{/if}</span
						>
					</span>
				</div>
			{/if}
		{:else}
			<div class="line"><span class="lab">{t('chain', 'زنجیر')}</span><span class="val"><TeX tex={String.raw`c = ${setTeX(K, 1, c1, vio)}`} /></span></div>
			<div class="line"><span class="lab">{t('boundary', 'مرز')}</span><span class="val"><TeX tex={String.raw`\partial c = ${setTeX(K, 0, d1, tea)}`} /></span></div>
			<div class="line">
				<span class="lab"></span>
				<span class="val">
					{#if c1.length === 0}
						<span class="note">{t('Tap edges to build a 1-chain. Its boundary is its set of loose ends.', 'روی یال‌ها بزنید تا یک ۱-زنجیر بسازید. مرزِ آن مجموعهٔ سرهای آزادش است.')}</span>
					{:else if isCycle1}
						<span class="badge gold">{t('cycle', 'دور')}</span>
						{#if isBdry1}<span class="badge teal">{t('boundary', 'مرز')}</span><span class="note"
								>{t('No loose ends, and it is the rim of a set of filled triangles.', 'سرِ آزاد ندارد و لبهٔ مجموعه‌ای از مثلث‌های توپُر است.')}</span
							>
						{:else}<span class="note"
								>{t(
									'No loose ends, but no set of filled triangles has it as its rim: it goes around the empty triangle.',
									'سرِ آزاد ندارد، ولی لبهٔ هیچ مجموعه‌ای از مثلث‌های توپُر نیست: دور مثلثِ خالی می‌گردد.'
								)}</span
							>{/if}
					{:else}
						<span class="note">{t(`Loose ends at ${d1.length} vertices: not a cycle.`, `${num(d1.length)} سرِ آزاد دارد: دور نیست.`)}</span>
					{/if}
				</span>
			</div>
			{#if again}
				<div class="line ok">
					<span class="lab">{t('again', 'دوباره')}</span>
					<span class="val">
						<TeX tex={String.raw`\partial\partial c = 0`} />
						<span class="note">{t('A vertex has no faces, so the boundary of any 0-chain is 0.', isolateMath('رأس هیچ وجهی ندارد، پس مرزِ هر ۰-زنجیر صفر است.'))}</span>
					</span>
				</div>
			{/if}
		{/if}
	</div>

	<Controls>
		<Segmented
			bind:value={mode}
			onchange={() => (again = false)}
			label={t('Which chains', 'کدام زنجیرها')}
			options={[
				{ value: 'tri', label: t('2-chains: tap triangles', '۲-زنجیر: مثلث‌ها') },
				{ value: 'edge', label: t('1-chains: tap edges', '۱-زنجیر: یال‌ها') }
			]}
		/>
		<Button variant="gold" onclick={() => (again = !again)}>{again ? t('Hide it', 'پنهان کنید') : t('Take the boundary again', 'دوباره مرز بگیرید')}</Button>
		<Button variant="subtle" onclick={() => ((c2 = []), (c1 = []), (again = false))}>{t('Clear', 'پاک کردن')}</Button>
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.6rem;
	}
	.hole {
		fill: rgba(242, 141, 182, 0.05);
		stroke: rgba(242, 141, 182, 0.4);
		stroke-width: 1.3;
		stroke-dasharray: 4 5;
	}
	.empty {
		fill: rgba(242, 141, 182, 0.8) !important;
		font-family: var(--font-ui);
		font-size: 13px !important;
	}
	.count circle {
		fill: rgba(10, 14, 26, 0.92);
		stroke: var(--gold-bright);
		stroke-width: 1.4;
	}
	.count text {
		fill: var(--gold-bright) !important;
		font-family: var(--font-ui);
		font-size: 14px !important;
		font-weight: 700;
	}
	.readout {
		display: grid;
		align-content: start;
		gap: 0.35rem;
		padding: 0.5rem 1.2rem 0.85rem;
		min-height: 10rem;
	}
	.line {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
		font-size: 1rem;
		color: var(--ink-bright);
	}
	.val {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.1rem 0.7rem;
	}
	.lab {
		width: 5.6rem;
		flex: none;
		font-size: 0.72rem;
		letter-spacing: 0.06em;
		color: var(--ink-faint);
	}
	@container figure (max-width: 30rem) {
		.empty {
			font-size: 16px !important;
		}
		.count circle {
			r: 14px;
		}
		.count text {
			font-size: 17px !important;
		}
		.lab {
			width: 4.1rem;
		}
	}
	.note {
		font-size: 0.82rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	.ok .lab {
		color: var(--gold);
	}
	.badge {
		font-size: 0.68rem;
		font-weight: 650;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
	}
	.badge.gold {
		color: var(--gold-bright);
		background: color-mix(in srgb, var(--gold) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 50%, transparent);
	}
	.badge.teal {
		color: var(--teal);
		background: color-mix(in srgb, var(--teal) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--teal) 50%, transparent);
	}
</style>
