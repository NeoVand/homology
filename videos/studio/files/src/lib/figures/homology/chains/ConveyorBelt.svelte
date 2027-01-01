<script lang="ts">
	// Figure 3.2.7 — a chain complex as a conveyor belt
	//     C₂ → C₁ → C₀ → 0,
	// drawn with its actual elements: every tile is one chain, mod 2, of the
	// "house" of Figure 3.2.6. All 4 chains of C₂ and all 8 cycles of C₁ are
	// there, with a few samples of the rest. The boundaries B (teal: what ∂
	// produces) sit inside the cycles Z (gold: what the next ∂ sends to 0); what
	// is left over (rose) are the cycles around the hole. Tapping a tile sends it
	// down the belt. On narrow screens the belt runs from top to bottom.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, isolateMath, t } from '$lib/i18n';
	import { onDestroy } from 'svelte';
	import { belt, chainKey, house, houseBoundary, setTeX, type Chain, type Pt } from './chains';

	let step = $state(0);
	const labels = $derived(
		isFa()
			? ['گروه‌های زنجیرها', 'مرزها: هرچه ∂₂ می‌سازد', 'دورها: هرچه ∂₁ صفر می‌کند', '∂∂ = 0: هر مرزی دور است', 'فاصلهٔ بینشان'].map(isolateMath)
			: ['the chain groups', 'boundaries: what ∂₂ produces', 'cycles: what ∂₁ sends to 0', '∂∂ = 0: boundaries are cycles', 'the gap between them']
	);

	let width = $state(800);
	const vert = $derived(width < 560);

	// ── where everything stands ──────────────────────────────────────────────
	const TW = 58;
	const TH = 70;
	interface Box {
		x: number;
		y: number;
		w: number;
		h: number;
	}
	/** the centres of n tiles in a row */
	const row = (cx: number, y: number, n: number, gap = 70): Pt[] => Array.from({ length: n }, (_, i) => [cx + (i - (n - 1) / 2) * gap, y]);
	const L = $derived.by(() => {
		if (vert) {
			const cx = 178;
			return {
				view: '0 6 356 824',
				boxes: [
					{ x: 28, y: 44, w: 300, h: 92 },
					{ x: 28, y: 214, w: 300, h: 290 },
					{ x: 28, y: 582, w: 300, h: 190 }
				] as Box[],
				z1: { x: 35, y: 302, w: 286, h: 194 } as Box,
				b1: { x: 40, y: 324, w: 276, h: 80 } as Box,
				b0: { x: 35, y: 610, w: 286, h: 80 } as Box,
				c2: row(cx, 92, 4, 68),
				open: row(cx, 256, 3, 68),
				b: row(cx, 364, 4, 68),
				rest: row(cx, 450, 4, 68),
				c0: row(cx, 650, 4, 68),
				odd: [cx, 731] as Pt,
				names: [
					[178, 24],
					[178, 190],
					[178, 560]
				] as Pt[],
				arrows: [
					[178, 142, 178, 168],
					[178, 510, 178, 538],
					[178, 778, 178, 802]
				],
				maps: [
					[212, 155],
					[212, 524],
					[212, 790]
				] as Pt[],
				end: [178, 818] as Pt
			};
		}
		return {
			view: '0 6 756 356',
			boxes: [
				{ x: 14, y: 100, w: 150, h: 196 },
				{ x: 226, y: 46, w: 300, h: 308 },
				{ x: 588, y: 60, w: 120, h: 286 }
			] as Box[],
			z1: { x: 233, y: 144, w: 286, h: 202 } as Box,
			b1: { x: 238, y: 170, w: 276, h: 80 } as Box,
			b0: { x: 594, y: 86, w: 108, h: 164 } as Box,
			c2: [...row(89, 158, 2, 66), ...row(89, 240, 2, 66)],
			open: row(376, 96, 3, 68),
			b: row(376, 210, 4, 68),
			rest: row(376, 298, 4, 68),
			c0: [...row(648, 127, 2, 52), ...row(648, 209, 2, 52)],
			odd: [648, 298] as Pt,
			names: [
				[89, 78],
				[376, 24],
				[648, 38]
			] as Pt[],
			arrows: [
				[170, 198, 220, 198],
				[532, 198, 582, 198],
				[713, 198, 734, 198]
			],
			maps: [
				[193, 176],
				[555, 176],
				[722, 176]
			] as Pt[],
			end: [746, 198] as Pt
		};
	});

	// ── the tiles ────────────────────────────────────────────────────────────
	type Kind = 'c2' | 'b' | 'rest' | 'open' | 'c0' | 'odd';
	const tiles = $derived(
		[
			...belt.c2.map((c, i) => ({ c, kind: 'c2' as Kind, at: L.c2[i] })),
			...belt.open.map((c, i) => ({ c, kind: 'open' as Kind, at: L.open[i] })),
			...belt.b1.map((c, i) => ({ c, kind: 'b' as Kind, at: L.b[i] })),
			...belt.rest.map((c, i) => ({ c, kind: 'rest' as Kind, at: L.rest[i] })),
			...belt.c0.map((c, i) => ({ c, kind: 'c0' as Kind, at: L.c0[i] })),
			{ c: belt.odd, kind: 'odd' as Kind, at: L.odd }
		].map((x) => ({ ...x, id: chainKey(x.c) }))
	);
	const byId = $derived(new Map(tiles.map((x) => [x.id, x])));
	// the C₀ tiles stand closer together in the horizontal layout, so they are a little narrower
	const tw = (k: number) => (!vert && k === 0 ? 48 : TW);

	const S = 0.22;
	const mini = (v: number): Pt => [(house.pos[v][0] - 200) * S, (house.pos[v][1] - 170) * S];
	const edges = house.K.simplices[1];
	const tris = house.K.simplices[2];

	// ── a chain on its way down the belt ─────────────────────────────────────
	/** ids of the tiles it visits; "end" is the 0 at the end of the belt */
	let route = $state<string[]>([]);
	/** how many of them it has reached */
	let reached = $state(0);
	let timer: ReturnType<typeof setTimeout> | undefined;
	const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function send(c: Chain) {
		clearTimeout(timer);
		const ids = [chainKey(c)];
		for (let d = houseBoundary(c); d; d = houseBoundary(d)) ids.push(chainKey(d));
		if (c.k === 0) ids.push('end');
		route = ids;
		reached = 1;
		const next = () => {
			if (reached >= route.length) return;
			reached++;
			timer = setTimeout(next, 900);
		};
		if (calm()) reached = ids.length;
		else timer = setTimeout(next, 350);
	}
	onDestroy(() => clearTimeout(timer));

	// each step sends an example of what it talks about
	let lastStep = 0;
	$effect(() => {
		const s = step;
		if (s === lastStep) return;
		lastStep = s;
		if (s === 0) ((route = []), (reached = 0), clearTimeout(timer));
		else if (s === 1) send(belt.c2[3]);
		else if (s === 2) send(belt.rest[0]);
		else if (s === 3) send(belt.c2[1]);
		else send(belt.rest[1]);
	});

	const spot = (id: string): Pt => (id === 'end' ? L.end : byId.get(id)!.at);
	const legs = $derived(
		route.slice(1).map((id, i) => {
			const a = spot(route[i]);
			const b = spot(id);
			const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
			const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
			// from the rim of one tile to the rim of the next, with a slight sag
			const out = (d: number) => Math.min(TW / 2 / Math.max(0.2, Math.abs(u[0])), TH / 2 / Math.max(0.2, Math.abs(u[1]))) + d;
			const p = [a[0] + u[0] * out(1), a[1] + u[1] * out(1)];
			const e = id === 'end' ? 12 : out(7);
			const q = [b[0] - u[0] * e, b[1] - u[1] * e];
			const m = [(p[0] + q[0]) / 2 - u[1] * 10, (p[1] + q[1]) / 2 + u[0] * 10];
			return { id, d: `M ${p[0]} ${p[1]} Q ${m[0]} ${m[1]} ${q[0]} ${q[1]}` };
		})
	);
	const first = $derived(route.length ? byId.get(route[0]) : undefined);

	const nameOf = (c: Chain) => {
		const tex = setTeX(house.K, c.k, c.set);
		return tex === '0' ? t('the zero chain', isolateMath('زنجیر صفر')) : isFa() ? isolateMath(tex) : tex;
	};
	const wrap = (k: number) => (s: string) => (k === 2 ? `\\chn{${s}}` : k === 1 ? `\\bdy{${s}}` : s);
	const show = (s: number) => step >= s;
