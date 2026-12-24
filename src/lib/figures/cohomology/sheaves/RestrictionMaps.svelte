<script lang="ts">
	// Figure: a presheaf in one picture. Open sets shrink going down
	// (W ⊆ V ⊆ U, inclusions point up); data are cut down going down, so the
	// arrows of a presheaf run against the inclusions. The ends of V and W can be
	// dragged: the dashed lines are the cutter that takes a section over U and
	// leaves the part over V, then the part over W. The long arrow is the second
	// rule of the definition: two steps, or one, give the same section.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import { t } from '$lib/i18n';
	import { clamp } from './svgutil';

	const uid = $props.id();
	let width = $state(800);
	const narrow = $derived(width > 0 && width < 560);
	const L = $derived(
		narrow
			? { W: 460, X0: 62, X1: 318, name: 23, sec: 18, word: 15, arrow: 350, long: 442 }
			: { W: 760, X0: 110, X1: 530, name: 22, sec: 17, word: 13.5, arrow: 572, long: 688 }
	);
	const H = 396;
	const sx = (x: number) => L.X0 + ((L.X1 - L.X0) * x) / 10;
	const ux = (px: number) => ((px - L.X0) / (L.X1 - L.X0)) * 10;
	const f = (x: number) => 0.9 * Math.sin(x * 0.9) + 0.35 * Math.cos(2.1 * x + 0.4);

	const U = [0.3, 9.7];
	const GAP = 0.7;
	let v = $state([1.9, 7.9]);
	let w = $state([3.5, 6.1]);

	// V stays inside U and holds W; W stays inside V
	function setV(i: number, x: number) {
		v[i] = i === 0 ? clamp(x, U[0], w[0]) : clamp(x, w[1], U[1]);
	}
	function setW(i: number, x: number) {
		w[i] = i === 0 ? clamp(x, v[0], w[1] - GAP) : clamp(x, w[0] + GAP, v[1]);
	}

	const Y = [92, 218, 344]; // the three intervals
	const LIFT = 44; // the middle of a curve above its interval
	const AMP = 25;
	const cy = (row: number, x: number) => Y[row] - LIFT - AMP * f(x);
	function curve(row: number, a: number, b: number) {
		const n = 90;
		let d = '';
		for (let i = 0; i <= n; i++) {
			const x = a + ((b - a) * i) / n;
			d += `${i ? 'L' : 'M'} ${sx(x).toFixed(1)} ${cy(row, x).toFixed(1)} `;
		}
		return d;
	}
	const area = (row: number, a: number, b: number) => `${curve(row, a, b)} L ${sx(b).toFixed(1)} ${Y[row]} L ${sx(a).toFixed(1)} ${Y[row]} Z`;
	const rows = $derived([
		{ name: 'U', a: U[0], b: U[1], c: 'var(--violet)', tex: 's \\in F(U)' },
		{ name: 'V', a: v[0], b: v[1], c: 'var(--blue)', tex: 's|_V \\in F(V)' },
		{ name: 'W', a: w[0], b: w[1], c: 'var(--teal)', tex: 's|_W \\in F(W)' }
	]);
	const px = $derived((L.X1 - L.X0) / 10);
</script>

