<script lang="ts">
	// Figure: the de Rham ladder in ℝ³. Top row: forms, drawn as stacks (functions,
	// sheets, two crossing stacks, three crossing stacks), with d raising the degree.
	// Bottom row: the pieces they are integrated over, with ∂ lowering the dimension.
	// Choose a rung to light its square: that square is one of the classical theorems.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { isFa, t } from '$lib/i18n';

	/** 0, 1, 2: the square between columns i and i + 1; 3: two steps along a row */
	let rung = $state(1);

	let width = $state(694);
	const narrow = $derived(width > 0 && width < 560);
	const W = $derived(narrow ? 450 : 694);
	const xs = $derived(narrow ? [58, 170, 282, 394] : [92, 262, 432, 602]);
	const z = $derived(narrow ? 0.82 : 1.08); // scale of the little pictures
	const R = $derived(narrow ? 35 : 44);
	const yF = 110;
	const yC = 286;
	const H = 384;
	const big = $derived(narrow ? 1.2 : 1);

	const forms = [0, 1, 2, 3].map((k) => String.raw`\Omega^${k}`);
	const chains = [0, 1, 2, 3].map((k) => `C_${k}`);
	const formNames = $derived([t('functions', 'تابع‌ها'), t('1-forms', '۱-فرم‌ها'), t('2-forms', '۲-فرم‌ها'), t('3-forms', '۳-فرم‌ها')]);
	const chainNames = $derived([t('points', 'نقطه‌ها'), t('curves', 'منحنی‌ها'), t('surfaces', 'سطح‌ها'), t('solids', 'جسم‌ها')]);
	const ops = [String.raw`\operatorname{grad}`, String.raw`\operatorname{curl}`, String.raw`\operatorname{div}`];

	const lit = (i: number) => rung === i;
	const node = (i: number) => rung === 3 || rung === i || rung === i - 1;
	const hop = (a: number, b: number, y: number, s: 1 | -1) => {
		const m = (b - a) * 0.24;
		return `M ${a} ${y + s * (R + 4)} C ${a + m} ${y + s * (R + 48)}, ${b - m} ${y + s * (R + 48)}, ${b} ${y + s * (R + 8)}`;
	};
	const dots = [-14, 0, 14].flatMap((x) => [-14, 0, 14].map((y) => ({ x, y, r: 1.2 + 3.6 * Math.exp(-((x - 7) ** 2 + (y + 6) ** 2) / 260) })));
	const three = [-18, -9, 0, 9, 18];
</script>

