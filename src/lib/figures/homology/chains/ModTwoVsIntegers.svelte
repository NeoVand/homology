<script lang="ts">
	// Figure 3.2.5 — two triangles sharing the edge [1,2]. Inside each triangle a
	// violet loop shows what that triangle alone contributes; on the edges stands
	// the sum. Mod 2 the two contributions to the shared edge always cancel. With
	// integers they cancel only when the loops run along it in opposite directions
	// (a = −b here); otherwise they add up.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import GraphCanvas from '../cycles-and-boundaries/GraphCanvas.svelte';
	import { isFa, isolateMath, t } from '$lib/i18n';
	import { square, chainTeX, incentre, inset, type Pt } from './chains';

	const K = square.K;
	const edges = K.simplices[1] as [number, number][]; // [0,1],[0,2],[1,2],[1,3],[2,3]
	const tris = K.simplices[2] as [number, number, number][]; // [0,1,2],[1,2,3]
	const sides = [1, -1, 1, 1, -1] as const;
	const SHARED = 2;

	let mode = $state<'z' | 'z2'>('z');
	let a = $state(1);
	let b = $state(1);
	let t0 = $state(true);
	let t1 = $state(true);

	const coeffs = $derived(mode === 'z' ? [a, b] : [t0 ? 1 : 0, t1 ? 1 : 0]);
	const raw = $derived(K.boundary(2, coeffs));
	const bd = $derived(mode === 'z' ? raw : raw.map((x) => ((x % 2) + 2) % 2));
	const shared = $derived(bd[SHARED]);
	const both = $derived(!!coeffs[0] && !!coeffs[1]);
	const fmt = (n: number) => (mode === 'z2' ? String(n) : n > 0 ? `+${n}` : `${n}`);
	const sgn = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0');

	const plain = (list: number[][], on: number[]) =>
		on.some(Boolean)
			? list
					.filter((_, i) => on[i])
					.map((s) => `[${s.join(',')}]`)
					.join(' + ')
			: '0';
	const chainStr = $derived(mode === 'z' ? chainTeX(K, 2, coeffs, (x) => `\\chn{${x}}`) : `\\chn{${plain(tris, coeffs)}}`);
	const bdStr = $derived(mode === 'z' ? chainTeX(K, 1, bd, (x, i) => (i === SHARED && both ? `\\hole{${x}}` : `\\bdy{${x}}`)) : `\\bdy{${plain(edges, bd)}}`);

	// the loop inside each triangle: its three corners in the order v0 → v1 → v2
	const loops = tris.map((tri) => {
		const P = tri.map((v) => square.pos[v] as Pt);
		const q = inset(P, 0.6);
		const shareAt = [0, 1, 2].find((k) => [tri[k], tri[(k + 1) % 3]].every((v) => edges[SHARED].includes(v)))!;
		return { q, mid: incentre(P), shareAt };
	});
	const chev = (p: Pt, q: Pt, dir: number) => {
		const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
		const [ux, uy] = [((q[0] - p[0]) / len) * dir, ((q[1] - p[1]) / len) * dir];
		const [mx, my] = [(p[0] + q[0]) / 2 + ux * 4, (p[1] + q[1]) / 2 + uy * 4];
		const s = 8;
		return `M ${mx - ux * s - uy * s * 0.75} ${my - uy * s + ux * s * 0.75} L ${mx} ${my} L ${mx - ux * s + uy * s * 0.75} ${my - uy * s - ux * s * 0.75}`;
	};
	// the coefficient of the shared edge sits on the edge itself, nearer to vertex 2
	const badge: Pt = [square.pos[2][0] + 0.2 * (square.pos[1][0] - square.pos[2][0]), square.pos[2][1] + 0.2 * (square.pos[1][1] - square.pos[2][1])];
</script>

