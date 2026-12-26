<script lang="ts">
	// Figure: a chain homotopy, in algebra and in space at once. The ladder shows the maps;
	// beside it a chain c is swept from g(c) to f(c), and the swept region is s(c). Each term of
	// f − g = ∂s + s∂ lights up in both pictures.
	import { t, isolateMath } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';

	type Term = 'all' | 'ds' | 'sd' | 'fg';
	let term = $state<Term>('all');
	let shape = $state<'edge' | 'loop'>('edge');

	// ── the ladder ──
	const xs = [70, 230, 390];
	const yT = 58;
	const yB = 236;
	const top = ['C_{n+1}', 'C_n', 'C_{n-1}'];
	const bot = ['D_{n+1}', 'D_n', 'D_{n-1}'];
	// which arrows carry the chosen term (c starts at C_n)
	const lit = $derived({
		fg: term === 'all' || term === 'fg',
		s1: term === 'all' || term === 'ds', // C_n → D_{n+1}
		dB: term === 'all' || term === 'ds', // D_{n+1} → D_n
		dT: term === 'all' || term === 'sd', // C_n → C_{n−1}
		s2: term === 'all' || term === 'sd', // C_{n−1} → D_n
		rest: term === 'all'
	});

	// ── the picture in space ──
	type Pt = [number, number];
	/** the homotopy: u runs along c, τ from g (0) to f (1) */
	function H(u: number, tau: number): Pt {
		if (shape === 'edge') {
			const yf = 74 - 26 * Math.sin(Math.PI * u);
			const yg = 232 + 16 * Math.sin(2 * Math.PI * u);
			return [66 + 228 * u + 16 * (2 * u - 1) * Math.sin(Math.PI * tau), yg + (yf - yg) * tau];
		}
		const a = 2 * Math.PI * u;
		const r = 44 + 4 * Math.cos(3 * a) + (68 + 6 * Math.cos(2 * a) - 4 * Math.cos(3 * a)) * tau;
		return [180 + r * Math.cos(a), 146 - r * Math.sin(a)];
	}
	const curve = (p: (k: number) => Pt, n = 60) =>
		Array.from({ length: n + 1 }, (_, i) => p(i / n))
			.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`)
			.join(' ');
	const fPath = $derived(curve((u) => H(u, 1)));
	const gPath = $derived(curve((u) => H(u, 0)));
	const film = $derived([1, 2, 3, 4, 5].map((i) => curve((u) => H(u, i / 6))));
	// round the rim: along f(c), down the side of q, back along g(c), up the side of p (a ring has no sides)
	const region = $derived(
		[curve((u) => H(u, 1)), curve((v) => H(1, 1 - v)), curve((u) => H(1 - u, 0)), curve((v) => H(0, v))].map((d, i) => (i ? d.replace('M', 'L') : d)).join(' ') + ' Z'
	);
	const pSide = $derived(curve((v) => H(0, v)));
	const qSide = $derived(curve((v) => H(1, v)));

	/** a chevron on a curve, at parameter k, pointing along it (or against it) */
	function chevron(p: (k: number) => Pt, k: number, back = false): string {
		const [x0, y0] = p(k - 0.01);
		const [x1, y1] = p(k + 0.01);
		const [x, y] = p(k);
		const L = Math.hypot(x1 - x0, y1 - y0) || 1;
		const sgn = back ? -1 : 1;
		const ux = (sgn * (x1 - x0)) / L;
		const uy = (sgn * (y1 - y0)) / L;
		const z = 8;
		return `M ${x - ux * z - uy * z * 0.8} ${y - uy * z + ux * z * 0.8} L ${x + ux * z * 0.6} ${y + uy * z * 0.6} L ${x - ux * z + uy * z * 0.8} ${y - uy * z - ux * z * 0.8}`;
	}
	// how each side of the region is drawn for the chosen term: '' (rest), 'on' (part of the term), 'off'
	const rim = $derived(term === 'ds' ? 'bd' : '');
	const showCurves = $derived(term !== 'sd');
	const showSides = $derived(shape === 'edge' && term !== 'fg');
	const reversed = $derived(term === 'ds' || term === 'fg'); // g enters with a minus sign

	const formula = $derived.by(() => {
		const a = 'f(c) - g(c)';
		const b = '\\partial s(c)';
		const c = 's(\\partial c)';
		const on = { fg: `\\cyc{${a}} = ${b} + ${c}`, ds: `${a} = \\bdy{${b}} + ${c}`, sd: `${a} = ${b} + \\cyc{${c}}`, all: `${a} = ${b} + ${c}` };
		return on[term];
	});

	const text = $derived.by(() => {
		if (shape === 'edge')
			return {
				all: t(
					'c is an edge from p to q. The homotopy sweeps it from g(c) to f(c); the region it sweeps is s(c), and the two endpoints sweep out the paths s(p) and s(q).',
					isolateMath('c یالی از p به q است. هموتوپی آن را از g(c) تا f(c) می‌برد. ناحیه‌ای که یال از رویش رد می‌شود s(c) است، و دو سرِ یال هم مسیرهای s(p) و s(q) را می‌روند.')
				),
				ds: t(
					'First s, then ∂: the boundary of the swept region. It has four sides: f(c), g(c) run backwards, and the paths of the two endpoints.',
					isolateMath('اول s، بعد ∂: مرزِ این ناحیه. چهار ضلع دارد: f(c)، بعد g(c) در جهتِ برعکس، و مسیرِ دو سرِ یال.')
				),
				sd: t(
					'First ∂, then s: the boundary of c is q − p, and s turns these two points into the two side paths.',
					isolateMath('اول ∂، بعد s: مرزِ c می‌شود q − p، و s از این دو نقطه دو مسیرِ کناری می‌سازد.')
				),
				fg: t('Add the two. The side paths come with opposite signs and cancel, and f(c) − g(c) is left.', isolateMath('این دو را جمع کنید. مسیرهای کناری با علامت‌های مخالف آمده‌اند و حذف می‌شوند، و f(c) − g(c) می‌ماند.'))
			}[term];
		return {
			all: t('Now c is a cycle, a closed loop. The homotopy sweeps out a ring between g(c) and f(c).', isolateMath('حالا c یک دور است، یعنی یک حلقهٔ بسته. وقتی هموتوپی آن را جابه‌جا می‌کند، بین g(c) و f(c) یک تاج دایره درست می‌شود.')),
			ds: t('The ring has no sides: its boundary is f(c) minus g(c) and nothing else.', isolateMath('این تاج ضلعِ کناری ندارد: مرزش فقط f(c) منهای g(c) است.')),
			sd: t('A cycle has no boundary: ∂c = 0, so s(∂c) = 0. There is nothing to draw.', isolateMath('دور مرز ندارد: ∂c = 0، پس s(∂c) = 0. چیزی نداریم که بکشیم.')),
			fg: t('So f(c) − g(c) is the boundary of the ring. The two loops are homologous: f and g do the same to the class of c.', isolateMath('پس f(c) − g(c) مرزِ این تاج است. دو حلقه همولوگ‌اند: f و g با ردهٔ c یک کار می‌کنند.'))
		}[term];
	});
</script>

<div class="hom">
	<div class="ladder">
		<Svg viewBox="0 0 460 292" maxHeight={300} label={t('A chain homotopy: two rows of chain groups, chain maps f and g from the upper row to the lower one, and diagonal maps s that raise the degree by one', isolateMath('هموتوپی زنجیری: دو سطر از گروه‌های زنجیرها، نگاشت‌های زنجیریِ f و g از سطرِ بالا به سطرِ پایین، و نگاشت‌های موربِ s که درجه را یکی بالا می‌برند'))}>
			<!-- boundary maps -->
			{#each [0, 1] as i (i)}
				<path d="M {xs[i] + 44} {yT} L {xs[i + 1] - 44} {yT}" class="bd" class:dim={!(i === 1 ? lit.dT : lit.rest)} marker-end="url(#arrow-teal)" />
				<path d="M {xs[i] + 44} {yB} L {xs[i + 1] - 44} {yB}" class="bd" class:dim={!(i === 0 ? lit.dB : lit.rest)} marker-end="url(#arrow-teal)" />
				<SvgTeX x={(xs[i] + xs[i + 1]) / 2} y={yT - 17} tex={'\\partial'} size={17} color="var(--teal)" w={24} h={24} />
				<SvgTeX x={(xs[i] + xs[i + 1]) / 2} y={yB + 20} tex={'\\partial'} size={17} color="var(--teal)" w={24} h={24} />
			{/each}
			<!-- chain maps f and g -->
			{#each xs as x, i (x)}
				<g class:dim={!(i === 1 ? lit.fg : lit.rest)}>
					<path d="M {x - 9} {yT + 24} L {x - 9} {yB - 26}" class="f" marker-end="url(#arrow-ivory)" />
					<path d="M {x + 9} {yT + 24} L {x + 9} {yB - 26}" class="g" marker-end="url(#arrow-blue)" />
				</g>
			{/each}
			{#each xs as x (x)}
				<SvgTeX x={x - 24} y={(yT + yB) / 2 - 34} tex="f" size={17} w={24} h={24} />
				<SvgTeX x={x + 24} y={(yT + yB) / 2 - 34} tex="g" size={17} color="var(--blue)" w={24} h={24} />
			{/each}
			<!-- homotopy s: C_n → D_{n+1} -->
			{#each [1, 2] as i (i)}
				<path d="M {xs[i] - 30} {yT + 22} Q {(xs[i] + xs[i - 1]) / 2 + 12} {(yT + yB) / 2 + 8} {xs[i - 1] + 36} {yB - 20}" class="s" class:dim={!(i === 1 ? lit.s1 : lit.s2)} marker-end="url(#arrow-gold)" />
				<SvgTeX x={(xs[i] + xs[i - 1]) / 2 + 26} y={(yT + yB) / 2 + 30} tex="s" size={18} color="var(--gold-bright)" w={24} h={24} />
			{/each}
			{#each xs as x, i (i)}
				<g transform="translate({x} {yT})">
					<rect x="-40" y="-20" width="80" height="40" rx="11" class="node" class:src={i === 1} />
					<SvgTeX x={0} y={0} tex={top[i]} size={18} w={74} h={34} />
				</g>
				<g transform="translate({x} {yB})">
					<rect x="-40" y="-20" width="80" height="40" rx="11" class="node" class:src={i === 1} />
					<SvgTeX x={0} y={0} tex={bot[i]} size={18} w={74} h={34} />
				</g>
			{/each}
		</Svg>
	</div>
	<div class="space">
		<Svg
			viewBox="-16 0 392 292"
			maxHeight={300}
			label={shape === 'edge'
				? t('In space: an edge swept from g(c), below, to f(c), above; its endpoints sweep out the two sides', isolateMath('در فضا: یالی که از g(c) در پایین تا f(c) در بالا می‌رود؛ مسیرِ دو سرش دو ضلعِ کناری است'))
				: t('In space: a loop swept from g(c), the inner circle, to f(c), the outer one', isolateMath('در فضا: حلقه‌ای که از g(c)، دایرهٔ داخلی، تا f(c)، دایرهٔ بیرونی، بزرگ می‌شود'))}
		>
			<path d={region} class="region" class:faint={term === 'sd' || term === 'fg'} fill-rule="evenodd" />
			{#each film as d, i (i)}<path {d} class="film" />{/each}

			<path d={fPath} class="cv f2 {rim}" class:dim={!showCurves} />
			<path d={gPath} class="cv g2 {rim}" class:dim={!showCurves} />
			{#if showCurves}
				{#each shape === 'edge' ? [0.55] : [0.12, 0.62] as at (at)}
					<path d={chevron((u) => H(u, 1), at)} class="chev f2 {rim}" />
					<path d={chevron((u) => H(u, 0), at, reversed)} class="chev g2 {rim}" />
				{/each}
			{/if}

			{#if shape === 'edge'}
				<path d={pSide} class="cv side {rim}" class:dim={!showSides} class:gone={term === 'fg'} />
				<path d={qSide} class="cv side {rim}" class:dim={!showSides} class:gone={term === 'fg'} />
				{#if showSides}
					<!-- in ∂s(c) the side of q comes with a minus sign; in s(∂c) = s(q) − s(p) the side of p does -->
					<path d={chevron((v) => H(0, v), 0.5, term === 'sd')} class="chev side {rim}" />
					<path d={chevron((v) => H(1, v), 0.5, term === 'ds')} class="chev side {rim}" />
				{/if}
				{#each [H(0, 0), H(0, 1), H(1, 0), H(1, 1)] as p, i (i)}<circle cx={p[0]} cy={p[1]} r="5" class="dot" />{/each}
				<SvgTeX x={42} y={150} tex={term === 'sd' ? '-s(p)' : 's(p)'} size={17} color="var(--gold-bright)" w={60} h={26} anchor="end" />
				<SvgTeX x={319} y={150} tex={term === 'ds' ? '-s(q)' : 's(q)'} size={17} color="var(--gold-bright)" w={60} h={26} anchor="start" />
			{/if}
			<SvgTeX x={shape === 'edge' ? 180 : 296} y={shape === 'edge' ? 24 : 40} tex="f(c)" size={18} w={60} h={28} />
			<SvgTeX x={180} y={shape === 'edge' ? 268 : 146} tex={reversed ? '-g(c)' : 'g(c)'} size={18} color="var(--blue)" w={70} h={28} />
			{#if term === 'all' || term === 'ds'}
				<SvgTeX x={180} y={shape === 'edge' ? 150 : 220} tex="s(c)" size={18} color="var(--gold-bright)" w={60} h={28} />
			{/if}
		</Svg>
	</div>

	<div class="explain">
		<TeX tex={formula} display />
		<p class="ui" aria-live="polite">{text}</p>
	</div>

	<div class="bar">
		<Controls>
			<Segmented
				bind:value={term}
				label={t('Part of the formula', 'قسمتِ فرمول')}
				options={[
					{ value: 'all', label: t('all the maps', 'همهٔ نگاشت‌ها') },
					{ value: 'ds', label: '\u2066∂s\u2069' },
					{ value: 'sd', label: '\u2066s∂\u2069' },
					{ value: 'fg', label: '\u2066f − g\u2069' }
				]}
			/>
			<Segmented
				bind:value={shape}
				label={t('The chain c', isolateMath('زنجیرِ c'))}
				options={[
					{ value: 'edge', label: t('c is an edge', isolateMath('c یال است')) },
					{ value: 'loop', label: t('c is a cycle', isolateMath('c دور است')) }
				]}
			/>
		</Controls>
	</div>
</div>

<style>
	.hom {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		align-items: center;
		gap: 0 0.5rem;
		padding-top: 1rem;
	}
	.ladder,
	.space {
		padding: 0 0.6rem;
	}
	.explain,
	.bar {
		grid-column: 1 / -1;
	}
	@container figure (max-width: 34rem) {
		.hom {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.6rem;
		}
		.space {
			width: min(100%, 21rem);
			margin: 0 auto;
		}
	}
	.bd,
	.f,
	.g,
	.s {
		fill: none;
		stroke-width: 1.8;
		transition: opacity 0.35s var(--ease);
	}
	.bd {
		stroke: #5fd6cf;
	}
	.f {
		stroke: #ebe5d5;
	}
	.g {
		stroke: #74a9ff;
	}
	.s {
		stroke: #f2d08f;
		stroke-width: 2.2;
		stroke-dasharray: 6 4;
		filter: url(#glow);
	}
	g {
		transition: opacity 0.35s var(--ease);
	}
	.dim {
		opacity: 0.16;
	}
	.node {
		fill: rgba(18, 26, 47, 0.95);
		stroke: rgba(235, 229, 213, 0.35);
	}
	.node.src {
		stroke: rgba(242, 208, 143, 0.7);
	}
	.region {
		fill: rgba(242, 208, 143, 0.13);
		transition: opacity 0.35s var(--ease);
	}
	.region.faint {
		opacity: 0.35;
	}
	.film {
		fill: none;
		stroke: rgba(242, 208, 143, 0.2);
		stroke-width: 1;
	}
	.cv {
		fill: none;
		stroke-width: 3;
		stroke-linecap: round;
		transition: opacity 0.35s var(--ease);
	}
	.chev {
		fill: none;
		stroke-width: 2.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.f2 {
		stroke: #ebe5d5;
	}
	.g2 {
		stroke: #74a9ff;
	}
	.side {
		stroke: #f2d08f;
	}
	.cv.gone {
		stroke-dasharray: 3 6;
		stroke-width: 1.6;
		opacity: 0.4;
	}
	.bd.cv,
	.bd.chev {
		stroke: #5fd6cf;
	}
	.dot {
		fill: #fff1d0;
	}
	.explain {
		padding: 0.2rem 1.2rem 0.5rem;
		text-align: center;
		min-height: 7.4rem;
	}
	.explain p {
		margin: -0.2rem auto 0;
		font-size: 0.84rem;
		line-height: 1.55;
		color: var(--ink-dim);
		max-width: 40rem;
	}
</style>
