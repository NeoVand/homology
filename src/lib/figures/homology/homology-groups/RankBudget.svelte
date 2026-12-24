<script lang="ts">
	// The budget behind b_k = n_k − rank ∂_k − rank ∂_{k+1}: each chain group is a
	// column of unit squares, and each boundary map is a ribbon that joins as many
	// violet squares (not cycles) as teal ones (boundaries). What no ribbon takes
	// is rose: the holes. Take the ribbons away and Euler–Poincaré is proved.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { t } from '$lib/i18n';
	import { figureEight, filledTriangle, hollowTetrahedron, hollowTriangle, torusGrid } from './complexes';
	import { budget } from './budget';

	const spaces = [hollowTriangle(), filledTriangle(), figureEight(), hollowTetrahedron(), torusGrid()].map((ex) => ({ id: ex.id, ...budget(ex.K) }));
	const names: Record<string, string> = $derived({
		circle: t('Circle', 'دایره'),
		disk: t('Disk', 'قرص'),
		'figure-eight': t('Figure eight', 'هشتِ لاتین'),
		sphere: t('Sphere', 'کره'),
		torus: t('Torus', 'چنبره')
	});

	let id = $state('sphere');
	let onlyHoles = $state(false);
	/** the ribbon (boundary map ∂_k) under the pointer or in focus */
	let hot = $state<number | null>(null);
	const S = $derived(spaces.find((s) => s.id === id)!);
	const cols = $derived(S.columns);

	// the drawing: one column of squares per chain group, from the top dimension on the left to C₀ on the right
	const W = 500;
	const TOP = 52;
	const H = 262;
	const CW = 58;
	/** height of one square */
	const u = $derived(Math.min(32, H / S.height));
	const y0 = $derived(TOP + (H - u * S.height) / 2);
	const gap = $derived(u > 16 ? 2.5 : 1.4);
	const x = (i: number) => (cols.length === 3 ? [66, 238, 410][i] : [146, 330][i]);
	const y = (squares: number) => y0 + squares * u;

	const kind = (c: (typeof cols)[number], j: number) => (j < c.filled ? 'teal' : j < c.filled + c.b ? 'rose' : 'violet');
	const ribbons = $derived(
		cols.slice(0, -1).flatMap((c, i) => (c.down ? [{ k: c.k, rank: c.down, x1: x(i) + CW / 2, x2: x(i + 1) - CW / 2, y1: y(c.top + c.n - c.down), y2: y(c.top + c.n) }] : []))
	);
	const signed = (xs: number[]) => xs.map((v, i) => (i === 0 ? `${v}` : (i % 2 ? '- ' : '+ ') + v)).join(' ');
	const up = $derived([...cols].reverse());
	const chi = $derived(up.reduce((s, c) => s + (c.k % 2 ? -c.n : c.n), 0));
	const sumN = $derived(`${signed(up.map((c) => c.n))} = ${chi}`);
	const sumB = $derived(`\\hole{${signed(up.map((c) => c.b))}} = ${chi}`);
	const choose = (v: string) => {
		id = v;
		hot = null;
	};
</script>

