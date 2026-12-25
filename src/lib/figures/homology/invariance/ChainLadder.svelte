<script lang="ts">
	// Figure 3.5.2 — a chain map is a ladder. Above, the two chain complexes and the
	// rungs f_#; a chosen square shows its two routes. Below, one simplex is actually
	// sent along both, and the two routes arrive at the same chain.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { t } from '$lib/i18n';

	type Pt = [number, number];
	interface Ex {
		name: () => string;
		/** which square of the ladder: 1 = C₂ → C₁, 2 = C₁ → C₀ */
		sq: number;
		/** the vertices of the simplex: name and image */
		v: [string, number][];
		gold: string[];
		teal: string[];
	}
	const examples: Ex[] = [
		{
			name: () => t('An edge turned round', 'یالی که برمی‌گردد'),
			sq: 2,
			v: [['v_2', 2], ['v_3', 0]],
			gold: ['[v_2v_3]', '\\xmapsto{\\;\\partial\\;}\\; [v_3]-[v_2]', '\\xmapsto{\\;f_\\#\\;}\\; [0]-[2]'],
			teal: ['[v_2v_3]', '\\xmapsto{\\;f_\\#\\;}\\; [20]=-[02]', '\\xmapsto{\\;\\partial\\;}\\; -\\bigl([2]-[0]\\bigr)=[0]-[2]']
		},
		{
			name: () => t('An edge squashed to a point', 'یالی که به یک نقطه جمع می‌شود'),
			sq: 2,
			v: [['v_0', 0], ['v_1', 0]],
			gold: ['[v_0v_1]', '\\xmapsto{\\;\\partial\\;}\\; [v_1]-[v_0]', '\\xmapsto{\\;f_\\#\\;}\\; [0]-[0]=0'],
			teal: ['[v_0v_1]', '\\xmapsto{\\;f_\\#\\;}\\; 0', '\\xmapsto{\\;\\partial\\;}\\; 0']
		},
		{
			name: () => t('A triangle turned over', 'مثلثی که پشت‌ورو می‌شود'),
			sq: 1,
			v: [['v_0', 1], ['v_1', 0], ['v_2', 2]],
			gold: ['[v_0v_1v_2]', '\\xmapsto{\\;\\partial\\;}\\; [v_1v_2]-[v_0v_2]+[v_0v_1]', '\\xmapsto{\\;f_\\#\\;}\\; [02]-[12]-[01]'],
			teal: ['[v_0v_1v_2]', '\\xmapsto{\\;f_\\#\\;}\\; [102]=-[012]', '\\xmapsto{\\;\\partial\\;}\\; -\\bigl([12]-[02]+[01]\\bigr)']
		},
		{
			name: () => t('A triangle squashed onto an edge', 'مثلثی که روی یک یال جمع می‌شود'),
			sq: 1,
			v: [['v_0', 0], ['v_1', 1], ['v_2', 1]],
			gold: ['[v_0v_1v_2]', '\\xmapsto{\\;\\partial\\;}\\; [v_1v_2]-[v_0v_2]+[v_0v_1]', '\\xmapsto{\\;f_\\#\\;}\\; 0-[01]+[01]=0'],
			teal: ['[v_0v_1v_2]', '\\xmapsto{\\;f_\\#\\;}\\; 0', '\\xmapsto{\\;\\partial\\;}\\; 0']
		}
	];
	let ex = $state<number | null>(0);
	let sq = $state(2);
	const now = $derived(ex === null ? null : examples[ex]);
	const lines = $derived(
		now ?? {
			gold: ['c', '\\xmapsto{\\;\\partial\\;}\\; \\partial c', '\\xmapsto{\\;f_\\#\\;}\\; f_\\#(\\partial c)'],
			teal: ['c', '\\xmapsto{\\;f_\\#\\;}\\; f_\\#(c)', '\\xmapsto{\\;\\partial\\;}\\; \\partial(f_\\#\\, c)']
		}
	);
	function choose(i: number) {
		ex = i;
		sq = examples[i].sq;
	}
	function square(i: number) {
		if (i === sq) return;
		sq = i;
		const k = examples.findIndex((e) => e.sq === i);
		ex = k < 0 ? null : k;
	}

	// ── the ladder ──
	const xs = [40, 165, 300, 435];
	const yTop = 50;
	const yBot = 178;
	const topLab = ['\\cdots', 'C_2(K)', 'C_1(K)', 'C_0(K)'];
	const botLab = ['\\cdots', 'C_2(L)', 'C_1(L)', 'C_0(L)'];
	const dLab = ['\\partial_3', '\\partial_2', '\\partial_1'];
	const from = (i: number): Pt => [xs[i] + 34, yTop + 26];
	const to = (i: number): Pt => [xs[i + 1] - 30, yBot - 26];
	// On a narrow plate the ladder is scaled down; scale the smaller labels up (k ≥ 1).
	let width = $state(480);
	const k = $derived(Math.min(1.4, Math.max(1, (0.9 * 480) / (width || 480))));

	// ── the picture: a simplex, and where it lands in the triangle L ──
	const tone = [both('#74a9ff'), both('#a493ff'), both('#5fd6cf')];
	const home = (n: number): Pt[] => (n === 2 ? [[26, 64], [104, 64]] : [[26, 100], [108, 100], [67, 28]]);
	const L: Pt[] = [[186, 100], [274, 100], [230, 24]];
	const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
	const image = $derived(now ? [...new Set(now.v.map((x) => x[1]))].sort() : []);
	function chevron(a: Pt, b: Pt, size = 6): string {
		const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
		return `M ${m[0] - ux * size - uy * size * 0.8} ${m[1] - uy * size + ux * size * 0.8} L ${m[0] + ux * size * 0.6} ${m[1] + uy * size * 0.6} L ${m[0] - ux * size + uy * size * 0.8} ${m[1] - uy * size - ux * size * 0.8}`;
	}
