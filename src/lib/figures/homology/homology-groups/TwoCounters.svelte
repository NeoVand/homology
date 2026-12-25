<script lang="ts">
	// Why a and b on the torus are independent: a cycle is pushed across
	// triangles and wanders all over the grid, while two counters, one at each
	// gate, never change.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { ResetIcon, ShuffleIcon, UndoIcon } from '$lib/icons';
	import { num, t } from '$lib/i18n';
	import { mulberry32 } from '$lib/math/persistence';
	import { addChains, loopChain, zeroChain, type Chain } from './chains';
	import { gridSpec, torusGrid } from './complexes';
	import { buildFlat } from './flat';
	import FlatComplex from './FlatComplex.svelte';
	import { passes, readings, sumTeX, total } from './gates';
	import { push, triBoundary } from './homologous';

	const { K } = torusGrid();
	const S = 92;
	const L = buildFlat(K, { tris: gridSpec('torus') }, { scale: S, pad: 46 });
	const ccw = new Map(L.tris.map((d) => [d.t, d.screen]));
	// the gates stand a little apart, so that the corner diagonal meets them at two places
	const GX = 2.68;
	const GY = 2.32;
	const phi = passes(L, 0, GX);
	const psi = passes(L, 1, GY);

	const a = loopChain(K, [0, 1, 2]);
	const b = loopChain(K, [0, 3, 6]);
	const starts: Record<string, Chain> = { a, b, ab: addChains(a, b), rim: loopChain(K, [2, 0, 3]) };

	let start = $state('a');
	let z = $state<Chain>(a.slice());
	let c = $state<Chain>(zeroChain(K, 2));
	let past = $state<{ z: Chain; c: Chain }[]>([]);
	let pulseTri = $state<number | null>(null);
	let pulseKey = $state(0);

	function reset(id = start) {
		start = id;
		z = starts[id].slice();
		c = zeroChain(K, 2);
		past = [];
		pulseTri = null;
	}
	function pick(_kind: string, tri: number) {
		past = [...past, { z, c }];
		const r = push(K, { z, c }, tri, (ccw.get(tri) ?? 1) as 1 | -1);
		z = r.z;
		c = r.c;
		pulseTri = tri;
		pulseKey++;
	}
	function undo() {
		const h = past.at(-1);
		if (!h) return;
		z = h.z;
		c = h.c;
		past = past.slice(0, -1);
		pulseTri = null;
	}
	let seed = 11;
	function wander() {
		const rnd = mulberry32(seed++);
		for (let n = 0; n < 5; n++) {
			const all = K.simplices[2].map((_, i) => i);
			const near = all.filter((i) => c[i] === 0 && triBoundary(K, i).some((x, e) => x && z[e]));
			const pool = near.length ? near : all;
			pick('tri', pool[Math.floor(rnd() * pool.length)]);
		}
	}

	const counters = $derived([
		{ id: 'phi', name: '\\varphi', at: phi, xs: readings(phi, z), color: 'var(--teal)' },
		{ id: 'psi', name: '\\psi', at: psi, xs: readings(psi, z), color: 'var(--rose)' }
	]);
	const x = (v: number) => v * S;
	const y = (v: number) => -v * S;
	const signed = (n: number) => (n < 0 ? '−' : '+') + Math.abs(n);
</script>

