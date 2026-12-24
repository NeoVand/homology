<script lang="ts">
	// Figure: the fundamental theorem of calculus as "adding up little rises".
	// Top: a height function F and a staircase that climbs by the predicted rise
	// F′(xᵢ)·Δx on each piece. Bottom: the slope F′ with rectangles whose areas
	// are those same rises. Drag a and b; change the number of pieces. One piece is
	// lit in both pictures at once: its rectangle below is its little rise above.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { num, t } from '$lib/i18n';
	import { clamp, fmtTeX } from './calc';

	const Fn = (x: number) => 1.25 + 0.85 * Math.sin(0.75 * x - 0.4) + 0.14 * x;
	const dF = (x: number) => 0.85 * 0.75 * Math.cos(0.75 * x - 0.4) + 0.14;

	// layout
	const X0 = 62;
	const X1 = 604;
	const xmax = 10;
	const sx = (x: number) => X0 + ((X1 - X0) * x) / xmax;
	const ix = (px: number) => ((px - X0) / (X1 - X0)) * xmax;
	const top = { y0: 214, k: 44 }; // F → y, with room for two crude steps
	const bot = { y0: 352, k: 64 }; // F′ → y (axis at y0)
	const fy = (v: number) => top.y0 - top.k * v;
	const gy = (v: number) => bot.y0 - bot.k * v;

	let a = $state(0.6);
	let b = $state(8.4);
	let n = $state(8);

	const lo = $derived(Math.min(a, b));
	const hi = $derived(Math.max(a, b));
	const dx = $derived((hi - lo) / n);
	const xs = $derived(Array.from({ length: n }, (_, i) => lo + i * dx));
	const rises = $derived(xs.map((x) => dF(x) * dx));
	const sum = $derived(rises.reduce((s, r) => s + r, 0));
	const exact = $derived(Fn(hi) - Fn(lo));

	const curve = (f: (x: number) => number, y: (v: number) => number) => {
		let d = '';
		for (let i = 0; i <= 200; i++) {
			const x = (xmax * i) / 200;
			d += `${i ? 'L' : 'M'} ${sx(x).toFixed(1)} ${y(f(x)).toFixed(1)} `;
		}
		return d;
	};
	const Fpath = curve(Fn, fy);
	const dFpath = curve(dF, gy);

	// staircase: start at (lo, F(lo)) and climb by the predicted rises
	const stairs = $derived.by(() => {
		let y = Fn(lo);
		let d = `M ${sx(lo)} ${fy(y)}`;
		const pts: [number, number][] = [[lo, y]];
		for (let i = 0; i < n; i++) {
			y += rises[i];
			d += ` L ${sx(xs[i] + dx)} ${fy(y)}`;
			pts.push([xs[i] + dx, y]);
		}
		return { d, pts, end: y };
	});

	// the piece that is lit, as a fraction of the way from a to b
	let at = $state(0.15);
	const lit = $derived(Math.min(n - 1, Math.max(0, Math.floor(at * n))));
	const L = $derived.by(() => {
		const x = xs[lit];
		const [x0, y0] = [sx(x), fy(stairs.pts[lit][1])];
		const [x1, y1] = [sx(x + dx), fy(stairs.pts[lit + 1][1])];
		return { x0, y0, x1, y1, slope: dF(x), rise: rises[lit] };
	});
	function light(e: PointerEvent) {
		if (drag) return;
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg!.getScreenCTM()!.inverse());
		at = clamp((ix(p.x) - lo) / (hi - lo), 0, 0.9999);
	}
	function lightKey(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		at = (clamp(lit + d, 0, n - 1) + 0.5) / n;
	}

	let svg: SVGSVGElement | undefined = $state();
	let drag: 'a' | 'b' | null = null;
	// On a narrow plate the drawing is scaled down; its labels and handles grow (k ≥ 1).
	let width = $state(640);
	const k = $derived(Math.min(1.7, Math.max(1, (0.9 * 640) / (width || 640))));
	function toX(e: PointerEvent) {
		const m = svg!.getScreenCTM()!.inverse();
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
		return clamp(ix(p.x), 0.1, xmax - 0.1);
	}
	function down(e: PointerEvent, which: 'a' | 'b') {
		drag = which;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function move(e: PointerEvent) {
		if (!drag) return;
		// keep a to the left of b, so that the readout F(b) − F(a) has the right sign
		const x = toX(e);
		if (drag === 'a') a = Math.min(x, b - 0.3);
		else b = Math.max(x, a + 0.3);
	}
	function key(e: KeyboardEvent, which: 'a' | 'b') {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.1 : 0;
		if (!d) return;
		e.preventDefault();
		if (which === 'a') a = clamp(a + d, 0.1, b - 0.3);
		else b = clamp(b + d, a + 0.3, xmax - 0.1);
	}
</script>

<div class="ftc" bind:clientWidth={width}>
	<Svg bind:svg viewBox="0 -14 640 {424 + 14 * (k - 1)}" maxHeight={540} label={t('The graph of a function F and of its slope F prime, with draggable endpoints a and b.', 'نمودار تابع F و نمودار شیب آن، F پریم، با دو سرِ a و b که می‌شود آن‌ها را کشید.')}>
		<defs>
			<linearGradient id="ftc-rect" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#a493ff" stop-opacity="0.55" />
				<stop offset="1" stop-color="#a493ff" stop-opacity="0.18" />
			</linearGradient>
		</defs>
		<!-- panel labels -->
		<text x="18" y="16" class="t-ui" style:font-size={k > 1 ? `${11 * k}px` : null}>{t('HEIGHT', 'ارتفاع')}</text>
		<text x="18" y="262" class="t-ui" style:font-size={k > 1 ? `${11 * k}px` : null}>{t('SLOPE', 'شیب')}</text>
		<!-- top axis -->
		<line x1={X0} y1={top.y0} x2={X1} y2={top.y0} class="axis" />
		<!-- bottom axis -->
		<line x1={X0} y1={bot.y0} x2={X1} y2={bot.y0} class="axis" />

		<!-- interval band -->
		<rect x={sx(lo)} y="-4" width={sx(hi) - sx(lo)} height={bot.y0 + 40 + 4} class="band" />

		<!-- rectangles under the slope graph -->
		{#each xs as x, i (i)}
			{@const h = dF(x)}
			<rect
				x={sx(x)}
				y={h >= 0 ? gy(h) : bot.y0}
				width={Math.max(0.5, sx(x + dx) - sx(x) - 0.6)}
				height={Math.abs(gy(h) - bot.y0)}
				class="rect"
				class:neg={h < 0}
				class:lit={i === lit}
			/>
		{/each}
		<path d={dFpath} class="slope" />
		<SvgTeX x={X1 + 18} y={gy(dF(xmax)) - 6} tex="F'" color="var(--blue)" size={16 * k} w={40 * k} h={40 * k} />

		<!-- the height graph and the staircase of predicted rises -->
		<path d={Fpath} class="height" />
		<SvgTeX x={X1 + 18} y={fy(Fn(xmax)) - 4} tex="F" color="var(--ink-bright)" size={17 * k} w={40 * k} h={40 * k} />
		<path d={stairs.d} class="stairs-halo" />
		<path d={stairs.d} class="stairs" />
		<!-- the lit piece: its run and its rise above, joined to its rectangle below -->
		<path d="M{L.x0} {L.y0}V{bot.y0}M{L.x1} {L.y1}V{bot.y0}" class="drop" />
		<path d="M{L.x0} {L.y0}H{L.x1}" class="run" />
		<path d="M{L.x1} {L.y0}V{L.y1}" class="rise" class:neg={L.rise < 0} />
		{#each stairs.pts as p, i (i)}
			<circle cx={sx(p[0])} cy={fy(p[1])} r={i === 0 || i === n ? 4 : 2.6} class="sp" />
		{/each}

		<!-- total rise brackets at b -->
		<line x1={sx(hi) + 10} y1={fy(Fn(lo))} x2={sx(hi) + 10} y2={fy(Fn(hi))} class="brk-halo" />
		<line x1={sx(hi) + 10} y1={fy(Fn(lo))} x2={sx(hi) + 10} y2={fy(Fn(hi))} class="brk exact" />
		<line x1={sx(lo)} y1={fy(Fn(lo))} x2={sx(hi) + 14} y2={fy(Fn(lo))} class="guide" />
		<circle cx={sx(hi)} cy={fy(Fn(hi))} r="4.5" class="endpt" />
		<circle cx={sx(lo)} cy={fy(Fn(lo))} r="4.5" class="endpt" />

		<!-- point anywhere between a and b to light a piece -->
		<rect
			x={sx(lo)}
			y="-4"
			width={sx(hi) - sx(lo)}
			height={bot.y0 + 14}
			class="aim"
			role="slider"
			tabindex="0"
			aria-label={t('The piece that is lit: arrow keys move it', 'تکهٔ برجسته: کلیدهای جهت جابه‌جایش می‌کنند')}
			aria-valuemin={1}
			aria-valuemax={n}
			aria-valuenow={lit + 1}
			onpointermove={light}
			onpointerdown={light}
			onkeydown={lightKey}
		/>

		<!-- handles a, b on the bottom axis -->
		{#each [['a', a], ['b', b]] as [name, val] (name)}
			<g
				class="handle"
				transform="translate({sx(val as number)} {bot.y0 + 26})"
				role="slider"
				tabindex="0"
				aria-label={t(`Endpoint ${name}`, `سرِ ${name}`)}
				aria-valuenow={val as number}
				onpointerdown={(e) => down(e, name as 'a' | 'b')}
				onpointermove={move}
				onpointerup={() => (drag = null)}
				onpointercancel={() => (drag = null)}
				onkeydown={(e) => key(e, name as 'a' | 'b')}
			>
				<line x1="0" y1="-26" x2="0" y2={-(bot.y0 + 26 + 4)} class="tick" />
				<circle r={16 * k} class="hit" />
				<path d="M 0 -9 L 8 4 L -8 4 Z" class="knob" transform="scale({Math.min(k, 1.4)})" />
				<SvgTeX x={0} y={18 + 6 * (k - 1)} tex={name as string} color="var(--gold-bright)" size={17 * k} w={30 * k} h={24 * k} />
			</g>
		{/each}
	</Svg>
	<Controls>
		<Segmented
			bind:value={n}
			label={t('Number of pieces', 'تعداد تکه‌ها')}
			options={[
				{ value: 2, label: t('2 pieces', '۲ تکه') },
				{ value: 4, label: num(4) },
				{ value: 8, label: num(8) },
				{ value: 16, label: num(16) },
				{ value: 32, label: num(32) }
			]}
		/>
	</Controls>
	<div class="readout">
		<div class="piece"><span class="cap ui gold">{t('The lit piece: slope × width = predicted rise', 'تکهٔ برجسته: شیب × پهنا = بالا رفتنِ پیش‌بینی‌شده')}</span><TeX tex={String.raw`F'(x_i)\,\Delta x = ${L.slope < 0 ? `(${fmtTeX(L.slope, 2)})` : fmtTeX(L.slope, 2)} \times ${fmtTeX(dx, 2)} \approx ${fmtTeX(L.rise, 2)}`} /></div>
		<div><span class="cap ui violet">{t('Sum of predicted rises (signed area)', 'جمع بالا رفتن‌های پیش‌بینی‌شده (مساحت علامت‌دار)')}</span><TeX tex={String.raw`\textstyle\sum_{i} F'(x_i)\,\Delta x = ${fmtTeX(sum, 3)}`} /></div>
		<div><span class="cap ui teal">{t('Actual change in height', 'تغییر واقعیِ ارتفاع')}</span><TeX tex={String.raw`F(b) - F(a) = ${fmtTeX(exact, 3)}`} /></div>
	</div>
</div>

<style>
	.axis {
		stroke: rgba(235, 229, 213, 0.3);
		stroke-width: 1;
	}
	.band {
		fill: rgba(242, 208, 143, 0.05);
	}
	.rect {
		fill: url(#ftc-rect);
		stroke: rgba(164, 147, 255, 0.75);
		stroke-width: 0.8;
	}
	.rect.neg {
		fill: rgba(242, 141, 182, 0.25);
		stroke: rgba(242, 141, 182, 0.7);
	}
	.rect.lit {
		fill: rgba(242, 208, 143, 0.5);
		stroke: var(--gold-bright);
		stroke-width: 1.4;
	}
	.rect.neg.lit {
		fill: rgba(242, 141, 182, 0.6);
		stroke: var(--rose);
	}
	.drop {
		stroke: rgba(242, 208, 143, 0.4);
		stroke-dasharray: 2 4;
		fill: none;
	}
	.run {
		stroke: rgba(251, 246, 232, 0.75);
		stroke-width: 1.6;
		stroke-dasharray: 4 3;
	}
	.rise {
		stroke: #fff4da;
		stroke-width: 4;
		stroke-linecap: round;
	}
	.rise.neg {
		stroke: var(--rose);
	}
	.aim {
		fill: transparent;
		outline: none;
		touch-action: pan-y;
	}
	.aim:focus-visible {
		stroke: rgba(242, 208, 143, 0.6);
	}
	.piece {
		grid-column: 1 / -1;
	}
	.gold {
		color: var(--gold);
	}
	.slope {
		fill: none;
		stroke: var(--blue);
		stroke-width: 2;
	}
	.height {
		fill: none;
		stroke: rgba(251, 246, 232, 0.85);
		stroke-width: 2.2;
	}
	.stairs {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.4;
		stroke-linejoin: round;
	}
	.stairs-halo {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 9;
		stroke-linejoin: round;
		opacity: 0.15;
	}
	.brk-halo {
		stroke: var(--teal);
		stroke-width: 10;
		stroke-linecap: round;
		opacity: 0.18;
	}
	.sp {
		fill: var(--gold-pale);
	}
	.endpt {
		fill: var(--teal);
		stroke: #0a0f22;
		stroke-width: 1.5;
	}
	.brk {
		stroke-width: 3;
		stroke-linecap: round;
	}
	.brk.exact {
		stroke: var(--teal);
	}
	.guide {
		stroke: rgba(95, 214, 207, 0.45);
		stroke-dasharray: 3 4;
	}
	.handle {
		cursor: ew-resize;
		touch-action: none;
		outline: none;
	}
	.tick {
		stroke: rgba(242, 208, 143, 0.4);
		stroke-dasharray: 2 4;
	}
	.hit {
		fill: transparent;
	}
	.knob {
		fill: var(--gold-bright);
		stroke: #0a0f22;
		stroke-width: 1.2;
	}
	.handle:focus-visible .knob,
	.handle:hover .knob {
		fill: #fff3d6;
	}
	.readout {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem 1.4rem;
		padding: 0.8rem 1.2rem 1rem;
		border-top: 1px solid var(--line-faint);
		font-size: 1.05rem;
	}
	.readout > div {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.cap {
		font-size: 0.68rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	.violet {
		color: var(--violet);
	}
	.teal {
		color: var(--teal);
	}
	@media (max-width: 560px) {
		.readout {
			grid-template-columns: 1fr;
		}
	}
</style>
