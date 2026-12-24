<script lang="ts">
	// 0 → ℤ --×m--> ℤ --mod k--> ℤ/k → 0, drawn with beads. A filled teal bead is
	// killed by the next map (it lies in the kernel); a gold ring marks a bead that
	// the previous map produces (it lies in the image). Exactness = every teal bead
	// wears a ring and every ring sits on a teal bead. A killed bead without a ring
	// turns rose: it is a gap, i.e. homology. Touching a bead follows it to the end.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, t } from '$lib/i18n';

	let m = $state(2);
	let k = $state(2);
	/** the bead being followed: column 0 = the left ℤ, column 1 = the middle ℤ */
	let hover = $state<{ col: 0 | 1; i: number } | null>(null);

	const LEFT = [-3, -2, -1, 0, 1, 2, 3];
	const MID = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
	const Y0 = 206;
	const xL = 138;
	const xM = 326;
	const cR: [number, number] = [520, Y0];
	const yMid = (i: number) => Y0 - i * 24; // bead i of the middle ℤ
	const yLeft = (j: number) => Y0 - j * 46;
	const mod = (a: number, b: number) => ((a % b) + b) % b;
	const minus = (v: number) => (v < 0 ? '−' + -v : String(v));
	const ringPos = (r: number) => {
		// 0 faces the incoming map; for even k the clock is turned a little, so that no bead hides behind another
		const a = Math.PI - (k % 2 ? 0 : Math.PI / (2 * k)) - (2 * Math.PI * r) / k;
		return [cR[0] + 50 * Math.cos(a), cR[1] - 50 * Math.sin(a)] as [number, number];
	};
	const upPath = (j: number) => `M ${xL + 9} ${yLeft(j)} C ${xL + 84} ${yLeft(j)} ${xM - 84} ${yMid(m * j)} ${xM - 13} ${yMid(m * j)}`;
	const downPath = (i: number) => {
		const p = ringPos(mod(i, k));
		return `M ${xM + 46} ${yMid(i)} C ${xM + 92} ${yMid(i)} ${cR[0] - 112} ${p[1]} ${p[0] - 13} ${p[1]}`;
	};

	const isComplex = $derived(m % k === 0);
	const exactLeft = $derived(m !== 0);
	const exactMid = $derived(m === k);
	const allExact = $derived(exactLeft && exactMid);
	/** the bead of the middle column that is being followed (if any) */
	const midHot = $derived(hover === null ? null : hover.col === 1 ? hover.i : m * hover.i);
	const leftHot = $derived(hover?.col === 0 ? hover.i : null);

	// On a narrow plate the drawing is scaled down; scale its labels up (ks ≥ 1) so they stay readable.
	let width = $state(640);
	const ks = $derived(Math.min(1.5, Math.max(1, (0.85 * 640) / (width || 640))));

	const presets = [
		{ m: 2, k: 2 },
		{ m: 4, k: 2 },
		{ m: 0, k: 3 },
		{ m: 2, k: 4 }
	];
</script>

