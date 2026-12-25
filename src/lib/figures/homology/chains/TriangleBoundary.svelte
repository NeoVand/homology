<script lang="ts">
	// Figure 3.2.2 — ∂∂ of a triangle. The triangle [0,1,2] has three edges; the
	// edges have six endpoints; every vertex occurs exactly twice, so the copies
	// cancel: mod 2 because 1 + 1 = 0, with signs because one is + and one is −.
	// Three stages that sit in a row on wide screens and stack on phones.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { isFa, t } from '$lib/i18n';
	import Spin from './Spin.svelte';
	import type { Pt } from './chains';

	let mode = $state<'z2' | 'z'>('z2');
	const signs = $derived(mode === 'z');

	// the triangle (0 bottom left, 1 bottom right, 2 top), the same in all three stages
	const T: Pt[] = [
		[52, 182],
		[188, 182],
		[120, 64]
	];
	const G: Pt = [120, 143];
	// the edges pulled apart; from → to is the direction in the loop 0 → 1 → 2 → 0
	const edges = [
		{ from: 1, to: 2, out: [15, -9], label: '[1,2]', sign: '+', at: [43, -14] },
		{ from: 2, to: 0, out: [-15, -9], label: '[0,2]', sign: '-', at: [-43, -14] },
		{ from: 0, to: 1, out: [0, 18], label: '[0,1]', sign: '+', at: [0, 19] }
	].map((e) => {
		const a: Pt = [T[e.from][0] + e.out[0], T[e.from][1] + e.out[1]];
		const b: Pt = [T[e.to][0] + e.out[0], T[e.to][1] + e.out[1]];
		return { ...e, a, b, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as Pt };
	});
	// stage 3: the two copies of each vertex, set side by side across the corner; the one that
	// belongs to the edge entering the corner (a head, +) and the one of the edge leaving it (a tail, −)
	const corners = [
		{ v: 0, head: [-14, -23], tail: [16, 19] },
		{ v: 1, head: [-16, 19], tail: [14, -23] },
		{ v: 2, head: [26, 0], tail: [-26, 0] }
	];
	const line = (a: Pt, b: Pt) => `M ${a[0]} ${a[1]} L ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2} L ${b[0]} ${b[1]}`;
</script>

