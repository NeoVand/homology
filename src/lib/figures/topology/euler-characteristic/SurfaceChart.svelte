<script lang="ts">
	// Figure: the classification of closed surfaces as a chart. One direction is χ, the other orientable or not;
	// every closed connected surface sits in exactly one cell. From any surface one can go on by adding a handle
	// (χ − 2) or a cross-cap (χ − 1); an arrow shows the step.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { addCrossCap, addHandle, chainOutline, chiOf, type ClosedSurface } from './surfaces';

	const LAST = -4;
	const chis = [2, 1, 0, -1, -2, -3, -4];
	const cells: ClosedSurface[] = [
		...[0, 1, 2, 3].map((n) => ({ orientable: true, n })),
		...[1, 2, 3, 4, 5, 6].map((n) => ({ orientable: false, n }))
	];
	const id = (s: ClosedSurface) => `${s.orientable ? 'o' : 'n'}${s.n}`;
	const symbol = (s: ClosedSurface) =>
		s.orientable ? ['S^2', 'T^2', '\\Sigma_2', '\\Sigma_3'][s.n] : ['', '\\RP^2', 'K', 'N_3', 'N_4', 'N_5', 'N_6'][s.n];
	const name = (s: ClosedSurface) =>
		s.orientable
			? s.n === 0
				? t('the sphere', 'کره')
				: s.n === 1
					? t('the torus', 'چنبره')
					: t(`the surface of genus ${s.n}`, `سطحِ گونهٔ ${num(s.n)}`)
			: s.n === 1
				? t('the projective plane', 'صفحهٔ تصویری')
				: s.n === 2
					? t('the Klein bottle', 'بطری کلاین')
					: t(`the sphere with ${['three', 'four', 'five', 'six'][s.n - 3]} cross-caps`, `کره‌ای با ${['سه', 'چهار', 'پنج', 'شش'][s.n - 3]} کلاهک ضربدری`);
	const word = (s: ClosedSurface) =>
		s.orientable
			? s.n === 1
				? 'aba^{-1}b^{-1}'
				: s.n === 2
					? 'a_1b_1a_1^{-1}b_1^{-1}\\,a_2b_2a_2^{-1}b_2^{-1}'
					: 'a_1b_1a_1^{-1}b_1^{-1}\\cdots a_3b_3a_3^{-1}b_3^{-1}'
			: s.n <= 3
				? ['', 'aa', 'aabb', 'aabbcc'][s.n]
				: `a_1a_1\\cdots a_${s.n}a_${s.n}`;

	let picked = $state.raw<ClosedSurface>({ orientable: true, n: 0 });
	let from = $state.raw<ClosedSurface | null>(null);
	let step = $state<'handle' | 'cap' | null>(null);
	let cw = $state(640);
	const chi = $derived(chiOf(picked));
	/** the number of loops in the gluing pattern */
	const loops = $derived(picked.orientable ? 2 * picked.n : picked.n);

	function go(kind: 'handle' | 'cap') {
		from = picked;
		step = kind;
		picked = kind === 'handle' ? addHandle(picked) : addCrossCap(picked);
	}
	function pick(s: ClosedSurface) {
		picked = s;
		from = null;
		step = null;
	}

	/** on narrow screens the chart is transposed: χ runs down the page */
	const vert = $derived(cw < 560);
	/** half the width and height of a cell; in a low cell the symbol stands beside the picture */
	const HW = $derived(vert ? 49 : 34);
	const HH = $derived(vert ? 27 : 40);
	const at = (c: number, o: boolean): [number, number] => (vert ? [o ? 124 : 240, 82 + (2 - c) * 64] : [134 + (2 - c) * 76, o ? 128 : 250]);
	const vb = $derived(vert ? '0 14 320 500' : '0 0 640 312');

	/** the arrow for the last step, and a place for its label */
	const arrow = $derived.by(() => {
		if (!from) return null;
		const [x0, y0] = at(chiOf(from), from.orientable);
		const [x1, y1] = at(chi, picked.orientable);
		if (from.orientable !== picked.orientable)
			return vert
				? { d: `M ${x0 + HW} ${y0} C ${x0 + HW + 18} ${y0} ${x1 - HW - 22} ${y1} ${x1 - HW - 5} ${y1}`, l: [(x0 + x1) / 2 + 16, (y0 + y1) / 2 + 5] }
				: { d: `M ${x0} ${y0 + HH} C ${x0} ${y0 + HH + 34} ${x1} ${y0 + HH + 4} ${x1} ${y1 - HH - 7}`, l: [x1 + 22, y0 + HH + 26] };
		if (vert) {
			const s = picked.orientable ? -1 : 1;
			const [x, b] = [x0 + s * HW, 26];
			return { d: `M ${x} ${y0} C ${x + s * b} ${y0 + 16} ${x + s * b} ${y1 - 16} ${x + s * 7} ${y1 - 4}`, l: [x + s * 20, (y0 + y1) / 2 + 5] };
		}
		const y = y0 - HH;
		return { d: `M ${x0} ${y} C ${x0 + 14} ${y - 26} ${x1 - 14} ${y - 26} ${x1 - 3} ${y - 7}`, l: [(x0 + x1) / 2, y - 24] };
	});

	const caps = (n: number): [number, number][] =>
		n === 1 ? [[0, 0]] : Array.from({ length: n }, (_, k) => [Math.cos((k / n) * 2 * Math.PI - Math.PI / 2) * (n > 4 ? 13 : 11.5), Math.sin((k / n) * 2 * Math.PI - Math.PI / 2) * (n > 4 ? 13 : 11.5)]);
	/** half-width and half-height of a ring, distance between rings, half-width of its hole */
	const ring = [
		[0, 0, 0, 0],
		[28, 18, 0, 10],
		[18, 16, 25, 7],
		[13, 14, 18, 5.2]
	];
