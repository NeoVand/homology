<script lang="ts">
	// Figure: the pages of the spectral sequence of a filtered complex.
	// Above, the space built in stages F₀ ⊂ F₁ ⊂ F₂, the new cells of each stage bright.
	// Below, the grid: dots are generators placed at (p, q) = (stage, degree − stage); on page
	// E^r the differential d^r joins dots along slope (−r, r − 1); dots that are joined die on
	// the next page; what survives to E^∞ is the homology.
	import { t, num, isFa, isolateMath } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { toys, spectral, aliveOn, differentialsOn, gridPos, LARGE_P } from './spectral';

	type Toy = 'disks' | 'torus' | 'rp2';
	let toyId = $state<Toy>('disks');
	let field = $state<'Q' | 'F2'>('Q');
	let page = $state(1);
	const F = $derived(toys[toyId]);
	const S = $derived(spectral(F, field === 'Q' ? LARGE_P : 2));
	const pages = $derived(Array.from({ length: S.last }, (_, i) => i + 1));
	$effect(() => {
		if (page > S.last) page = S.last;
	});
	const alive = $derived(aliveOn(F, S, page));
	const diffs = $derived(differentialsOn(S, page));
	const dying = $derived(new Set(diffs.flatMap((d) => [d.from, d.to])));

	// ── grid geometry ──
	const PMAX = 2;
	const QMAX = 2;
	const CW = 128;
	const CH = 84;
	const OX = 46;
	const OY = 278;
	const W = OX + CW * (PMAX + 1) + 26;
	const cx = (p: number) => OX + CW * p + CW / 2;
	const cy = (q: number) => OY - CH * q - CH / 2;
	// On a narrow plate the drawings are scaled down; their labels grow (k ≥ 1) so they stay readable.
	let gridW = $state(420);
	const k = $derived(Math.min(1.4, Math.max(1, (0.92 * W) / (gridW || W))));
	const kd = $derived(Math.min(k, 1.2)); // dots: up to three share a cell
	const dotPos = $derived.by(() => {
		const byCell = new Map<string, number[]>();
		F.gens.forEach((g, i) => {
			const [p, q] = gridPos(g);
			const key = `${p},${q}`;
			byCell.set(key, [...(byCell.get(key) ?? []), i]);
		});
		const pos = new Map<number, [number, number]>();
		for (const [key, list] of byCell) {
			const [p, q] = key.split(',').map(Number);
			list.forEach((i, j) => pos.set(i, [cx(p) + (j - (list.length - 1) / 2) * 40, cy(q) + 8]));
		}
		return pos;
	});
	function arrowPath(a: [number, number], b: [number, number]) {
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const L = Math.hypot(dx, dy);
		const ux = dx / L;
		const uy = dy / L;
		const s: [number, number] = [a[0] + ux * 15 * kd, a[1] + uy * 15 * kd];
		const e: [number, number] = [b[0] - ux * 17 * kd, b[1] - uy * 17 * kd];
		const mx = (s[0] + e[0]) / 2 - uy * 24;
		const my = (s[1] + e[1]) / 2 + ux * 24;
		return `M ${s[0]} ${s[1]} Q ${mx} ${my} ${e[0]} ${e[1]}`;
	}

	/** small counts, spelled out in the Persian readout */
	const word = (n: number) => ['', 'یک', 'دو', 'سه'][n] ?? num(n);

	// ── the space, stage by stage ──
	let filmW = $state(690);
	const FW = 690;
	const kf = $derived(Math.min(1.75, Math.max(1, (0.92 * FW) / (filmW || FW))));
	type Cell = { name: string; d: string; fill?: boolean; label: [number, number]; arrow?: string };
	const dot = (x: number, y: number) => `M ${x - 5} ${y} a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0 Z`;
	const ring = (x: number, y: number, r: number) => `M ${x - r} ${y} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
	const arrowHead = (x: number, y: number, a: number) => {
		const u = [Math.cos(a), Math.sin(a)];
		const z = 6;
		return `M ${x - u[0] * z - u[1] * z} ${y - u[1] * z + u[0] * z} L ${x + u[0] * z * 0.6} ${y + u[1] * z * 0.6} L ${x - u[0] * z + u[1] * z} ${y - u[1] * z - u[0] * z}`;
	};
	// each picture is drawn in a box 210 × 116
	const pictures: Record<Toy, Cell[]> = {
		disks: [
			{ name: 'e', d: ring(46, 58, 32), fill: true, label: [46, 58] },
			{ name: 'f', d: ring(164, 58, 32), fill: true, label: [164, 58] },
			{ name: 'c', d: ring(46, 58, 32), label: [16, 24] },
			{ name: 'b', d: ring(164, 58, 32), label: [194, 24] },
			{ name: 't', d: 'M 78 58 L 132 58', label: [105, 42] },
			{ name: 'v', d: dot(78, 58), label: [90, 74] },
			{ name: 'w', d: dot(132, 58), label: [120, 74] }
		],
		torus: [
			{ name: 's', d: 'M 65 18 H 145 V 98 H 65 Z', fill: true, label: [105, 58] },
			{ name: 'a', d: 'M 65 18 H 145 M 65 98 H 145', label: [105, 112], arrow: `${arrowHead(107, 18, 0)} ${arrowHead(107, 98, 0)}` },
			{ name: 'b', d: 'M 65 98 V 18 M 145 98 V 18', label: [164, 58], arrow: `${arrowHead(65, 56, -Math.PI / 2)} ${arrowHead(145, 56, -Math.PI / 2)}` },
			{ name: 'v', d: [dot(65, 18), dot(145, 18), dot(65, 98), dot(145, 98)].join(' '), label: [48, 108] }
		],
		rp2: [
			{ name: 's', d: ring(105, 58, 42), fill: true, label: [105, 58] },
			{ name: 'a', d: ring(105, 58, 42), label: [105, 112], arrow: `${arrowHead(105, 16, Math.PI)} ${arrowHead(105, 100, 0)}` },
			{ name: 'v', d: `${dot(63, 58)} ${dot(147, 58)}`, label: [44, 58] }
		]
	};
	const cells = $derived(
		pictures[toyId].map((c) => {
			const i = F.gens.findIndex((g) => g.name === c.name);
			return { ...c, i, stage: F.gens[i].filt };
		})
	);
	const stageText = $derived(
		{
			disks: [
				t('two points and a loop', 'دو نقطه و یک طوقه'),
				t('a segment and a second loop', 'یک پاره‌خط و طوقهٔ دوم'),
				t('a disk in each loop', 'یک قرص در هر طوقه')
			],
			torus: [t('one point: the four corners are glued', 'یک نقطه: چهار گوشه به هم چسبیده‌اند'), t('two loops, a figure eight', 'دو طوقه: هشتِ لاتین'), t('a square glued along aba⁻¹b⁻¹', isolateMath('مربعی چسبیده با aba⁻¹b⁻¹'))],
			rp2: [t('one point: the two dots are glued', 'یک نقطه: دو نقطه به هم چسبیده‌اند'), t('one loop: the two halves are glued', 'یک طوقه: دو نیمه به هم چسبیده‌اند'), t('a disk whose rim runs twice round a', isolateMath('قرصی که لبه‌اش دو بار دور a می‌گردد'))]
		}[toyId]
	);

	// ── words ──
	const homologyReadout = $derived.by(() => {
		if (page < S.last) return [];
		const fieldT = field === 'Q' ? '\\Q' : '\\Z/2';
		const dims = [0, 1, 2].map((n) => [...alive].filter((i) => F.gens[i].dim === n).length);
		return dims.map((dm, n) => `H_{${n}} = ${dm === 0 ? '0' : dm === 1 ? fieldT : field === 'Q' ? `${fieldT}^{${dm}}` : `(${fieldT})^{${dm}}`}`);
	});
	const bdTeX = (i: number) => {
		const bd = F.gens[i].bd ?? {};
		const terms = Object.entries(bd).filter(([, c]) => c !== 0);
		if (!terms.length) return '\\partial ' + F.gens[i].tex + ' = 0';
		return (
			'\\partial ' +
			F.gens[i].tex +
			' = ' +
			terms
				.map(([nm, c], j) => {
					const g = F.gens.find((h) => h.name === nm)!;
					const coef = Math.abs(c) === 1 ? '' : String(Math.abs(c));
					return (j === 0 ? (c < 0 ? '-' : '') : c < 0 ? ' - ' : ' + ') + coef + g.tex;
				})
				.join('')
		);
	};
	const pageLabel = (r: number) => (r === S.last ? `E^{${r}} = E^{\\infty}` : `E^{${r}}`);
	const cls = (i: number) => (!alive.has(i) ? 'off' : dying.has(i) ? 'dying' : 'on');
</script>

{#snippet groups(comma: string)}
	{#each homologyReadout as g, n (n)}{n ? `${comma} ` : ''}<span class="grp"><TeX tex={g} /></span>{/each}
{/snippet}

<div class="ss">
	<!-- the filtration F₀ ⊂ F₁ ⊂ F₂ -->
	<div class="film" bind:clientWidth={filmW}>
		<Svg viewBox="0 {-10 * (kf - 1)} {FW} {130 + 20 * (kf - 1)}" maxHeight={150} label={t('The space after stage 0, after stage 1 and after stage 2', 'فضا پس از مرحلهٔ ۰، پس از مرحلهٔ ۱ و پس از مرحلهٔ ۲')}>
			{#each [0, 1, 2] as p (p)}
				<g transform="translate({p * 240} 4)">
					<rect x="0" y="-2" width="210" height="{126 + 6 * (kf - 1)}" rx="12" class="frame" />
					{#each cells.filter((c) => c.stage <= p) as c (c.name)}
						<g class="cell {c.stage === p ? cls(c.i) : 'old'}">
							<path d={c.d} class={c.fill ? 'fill' : ['v', 'w'].includes(c.name) ? 'pt' : 'line'} />
							{#if c.arrow}<path d={c.arrow} class="line" />{/if}
						</g>
					{/each}
					{#each cells.filter((c) => c.stage === p) as c (c.name)}
						<SvgTeX x={c.label[0]} y={c.label[1]} tex={c.name} size={15 * Math.min(kf, 1.55)} color={alive.has(c.i) ? 'var(--ink-bright)' : 'var(--ink-faint)'} w={26 * kf} h={20 * kf} />
					{/each}
				</g>
				{#if p < 2}<SvgTeX x={p * 240 + 225} y={62} tex={'\\subset'} size={20 * kf} color="var(--ink-dim)" w={28 * kf} h={24 * kf} />{/if}
			{/each}
		</Svg>
	</div>
	<div class="stages ui" dir="ltr">
		{#each stageText as s, p (p)}
			<div><TeX tex={`F_${p}`} /><span dir={isFa() ? 'rtl' : 'ltr'}>{s}</span></div>
		{/each}
	</div>

	<div class="cols">
		<div class="gridwrap" bind:clientWidth={gridW}>
			<Svg viewBox="0 {-8 * (k - 1)} {W} {308 + 20 * (k - 1)}" maxHeight={330} label={t('The grid of a page of the spectral sequence: the columns are the stages p, the rows are q; dots are generators and gold arrows are differentials', isolateMath('شبکهٔ یک صفحه از دنبالهٔ طیفی: ستون‌ها مرحله‌های p هستند و سطرها q؛ نقطه‌ها مولدند و پیکان‌های طلایی دیفرانسیل‌اند'))}>
				{#each Array.from({ length: PMAX + 1 }, (_, p) => p) as p (p)}
					{#each Array.from({ length: QMAX + 1 }, (_, q) => q) as q (q)}
						<rect x={OX + CW * p + 3} y={OY - CH * (q + 1) + 3} width={CW - 6} height={CH - 6} rx="10" class="box" />
					{/each}
				{/each}
				<!-- total-degree diagonals -->
				{#each [0, 1, 2] as n (n)}
					<line x1={cx(0) - CW * 0.46} y1={cy(n) - CH * 0.46} x2={cx(n) + CW * 0.46} y2={cy(0) + CH * 0.46} class="diag" />
					<text x={cx(0) - CW * 0.46 + 24 + 14 * (k - 1)} y={cy(n) - CH * 0.46 + 12 + 6 * (k - 1)} class="t-ui diag-t" style="font-size:{11 + 12 * (k - 1)}px">n = {n}</text>
				{/each}
				<!-- axes -->
				<line x1={OX} y1={OY} x2={OX + CW * (PMAX + 1) + 12} y2={OY} class="axis" marker-end="url(#arrow-dim)" />
				<line x1={OX} y1={OY} x2={OX} y2={OY - CH * (QMAX + 1) - 12} class="axis" marker-end="url(#arrow-dim)" />
				{#each [0, 1, 2] as p (p)}
					<SvgTeX x={cx(p)} y={OY + 16 + 4 * (k - 1)} tex={String(p)} size={14 * k} color="var(--ink-dim)" w={20 * k} h={18 * k} />
					<SvgTeX x={OX - 15} y={cy(p)} tex={String(p)} size={14 * k} color="var(--ink-dim)" w={20 * k} h={18 * k} />
				{/each}
				<SvgTeX x={W - 10} y={OY + 16} tex="p" size={16 * k} color="var(--gold)" w={20 * k} h={20 * k} />
				<SvgTeX x={OX - 17} y={OY - CH * (QMAX + 1) - 4} tex="q" size={16 * k} color="var(--gold)" w={20 * k} h={20 * k} />

				<!-- differentials of this page -->
				{#each diffs as d (d.from + ',' + d.to)}
					{@const a = dotPos.get(d.from)!}
					{@const b = dotPos.get(d.to)!}
					<path d={arrowPath(a, b)} class="dr" marker-end="url(#arrow-gold)" />
					<SvgTeX x={(a[0] + b[0]) / 2 + (page > 1 ? 14 : 0)} y={(a[1] + b[1]) / 2 - 26 - 5 * (k - 1)} tex={`d^{${page}}`} size={15 * k} color="var(--gold-bright)" w={36 * k} h={20 * k} />
				{/each}

				{#each F.gens as g, i (g.name)}
					{@const pos = dotPos.get(i)!}
					<g class="dot {cls(i)}" transform="translate({pos[0]} {pos[1]})">
						<circle r={12 * kd} class="d" />
						<SvgTeX x={0} y={0} tex={g.tex} size={13.5 * kd} color={alive.has(i) ? '#0b1122' : 'var(--ink-ghost)'} w={22 * kd} h={22 * kd} />
					</g>
				{/each}
			</Svg>
		</div>
		<div class="side">
			<div class="stitle"><TeX tex={pageLabel(page)} /></div>
			<div class="gens">
				{#each F.gens as g, i (g.name)}
					<div class="gen {cls(i)}">
						<span class="gname"><TeX tex={g.tex} /></span>
						<span class="ginfo ui">{t(`stage ${g.filt}, degree ${g.dim}`, `مرحلهٔ ${num(g.filt)}، درجهٔ ${num(g.dim)}`)}</span>
						<span class="gbd"><TeX tex={bdTeX(i)} /></span>
					</div>
				{/each}
			</div>
		</div>
	</div>
	<div class="readout ui" aria-live="polite">
		{#if page < S.last}
			{#if isFa()}
				دیفرانسیلِ <TeX tex={`d^{${page}}`} /> هر نقطه را {page === 1 ? '' : 'به خانه‌ای '}{word(page)} ستون به چپ{page > 1 ? ` و ${word(page - 1)} سطر به بالا` : ''} می‌برد.
				{diffs.length === 1 ? 'پیکان طلایی یک جفت مولد را حذف می‌کند' : `${word(diffs.length)} پیکان طلایی جفت‌هایی از مولدها را حذف می‌کنند`}؛ ورق بزنید تا ناپدید شدنشان را ببینید.
			{:else}
				The differential <TeX tex={`d^{${page}}`} /> goes {page} {page === 1 ? 'column' : 'columns'} left{page > 1 ? ` and ${page - 1} ${page === 2 ? 'row' : 'rows'} up` : ''}.
				{diffs.length === 1 ? 'The gold arrow pairs off two generators that cancel' : `The ${diffs.length} gold arrows pair off generators that cancel`}; turn the page to see them vanish.
			{/if}
		{:else if isFa()}
			دیگر اتفاقی نمی‌افتد: دنباله <em>همگرا</em> شده است. هر نقطهٔ بازمانده روی قطرِ <TeX tex="p + q = n" /> سهمی در <TeX tex="H_n" /> دارد: {@render groups('،')}.
		{:else}
			Nothing more can happen: the sequence has <em>converged</em>. Each surviving dot on the diagonal <TeX tex="p + q = n" /> contributes to <TeX tex="H_n" />: {@render groups(',')}.
		{/if}
	</div>
	<Controls align="between">
		<Segmented
			bind:value={page}
			label={t('Page', 'صفحه')}
			options={pages.map((r) => ({ value: r, label: `\u2066E${'⁰¹²³⁴⁵'[r]}${r === S.last ? ' = E∞' : ''}\u2069` }))}
		/>
		<Segmented
			bind:value={toyId}
			onchange={() => (page = 1)}
			label={t('Example', 'مثال')}
			options={[
				{ value: 'disks', label: t('Two disks on a segment', 'دو قرص روی یک پاره‌خط') },
				{ value: 'torus', label: t('Torus by cells', 'چنبره، سلول به سلول') },
				{ value: 'rp2', label: t('ℝP² by cells', isolateMath('ℝP²، سلول به سلول')) }
			]}
		/>
		<Segmented
			bind:value={field}
			onchange={() => (page = 1)}
			label={t('Coefficients', 'ضرایب')}
			options={[
				{ value: 'Q', label: 'ℚ' },
				{ value: 'F2', label: 'ℤ/2' }
			]}
		/>
	</Controls>
</div>

<style>
	.ss {
		padding-top: 0.9rem;
	}
	.film {
		padding: 0 1.1rem;
	}
	.frame {
		fill: rgba(116, 169, 255, 0.04);
		stroke: rgba(116, 169, 255, 0.16);
	}
	.cell path {
		transition: all 0.4s var(--ease);
	}
	.cell .line {
		fill: none;
		stroke-width: 2.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.cell.on .line {
		stroke: #f4d79c;
	}
	.cell.on .pt {
		fill: #f4d79c;
	}
	.cell.on .fill {
		fill: rgba(244, 215, 156, 0.3);
	}
	.cell.dying .line {
		stroke: #f28db6;
	}
	.cell.dying .pt {
		fill: #f28db6;
	}
	.cell.dying .fill {
		fill: rgba(242, 141, 182, 0.34);
	}
	.cell.off .line {
		stroke: rgba(139, 134, 118, 0.55);
		stroke-width: 1.6;
		stroke-dasharray: 3 5;
	}
	.cell.off .pt {
		fill: rgba(139, 134, 118, 0.5);
	}
	.cell.off .fill {
		fill: rgba(139, 134, 118, 0.1);
	}
	.cell.old .line {
		stroke: rgba(116, 169, 255, 0.5);
		stroke-width: 1.8;
	}
	.cell.old .pt {
		fill: rgba(116, 169, 255, 0.7);
	}
	.cell.old .fill {
		fill: rgba(116, 169, 255, 0.12);
	}
	.stages {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.6rem;
		margin: 0.35rem 0 0.7rem;
		padding: 0 1.1rem;
		font-size: 0.76rem;
		line-height: 1.45;
		color: var(--ink-dim);
		text-align: center;
	}
	.grp {
		white-space: nowrap;
	}
	.stages span[dir] {
		display: block;
	}
	.cols {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
		gap: 0.6rem 1rem;
		padding: 0 1rem;
		align-items: center;
	}
	@container figure (max-width: 40rem) {
		.cols {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container figure (max-width: 30rem) {
		.film,
		.stages {
			padding: 0 0.6rem;
		}
		.stages {
			font-size: 0.7rem;
		}
	}
	.box {
		fill: rgba(116, 169, 255, 0.04);
		stroke: rgba(116, 169, 255, 0.14);
	}
	.diag {
		stroke: rgba(242, 208, 143, 0.3);
		stroke-width: 1.1;
		stroke-dasharray: 3 5;
	}
	.diag-t {
		fill: var(--day, #8e6317) var(--night, rgba(242, 208, 143, 0.75)) !important;
	}
	.axis {
		stroke: rgba(235, 229, 213, 0.4);
		stroke-width: 1.2;
	}
	.dr {
		fill: none;
		stroke: #f2d08f;
		stroke-width: 2.4;
		filter: url(#glow);
	}
	.dot {
		transition: opacity 0.4s var(--ease);
	}
	.dot .d {
		fill: #f4d79c;
		stroke: #fff6dc;
		stroke-width: 1;
		filter: url(#glow);
	}
	.dot.dying .d {
		fill: #f28db6;
	}
	.dot.off .d {
		fill: transparent;
		stroke: rgba(139, 134, 118, 0.45);
		stroke-dasharray: 2 3;
		filter: none;
	}
	.stitle {
		font-size: 1.15rem;
		color: var(--gold-bright);
		text-align: center;
		margin-bottom: 0.4rem;
	}
	.gens {
		display: grid;
		gap: 0.22rem;
	}
	.gen {
		display: grid;
		grid-template-columns: 1.4rem 1fr auto;
		align-items: center;
		gap: 0.5rem;
		padding: 0.15rem 0.7rem 0.15rem 0.6rem;
		border-radius: 8px;
		background: rgba(244, 215, 156, 0.06);
		transition: opacity 0.4s;
	}
	.gen.dying {
		background: rgba(242, 141, 182, 0.16);
	}
	.gen.off {
		opacity: 0.35;
	}
	.gname {
		color: var(--gold-bright);
	}
	.ginfo {
		font-size: 0.74rem;
		color: var(--ink-dim);
	}
	.gbd {
		font-size: 0.88rem;
	}
	.readout {
		padding: 0.6rem 1.2rem 0.8rem;
		min-height: 4.6rem;
		font-size: 0.84rem;
		line-height: 1.6;
		color: var(--ink-dim);
		text-align: center;
	}
</style>