</script>

{#snippet frame(b: Box, cls: string, r = 16)}
	<rect x={b.x} y={b.y} width={b.w} height={b.h} rx={r} class={cls} />
{/snippet}

<div class="wrap" bind:clientWidth={width}>
	<Svg
		viewBox={L.view}
		maxHeight={vert ? 860 : 430}
		label={t(
			'Three boxes for the chain groups C2, C1 and C0, joined by arrows labelled boundary. Each box holds small pictures of the house, one for each chain. Inside C1, a gold region of eight cycles contains a teal region of four boundaries.',
			'سه جعبه برای گروه‌های زنجیرهای C2 و C1 و C0، با پیکان‌هایی بینشان که اسمشان مرز است. در هر جعبه چند تصویرِ کوچک از خانه هست و هر تصویر یک زنجیر است. داخلِ C1 ناحیه‌ای طلایی با هشت دور هست و داخلِ آن ناحیه‌ای فیروزه‌ای با چهار مرز.'
		)}
	>
		<!-- the chain groups -->
		{#each L.boxes as b, i (i)}
			{@render frame(b, 'group', 22)}
			<SvgTeX x={L.names[i][0]} y={L.names[i][1]} tex={String.raw`\chn{C_${2 - i}}\ \cong\ (\Z/2)^{${[2, 7, 5][i]}}`} size={vert ? 18 : 17} color="var(--ink-dim)" w={160} />
		{/each}
		{#each L.arrows as a, i (i)}
			<path d="M {a[0]} {a[1]} L {a[2]} {a[3]}" class="arrow" marker-end="url(#arrow-ivory)" />
			<SvgTeX x={L.maps[i][0]} y={L.maps[i][1]} tex={String.raw`\partial_${2 - i}`} size={18} color="var(--ink)" w={40} />
		{/each}
		<SvgTeX x={L.end[0]} y={L.end[1]} tex="0" size={18} color={route.length > 0 && route[reached - 1] === 'end' ? 'var(--gold-bright)' : 'var(--ink-dim)'} w={24} />

		<!-- cycles and boundaries -->
		{#if show(2)}
			{@render frame(L.z1, show(4) ? 'zset gap' : 'zset')}
			<SvgTeX x={L.z1.x + 10} y={L.z1.y + 13} tex={String.raw`\cyc{Z_1 = \ker\partial_1}`} size={14.5} w={120} h={24} anchor="start" />
		{/if}
		{#if show(1)}
			{@render frame(L.b1, 'bset', 13)}
			<SvgTeX x={L.z1.x + L.z1.w - 10} y={L.z1.y + 13} tex={String.raw`\bdy{B_1 = \im\partial_2}`} size={14.5} w={120} h={24} anchor="end" />
		{/if}
		{#if show(3)}
			{@render frame(L.b0, 'bset faint', 13)}
			<SvgTeX x={L.b0.x + L.b0.w / 2} y={L.b0.y - 11} tex={String.raw`\bdy{B_0}`} size={14.5} w={60} h={24} />
		{/if}

		<!-- the way of the chain that was sent -->
		{#each legs as leg, i (route.join('>') + i)}
			{#if reached > i + 1}
				<path d={leg.d} class="leg" pathLength="1" marker-end="url(#arrow-gold)" />
			{/if}
		{/each}

		<!-- the chains -->
		{#each tiles as x (x.id)}
			{@const on = route.slice(0, reached).includes(x.id)}
			{@const col = x.c.k === 2 ? 'var(--violet)' : x.kind === 'b' ? 'var(--teal)' : x.kind === 'rest' ? (show(4) ? 'var(--rose)' : 'var(--gold-bright)') : x.c.k === 1 ? 'var(--violet)' : 'var(--teal)'}
			<g
				class="tile"
				class:on
				class:rest={x.kind === 'rest' && show(4)}
				transform="translate({x.at[0]} {x.at[1]})"
				role="button"
				tabindex="0"
				aria-label={t(`Send ${nameOf(x.c)} down the belt`, `${nameOf(x.c)} را روی نوار بفرستید`)}
				onclick={() => send(x.c)}
				onkeydown={(ev) => {
					if (ev.key === 'Enter' || ev.key === ' ') {
						ev.preventDefault();
						send(x.c);
					}
				}}
			>
				<rect x={-tw(x.c.k) / 2} y={-TH / 2} width={tw(x.c.k)} height={TH} rx="11" class="plate" />
				{#each tris as tr, i (i)}
					<polygon points={tr.map((v) => mini(v).join(',')).join(' ')} class="face" style={x.c.k === 2 && x.c.set.includes(i) ? 'fill:var(--violet); fill-opacity:0.75' : ''} />
				{/each}
				{#each edges as e, i (i)}
					{@const [p, q] = [mini(e[0]), mini(e[1])]}
					<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="bone" />
				{/each}
				{#if x.c.k === 1}
					{#each x.c.set as i (i)}
						{@const [p, q] = [mini(edges[i][0]), mini(edges[i][1])]}
						<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="lit" style="stroke:{col}" />
					{/each}
				{:else if x.c.k === 0}
					{#each x.c.set as v (v)}
						<circle cx={mini(v)[0]} cy={mini(v)[1]} r="4.6" style="fill:{col}" />
					{/each}
				{/if}
				{#if x.c.set.length === 0}<text y="13" text-anchor="middle" class="nought">0</text>{/if}
			</g>
		{/each}
	</Svg>

	<div class="readout ui" aria-live="polite">
		<div class="sent">
			{#if first && first.c.set.length}
				{@const c = first.c}
				<TeX tex={(c.k ? String.raw`\partial_${c.k}\bigl(${setTeX(house.K, c.k, c.set)}\bigr)` : String.raw`\partial_0\bigl(${setTeX(house.K, 0, c.set)}\bigr)`) + ' = ' + (c.k ? setTeX(house.K, c.k - 1, houseBoundary(c)!.set, wrap(c.k - 1)) : '0')} />
				<span class="say">
					{#if c.k === 2}{t('a rim; and the next ∂ sends every rim to 0', isolateMath('این یک لبه است، و ∂ی بعدی هر لبه‌ای را به صفر می‌فرستد'))}
					{:else if first.kind === 'b'}{t('a cycle, and the rim of a 2-chain', 'دور است، و لبهٔ یک ۲-زنجیر هم هست')}
					{:else if first.kind === 'rest'}{t('a cycle, but no 2-chain has it as its rim', 'دور است، ولی لبهٔ هیچ ۲-زنجیری نیست')}
					{:else if first.kind === 'open'}{t('not a cycle: its loose ends come out', 'دور نیست: سرهای آزادش پیدا می‌شوند')}
					{:else if first.kind === 'odd'}{t('an odd number of points is never a boundary', 'تعداد فردی نقطه هیچ‌وقت مرز نیست')}
					{:else}{t('the loose ends of some paths', 'سرهای آزادِ چند مسیر')}{/if}
				</span>
			{:else if first}
				<TeX tex={String.raw`\partial_${first.c.k}(0) = 0`} /> <span class="say">{t('every ∂ sends the zero chain to zero', isolateMath('هر ∂ زنجیر صفر را به صفر می‌فرستد'))}</span>
			{:else}
				<span class="say">{t('Tap a chain to send it down the belt.', 'روی یک زنجیر بزنید تا روی نوار راه بیفتد.')}</span>
			{/if}
		</div>
		{#if step === 0}
			<p>
				{#if isFa()}هر خانهٔ کوچک یک زنجیر از همبافتِ شکل ۳.۲.۶ است، به پیمانهٔ ۲. \(C_2\) چهار زنجیر دارد و همه را کشیده‌ایم. \(C_1\) تعداد \(2^7 = 128\) زنجیر
					دارد و \(C_0\) تعداد \(2^5 = 32\) زنجیر؛ از این دو فقط چند تا را کشیده‌ایم.
				{:else}Each little house is one chain, mod 2, of the complex in Figure 3.2.6. \(C_2\) has four chains and all are here. \(C_1\) has \(2^7 = 128\) and
					\(C_0\) has \(2^5 = 32\); of these only some are drawn.{/if}
			</p>
		{:else if step === 1}
			<p>
				{#if isFa()}هرچه \(\partial_2\) می‌سازد در یک قسمت از \(C_1\) می‌افتد: <b class="t">مرزها</b>، \(B_1 = \im\partial_2\). از چهار ۲-زنجیر چهار مرز به دست می‌آید،
					پس بُعدِ \(B_1\) برابر \(2\) است.
				{:else}Everything that \(\partial_2\) produces lands in one part of \(C_1\): the <b class="t">boundaries</b>, \(B_1 = \im\partial_2\). Four 2-chains give
					four boundaries, so \(B_1\) has dimension \(2\).{/if}
			</p>
		{:else if step === 2}
			<p>
				{#if isFa()}<b class="g">دورها</b>، \(Z_1 = \ker\partial_1\)، ۱-زنجیرهایی هستند که \(\partial_1\) به \(0\) می‌فرستد. هشت دور داریم (بُعد \(7 - 4 = 3\) است و
					\(2^3 = 8\)) و همه را کشیده‌ایم. سه زنجیرِ دیگر سرِ آزاد دارند.
				{:else}The <b class="g">cycles</b>, \(Z_1 = \ker\partial_1\), are the 1-chains that \(\partial_1\) sends to \(0\). There are eight (\(7 - 4 = 3\) dimensions, and
					\(2^3 = 8\)), and all are drawn. The other three chains have loose ends.{/if}
			</p>
		{:else if step === 3}
			<p>
				{#if isFa()}چون \(\partial_1 \circ \partial_2 = 0\) است، مرزها هم همه به \(0\) می‌روند: ناحیهٔ فیروزه‌ای داخلِ ناحیهٔ طلایی است، \(\bdy{B_1} \subseteq \cyc{Z_1}\).
					در \(C_0\) همه دورند، چون \(\partial_0 = 0\) است، و نصفشان مرزند.
				{:else}Because \(\partial_1 \circ \partial_2 = 0\), every boundary is sent to \(0\) too: the teal region lies inside the gold one, \(\bdy{B_1} \subseteq
					\cyc{Z_1}\). In \(C_0\) everything is a cycle, since \(\partial_0 = 0\), and half of it is boundaries.{/if}
			</p>
		{:else}
			<p>
				{#if isFa()}ردیفِ صورتی همین فاصله است: دورهایی که مرزِ هیچ چیز نیستند. هر چهار تایشان دورِ مثلث خالی می‌گردند و تفاوتِ هر دو تایشان یک مرز است: یک حفره داریم. با بُعد
					که حساب کنیم، \(\dim Z_1 - \dim B_1 = 3 - 2 = \hole{1}\). اندازه گرفتنِ این فاصله کارِ <b>همولوژی</b> است، در فصل بعد.
				{:else}The rose row is the gap: cycles that bound nothing. All four go around the empty triangle, and they differ from one another only by boundaries: one hole.
					In dimensions, \(\dim Z_1 - \dim B_1 = 3 - 2 = \hole{1}\). Measuring this gap is the job of <b>homology</b>, in the next chapter.{/if}
			</p>
		{/if}
	</div>

	<Controls>
		<StepControls bind:step count={5} {labels} interval={5200} />
	</Controls>
</div>

<style>
	.wrap {
		padding: 0.6rem 0.4rem 0;
	}
	.group {
		fill: rgba(120, 104, 220, 0.1);
		stroke: rgba(164, 147, 255, 0.5);
		stroke-width: 1.4;
	}
	.arrow {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 1.6;
	}
	.zset {
		fill: rgba(242, 208, 143, 0.08);
		stroke: var(--gold-bright);
		stroke-width: 1.8;
	}
	.zset.gap {
		fill: rgba(242, 141, 182, 0.13);
	}
	.bset {
		fill: rgba(30, 78, 84, 0.95);
		stroke: var(--teal);
		stroke-width: 1.8;
		filter: drop-shadow(0 0 6px rgba(95, 214, 207, 0.35));
	}
	.bset.faint {
		fill: rgba(95, 214, 207, 0.1);
		stroke-width: 1.3;
		filter: none;
	}
	.tile {
		cursor: pointer;
		outline: none;
	}
	.plate {
		fill: rgba(9, 14, 27, 0.72);
		stroke: rgba(235, 229, 213, 0.13);
		stroke-width: 1.1;
		transition:
			stroke 0.3s var(--ease),
			fill 0.3s var(--ease);
	}
	.tile:hover .plate {
		stroke: rgba(244, 215, 156, 0.6);
	}
	.tile:focus-visible .plate {
		stroke: var(--gold-bright);
		stroke-width: 2;
	}
	.tile.rest .plate {
		stroke: rgba(242, 141, 182, 0.55);
	}
	.tile.on .plate {
		fill: rgba(58, 48, 26, 0.9);
		stroke: var(--gold-bright);
		stroke-width: 2.2;
	}
	.face {
		fill: rgba(116, 169, 255, 0.13);
	}
	.bone {
		stroke: rgba(206, 198, 176, 0.36);
		stroke-width: 1.1;
	}
	.lit {
		stroke-width: 3.2;
		stroke-linecap: round;
	}
	.nought {
		fill: rgba(251, 246, 232, 0.92) !important;
		font-family: var(--font-body);
		font-size: 19px !important;
		paint-order: stroke;
		stroke: rgba(9, 14, 27, 0.9);
		stroke-width: 4px;
	}
	.leg {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.2;
		pointer-events: none;
		filter: drop-shadow(0 0 4px rgba(242, 208, 143, 0.6));
		stroke-dasharray: 1;
		animation: draw 0.6s var(--ease) both;
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.leg {
			animation: none;
		}
	}
	.readout {
		padding: 0.5rem 0.85rem 0.8rem;
		font-size: 0.88rem;
		color: var(--ink-dim);
		min-height: 8.2rem;
	}
	.sent {
		min-height: 1.9rem;
		color: var(--ink-bright);
		font-size: 1rem;
	}
	.say {
		font-size: 0.82rem;
		color: var(--ink-dim);
		margin-inline-start: 0.4rem;
	}
	.readout p {
		margin: 0.25rem 0 0;
		line-height: 1.7;
	}
	b.t {
		color: var(--teal);
	}
	b.g {
		color: var(--gold-bright);
	}
	.readout b:not(.t, .g) {
		color: var(--ink-bright);
	}
</style>