<div class="rb">
	<div class="top ui">
		<Segmented value={id} options={spaces.map((s) => ({ value: s.id, label: names[s.id] }))} onchange={choose} label={t('Choose a space', 'یک فضا انتخاب کنید')} />
		<Toggle bind:checked={onlyHoles} label={t('take the ribbons away', 'نوارها را بردار')} />
	</div>
	<div class="grid">
		<div class="pic">
			<Svg
				viewBox="0 0 {W} {TOP + H + 44}"
				maxHeight={380}
				label={t(
					'Each chain group as a column of unit squares. Teal squares are boundaries, rose squares are holes, violet squares are not cycles. A ribbon joins the violet squares of each column to equally many teal squares in the next one.',
					'هر گروه زنجیرها به شکل ستونی از مربع‌های واحد. مربع‌های فیروزه‌ای مرزند، مربع‌های صورتی حفره‌اند و مربع‌های بنفش دور نیستند. نواری مربع‌های بنفشِ هر ستون را به همان تعداد مربع فیروزه‌ای در ستون بعدی وصل می‌کند.'
				)}
			>
				<defs>
					<linearGradient id="rb-ribbon" x1="0" x2="1" y1="0" y2="0">
						<stop offset="0" stop-color="#a493ff" stop-opacity="0.5" />
						<stop offset="1" stop-color="#5fd6cf" stop-opacity="0.5" />
					</linearGradient>
				</defs>
				{#each ribbons as r (`${id}${r.k}`)}
					{@const my = (r.y1 + r.y2) / 2}
					<g class="ribbon" class:gone={onlyHoles} class:dim={hot !== null && hot !== r.k}>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
						<rect
							x={r.x1}
							y={r.y1}
							width={r.x2 - r.x1}
							height={r.y2 - r.y1}
							fill="url(#rb-ribbon)"
							role="button"
							tabindex={onlyHoles ? -1 : 0}
							aria-label={t(`The boundary map from C${r.k} to C${r.k - 1}: rank ${r.rank}`, `عملگر مرزی از C${r.k} به C${r.k - 1}: رتبهٔ ${r.rank}`)}
							onpointerenter={() => (hot = r.k)}
							onpointerleave={() => (hot = null)}
							onfocus={() => (hot = r.k)}
							onblur={() => (hot = null)}
						/>
						<path d="M {r.x2 - 13} {my - 6} l 7 6 l -7 6" class="tip" />
						<SvgTeX x={(r.x1 + r.x2) / 2 - 6} y={my} tex={`\\rank\\partial_${r.k} = ${r.rank}`} size={14.5} color="var(--ink-bright)" w={110} h={26} />
					</g>
				{/each}
				{#each cols as c, i (`${id}${c.k}`)}
					<SvgTeX x={x(i)} y={22} tex={`C_${c.k}`} size={23} color="var(--violet)" w={80} h={32} />
					{#each Array(c.n) as _, j (j)}
						{@const q = kind(c, j)}
						<rect
							x={x(i) - CW / 2}
							y={y(c.top + j) + gap / 2}
							width={CW}
							height={u - gap}
							rx={Math.min(5, u / 4)}
							class="sq {q}"
							class:gone={onlyHoles && q !== 'rose'}
							class:dim={hot !== null && !((q === 'violet' && hot === c.k) || (q === 'teal' && hot === c.k + 1))}
						/>
					{/each}
					{#if c.n > c.down}
						<!-- the cycles Z_k: the teal and the rose squares together -->
						{@const b0 = y(c.top) + 1}
						{@const b1 = y(c.top + c.n - c.down) - 1}
						{@const bx = x(i) + CW / 2 + 5}
						<g class="cyc" class:gone={onlyHoles}>
							<path d="M {bx} {b0} h 7 V {b1} h -7" />
							<SvgTeX x={bx + 24} y={(b0 + b1) / 2} tex={`Z_${c.k}`} size={18} color="var(--gold-bright)" w={34} h={26} />
						</g>
					{/if}
					<SvgTeX x={x(i)} y={TOP + H + 24} tex={`b_${c.k} = ${c.b}`} size={19} color={c.b ? 'var(--rose)' : 'var(--ink-faint)'} w={90} h={32} />
				{/each}
			</Svg>
		</div>
		<div class="side ui">
			<ul class="key">
				<li>
					<i class="teal"></i><span>{t('boundaries, filled in from above:', 'مرزها، که از بُعدِ بالاتر پُر شده‌اند:')} <TeX tex={'\\rank\\partial_{k+1}'} /></span>
				</li>
				<li><i class="rose"></i><span>{t('cycles that no boundary accounts for, the holes:', 'دورهایی که هیچ مرزی به حسابشان نمی‌آورد، یعنی حفره‌ها:')} <TeX tex="b_k" /></span></li>
				<li><i class="violet"></i><span>{t('not cycles, spent going down:', 'آنچه دور نیست و خرجِ پایین رفتن شده است:')} <TeX tex={'\\rank\\partial_k'} /></span></li>
			</ul>
			<div class="sums">
				{#each cols as c (c.k)}
					<div class="line"><TeX tex={`b_${c.k} = ${c.n} - \\chn{${c.down}} - \\bdy{${c.filled}} = \\hole{${c.b}}`} /></div>
				{/each}
			</div>
			<div class="alt" class:on={onlyHoles}>
				{#if onlyHoles}
					<span>{t('What is left has the same alternating sum:', 'جمع متناوبِ آنچه مانده همان است که بود:')}</span>
					<TeX tex={sumB} />
				{:else}
					<span>{t('Alternating sum of the columns:', 'جمع متناوبِ ستون‌ها:')}</span>
					<TeX tex={sumN} />
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	.rb {
		padding: 0.8rem 1.1rem 1.1rem;
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.2rem;
		align-items: center;
		justify-content: space-between;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
		gap: 0.6rem 1.4rem;
		align-items: center;
		margin-top: 0.6rem;
	}
	@container figure (max-width: 42rem) {
		.rb {
			padding: 0.6rem 0.7rem 0.9rem;
		}
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.sq,
	.ribbon,
	.cyc {
		transition: opacity 0.45s var(--ease);
	}
	.sq {
		stroke-width: 1;
		pointer-events: none;
	}
	.sq.teal {
		fill: rgba(95, 214, 207, 0.62);
		stroke: rgba(95, 214, 207, 0.95);
	}
	.sq.rose {
		fill: rgba(242, 141, 182, 0.85);
		stroke: #ffc3da;
		filter: drop-shadow(0 0 5px rgba(242, 141, 182, 0.55));
	}
	.sq.violet {
		fill: rgba(164, 147, 255, 0.5);
		stroke: rgba(164, 147, 255, 0.9);
	}
	.dim {
		opacity: 0.35;
	}
	.gone {
		opacity: 0.06;
	}
	.ribbon.gone {
		opacity: 0;
		pointer-events: none;
	}
	.cyc.gone {
		opacity: 0;
	}
	.ribbon rect {
		cursor: help;
	}
	.ribbon rect:focus {
		outline: none;
	}
	.ribbon rect:focus-visible {
		stroke: var(--gold-bright);
		stroke-width: 1.5;
	}
	.tip {
		fill: none;
		stroke: rgba(235, 229, 213, 0.75);
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
		pointer-events: none;
	}
	.cyc path {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.8;
	}
	.side {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		font-size: 0.82rem;
		line-height: 1.5;
		color: var(--ink-dim);
	}
	.key {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.4rem;
	}
	.key li::before {
		content: none;
	}
	.key li {
		display: grid;
		grid-template-columns: 0.8rem 1fr;
		gap: 0.55rem;
		align-items: baseline;
		margin: 0;
	}
	.key i {
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 3px;
		translate: 0 0.1rem;
	}
	i.teal {
		background: var(--teal);
	}
	i.rose {
		background: var(--rose);
	}
	i.violet {
		background: var(--violet);
	}
	.sums {
		display: grid;
		gap: 0.2rem;
		font-size: 1.02rem;
		color: var(--ink-bright);
		min-height: 5.4rem;
		align-content: center;
	}
	.alt {
		display: grid;
		gap: 0.2rem;
		padding: 0.55rem 0.8rem;
		border-radius: 10px;
		border: 1px solid var(--line-faint);
		min-height: 4.4rem;
		align-content: center;
		color: var(--ink);
	}
	.alt.on {
		border-color: rgba(242, 141, 182, 0.5);
	}
</style>
