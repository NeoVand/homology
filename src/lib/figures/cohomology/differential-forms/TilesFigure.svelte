<script lang="ts">
	// Figure (step-through): why Green's theorem is true. Every tile is walked
	// anticlockwise. Slide two tiles together and the edge they share is walked
	// once in each direction: the two walks cancel. In a whole tiling only the outer
	// edge survives.
	import { untrack } from 'svelte';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { isFa, t } from '$lib/i18n';

	let step = $state(0);
	const labels = $derived([
		t('One small square', 'یک مربع کوچک'),
		t('Two squares', 'دو مربع'),
		t('Pushed together', 'چسبیده به هم'),
		t('A grid of squares', 'شبکه‌ای از مربع‌ها'),
		t('Any region', 'هر ناحیه‌ای')
	]);

	type Cell = [number, number];
	interface Layout {
		cells: Cell[];
		cols: number;
		rows: number;
		size: number;
		/** the distance between neighbours when the tiles are drawn apart */
		gap: number;
	}
	const CX = 320;
	const CY = 160;

	const radius = (th: number) => 1 + 0.17 * Math.sin(3 * th + 0.6) + 0.1 * Math.cos(2 * th);
	const inBlob = (x: number, y: number) => Math.hypot(x / 1.55, y) < radius(Math.atan2(y, x / 1.55));
	const pair: Layout = { cells: [[0, 0], [1, 0]], cols: 2, rows: 1, size: 124, gap: 76 };
	const layouts: Layout[] = [
		{ cells: [[0, 0]], cols: 1, rows: 1, size: 140, gap: 0 },
		pair,
		pair,
		{ cells: Array.from({ length: 12 }, (_, k) => [k % 4, Math.floor(k / 4)] as Cell), cols: 4, rows: 3, size: 68, gap: 26 },
		(() => {
			const cells: Cell[] = [];
			const size = 17;
			for (let j = 0; j < 17; j++)
				for (let i = 0; i < 30; i++) if (inBlob(((i + 0.5 - 15) * size) / 120, (-(j + 0.5 - 8.5) * size) / 120)) cells.push([i, j]);
			return { cells, cols: 30, rows: 17, size, gap: 0 };
		})()
	];
	const L = $derived(layouts[step]);

	// how far apart the tiles are: 1 drawn apart, 0 pushed together
	const apart = new Tween(1, { duration: 1100, easing: cubicInOut });
	$effect(() => {
		const s = step;
		untrack(() => {
			const still = prefersReducedMotion.current;
			if (s === 1) apart.set(1, still ? { duration: 0 } : undefined);
			else if (s === 2 || s === 3) {
				if (s === 3 || apart.current < 0.5) apart.set(1, { duration: 0 });
				apart.set(0, still ? { duration: 0 } : { delay: s === 3 ? 700 : 250 });
			} else apart.set(s === 0 ? 1 : 0, { duration: 0 });
		});
	});
	const g = $derived(step === 4 ? 0 : apart.current);
	/** how much of a shared edge's two walks is still to be seen */
	const shared = $derived(step === 4 ? 0 : Math.min(1, g / 0.3));

	const has = $derived(new Set(L.cells.map(([i, j]) => `${i},${j}`)));
	const corner = (i: number, j: number): [number, number] => {
		const p = L.size + L.gap * g;
		return [CX + (i - (L.cols - 1) / 2) * p - L.size / 2, CY + (j - (L.rows - 1) / 2) * p - L.size / 2];
	};
	interface Edge {
		k: string;
		x1: number;
		y1: number;
		x2: number;
		y2: number;
		inner: boolean;
	}
	// the four sides of every tile, walked anticlockwise on the screen: bottom, right, top, left
	const edges = $derived.by(() => {
		const out: Edge[] = [];
		const s = L.size;
		for (const [i, j] of L.cells) {
			const [x, y] = corner(i, j);
			const c = [[x, y + s], [x + s, y + s], [x + s, y], [x, y]];
			const beyond = [[i, j + 1], [i + 1, j], [i, j - 1], [i - 1, j]];
			for (let k = 0; k < 4; k++) {
				const a = c[k];
				const b = c[(k + 1) % 4];
				out.push({ k: `${i},${j},${k}`, x1: a[0], y1: a[1], x2: b[0], y2: b[1], inner: has.has(beyond[k].join(',')) });
			}
		}
		return out;
	});

	/** a side drawn a little inside its tile, so that the two walks along a shared edge lie next to each other */
	function walk(e: Edge, inset: number, trim: number, s: number) {
		const l = Math.hypot(e.x2 - e.x1, e.y2 - e.y1) || 1;
		const ux = (e.x2 - e.x1) / l;
		const uy = (e.y2 - e.y1) / l;
		const nx = uy * inset;
		const ny = -ux * inset;
		const mx = (e.x1 + e.x2) / 2 + nx + ux * s * 0.5;
		const my = (e.y1 + e.y2) / 2 + ny + uy * s * 0.5;
		return {
			line: `M${e.x1 + nx + ux * trim} ${e.y1 + ny + uy * trim}L${e.x2 + nx - ux * trim} ${e.y2 + ny - uy * trim}`,
			head: `M${mx - ux * s - uy * s * 0.8} ${my - uy * s + ux * s * 0.8}L${mx} ${my}L${mx - ux * s + uy * s * 0.8} ${my - uy * s - ux * s * 0.8}`
		};
	}
	const arrow = $derived(step === 4 ? 5 : L.size > 100 ? 10 : 7);

	function swirl(i: number, j: number) {
		const [x, y] = corner(i, j);
		const cx = x + L.size / 2;
		const cy = y + L.size / 2;
		const r = L.size * 0.2;
		const at = (a: number) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
		const [x0, y0] = at(0.3);
		const [x1, y1] = at(5.5);
		const [hx, hy] = [-Math.sin(5.5), -Math.cos(5.5)];
		return {
			arc: `M ${x0} ${y0} A ${r} ${r} 0 1 0 ${x1} ${y1}`,
			head: `M ${x1 - hx * 6 - hy * 5} ${y1 - hy * 6 + hx * 5} L ${x1} ${y1} L ${x1 - hx * 6 + hy * 5} ${y1 - hy * 6 - hx * 5}`
		};
	}
	const smooth = (() => {
		let d = '';
		for (let k = 0; k <= 240; k++) {
			const th = (2 * Math.PI * k) / 240;
			d += `${k ? 'L' : 'M'}${(CX + 120 * 1.55 * radius(th) * Math.cos(th)).toFixed(1)} ${(CY - 120 * radius(th) * Math.sin(th)).toFixed(1)}`;
		}
		return d + 'Z';
	})();

	let width = $state(640);
	const narrow = $derived(width > 0 && width < 520);