<div class="wrap" bind:clientWidth={width}>
	<Svg
		viewBox="0 0 {L.W} {H}"
		maxHeight={430}
		label={t(
			'Three open intervals, W inside V inside U, one below the other. Above each stands the same function, cut down to it. Inclusions point up the page and restriction maps point down; one long arrow restricts from U to W in one step.',
			'سه بازهٔ باز زیر هم: W درون V و V درون U. بالای هر کدام همان تابع ایستاده است، بریده‌شده به اندازهٔ همان بازه. شمول‌ها رو به بالای صفحه‌اند و نگاشت‌های تحدید رو به پایین؛ یک پیکان بلند هم یک‌باره از U به W تحدید می‌کند.'
		)}
	>
		<defs>
			<linearGradient id="{uid}-fill" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="var(--gold-bright)" stop-opacity="0.26" />
				<stop offset="1" stop-color="var(--gold-bright)" stop-opacity="0.02" />
			</linearGradient>
		</defs>

		<!-- the cutter: from the ends of a set up to the section above it -->
		{#each [1, 2] as i (i)}
			{#each [rows[i].a, rows[i].b] as x, j (j)}
				<line x1={sx(x)} y1={cy(i - 1, x)} x2={sx(x)} y2={Y[i]} stroke={rows[i].c} stroke-width="1.4" stroke-dasharray="4 5" opacity="0.75" />
				<circle cx={sx(x)} cy={cy(i - 1, x)} r="3" fill={rows[i].c} />
			{/each}
		{/each}

		{#each rows as r, i (r.name)}
			{#if i}
				<!-- what was cut away in this step -->
				<path d={curve(i, rows[i - 1].a, rows[i - 1].b)} stroke="var(--gold-bright)" stroke-width="1.5" fill="none" opacity="0.2" />
			{/if}
			<path d={area(i, r.a, r.b)} fill="url(#{uid}-fill)" />
			<path d={curve(i, r.a, r.b)} stroke="var(--gold-bright)" stroke-width="2.8" fill="none" filter="url(#glow)" />
			<line x1={sx(0)} y1={Y[i]} x2={sx(10)} y2={Y[i]} stroke="rgba(235,229,213,0.16)" />
			<line x1={sx(r.a)} y1={Y[i]} x2={sx(r.b)} y2={Y[i]} stroke={r.c} stroke-width="6" opacity="0.9" />
			<SvgTeX x={L.X0 - (narrow ? 38 : 58)} y={Y[i] - 1} tex={r.name} size={L.name} color={r.c} w={40} />
			<SvgTeX x={L.arrow} y={Y[i] - 26} tex={r.tex} size={L.sec} color="var(--gold-bright)" w={120} />
			{#if i < 2}
				<!-- restriction: down -->
				<line x1={L.arrow} y1={Y[i] - 6} x2={L.arrow} y2={Y[i + 1] - 48} stroke="var(--gold-bright)" stroke-width="2" marker-end="url(#arrow-gold)" />
				<text x={L.arrow - 9} y={Y[i] + 38} class="word" text-anchor="end" style:font-size="{L.word}px">{t('restrict', 'تحدید')}</text>
				<!-- inclusion: up -->
				<line
					x1={L.X0 - (narrow ? 38 : 58)}
					y1={Y[i + 1] - 20}
					x2={L.X0 - (narrow ? 38 : 58)}
					y2={Y[i] + 22}
					stroke="var(--ink-faint)"
					stroke-width="1.6"
					marker-end="url(#arrow-dim)"
				/>
				<text x={L.X0 - (narrow ? 30 : 49)} y={(Y[i] + Y[i + 1]) / 2 + 4} class="word faint" text-anchor="start" style:font-size="{L.word}px"
					>{t('inside', 'درونِ')}</text
				>
			{/if}
		{/each}

		<!-- in one step -->
		<path
			d="M {L.arrow + (narrow ? 38 : 50)} {Y[0] - 26} C {L.long} {Y[0] - 20}, {L.long} {Y[2] - 34}, {L.arrow + (narrow ? 47 : 60)} {Y[2] - 27}"
			fill="none"
			stroke="var(--gold-bright)"
			stroke-width="1.8"
			stroke-dasharray="7 4"
			marker-end="url(#arrow-gold)"
			opacity="0.85"
		/>
		{#if narrow}
			<text x={L.W - 6} y={Y[1] + 14} class="word halo" text-anchor="end" style:font-size="{L.word}px">{t('one step', 'یک‌باره')}</text>
		{:else}
			<text x={L.W - 84} y={Y[1] - 24} class="word" text-anchor="start" style:font-size="{L.word}px">{t('in one step', 'یک‌باره')}</text>
		{/if}

		<!-- U is fixed; the ends of V and W can be dragged -->
		{#each U as x, j (j)}
			<circle cx={sx(x)} cy={Y[0]} r="6" fill="#0b1020" stroke="var(--violet)" stroke-width="2" />
		{/each}
		{#each [0, 1] as j (j)}
			<Handle
				x={sx(v[j])}
				y={Y[1]}
				r={8}
				color="var(--blue)"
				label={j === 0 ? t('left end of V', 'سرِ چپِ V') : t('right end of V', 'سرِ راستِ V')}
				valuetext={v[j].toFixed(1)}
				ondrag={(p) => setV(j, ux(p[0]))}
				onkey={(dx) => setV(j, v[j] + (6 * dx) / px)}
			/>
		{/each}
		{#each [0, 1] as j (j)}
			<Handle
				x={sx(w[j])}
				y={Y[2]}
				r={8}
				color="var(--teal)"
				label={j === 0 ? t('left end of W', 'سرِ چپِ W') : t('right end of W', 'سرِ راستِ W')}
				valuetext={w[j].toFixed(1)}
				ondrag={(p) => setW(j, ux(p[0]))}
				onkey={(dx) => setW(j, w[j] + (6 * dx) / px)}
			/>
		{/each}
	</Svg>
</div>

<style>
	.wrap {
		width: 100%;
		padding-block: 0.6rem 0.9rem;
	}
	.wrap text.word {
		font-family: var(--font-ui);
		fill: var(--ink-dim);
		letter-spacing: 0;
	}
	.wrap text.halo {
		paint-order: stroke;
		stroke: #0a1020;
		stroke-width: 9px;
		stroke-linejoin: round;
	}
	.wrap text.faint {
		fill: var(--ink-faint);
	}
</style>
