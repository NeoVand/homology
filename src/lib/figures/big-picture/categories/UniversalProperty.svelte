<script lang="ts">
	// Figure: universal properties as "the best solution": the product of two
	// sets, the gcd as a product in a poset (lcm as a coproduct), and the kernel
	// of a linear map, each with its unique arrow making the diagram commute.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import { isFa, isolateMath, num, t } from '$lib/i18n';
	import { arrow, beside, type ArrowGeom } from './diagram';

	let tab = $state<'set' | 'gcd' | 'ker'>('set');

	// On a narrow plate the drawings are scaled down: crop the poset to its nodes, and scale
	// the labels up (k ≥ 1) so they stay readable.
	let width = $state(640);
	const narrow = $derived(width > 0 && width < 520);
	const k = $derived(Math.min(1.7, Math.max(1, (0.9 * 640) / (width || 640))));
	const ke = $derived(Math.min(k, 1.4)); // labels inside the element dots
	const kp = $derived(Math.min(1.5, Math.max(1, (0.9 * 440) / (width || 640)))); // the cropped poset

	// ── 1. product of sets ────────────────────────────────────────────────
	const Xs = ['u', 'v', 'w'];
	const As = ['1', '2', '3'];
	const Bs = ['a', 'b'];
	let fx = $state([0, 2, 2]); // f(u)=1, f(v)=3, f(w)=3
	let gx = $state([1, 0, 1]); // g(u)=b, g(v)=a, g(w)=b
	let h = $state<[number, number][]>([
		[0, 1],
		[2, 0],
		[2, 1]
	]);
	let active = $state(1);
	function resetH() {
		h = Xs.map((_, i) => [fx[i], gx[i]] as [number, number]);
	}
	function setF(i: number, a: number) {
		active = i;
		fx[i] = a;
		resetH();
	}
	function setG(i: number, b: number) {
		active = i;
		gx[i] = b;
		resetH();
	}
	const bad = $derived(Xs.map((_, i) => ({ p1: h[i][0] !== fx[i], p2: h[i][1] !== gx[i] })));
	const allGood = $derived(bad.every((b) => !b.p1 && !b.p2));
	/** places where a triangle fails, the chosen element first: p₁(h(v)) = 1 ≠ 3 = f(v) */
	const faults = $derived(
		[active, 0, 1, 2]
			.filter((i, n, all) => all.indexOf(i) === n)
			.flatMap((i) => {
				const x = Xs[i];
				return [
					...(bad[i].p1 ? [`p_1(h(${x})) = ${As[h[i][0]]} \\neq ${As[fx[i]]} = f(${x})`] : []),
					...(bad[i].p2 ? [`p_2(h(${x})) = ${Bs[h[i][1]]} \\neq ${Bs[gx[i]]} = g(${x})`] : [])
				];
			})
			.slice(0, 2)
	);

	// coordinates (viewBox 640 × 420)
	const XP = (i: number): [number, number] => [254 + i * 70, 62];
	const AP = (i: number): [number, number] => [98, 200 + i * 62];
	const BP = (j: number): [number, number] => [568, 265 + j * 70];
	const PP = (i: number, j: number): [number, number] => [264 + j * 120, 200 + i * 62];
	// where the names of the three arrows out of the chosen element go
	const names = $derived.by(() => {
		const [x0, y0] = XP(active);
		const [ax, ay] = AP(fx[active]);
		const [bx, by] = BP(gx[active]);
		const [hx, hy] = PP(h[active][0], h[active][1]);
		const s = (134 - y0 - 14) / (hy - 16 - y0 - 14);
		return {
			f: [0.25 * (x0 - 8) + 0.5 * (x0 - 140) + 0.25 * (ax + 16) - 10 * k, 0.25 * (y0 + 12) + 0.5 * (y0 + 70) + 0.25 * (ay - 6) - 13 * k],
			g: [0.25 * (x0 + 8) + 0.5 * (x0 + 160) + 0.25 * (bx - 16) + 10 * k, 0.25 * (y0 + 12) + 0.5 * (y0 + 70) + 0.25 * (by - 6) - 13 * k],
			h: [x0 + (hx - x0) * s + 13 * k, 132]
		};
	});

	// ── 2. gcd / lcm in the divisors of 36 ────────────────────────────────
	type Div = { n: number; i: number; j: number };
	const divs: Div[] = [];
	for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) divs.push({ n: 2 ** i * 3 ** j, i, j });
	const DP = (i: number, j: number): [number, number] => [320 + 92 * (j - i), 372 - 74 * (i + j)];
	let coMode = $state<'gcd' | 'lcm'>('gcd'); // product (gcd) or coproduct (lcm)
	const co = $derived(coMode === 'lcm');
	// each mode keeps its own pair, so that both start with something to see
	let pairs = $state<{ gcd: [number, number]; lcm: [number, number] }>({ gcd: [12, 18], lcm: [2, 3] });
	const pa = $derived(pairs[coMode][0]);
	const pb = $derived(pairs[coMode][1]);
	/** the new number replaces the one that was chosen first */
	function pickDiv(n: number) {
		if (n !== pb) pairs[coMode] = [pb, n];
	}
	const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
	const best = $derived(co ? (pa * pb) / gcd(pa, pb) : gcd(pa, pb));
	const cone = $derived(divs.filter((d) => (co ? d.n % pa === 0 && d.n % pb === 0 : pa % d.n === 0 && pb % d.n === 0)).map((d) => d.n));
	const divOf = (n: number) => divs.find((x) => x.n === n)!;
	/** the arrow a → b (a divides b); it bends outwards where a straight one would run through a number in between */
	function leg(a: number, b: number): ArrowGeom {
		const [p, q] = [divOf(a), divOf(b)];
		const [di, dj] = [q.i - p.i, q.j - p.j];
		const through = di % 2 === 0 && dj % 2 === 0;
		const out = di && dj ? 1 : di ? (p.j === 2 ? -1 : 1) : p.i === 2 ? 1 : -1;
		return arrow(DP(p.i, p.j), DP(q.i, q.j), through ? 0.24 * out : 0, 23, 25);
	}
	const legs = $derived(
		[pa, pb].flatMap((n, i) => {
			if (n === best || (i === 1 && pa === pb)) return [];
			const g = co ? leg(n, best) : leg(best, n);
			const left = g.mid[0] < 320 || (g.mid[0] === 320 && i === 0);
			const off = 15 * kp * (left ? 1 : -1);
			return [{ i, n, g, at: beside(g, 0.5, off) }];
		})
	);
	const unique = $derived(cone.filter((n) => n !== best).map((n) => ({ n, g: co ? leg(best, n) : leg(n, best) })));
	/** the remaining steps of the order, drawn faintly */
	const steps = $derived.by(() => {
		const taken = new Set([...legs.map((l) => (co ? `${l.n}|${best}` : `${best}|${l.n}`)), ...unique.map((u) => (co ? `${best}|${u.n}` : `${u.n}|${best}`))]);
		return divs.flatMap((d) => [2, 3].flatMap((p) => (36 % (d.n * p) === 0 && !taken.has(`${d.n}|${d.n * p}`) ? [{ id: `${d.n}|${d.n * p}`, g: leg(d.n, d.n * p) }] : [])));
	});

	// ── 3. kernel of f(x, y) = x + y ──────────────────────────────────────
	let wv = $state<[number, number]>([1.5, -1.5]);
	const KS = 44;
	const KC: [number, number] = [170, 190];
	const KX = (x: number) => KC[0] + x * KS;
	const KY = (y: number) => KC[1] - y * KS;
	const fw = $derived(wv[0] + wv[1]);
	const onLine = $derived(Math.abs(fw) < 1e-9);
	let ksvg = $state<SVGSVGElement>();
	let kdrag = false;
	const kclamp = (x: number) => Math.round(Math.max(-3.25, Math.min(3.25, x)) * 4) / 4;
	function kpos(e: PointerEvent) {
		if (!ksvg) return;
		const pt = ksvg.createSVGPoint();
		pt.x = e.clientX;
		pt.y = e.clientY;
		const m = ksvg.getScreenCTM();
		if (!m) return;
		const q = pt.matrixTransform(m.inverse());
		const x = kclamp((q.x - KC[0]) / KS);
		const y = kclamp((KC[1] - q.y) / KS);
		// snap onto the kernel line when close
		wv = Math.abs(x + y) <= 0.25 ? [x, -x] : [x, y];
	}
	function kdown(e: PointerEvent) {
		kdrag = true;
		(e.target as Element).setPointerCapture?.(e.pointerId);
		kpos(e);
	}
	function kkey(e: KeyboardEvent) {
		const by: Record<string, [number, number]> = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.25], ArrowDown: [0, -0.25] };
		const s = by[e.key];
		if (!s) return;
		e.preventDefault();
		wv = [kclamp(wv[0] + s[0]), kclamp(wv[1] + s[1])];
	}
	const fmt = (x: number) => (Number.isInteger(x) ? String(x + 0) : x.toFixed(2).replace(/0$/, ''));
	const term = (x: number) => (x < 0 ? `(${fmt(x)})` : fmt(x));
	/** the line x + y = c, long enough to cross the picture */
	const level = (c: number) => ({ x1: KX(-5), y1: KY(c + 5), x2: KX(5), y2: KY(c - 5) });