</script>

<div class="tiles" bind:clientWidth={width}>
	<Svg
		viewBox={narrow ? '96 4 468 312' : '0 0 640 320'}
		maxHeight={430}
		label={t(
			'Squares, each walked anticlockwise. When they are pushed together, the two walks along a shared edge cancel and only the outer edge is left.',
			'چند مربع که دور هر کدام پادساعتگرد می‌چرخیم. وقتی به هم بچسبند، دو رفت‌وآمد روی ضلعِ مشترک با هم حذف می‌شوند و فقط لبهٔ بیرونی می‌ماند.'
		)}
	>
		{#key step === 2 ? 1 : step}
			<g class="stage">
				{#each L.cells as [i, j] (i + ',' + j)}
					{@const c = corner(i, j)}
					<rect x={c[0]} y={c[1]} width={L.size} height={L.size} class="cell" class:fine={step === 4} />
				{/each}
				{#if step < 4}
					{#each L.cells as [i, j] (i + ',' + j)}
						{@const s = swirl(i, j)}
						<path d={s.arc} class="swirl" />
						<path d={s.head} class="swirl" />
					{/each}
				{/if}
				{#each edges as e, n (e.k)}
					{#if e.inner}
						{#if shared > 0}
							{@const w = walk(e, 5, 7, arrow)}
							<g opacity={shared}>
								<path d={w.line} class="walk meet" />
								<path d={w.head} class="walk meet head" />
							</g>
						{/if}
						{#if shared < 1}
							<line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} class="gone" opacity={(1 - shared) * (step === 4 ? 0.35 : 1)} />
						{/if}
					{:else}
						{@const w = walk(e, step === 4 ? 0 : 5 * shared, step === 4 ? 0 : 7 * shared, arrow)}
						<path d={w.line} class="glow" opacity={1 - shared} />
						<path d={w.line} class="walk" />
						{#if step < 4 || n % 3 === 0}<path d={w.head} class="walk head" class:light={step === 4} />{/if}
					{/if}
				{/each}
				{#if step === 4}<path d={smooth} class="smooth" />{/if}
			</g>
		{/key}
	</Svg>
	<div class="note">
		{#if step === 0}
			{#if isFa()}<p>\(\displaystyle\oint_{\square} \mathbf F\cdot d\mathbf r \;\approx\; \operatorname{curl}\mathbf F \times \text{مساحت}\)</p>{:else}<p>\(\displaystyle\oint_{\square} \mathbf F\cdot d\mathbf r \;\approx\; \operatorname{curl}\mathbf F \times \text{area}\)</p>{/if}
			<p>{t('Walk once round a small square, anticlockwise.', 'یک بار پادساعتگرد دورِ یک مربع کوچک راه بروید.')}</p>
		{:else if step === 1}
			<p>\(\displaystyle\oint_{\square} \;+\; \oint_{\square}\)</p>
			<p>{t('Two neighbours. Of the two edges that face each other, one is walked up and the other down.', 'دو همسایه. از دو ضلعی که روبه‌روی هم‌اند، یکی را رو به بالا می‌رویم و یکی را رو به پایین.')}</p>
		{:else if step === 2}
			<p>\(\displaystyle\oint_{\square} \;+\; \oint_{\square} \;=\; \oint_{\square\!\square}\)</p>
			<p>{t('On the shared edge, what one walk adds the other takes away. The rest is the walk round both.', 'روی ضلع مشترک، هرچه یکی اضافه کند دیگری کم می‌کند. می‌ماند یک دور راه رفتن دورِ هر دو مربع.')}</p>
		{:else if step === 3}
			{#if isFa()}<p>\(\displaystyle\sum_{\text{کاشی‌ها}} \oint_{\square} \;=\; \oint_{\text{لبهٔ بیرونی}}\)</p>{:else}<p>\(\displaystyle\sum_{\text{tiles}} \oint_{\square} \;=\; \oint_{\text{outer edge}}\)</p>{/if}
			<p>{t('Every inner edge is shared, so every inner edge cancels.', 'هر ضلعِ داخلی مالِ دو مربع است، پس همهٔ ضلع‌های داخلی حذف می‌شوند.')}</p>
		{:else}
			<p>\(\displaystyle\oint_{\partial R} \mathbf F\cdot d\mathbf r \;=\; \iint_R \operatorname{curl}\mathbf F\,dA\)</p>
			<p>{t('Smaller and smaller tiles fill any region, and their outer edge settles on its boundary.', 'کاشی‌ها را ریز و ریزتر کنید: هر ناحیه‌ای پر می‌شود و لبهٔ بیرونیِ کاشی‌ها روی مرزِ ناحیه می‌نشیند.')}</p>
		{/if}
	</div>
	<Controls>
		<StepControls bind:step count={5} {labels} interval={3000} />
	</Controls>
</div>

<style>
	.stage {
		animation: fade 0.45s var(--ease);
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.stage {
			animation: none;
		}
	}
	.cell {
		fill: rgba(164, 147, 255, 0.11);
	}
	.cell.fine {
		fill: rgba(164, 147, 255, 0.13);
	}
	.swirl {
		fill: none;
		stroke: rgba(242, 141, 182, 0.8);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.walk {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.walk.head {
		stroke-width: 3;
	}
	.walk.head.light {
		stroke: #fff4da;
		stroke-width: 1.8;
	}
	.walk.meet {
		stroke: var(--teal);
	}
	.glow {
		fill: none;
		stroke: var(--gold-bright);
		stroke-opacity: 0.17;
		stroke-width: 10;
		stroke-linecap: round;
	}
	.gone {
		stroke: rgba(180, 170, 240, 0.5);
		stroke-width: 1.1;
		stroke-dasharray: 3 4;
	}
	.smooth {
		fill: none;
		stroke: rgba(95, 214, 207, 0.9);
		stroke-width: 1.7;
		stroke-dasharray: 6 5;
	}
	.note {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 0.35rem;
		min-height: 6.6rem;
		padding: 0.2rem 1.2rem 0.9rem;
		text-align: center;
		text-wrap: balance;
	}
	.note p {
		margin: 0;
	}
	.note p + p {
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
	@container figure (max-width: 30rem) {
		.note {
			min-height: 8.6rem;
		}
	}
</style>
