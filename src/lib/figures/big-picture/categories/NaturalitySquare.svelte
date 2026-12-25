<script lang="ts">
	// Figure: V → V** is natural; the basis-dependent V → V* is not.
	// The naturality square, with a picture at every corner. A measurement is drawn as
	// its level lines. β(v) = "dot with v" has level lines perpendicular to v; T carries
	// them along, and the question is whether they are still the lines of β(Tv).
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import { isFa, t } from '$lib/i18n';
	import { apply, evSquare, betaSquare, isOrthogonal, levelLines, presetsT, towards, type M2, type Seg2, type V2 } from './naturality';
	import { animate } from './diagram';

	let which = $state<'ev' | 'beta'>('beta');
	let tId = $state('shear');
	const T = $derived(presetsT.find((p) => p.id === tId)!.T);
	const names = $derived<Record<string, string>>({
		id: t('Do nothing', 'بی‌تغییر'),
		rot: t('Rotate 90°', 'دوران ۹۰°'),
		flip: t('Reflect', 'بازتاب'),
		double: t('Double', 'دو برابر'),
		shear: t('Shear', 'کج کردن'),
		stretch: t('Stretch sideways', 'کشیدن به پهلو')
	});
	let v = $state<V2>([1, 1]);

	// T is applied gradually: the lower pictures move with it
	let s = $state(1);
	let cancel: (() => void) | null = null;
	function changed() {
		cancel?.();
		s = 0;
		cancel = animate(1100, (u) => (s = u));
	}
	const Ts = $derived<M2>(towards(T, s));
	const move = (l: Seg2): Seg2 => ({ a: apply(Ts, l.a), b: apply(Ts, l.b) });

	const ev = $derived(evSquare(T, v));
	const be = $derived(betaSquare(T, v)!);
	const Tv = $derived(apply(Ts, v));
	const same = (a: V2, b: V2) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
	const agree = $derived(which === 'ev' ? same(ev.across, ev.down) : same(be.across, be.down));

	const lines = $derived(levelLines(v)); // β(v)
	const carried = $derived(lines.map(move)); // (T⁻¹)*β(v): the same lines, carried along by T
	const rebuilt = $derived(levelLines(apply(T, v))); // β(Tv)
	const grid: Seg2[] = Array.from({ length: 13 }, (_, i) => i - 6).flatMap((c) => [
		{ a: [c, -9], b: [c, 9] },
		{ a: [-9, c], b: [9, c] }
	]);
	const moved = $derived(grid.map(move));

	// ── layout: four pictures of side Q, at the corners of a square ────────
	let width = $state(700);
	const narrow = $derived(width > 0 && width < 520);
	const k = $derived(narrow ? Math.min(1.45, (0.9 * 470) / (width || 470)) : 1);
	const Q = 196;
	const gap = $derived(narrow ? 66 : 150);
	const vgap = $derived(narrow ? 66 : 62);
	const x0 = $derived(narrow ? 6 : 79);
	const W = $derived(narrow ? 2 * Q + gap + 12 : 700);
	const y0 = 34;
	const x1 = $derived(x0 + Q + gap);
	const y1 = $derived(y0 + Q + vgap);
	const Hh = $derived(y1 + Q + 34);
	const U = Q / 7; // one unit of the plane: the pictures show |x|, |y| ≤ 3.5
	const px = (x: number) => Q / 2 + x * U;
	const py = (y: number) => Q / 2 - y * U;
	const d = (l: Seg2) => `M ${px(l.a[0]).toFixed(2)} ${py(l.a[1]).toFixed(2)} L ${px(l.b[0]).toFixed(2)} ${py(l.b[1]).toFixed(2)}`;
	const all = (ls: Seg2[]) => ls.map(d).join(' ');

	// ── dragging v in the first picture ───────────────────────────────────
	let svgEl = $state<SVGSVGElement>();
	let dragging = false;
	const snap = (x: number) => Math.max(-1.5, Math.min(1.5, Math.round(x * 4) / 4));
	function drag(e: PointerEvent) {
		const m = svgEl?.getScreenCTM();
		if (!svgEl || !m) return;
		const pt = svgEl.createSVGPoint();
		pt.x = e.clientX;
		pt.y = e.clientY;
		const q = pt.matrixTransform(m.inverse());
		const n: V2 = [snap((q.x - x0 - Q / 2) / U), snap((y0 + Q / 2 - q.y) / U)];
		if (n[0] || n[1]) v = n;
	}
	function down(e: PointerEvent) {
		dragging = true;
		(e.target as Element).setPointerCapture?.(e.pointerId);
		drag(e);
	}
	function key(e: KeyboardEvent) {
		const step: Record<string, V2> = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.25], ArrowDown: [0, -0.25] };
		const by = step[e.key];
		if (!by) return;
		e.preventDefault();
		const n: V2 = [snap(v[0] + by[0]), snap(v[1] + by[1])];
		if (n[0] || n[1]) v = n;
	}

	const f = (x: number) => {
		const r = Math.round(x * 100) / 100;
		return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0$/, '');
	};
	const vec = (a: V2) => `(${f(a[0])},\\,${f(a[1])})`;
	const clamp = (x: number) => Math.max(12, Math.min(Q - 12, x));
	const tip = $derived<V2>([clamp(px(Tv[0])), clamp(py(Tv[1]))]);
	const matrix = $derived(`T=\\begin{pmatrix}${f(T[0][0])}&${f(T[0][1])}\\\\${f(T[1][0])}&${f(T[1][1])}\\end{pmatrix}`);
	const map = $derived(which === 'ev' ? '\\mathrm{ev}' : '\\beta');