<div class="wrap">
	<Svg
		viewBox="60 48 360 324"
		maxHeight={400}
		label={t(
			'A square split by its diagonal into triangles [0,1,2] and [1,2,3]. A loop inside each triangle shows its own contribution; labels on the edges show the coefficients of the boundary of the chosen chain; the diagonal is the shared edge.',
			'مربعی که قطرش آن را به دو مثلثِ ۰-۱-۲ و ۱-۲-۳ تقسیم کرده است. حلقهٔ داخلِ هر مثلث سهمِ همان مثلث را نشان می‌دهد؛ عددهای روی یال‌ها ضریب‌های مرزِ زنجیری هستند که انتخاب کرده‌اید؛ یالِ مشترک همان قطر است.'
		)}
	>
		<GraphCanvas
			pos={square.pos}
			{edges}
			{tris}
			triLook={(i) => ({ fill: 'var(--violet)', opacity: coeffs[i] ? Math.min(0.42, 0.14 + 0.13 * Math.abs(coeffs[i])) : 0.04 })}
			edgeLook={(i) => {
				const k = bd[i];
				if (!k) return i === SHARED && both ? { color: 'rgba(242,208,143,0.5)', width: 2, dash: '4 7' } : { color: 'rgba(206,198,176,0.32)', width: 2 };
				const col = i === SHARED && both ? 'var(--rose)' : 'var(--teal)';
				return {
					color: col,
					width: 2.6 + 1.2 * Math.abs(k),
					glow: true,
					arrow: mode === 'z' ? (k > 0 ? 1 : -1) : 0,
					label: i === SHARED ? undefined : i === 1 ? `${fmt(k)}\\quad` : i === 3 ? `\\quad${fmt(k)}` : fmt(k),
					labelColor: col,
					labelSide: sides[i]
				};
			}}
			vertexLook={(v) => ({ label: String(v), labelOffset: [v % 2 === 0 ? -20 : 20, v < 2 ? 16 : -16] })}
		/>
		{#each loops as L, i (i)}
			{#if coeffs[i]}
				{@const dir = Math.sign(coeffs[i])}
				<polygon points={L.q.map((p) => p.join(',')).join(' ')} class="loop" />
				{#each [0, 1, 2] as k (k)}
					{@const p = L.q[k]}
					{@const q = L.q[(k + 1) % 3]}
					{#if k === L.shareAt && both}
						<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="own" class:cancel={shared === 0} />
					{/if}
					{#if mode === 'z'}<path d={chev(p, q, dir)} class="chev" class:own={k === L.shareAt && both} class:cancel={k === L.shareAt && both && shared === 0} />{/if}
				{/each}
				<SvgTeX x={L.mid[0]} y={L.mid[1]} tex={fmt(coeffs[i])} size={21} color="#e6e0ff" w={60} />
			{/if}
		{/each}
		{#if both || shared}
			<rect x={badge[0] - 20} y={badge[1] - 15} width="40" height="30" rx="15" class="badge-bg" class:zero={!shared} class:single={!both} />
			<SvgTeX x={badge[0]} y={badge[1]} tex={shared ? fmt(shared) : '0'} size={17.5} color={!shared ? 'var(--gold-bright)' : both ? 'var(--rose)' : 'var(--teal)'} w={50} />
		{/if}
	</Svg>

	<div class="readout ui" aria-live="polite">
		<div class="line"><TeX tex={String.raw`\partial\bigl(${chainStr}\bigr) = ${bdStr}`} /></div>
		<div class="line note">
			{#if !both}
				{#if isFa()}هر دو مثلث را انتخاب کنید تا ببینید سرِ یالِ مشترک، \([1,2]\)، چه می‌آید.
				{:else}Take both triangles to see what happens on the shared edge \([1,2]\).{/if}
			{:else if shared === 0}
				<span class="badge gold">{t('cancels', 'خط می‌خورد')}</span>
				{#if mode === 'z2'}
					{#if isFa()}به پیمانهٔ ۲، یالِ مشترک دو بار حساب می‌شود و \(1 + 1 = 0\): فقط لبهٔ بیرونی می‌ماند.
					{:else}Mod 2 the shared edge is counted twice, and \(1 + 1 = 0\): only the outer rim survives.{/if}
				{:else if isFa()}ضریبِ یالِ مشترک \(a + b = 0\) است: دو مثلث در یک جهت می‌چرخند، پس در دو جهتِ مخالف از \([1,2]\) رد می‌شوند.
				{:else}The shared edge gets the coefficient \(a + b = 0\): the triangles turn the same way, so they run along \([1,2]\) in opposite directions.{/if}
			{:else if a * b > 0}
				<span class="badge rose">{t('adds up', 'جمع می‌شود')}</span>
				{#if isFa()}ضریبِ یالِ مشترک <TeX tex={`a + b = ${a + b}`} /> است: دو مثلث در جهت‌های مخالف می‌چرخند، پس در <em>یک</em> جهت از \([1,2]\) رد می‌شوند و سهم‌هایشان
					با هم جمع می‌شود.
				{:else}The shared edge gets the coefficient <TeX tex={`a + b = ${a + b}`} />: the two triangles turn opposite ways, so they run along \([1,2]\) in the
					<em>same</em> direction and their contributions add.{/if}
			{:else}
				<span class="badge rose">{t('partly cancels', 'قسمتی خط می‌خورد')}</span>
				{#if isFa()}ضریبِ یالِ مشترک <TeX tex={`a + b = ${a + b}`} /> است: دو سهم در جهت‌های مخالف‌اند، ولی اندازه‌هایشان یکی نیست.
				{:else}The shared edge gets the coefficient <TeX tex={`a + b = ${a + b}`} />: the two contributions run in opposite directions but have different sizes.{/if}
			{/if}
		</div>
	</div>

	<Controls>
		<Segmented
			bind:value={mode}
			label={t('Coefficients', 'ضریب‌ها')}
			options={[
				{ value: 'z2', label: t('mod 2', 'به پیمانهٔ ۲') },
				{ value: 'z', label: t('integers', 'عددهای صحیح') }
			]}
		/>
		{#if mode === 'z'}
			<Stepper bind:value={a} min={-2} max={2} label={t('a, times [0,1,2]', isolateMath('ضریبِ [0,1,2]، یعنی a'))} format={sgn} />
			<Stepper bind:value={b} min={-2} max={2} label={t('b, times [1,2,3]', isolateMath('ضریبِ [1,2,3]، یعنی b'))} format={sgn} />
			<span class="presets">
				<Button variant="subtle" onclick={() => ((a = 1), (b = 1))}><bdi dir="ltr">a = b = 1</bdi></Button>
				<Button variant="subtle" onclick={() => ((a = 1), (b = -1))}><bdi dir="ltr">a = 1, b = −1</bdi></Button>
			</span>
		{:else}
			<Toggle bind:checked={t0} label={t('take [0,1,2]', isolateMath('مثلثِ [0,1,2]'))} />
			<Toggle bind:checked={t1} label={t('take [1,2,3]', isolateMath('مثلثِ [1,2,3]'))} />
		{/if}
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.6rem;
	}
	.loop {
		fill: none;
		stroke: rgba(190, 178, 255, 0.55);
		stroke-width: 1.7;
		stroke-linejoin: round;
	}
	.chev {
		fill: none;
		stroke: #cfc5ff;
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	/* the two contributions to the shared edge */
	.own {
		fill: none;
		stroke: var(--rose);
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.own.cancel {
		stroke: var(--gold-bright);
	}
	.badge-bg {
		fill: #0c1222;
		stroke: var(--rose);
		stroke-width: 1.4;
	}
	.badge-bg.single {
		stroke: var(--teal);
	}
	.badge-bg.zero {
		stroke: var(--gold-bright);
	}
	.readout {
		display: grid;
		gap: 0.35rem;
		padding: 0.4rem 1.2rem 0.85rem;
	}
	.line {
		font-size: 1.02rem;
		color: var(--ink-bright);
	}
	.line.note {
		font-size: 0.84rem;
		color: var(--ink-dim);
		line-height: 1.6;
		min-height: 2.8rem;
	}
	.badge {
		font-size: 0.66rem;
		font-weight: 650;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		margin-inline-end: 0.3rem;
	}
	.badge.gold {
		color: var(--gold-bright);
		background: color-mix(in srgb, var(--gold) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 50%, transparent);
	}
	.badge.rose {
		color: var(--rose);
		background: color-mix(in srgb, var(--rose) 15%, transparent);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rose) 50%, transparent);
	}
	.presets {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 0.3rem;
	}
</style>
