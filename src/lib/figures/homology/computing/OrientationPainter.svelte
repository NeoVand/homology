<script lang="ts">
	// Orient every triangle of the torus or the Klein bottle by hand. Edges
	// where neighbours clash glow rose: there ∂(Σ ±t) counts the edge twice.
	// On the torus every clash can be removed; on the Klein bottle one loop of
	// clashes always survives, and ∂(Σ ±t) = 2c with c a non-bounding loop.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import FlatComplex from '../homology-groups/FlatComplex.svelte';
	import { torusGrid, kleinGrid } from '../homology-groups/complexes';
	import { counterclockwise } from '../homology-groups/flat';
	import { chainTeX } from '../homology-groups/chains';
	import { Z2HomologyBasis } from '$lib/math/homology';
	import { mulberry32 } from '$lib/math/persistence';
	import { isFa, num, t as tr } from '$lib/i18n';
	import VertexDiscs from './VertexDiscs.svelte';
	import { conflicts, greedyOrient, conflictClass } from './orientation';

	const surfaces = {
		torus: torusGrid(),
		klein: kleinGrid()
	};
	const bases = Object.fromEntries(
		Object.entries(surfaces).map(([k, ex]) => [
			k,
			new Z2HomologyBasis(
				ex.K,
				1,
				ex.cycles!.map((c) => c.chain.flatMap((x, i) => (x ? [i] : [])))
			)
		])
	) as Record<'torus' | 'klein', Z2HomologyBasis>;

	let which = $state<'torus' | 'klein'>('klein');
	const ex = $derived(surfaces[which]);
	const noDots = $derived(new Set(ex.K.simplices[0].map((_, i) => i)));
	// start from a random-looking orientation so there is something to fix
	let seed = 11;
	function scrambled(e = ex) {
		const r = mulberry32(seed++);
		return counterclockwise(e.L).map((x) => (r() < 0.35 ? -x : x));
	}
	let eps = $state<number[]>(scrambled(surfaces.klein));

	const info = $derived(conflicts(ex.K, eps));
	const n = $derived(info.edges.length);
	const cls = $derived(conflictClass(bases[which], info.c));
	const isZero = $derived(!!cls && cls.every((x) => x === 0));

	function choose(v: 'torus' | 'klein') {
		which = v;
		eps = scrambled(surfaces[v]);
	}
	function flip(_k: string, i: number) {
		const next = eps.slice();
		next[i] = -next[i];
		eps = next;
	}
	const ccwAll = () => (eps = counterclockwise(ex.L));
	// grow a consistent orientation from every possible starting triangle and keep the best
	const align = () => {
		let best = eps;
		let bestN = Infinity;
		for (let s = 0; s < ex.K.count(2); s++) {
			const cand = greedyOrient(ex.K, eps, s);
			const m = conflicts(ex.K, cand).edges.length;
			if (m < bestN) [best, bestN] = [cand, m];
		}
		eps = best;
	};
	const scramble = () => (eps = scrambled());
</script>

