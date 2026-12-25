<script lang="ts">
	// The line with two origins, made before the reader’s eyes: two copies of ℝ
	// sink into each other at every point except 0. Each origin keeps
	// neighbourhoods that are open intervals; pull them as small as you like, they
	// still overlap on both sides of the gap, and 1, ½, ⅓, … enters both.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { num, t } from '$lib/i18n';

	let k = $state(1);
	let r1 = $state(0.55);
	let r2 = $state(0.34);
	let terms = $state(false);

	let cw = $state(0);
	const narrow = $derived(cw > 0 && cw < 560);
	const VW = $derived(narrow ? 340 : 640);
	const VH = 208;
	const U = $derived(narrow ? 138 : 250); // pixels per unit
	const O = $derived(VW / 2);
	const Y = 100;
	const END = $derived((VW / 2 - 6) / U);

	const e = $derived(k * k * (3 - 2 * k));
	/** half the distance between the two lines, and between the two origins */
	const sep = $derived(44 * (1 - e));
	const lift = $derived(44 - 14 * e);
	const glued = $derived(k > 0.985);
	const m = $derived(Math.min(r1, r2));
	const X = (x: number) => O + U * x;
	const f2 = (x: number) => x.toFixed(2);
	const outside = $derived(Math.floor(1 / m + 1e-9));

	const clampR = (x: number) => Math.min(1.08, Math.max(0.05, Math.abs(x)));
	// the coloured intervals run a hair above and below the line when the lines have become one
	const y1 = $derived(Y - sep - 3.4 * e);
	const y2 = $derived(Y + sep + 3.4 * e);
	/** the interval with its middle point pulled out to the origin */
	const tent = (r: number, y: number, top: number) =>
		`M${X(-r)} ${y}L${O - 9} ${y}Q${O} ${y} ${O} ${top}Q${O} ${y} ${O + 9} ${y}L${X(r)} ${y}`;
	const ties = $derived([-1, -0.8, -0.6, -0.4, -0.2, 0.2, 0.4, 0.6, 0.8, 1]);
	const dots = Array.from({ length: 60 }, (_, i) => 1 / (i + 1));
</script>