</script>

{#snippet plane(x: number, y: number, g: Seg2[], id: string)}
	<rect {x} {y} width={Q} height={Q} rx="12" class="bg" />
	<clipPath id="nat-{id}"><rect {x} {y} width={Q} height={Q} rx="12" /></clipPath>
	<g clip-path="url(#nat-{id})"><path transform="translate({x} {y})" d={all(g)} class="gridl" /></g>
{/snippet}
{#snippet arrowTo(p: V2, cls: string, marker: string)}
	<path d="M {Q / 2} {Q / 2} L {px(p[0])} {py(p[1])}" class="vec {cls}" marker-end="url(#arrow-{marker})" />
{/snippet}

<div class="nat" bind:clientWidth={width}>
	<Svg
		viewBox="0 0 {W} {Hh}"
		maxHeight={620}
		label={t(
			'A naturality square with a picture at each corner: a vector v, its image Tv, a measurement made from v, and at the last corner the two answers',
			'مربع طبیعی بودن با یک تصویر در هر گوشه: بردار v، نگاره‌اش Tv، اندازه‌گیری‌ای که از v ساخته می‌شود، و در گوشهٔ آخر دو جواب'
		)}
		bind:svg={svgEl}
		onpointermove={(e) => dragging && drag(e)}
		onpointerup={() => (dragging = false)}
		onpointerleave={() => (dragging = false)}
	>
		<!-- top left: v in V -->
		{@render plane(x0, y0, grid, 'a')}
		<!-- top right: its image under ev or β -->
		{@render plane(x1, y0, grid, 'b')}
		<!-- bottom left: Tv -->
		{@render plane(x0, y1, moved, 'c')}
		<!-- bottom right: the two answers -->
		{@render plane(x1, y1, moved, 'd')}

		<!-- names of the four spaces -->
		<SvgTeX x={x0 + Q / 2} y={y0 - 16} tex="V" size={17 * k} w={60} h={24} />
		<SvgTeX x={x1 + Q / 2} y={y0 - 16} tex={which === 'ev' ? 'V^{**}' : 'V^*'} size={17 * k} w={60} h={24} />
		<SvgTeX x={x0 + Q / 2} y={y1 + Q + 17} tex="V" size={17 * k} w={60} h={24} />
		<SvgTeX x={x1 + Q / 2} y={y1 + Q + 17} tex={which === 'ev' ? 'V^{**}' : 'V^*'} size={17 * k} w={60} h={24} />

		<!-- arrows of the square: down then across is teal, across then down violet -->
		<path d="M {x0 + Q + 10} {y0 + Q / 2} L {x1 - 12} {y0 + Q / 2}" class="ar over" marker-end="url(#arrow-violet)" />
		<SvgTeX x={(x0 + Q + x1) / 2} y={y0 + Q / 2 - 17} tex={map} size={17 * k} color="var(--violet)" w={60} h={26} />
		<path d="M {x1 + Q / 2} {y0 + Q + 10} L {x1 + Q / 2} {y1 - 12}" class="ar over" marker-end="url(#arrow-violet)" />
		<SvgTeX x={x1 + Q / 2 + (which === 'ev' ? 26 : 38) * k} y={(y0 + Q + y1) / 2} tex={which === 'ev' ? 'T^{**}' : '(T^{-1})^*'} size={16 * k} color="var(--violet)" w={90} h={26} />
		<path d="M {x0 + Q / 2} {y0 + Q + 10} L {x0 + Q / 2} {y1 - 12}" class="ar under" marker-end="url(#arrow-teal)" />
		<SvgTeX x={x0 + Q / 2 - 20 * k} y={(y0 + Q + y1) / 2} tex="T" size={17 * k} color="var(--teal)" w={40} h={26} />
		<path d="M {x0 + Q + 10} {y1 + Q / 2} L {x1 - 12} {y1 + Q / 2}" class="ar under" marker-end="url(#arrow-teal)" />
		<SvgTeX x={(x0 + Q + x1) / 2} y={y1 + Q / 2 - 17} tex={map} size={17 * k} color="var(--teal)" w={60} h={26} />

		<!-- top right -->
		<g clip-path="url(#nat-b)">
			<g transform="translate({x1} {y0})">
			{#if which === 'beta'}
				<path d={all(lines)} class="st carried" />
				{@render arrowTo(v, 'faint', 'gold')}
			{:else}
				<circle cx={px(v[0])} cy={py(v[1])} r="11" class="probe carried" />
				<circle cx={px(v[0])} cy={py(v[1])} r="2.4" class="probe-c" />
			{/if}
			</g>
		</g>
		<!-- bottom left -->
		<g clip-path="url(#nat-c)"><g transform="translate({x0} {y1})">{@render arrowTo(Tv, 'tv', 'blue')}</g></g>
		<SvgTeX x={x0 + tip[0] + (tip[0] > Q - 34 ? -4 : 15)} y={y1 + tip[1] + (tip[1] < 26 ? 18 : -13)} tex="Tv" size={16 * k} color="var(--blue)" w={44} h={24} />
		<!-- bottom right -->
		<g clip-path="url(#nat-d)">
			<g transform="translate({x1} {y1})">
				{#if which === 'beta'}
					<path d={all(rebuilt)} class="st rebuilt" opacity={s} />
					<path d={all(carried)} class="st carried" />
					{@render arrowTo(Tv, 'tv faint', 'blue')}
				{:else}
					<circle cx={px(Tv[0])} cy={py(Tv[1])} r="11" class="probe carried" />
					<circle cx={px(apply(T, v)[0])} cy={py(apply(T, v)[1])} r="5" class="probe rebuilt" opacity={s} />
				{/if}
			</g>
		</g>

		<!-- the vector itself, on top, so that it can be taken hold of -->
		<g transform="translate({x0} {y0})">
			{@render arrowTo(v, '', 'gold')}
			<circle
				cx={px(v[0])}
				cy={py(v[1])}
				r={narrow ? 20 : 15}
				class="handle"
				role="slider"
				tabindex="0"
				aria-label={t('vector v; arrow keys move it', 'بردار v؛ با کلیدهای جهت حرکت می‌کند')}
				aria-valuenow={v[0]}
				aria-valuetext="({v[0]}, {v[1]})"
				onpointerdown={down}
				onkeydown={key}
			/>
			<circle cx={px(v[0])} cy={py(v[1])} r="5.5" class="knob" />
			<SvgTeX x={px(v[0]) + (v[0] < 0 ? -22 : 22)} y={py(v[1]) - 14} tex="v" size={17 * k} color="var(--gold-bright)" w={30} h={24} />
		</g>
	</Svg>

	<div class="out ui" aria-live="polite">
		<p class="how">
			{#if which === 'beta'}
				{#if isFa()}
					اندازه‌گیری <TeX tex={'\\beta(v)'} /> یعنی «ضرب داخلی در <TeX tex="v" />». خط‌هایش بر <TeX tex="v" /> عمودند، و هرچه <TeX tex="v" /> بلندتر باشد به هم نزدیک‌ترند.
				{:else}
					The measurement <TeX tex={'\\beta(v)'} /> is “dot with <TeX tex="v" />”. Its lines stand perpendicular to <TeX tex="v" />, and closer together the longer <TeX tex="v" /> is.
				{/if}
			{:else if isFa()}
				ماشین <TeX tex={'\\mathrm{ev}(v)'} /> را با یک دایرهٔ کوچک دور <TeX tex="v" /> نشان داده‌ایم: هر اندازه‌گیری‌ای به آن بدهید، مقدارش را در همان نقطه می‌خواند.
			{:else}
				The machine <TeX tex={'\\mathrm{ev}(v)'} /> is drawn as a ring at <TeX tex="v" />: give it any measurement and it reads off the value there.
			{/if}
		</p>
		<div class="routes">
			<div>
				<i class="sw carried" class:ring={which === 'ev'}></i>
				<span>{t('across, then down (carried along by T):', 'اول به راست، بعد به پایین (\u2066T\u2069 آن را با خودش می‌برد):')}</span>
				<TeX tex={which === 'ev' ? `T^{**}(\\mathrm{ev}(v))\\leftrightarrow ${vec(ev.across)}` : `(T^{-1})^*\\beta(v)\\leftrightarrow ${vec(be.across)}`} />
			</div>
			<div>
				<i class="sw rebuilt" class:ring={which === 'ev'}></i>
				<span>{t('down, then across (made afresh from Tv):', 'اول به پایین، بعد به راست (از نو با \u2066Tv\u2069 ساخته می‌شود):')}</span>
				<TeX tex={which === 'ev' ? `\\mathrm{ev}(Tv)\\leftrightarrow ${vec(ev.down)}` : `\\beta(Tv)\\leftrightarrow ${vec(be.down)}`} />
			</div>
		</div>
		{#if which === 'ev'}
			<div class="verdict ok"><Mark ok /> {t('The square commutes, whatever T and v are.', 'مربع جابه‌جا می‌شود، \u2066T\u2069 و \u2066v\u2069 هرچه باشند.')}</div>
		{:else if agree}
			<div class="verdict ok">
				<Mark ok />
				{isOrthogonal(T) ? t('The two answers agree: this T keeps lengths and angles.', 'دو جواب یکی است: این \u2066T\u2069 طول‌ها و زاویه‌ها را عوض نمی‌کند.') : t('The two answers agree for this v; drag v and they part.', 'برای این \u2066v\u2069 دو جواب یکی است؛ \u2066v\u2069 را بکشید تا از هم جدا شوند.')}
			</div>
		{:else}
			<div class="verdict bad"><Mark ok={false} /> {t('The two answers differ: the square does not commute.', 'دو جواب با هم فرق دارند: مربع جابه‌جا نمی‌شود.')}</div>
		{/if}
	</div>

	<Controls>
		<Segmented
			bind:value={which}
			label={t('Which map', 'کدام نگاشت')}
			options={[
				{ value: 'beta', label: t('Dual basis β', 'پایهٔ دوگان \u2066β\u2069') },
				{ value: 'ev', label: t('Evaluation ev', 'مقداریابی \u2066ev\u2069') }
			]}
		/>
		<Segmented bind:value={tId} onchange={changed} label={t('Change of perspective T', 'تغییر دیدگاه T')} options={presetsT.map((p) => ({ value: p.id, label: names[p.id] }))} />
		<span class="mat"><TeX tex={matrix} /></span>
	</Controls>
</div>

<style>
	.nat {
		padding-top: 0.6rem;
	}
	.bg {
		fill: rgba(5, 9, 18, 0.6);
		stroke: rgba(216, 178, 110, 0.22);
	}
	.gridl {
		fill: none;
		stroke: rgba(191, 228, 255, 0.11);
		stroke-width: 1;
	}
	.st {
		fill: none;
	}
	.st.rebuilt {
		stroke: rgba(95, 214, 207, 0.8);
		stroke-width: 1.8;
	}
	.st.carried {
		stroke: #a493ff;
		stroke-dasharray: 6 5;
		stroke-width: 2.2;
	}
	.vec {
		stroke: #f2d08f;
		stroke-width: 2.8;
		fill: none;
	}
	.vec.tv {
		stroke: #74a9ff;
	}
	.vec.faint {
		opacity: 0.75;
		stroke-width: 2;
	}
	.probe {
		fill: none;
		stroke-width: 2.4;
	}
	.probe.carried {
		stroke: #a493ff;
	}
	.probe.rebuilt {
		fill: #5fd6cf;
	}
	.probe-c {
		fill: #a493ff;
	}
	.ar {
		stroke-width: 2;
		fill: none;
	}
	.ar.over {
		stroke: #a493ff;
	}
	.ar.under {
		stroke: #5fd6cf;
	}
	.handle {
		fill: rgba(242, 208, 143, 0.12);
		stroke: rgba(242, 208, 143, 0.5);
		cursor: grab;
		touch-action: none;
	}
	.knob {
		fill: #f2d08f;
		pointer-events: none;
		filter: url(#glow);
	}
	.out {
		padding: 0.2rem 1rem 0.7rem;
		text-align: center;
		font-size: 0.82rem;
		color: var(--ink-dim);
	}
	.how {
		margin: 0 auto 0.4rem;
		max-width: 40rem;
	}
	.routes {
		display: grid;
		gap: 0.15rem;
		justify-items: center;
		color: var(--ink);
	}
	.sw {
		display: inline-block;
		width: 1.4rem;
		height: 0;
		border-top: 2.5px solid;
		vertical-align: middle;
		margin-inline-end: 0.2rem;
	}
	.sw.rebuilt {
		border-color: #5fd6cf;
	}
	.sw.carried {
		border-color: #a493ff;
		border-top-style: dashed;
	}
	.sw.ring {
		width: 0.85rem;
		height: 0.85rem;
		border: 2.5px solid #a493ff;
		border-radius: 50%;
	}
	.sw.ring.rebuilt {
		width: 0.6rem;
		height: 0.6rem;
		border-color: #5fd6cf;
		background: #5fd6cf;
	}
	.verdict {
		font-weight: 650;
		margin-top: 0.3rem;
	}
	.ok {
		color: var(--green);
	}
	.bad {
		color: var(--rose);
	}
	.mat {
		font-size: 0.85rem;
	}
	@container figure (max-width: 30rem) {
		.out {
			min-height: 14rem;
		}
	}
</style>