<div class="stages">
	<div class="stage">
		<Svg
			viewBox="0 26 240 234"
			maxHeight={262}
			label={signs
				? t('A filled triangle with vertices 0, 1, 2 and an arrow showing its sense of rotation.', 'یک مثلث توپُر با رأس‌های ۰ و ۱ و ۲. پیکانی نشان می‌دهد که در کدام جهت می‌چرخد.')
				: t('A filled triangle with vertices 0, 1, 2.', 'یک مثلث توپُر با رأس‌های ۰ و ۱ و ۲.')}
		>
			<polygon points={T.map((p) => p.join(',')).join(' ')} class="tri" />
			{#if signs}<Spin x={G[0]} y={G[1]} r={19} color="#d9d0ff" />{/if}
			{#each T as [x, y], v (v)}
				<circle cx={x} cy={y} r="6.5" class="v" />
			{/each}
			<SvgTeX x={33} y={194} tex="0" size={18} color="var(--ink-dim)" w={30} />
			<SvgTeX x={207} y={194} tex="1" size={18} color="var(--ink-dim)" w={30} />
			<SvgTeX x={120} y={42} tex="2" size={18} color="var(--ink-dim)" w={30} />
			<SvgTeX x={120} y={236} tex={String.raw`\chn{\sigma = [0,1,2]}`} size={17} w={200} />
		</Svg>
	</div>
	<div class="op"><TeX tex={String.raw`\partial`} /><span class="arr" aria-hidden="true">⟶</span></div>
	<div class="stage">
		<Svg
			viewBox="0 26 240 234"
			maxHeight={262}
			label={signs
				? t(
						'The three edges of the triangle pulled apart, each with an arrow: plus [1,2], minus [0,2], plus [0,1].',
						'سه یالِ مثلث که از هم جدا شده‌اند و هر کدام پیکان دارد: یالِ ۱-۲ با علامت مثبت، یالِ ۰-۲ با علامت منفی و یالِ ۰-۱ با علامت مثبت.'
					)
				: t('The three edges of the triangle pulled apart: [1,2], [0,2] and [0,1].', 'سه یالِ مثلث که از هم جدا شده‌اند: ۱-۲، ۰-۲ و ۰-۱.')}
		>
			{#each edges as e (e.label)}
				<path d={line(e.a, e.b)} class="edge" marker-mid={signs ? 'url(#arrowmid-teal)' : undefined} />
				<circle cx={e.a[0]} cy={e.a[1]} r="4.8" class="v" />
				<circle cx={e.b[0]} cy={e.b[1]} r="4.8" class="v" />
				<SvgTeX x={e.m[0] + e.at[0]} y={e.m[1] + e.at[1]} tex={signs ? `${e.sign}${e.label}` : e.label} size={16} color="var(--teal)" w={80} />
			{/each}
			<SvgTeX
				x={120}
				y={246}
				tex={signs ? String.raw`\partial\sigma = \bdy{[1,2] - [0,2] + [0,1]}` : String.raw`\partial\sigma = \bdy{[1,2] + [0,2] + [0,1]}`}
				size={15}
				w={236}
			/>
		</Svg>
	</div>
	<div class="op"><TeX tex={String.raw`\partial`} /><span class="arr" aria-hidden="true">⟶</span></div>
	<div class="stage">
		<Svg
			viewBox="0 26 240 234"
			maxHeight={262}
			label={signs
				? t('The six endpoints: at each vertex one copy with a plus and one with a minus; the pairs cancel.', 'شش سرِ یال‌ها: هر رأس دو نسخه دارد، یکی با علامت مثبت و یکی با علامت منفی، که با هم خط می‌خورند.')
				: t('The six endpoints: two copies of each vertex; the pairs cancel.', 'شش سرِ یال‌ها: از هر رأس دو نسخه، که با هم خط می‌خورند.')}
		>
			<polygon points={T.map((p) => p.join(',')).join(' ')} class="ghost" />
			{#each corners as c (c.v)}
				{@const [x, y] = T[c.v]}
				{@const h = [x + c.head[0], y + c.head[1]]}
				{@const k = [x + c.tail[0], y + c.tail[1]]}
				{@const ang = (Math.atan2(k[1] - h[1], k[0] - h[0]) * 180) / Math.PI}
				{@const len = Math.hypot(k[0] - h[0], k[1] - h[1])}
				{@const tw = signs ? 46 : 38}
				<rect
					x={-len / 2 - tw / 2 - 5}
					y="-22"
					width={len + tw + 10}
					height="44"
					rx="22"
					class="pair"
					transform="translate({(h[0] + k[0]) / 2} {(h[1] + k[1]) / 2}) rotate({ang})"
				/>
				<rect x={h[0] - tw / 2} y={h[1] - 12.5} width={tw} height="25" rx="12.5" class="term" />
				<rect x={k[0] - tw / 2} y={k[1] - 12.5} width={tw} height="25" rx="12.5" class="term" class:minus={signs} />
				<SvgTeX x={h[0]} y={h[1]} tex={signs ? `+[${c.v}]` : `[${c.v}]`} size={13.5} color="var(--gold-pale)" w={40} />
				<SvgTeX x={k[0]} y={k[1]} tex={signs ? `-[${c.v}]` : `[${c.v}]`} size={13.5} color={signs ? 'var(--rose)' : 'var(--gold-pale)'} w={40} />
			{/each}
			<SvgTeX x={120} y={246} tex={String.raw`\cyc{\partial\partial\sigma = 0}`} size={17} w={236} />
		</Svg>
	</div>
</div>
<p class="note ui" aria-live="polite">
	{#if signs}
		{t('Each edge gives a plus to its head and a minus to its tail. Every vertex is the head of one edge and the tail of another.', 'هر یال به انتهایش مثبت می‌دهد و به ابتدایش منفی. هر رأس هم انتهای یک یال است و ابتدای یالی دیگر.')}
	{:else if isFa()}
		هر رأس سرِ دو تا از یال‌هاست: \([v] + [v] = 0\).
	{:else}
		Every vertex is an endpoint of exactly two edges: \([v] + [v] = 0\).
	{/if}
</p>
<Controls align="center">
	<Segmented
		bind:value={mode}
		label={t('Coefficients', 'ضریب‌ها')}
		options={[
			{ value: 'z2', label: t('mod 2', 'به پیمانهٔ ۲') },
			{ value: 'z', label: t('with signs', 'با علامت') }
		]}
	/>
</Controls>

<style>
	/* three stages of one computation: they run from left to right in either edition */
	.stages {
		direction: ltr;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.1rem;
		padding: 0.9rem 0.6rem 0.2rem;
	}
	.stage {
		flex: 1 1 0;
		min-width: 0;
		max-width: 250px;
	}
	.op {
		flex: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		color: var(--ink);
		font-size: 1.15rem;
		line-height: 1.1;
	}
	.arr {
		color: var(--ink-dim);
		font-size: 1.4rem;
	}
	.note {
		margin: 0;
		padding: 0.35rem 1.25rem 0.75rem;
		text-align: center;
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	@container figure (max-width: 35rem) {
		.stages {
			flex-direction: column;
			padding-top: 0.5rem;
		}
		.stage {
			width: 100%;
			max-width: 272px;
			flex: none;
		}
		.op {
			flex-direction: row;
			gap: 0.5rem;
		}
		.arr {
			transform: rotate(90deg);
		}
	}
	.tri {
		fill: rgba(164, 147, 255, 0.32);
		stroke: rgba(164, 147, 255, 0.9);
		stroke-width: 2;
		filter: drop-shadow(0 0 8px rgba(164, 147, 255, 0.35));
	}
	.ghost {
		fill: none;
		stroke: rgba(95, 214, 207, 0.22);
		stroke-width: 1.4;
		stroke-dasharray: 2 6;
		stroke-linecap: round;
	}
	.v {
		fill: url(#vertex-fill);
		stroke: rgba(6, 9, 18, 0.9);
		stroke-width: 1.3;
	}
	.edge {
		fill: none;
		stroke: var(--teal);
		stroke-width: 3;
		stroke-linecap: round;
		filter: drop-shadow(0 0 4px rgba(95, 214, 207, 0.5));
	}
	.term {
		fill: #1c1b22;
		stroke: rgba(242, 208, 143, 0.75);
		stroke-width: 1.3;
	}
	.term.minus {
		fill: #221522;
		stroke: rgba(242, 141, 182, 0.8);
	}
	.pair {
		fill: rgba(14, 20, 38, 0.9);
		stroke: rgba(235, 229, 213, 0.4);
		stroke-width: 1.2;
		stroke-dasharray: 3 4;
	}
</style>
