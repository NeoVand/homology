<script lang="ts">
	// Figure: chains (places) above, cochains (measurements) below, the same three
	// columns with the arrows reversed. The pictures carry one small example, the
	// triangle with heights 1, 3, 6: the path c = AB + BC has boundary C − A, and
	// the heights φ have differences 2, 3, 5. Pairing in either column gives 5.
	import { t as say } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';

	// On a narrow plate the columns move closer together.
	let width = $state(600);
	const narrow = $derived(width > 0 && width < 520);
	const xs = $derived(narrow ? [66, 204, 342] : [112, 320, 528]);
	const S = $derived(narrow ? 34 : 38); // half the side of the little triangles
	const top = 104;
	const bot = 282;
	const mid = (top + bot) / 2 + 4;
	// corners A, B (below) and C (above) of the triangle in column k, row centre y
	const corners = (x: number, y: number): [number, number][] => [
		[x - S, y + S * 0.62],
		[x + S, y + S * 0.62],
		[x, y - S * 1.05]
	];
	const sides = [
		[0, 1],
		[1, 2],
		[0, 2]
	];
	const heights = [1, 3, 6];
	const climbs = [2, 3, 5];
	const at = (p: [number, number], q: [number, number], u: number): [number, number] => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
	const turn = (p: [number, number], q: [number, number]) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
	// numbers sit just outside the triangle
	const out = (p: [number, number], x: number, y: number, by: number): [number, number] => {
		const l = Math.hypot(p[0] - x, p[1] - y) || 1;
		return [p[0] + ((p[0] - x) / l) * by, p[1] + ((p[1] - y) / l) * by];
	};
</script>