<div class="ladder" bind:clientWidth={width}>
	<Svg
		viewBox="0 0 {W} {H}"
		maxHeight={460}
		label={t(
			'Forms of degree 0 to 3 joined by d, pieces of dimension 0 to 3 joined by the boundary operator, and integration pairing each column. One square of the ladder is lit at a time.',
			'بالا فرم‌های درجهٔ ۰ تا ۳ که d به هم وصلشان می‌کند، پایین تکه‌های بُعد ۰ تا ۳ که عملگر مرزی به هم وصلشان می‌کند، و انتگرال که دو سرِ هر ستون را به هم می‌رساند. هر بار یک خانهٔ نردبان روشن است.'
		)}
	>
		<!-- the squares of the ladder: click one to light it -->
		{#each [0, 1, 2] as i (i)}
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
			<rect x={xs[i]} y={yF} width={xs[i + 1] - xs[i]} height={yC - yF} class="square" class:on={lit(i)} onclick={() => (rung = i)} />
		{/each}

		{#each xs as x, i (i)}
			<line x1={x} y1={yF + R + 26} x2={x} y2={yC - R - 6} class="pair" class:on={node(i) && rung < 3} />
			<SvgTeX x={x + 13} y={(yF + yC) / 2 + 9} tex={String.raw`\textstyle\int`} color="var(--ink-dim)" size={17 * big} w={24} h={34} />

			<!-- forms -->
			<g transform="translate({x} {yF})" class="form" class:dim={!node(i)}>
				<circle r={R} class="disc f" class:on={node(i)} />
				<g transform="scale({z})">
					{#if i === 0}
						{#each dots as d (d.x + ' ' + d.y)}<circle cx={d.x} cy={d.y} r={d.r} class="dot" />{/each}
					{:else if i === 1}
						{#each three as a (a)}<line x1={a - 6} y1="20" x2={a + 6} y2="-20" class="sheet" />{/each}
						<path d="M-24 0H24M19 -4L25 0L19 4" class="way" />
					{:else if i === 2}
						{#each three as a (a)}
							<line x1={a - 6} y1="20" x2={a + 6} y2="-20" class="sheet" />
							<line x1={-24 - a * 0.3} y1={a} x2={24 - a * 0.3} y2={a} class="sheet" />
						{/each}
					{:else}
						<!-- a box of little boxes: three crossing stacks -->
						{#each [0, 1, 2, 3] as a (a)}
							<path d="M{-20 + a * 9} 22V{-5}L{-9 + a * 9} -18" class="sheet" />
							<path d="M-20 {22 - a * 9}H7L18 {9 - a * 9}" class="sheet" />
							<path d="M{-20 + (a * 11) / 3} {-5 - (a * 13) / 3}H{7 + (a * 11) / 3}V{22 - (a * 13) / 3}" class="sheet" />
						{/each}
					{/if}
				</g>
			</g>
			<SvgTeX x={x + R * 1.0} y={yF - R * 0.8} tex={forms[i]} color="var(--gold-bright)" size={15 * big} w={40} h={24} />
			<text {x} y={yF + R + 17} text-anchor="middle" class="name" class:big={narrow}>{formNames[i]}</text>

			<!-- pieces: when a rung is lit, the piece is violet and its boundary teal -->
			<g transform="translate({x} {yC})" class:dim={!node(i)}>
				<circle r={R} class="disc c" class:on={node(i)} />
				<g transform="scale({z})">
					{#if i === 0}
						<circle cx="-15" cy="9" r="4.6" class="pt" class:edge={rung === 0} />
						<circle cx="15" cy="-9" r="4.6" class="pt" class:edge={rung === 0} />
						<path d="M-19 21H-11M11 -21H19M15 -25V-17" class="sgn" class:edge={rung === 0} />
					{:else if i === 1}
						{#if rung === 1}
							<path d="M20 2C20 14 8 19 -4 18C-17 17 -23 8 -20 -3C-17 -15 -4 -20 7 -17C16 -14 20 -8 20 2Z" class="curve edge" />
							<path d="M-24 0L-20 -7L-14 -1" class="curve edge" />
						{:else}
							<path d="M-20 12C-10 -20 6 22 20 -11" class="curve" />
							<path d="M-6 -4L1 2L2 -7" class="curve" />
							{#if rung === 0}
								<circle cx="-20" cy="12" r="4.4" class="pt edge" />
								<circle cx="20" cy="-11" r="4.4" class="pt edge" />
							{/if}
						{/if}
					{:else if i === 2}
						{#if rung === 2}
							<circle r="21" class="skin" />
							<path d="M-21 0C-12 9 12 9 21 0M0 -21C-9 -10 -9 10 0 21M-18 -11C-9 -5 9 -5 18 -11M-17 12C-8 18 8 18 17 12M0 -21C9 -10 9 10 0 21" class="skinline" />
						{:else}
							<path d="M-22 6C-14 -4 -8 -14 -6 -19C4 -12 14 -12 23 -16C19 -6 14 4 12 17C2 12 -10 12 -22 6Z" class="patch" />
							<path d="M-16 -3C-4 3 6 2 17 -3M-11 -11C1 -4 10 -5 20 -10M-10 9C-2 0 2 -10 4 -15M1 11C8 2 11 -8 14 -14" class="patchline" />
							<path d="M-22 6C-14 -4 -8 -14 -6 -19C4 -12 14 -12 23 -16C19 -6 14 4 12 17C2 12 -10 12 -22 6Z" class="curve" class:edge={rung === 1} />
							<path d="M-7 7L0 11.5L-8 14" class="curve" class:edge={rung === 1} />
						{/if}
					{:else}
						<circle r="21" class="solid" />
						<circle r="21" class="curve" class:edge={rung === 2} />
						<path d="M-21 0C-12 9 12 9 21 0" class="patchline" class:edge={rung === 2} />
					{/if}
				</g>
			</g>
			<text {x} y={yC + R + 19} text-anchor="middle" class="name" class:big={narrow}>{chainNames[i]}</text>
			<SvgTeX x={x + R * 1.08} y={yC + R * 0.72} tex={chains[i]} color="var(--violet)" size={15 * big} w={40} h={24} />
		{/each}

		{#each [0, 1, 2] as i (i)}
			{@const m = (xs[i] + xs[i + 1]) / 2}
			<g class:dim={!(lit(i) || rung === 3)}>
				<line x1={xs[i] + R + 5} y1={yF} x2={xs[i + 1] - R - 8} y2={yF} class="arr d" marker-end="url(#arrow-gold)" />
				<line x1={xs[i + 1] - R - 5} y1={yC} x2={xs[i] + R + 8} y2={yC} class="arr b" marker-end="url(#arrow-teal)" />
			</g>
			<SvgTeX x={m} y={yF - 17} tex="d" color="var(--gold-bright)" size={19 * big} w={30} h={24} />
			<SvgTeX x={m} y={yF + 18} tex={ops[i]} color={lit(i) ? 'var(--ink-bright)' : 'var(--ink-dim)'} size={14.5 * big} w={70} h={24} />
			<SvgTeX x={m} y={yC - 17} tex={String.raw`\partial`} color="var(--teal)" size={19 * big} w={30} h={24} />
		{/each}

		{#if rung === 3}
			{#each [0, 1] as i (i)}
				<path d={hop(xs[i] + 8 * i, xs[i + 2] - 8 * (1 - i), yF - 22, -1)} class="dd" marker-end="url(#arrow-rose)" />
				<path d={hop(xs[i + 2] - 8 * (1 - i), xs[i] + 8 * i, yC + 20, 1)} class="dd" marker-end="url(#arrow-rose)" />
			{/each}
		{/if}
	</Svg>
	<Controls align="center">
		<Segmented
			bind:value={rung}
			label={t('Rung of the ladder', 'پلهٔ نردبان')}
			options={[
				{ value: 0, label: t('Gradient', 'گرادیان') },
				{ value: 1, label: t('Curl', 'کرل') },
				{ value: 2, label: t('Divergence', 'دیورژانس') },
				{ value: 3, label: t('Two steps', 'دو گام') }
			]}
		/>
	</Controls>
	<div class="say">
		{#if rung === 0}
			<p>\(\displaystyle \int_\gamma df \;=\; f(B) - f(A)\)</p>
			<p>{#if isFa()}قضیهٔ گرادیان. منحنیِ \(\gamma\) از \(A\) به \(B\) می‌رود و مرزش انتها منهای ابتداست: \(\partial\gamma = B - A\).{:else}The gradient theorem. The boundary of a curve \(\gamma\) from \(A\) to \(B\) is its end minus its start: \(\partial\gamma = B - A\).{/if}</p>
		{:else if rung === 1}
			<p>\(\displaystyle \iint_S d\omega \;=\; \oint_{\partial S} \omega\)</p>
			<p>{#if isFa()}قضیهٔ کلوین–استوکس. مرزِ سطحِ \(S\) همان منحنی‌ای است که لبهٔ آن را دور می‌زند.{:else}The Kelvin–Stokes theorem. The boundary of a surface \(S\) is the curve that runs round its edge.{/if}</p>
		{:else if rung === 2}
			<p>\(\displaystyle \iiint_V d\eta \;=\; \iint_{\partial V} \eta\)</p>
			<p>{#if isFa()}قضیهٔ دیورژانس. مرزِ جسمِ \(V\) پوستش است.{:else}The divergence theorem. The boundary of a solid \(V\) is its skin.{/if}</p>
		{:else}
			<p>\(d\circ d = 0, \qquad \partial\circ\partial = 0\)</p>
			<p>{#if isFa()}در هر کدام از دو سطر، دو گامِ پشت سر هم به صفر می‌رسد. بالا: \(\operatorname{curl}(\operatorname{grad} f) = 0\) و \(\operatorname{div}(\operatorname{curl}\mathbf F) = 0\). پایین: لبهٔ یک سطح منحنیِ بسته است و سرِ آزاد ندارد، و پوستِ یک جسم لبه ندارد.{:else}Two steps along either row give zero. Above: \(\operatorname{curl}(\operatorname{grad} f) = 0\) and \(\operatorname{div}(\operatorname{curl}\mathbf F) = 0\). Below: the edge of a surface has no ends, and the skin of a solid has no edge.{/if}</p>
		{/if}
	</div>
</div>

<style>
	.square {
		fill: transparent;
		cursor: pointer;
		transition: fill 0.3s;
	}
	.square.on {
		fill: rgba(242, 208, 143, 0.07);
	}
	.square:hover:not(.on) {
		fill: rgba(235, 229, 213, 0.025);
	}
	.disc {
		fill: #0c1326;
		stroke-width: 1.4;
		transition: stroke 0.3s;
	}
	.disc.f {
		stroke: rgba(242, 208, 143, 0.3);
	}
	.disc.f.on {
		stroke: rgba(242, 208, 143, 0.95);
	}
	.disc.c {
		stroke: rgba(164, 147, 255, 0.32);
	}
	.disc.c.on {
		stroke: rgba(164, 147, 255, 0.95);
	}
	g {
		transition: opacity 0.3s;
	}
	.dim {
		opacity: 0.45;
	}
	.dot {
		fill: var(--gold-bright);
	}
	.sheet {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.5;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.way {
		fill: none;
		stroke: #fff4da;
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0.75;
	}
	.pt {
		fill: var(--violet);
	}
	.pt.edge {
		fill: var(--teal);
	}
	.sgn,
	.curve {
		fill: none;
		stroke: var(--violet);
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.sgn {
		stroke-width: 1.6;
	}
	.sgn.edge,
	.curve.edge {
		stroke: var(--teal);
	}
	.patch {
		fill: rgba(164, 147, 255, 0.28);
	}
	.patchline {
		fill: none;
		stroke: rgba(190, 178, 255, 0.55);
		stroke-width: 1;
	}
	.patchline.edge {
		stroke: rgba(95, 214, 207, 0.6);
	}
	.solid {
		fill: rgba(164, 147, 255, 0.5);
	}
	.skin {
		fill: rgba(95, 214, 207, 0.1);
		stroke: var(--teal);
		stroke-width: 2;
	}
	.skinline {
		fill: none;
		stroke: rgba(95, 214, 207, 0.65);
		stroke-width: 1;
	}
	.name {
		font-family: var(--font-ui);
		font-size: 12.5px;
		fill: var(--ink-dim);
	}
	.name.big {
		font-size: 16px;
	}
	.arr {
		stroke-width: 2;
	}
	.arr.d {
		stroke: var(--gold-bright);
	}
	.arr.b {
		stroke: var(--teal);
	}
	.pair {
		stroke: rgba(235, 229, 213, 0.28);
		stroke-dasharray: 2 5;
		stroke-width: 1.5;
		pointer-events: none;
	}
	.pair.on {
		stroke: rgba(235, 229, 213, 0.7);
	}
	.dd {
		fill: none;
		stroke: var(--rose);
		stroke-width: 1.6;
		stroke-dasharray: 5 4;
	}
	.say {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 0.4rem;
		min-height: 7rem;
		padding: 0.9rem 1.2rem 1rem;
		border-top: 1px solid var(--line-faint);
		text-align: center;
		text-wrap: balance;
	}
	.say p {
		margin: 0;
	}
	.say p + p {
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
	@container figure (max-width: 30rem) {
		.say {
			min-height: 9.6rem;
		}
	}
</style>
