<script lang="ts">
	// Figure: the Hodge decomposition of an edge flow on a complex with holes:
	// flow = gradient + curl + harmonic, computed by least squares. The harmonic
	// part lives in a space of dimension b₁, one dimension per hole.
	import { isFa, t, num } from '$lib/i18n';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import FlowPanel from './FlowPanel.svelte';
	import { hodgeDecompose } from '$lib/math/hodge';
	import { mulberry32 } from '$lib/math/persistence';
	import { annulus, fence, twoHoles, type Planar } from './complexes';
	import { apportion } from './hodgerank';

	type Shape = 'annulus' | 'two';
	type Preset = 'mixed' | 'uphill' | 'vortex' | 'swirl' | 'fence' | 'random';

	interface Setting {
		P: Planar;
		pos: [number, number][];
		vb: string;
		/** a loop of vertices round each hole, clockwise on the screen */
		loops: number[][];
	}
	const settings: Record<Shape, Setting> = {
		annulus: (() => {
			const P = annulus(10, 0, 0, 0.45, 1);
			return {
				P,
				pos: P.pos.map(([x, y]) => [150 + 128 * x, 150 + 128 * y] as [number, number]),
				vb: '10 14 280 272',
				loops: [Array.from({ length: 10 }, (_, i) => i)]
			};
		})(),
		two: (() => {
			const P = twoHoles();
			const id = (i: number, j: number) => j * 7 + i;
			return {
				P,
				pos: P.pos.map(([x, y]) => [20 + 52 * x, 20 + 52 * y] as [number, number]),
				vb: '8 8 336 180',
				loops: [
					[id(1, 1), id(2, 1), id(2, 2), id(1, 2)],
					[id(4, 1), id(5, 1), id(5, 2), id(4, 2)]
				]
			};
		})()
	};

	function makeFlow(shape: Shape, kind: Preset): number[] {
		const P = settings[shape].P;
		const K = P.K;
		const edges = K.simplices[1];
		const swirl = edges.map(([a, b]) => {
			let s = 0;
			for (const c of P.holes) {
				const mx = (P.pos[a][0] + P.pos[b][0]) / 2 - c[0];
				const my = (P.pos[a][1] + P.pos[b][1]) / 2 - c[1];
				const r2 = mx * mx + my * my || 1;
				const dx = P.pos[b][0] - P.pos[a][0];
				const dy = P.pos[b][1] - P.pos[a][1];
				s += (-my * dx + mx * dy) / r2; // a discrete dθ around each hole
			}
			return s;
		});
		const h = P.pos.map(([x, y]) => 0.9 * x - 0.5 * y); // a height function, highest at the top right
		const grad = edges.map(([a, b]) => h[b] - h[a]);
		const vort = new Array<number>(edges.length).fill(0);
		const tri = K.simplices[2][shape === 'annulus' ? 3 : 7];
		K.boundaryColumns(2)[K.indexOf(tri)].forEach((s, e) => (vort[e] += s));
		const rnd = mulberry32(5);
		const flow =
			kind === 'swirl'
				? swirl
				: kind === 'uphill'
					? grad
					: kind === 'vortex'
						? vort
						: kind === 'fence'
							? fence(P)
							: kind === 'random'
								? edges.map(() => rnd() * 2 - 1)
								: swirl.map((x, i) => x + 0.7 * grad[i] + 0.9 * vort[i]);
		return flow.map((x) => Math.round(x * 100) / 100);
	}

	let shape = $state<Shape>('annulus');
	let preset = $state<Preset>('mixed');
	let step = $state(1);
	let flow = $state<number[]>(makeFlow('annulus', 'mixed'));
	const load = () => (flow = makeFlow(shape, preset));

	const S = $derived(settings[shape]);
	const K = $derived(S.P.K);
	const parts = $derived(flow.length === K.count(1) ? hodgeDecompose(K, flow) : null);
	const scale = $derived(Math.max(1e-6, ...flow.map(Math.abs)));
	const sq = (v: number[]) => v.reduce((a, x) => a + x * x, 0);
	const E = $derived(
		parts
			? { total: sq(flow), g: sq(parts.gradient), c: sq(parts.curl), h: sq(parts.harmonic) }
			: { total: 0, g: 0, c: 0, h: 0 }
	);
	const b1 = $derived(S.loops.length);

	function loopSum(v: number[], cyc: number[]) {
		let s = 0;
		for (let k = 0; k < cyc.length; k++) {
			const a = cyc[k];
			const b = cyc[(k + 1) % cyc.length];
			s += (a < b ? 1 : -1) * v[K.indexOf([a, b])];
		}
		return s;
	}
	const circ = $derived(parts ? S.loops.map((c) => loopSum(parts.harmonic, c)) : []);
	const fmt = (x: number) => (Math.abs(x) < 0.005 ? '0' : x.toFixed(2).replace('-', '−'));

	function bump(i: number) {
		flow = flow.map((x, k) => (k === i ? Math.round((x + step) * 100) / 100 : x));
	}
	const pct = (x: number) => (E.total > 1e-12 ? (100 * x) / E.total : 0);
	// the three energies to two decimals, rounded so that they add up to the total shown
	const shown = $derived(apportion([E.g, E.c, E.h], Math.round(100 * E.total)).map((x) => x / 100));