<div class="beads" bind:clientWidth={width}>
	<Svg viewBox="0 0 640 {410 + 8 * (ks - 1)}" maxHeight={440} label={t('Beads for the groups of the sequence 0, Z, Z, Z/k, 0 and the maps between them', 'مهره‌هایی برای گروه‌های دنبالهٔ ۰، Z، Z، Z/k، ۰ و نگاشت‌های میانشان')}>
		<defs>
			<clipPath id="eb-window"><rect x="0" y="46" width="640" height="320" /></clipPath>
		</defs>
		<!-- the sequence itself -->
		<SvgTeX x={44} y={22} tex={'0'} size={18 * ks} color="var(--ink-dim)" w={40 * ks} h={28 * ks} />
		<SvgTeX x={xL} y={22} tex={'\\mathbb Z'} size={19 * ks} color="var(--ink-bright)" w={40 * ks} h={28 * ks} />
		<SvgTeX x={xM} y={22} tex={'\\mathbb Z'} size={19 * ks} color="var(--ink-bright)" w={40 * ks} h={28 * ks} />
		<SvgTeX x={cR[0]} y={22} tex={`\\mathbb Z/${k}`} size={19 * ks} color="var(--ink-bright)" w={70 * ks} h={28 * ks} />
		<SvgTeX x={618} y={22} tex={'0'} size={18 * ks} color="var(--ink-dim)" w={40 * ks} h={28 * ks} />
		<line x1="60" y1="22" x2={xL - 22} y2="22" class="top" marker-end="url(#arrow-dim)" />
		<line x1={xL + 22} y1="22" x2={xM - 22} y2="22" class="top" marker-end="url(#arrow-ivory)" />
		<line x1={xM + 22} y1="22" x2={cR[0] - 40} y2="22" class="top" marker-end="url(#arrow-ivory)" />
		<line x1={cR[0] + 40} y1="22" x2="602" y2="22" class="top" marker-end="url(#arrow-dim)" />
		<SvgTeX x={(xL + xM) / 2} y={40} tex={`\\times ${m}`} size={15 * ks} color="var(--gold-bright)" w={60 * ks} h={22 * ks} />
		<SvgTeX x={(xM + cR[0]) / 2 - 8} y={40} tex={`\\text{mod } ${k}`} size={15 * ks} color="var(--teal)" w={80 * ks} h={22 * ks} />

		<g clip-path="url(#eb-window)">
			<!-- the map ×m, a thread from every bead to its image (some leave the picture) -->
			{#each LEFT as j (j)}
				<path d={upPath(j)} class="map" class:hot={leftHot === j || (hover?.col === 1 && midHot === m * j)} />
			{/each}
			<!-- the map mod k: what goes to 0 is killed (teal) -->
			{#each MID as i (i)}
				<path d={downPath(i)} class="map down" class:dead={mod(i, k) === 0} class:hot={midHot === i} />
			{/each}
		</g>

		<!-- left ℤ -->
		<text x={xL} y={yLeft(3) - 16} class="dots" text-anchor="middle">⋮</text>
		<text x={xL} y={yLeft(-3) + 28} class="dots" text-anchor="middle">⋮</text>
		{#each LEFT as j (j)}
			{@const inKer = m === 0 || j === 0}
			{@const inIm = j === 0}
			{@const gap = inKer && !inIm}
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<g onpointerenter={() => (hover = { col: 0, i: j })} onpointerleave={(e) => e.pointerType === 'mouse' && (hover = null)} class="hit">
				<circle cx={xL} cy={yLeft(j)} r="18" fill="transparent" />
				{#if gap}<circle cx={xL} cy={yLeft(j)} r="13" class="gapglow" />{/if}
				<circle cx={xL} cy={yLeft(j)} r="8" class="bead" class:ker={inKer} class:gap class:hov={leftHot === j} />
				{#if inIm}<circle cx={xL} cy={yLeft(j)} r="12" class="ring" />{/if}
			</g>
			<text x={xL - 22} y={yLeft(j) + 4 + (ks - 1) * 6} class="num" text-anchor="end" style="font-size:{14 * ks}px">{minus(j)}</text>
		{/each}

		<!-- middle ℤ -->
		<text x={xM} y={yMid(6) - 14} class="dots" text-anchor="middle">⋮</text>
		<text x={xM} y={yMid(-6) + 26} class="dots" text-anchor="middle">⋮</text>
		{#each MID as i (i)}
			{@const inKer = i % k === 0}
			{@const inIm = m === 0 ? i === 0 : i % m === 0}
			{@const gap = inKer && !inIm}
			{@const bad = inIm && !inKer}
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<g onpointerenter={() => (hover = { col: 1, i })} onpointerleave={(e) => e.pointerType === 'mouse' && (hover = null)} class="hit">
				<rect x={xM - 22} y={yMid(i) - 12} width="44" height="24" fill="transparent" />
				{#if gap || bad}<circle cx={xM} cy={yMid(i)} r="13" class="gapglow" class:bad />{/if}
				<circle cx={xM} cy={yMid(i)} r="7.5" class="bead" class:ker={inKer} class:gap class:hov={midHot === i} />
				{#if inIm}<circle cx={xM} cy={yMid(i)} r="11.5" class="ring" class:bad />{/if}
			</g>
			<text x={xM + 22} y={yMid(i) + 5 + (ks - 1) * 5} class="num" style="font-size:{(13 + 3 * (ks - 1)) * ks}px">{minus(i)}</text>
		{/each}

		<!-- ℤ/k as a clock: everything is killed by the map to 0, everything is reached -->
		<circle cx={cR[0]} cy={cR[1]} r="50" class="clock" />
		{#each Array.from({ length: k }, (_, r) => r) as r (r)}
			{@const p = ringPos(r)}
			<circle cx={p[0]} cy={p[1]} r="8" class="bead ker" class:hov={midHot !== null && mod(midHot, k) === r} />
			<circle cx={p[0]} cy={p[1]} r="12" class="ring" />
			<text x={cR[0] + (p[0] - cR[0]) * 0.52} y={cR[1] + (p[1] - cR[1]) * 0.52 + 5} class="num" text-anchor="middle" style="font-size:{14 * ks}px">{r}</text>
		{/each}

		<!-- verdicts under each column -->
		<g class="verdicts" style="font-size:{14 * ks}px">
			<text x={xL} y={398} text-anchor="middle" class:ok={exactLeft} class:no={!exactLeft}>{exactLeft ? t('exact', 'دقیق') : t('gap', 'شکاف')}</text>
			<text x={xM} y={398} text-anchor="middle" class:ok={exactMid} class:no={!exactMid && isComplex} class:bad={!isComplex}
				>{exactMid ? t('exact', 'دقیق') : isComplex ? t('gap', 'شکاف') : t('not a complex', 'همبافت نیست')}</text
			>
			<text x={cR[0]} y={398} text-anchor="middle" class="ok">{t('exact', 'دقیق')}</text>
		</g>
	</Svg>

	<div class="read ui">
		<span class="legend"><span class="b ker"></span>{t('killed by the next map (kernel)', 'نگاشت بعدی آن را می‌کشد (هسته)')}</span>
		<span class="legend"><span class="b ring"></span>{t('produced by the previous map (image)', 'نگاشت قبلی آن را ساخته است (نگاره)')}</span>
		<span class="legend"><span class="b gap"></span>{t('killed, but not produced: a gap', 'کشته می‌شود ولی ساخته نشده است: شکاف')}</span>
	</div>
	<div class="verdict" class:yes={allExact}>
		{#if allExact}
			{#if isFa()}
				دنبالهٔ <TeX tex={`0 \\to \\mathbb Z \\xrightarrow{\\times ${m}} \\mathbb Z \\xrightarrow{\\bmod ${k}} \\mathbb Z/${k} \\to 0`} />
				<b>دقیق کوتاه</b> است: نه چیزی گم می‌شود، نه چیزی اضافه می‌آید.
			{:else}
				<TeX tex={`0 \\to \\mathbb Z \\xrightarrow{\\times ${m}} \\mathbb Z \\xrightarrow{\\bmod ${k}} \\mathbb Z/${k} \\to 0`} /> is <b>short exact</b>: nothing lost, nothing extra.
			{/if}
		{:else if !isComplex}
			{#if isFa()}
				این حتی همبافت زنجیری هم نیست: <TeX tex={`1 \\mapsto ${m} \\mapsto ${mod(m, k)} \\neq 0`} />. پس «نگاره درون هسته است» برقرار نیست (حلقه‌های کهربایی).
			{:else}
				Not even a chain complex: <TeX tex={`1 \\mapsto ${m} \\mapsto ${mod(m, k)} \\neq 0`} />, so “image inside kernel” fails (amber rings).
			{/if}
		{:else}
			{#if isFa()}
				همبافت زنجیری هست، ولی دقیق نیست. شکافِ وسط <TeX tex={m === 0 ? `\\ker/\\im = ${k === 1 ? '' : k}\\mathbb Z / 0 \\cong \\mathbb Z` : `\\ker/\\im = ${k === 1 ? '' : k}\\mathbb Z/${m}\\mathbb Z \\cong \\mathbb Z/${m / k}`} /> است{#if !exactLeft}
					و شکافِ ستون اول <TeX tex={'\\mathbb Z/0 \\cong \\mathbb Z'} />{/if}. شکاف یعنی گروه همولوژی.
			{:else}
				A chain complex, but not exact. The gap in the middle is <TeX tex={m === 0 ? `\\ker/\\im = ${k === 1 ? '' : k}\\mathbb Z / 0 \\cong \\mathbb Z` : `\\ker/\\im = ${k === 1 ? '' : k}\\mathbb Z/${m}\\mathbb Z \\cong \\mathbb Z/${m / k}`} />{#if !exactLeft}, and the gap in the first column is <TeX tex={'\\mathbb Z/0 \\cong \\mathbb Z'} />{/if}. A gap is a homology group.
			{/if}
		{/if}
	</div>
	<Controls>
		<Stepper bind:value={m} min={0} max={6} label={t('first map: multiply by', 'نگاشت اول: ضرب در')} />
		<Stepper bind:value={k} min={1} max={6} label={t('second map: remainder mod', 'نگاشت دوم: باقی‌مانده به پیمانهٔ')} />
		<span class="pre">
			{#each presets as p (`${p.m},${p.k}`)}
				<Button variant="ghost" active={m === p.m && k === p.k} onclick={() => ((m = p.m), (k = p.k))}><TeX tex={`\\times ${p.m},\\ \\text{mod }${p.k}`} /></Button>
			{/each}
		</span>
	</Controls>
</div>

<style>
	.top {
		stroke: rgba(235, 229, 213, 0.55);
		stroke-width: 1.4;
	}
	.map {
		fill: none;
		stroke: rgba(242, 208, 143, 0.34);
		stroke-width: 1.4;
		transition: stroke 0.2s;
	}
	.map.down {
		stroke: rgba(235, 229, 213, 0.13);
		stroke-width: 1.1;
	}
	.map.down.dead {
		stroke: rgba(95, 214, 207, 0.42);
		stroke-width: 1.4;
	}
	.map.hot {
		stroke: var(--gold-bright);
		stroke-width: 2.6;
	}
	.map.down.hot {
		stroke: var(--ink-bright);
		stroke-width: 2.4;
	}
	.map.down.dead.hot {
		stroke: var(--teal);
		stroke-width: 2.6;
	}
	.bead {
		fill: #1a2135;
		stroke: rgba(235, 229, 213, 0.45);
		stroke-width: 1.2;
		transition: fill 0.3s var(--ease);
	}
	.bead.ker {
		fill: var(--teal);
		stroke: #0b1020;
	}
	.bead.gap {
		fill: var(--rose);
	}
	.bead.hov {
		stroke: #fff;
		stroke-width: 2.4;
	}
	.ring {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.2;
	}
	.ring.bad {
		stroke: var(--amber);
		stroke-dasharray: 4 3;
	}
	.gapglow {
		fill: rgba(242, 141, 182, 0.28);
		filter: url(#glow-strong);
	}
	.gapglow.bad {
		fill: rgba(244, 181, 95, 0.26);
	}
	.hit {
		cursor: pointer;
	}
	.num {
		font-family: var(--font-ui);
		fill: var(--ink-dim) !important;
		pointer-events: none;
	}
	.dots {
		fill: var(--ink-faint) !important;
		font-size: 16px;
	}
	.clock {
		fill: rgba(95, 214, 207, 0.05);
		stroke: rgba(95, 214, 207, 0.35);
		stroke-width: 1.2;
		stroke-dasharray: 3 4;
	}
	.verdicts text {
		font-family: var(--font-ui);
		font-size: inherit !important;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		font-weight: 650;
	}
	.verdicts .ok {
		fill: var(--green) !important;
	}
	.verdicts .no {
		fill: var(--rose) !important;
	}
	.verdicts .bad {
		fill: var(--amber) !important;
	}
	.read {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem 1.2rem;
		font-size: 0.76rem;
		color: var(--ink-dim);
		padding: 0.3rem 1rem 0;
	}
	.legend {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}
	.b {
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 50%;
		display: inline-block;
		flex: none;
	}
	.b.ker {
		background: var(--teal);
	}
	.b.ring {
		border: 2px solid var(--gold-bright);
	}
	.b.gap {
		background: var(--rose);
		box-shadow: 0 0 8px var(--rose);
	}
	.verdict {
		text-align: center;
		padding: 0.7rem 1.2rem 0.8rem;
		min-height: 3.6rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
	.verdict.yes {
		color: var(--ink-bright);
	}
	.verdict.yes b {
		color: var(--green);
	}
	.pre {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
</style>
