<script lang="ts">
	// The connecting homomorphism, chased step by step through the short exact
	// sequence of chain complexes 0 → C(A) → C(X) → C(X, A) → 0 for X = a filled
	// triangle and A = its boundary circle. Every cell shows an actual chain.
	// The loop is teal in X, where it is a boundary, and gold in A, where it is a
	// cycle that bounds nothing: that change of colour is the whole point.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { isFa, t } from '$lib/i18n';

	let step = $state(0);
	const labels = $derived([
		t('The diagram', 'نمودار'),
		t('Start: a relative cycle', 'شروع: یک دور نسبی'),
		t('Lift it', 'برگشتن به \u2066X\u2069'),
		t('Take its boundary', 'مرز گرفتن'),
		t('It dies on the way to (X, A)', 'در \u2066(X, A)\u2069 صفر می‌شود'),
		t('So it comes from A', 'پس از \u2066A\u2069 آمده'),
		t('The answer', 'جواب')
	]);

	// On a narrow plate the grid is scaled down; scale its labels up (k ≥ 1) so they stay readable.
	let width = $state(600);
	const k = $derived(Math.min(1.5, Math.max(1, (0.85 * 600) / (width || 600))));
	const colX = [100, 300, 500];
	const rowY = [98, 268];
	const W = 156;
	const H = 122;
	// a small triangle inside a cell
	const tri = (cx: number, cy: number) => [
		[cx - 36, cy + 30],
		[cx + 36, cy + 30],
		[cx, cy - 30]
	];
	const pts = (p: number[][]) => p.map((q) => q.join(',')).join(' ');

	type CellState = { fill?: boolean; loop?: 'teal' | 'gold'; zero?: boolean };
	const cells = $derived.by(() => {
		const s: Record<string, CellState> = {};
		if (step >= 1) s['0-2'] = { fill: true };
		if (step >= 2) s['0-1'] = { fill: true };
		if (step >= 3) s['1-1'] = { loop: 'teal' };
		if (step >= 4) s['1-2'] = { zero: true };
		if (step >= 5) s['1-0'] = { loop: 'gold' };
		return s;
	});
	const groupTeX: Record<string, string> = {
		'0-0': 'C_2(A) = 0',
		'0-1': 'C_2(X) \\cong \\mathbb Z',
		'0-2': 'C_2(X,A) \\cong \\mathbb Z',
		'1-0': 'C_1(A) \\cong \\mathbb Z^3',
		'1-1': 'C_1(X) \\cong \\mathbb Z^3',
		'1-2': 'C_1(X,A) = 0'
	};
	/** the name of the chain in each cell, once it is there */
	const chainTeX: Record<string, string> = { '0-2': 'c', '0-1': 'b', '1-1': '\\partial b', '1-0': 'a' };
	// which cells take part: drawn complex is A (boundary only), X, or X/A (faint boundary)
	const kind = ['A', 'X', 'XA'];
	/** a counterclockwise (on screen) three-quarter circle: the orientation of [012] */
	function swirl(cx: number, cy: number, r: number) {
		const out: string[] = [];
		for (let i = 0; i <= 20; i++) {
			const a = ((200 + (270 * i) / 20) * Math.PI) / 180;
			out.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy - r * Math.sin(a)).toFixed(1)}`);
		}
		return 'M ' + out.join(' L ');
	}
	function chevron(a: number[], b: number[]) {
		const mx = (a[0] + b[0]) / 2;
		const my = (a[1] + b[1]) / 2;
		const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const ux = (b[0] - a[0]) / L;
		const uy = (b[1] - a[1]) / L;
		return `M ${mx - ux * 5 - uy * 5} ${my - uy * 5 + ux * 5} L ${mx + ux * 4} ${my + uy * 4} L ${mx - ux * 5 + uy * 5} ${my - uy * 5 - ux * 5}`;
	}
	const hot = $derived({
		lift: step === 2 || step === 6,
		down: step === 3 || step === 6,
		dies: step === 4,
		pull: step === 5 || step === 6
	});
</script>

<div class="zig" bind:clientWidth={width}>
	<Svg
		viewBox="0 {-6 * (k - 1)} 600 {338 + 6 * (k - 1)}"
		maxHeight={430}
		label={t(
			'A grid of chain groups, two rows by three columns; a highlighted path zig-zags from the relative 2-chain to the boundary loop in A',
			'جدولی از گروه‌های زنجیر، دو سطر و سه ستون؛ مسیرِ روشنی از ۲-زنجیرِ نسبی شروع می‌شود و زیگزاگ می‌رود تا به حلقهٔ مرزی در A برسد'
		)}
	>
		<!-- column headers -->
		{#each ['A', 'X', '(X,A)'] as h, c (h)}
			<SvgTeX x={colX[c]} y={18 - 4 * (k - 1)} tex={h} size={20 * k} color="var(--ink-dim)" w={90 * k} h={26 * k} />
		{/each}
		<!-- horizontal maps -->
		{#each rowY as y, r (r)}
			<line x1={colX[0] + W / 2 + 4} y1={y} x2={colX[1] - W / 2 - 4} y2={y} class="arr" marker-end="url(#arrow-ivory)" />
			<line x1={colX[1] + W / 2 + 4} y1={y} x2={colX[2] - W / 2 - 4} y2={y} class="arr" marker-end="url(#arrow-ivory)" />
			<SvgTeX x={(colX[0] + colX[1]) / 2} y={y - 12 - 4 * (k - 1)} tex={'i'} size={15 * k} color="var(--ink-dim)" w={20 * k} h={20 * k} />
			<SvgTeX x={(colX[1] + colX[2]) / 2} y={y - 12 - 4 * (k - 1)} tex={'j'} size={15 * k} color="var(--ink-dim)" w={20 * k} h={20 * k} />
		{/each}
		<!-- vertical boundary maps -->
		{#each colX as x, c (c)}
			<line x1={x} y1={rowY[0] + H / 2 + 4} x2={x} y2={rowY[1] - H / 2 - 4} class="arr" marker-end="url(#arrow-ivory)" />
			<SvgTeX x={x + 14 * k} y={(rowY[0] + rowY[1]) / 2} tex={'\\partial'} size={15 * k} color="var(--ink-dim)" w={20 * k} h={20 * k} />
		{/each}

		<!-- the zig-zag path: back along j, down, back along i -->
		{#if step >= 2}
			<path d="M {colX[2] - W / 2 - 2} {rowY[0] + 24} L {colX[1] + W / 2 + 3} {rowY[0] + 24}" class="zz" class:hot={hot.lift} marker-end="url(#arrow-gold)" />
		{/if}
		{#if step >= 3}
			<path d="M {colX[1] - 24} {rowY[0] + H / 2 + 2} L {colX[1] - 24} {rowY[1] - H / 2 - 3}" class="zz" class:hot={hot.down} marker-end="url(#arrow-gold)" />
		{/if}
		{#if step === 4}
			<path d="M {colX[1] + W / 2 + 2} {rowY[1] + 24} L {colX[2] - W / 2 - 3} {rowY[1] + 24}" class="zz teal hot" marker-end="url(#arrow-teal)" />
		{/if}
		{#if step >= 5}
			<path d="M {colX[1] - W / 2 - 2} {rowY[1] + 24} L {colX[0] + W / 2 + 3} {rowY[1] + 24}" class="zz" class:hot={hot.pull} marker-end="url(#arrow-gold)" />
		{/if}

		<!-- cells -->
		{#each rowY as y, r (r)}
			{#each colX as x, c (c)}
				{@const key = `${r}-${c}`}
				{@const st = cells[key] ?? {}}
				{@const T = tri(x, y + 12)}
				{@const active = !!(st.fill || st.loop || st.zero)}
				<rect x={x - W / 2} y={y - H / 2} width={W} height={H} rx="12" class="cell" class:active class:end={step === 6 && (key === '0-2' || key === '1-0')} />
				<SvgTeX x={x} y={y - H / 2 + 18 + 4 * (k - 1)} tex={groupTeX[key]} size={15 * k} color={active ? 'var(--gold-pale)' : 'var(--ink-dim)'} w={W} h={22 * k} />
				<!-- the underlying complex, faint -->
				{#if kind[c] !== 'A'}
					<polygon points={pts(T)} class="tri-faint" class:xa={kind[c] === 'XA'} />
				{/if}
				<polygon points={pts(T)} class="edges-faint" class:dashed={kind[c] === 'XA'} />
				{#if st.fill}
					<polygon points={pts(T)} class="tri-on" class:bare={kind[c] === 'XA'} />
					<path d={swirl(x, y + 22, 12)} class="swirl" marker-end="url(#arrow-violet)" />
				{/if}
				{#if st.loop}
					{#each [0, 1, 2] as e (e)}
						{@const a = T[e]}
						{@const b = T[(e + 1) % 3]}
						<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="loop {st.loop}" />
						<path d={chevron(a, b)} class="chev {st.loop}" />
					{/each}
				{/if}
				{#if st.zero}
					<SvgTeX x={x} y={y + 22} tex={'0'} size={24 * k} color="var(--teal)" w={80} h={34} />
				{/if}
				{#if kind[c] !== 'XA' || !st.zero}
					{#each T as p, v (v)}
						<circle cx={p[0]} cy={p[1]} r="3.4" class="vtx" class:dim={kind[c] === 'XA'} />
					{/each}
				{/if}
				{#if active && chainTeX[key]}
					<SvgTeX x={x - W / 2 + 17 * k} y={y + H / 2 - 16 * k} tex={chainTeX[key]} size={17 * k} color={st.loop === 'gold' ? 'var(--gold-bright)' : st.loop === 'teal' ? 'var(--teal)' : 'var(--violet)'} w={40} h={24} />
				{/if}
			{/each}
		{/each}
	</Svg>
	<div class="note" aria-live="polite">
		{#if isFa()}
			{#if step === 0}
				در هر سطر دنبالهٔ \(0 \to C_n(A) \xrightarrow{\,i\,} C_n(X) \xrightarrow{\,j\,} C_n(X,A) \to 0\)، دقیق است.
			{:else if step === 1}
				\(c = [012]\) در \(C_2(X,A)\) است. مرزش تماماً در \(A\) است، پس \(c\) دور نسبی است.
			{:else if step === 2}
				زنجیری در \(X\) برمی‌داریم که \(j\) آن را به \(c\) بفرستد: \(b = [012]\).
			{:else if step === 3}
				مرزش را می‌گیریم: \(\partial b = [01] + [12] - [02]\).
			{:else if step === 4}
				\(j(\partial b) = \partial(jb) = \partial c = 0\): هر سه یال در \(A\) هستند، پس نسبت به \(A\) صفر حساب می‌شوند.
			{:else if step === 5}
				سطرِ پایین دقیق است، پس دقیقاً یک \(a\) هست که \(\partial b = i(a)\): \(a = [01] + [12] - [02]\).
			{:else}
				\(\partial_*[c] = [a]\). این حلقه در \(X\) مرز بود (فیروزه‌ای)؛ در \(A\) دوری است که مرزِ هیچ چیز نیست (طلایی).
			{/if}
		{:else if step === 0}
			Every row \(0 \to C_n(A) \xrightarrow{\,i\,} C_n(X) \xrightarrow{\,j\,} C_n(X,A) \to 0\) is exact.
		{:else if step === 1}
			\(c = [012]\) lies in \(C_2(X,A)\). Its boundary lies in \(A\), so \(c\) is a relative cycle.
		{:else if step === 2}
			Choose a chain in \(X\) that \(j\) sends to \(c\): \(b = [012]\).
		{:else if step === 3}
			Take its boundary: \(\partial b = [01] + [12] - [02]\).
		{:else if step === 4}
			\(j(\partial b) = \partial(jb) = \partial c = 0\): all three edges lie in \(A\), so relative to \(A\) they count as zero.
		{:else if step === 5}
			The bottom row is exact, so \(\partial b = i(a)\) for exactly one \(a\), namely \(a = [01] + [12] - [02]\).
		{:else}
			\(\partial_*[c] = [a]\). In \(X\) the loop was a boundary (teal); in \(A\) it is a cycle that bounds nothing (gold).
		{/if}
	</div>
	<Controls>
		<StepControls bind:step count={labels.length} {labels} interval={3200} />
	</Controls>
</div>

<style>
	.arr {
		stroke: rgba(235, 229, 213, 0.5);
		stroke-width: 1.4;
	}
	.cell {
		fill: rgba(255, 255, 255, 0.02);
		stroke: rgba(216, 178, 110, 0.16);
		stroke-width: 1;
		transition: all 0.4s var(--ease);
	}
	.cell.active {
		fill: rgba(216, 178, 110, 0.07);
		stroke: rgba(242, 208, 143, 0.45);
	}
	.cell.end {
		stroke: var(--gold-bright);
		stroke-width: 1.8;
	}
	.tri-faint {
		fill: rgba(116, 169, 255, 0.08);
	}
	.tri-faint.xa {
		fill: rgba(116, 169, 255, 0.05);
	}
	.edges-faint {
		fill: none;
		stroke: rgba(200, 192, 170, 0.45);
		stroke-width: 1.4;
	}
	.edges-faint.dashed {
		stroke-dasharray: 3 4;
		stroke: rgba(200, 192, 170, 0.3);
	}
	.tri-on {
		fill: rgba(164, 147, 255, 0.42);
		stroke: var(--violet);
		stroke-width: 1.5;
	}
	.tri-on.bare {
		stroke: none;
	}
	.swirl {
		fill: none;
		stroke: #fff;
		stroke-width: 1.4;
		opacity: 0.85;
	}
	.loop {
		stroke-width: 3;
		stroke-linecap: round;
	}
	.loop.gold {
		stroke: var(--gold-bright);
		filter: drop-shadow(0 0 3px rgba(244, 215, 156, 0.8));
	}
	.loop.teal {
		stroke: var(--teal);
	}
	.chev {
		fill: none;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.chev.gold {
		stroke: var(--gold-bright);
	}
	.chev.teal {
		stroke: var(--teal);
	}
	.vtx {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1;
	}
	.vtx.dim {
		opacity: 0.45;
	}
	.zz {
		fill: none;
		stroke: rgba(244, 215, 156, 0.55);
		stroke-width: 2.2;
		stroke-dasharray: 7 5;
	}
	.zz.hot {
		stroke: var(--gold-bright);
		stroke-width: 3;
		filter: drop-shadow(0 0 4px rgba(244, 215, 156, 0.8));
	}
	.zz.teal.hot {
		stroke: var(--teal);
		filter: drop-shadow(0 0 4px rgba(95, 214, 207, 0.7));
	}
	.note {
		text-align: center;
		padding: 0.5rem 1.2rem 0.9rem;
		min-height: 3.9rem;
		font-size: 0.98rem;
		line-height: 1.6;
		color: var(--ink-bright);
	}
</style>
