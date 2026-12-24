<script lang="ts">
	// Figure: orientations. Reorder the vertices of an edge or a triangle; an even
	// number of swaps keeps the direction, an odd number reverses it. The six orders
	// of the triangle stand in two groups, and every swap crosses from one to the other.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { permutationParity } from './data';

	let edge = $state([0, 1]);
	let tri = $state([0, 1, 2]);
	let swaps = $state(0);

	type P = [number, number];
	const EV: P[] = [
		[45, 178],
		[215, 98]
	];
	const TV: P[] = [
		[45, 215],
		[275, 215],
		[160, 32]
	];
	const cen: P = [(TV[0][0] + TV[1][0] + TV[2][0]) / 3, (TV[0][1] + TV[1][1] + TV[2][1]) / 3];

	function chevron(a: P, b: P, size = 8) {
		const mx = (a[0] + b[0]) / 2;
		const my = (a[1] + b[1]) / 2;
		const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const ux = (b[0] - a[0]) / L;
		const uy = (b[1] - a[1]) / L;
		return `M ${mx - ux * size - uy * size * 0.8} ${my - uy * size + ux * size * 0.8} L ${mx + ux * size * 0.4} ${my + uy * size * 0.4} L ${mx - ux * size + uy * size * 0.8} ${my - uy * size - ux * size * 0.8}`;
	}
	const even = $derived(permutationParity(tri) === 0);
	const orders = {
		even: [
			[0, 1, 2],
			[1, 2, 0],
			[2, 0, 1]
		],
		odd: [
			[1, 0, 2],
			[0, 2, 1],
			[2, 1, 0]
		]
	};
	// the turning arrow: 250° of a circle with a solid head (on screen the order 0 → 1 → 2 runs anticlockwise)
	const r = 40;
	const turn = $derived.by(() => {
		const at = (deg: number, rad = r): P => [cen[0] + rad * Math.cos((deg * Math.PI) / 180), cen[1] - rad * Math.sin((deg * Math.PI) / 180)];
		const s = even ? 1 : -1;
		const [a0, a1] = [90 - s * 125, 90 + s * 115];
		const [x0, y0] = at(a0);
		const [x1, y1] = at(a1);
		const tip = at(a1 + s * 24);
		return {
			arc: `M ${x0} ${y0} A ${r} ${r} 0 1 ${even ? 0 : 1} ${x1} ${y1}`,
			head: [at(a1, r + 9), tip, at(a1, r - 9)].map((p) => p.join(',')).join(' ')
		};
	});
	// a bead walks round the triangle in the order given
	const tour = $derived('M ' + tri.map((i) => TV[i].join(' ')).join(' L ') + ' Z');

	function swapTri(i: number, j: number) {
		const o = [...tri];
		[o[i], o[j]] = [o[j], o[i]];
		tri = o;
		swaps += 1;
	}
	const list = (o: number[]) => `[${o.map((v) => `v_${v}`).join(',')}]`;
</script>

