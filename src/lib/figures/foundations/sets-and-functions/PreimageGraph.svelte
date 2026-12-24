<script lang="ts">
	// Image and preimage under f(x) = x². Drag the interval on an axis, or either of
	// its ends. The dashed arrows show the direction of travel: a preimage is read
	// from the curve down to the inputs, an image from the inputs up to the curve
	// and across to the values.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { squareImage, squarePreimage } from './maps';

	type Mode = 'pre' | 'img';
	let mode = $state<Mode>('pre');
	let c = $state(1);
	let d = $state(4);
	let a = $state(-1);
	let b = $state(2);

	const XMIN = -2.6;
	const XMAX = 2.6;
	const YMIN = -1.6;
	const YMAX = 5.5;
	const L = 42;
	const R = 362;
	const T = 22;
	const Bm = 312;
	const sx = (x: number) => L + ((x - XMIN) / (XMAX - XMIN)) * (R - L);
	const sy = (y: number) => Bm - ((y - YMIN) / (YMAX - YMIN)) * (Bm - T);
	const ix = (px: number) => XMIN + ((px - L) / (R - L)) * (XMAX - XMIN);
	const iy = (py: number) => YMIN + ((Bm - py) / (Bm - T)) * (YMAX - YMIN);

	const curve = (() => {
		const pts: string[] = [];
		for (let i = 0; i <= 160; i++) {
			const x = XMIN + (i / 160) * (XMAX - XMIN);
			const y = x * x;
			if (y > YMAX + 0.3) continue;
			pts.push(`${pts.length ? 'L' : 'M'} ${sx(x).toFixed(2)} ${sy(y).toFixed(2)}`);
		}
		return pts.join(' ');
	})();
	function arc(x0: number, x1: number) {
		const pts: string[] = [];
		for (let i = 0; i <= 60; i++) {
			const x = x0 + (i / 60) * (x1 - x0);
			pts.push(`${i ? 'L' : 'M'} ${sx(x).toFixed(2)} ${sy(x * x).toFixed(2)}`);
		}
		return pts.join(' ');
	}

	const lo = $derived(Math.min(c, d));
	const hi = $derived(Math.max(c, d));
	const pre = $derived(squarePreimage(lo, hi));
	const A0 = $derived(Math.min(a, b));
	const A1 = $derived(Math.max(a, b));
	const img = $derived(squareImage(A0, A1));

	function fmt(v: number) {
		const r = Math.round(v * 100) / 100;
		const s = Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0$/, '');
		return s.replace('-', '−');
	}
	function texNum(v: number) {
		const r = Math.round(v * 100) / 100;
		const s = Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0$/, '');
		return Object.is(r, -0) ? '0' : s;
	}
	// square roots are rounded to two decimals, and the formula says so
	const rounded = (v: number) => Math.abs(v * 100 - Math.round(v * 100)) > 1e-9;
	// labels keep clear of the curve and of the dashed arrows
	const yB = $derived.by(() => {
		const mid = (lo + hi) / 2;
		return Math.abs(mid) >= 0.75 ? mid : hi >= 0.75 ? 0.75 : lo <= -0.75 ? -0.75 : 0.95;
	});
	const yfA = $derived.by(() => {
		const mid = Math.max(0.6, (img[0] + img[1]) / 2);
		return [mid, mid * 0.6, mid * 1.4].find((y) => A0 > -0.35 || Math.abs(y - A0 * A0) > 0.45) ?? mid;
	});
	const interval = (p: number, q: number) => (p === q ? String.raw`\{${texNum(p)}\}` : String.raw`[${texNum(p)},\,${texNum(q)}]`);

	const readout = $derived.by(() => {
		if (mode === 'pre') {
			const B = interval(lo, hi);
			const P = pre.length ? pre.map(([p, q]) => interval(p, q)).join(String.raw`\,\cup\,`) : String.raw`\varnothing`;
			const why =
				hi < 0
					? t('No square is negative, so nobody lands in \\(B\\): the preimage is empty.', 'مربعِ هیچ عددی منفی نیست، پس کسی به \\(B\\) نمی‌رسد: پیش‌نگاره تهی است.')
					: hi === 0
						? t('Only \\(0\\) has a square in \\(B\\).', 'تنها عددی که مربعش در \\(B\\) است \\(0\\) است.')
						: lo <= 0
							? t('The band reaches down to \\(0\\), so the two pieces join into one interval.', 'نوار تا \\(0\\) پایین می‌آید، پس دو تکه به هم می‌پیوندند و یک بازه می‌شوند.')
							: t('Two pieces: \\(x\\) and \\(-x\\) have the same square, so every value is reached twice.', 'دو تکه: مربعِ \\(x\\) و \\(-x\\) یکی است، پس به هر مقدار دو بار می‌رسیم.');
			const is = pre.flat().some(rounded) ? String.raw`\approx` : '=';
			return { main: [String.raw`f^{-1}(B) = f^{-1}\big(${B}\big)`, `${is} ${P}`], sub: why + t(' The function \\(f\\) has no inverse, but every set still has a preimage.', ' تابع \\(f\\) وارون ندارد، ولی هر مجموعه‌ای باز هم پیش‌نگاره دارد.') };
		}
		const A = interval(A0, A1);
		return {
			main: [String.raw`f(A) = f\big(${A}\big)`, `= ${interval(img[0], img[1])}`],
			sub:
				A0 <= 0 && A1 >= 0
					? t('Because \\(A\\) contains \\(0\\), the smallest value reached is \\(f(0)=0\\), not the square of an endpoint.', 'چون \\(0\\) در \\(A\\) است، کوچک‌ترین مقداری که به آن می‌رسیم \\(f(0)=0\\) است، نه مربعِ یکی از دو سر.')
					: t('Every value between the squares of the endpoints is reached exactly once.', 'به هر مقداری میان مربع‌های دو سر دقیقاً یک بار می‌رسیم.')
		};
	});

	// ── dragging handles ──
	let svgEl = $state<SVGSVGElement>();
	type Handle = 'c' | 'd' | 'a' | 'b' | 'B' | 'A';
	let drag: null | Handle = null;
	let grip = 0; // where on the interval it was taken hold of
	function toSvg(e: PointerEvent): [number, number] {
		const pt = svgEl!.createSVGPoint();
		pt.x = e.clientX;
		pt.y = e.clientY;
		const q = pt.matrixTransform(svgEl!.getScreenCTM()!.inverse());
		return [q.x, q.y];
	}
	const snap = (v: number, s: number) => Math.round(v / s) * s;
	const clampB = (v: number) => Math.max(-1.5, Math.min(5.25, snap(v, 0.25)));
	const clampA = (v: number) => Math.round(Math.max(-2.4, Math.min(2.4, v)) * 10) / 10; // 2.4² is still in the picture
	/** move the whole interval so that its lower end is at v */
	function slideB(v: number) {
		const len = hi - lo;
		const p = Math.max(-1.5, Math.min(5.25 - len, snap(v, 0.25)));
		[c, d] = [p, p + len];
	}
	function slideA(v: number) {
		const len = A1 - A0;
		const p = Math.max(-2.4, Math.min(2.4 - len, v));
		[a, b] = [clampA(p), clampA(p + len)];
	}
	function down(e: PointerEvent, h: Handle) {
		drag = h;
		const [x, y] = toSvg(e);
		grip = h === 'B' ? iy(y) - lo : h === 'A' ? ix(x) - A0 : 0;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function move(e: PointerEvent) {
		if (!drag || !svgEl) return;
		const [x, y] = toSvg(e);
		if (drag === 'c') c = clampB(iy(y));
		if (drag === 'd') d = clampB(iy(y));
		if (drag === 'B') slideB(iy(y) - grip);
		if (drag === 'a') a = clampA(ix(x));
		if (drag === 'b') b = clampA(ix(x));
		if (drag === 'A') slideA(ix(x) - grip);
	}
	function up() {
		drag = null;
	}
	function keyH(e: KeyboardEvent, h: Handle) {
		const dir = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0;
		if (!dir) return;
		e.preventDefault();
		if (h === 'c') c = clampB(c + dir * 0.25);
		if (h === 'd') d = clampB(d + dir * 0.25);
		if (h === 'a') a = clampA(a + dir * 0.1);
		if (h === 'b') b = clampA(b + dir * 0.1);
	}
</script>

<div class="pg">
	<Svg bind:svg={svgEl} viewBox="0 0 424 324" maxHeight={420} label={t('The graph of f(x) = x squared, with an interval and its image or preimage highlighted', 'نمودار تابعی که هر عدد را به مربعش می‌فرستد، با یک بازه و نگاره یا پیش‌نگارهٔ آن')} onpointermove={move} onpointerup={up} onpointerleave={up}>
		{#if mode === 'pre'}
			<rect x={L} y={sy(hi)} width={R - L} height={Math.max(0, sy(lo) - sy(hi))} class="band teal" />
		{:else}
			<rect x={sx(A0)} y={T} width={sx(A1) - sx(A0)} height={Bm - T} class="band violet" />
		{/if}
		<!-- grid -->
		{#each [-2, -1, 1, 2] as gx (gx)}
			<line x1={sx(gx)} y1={T} x2={sx(gx)} y2={Bm} class="grid" />
			<text x={sx(gx)} y={sy(0) + 19} class="tk">{fmt(gx)}</text>
		{/each}
		{#each [-1, 1, 2, 3, 4, 5] as gy (gy)}
			<line x1={L} y1={sy(gy)} x2={R} y2={sy(gy)} class="grid" />
			<text x={L - 7} y={sy(gy) + 4} class="tk tky">{fmt(gy)}</text>
		{/each}
		<line x1={L} y1={sy(0)} x2={R} y2={sy(0)} class="axis" />
		<line x1={sx(0)} y1={Bm} x2={sx(0)} y2={T} class="axis" />

		<path d={curve} class="curve" />
		<SvgTeX x={R - 10} y={sy(5.3)} tex="f(x)=x^2" size={15} color="var(--blue)" w={74} h={24} anchor="start" />

		{#if mode === 'pre'}
			{#each pre as [p, q] (p)}
				<path d={arc(p, q)} class="hl teal" />
				{#each [p, q] as e (e)}
					{#if e * e > 0.12}
						<line x1={sx(e)} y1={sy(e * e)} x2={sx(e)} y2={sy(0) - 5} class="drop teal" marker-end="url(#arrow-teal)" />
					{/if}
				{/each}
				<line x1={sx(p)} y1={sy(0)} x2={sx(q)} y2={sy(0)} class="seg teal" />
			{/each}
			<SvgTeX x={sx(1.5)} y={sy(-0.95)} tex={pre.length ? 'f^{-1}(B)' : String.raw`f^{-1}(B)=\varnothing`} size={16} color="var(--teal)" w={110} h={24} />

			<line x1={sx(0)} y1={sy(lo)} x2={sx(0)} y2={sy(hi)} class="seg pale" />
			<line x1={sx(0)} y1={sy(lo)} x2={sx(0)} y2={sy(hi)} class="grab ns" role="presentation" onpointerdown={(e) => down(e, 'B')} />
			{#each [{ h: 'c' as const, v: c }, { h: 'd' as const, v: d }] as H (H.h)}
				<g class="handle teal" role="slider" tabindex="0" aria-label={t(`end of B at ${H.v}`, `یک سرِ B در ${H.v}`)} aria-valuenow={H.v} onpointerdown={(e) => down(e, H.h)} onkeydown={(e) => keyH(e, H.h)}>
					<circle cx={sx(0)} cy={sy(H.v)} r="16" class="hit" />
					<circle cx={sx(0)} cy={sy(H.v)} r="8" class="knob" />
				</g>
			{/each}
			<SvgTeX x={sx(0) - 24} y={sy(yB)} tex="B" size={17} color="#bff3ef" w={24} h={24} />
		{:else}
			<path d={arc(A0, A1)} class="hl gold" />
			{#each [A0, A1] as e, k (k)}
				{#if e * e > 0.12}
					<line x1={sx(e)} y1={sy(0)} x2={sx(e)} y2={sy(e * e) + 5} class="drop violet" marker-end="url(#arrow-violet)" />
					<line x1={sx(e)} y1={sy(e * e)} x2={sx(0) + 5 * Math.sign(e)} y2={sy(e * e)} class="drop gold" marker-end="url(#arrow-gold)" />
				{/if}
			{/each}
			<line x1={sx(0)} y1={sy(img[0])} x2={sx(0)} y2={sy(img[1])} class="seg gold" />
			<SvgTeX x={sx(0) - 28} y={sy(yfA)} tex="f(A)" size={16} color="var(--gold-bright)" w={44} h={24} />

			<line x1={sx(A0)} y1={sy(0)} x2={sx(A1)} y2={sy(0)} class="seg violet" />
			<line x1={sx(A0)} y1={sy(0)} x2={sx(A1)} y2={sy(0)} class="grab ew" role="presentation" onpointerdown={(e) => down(e, 'A')} />
			{#each [{ h: 'a' as const, v: a }, { h: 'b' as const, v: b }] as H (H.h)}
				<g class="handle violet" role="slider" tabindex="0" aria-label={t(`end of A at ${H.v}`, `یک سرِ A در ${H.v}`)} aria-valuenow={H.v} onpointerdown={(e) => down(e, H.h)} onkeydown={(e) => keyH(e, H.h)}>
					<circle cx={sx(H.v)} cy={sy(0)} r="16" class="hit" />
					<circle cx={sx(H.v)} cy={sy(0)} r="8" class="knob" />
				</g>
			{/each}
			<SvgTeX x={sx((A0 + A1) / 2)} y={sy(0) + 36} tex="A" size={17} color="#cfc6ff" w={24} h={24} />
		{/if}
	</Svg>

	<div class="readout" aria-live="polite">
		<div class="main">
			{#each readout.main as part, i (i)}<span class="part">{@html tex(part)}</span>{/each}
		</div>
		<div class="sub">{@html renderMathInText(readout.sub)}</div>
	</div>
	<Controls>
		<Segmented
			bind:value={mode}
			options={[
				{ value: 'pre', label: t('Preimage of B', 'پیش‌نگارهٔ B') },
				{ value: 'img', label: t('Image of A', 'نگارهٔ A') }
			]}
			label={t('Mode', 'حالت')}
		/>
		<span class="tip ui">{mode === 'pre'
				? t('Drag B along the vertical axis, or take one of its ends.', 'B را روی محور عمودی بکشید، یا یکی از دو سرش را بگیرید.')
				: t('Drag A along the horizontal axis, or take one of its ends.', 'A را روی محور افقی بکشید، یا یکی از دو سرش را بگیرید.')}</span>
	</Controls>
</div>

<style>
	.pg > :global(svg) {
		user-select: none;
		-webkit-user-select: none;
		padding: 0.9rem 0.6rem 0;
		touch-action: pan-y;
	}
	.grid {
		stroke: rgba(255, 255, 255, 0.05);
		stroke-width: 1;
	}
	.axis {
		stroke: rgba(200, 192, 170, 0.55);
		stroke-width: 1.3;
	}
	.tk {
		font-family: var(--font-ui);
		font-size: 10.5px !important;
		fill: var(--ink-faint) !important;
		text-anchor: middle;
	}
	.tky {
		text-anchor: end;
	}
	.curve {
		fill: none;
		stroke: var(--blue);
		stroke-width: 2.2;
	}
	.band.teal {
		fill: rgba(95, 214, 207, 0.1);
	}
	.band.violet {
		fill: rgba(164, 147, 255, 0.1);
	}
	.hl {
		fill: none;
		stroke-width: 5;
		stroke-linecap: round;
	}
	.hl.teal {
		stroke: var(--teal);
	}
	.hl.gold {
		stroke: var(--gold-bright);
	}
	.drop {
		stroke-width: 1.3;
		stroke-dasharray: 3 4;
	}
	.drop.teal {
		stroke: var(--teal);
	}
	.drop.violet {
		stroke: var(--violet);
	}
	.drop.gold {
		stroke: var(--gold-bright);
	}
	.seg {
		stroke-width: 6;
		stroke-linecap: round;
	}
	.seg.pale {
		stroke: #bff3ef;
	}
	.grab {
		stroke: transparent;
		stroke-width: 26;
		touch-action: none;
	}
	.grab.ns {
		cursor: ns-resize;
	}
	.grab.ew {
		cursor: ew-resize;
	}
	.seg.teal {
		stroke: var(--teal);
	}
	.seg.gold {
		stroke: var(--gold-bright);
	}
	.seg.violet {
		stroke: var(--violet);
	}
	.handle {
		cursor: grab;
		touch-action: none;
	}
	.handle:focus {
		outline: none;
	}
	.handle .hit {
		fill: transparent;
	}
	.handle .knob {
		stroke: #060912;
		stroke-width: 1.6;
	}
	.handle.teal .knob {
		fill: #bff3ef;
	}
	.handle.violet .knob {
		fill: #dcd5ff;
	}
	.handle:hover .knob,
	.handle:focus-visible .knob {
		stroke: #fff;
		stroke-width: 2.4;
	}
	.readout {
		padding: 0.5rem 1.2rem 0.8rem;
		text-align: center;
		min-height: 4.6rem;
	}
	.main {
		/* the formula breaks, if it must, before its second = */
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		column-gap: 0.3em;
		font-size: 1.08rem;
		color: var(--ink-bright);
	}
	.sub {
		font-size: 0.9rem;
		color: var(--ink-dim);
		margin-top: 0.2rem;
		text-wrap: balance;
	}
	.tip {
		font-size: 0.76rem;
		color: var(--ink-faint);
	}
	/* phones: the graph shrinks, so its tick labels grow */
	@container figure (max-width: 34rem) {
		.tk {
			font-size: 14px !important;
		}
	}
</style>