</script>

<div class="hodge">
	{#if parts}
		<div class="plates" class:wide={shape === 'two'}>
			<FlowPanel
				{K}
				pos={S.pos}
				{flow}
				{scale}
				viewBox={S.vb}
				title={t('the flow', 'جریان')}
				sym="X"
				color="#f2d08f"
				interactive
				onedge={bump}
				maxHeight={shape === 'two' ? 300 : 440}
				label={t('The flow on the edges; click an edge to change its number', 'جریانِ روی یال‌ها؛ روی هر یال که بزنید، عددش عوض می‌شود')}
			/>
			<div class="parts">
				<FlowPanel
					{K}
					pos={S.pos}
					flow={parts.gradient}
					{scale}
					potential={parts.potential}
					viewBox={S.vb}
					sign="="
					title={t('gradient', 'گرادیان')}
					sym={'\\delta_0 f'}
					color="#5fd6cf"
					maxHeight={190}
					label={t('The gradient part; the colour of a vertex shows its height', 'بخش گرادیان؛ رنگِ هر رأس ارتفاعش را نشان می‌دهد')}
				/>
				<FlowPanel
					{K}
					pos={S.pos}
					flow={parts.curl}
					{scale}
					circulation={parts.circulation}
					viewBox={S.vb}
					sign="+"
					title={t('curl', 'کرل')}
					sym={'\\delta_1^{\\mathsf T}\\varphi'}
					color="#a493ff"
					maxHeight={190}
					label={t('The curl part; the triangles that the flow turns round are shaded', 'بخش کرل؛ مثلث‌هایی که جریان دورشان می‌چرخد رنگی‌اند')}
				/>
				<FlowPanel
					{K}
					pos={S.pos}
					flow={parts.harmonic}
					{scale}
					viewBox={S.vb}
					sign="+"
					title={t('harmonic', 'همساز')}
					sym="h"
					color="#f28db6"
					maxHeight={190}
					label={t('The harmonic part, which circulates round the holes', 'بخش همساز، که دورِ حفره‌ها می‌چرخد')}
				/>
			</div>
		</div>

		<div class="energy ui">
			<div
				class="bar"
				role="img"
				aria-label={t(
					`Energy split: gradient ${pct(E.g).toFixed(0)} percent, curl ${pct(E.c).toFixed(0)} percent, harmonic ${pct(E.h).toFixed(0)} percent`,
					`سهم انرژی: گرادیان ${num(Math.round(pct(E.g)))} درصد، کرل ${num(Math.round(pct(E.c)))} درصد، همساز ${num(Math.round(pct(E.h)))} درصد`
				)}
			>
				<span class="seg g" style="width:{pct(E.g)}%"></span>
				<span class="seg c" style="width:{pct(E.c)}%"></span>
				<span class="seg h" style="width:{pct(E.h)}%"></span>
			</div>
			<div class="eq">
				<TeX tex={`\\|X\\|^2 = ${fmt(E.total)} \\;=\\; \\textcolor{#5fd6cf}{${fmt(shown[0])}} + \\textcolor{#a493ff}{${fmt(shown[1])}} + \\textcolor{#f28db6}{${fmt(shown[2])}}`} />
			</div>
			<div class="facts">
				{#if isFa()}
					<span>بُعدِ فضای جریان‌های همساز: <TeX tex={`b_1 = ${b1}`} /></span>
					<span>جمعِ بخش همساز در یک بار دور زدنِ {circ.length > 1 ? 'هر حفره' : 'حفره'}: <b dir="ltr">{circ.map(fmt).join(' , ')}</b></span>
				{:else}
					<span>harmonic flows form a space of dimension <TeX tex={`b_1 = ${b1}`} /></span>
					<span>total of the harmonic part once around {circ.length > 1 ? 'each hole' : 'the hole'}: <b>{circ.map(fmt).join(', ')}</b></span>
				{/if}
			</div>
		</div>
	{/if}

	<Controls>
		<Segmented
			bind:value={shape}
			onchange={load}
			label={t('Complex', 'همبافت')}
			options={[
				{ value: 'annulus', label: t('annulus', 'تاج دایره') },
				{ value: 'two', label: t('two holes', 'دو حفره') }
			]}
		/>
		<Segmented
			bind:value={preset}
			onchange={load}
			label={t('Starting flow', 'جریانِ شروع')}
			options={[
				{ value: 'mixed', label: t('mixture', 'مخلوط') },
				{ value: 'uphill', label: t('uphill', 'سربالا') },
				{ value: 'vortex', label: t('whirl', 'گرداب') },
				{ value: 'swirl', label: t('round the hole', 'دورِ حفره') },
				{ value: 'fence', label: t('fence', 'پرچین') },
				{ value: 'random', label: t('random', 'تصادفی') }
			]}
		/>
		<Segmented
			bind:value={step}
			label={t('What a click on an edge does', 'هر کلیک روی یال چه کار می‌کند')}
			options={[
				{ value: 1, label: t('click adds 1', 'کلیک: یکی بیشتر') },
				{ value: -1, label: t('click takes 1', 'کلیک: یکی کمتر') }
			]}
		/>
		<Button variant="subtle" onclick={() => (flow = flow.map(() => 0))}>{t('Clear', 'پاک کن')}</Button>
	</Controls>
</div>

<style>
	.hodge {
		padding-top: 0.8rem;
	}
	.plates {
		display: grid;
		grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr);
		gap: 0.8rem 1.2rem;
		padding: 0 1.1rem;
		align-items: center;
	}
	.parts {
		display: grid;
		gap: 0.6rem;
	}
	/* a broad complex: the flow above, its three parts in a row below */
	.plates.wide {
		grid-template-columns: minmax(0, 1fr);
	}
	.wide .parts {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	@container figure (max-width: 38rem) {
		.plates {
			grid-template-columns: minmax(0, 1fr);
			padding: 0 0.7rem;
		}
		.parts {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 0.4rem;
		}
	}
	.energy {
		padding: 0.7rem 1.2rem 0.7rem;
		display: grid;
		gap: 0.35rem;
		justify-items: center;
	}
	.bar {
		display: flex;
		direction: ltr;
		width: min(100%, 34rem);
		height: 10px;
		border-radius: 6px;
		overflow: hidden;
		background: rgba(255, 255, 255, 0.06);
	}
	.seg {
		height: 100%;
		transition: width 0.4s var(--ease);
	}
	.seg.g {
		background: #5fd6cf;
	}
	.seg.c {
		background: #a493ff;
	}
	.seg.h {
		background: #f28db6;
	}
	.eq {
		font-size: 0.95rem;
	}
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.4rem;
		justify-content: center;
		text-align: center;
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
	.facts b {
		color: var(--rose);
	}
</style>
