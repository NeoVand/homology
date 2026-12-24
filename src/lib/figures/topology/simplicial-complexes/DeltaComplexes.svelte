<script lang="ts">
	// Figure: three Δ-complexes, more relaxed gluings that are not simplicial
	// complexes: a circle from one edge, a sphere from two triangles with the same
	// corners, and the torus from two triangles (as in Hatcher's book). Each is
	// shown twice: the pieces with their labels, and the space they glue up to.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import { t } from '$lib/i18n';

	let cw = $state(700);
	// one below the other on wide plates, side by side on a phone
	const side = $derived(cw < 560);
	const box = $derived(side ? '0 0 430 178' : '0 0 220 346');
	const place = $derived(side ? 'translate(215 0)' : 'translate(0 178)');
	const arrow = $derived(side ? 'M 206 90 h 20 m -7 -6 l 7 6 l -7 6' : 'M 110 166 v 18 m -6 -7 l 6 7 l 6 -7');

	type P = [number, number];
	/** a chevron at p, pointing along the direction d */
	function chevAt(p: P, d: P, s = 7): string {
		const L = Math.hypot(d[0], d[1]);
		const [ux, uy] = [d[0] / L, d[1] / L];
		const [x, y] = [p[0] + ux * s * 0.4, p[1] + uy * s * 0.4];
		return `M ${x - ux * s - uy * s * 0.85} ${y - uy * s + ux * s * 0.85} L ${x} ${y} L ${x - ux * s + uy * s * 0.85} ${y - uy * s - ux * s * 0.85}`;
	}
	const chev = (a: P, b: P, s = 7) => chevAt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - a[0], b[1] - a[1]], s);
	const path = (ps: P[]) => ps.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

	/** cut a curve into its stretches in front (drawn solid) and behind (drawn faint) */
	function stretches(at: (s: number) => { p: P; front: boolean }, n = 160): { d: string; front: boolean }[] {
		const out: { ps: P[]; front: boolean }[] = [];
		for (let i = 0; i <= n; i++) {
			const { p, front } = at(i / n);
			const last = out.at(-1);
			if (last && last.front === front) last.ps.push(p);
			else out.push({ ps: last ? [last.ps.at(-1)!, p] : [p], front });
		}
		return out.map((s) => ({ d: path(s.ps), front: s.front }));
	}
	const rad = Math.PI / 180;

	const cols = ['var(--gold-bright)', 'var(--teal)', 'var(--violet)'];

	// ── the sphere: two triangles, then a ball with their edges round its equator
	const sphereTri = (ox: number): P[] => [
		[ox + 15, 124],
		[ox + 95, 124],
		[ox + 55, 42]
	];
	// edges [0,1], [1,2], [0,2], always pointing from the smaller label to the larger
	const sides: [number, number][] = [
		[0, 1],
		[1, 2],
		[0, 2]
	];
	const B = { x: 110, y: 82, r: 58, q: 20 };
	const eq = (deg: number): P => [B.x + B.r * Math.cos(deg * rad), B.y - B.q * Math.sin(deg * rad)];
	const corner = [218, 322, 90];
	const equator = [
		[218, 322],
		[322, 450],
		[218, 90]
	].map(([a, b], i) => {
		const mid = [270, 402, 138][i];
		const e = 1 * Math.sign(b - a);
		return {
			col: cols[i],
			parts: stretches((s) => {
				const deg = a + (b - a) * s;
				return { p: eq(deg), front: Math.sin(deg * rad) <= 0 };
			}),
			chev: chevAt(eq(mid), [eq(mid + e)[0] - eq(mid - e)[0], eq(mid + e)[1] - eq(mid - e)[1]], 6)
		};
	});

	// ── the torus, seen from outside and above, with the curves a, b, c of the square on it
	const T = { x: 110, y: 86, R: 62, r: 27, s: 0.74 };
	const c = Math.sqrt(1 - T.s * T.s);
	/** the point of the square with coordinates (x, y), 0 ≤ x, y ≤ 1: a runs round the tube, b round the hole, as in 2.2 */
	function onTorus(x: number, y: number): { p: P; front: boolean } {
		const u = -118 * rad + 2 * Math.PI * y;
		const v = 62 * rad - 2 * Math.PI * x;
		const w = T.R + T.r * Math.cos(v);
		return {
			p: [T.x + w * Math.cos(u), T.y - (w * Math.sin(u) * T.s + T.r * Math.sin(v) * c)],
			front: Math.sin(v) * T.s - Math.cos(v) * Math.sin(u) * c > 0
		};
	}
	/** the outline: the ellipse of the core circle, pushed out (or in) by r along its normal */
	const outline = (sgn: 1 | -1) =>
		path(
			Array.from({ length: 121 }, (_, i): P => {
				const a = (i / 120) * 2 * Math.PI;
				const [nx, ny] = [Math.cos(a) * T.s, Math.sin(a)];
				const L = Math.hypot(nx, ny);
				return [T.x + T.R * Math.cos(a) + (sgn * T.r * nx) / L, T.y + T.R * T.s * Math.sin(a) + (sgn * T.r * ny) / L];
			})
		) + ' Z';
	const torusCurve = (at: (s: number) => [number, number], mid: number, col: string) => {
		const q = (s: number) => onTorus(...at(s));
		const [m, n] = [q(mid - 0.01).p, q(mid + 0.01).p];
		return { col, parts: stretches(q), chev: chevAt(q(mid).p, [n[0] - m[0], n[1] - m[1]], 6), at: q(mid).p };
	};
	const curves = [torusCurve((s) => [s, 0], 0.12, cols[0]), torusCurve((s) => [0, s], 0.2, cols[1]), torusCurve((s) => [s, s], 0.24, cols[2])];