<div class="op">
	<div class="top ui">
		<Segmented
			value={which}
			options={[
				{ value: 'torus', label: tr('Torus', 'چنبره') },
				{ value: 'klein', label: tr('Klein bottle', 'بطری کلاین') }
			]}
			onchange={choose}
			label={tr('Surface', 'سطح')}
		/>
		<div class="btns">
			<Button onclick={align}>{tr('Align neighbours', 'هم‌جهت کردنِ همسایه‌ها')}</Button>
			<Button onclick={ccwAll}>{tr('All anticlockwise', 'همه پادساعتگرد')}</Button>
			<Button onclick={scramble}>{tr('Scramble', 'به هم ریختن')}</Button>
		</div>
	</div>
	<div class="grid">
		<div class="pic">
			<Svg
				viewBox={ex.L.viewBox}
				maxHeight={390}
				label={which === 'torus'
					? tr('The torus grid with an orientation arrow in each triangle; clashing edges glow rose', 'شبکهٔ چنبره، با یک پیکانِ جهت در هر مثلث؛ یال‌های ناسازگار به رنگ صورتی می‌درخشند')
					: tr('The Klein bottle grid with an orientation arrow in each triangle; clashing edges glow rose', 'شبکهٔ بطری کلاین، با یک پیکانِ جهت در هر مثلث؛ یال‌های ناسازگار به رنگ صورتی می‌درخشند')}
			>
				<FlatComplex
					L={ex.L}
					triOrient={(i) => eps[i]}
					orientColor="var(--violet)"
					edgeCoef={(e) => info.c[e]}
					coefColor="var(--rose)"
					interactive={['tri']}
					onpick={flip}
					hiddenVerts={noDots}
					ariaName={which === 'torus' ? tr('torus', 'چنبره') : tr('Klein bottle', 'بطری کلاین')}
				/>
				<VertexDiscs L={ex.L} />
			</Svg>
		</div>
		<div class="side ui">
			<div class="count" class:good={n === 0}>
				<span class="n">{num(n)}</span>
				<span class="w">{tr(n === 1 ? 'clashing edge' : 'clashing edges', 'یالِ ناسازگار')}</span>
			</div>
			{#if n === 0}
				<p class="ok">
					{#if isFa()}
						جور شد! همهٔ یال‌ها خط می‌خورند، پس \(\sum \pm t\) یک ۲-دور است: \(H_2 \ne 0\).
					{:else}
						Coherent! Every edge cancels, so \(\sum \pm t\) is a 2-cycle: \(H_2 \ne 0\).
					{/if}
				</p>
			{:else}
				<p class="eq"><TeX tex={`\\partial\\big(\\textstyle\\sum \\pm t\\big) = 2c, \\quad c = ${chainTeX(ex.K, 1, info.c, { max: 4 })}`} /></p>
			{/if}
			<div class="cls" class:zero={isZero}>
				{#if isZero}
					<TeX tex="[c] = 0" /> <span>{tr('the clashes can all be removed by flipping triangles', 'با برعکس کردنِ مثلث‌ها می‌شود همهٔ ناسازگاری‌ها را از بین برد')}</span>
				{:else}
					<TeX tex="[c] = [a] \ne 0,\quad 2[c] = 0" />
					<span>{tr('no sequence of flips removes every clash', 'مثلث‌ها را هر جور هم که برعکس کنید، همهٔ ناسازگاری‌ها از بین نمی‌روند')}</span>
				{/if}
			</div>
			<p class="hint">
				{#if isFa()}
					روی هر مثلث بزنید تا پیکانش برعکس شود. مثلثِ \(t\) که برعکس شود، \(c\) به اندازهٔ \(\pm\partial t\) عوض می‌شود، که مرز است؛ پس ردهٔ
					\([c]\) هیچ‌وقت عوض نمی‌شود.
				{:else}
					Click a triangle to reverse its arrow. Flipping a triangle \(t\) changes \(c\) by \(\pm\partial t\), a boundary, so the class
					\([c]\) never changes.
				{/if}
			</p>
		</div>
	</div>
</div>

<style>
	.op {
		padding: 0.8rem 1.1rem 1rem;
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1rem;
		justify-content: space-between;
		margin-bottom: 0.4rem;
	}
	.btns {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: 0.6rem 1.3rem;
		align-items: center;
	}
	.side {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		min-height: 17rem;
		font-size: 0.86rem;
		color: var(--ink);
	}
	@container figure (max-width: 40rem) {
		.op {
			padding: 0.6rem 0.6rem 0.8rem;
		}
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.count {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
	}
	.count .n {
		font-family: var(--font-display);
		font-size: 2.3rem;
		line-height: 1;
		color: var(--rose);
	}
	.count.good .n {
		color: var(--green);
	}
	.count .w {
		font-size: 0.78rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	:global(html[lang='fa']) .count .w {
		letter-spacing: 0;
		font-size: 0.88rem;
	}
	.ok {
		margin: 0;
		color: var(--green);
		font-size: 0.95rem;
	}
	.eq {
		margin: 0;
		font-size: 0.95rem;
		overflow-x: auto;
	}
	.cls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 0.6rem;
		align-items: baseline;
		padding: 0.55rem 0.75rem;
		border-radius: 9px;
		border: 1px solid rgba(242, 141, 182, 0.45);
		background: rgba(242, 141, 182, 0.07);
		font-size: 0.86rem;
	}
	.cls.zero {
		border-color: rgba(132, 217, 162, 0.45);
		background: rgba(132, 217, 162, 0.06);
	}
	.cls span {
		color: var(--ink-dim);
	}
	.hint {
		margin: 0;
		font-size: 0.8rem;
		line-height: 1.6;
		color: var(--ink-faint);
	}
</style>
