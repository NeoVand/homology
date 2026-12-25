<script lang="ts">
	// The homology machine in four stages: a complex (a square cut into two triangles, its sides glued),
	// its boundary matrices, their normal forms, and the homology groups read off from them. Everything
	// shown is computed from the gluing the reader chooses.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { groupTeX } from '$lib/math/homology';
	import { t } from '$lib/i18n';
	import { groups, normalForm, twoTriangles, type Gluing } from './cells';

	let kind = $state<Gluing>('torus');
	const K = $derived(twoTriangles(kind));
	const H = $derived(groups(K));
	const names = $derived<Record<Gluing, string>>({
		torus: t('Torus', 'چنبره'),
		klein: t('Klein bottle', 'بطری کلاین'),
		rp2: t('Projective plane', 'صفحهٔ تصویری')
	});
	const captions = $derived([
		t('the complex', 'همبافت'),
		t('boundary matrices', 'ماتریس‌های مرزی'),
		t('normal forms', 'فرم‌های نرمال'),
		t('homology', 'همولوژی')
	]);

	// four cards: in a row on wide plates, on narrow ones a 2 × 2 snake (right, down, left)
	let cw = $state(800);
	const narrow = $derived(cw < 560);
	const CW = 216;
	const CH = 240;
	const C = $derived<[number, number][]>(
		narrow
			? [
					[118, 130],
					[378, 130],
					[378, 444],
					[118, 444]
				]
			: [118, 374, 630, 886].map((x) => [x, 130])
	);
	const arrowOut = (k: number): [number, number, number, number] => {
		const [x0, y0] = C[k];
		const [x1, y1] = C[k + 1];
		const h = CW / 2;
		if (y0 === y1) return x1 > x0 ? [x0 + h + 5, y0, x1 - h - 7, y1] : [x0 - h - 5, y0, x1 + h + 7, y1];
		return [x0, y0 + CH / 2 + 34, x1, y1 - CH / 2 - 7]; // down, below the caption of card k
	};

	// stage 1: the square S T R Q, with chevrons for the way the letters run
	type P = [number, number];
	const half = 62;
	const sq = $derived.by(() => {
		const [cx, cy] = C[0];
		const at = (x: number, y: number): P => [cx + x * half, cy + y * half];
		return { S: at(-1, 1), T: at(1, 1), R: at(1, -1), Q: at(-1, -1) };
	});
	const line = (p: P, q: P) => `M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`;
	function chevron(p: P, q: P, at = 0.5) {
		const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
		const [ux, uy] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
		const [x, y] = [p[0] + (q[0] - p[0]) * at + ux * 4, p[1] + (q[1] - p[1]) * at + uy * 4];
		const s = 9;
		return `M ${x - ux * s - uy * s * 0.75} ${y - uy * s + ux * s * 0.75} L ${x} ${y} L ${x - ux * s + uy * s * 0.75} ${y - uy * s - ux * s * 0.75}`;
	}
	const sides = $derived([
		{ id: 'bottom', name: 'a', color: 'var(--gold-bright)', p: sq.S, q: sq.T, lx: 0, ly: 17 },
		{ id: 'top', name: 'a', color: 'var(--gold-bright)', p: K.top > 0 ? sq.Q : sq.R, q: K.top > 0 ? sq.R : sq.Q, lx: 0, ly: -17 },
		{ id: 'right', name: 'b', color: 'var(--teal)', p: sq.T, q: sq.R, lx: 17, ly: 0 },
		{ id: 'left', name: 'b', color: 'var(--teal)', p: K.left > 0 ? sq.S : sq.Q, q: K.left > 0 ? sq.Q : sq.S, lx: -17, ly: 0 },
		{ id: 'diagonal', name: 'c', color: 'var(--violet)', p: sq.S, q: sq.R, lx: -34, ly: 12 }
	]);
	// round arrows: which way each triangle is walked
	function turn(cx: number, cy: number, way: 1 | -1, r = 10) {
		const a0 = -Math.PI / 2;
		const a1 = a0 - way * 1.55 * Math.PI;
		const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
		const [x0, y0] = p(a0);
		const [x1, y1] = p(a1);
		const [tx, ty] = [way * Math.sin(a1), -way * Math.cos(a1)];
		const s = 6;
		return {
			arc: `M ${x0} ${y0} A ${r} ${r} 0 1 ${way > 0 ? 0 : 1} ${x1} ${y1}`,
			head: `M ${x1 - tx * s - ty * s * 0.8} ${y1 - ty * s + tx * s * 0.8} L ${x1 + tx * 2} ${y1 + ty * 2} L ${x1 - tx * s + ty * s * 0.8} ${y1 - ty * s - tx * s * 0.8}`
		};
	}
	const corners = $derived([sq.S, sq.T, sq.R, sq.Q]);
	const vcol = ['url(#vertex-fill)', both('#8fa7d8')];

	// stages 2 and 3
	const cell = 34;
	const rowH = 29;
	const entry = (v: number) => (v < 0 ? `−${-v}` : String(v));