<div bind:clientWidth={width}>
	<Svg
		viewBox={narrow ? '0 0 408 392' : '0 0 640 392'}
		maxHeight={430}
		label={say(
			'Chains with boundary maps that lower the dimension, cochains with coboundary maps that raise it, joined column by column by the pairing; an example gives 5 in both columns',
			'زنجیرها با نگاشت‌های مرزی که بُعد را پایین می‌آورند، و هم‌زنجیرها با نگاشت‌های هم‌مرزی که بُعد را بالا می‌برند. جفت‌سازی ستون‌هایشان را به هم وصل می‌کند، و در یک مثال جوابِ هر دو ستون ۵ است'
		)}
	>
		<text x={narrow ? 204 : 320} y="16" class="t-ui cap violet">{say('PLACES: CHAINS', 'مکان‌ها: زنجیرها')}</text>
		<text x={narrow ? 204 : 320} y="384" class="t-ui cap gold">{say('MEASUREMENTS: COCHAINS', 'اندازه‌ها: هم‌زنجیرها')}</text>

		<!-- the mirror -->
		<line x1="14" x2={narrow ? 394 : 626} y1={mid} y2={mid} class="mirror" />

		{#each xs as x, k (k)}
			{@const P = corners(x, top)}
			{@const Q = corners(x, bot)}
			<!-- chains: which places, how often -->
			<polygon points={P.map((p) => p.join(',')).join(' ')} class="ghost" class:face={k === 2} />
			{#if k === 1}
				{#each [0, 1] as e (e)}
					{@const [a, b] = sides[e].map((v) => P[v])}
					{@const m = at(a, b, 0.56)}
					<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="path" />
					<path d="M -5 -5 L 4 0 L -5 5" transform="translate({m[0]} {m[1]}) rotate({turn(a, b)})" class="path thin" />
				{/each}
			{/if}
			{#each P as p, v (v)}
				<circle cx={p[0]} cy={p[1]} r={k === 0 && v !== 1 ? 6 : 3} class={k === 0 && v !== 1 ? 'dot on' : 'dot'} />
				{#if k === 0 && v !== 1}
					{@const o = v === 2 ? [p[0] + 19, p[1] - 1] : out(p, x, top, 16)}
					<text x={o[0]} y={o[1]} class="num violet">{v === 0 ? '−1' : '+1'}</text>
				{/if}
			{/each}
			<!-- cochains: a number on every place -->
			<polygon points={Q.map((p) => p.join(',')).join(' ')} class="ghost g" class:gface={k === 2} class:lit={k === 1} />
			{#each Q as p, v (v)}
				<circle cx={p[0]} cy={p[1]} r={k === 0 ? 5 : 3} class={k === 0 ? 'dot gon' : 'dot'} />
				{#if k === 0}
					{@const o = v === 2 ? [p[0] + 15, p[1] - 1] : out(p, x, bot, 14)}
					<text x={o[0]} y={o[1]} class="num gold">{heights[v]}</text>
				{/if}
			{/each}
			{#if k === 1}
				{#each sides as [a, b], e (e)}
					{@const o = out(at(Q[a], Q[b], 0.5), x, bot, 13)}
					<text x={o[0]} y={o[1]} class="num gold">{climbs[e]}</text>
				{/each}
			{:else if k === 2}
				<text {x} y={bot + 4} class="num gold">0</text>
			{/if}
			<SvgTeX {x} y={44} tex={`C_${k}`} size={22} color="var(--violet)" w={80} h={34} />
			<SvgTeX {x} y={346} tex={`C^${k}`} size={22} color="var(--gold-bright)" w={80} h={34} />
		{/each}

		{#each [0, 1] as k (k)}
			{@const a = xs[k] + S + (narrow ? 13 : 24)}
			{@const b = xs[k + 1] - S - (narrow ? 13 : 24)}
			<line x1={b} y1={top} x2={a + 6} y2={top} class="arr violet" marker-end="url(#arrow-violet)" />
			<SvgTeX x={(a + b) / 2} y={top - 20} tex={`\\partial_${k + 1}`} size={18} color="var(--violet)" w={60} h={30} />
			<line x1={a} y1={bot} x2={b - 6} y2={bot} class="arr gold" marker-end="url(#arrow-gold)" />
			<SvgTeX x={(a + b) / 2} y={bot + 22} tex={`\\delta_${k}`} size={18} color="var(--gold-bright)" w={60} h={30} />
		{/each}

		<!-- the pairing, on the mirror line -->
		<rect x={xs[0] - 50} y={mid - 27} width={xs[1] - xs[0] + 100} height="54" rx="12" class="plate" />
		<SvgTeX x={xs[0]} y={mid - 11} tex={'\\langle \\varphi,\\partial c\\rangle'} size={16} color="var(--ink-bright)" w={100} h={26} />
		<SvgTeX x={xs[0]} y={mid + 12} tex={'6 - 1 = 5'} size={15} color="var(--green)" w={100} h={24} />
		<SvgTeX x={(xs[0] + xs[1]) / 2} y={mid} tex={'='} size={22} color="var(--ink-bright)" w={40} h={30} />
		<SvgTeX x={xs[1]} y={mid - 11} tex={'\\langle \\delta\\varphi, c\\rangle'} size={16} color="var(--ink-bright)" w={100} h={26} />
		<SvgTeX x={xs[1]} y={mid + 12} tex={'2 + 3 = 5'} size={15} color="var(--green)" w={100} h={24} />
	</Svg>
</div>

<style>
	.cap {
		font-size: 11.5px !important;
		font-weight: 650;
		letter-spacing: 0.12em !important;
		text-anchor: middle;
	}
	.cap.violet,
	.num.violet {
		fill: var(--violet) !important;
	}
	.cap.gold,
	.num.gold {
		fill: var(--gold-bright) !important;
	}
	.num {
		font-family: var(--font-ui);
		font-size: 14px !important;
		font-weight: 700;
		text-anchor: middle;
		dominant-baseline: central;
	}
	.mirror {
		stroke: rgba(235, 229, 213, 0.28);
		stroke-width: 1.3;
		stroke-dasharray: 3 6;
	}
	.plate {
		fill: rgba(9, 14, 27, 0.94);
		stroke: rgba(235, 229, 213, 0.18);
		stroke-width: 1;
	}
	.ghost {
		fill: none;
		stroke: rgba(180, 176, 200, 0.32);
		stroke-width: 1.4;
		stroke-linejoin: round;
	}
	.ghost.face {
		fill: rgba(164, 147, 255, 0.32);
		stroke: var(--violet);
		stroke-width: 1.8;
	}
	.ghost.gface {
		fill: rgba(242, 208, 143, 0.13);
	}
	.ghost.lit {
		stroke: rgba(242, 208, 143, 0.7);
		stroke-width: 2;
	}
	.path {
		fill: none;
		stroke: var(--violet);
		stroke-width: 3.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.path.thin {
		stroke-width: 2.2;
	}
	.dot {
		fill: rgba(200, 196, 214, 0.55);
	}
	.dot.on {
		fill: var(--violet);
	}
	.dot.gon {
		fill: var(--gold);
	}
	.arr {
		stroke-width: 2.2;
	}
	.arr.violet {
		stroke: var(--violet);
	}
	.arr.gold {
		stroke: var(--gold-bright);
	}
</style>