<div class="tc">
	<div class="pic">
		<Svg
			viewBox={L.viewBox}
			maxHeight={430}
			label={t(
				'The three by three grid of the torus with a gold cycle on its edges, and two dashed gates: one upright, in the last column of squares, one level, in the last row. Tap a triangle to push the cycle across it.',
				'شبکهٔ سه‌درسهٔ چنبره با دوری طلایی روی یال‌هایش و دو دروازهٔ خط‌چین: یکی عمودی در ستونِ آخرِ مربع‌ها و یکی افقی در سطرِ آخر. روی هر مثلثی بزنید تا دور از رویش رد شود.'
			)}
		>
			<FlatComplex
				{L}
				edgeCoef={(e) => z[e]}
				triFill={(i) => (c[i] ? 'var(--violet)' : null)}
				triOpacity={(i) => Math.min(0.5, 0.12 + 0.12 * Math.abs(c[i]))}
				interactive={['tri']}
				onpick={pick}
				{pulseTri}
				{pulseKey}
				ariaName={t('torus grid', 'شبکهٔ چنبره')}
			/>
			<g class="gates">
				<line x1={x(GX)} y1={y(-0.2)} x2={x(GX)} y2={y(3.2)} style="stroke:var(--teal)" />
				<line x1={x(-0.2)} y1={y(GY)} x2={x(3.2)} y2={y(GY)} style="stroke:var(--rose)" />
				{#each counters as k (k.id)}
					{#each k.at as p (`${p.e},${p.copy}`)}
						{#if z[p.e]}
							<g class="chip" class:copy={p.copy} style="--c:{k.color}">
								<circle cx={x(p.at[0])} cy={y(p.at[1])} r="12.5" />
								<text x={x(p.at[0])} y={y(p.at[1]) + 4.6}>{signed(p.sign * z[p.e])}</text>
							</g>
						{/if}
					{/each}
				{/each}
			</g>
			<SvgTeX x={x(GX)} y={y(3.36)} tex={'\\varphi'} size={19} color="var(--teal)" w={30} h={28} />
			<SvgTeX x={x(3.36)} y={y(GY)} tex={'\\psi'} size={19} color="var(--rose)" w={30} h={28} />
		</Svg>
	</div>
	<div class="side ui">
		{#each counters as k (k.id)}
			<div class="counter" style="--c:{k.color}">
				<span class="what">{k.id === 'phi' ? t('to the right, minus to the left', 'رو به راست، منهای رو به چپ') : t('upwards, minus downwards', 'رو به بالا، منهای رو به پایین')}</span>
				<span class="sum" aria-live="polite"><TeX tex={`${k.name}(z) = ${sumTeX(k.xs)}`} /></span>
			</div>
		{/each}
		<p class="last">
			{#if past.length === 0}
				{t('Tap a triangle, or several, and watch the two numbers.', 'روی یک مثلث بزنید، یا روی چند تا، و حواستان به این دو عدد باشد.')}
			{:else}
				{t(
					`${past.length === 1 ? 'One triangle’s rim' : `${past.length} rims`} added. The walk has changed, the two totals have not.`,
					`${past.length === 1 ? 'لبهٔ یک مثلث' : `${num(past.length)} لبه`} اضافه شد. مسیر عوض شد، ولی حاصلِ این دو جمع همان است که بود.`
				)}
			{/if}
		</p>
		<Segmented
			value={start}
			onchange={(v) => reset(v)}
			label={t('Start from', 'شروع از')}
			options={[
				{ value: 'a', label: 'a' },
				{ value: 'b', label: 'b' },
				{ value: 'ab', label: 'a + b' },
				{ value: 'rim', label: t('one rim', 'یک لبه') }
			]}
		/>
		<div class="row">
			<Button onclick={wander} icon={ShuffleIcon}>{t('Five pushes', 'پنج حرکت')}</Button>
			<Button onclick={undo} disabled={!past.length} icon={UndoIcon}>{t('Undo', 'یک قدم عقب')}</Button>
			<Button onclick={() => reset()} icon={ResetIcon}>{t('Reset', 'از نو')}</Button>
		</div>
	</div>
</div>

<style>
	.tc {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 0.5rem 1.2rem;
		padding: 0.6rem 1.1rem 1.1rem;
		align-items: center;
	}
	@container figure (max-width: 46rem) {
		.tc {
			grid-template-columns: minmax(0, 1fr);
			padding: 0.4rem 0.7rem 0.9rem;
		}
	}
	.gates {
		pointer-events: none;
	}
	.gates line {
		stroke-width: 2.4;
		stroke-dasharray: 7 6;
		stroke-linecap: round;
		opacity: 0.8;
	}
	.chip circle {
		fill: var(--panel-solid);
		stroke: var(--c);
		stroke-width: 2;
	}
	.chip text {
		font-family: var(--font-ui);
		font-weight: 700;
		font-size: 13px;
		text-anchor: middle;
		fill: var(--ink-bright);
		direction: ltr;
	}
	.copy {
		opacity: 0.4;
	}
	.side {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.counter {
		display: grid;
		gap: 0.2rem;
		padding: 0.6rem 0.95rem;
		border-radius: 12px;
		border: 1px solid var(--line);
		border-inline-start: 3px solid var(--c);
	}
	.sum {
		font-size: 1.2rem;
		color: var(--ink-bright);
	}
	.last {
		margin: 0;
		min-height: 2.9rem;
		line-height: 1.5;
		color: var(--ink);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}
</style>