<div class="wrap">
	<div class="panels">
		<Svg viewBox="0 30 260 240" maxHeight={290} label={t('An oriented edge; the arrow follows the order of its vertices', 'یالی جهت‌دار؛ پیکان از ترتیب رأس‌ها پیروی می‌کند')}>
			<line x1={EV[0][0]} y1={EV[0][1]} x2={EV[1][0]} y2={EV[1][1]} class="e" />
			<path d={chevron(EV[edge[0]], EV[edge[1]], 12)} class="chev" class:violet={edge[0] === 1} />
			{#each EV as v, i (i)}
				<circle cx={v[0]} cy={v[1]} r="7" class="v" />
				<SvgTeX x={v[0] + (i === 0 ? -6 : 8)} y={v[1] + (i === 0 ? 26 : -24)} tex={`v_${i}`} size={18} w={40} h={28} />
			{/each}
			<SvgTeX x={130} y={245} tex={list(edge)} size={19} color={edge[0] === 0 ? 'var(--gold-bright)' : 'var(--violet)'} w={160} h={30} />
		</Svg>
		<Svg viewBox="0 0 320 270" maxHeight={300} label={t('An oriented triangle; the arrows follow the order of its vertices', 'مثلثی جهت‌دار؛ پیکان‌ها از ترتیب رأس‌ها پیروی می‌کنند')}>
			<polygon points={TV.map((p) => p.join(',')).join(' ')} class="t" class:cw={!even} />
			{#each [0, 1, 2] as k (k)}
				{@const a = TV[tri[k]]}
				{@const b = TV[tri[(k + 1) % 3]]}
				<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="e" />
				<path d={chevron(a, b, 10)} class="chev" class:violet={!even} />
			{/each}
			<path d={turn.arc} class="arc" class:violet={!even} />
			<polygon points={turn.head} class="head" class:violet={!even} />
			{#key tour}
				<circle r="5" class="walker"><animateMotion path={tour} dur="5s" repeatCount="indefinite" /></circle>
			{/key}
			{#each TV as v, i (i)}
				<circle cx={v[0]} cy={v[1]} r="7" class="v" />
				<SvgTeX x={v[0] + (i === 0 ? -18 : i === 1 ? 18 : 0)} y={v[1] + (i === 2 ? -22 : 20)} tex={`v_${i}`} size={18} w={40} h={28} />
			{/each}
			<SvgTeX x={160} y={252} tex={list(tri)} size={19} color={even ? 'var(--gold-bright)' : 'var(--violet)'} w={200} h={30} />
		</Svg>
		<div class="classes ui">
			{#each [true, false] as g (g)}
				<div class="class" class:on={even === g} class:odd={!g}>
					<span class="head-l">{g ? t('anticlockwise', 'پادساعتگرد') : t('clockwise', 'ساعتگرد')}</span>
					{#each g ? orders.even : orders.odd as o (o.join())}
						<span class="order" class:now={o.join() === tri.join()}><TeX tex={list(o)} /></span>
					{/each}
				</div>
			{/each}
		</div>
	</div>
	<div class="readout ui" aria-live="polite">
		{#if isFa()}
			<div>
				{#if edge[0] === 0}
					یال: <TeX tex="[v_0,v_1]" /> از <TeX tex="v_0" /> به <TeX tex="v_1" /> می‌رود.
				{:else}
					یال: <TeX tex="[v_1,v_0]" /> در جهت عکس می‌رود، پس می‌نویسیم <TeX tex="[v_1,v_0] = -[v_0,v_1]" />.
				{/if}
			</div>
			<div>
				مثلث: تا اینجا {num(swaps)} جابه‌جایی. <TeX tex={list(tri)} /> با تعداد {even ? 'زوجی' : 'فردی'} جابه‌جایی از <TeX tex="[v_0,v_1,v_2]" /> به دست می‌آید:
				<span class:gold={even} class:violet={!even}>{even ? 'همان جهت' : 'جهت عکس'}</span>.
			</div>
		{:else}
			<div>
				{#if edge[0] === 0}
					Edge: <TeX tex="[v_0,v_1]" /> points from <TeX tex="v_0" /> to <TeX tex="v_1" />.
				{:else}
					Edge: <TeX tex="[v_1,v_0]" /> points the other way, so we write <TeX tex="[v_1,v_0] = -[v_0,v_1]" />.
				{/if}
			</div>
			<div>
				Triangle: {swaps} {swaps === 1 ? 'swap' : 'swaps'} so far. <TeX tex={list(tri)} /> is an {even ? 'even' : 'odd'} number of swaps away from
				<TeX tex="[v_0,v_1,v_2]" />: <span class:gold={even} class:violet={!even}>{even ? 'the same orientation' : 'the opposite orientation'}</span>.
			</div>
		{/if}
	</div>
</div>
<div class="bar ui">
	<div class="group">
		<span class="who">{t('Edge', 'یال')}</span>
		<Button variant="ghost" onclick={() => (edge = [edge[1], edge[0]])}>{t('swap the ends', 'جابه‌جایی دو سر')}</Button>
	</div>
	<div class="group">
		<span class="who">{t('Triangle', 'مثلث')}</span>
		<Button variant="ghost" onclick={() => swapTri(0, 1)}>{t('swap 1st and 2nd', 'جابه‌جایی اولی و دومی')}</Button>
		<Button variant="ghost" onclick={() => swapTri(1, 2)}>{t('swap 2nd and 3rd', 'جابه‌جایی دومی و سومی')}</Button>
		<Button
			variant="ghost"
			onclick={() => {
				tri = [tri[1], tri[2], tri[0]];
				swaps += 2;
			}}>{t('rotate (two swaps)', 'چرخاندن (دو جابه‌جایی)')}</Button
		>
	</div>
</div>

<style>
	.wrap {
		padding: 0.8rem 0.8rem 0;
	}
	.panels {
		display: grid;
		grid-template-columns: minmax(0, 0.72fr) minmax(0, 1fr) auto;
		align-items: center;
		gap: 0.6rem;
	}
	.e {
		stroke: rgba(235, 229, 213, 0.7);
		stroke-width: 2.2;
		stroke-linecap: round;
	}
	.t {
		fill: rgba(242, 208, 143, 0.1);
		transition: fill 0.4s;
	}
	.t.cw {
		fill: rgba(164, 147, 255, 0.14);
	}
	.v {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.5;
	}
	.chev {
		fill: none;
		stroke-width: 2.8;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke: var(--gold-bright);
	}
	.arc {
		fill: none;
		stroke-width: 3;
		stroke: var(--gold-bright);
	}
	.head {
		fill: var(--gold-bright);
	}
	.chev.violet,
	.arc.violet {
		stroke: var(--violet);
	}
	.head.violet {
		fill: var(--violet);
	}
	.walker {
		fill: var(--ink-bright);
		filter: url(#glow);
	}
	@media (prefers-reduced-motion: reduce) {
		.walker {
			display: none;
		}
	}
	.classes {
		display: grid;
		gap: 0.5rem;
	}
	.class {
		display: grid;
		justify-items: center;
		gap: 0.1rem;
		padding: 0.4rem 0.7rem 0.5rem;
		border: 1px solid var(--line-faint);
		border-radius: 10px;
		font-size: 0.86rem;
		color: var(--ink-faint);
		transition: all 0.3s var(--ease);
	}
	.class.on {
		border-color: rgba(242, 208, 143, 0.5);
		background: rgba(242, 208, 143, 0.06);
		color: var(--ink-dim);
	}
	.class.odd.on {
		border-color: rgba(164, 147, 255, 0.55);
		background: rgba(164, 147, 255, 0.08);
	}
	.head-l {
		font-size: 0.72rem;
		letter-spacing: 0.04em;
	}
	.order {
		padding: 0.05rem 0.5rem;
		border-radius: 7px;
	}
	.order.now {
		color: var(--gold-pale);
		background: color-mix(in srgb, var(--gold) 22%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 75%, transparent);
	}
	.odd .order.now {
		background: var(--violet);
	}
	.readout {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.3rem 1.2rem 0.8rem;
		font-size: 0.84rem;
		color: var(--ink-dim);
		line-height: 1.6;
	}
	.gold {
		color: var(--gold-bright);
	}
	.violet {
		color: var(--violet);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.6rem;
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.group {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.who {
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	@container figure (max-width: 46rem) {
		.panels {
			grid-template-columns: minmax(0, 0.72fr) minmax(0, 1fr);
		}
		.classes {
			grid-column: 1 / -1;
			grid-template-columns: 1fr 1fr;
		}
	}
	@container figure (max-width: 30rem) {
		.panels {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