</script>

<div class="up" bind:clientWidth={width}>
	{#if tab === 'set'}
		<Svg viewBox="20 0 640 410" maxHeight={440} label={t('The product of two finite sets and the unique map into it', 'حاصل‌ضربِ دو مجموعهٔ متناهی و نگاشتِ یکتا به آن')}>
			<!-- boxes -->
			<rect x="214" y="34" width="220" height="56" rx="16" class="box" />
			<SvgTeX x={194 - 6 * (k - 1)} y={62} tex="X" size={18 * k} color="var(--ink)" w={30 * k} h={26 * k} />
			<rect x="70" y="172" width="56" height="180" rx="16" class="box" />
			<SvgTeX x={98} y={372 + 5 * (k - 1)} tex="A" size={18 * k} w={30 * k} h={26 * k} />
			<rect x="530" y="232" width="76" height="136" rx="16" class="box" />
			<SvgTeX x={568} y={388 + 5 * (k - 1)} tex="B" size={18 * k} w={30 * k} h={26 * k} />
			<rect x="206" y="170" width="242" height="186" rx="18" class="box prod" />
			<SvgTeX x={327} y={378 + 5 * (k - 1)} tex={'A\\times B'} size={18 * k} color="var(--violet)" w={80 * k} h={26 * k} />

			<!-- projections: p₁ reads the gold entry, p₂ the teal one -->
			<path d="M 204 300 L 130 300" class="proj" marker-end="url(#arrow-dim)" />
			<path d="M 450 300 L 526 300" class="proj" marker-end="url(#arrow-dim)" />
			<SvgTeX x={166} y={316 + 4 * (k - 1)} tex="p_1" size={15 * k} color="var(--ink-dim)" w={30 * k} h={20 * k} />
			<SvgTeX x={488} y={316 + 4 * (k - 1)} tex="p_2" size={15 * k} color="var(--ink-dim)" w={30 * k} h={20 * k} />

			<!-- maps from X -->
			{#each Xs as _, i (i)}
				{@const [x0, y0] = XP(i)}
				{@const [ax, ay] = AP(fx[i])}
				{@const [bx, by] = BP(gx[i])}
				{@const [hx, hy] = PP(h[i][0], h[i][1])}
				<path d="M {x0 - 8} {y0 + 12} Q {x0 - 140} {y0 + 70} {ax + 16} {ay - 6}" class="mf" class:dim={active !== i} marker-end="url(#arrow-gold)" />
				<path d="M {x0 + 8} {y0 + 12} Q {x0 + 160} {y0 + 70} {bx - 16} {by - 6}" class="mg" class:dim={active !== i} marker-end="url(#arrow-teal)" />
				<path d="M {x0} {y0 + 14} L {hx} {hy - 16}" class="mh" class:wrong={bad[i].p1 || bad[i].p2} class:dim={active !== i} marker-end={bad[i].p1 || bad[i].p2 ? 'url(#arrow-rose)' : 'url(#arrow-violet)'} />
			{/each}
			<SvgTeX x={names.f[0]} y={names.f[1]} tex="f" size={17 * k} color="var(--gold-bright)" w={26 * k} h={24 * k} />
			<SvgTeX x={names.g[0]} y={names.g[1]} tex="g" size={17 * k} color="var(--teal)" w={26 * k} h={24 * k} />
			<SvgTeX x={names.h[0]} y={names.h[1]} tex="h" size={17 * k} color={bad[active].p1 || bad[active].p2 ? 'var(--rose)' : 'var(--violet)'} w={26 * k} h={24 * k} />

			<!-- elements -->
			{#each Xs as x, i (i)}
				{@const [px, py] = XP(i)}
				<g class="el" class:act={active === i} role="button" tabindex="0" aria-label={isolateMath(t(`element ${x}`, `عضوِ ${x}`))} onclick={() => (active = i)} onkeydown={(e) => e.key === 'Enter' && (active = i)}>
					<circle cx={px} cy={py} r={14 * ke} class="dotX" />
					<SvgTeX x={px} y={py} tex={x} size={15 * ke} color="#1a1206" w={20 * ke} h={20 * ke} />
				</g>
			{/each}
			{#each As as a, i (i)}
				{@const [px, py] = AP(i)}
				<circle cx={px} cy={py} r={13 * ke} class="dotA" />
				<SvgTeX x={px} y={py} tex={a} size={14 * ke} color="#1a1206" w={20 * ke} h={20 * ke} />
			{/each}
			{#each Bs as b, j (j)}
				{@const [px, py] = BP(j)}
				<circle cx={px} cy={py} r={13 * ke} class="dotB" />
				<SvgTeX x={px} y={py} tex={b} size={14 * ke} color="#06201e" w={20 * ke} h={20 * ke} />
			{/each}
			{#each As as a, i (i)}
				{#each Bs as b, j (j)}
					{@const [px, py] = PP(i, j)}
					{@const hit = h[active][0] === i && h[active][1] === j}
					<g class="cell" role="button" tabindex="0" aria-label={isolateMath(t(`pair (${a}, ${b})`, `زوجِ (${a}, ${b})`))} onclick={() => (h[active] = [i, j])} onkeydown={(e) => e.key === 'Enter' && (h[active] = [i, j])}>
						<rect x={px - 44} y={py - 17} width="88" height="34" rx="10" class="pair" class:hit />
						<SvgTeX x={px} y={py} tex={`(\\cyc{${a}},\\bdy{${b}})`} size={14 * k} color="var(--ink)" w={80 * k} h={22 * k} />
					</g>
				{/each}
			{/each}
		</Svg>
		<div class="readout ui tall">
			{#if allGood}
				<span class="ok"><Mark ok /> {t('Both triangles commute:', 'هر دو مثلث جابه‌جایی‌اند:')} <span style="white-space:nowrap"><TeX tex={'p_1\\circ h = f,\\; p_2\\circ h = g'} /></span></span>
				<span>
					{#if isFa()}
						{num(216)} تابع از <TeX tex="X" /> به <TeX tex={'A\\times B'} /> هست ({num(6)} انتخاب برای هر یک از {num(3)} عضو) و فقط همین یکی از پس این کار برمی‌آید. تابعِ دیگری را امتحان کنید: روی عضوی از <TeX tex="X" /> بزنید و بعد روی یک زوج.
					{:else}
						There are 216 functions from <TeX tex="X" /> to <TeX tex={'A\\times B'} /> (6 choices for each of 3 elements), and only this one does it. Try another: click an element of <TeX tex="X" />, then a pair.
					{/if}
				</span>
			{:else}
				<span class="bad"><Mark ok={false} /> {t('Does not commute:', 'جابه‌جایی نیست:')} {#each faults as x, i (x)}{#if i}<br />{/if}<span style="white-space:nowrap"><TeX tex={x} /></span>{/each}</span>
				<Button variant="subtle" onclick={resetH}>{#if isFa()}برگرداندنِ <TeX tex="h" />{:else}Put <TeX tex="h" /> right{/if}</Button>
			{/if}
		</div>
		<div class="table ui" dir="ltr">
			{#each Xs as x, i (i)}
				<div class="row" class:act={active === i}>
					<span class="fl"><TeX tex={`f(${x}) =`} /></span>
					<Segmented value={fx[i]} label={isolateMath(t(`f of ${x}`, `مقدار f در ${x}`))} onchange={(a) => setF(i, a)} options={As.map((a, k) => ({ value: k, label: a }))} />
					<span class="fl"><TeX tex={`g(${x}) =`} /></span>
					<Segmented value={gx[i]} label={isolateMath(t(`g of ${x}`, `مقدار g در ${x}`))} onchange={(b) => setG(i, b)} options={Bs.map((b, k) => ({ value: k, label: b }))} />
				</div>
			{/each}
		</div>
	{:else if tab === 'gcd'}
		<Svg viewBox={narrow ? '100 0 440 420' : '0 0 640 420'} maxHeight={440} label={t('The divisors of 36 ordered by divisibility; the gcd is a product and the lcm a coproduct', 'مقسوم‌علیه‌های ۳۶ با ترتیبِ عاد کردن؛ ب.م.م حاصل‌ضرب است و ک.م.م هم‌ضرب')}>
			{#each steps as s (s.id)}
				<path d={s.g.d} class="hasse" marker-end="url(#arrow-dim)" />
			{/each}
			<!-- the arrows between the best one and the two chosen numbers -->
			{#each legs as l (l.i)}
				<path d={l.g.d} class="leg" marker-end="url(#arrow-teal)" />
				<SvgTeX x={l.at[0]} y={l.at[1]} tex={`${co ? 'i' : 'p'}_${l.i + 1}`} size={15 * kp} color="var(--teal)" w={30 * kp} h={22 * kp} />
			{/each}
			<!-- the unique arrow between the best one and every other candidate -->
			{#each unique as u (u.n)}
				<path d={u.g.d} class="uniq" marker-end="url(#arrow-gold)" />
			{/each}
			{#each divs as d (d.n)}
				{@const [x, y] = DP(d.i, d.j)}
				<g class="dv" role="button" tabindex="0" aria-label={t(`choose ${d.n}`, `انتخابِ ${num(d.n)}`)} onclick={() => pickDiv(d.n)} onkeydown={(e) => e.key === 'Enter' && pickDiv(d.n)}>
					<circle cx={x} cy={y} r={d.n === best ? 22 : 19} class="dnode" class:cone={cone.includes(d.n)} class:sel={d.n === pa || d.n === pb} class:best={d.n === best} />
					<SvgTeX x={x} y={y} tex={String(d.n)} size={15 * kp} color={d.n === best ? '#1a1206' : d.n === pa || d.n === pb ? 'var(--teal)' : 'var(--ink)'} w={36} h={22} />
				</g>
			{/each}
			<text x={narrow ? 114 : 20} y="30" class="t-ui" style="font-size:{12 * kp}px">{t('an arrow means “divides”', 'پیکان یعنی «عاد می‌کند»')}</text>
		</Svg>
		<div class="readout ui tall">
			<b class="eq"><TeX tex={co ? `\\operatorname{lcm}(${pa}, ${pb}) = ${best}` : `\\gcd(${pa}, ${pb}) = ${best}`} /></b>
			{#if co}
				<span>{t(
					`The violet and gold numbers are the ones that both ${pa} and ${pb} divide. Among them, ${best} divides every other, by a unique dashed arrow. It is the property of the product with all arrows turned round, so ${best} is the coproduct of ${pa} and ${pb}.`,
					`عددهای بنفش و طلایی آن‌هایی‌اند که هم بر ${num(pa)} بخش‌پذیرند و هم بر ${num(pb)}. در میانشان ${num(best)} همهٔ بقیه را عاد می‌کند، با یک پیکانِ خط‌چینِ یکتا. این همان ویژگیِ حاصل‌ضرب است با پیکان‌های برگشته؛ پس ${num(best)} هم‌ضربِ ${num(pa)} و ${num(pb)} است.`
				)}</span>
			{:else}
				<span>{t(
					`The violet and gold numbers are the ones that divide both ${pa} and ${pb}. Among them, ${best} is the one that every other divides, by a unique dashed arrow. So ${best} is the product of ${pa} and ${pb} in this category.`,
					`عددهای بنفش و طلایی آن‌هایی‌اند که هم ${num(pa)} را عاد می‌کنند و هم ${num(pb)} را. در میانشان ${num(best)} همانی است که همهٔ بقیه آن را عاد می‌کنند، هر کدام با یک پیکانِ خط‌چینِ یکتا. پس ${num(best)} در این رسته حاصل‌ضربِ ${num(pa)} و ${num(pb)} است.`
				)}</span>
			{/if}
			<span class="faint">{t('Click two numbers to change the pair.', 'برای عوض کردنِ این جفت روی دو عدد بزنید.')}</span>
		</div>
	{:else}
		<div class="kgrid">
			<Svg viewBox="0 0 340 360" maxHeight={390} label={t('The plane, the kernel line of f(x, y) = x + y, and a draggable vector', 'صفحه، خطِ هستهٔ \u2066f(x, y) = x + y\u2069 و برداری که می‌توان کشید')} bind:svg={ksvg} onpointermove={(e) => kdrag && kpos(e)} onpointerup={() => (kdrag = false)} onpointerleave={() => (kdrag = false)}>
				<defs><clipPath id="up-kclip"><rect x="14" y="36" width="312" height="308" rx="10" /></clipPath></defs>
				<rect x="14" y="36" width="312" height="308" rx="10" class="bg" />
				<g clip-path="url(#up-kclip)">
					<line x1="14" y1={KC[1]} x2="326" y2={KC[1]} class="axis" />
					<line x1={KC[0]} y1="36" x2={KC[0]} y2="344" class="axis" />
					<!-- the lines on which f is constant; the kernel is the one where f = 0 -->
					{#each [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6] as c (c)}
						<line {...level(c)} class="lev" />
					{/each}
					<line {...level(0)} class="kline" />
					{#if !onLine}<line {...level(fw)} class="lev now" />{/if}
				</g>
				<SvgTeX x={KX(-1.35)} y={KY(2.85)} tex={'K = \\ker f'} size={15} color="var(--teal)" w={90} h={22} />
				<path d="M {KC[0]} {KC[1]} L {KX(wv[0])} {KY(wv[1])}" class="wvec" class:on={onLine} marker-end={onLine ? 'url(#arrow-teal)' : 'url(#arrow-gold)'} />
				<circle
					cx={KX(wv[0])}
					cy={KY(wv[1])}
					r="16"
					class="handle"
					role="slider"
					tabindex="0"
					aria-label={isolateMath(t('the vector g(1); arrow keys move it', 'بردارِ g(1)؛ با کلیدهای جهت حرکت می‌کند'))}
					aria-valuenow={wv[0]}
					aria-valuetext="({wv[0]}, {wv[1]})"
					onpointerdown={kdown}
					onkeydown={kkey}
				/>
				<circle cx={KX(wv[0])} cy={KY(wv[1])} r="6" class="knob" class:on={onLine} />
				<SvgTeX x={KX(wv[0]) + (wv[0] > 2.2 ? -30 : 30)} y={KY(wv[1]) + (wv[1] > 2.6 ? 18 : -16)} tex={'g(1)'} size={15} color={onLine ? 'var(--teal)' : 'var(--gold-bright)'} w={50} h={20} />
				<text x="16" y="24" class="t-ui">{t('the plane, with the lines where f is constant', 'صفحه، با خط‌هایی که \u2066f\u2069 رویشان ثابت است')}</text>
			</Svg>
			<Svg viewBox="0 0 300 360" maxHeight={390} label={t('The commutative diagram of the kernel’s universal property', 'نمودار جابه‌جاییِ ویژگیِ جهانیِ هسته')}>
				<text x="10" y="24" class="t-ui">{t('the diagram', 'نمودار')}</text>
				<SvgTeX x={60} y={82} tex={'\\R'} size={20} w={30} h={26} />
				<SvgTeX x={60} y={232} tex="K" size={20} color="var(--teal)" w={30} h={26} />
				<SvgTeX x={180} y={157} tex={'\\R^2'} size={20} w={40} h={26} />
				<SvgTeX x={272} y={157} tex={'\\R'} size={20} w={30} h={26} />
				<path d="M 78 92 L 158 146" class="dg g" marker-end="url(#arrow-gold)" />
				<SvgTeX x={126} y={102} tex="g" size={17} color="var(--gold-bright)" w={20} h={22} />
				<path d="M 78 222 L 158 168" class="dg k" marker-end="url(#arrow-teal)" />
				<SvgTeX x={126} y={213} tex={'\\iota'} size={17} color="var(--teal)" w={20} h={20} />
				<path d="M 204 157 L 254 157" class="dg" marker-end="url(#arrow-ivory)" />
				<SvgTeX x={229} y={140} tex="f" size={17} w={20} h={22} />
				<path d="M 60 102 L 60 210" class="dg dash" class:ghost={!onLine} marker-end="url(#arrow-violet)" />
				<SvgTeX x={38} y={157} tex={'\\hat g'} size={17} color={onLine ? 'var(--violet)' : 'var(--ink-faint)'} w={24} h={24} />
				{#if !onLine}
					<g transform="translate(60 157)" class="cross"><line x1="-8" y1="-8" x2="8" y2="8" /><line x1="-8" y1="8" x2="8" y2="-8" /></g>
				{/if}
				{#if onLine}
					<SvgTeX x={150} y={290} tex={`f(g(1)) = ${fmt(wv[0])} + ${term(wv[1])} = 0`} size={15} color="var(--teal)" w={290} h={24} />
					<SvgTeX x={150} y={322} tex={`\\hat g(1) = ${fmt(wv[0])}\\cdot(1,-1),\\quad g = \\iota\\circ\\hat g`} size={15} color="var(--violet)" w={290} h={24} />
				{:else}
					<SvgTeX x={150} y={290} tex={`f(g(1)) = ${fmt(wv[0])} + ${term(wv[1])} = ${fmt(fw)} \\neq 0`} size={15} color="var(--rose)" w={290} h={24} />
					<SvgTeX x={150} y={322} tex={t('\\text{no }\\hat g\\text{ exists}', '\\text{نگاشتِ $\\hat g$ وجود ندارد}')} size={15} color="var(--ink-dim)" w={290} h={24} />
				{/if}
			</Svg>
		</div>
		<div class="readout ui">
			<span>
				{#if isFa()}
					<TeX tex={'g(1)'} /> را بکشید. وقتی <TeX tex={'f\\circ g = 0'} />، این بردار روی خطِ هسته می‌افتد و دقیقاً یک <TeX tex={'\\hat g\\colon \\R\\to K'} /> هست که <TeX tex={'\\iota\\circ\\hat g = g'} />: همان بردار، این بار به‌عنوان عضوی از <TeX tex="K" />.
				{:else}
					Drag <TeX tex={'g(1)'} />. When <TeX tex={'f\\circ g = 0'} />, the vector lies on the kernel line, and there is exactly one <TeX tex={'\\hat g\\colon \\R\\to K'} /> with <TeX tex={'\\iota\\circ\\hat g = g'} />: the same vector, now seen as an element of <TeX tex="K" />.
				{/if}
			</span>
		</div>
	{/if}

	<Controls align="between">
		<Segmented
			bind:value={tab}
			label={t('Which universal property', 'کدام ویژگیِ جهانی')}
			options={[
				{ value: 'set', label: t('Product of sets', 'ضربِ مجموعه‌ها') },
				{ value: 'gcd', label: t('Divisors', 'مقسوم‌علیه‌ها') },
				{ value: 'ker', label: t('Kernel', 'هسته') }
			]}
		/>
		{#if tab === 'gcd'}
			<Segmented
				bind:value={coMode}
				label={t('Product or coproduct', 'حاصل‌ضرب یا هم‌ضرب')}
				options={[
					{ value: 'gcd', label: t('product (gcd)', 'حاصل‌ضرب (ب.م.م)') },
					{ value: 'lcm', label: t('coproduct (lcm)', 'هم‌ضرب (ک.م.م)') }
				]}
			/>
		{/if}
	</Controls>
</div>

<style>
	.up {
		padding-top: 0.8rem;
	}
	.box {
		fill: rgba(116, 169, 255, 0.05);
		stroke: rgba(116, 169, 255, 0.3);
		stroke-width: 1.2;
	}
	.box.prod {
		fill: rgba(164, 147, 255, 0.06);
		stroke: rgba(164, 147, 255, 0.45);
	}
	.proj {
		fill: none;
		stroke: rgba(139, 134, 118, 0.45);
		stroke-width: 1.2;
		stroke-dasharray: 3 4;
	}
	.mf,
	.mg,
	.mh {
		fill: none;
		stroke-width: 2;
		transition: opacity 0.25s;
	}
	.mf {
		stroke: #f2d08f;
	}
	.mg {
		stroke: #5fd6cf;
	}
	.mh {
		stroke: #a493ff;
		stroke-width: 2.4;
	}
	.mh.wrong {
		stroke: #f28db6;
	}
	.dim {
		opacity: 0.22;
	}
	.dotX {
		fill: #f4d79c;
		stroke: #0b1122;
		stroke-width: 1.5;
		cursor: pointer;
	}
	.el.act .dotX {
		filter: url(#glow-strong);
		stroke: #fff;
	}
	.dotA {
		fill: #f2d08f;
	}
	.dotB {
		fill: #5fd6cf;
	}
	.pair {
		fill: rgba(164, 147, 255, 0.08);
		stroke: rgba(164, 147, 255, 0.35);
		cursor: pointer;
		transition: all 0.2s;
	}
	.pair:hover {
		fill: rgba(164, 147, 255, 0.2);
	}
	.pair.hit {
		fill: rgba(164, 147, 255, 0.32);
		stroke: #a493ff;
		filter: url(#glow);
	}
	.readout {
		padding: 0.3rem 1.2rem 0.6rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		text-align: center;
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 0.5rem;
		justify-content: center;
		align-items: center;
	}
	.readout.tall {
		flex-direction: column;
		min-height: 6.6rem;
	}
	.readout .eq {
		font-size: 1.1rem;
		color: var(--gold-bright);
	}
	.readout .faint {
		color: var(--ink-faint);
	}
	.ok {
		color: var(--green);
	}
	.bad {
		color: var(--rose);
	}
	.table {
		display: grid;
		gap: 0.35rem;
		padding: 0 1rem 0.8rem;
		justify-content: center;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem 0.6rem;
		padding: 0.2rem 0.5rem;
		border-radius: 8px;
		font-size: 0.85rem;
	}
	.row.act {
		background: rgba(244, 215, 156, 0.06);
	}
	.fl {
		color: var(--ink-dim);
	}
	.hasse {
		fill: none;
		stroke: rgba(235, 229, 213, 0.24);
		stroke-width: 1.5;
	}
	.leg {
		fill: none;
		stroke: #5fd6cf;
		stroke-width: 2.4;
	}
	.uniq {
		fill: none;
		stroke: #f2d08f;
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}
	.dnode {
		fill: #0d1426;
		stroke: rgba(235, 229, 213, 0.35);
		stroke-width: 1.4;
		cursor: pointer;
		transition: all 0.25s var(--ease);
	}
	.dnode.cone {
		fill: rgba(164, 147, 255, 0.22);
		stroke: #a493ff;
	}
	.dnode.sel {
		stroke: #5fd6cf;
		stroke-width: 2.6;
	}
	.dnode.best {
		fill: #f2d08f;
		stroke: #fff6dc;
		filter: url(#glow-strong);
	}
	.dnode.best.sel {
		stroke: #5fd6cf;
	}
	.kgrid {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: 0.6rem;
		padding: 0 0.8rem;
	}
	@container figure (max-width: 40rem) {
		.kgrid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	/* a phone: keep each row of the table on one line */
	@container figure (max-width: 30rem) {
		.table {
			padding: 0 0.4rem 0.8rem;
		}
		.row {
			flex-wrap: nowrap;
			gap: 0.3rem 0.4rem;
			padding: 0.2rem 0.3rem;
		}
	}
	.bg {
		fill: rgba(5, 9, 18, 0.55);
		stroke: rgba(216, 178, 110, 0.18);
	}
	.lev {
		stroke: rgba(95, 214, 207, 0.2);
		stroke-width: 1.2;
	}
	.lev.now {
		stroke: #f28db6;
		stroke-width: 1.8;
		stroke-dasharray: 6 4;
	}
	.axis {
		stroke: rgba(235, 229, 213, 0.25);
	}
	.kline {
		stroke: #5fd6cf;
		stroke-width: 2.4;
		filter: url(#glow);
	}
	.wvec {
		stroke: #f2d08f;
		stroke-width: 2.6;
	}
	.wvec.on {
		stroke: #5fd6cf;
	}
	.handle {
		fill: rgba(242, 208, 143, 0.12);
		stroke: rgba(242, 208, 143, 0.5);
		cursor: grab;
		touch-action: none;
	}
	.knob {
		fill: #f2d08f;
		pointer-events: none;
	}
	.knob.on {
		fill: #5fd6cf;
	}
	.dg {
		fill: none;
		stroke: #ebe5d5;
		stroke-width: 2;
	}
	.dg.g {
		stroke: #f2d08f;
	}
	.dg.k {
		stroke: #5fd6cf;
	}
	.cross line {
		stroke: #f28db6;
		stroke-width: 3;
		stroke-linecap: round;
	}
	.dg.dash {
		stroke: #a493ff;
		stroke-dasharray: 5 4;
		transition: opacity 0.3s;
	}
	.dg.ghost {
		opacity: 0.3;
	}
</style>