</script>

{#snippet matrix(M: number[][], cx: number, cy: number, name: string, rows: string[] | null, cols: string[] | null)}
	{@const w = M[0].length * cell}
	{@const h = M.length * rowH}
	{@const x0 = cx - w / 2}
	{@const y0 = cy - h / 2}
	<SvgTeX x={x0 - (rows ? 28 : 16)} y={cy} tex={name} size={19} color="var(--ink-dim)" w={60} anchor="end" />
	{#if rows}
		{#each rows as r, i (i)}
			<text x={x0 - 15} y={y0 + i * rowH + rowH / 2 + 4.5} class="lab" style="fill:{edgeColor(r)}">{r}</text>
		{/each}
	{/if}
	{#if cols}
		{#each cols as c, j (j)}
			<text x={x0 + j * cell + cell / 2} y={y0 - 5} class="lab" style="fill:{edgeColor(c)}">{c}</text>
		{/each}
	{/if}
	{#each M as row, i (i)}
		{#each row as v, j (j)}
			{@const x = x0 + j * cell + cell / 2}
			{@const y = y0 + i * rowH + rowH / 2}
			{#if !rows && v > 1}<rect x={x - 14} y={y - 13} width="28" height="26" rx="6" class="big" />{/if}
			<text {x} y={y + 6.6} class="m" class:z={v === 0} class:two={!rows && v > 1}>{entry(v)}</text>
		{/each}
	{/each}
	<path d="M {x0 - 1} {y0 + 1} q -7 {h / 2 - 1} 0 {h - 2}" class="br" />
	<path d="M {x0 + w + 1} {y0 + 1} q 7 {h / 2 - 1} 0 {h - 2}" class="br" />
{/snippet}

<div class="pipe">
	<div class="top ui">
		<Segmented bind:value={kind} options={(['torus', 'klein', 'rp2'] as Gluing[]).map((k) => ({ value: k, label: names[k] }))} label={t('Choose a surface', 'یک رویه انتخاب کنید')} />
	</div>
	<div bind:clientWidth={cw}>
		<Svg
			viewBox={narrow ? '0 0 496 604' : '0 0 1004 290'}
			maxHeight={narrow ? 670 : 300}
			label={t(
				`The homology machine for the ${names[kind].toLowerCase()}: a square cut into two triangles with its sides glued, its two boundary matrices, their normal forms, and the homology groups`,
				`ماشین همولوژی برای ${names[kind]}: مربعی که به دو مثلث بریده شده و ضلع‌هایش چسبانده شده‌اند، دو ماتریس مرزی‌اش، فرم‌های نرمال آن‌ها، و گروه‌های همولوژی`
			)}
		>
			<defs>
				<linearGradient id="pl-card" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stop-color="#18223d" stop-opacity="0.9" />
					<stop offset="1" stop-color="#0b1122" stop-opacity="0.9" />
				</linearGradient>
			</defs>
			{#each C as [x, y], k (k)}
				<rect x={x - CW / 2} y={y - CH / 2} width={CW} height={CH} rx="14" fill="url(#pl-card)" stroke="rgba(216,178,110,0.35)" />
				<text {x} y={y + CH / 2 + 24} class="cap">{captions[k]}</text>
			{/each}
			{#each [0, 1, 2] as k (k)}
				{@const [x1, y1, x2, y2] = arrowOut(k)}
				<line {x1} {y1} {x2} {y2} stroke="var(--gold)" stroke-width="2" marker-end="url(#arrow-gold)" />
			{/each}

			<!-- 1: the complex -->
			<path d="M {sq.S} L {sq.T} L {sq.R} Z" fill="rgba(116,169,255,0.17)" />
			<path d="M {sq.S} L {sq.R} L {sq.Q} Z" fill="rgba(116,169,255,0.09)" />
			{#each sides as s (s.id)}
				<path d={line(s.p, s.q)} style="stroke:{s.color}" class="side" />
				<path d={chevron(s.p, s.q)} style="stroke:{s.color}" class="side" />
				<text x={(s.p[0] + s.q[0]) / 2 + s.lx} y={(s.p[1] + s.q[1]) / 2 + s.ly + 6} class="edge" style="fill:{s.color}">{s.name}</text>
			{/each}
			{#each [{ id: 'L', x: 0.42, y: 0.42, way: 1 as const }, { id: 'U', x: -0.42, y: -0.42, way: K.turnU }] as tri (tri.id)}
				{@const x = C[0][0] + tri.x * half}
				{@const y = C[0][1] + tri.y * half}
				{@const a = turn(x, y, tri.way, 14)}
				<path d={a.arc} class="turn" />
				<path d={a.head} class="turn" />
				<text {x} y={y + 5.5} class="face">{tri.id}</text>
			{/each}
			{#each corners as [x, y], i (i)}
				<circle cx={x} cy={y} r="5.5" fill={vcol[K.corners[i]]} />
				<text x={x + (i === 0 || i === 3 ? -13 : 13)} y={y + (i < 2 ? 18 : -9)} class="vert">{K.vertices[K.corners[i]]}</text>
			{/each}

			<!-- 2: boundary matrices -->
			{@render matrix(K.d1, C[1][0] + 28, C[1][1] - 57, '\\partial_1', K.vertices, ['a', 'b', 'c'])}
			{@render matrix(K.d2, C[1][0] + 28, C[1][1] + 52, '\\partial_2', ['a', 'b', 'c'], ['L', 'U'])}

			<!-- 3: normal forms -->
			{@render matrix(normalForm(K.d1), C[2][0] + 14, C[2][1] - 57, '\\partial_1', null, null)}
			{@render matrix(normalForm(K.d2), C[2][0] + 14, C[2][1] + 52, '\\partial_2', null, null)}

			<!-- 4: homology -->
			{#each H as g, k (k)}
				<SvgTeX
					x={C[3][0]}
					y={C[3][1] - 48 + k * 48}
					tex={`H_${k} \\cong ${groupTeX({ rank: g.rank, torsion: [] }) === '0' && g.torsion.length ? '' : groupTeX({ rank: g.rank, torsion: [] })}${g.torsion.map((d) => `${g.rank ? ' \\oplus ' : ''}\\hole{\\Z/${d}}`).join('')}`}
					size={23}
					color="var(--ink-bright)"
					w={200}
				/>
			{/each}
		</Svg>
	</div>
</div>

<script lang="ts" module>
	const edgeColor = (name: string) => ({ a: 'var(--gold-bright)', b: 'var(--teal)', c: 'var(--violet)' })[name] ?? 'var(--ink-dim)';
</script>

<style>
	.pipe {
		padding: 0.9rem 0.9rem 0.8rem;
	}
	.top {
		display: flex;
		justify-content: center;
		margin-bottom: 0.9rem;
	}
	.m {
		font-family: 'Inter Variable', var(--font-ui);
		font-size: 19px;
		text-anchor: middle;
		fill: var(--ink-bright) !important;
	}
	.m.z {
		fill: var(--day, rgba(85, 91, 115, 0.75)) var(--night, rgba(190, 184, 165, 0.5)) !important;
	}
	.m.two {
		fill: #ffe0ec !important;
		font-weight: 700;
	}
	.big {
		fill: rgba(242, 141, 182, 0.3);
		stroke: var(--rose);
	}
	.br {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 1.5;
	}
	.lab,
	.edge,
	.vert,
	.face {
		font-family: var(--font-elegant);
		font-style: italic;
		text-anchor: middle;
	}
	.lab {
		font-size: 18px !important;
	}
	.edge {
		font-size: 22px !important;
	}
	.vert {
		font-size: 17px !important;
		fill: var(--ink-dim) !important;
	}
	.face {
		font-size: 16px !important;
		fill: var(--ink-bright) !important;
	}
	.side {
		fill: none;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.turn {
		fill: none;
		stroke: rgba(203, 194, 255, 0.75);
		stroke-width: 1.6;
		stroke-linecap: round;
	}
	.cap {
		font-family: var(--font-ui);
		font-size: 15px;
		letter-spacing: 0.04em;
		text-anchor: middle;
		fill: var(--gold) !important;
	}
	:global(html[lang='fa']) .cap {
		letter-spacing: 0;
		font-size: 16px;
	}
</style>