<div bind:clientWidth={cw}>
	<Svg
		viewBox="0 0 {VW} {VH}"
		maxHeight={250}
		label={t(
			'Two copies of the real line glued at every point except zero: one line with two origins, one above and one below the gap. An interval around the upper origin and one around the lower origin overlap on both sides of the gap.',
			'دو نسخه از خط حقیقی که همه‌جا غیر از صفر به هم چسبیده‌اند: یک خط با دو مبدأ، یکی بالای شکاف و یکی پایینش. بازهٔ دورِ مبدأ بالایی و بازهٔ دورِ مبدأ پایینی در هر دو طرفِ شکاف روی هم می‌افتند.'
		)}
	>
		<!-- which points will be glued -->
		{#if sep > 2}
			{#each ties as x (x)}
				<line x1={X(x)} x2={X(x)} y1={Y - sep + 4} y2={Y + sep - 4} class="tie" style="opacity:{Math.min(1, sep / 16)}" />
			{/each}
		{/if}
		<!-- the overlap of the two neighbourhoods -->
		{#if glued}
			<rect x={X(-m)} y={Y - 12} width={U * m - 6} height="24" rx="4" class="both" />
			<rect x={O + 6} y={Y - 12} width={U * m - 6} height="24" rx="4" class="both" />
		{/if}
		<!-- the two lines, each missing its point 0 -->
		{#each [-1, 1] as s (s)}
			<line x1={X(-END)} x2={O - 7} y1={Y + s * sep} y2={Y + s * sep} class="line" />
			<line x1={O + 7} x2={X(END)} y1={Y + s * sep} y2={Y + s * sep} class="line" />
		{/each}
		{#each [-1, 1] as x (x)}
			<line x1={X(x)} x2={X(x)} y1={Y + sep - 5} y2={Y + sep + 5} class="tick" />
			<SvgTeX x={X(x)} y={Y + sep + 20} tex={String(x)} size={13} color="var(--ink-dim)" w={30} h={18} />
		{/each}
		<!-- a neighbourhood of each origin -->
		<path d={tent(r1, y1, Y - lift)} class="nb gold" />
		<path d={tent(r2, y2, Y + lift)} class="nb teal" />
		{#if e > 0.4}<circle cx={O} cy={Y} r="5" class="gap" style="opacity:{(e - 0.4) / 0.6}" />{/if}
		<circle cx={O} cy={Y - lift} r="6" class="o gold" />
		<circle cx={O} cy={Y + lift} r="6" class="o teal" />
		{#if terms}
			{#each dots as x, i (i)}
				{#each sep > 2 ? [-1, 1] : [0] as s (s)}
					<circle cx={X(x)} cy={Y + s * sep} r={Math.max(1.5, 4 - i * 0.12)} class="term" />
				{/each}
			{/each}
		{/if}
		<SvgTeX x={O + 20} y={Y - lift - 9} tex={'0_1'} size={15} color="var(--gold-bright)" w={30} h={22} />
		<SvgTeX x={O + 20} y={Y + lift + 11} tex={'0_2'} size={15} color="var(--teal)" w={30} h={22} />
		<SvgTeX x={X(-r1) - 2} y={y1 - 17} tex={'U_1'} size={15} color="var(--gold-bright)" w={30} h={22} />
		<SvgTeX x={X(r2) + 2} y={y2 + 19} tex={'U_2'} size={15} color="var(--teal)" w={30} h={22} />
		<Handle
			x={X(r1)}
			y={y1}
			r={8}
			label={t('Size of the neighbourhood of the first origin', 'اندازهٔ همسایگیِ مبدأ اول')}
			valuetext={num(f2(r1))}
			ondrag={([x]) => (r1 = clampR((x - O) / U))}
			onkey={(dx) => (r1 = clampR(r1 + 0.02 * dx))}
		/>
		<Handle
			x={X(-r2)}
			y={y2}
			r={8}
			color="var(--teal)"
			label={t('Size of the neighbourhood of the second origin', 'اندازهٔ همسایگیِ مبدأ دوم')}
			valuetext={num(f2(r2))}
			ondrag={([x]) => (r2 = clampR((x - O) / U))}
			onkey={(dx) => (r2 = clampR(r2 - 0.02 * dx))}
		/>
	</Svg>
	<div class="readout ui" aria-live="polite">
		<TeX tex={glued ? `U_1 \\cap U_2 = (-${f2(m)},\\ 0) \\cup (0,\\ ${f2(m)})` : 'U_1 \\cap U_2 = \\varnothing'} />
		<span class="note">
			{#if !glued}
				{t('Two separate lines: the two neighbourhoods have nothing in common.', 'دو خطِ جدا از هم: دو همسایگی هیچ نقطهٔ مشترکی ندارند.')}
			{:else if terms && outside === 0}
				{t('All the terms of 1, 1/2, 1/3, … lie in both neighbourhoods.', 'همهٔ جمله‌های دنباله در هر دو همسایگی هستند.')}
			{:else if terms}
				{t(
					`All terms of 1, 1/2, 1/3, … after the first ${outside} lie in both neighbourhoods.`,
					`همهٔ جمله‌های دنباله، بعد از ${num(outside)} جملهٔ اول، در هر دو همسایگی هستند.`
				)}
			{:else}
				{t('However small you make them, they overlap on both sides of the origins.', 'هرقدر هم کوچکشان کنید، در دو طرفِ مبدأها روی هم می‌افتند.')}
			{/if}
		</span>
	</div>
	<Controls>
		<Timeline
			bind:value={k}
			duration={2.6}
			from={t('two lines', 'دو خط')}
			to={t('glued', 'چسبیده')}
			label={t('Gluing the two lines', 'چسباندنِ دو خط')}
		/>
		<Toggle bind:checked={terms} label={t('The sequence 1, 1/2, 1/3, …', 'دنبالهٔ ۱، ۱/۲، ۱/۳، …')} />
	</Controls>
</div>

<style>
	.line {
		stroke: var(--blue);
		stroke-width: 2;
	}
	.tick {
		stroke: var(--ink-faint);
		stroke-width: 1.4;
	}
	.tie {
		stroke: var(--ink-faint);
		stroke-width: 1.2;
		stroke-dasharray: 2 4;
	}
	.both {
		fill: rgba(164, 147, 255, 0.36);
	}
	.gap {
		fill: #0b1020;
		stroke: var(--ink-dim);
		stroke-width: 1.4;
	}
	.nb {
		fill: none;
		stroke-width: 3.4;
		stroke-linecap: round;
	}
	.nb.gold {
		stroke: var(--gold-bright);
	}
	.nb.teal {
		stroke: var(--teal);
	}
	.o.gold {
		fill: var(--gold-bright);
		filter: url(#glow);
	}
	.o.teal {
		fill: var(--teal);
		filter: url(#glow);
	}
	.term {
		fill: var(--ink-bright);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 1.1rem;
		padding: 0.6rem 1.2rem 0.7rem;
		border-top: 1px solid var(--line-faint);
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	@container figure (max-width: 30rem) {
		.readout {
			min-height: 5.4rem;
			align-content: start;
		}
	}
</style>