</script>

{#snippet curve(k: { col: string; parts: { d: string; front: boolean }[]; chev: string })}
	{#each k.parts as s, i (i)}
		<path d={s.d} class="e" class:behind={!s.front} style="stroke:{k.col}" />
	{/each}
	<path d={k.chev} class="chev" style="stroke:{k.col}" />
{/snippet}

<div class="grid" class:side bind:clientWidth={cw}>
	<div class="cell">
		<Svg viewBox={box} maxHeight={380} label={t('One edge whose two ends are glued to one vertex, which gives a circle', 'یک یال که دو سرش به یک رأس چسبیده‌اند و دایره‌ای می‌سازد')}>
			<line x1="40" y1="90" x2="180" y2="90" class="e" style="stroke:{cols[0]}" />
			<path d={chev([40, 90], [180, 90], 8)} class="chev" style="stroke:{cols[0]}" />
			{#each [40, 180] as x (x)}
				<circle cx={x} cy="90" r="6" class="v" />
				<SvgTeX {x} y={113} tex="v" size={17} w={30} h={26} />
			{/each}
			<SvgTeX x={110} y={66} tex="a" size={18} color={cols[0]} w={30} h={28} />
			<path d={arrow} class="to" />
			<g transform={place}>
				<circle cx="110" cy="82" r="52" class="e" style="stroke:{cols[0]}" />
				<path d={chevAt([110, 30], [-1, 0], 8)} class="chev" style="stroke:{cols[0]}" />
				<circle cx="110" cy="134" r="6" class="v" />
				<SvgTeX x={110} y={156} tex="v" size={17} w={30} h={26} />
				<SvgTeX x={110} y={52} tex="a" size={18} color={cols[0]} w={30} h={28} />
			</g>
		</Svg>
		<div class="t ui">{t('A circle', 'دایره')}</div>
		<div class="c ui">{t('1 vertex, 1 edge', '۱ رأس، ۱ یال')}</div>
	</div>
	<div class="cell">
		<Svg viewBox={box} maxHeight={380} label={t('Two triangles glued along their whole boundaries, which gives a sphere with the three edges round its equator', 'دو مثلث که سراسر مرزهایشان به هم چسبیده است و کره‌ای می‌سازند با سه یال دور استوایش')}>
			{#each [0, 110] as ox, k (k)}
				{@const Q = sphereTri(ox)}
				<polygon points={Q.map((p) => p.join(',')).join(' ')} class="tri" class:second={k === 1} />
				{#each sides as [i, j], s (s)}
					<line x1={Q[i][0]} y1={Q[i][1]} x2={Q[j][0]} y2={Q[j][1]} class="e" style="stroke:{cols[s]}" />
					<path d={chev(Q[i], Q[j])} class="chev" style="stroke:{cols[s]}" />
				{/each}
				{#each Q as p, i (i)}
					<circle cx={p[0]} cy={p[1]} r="5.5" class="v" />
					<!-- straight below (or above) its corner: an outward nudge would set the first triangle's 1 against the second's 0 -->
					<SvgTeX x={p[0]} y={p[1] + (i === 2 ? -16 : 18)} tex={String(i)} size={15} w={24} h={22} />
				{/each}
			{/each}
			<path d={arrow} class="to" />
			<g transform={place}>
				<path d="M {B.x - B.r} {B.y} A {B.r} {B.r} 0 0 1 {B.x + B.r} {B.y} A {B.r} {B.q} 0 0 1 {B.x - B.r} {B.y}" class="tri top" />
				<path d="M {B.x - B.r} {B.y} A {B.r} {B.r} 0 0 0 {B.x + B.r} {B.y} A {B.r} {B.q} 0 0 1 {B.x - B.r} {B.y}" class="tri second top" />
				<circle cx={B.x} cy={B.y} r={B.r} class="rim" />
				{#each equator as k, i (i)}{@render curve(k)}{/each}
				{#each corner as deg, i (i)}
					{@const p = eq(deg)}
					<circle cx={p[0]} cy={p[1]} r="5.5" class="v" class:far={i === 2} />
					<SvgTeX x={p[0]} y={p[1] + (i === 2 ? -15 : 18)} tex={String(i)} size={15} w={24} h={22} />
				{/each}
			</g>
		</Svg>
		<div class="t ui">{t('A sphere', 'کره')}</div>
		<div class="c ui">{t('3 vertices, 3 edges, and 2 triangles with the same three corners', '۳ رأس، ۳ یال و ۲ مثلث با همان سه گوشه')}</div>
	</div>
	<div class="cell">
		<Svg viewBox={box} maxHeight={380} label={t('A square with opposite sides glued, cut by one diagonal into two triangles, and the torus it gives with the three edges on it; all four corners are one vertex', 'مربعی که ضلع‌های روبه‌رویش به هم چسبیده‌اند و یک قطر آن را دو مثلث کرده است، و چنبره‌ای که از آن به دست می‌آید با سه یال رویش؛ هر چهار گوشه یک رأس‌اند')}>
			<polygon points="56,24 164,24 56,132" class="tri" />
			<polygon points="164,24 164,132 56,132" class="tri second" />
			<GluingSquare preset="torus" x={56} y={24} size={108} corners />
			<line x1="56" y1="132" x2="164" y2="24" class="e" style="stroke:{cols[2]}" />
			<path d={chev([56, 132], [164, 24])} class="chev" style="stroke:{cols[2]}" />
			<SvgTeX x={128} y={82} tex="c" size={17} color={cols[2]} w={24} h={24} />
			<SvgTeX x={82} y={52} tex="U" size={17} color="var(--ink-dim)" w={24} h={24} />
			<SvgTeX x={140} y={108} tex="L" size={17} color="var(--ink-dim)" w={24} h={24} />
			<path d={arrow} class="to" />
			<g transform={place}>
				<path d="{outline(1)} {outline(-1)}" class="body" />
				{#each curves as k, i (i)}{@render curve(k)}{/each}
				<circle cx={onTorus(0, 0).p[0]} cy={onTorus(0, 0).p[1]} r="5.5" class="v" />
				<SvgTeX x={curves[0].at[0] - 14} y={curves[0].at[1] + 1} tex="a" size={17} color={cols[0]} w={24} h={24} />
				<SvgTeX x={curves[1].at[0] + 14} y={curves[1].at[1] + 10} tex="b" size={17} color={cols[1]} w={24} h={24} />
				<SvgTeX x={curves[2].at[0] - 4} y={curves[2].at[1] + 15} tex="c" size={17} color={cols[2]} w={24} h={24} />
			</g>
		</Svg>
		<div class="t ui">{t('A torus', 'چنبره')}</div>
		<div class="c ui">{t('1 vertex, 3 edges, 2 triangles', '۱ رأس، ۳ یال، ۲ مثلث')}</div>
	</div>
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.6rem;
		padding: 1rem 1rem 0.9rem;
	}
	.grid.side {
		grid-template-columns: minmax(0, 1fr);
		gap: 1.2rem;
	}
	.cell {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}
	.chev {
		fill: none;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.tri {
		fill: rgba(116, 169, 255, 0.14);
	}
	.tri.second {
		fill: rgba(242, 141, 182, 0.12);
	}
	.tri.top {
		fill: rgba(116, 169, 255, 0.2);
	}
	.tri.second.top {
		fill: rgba(242, 141, 182, 0.18);
	}
	.rim {
		fill: none;
		stroke: rgba(200, 214, 245, 0.45);
		stroke-width: 1.2;
	}
	.body {
		fill: rgba(116, 169, 255, 0.16);
		fill-rule: evenodd;
		stroke: rgba(200, 214, 245, 0.45);
		stroke-width: 1.2;
	}
	.e {
		fill: none;
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.e.behind {
		opacity: 0.4;
		stroke-width: 1.8;
		stroke-dasharray: 3 5;
	}
	.to {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.v {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.2;
	}
	.v.far {
		opacity: 0.65;
	}
	.t {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--ink-bright);
		margin-top: 0.2rem;
	}
	.c {
		font-size: 0.74rem;
		color: var(--ink-faint);
		max-width: 15rem;
	}
</style>