</script>

<div class="ladder" dir="ltr" bind:clientWidth={width}>
	<Svg viewBox="0 0 480 208" maxHeight={270} label={t('A ladder of two chain complexes joined by the chain map; each square commutes', 'نردبانی از دو همبافت زنجیری که نگاشت زنجیری پله‌هایش است؛ هر خانهٔ نردبان جابه‌جا می‌شود')}>
		{#each [0, 1, 2] as i (i)}
			{@const s = from(i)}
			{@const e = to(i)}
			<rect
				x={xs[i] + 14}
				y={yTop + 14}
				width={xs[i + 1] - xs[i] - 28}
				height={yBot - yTop - 28}
				rx="12"
				class="sq"
				class:on={sq === i}
				role="button"
				tabindex="0"
				aria-pressed={sq === i}
				aria-label={t(`square ${i + 1}`, `خانهٔ ${['اول', 'دوم', 'سوم'][i]}`)}
				onclick={() => square(i)}
				onkeydown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), square(i))}
			/>
			{#if sq === i}
				<path d="M {s[0]} {s[1]} Q {e[0] + 4} {s[1] - 4} {e[0]} {e[1]}" class="route gold" marker-end="url(#arrow-gold)" />
				<path d="M {s[0]} {s[1]} Q {s[0] - 4} {e[1] + 4} {e[0]} {e[1]}" class="route teal" marker-end="url(#arrow-teal)" />
				<circle cx={s[0]} cy={s[1]} r="3.5" class="end" />
			{/if}
		{/each}
		{#each xs as x, i (i)}
			<SvgTeX {x} y={yTop} tex={topLab[i]} size={19} color="var(--ink-bright)" w={90} h={34} />
			<SvgTeX {x} y={yBot} tex={botLab[i]} size={19} color="var(--ink-bright)" w={90} h={34} />
			{#if i > 0}
				<line x1={x} y1={yTop + 20} x2={x} y2={(yTop + yBot) / 2 - 13 * k} class="arr" />
				<line x1={x} y1={(yTop + yBot) / 2 + 13 * k} x2={x} y2={yBot - 22} class="arr" marker-end="url(#arrow-violet)" />
				<SvgTeX x={x} y={(yTop + yBot) / 2} tex={'f_\\#'} size={16 * k} color="var(--violet)" w={40 * k} h={28 * k} />
			{/if}
			{#if i < xs.length - 1}
				<line x1={x + (i === 0 ? 16 : 40)} y1={yTop} x2={xs[i + 1] - 40} y2={yTop} class="arr" marker-end="url(#arrow-ivory)" />
				<line x1={x + (i === 0 ? 16 : 40)} y1={yBot} x2={xs[i + 1] - 40} y2={yBot} class="arr" marker-end="url(#arrow-ivory)" />
				<SvgTeX x={(x + xs[i + 1]) / 2 + 4} y={yTop - 15} tex={dLab[i]} size={15 * k} color="var(--ink-dim)" w={44 * k} h={24 * k} />
				<SvgTeX x={(x + xs[i + 1]) / 2 + 4} y={yBot + 15} tex={dLab[i]} size={15 * k} color="var(--ink-dim)" w={44 * k} h={24 * k} />
			{/if}
		{/each}
	</Svg>

	<div class="chase">
		{#if now}
			{@const h = home(now.v.length)}
			<div class="pic">
				<Svg viewBox="0 0 300 126" maxHeight={150} label={t('The simplex, and the place where the map puts it', 'سادک، و جایی که نگاشت آن را می‌برد')}>
					{#if h.length === 3}<polygon points={pts(h)} class="face" />{/if}
					{#each h as p, i (i)}
						{#each h.slice(i + 1) as q, j (j)}
							<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="edge" />
						{/each}
					{/each}
					{#if h.length === 2}<path d={chevron(h[0], h[1])} class="chev" />{/if}
					{#each h as p, i (i)}
						<circle cx={p[0]} cy={p[1]} r="11" style="fill:{tone[now.v[i][1]]}" class="ring" />
						<text x={p[0]} y={p[1]} dy="0.36em" text-anchor="middle" class="n">{now.v[i][1]}</text>
						<SvgTeX x={i === 2 ? p[0] + 24 : p[0]} y={i === 2 ? p[1] : p[1] + 22} tex={now.v[i][0]} size={13} color="var(--ink-dim)" w={30} h={18} />
					{/each}
					<SvgTeX x={149} y={52} tex="f" size={17} color="var(--gold-bright)" w={24} h={22} />
					<path d="M 130 68 H 166 M 160 63 L 167 68 L 160 73" class="to" />
					{#if image.length === 3}<polygon points={pts(L)} class="face lit" />{/if}
					{#each L as p, i (i)}
						{#each L as q, j (j)}
							{#if i < j}
								{@const hit = image.length > 1 && image.includes(i) && image.includes(j)}
								<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="edge" class:lit={hit} class:pale={!hit} />
							{/if}
						{/each}
					{/each}
					{#if image.length === 2 && now.v.length === 2}<path d={chevron(L[now.v[0][1]], L[now.v[1][1]])} class="chev" />{/if}
					{#if image.length === 1}<circle cx={L[image[0]][0]} cy={L[image[0]][1]} r="17" class="here" />{/if}
					{#each L as p, i (i)}
						<circle cx={p[0]} cy={p[1]} r="11" style="fill:{tone[i]}" class="ring" />
						<text x={p[0]} y={p[1]} dy="0.36em" text-anchor="middle" class="n">{i}</text>
					{/each}
				</Svg>
			</div>
		{/if}
		<div class="lines">
			<div class="line gold">{#each lines.gold as s, i (i)}<TeX tex={s} />{/each}</div>
			<div class="line teal">{#each lines.teal as s, i (i)}<TeX tex={s} />{/each}</div>
			<div class="law"><TeX tex={`\\textcolor{#f4d79c}{f_\\#\\circ\\partial_{${3 - sq}}} \\;=\\; \\textcolor{#5fd6cf}{\\partial_{${3 - sq}}\\circ f_\\#}`} /></div>
		</div>
	</div>
</div>
<Controls>
	{#each examples as e, i (i)}
		<Button active={ex === i} onclick={() => choose(i)}>{e.name()}</Button>
	{/each}
</Controls>

<style>
	.ladder {
		padding: 0.6rem 0.8rem 0.9rem;
	}
	.arr {
		stroke: rgba(235, 229, 213, 0.7);
		stroke-width: 1.6;
	}
	.sq {
		fill: rgba(216, 178, 110, 0.03);
		stroke: rgba(216, 178, 110, 0.12);
		stroke-width: 1;
		cursor: pointer;
		transition: all 0.25s var(--ease);
	}
	.sq:hover {
		stroke: rgba(242, 208, 143, 0.4);
	}
	.sq.on {
		fill: rgba(216, 178, 110, 0.08);
		stroke: rgba(242, 208, 143, 0.45);
	}
	.route {
		fill: none;
		stroke-width: 2.2;
		stroke-dasharray: 6 5;
		pointer-events: none;
	}
	.route.gold {
		stroke: var(--gold-bright);
	}
	.route.teal {
		stroke: var(--teal);
	}
	.end {
		fill: var(--ink-bright);
		pointer-events: none;
	}
	.chase {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem 1.8rem;
		margin-top: 0.5rem;
		min-height: 9rem;
	}
	.pic {
		flex: 0 1 250px;
	}
	.lines {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 0.5rem;
		font-size: 0.98rem;
	}
	.line.gold {
		color: var(--gold-bright);
	}
	.line.teal {
		color: var(--teal);
	}
	.law {
		font-size: 0.98rem;
		padding-top: 0.55rem;
		border-top: 1px solid var(--line-faint);
	}
	@container figure (max-width: 30rem) {
		.line,
		.law {
			font-size: 0.88rem;
		}
	}
	.face {
		fill: rgba(164, 147, 255, 0.18);
	}
	.face.lit {
		fill: rgba(244, 215, 156, 0.26);
	}
	.edge {
		stroke: rgba(235, 229, 213, 0.75);
		stroke-width: 2.4;
		stroke-linecap: round;
	}
	.edge.pale {
		stroke: rgba(200, 192, 170, 0.32);
		stroke-width: 1.8;
	}
	.edge.lit {
		stroke: var(--gold-bright);
		stroke-width: 4;
	}
	.chev {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.here {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 3;
	}
	.to {
		fill: none;
		stroke: var(--gold);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ring {
		stroke: rgba(6, 9, 18, 0.9);
		stroke-width: 1.6;
	}
	.n {
		font-family: var(--font-ui);
		font-weight: 700;
		font-size: 12px;
		fill: #0b1020 !important;
	}
</style>