</script>

<div class="wrap" bind:clientWidth={cw}>
	<Svg viewBox={vb} maxHeight={vert ? 600 : 345} label={t('A chart of closed surfaces by Euler characteristic and orientability', 'جدولِ سطح‌های بسته؛ یک طرفش مشخصهٔ اویلر است و طرفِ دیگرش جهت‌پذیر بودن یا نبودن')}>
		<defs>
			<radialGradient id="chart-or" gradientUnits="userSpaceOnUse" cx="-9" cy="-11" r="40">
				<stop offset="0" stop-color="var(--day, #eaf2ff) var(--night, #9cc3ff)" /><stop offset="0.4" stop-color="var(--day, #a9c6f7) var(--night, #4a72bd)" /><stop offset="1" stop-color="var(--day, #5d86d6) var(--night, #16234a)" />
			</radialGradient>
			<radialGradient id="chart-non" gradientUnits="userSpaceOnUse" cx="-9" cy="-11" r="40">
				<stop offset="0" stop-color="var(--day, #fff0f5) var(--night, #ffc0d6)" /><stop offset="0.4" stop-color="var(--day, #f2abc8) var(--night, #b0567f)" /><stop offset="1" stop-color="var(--day, #c8588d) var(--night, #3a1732)" />
			</radialGradient>
			<marker id="chart-head" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#f2d08f" /></marker>
		</defs>
		{#if vert}
			<SvgTeX x={30} y={36} tex="\chi" size={17} w={30} h={24} color="var(--gold-bright)" />
			<text x={at(0, true)[0]} y="40" text-anchor="middle" class="row">{t('orientable', 'جهت‌پذیر')}</text>
			<text x={at(0, false)[0]} y="40" text-anchor="middle" class="row">{t('non-orientable', 'جهت‌ناپذیر')}</text>
			{#each chis as c (c)}
				<text x="30" y={at(c, true)[1] + 5} text-anchor="middle" class="chi">{c < 0 ? `−${-c}` : c}</text>
				<line x1="50" y1={at(c, true)[1]} x2="300" y2={at(c, true)[1]} class="col" />
			{/each}
			<text x={182} y="508" text-anchor="middle" class="row">⋮</text>
		{:else}
			<SvgTeX x={50} y={40} tex="\chi" size={17} w={30} h={24} color="var(--gold-bright)" />
			{#each chis as c (c)}
				<text x={at(c, true)[0]} y="46" text-anchor="middle" class="chi">{c < 0 ? `−${-c}` : c}</text>
				<line x1={at(c, true)[0]} y1="58" x2={at(c, true)[0]} y2="296" class="col" />
			{/each}
			<text x="50" y={at(0, true)[1] + 4} text-anchor="middle" class="row">{t('orientable', 'جهت‌پذیر')}</text>
			{#if isFa()}
				<text x="50" y={at(0, false)[1] + 4} text-anchor="middle" class="row">جهت‌ناپذیر</text>
			{:else}
				<text x="50" y={at(0, false)[1] - 3} text-anchor="middle" class="row">non-</text>
				<text x="50" y={at(0, false)[1] + 12} text-anchor="middle" class="row">orientable</text>
			{/if}
			<text x="632" y="46" text-anchor="end" class="row">…</text>
		{/if}
		{#each chis as c (c)}
			{#each [true, false] as o (o)}
				{#if !cells.some((s) => chiOf(s) === c && s.orientable === o)}
					{@const [x, y] = at(c, o)}
					<rect x={x - HW} y={y - HH} width={2 * HW} height={2 * HH} rx="12" class="empty" />
				{/if}
			{/each}
		{/each}
		{#each cells as s (id(s))}
			{@const [x, y] = at(chiOf(s), s.orientable)}
			{@const on = id(s) === id(picked)}
			<g
				class="cell"
				class:on
				role="button"
				tabindex="0"
				aria-label={name(s)}
				aria-pressed={on}
				onclick={() => pick(s)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(s))}
			>
				<rect x={x - HW} y={y - HH} width={2 * HW} height={2 * HH} rx="12" class="box" />
				<g transform="translate({vert ? x - 14 : x} {vert ? y : y - 12})">
					{#if s.orientable && s.n === 0}
						<circle r="21" class="body" />
						<path d="M -21 0 A 21 6.5 0 0 0 21 0" class="equator" />
						<path d="M -21 0 A 21 6.5 0 0 1 21 0" class="equator back" />
					{:else if s.orientable}
						{@const [a, b, d, h] = ring[s.n]}
						<path d={chainOutline(s.n, a, b, d)} class="body" />
						{#each Array(s.n) as _, k (k)}
							<g transform="translate({(k - (s.n - 1) / 2) * d} -1)">
								<path d="M {-h} 0 Q 0 {h * 0.95} {h} 0 Q 0 {-h * 0.85} {-h} 0 Z" class="hole" />
								<path d="M {-h - 2.4} {-h * 0.22 - 0.8} Q {-h * 0.6} {h * 0.55} 0 {h * 0.55} Q {h * 0.6} {h * 0.55} {h + 2.4} {-h * 0.22 - 0.8}" class="rim" />
							</g>
						{/each}
					{:else}
						<circle r="21" class="body nonor" />
						{#each caps(s.n) as [cx, cy], k (k)}
							{@const q = s.n === 1 ? 5 : 3.5}
							<circle {cx} {cy} r={q * 1.45} class="cc" />
							<path d="M {cx - q} {cy - q} L {cx + q} {cy + q} M {cx - q} {cy + q} L {cx + q} {cy - q}" class="ccx" />
						{/each}
					{/if}
				</g>
				<SvgTeX x={vert ? x + 33 : x} y={vert ? y : y + 25} tex={symbol(s)} size={15} w={vert ? 34 : 60} h={24} color={on ? 'var(--gold-bright)' : 'var(--ink)'} />
			</g>
		{/each}
		{#if arrow}
			<path d={arrow.d} class="arrow" marker-end="url(#chart-head)" />
			<text x={arrow.l[0]} y={arrow.l[1]} text-anchor="middle" class="less">{step === 'handle' ? '−2' : '−1'}</text>
		{/if}
	</Svg>
	<div class="bar ui">
		<Button variant="ghost" disabled={chi - 2 < LAST} onclick={() => go('handle')}>{t('Add a handle', 'یک دسته اضافه کنید')}</Button>
		<Button variant="ghost" disabled={chi - 1 < LAST} onclick={() => go('cap')}>{t('Add a cross-cap', 'یک کلاهک ضربدری اضافه کنید')}</Button>
		<Button variant="subtle" onclick={() => pick(cells[0])}>{t('Back to the sphere', 'برگردید به کره')}</Button>
	</div>
	<div class="detail ui" aria-live="polite">
		<div class="dname"><TeX tex={symbol(picked)} />{t(', ', '، ')}{name(picked)}</div>
		<p class="drow">
			{#if step === 'handle'}
				{#if picked.orientable}
					{t('One more handle:', 'یک دستهٔ دیگر:')} <TeX tex="\chi" />
					{t('goes down by 2, and the surface is still orientable.', '۲ تا کم شد و سطح هنوز جهت‌پذیر است.')}
				{:else}
					{t('One more handle:', 'یک دستهٔ دیگر:')} <TeX tex="\chi" />
					{t('goes down by 2. Beside a cross-cap, a handle is worth two cross-caps.', '۲ تا کم شد. کنارِ یک کلاهک ضربدری، هر دسته به اندازهٔ دو کلاهک می‌ارزد.')}
				{/if}
			{:else if step === 'cap'}
				{#if from?.orientable}
					{t('A cross-cap:', 'یک کلاهک ضربدری:')} <TeX tex="\chi" />
					{t('goes down by 1, and now the surface is non-orientable for good.', '۱ تا کم شد. سطح از اینجا به بعد جهت‌ناپذیر است و راهِ برگشتی هم ندارد.')}
					{#if from.n > 0}
						{t(
							`Beside the cross-cap, ${from.n === 1 ? 'the handle counts' : `the ${from.n} handles count`} as ${2 * from.n} more cross-caps.`,
							`کنارِ این کلاهک، ${from.n === 1 ? 'آن یک دسته' : `آن ${num(from.n)} دسته`} به اندازهٔ ${num(2 * from.n)} کلاهکِ دیگر می‌ارزد.`
						)}
					{/if}
				{:else}
					{t('One more cross-cap:', 'یک کلاهک ضربدریِ دیگر:')} <TeX tex="\chi" /> {t('goes down by 1.', '۱ تا کم شد.')}
				{/if}
			{:else if picked.orientable}
				{#if isFa()}
					جهت‌پذیر، {picked.n === 0 ? 'بدون دسته' : `با ${num(picked.n)} دسته`}:
				{:else}
					Orientable, with {picked.n === 0 ? 'no handles' : picked.n === 1 ? '1 handle' : `${picked.n} handles`}:
				{/if}
				<span class="nw"><TeX tex={`\\chi = 2 - 2g = 2 - 2\\cdot ${picked.n} = ${chi}`} /></span>
			{:else}
				{#if isFa()}
					جهت‌ناپذیر، با {num(picked.n)} کلاهک ضربدری:
				{:else}
					Non-orientable, with {picked.n} cross-cap{picked.n === 1 ? '' : 's'}:
				{/if}
				<span class="nw"><TeX tex={`\\chi = 2 - k = 2 - ${picked.n} = ${chi}`} /></span>
			{/if}
		</p>
		<p class="drow dim">
			{#if loops === 0}
				{t('One point and one disk, whose whole rim is pulled together onto the point:', 'یک نقطه و یک قرص که همهٔ لبه‌اش را در آن نقطه جمع کرده‌ایم:')}
			{:else if isFa()}
				یک نقطه، {num(loops)} حلقه و یک قرص که لبه‌اش را از روی کلمهٔ <TeX tex={word(picked)} /> چسبانده‌ایم:
			{:else}
				One point, {loops} {loops === 1 ? 'loop' : 'loops'} and one disk, glued along <TeX tex={word(picked)} />:
			{/if}
			<span class="nw"><TeX tex={`c_0 - c_1 + c_2 = 1 - ${loops} + 1 = ${chi}`} /></span>
		</p>
	</div>
</div>

<style>
	.wrap {
		padding: 0.6rem 0.8rem 0;
	}
	.row {
		font-family: var(--font-ui);
		font-size: 12.5px !important;
		fill: var(--ink-dim) !important;
	}
	.chi {
		font-family: var(--font-ui);
		font-size: 15px !important;
		font-weight: 650;
		fill: var(--gold-bright) !important;
	}
	.col {
		stroke: rgba(216, 178, 110, 0.08);
		stroke-width: 1;
	}
	.empty {
		fill: #080c18;
		stroke: rgba(235, 229, 213, 0.1);
		stroke-width: 1;
		stroke-dasharray: 3 5;
	}
	.cell {
		cursor: pointer;
		outline: none;
	}
	.box {
		fill: #0b1020;
		stroke: rgba(216, 178, 110, 0.18);
		stroke-width: 1;
		transition:
			fill 0.2s,
			stroke 0.2s;
	}
	.cell:hover .box,
	.cell:focus-visible .box {
		stroke: var(--line-strong);
	}
	.cell.on .box {
		fill: #211f28;
		stroke: var(--gold);
		stroke-width: 1.8;
	}
	.body {
		fill: url(#chart-or);
		stroke: #9cc3ff;
		stroke-opacity: 0.75;
		stroke-width: 1.1;
	}
	.body.nonor {
		fill: url(#chart-non);
		stroke: #ffc0d6;
	}
	.equator {
		fill: none;
		stroke: rgba(235, 240, 255, 0.55);
		stroke-width: 1;
	}
	.equator.back {
		stroke-opacity: 0.4;
		stroke-dasharray: 2 3;
	}
	.hole {
		fill: #0a0f1d;
	}
	.rim {
		fill: none;
		stroke: rgba(220, 234, 255, 0.85);
		stroke-width: 1.1;
		stroke-linecap: round;
	}
	.cc {
		fill: #2a0f24;
		stroke: #ffd3e2;
		stroke-width: 1.1;
	}
	.ccx {
		stroke: #ffd3e2;
		stroke-width: 1.2;
	}
	.arrow {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2;
		pointer-events: none;
	}
	.less {
		font-family: var(--font-ui);
		font-size: 13px !important;
		font-weight: 650;
		fill: var(--gold-bright) !important;
		paint-order: stroke;
		stroke: #0a0e1b;
		stroke-width: 4px;
		pointer-events: none;
	}
	.detail {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		padding: 0.2rem 1.2rem 0.9rem;
		font-size: 0.84rem;
		color: var(--ink-dim);
		min-height: 7.4rem;
	}
	.dname {
		font-family: var(--font-elegant);
		font-size: 1.2rem;
		color: var(--ink-bright);
	}
	.drow {
		margin: 0 !important;
		line-height: 1.6;
	}
	.drow :global(.katex) {
		font-size: 1.12em;
	}
	.dim {
		color: var(--ink-faint);
	}
	.nw {
		white-space: nowrap;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem 0.6rem;
		padding: 0.3rem 0 0.9rem;
	}
</style>
