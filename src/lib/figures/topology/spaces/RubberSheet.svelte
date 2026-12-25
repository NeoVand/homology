<script lang="ts">
	// A rubber sheet with a loop, two points and a curve drawn on it. Pull it
	// anywhere (the gold pins are for fingers and keyboards): lengths, areas and
	// angles change, but the loop stays one closed curve, "inside" stays inside and
	// the curve goes on crossing it twice, unless the sheet is torn or glued.
	// The deformation itself is in rubber.ts.
	import { both } from '$lib/theme';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import { num, t } from '$lib/i18n';
	import { onDestroy } from 'svelte';
	import {
		Sheet, FRAME, TEAR, tear, tearLine, glue, gap, inFrame, GLUE,
		loopRest, curveRest, inRest, outRest, pinsRest, lengthOf, areaOf, winding, crossings, type P
	} from './rubber';

	type Mode = 'stretch' | 'tear' | 'glue';
	let sheet = new Sheet();
	let version = $state(0); // goes up whenever the sheet has been pulled
	let mode = $state<Mode>('stretch');
	let shown = $state<Mode>('stretch'); // what is being torn or glued, also while it heals
	let amount = $state(0);
	let svg = $state<SVGSVGElement>();
	let cw = $state(800);
	const narrow = $derived(cw < 520);

	/** where a point of the sheet at rest is now */
	const place = $derived.by(() => {
		void version;
		const a = amount;
		if (shown === 'tear' && a > 0) return (p: P, side = 0) => sheet.at(tear(p, a, side));
		if (shown === 'glue' && a > 0) return (p: P) => sheet.at(glue(p, a));
		return (p: P) => sheet.at(p);
	});

	const path = (pts: P[]) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
	const between = (a: P, b: P, n: number): P[] => Array.from({ length: n + 1 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
	const { x0, x1, y0, y1 } = FRAME;

	const NX = 16;
	const NY = 10;
	const X = (i: number) => x0 + ((x1 - x0) * i) / NX;
	const Y = (j: number) => y0 + ((y1 - y0) * j) / NY;
	const lines = $derived([
		...Array.from({ length: NX - 1 }, (_, i) => path(between([X(i + 1), y0], [X(i + 1), y1], 40).map((p) => place(p)))),
		...Array.from({ length: NY - 1 }, (_, j) => path(between([x0, Y(j + 1)], [x1, Y(j + 1)], 64).map((p) => place(p))))
	]);
	// the cells of the sheet: thin where the rubber is stretched, dense where it is bunched up
	const cellArea = ((x1 - x0) / NX) * ((y1 - y0) / NY);
	const cells = $derived(
		Array.from({ length: NX * NY }, (_, k) => {
			const i = k % NX;
			const j = (k - i) / NX;
			const [A, B, C, D]: P[] = [[X(i), Y(j)], [X(i + 1), Y(j)], [X(i + 1), Y(j + 1)], [X(i), Y(j + 1)]];
			const pts = [...between(A, B, 4), ...between(B, C, 4), ...between(C, D, 4), ...between(D, A, 4)].map((p) => place(p));
			const ratio = Math.max(0.02, areaOf(pts) / cellArea);
			const h = (i / NX + j / NY) / 2;
			return { d: path(pts) + 'Z', fill: both(`hsl(${195 + 130 * h} 78% 72%)`), o: Math.min(0.42, Math.max(0.035, 0.11 * Math.pow(ratio, -0.75))) };
		})
	);

	const loop = $derived(loopRest.map((p) => place(p)));
	const curve = $derived(curveRest.map((p) => place(p)));
	const inside = $derived(place(inRest));
	const outside = $derived(place(outRest));
	const pins = $derived(pinsRest.map((p) => place(p)));

	// the gap of the tear, between its two jagged sides
	const hole = $derived.by(() => {
		if (shown !== 'tear' || amount === 0) return null;
		const ys = Array.from({ length: 81 }, (_, k) => TEAR.y + ((k - 40) / 40) * TEAR.half);
		const open = ys.filter((y) => gap(y, amount) > 0);
		const side = (s: number) => open.map((y) => place([tearLine(y), y], s));
		return path([...side(-1), ...side(1).reverse()]) + 'Z';
	});
	// the loop, broken where the tear crosses it
	const loopPath = $derived.by(() => {
		if (!hole) return path(loop) + 'Z';
		const k = loopRest.findIndex((p, i) => p[1] < TEAR.y + 20 && p[0] < tearLine(p[1]) && loopRest[(i + 1) % loopRest.length][0] >= tearLine(p[1]));
		const y = loopRest[k][1];
		const n = loopRest.length;
		return path([place([tearLine(y), y], 1), ...Array.from({ length: n }, (_, i) => loop[(k + 1 + i) % n]), place([tearLine(y), y], -1)]);
	});

	const L0 = lengthOf(loopRest);
	const A0 = areaOf(loopRest);
	const torn = $derived(shown === 'tear' && amount > 0.02);
	const glued = $derived(shown === 'glue' && amount === 1);
	const facts = $derived.by(() => {
		const n = crossings(loop, curve);
		const isIn = winding(loop, inside) !== 0;
		const isOut = winding(loop, outside) === 0;
		return [
			torn
				? { ok: false, s: t('the loop is torn open', 'حلقه پاره شده است') }
				: glued
					? { ok: false, s: t('the loop is stuck to itself: its inside is now two rooms', 'حلقه به خودش چسبیده و داخلش دو قسمت شده است') }
					: { ok: true, s: t('the loop is one closed curve', 'حلقه یک منحنیِ بسته است') },
			torn ? { ok: false, s: t('the rose point is no longer shut in', 'نقطهٔ صورتی دیگر زندانی نیست') } : { ok: isIn, s: t('the rose point is inside the loop', 'نقطهٔ صورتی داخل حلقه است') },
			{ ok: isOut, s: t('the teal point is outside it', 'نقطهٔ فیروزه‌ای بیرون حلقه است') },
			{ ok: n === 2, s: t(`the violet curve crosses it ${n} times`, `منحنیِ بنفش ${num(n)} بار حلقه را قطع می‌کند`) }
		];
	});

	function pull(a: P, b: P) {
		sheet.pull(a, b);
		version++;
	}

	// tearing, gluing, and undoing either
	let raf = 0;
	onDestroy(() => raf && cancelAnimationFrame(raf));
	function run(to: number, ms: number, done?: () => void) {
		cancelAnimationFrame(raf);
		const from = amount;
		const start = performance.now();
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const step = (now: number) => {
			const k = still ? 1 : Math.min(1, Math.max(0, (now - start) / ms));
			amount = k === 1 ? to : from + (to - from) * k * k * (3 - 2 * k);
			if (k < 1) raf = requestAnimationFrame(step);
			else done?.();
		};
		raf = requestAnimationFrame(step);
	}
	function change(m: Mode) {
		const next = () => {
			shown = m;
			if (m !== 'stretch') run(1, 900);
		};
		if (amount > 0) run(0, 450, next);
		else next();
	}
	function reset() {
		sheet = new Sheet();
		version++;
		mode = 'stretch';
		change('stretch');
	}

	// a mouse can take hold of the sheet anywhere
	let hold = $state<P | null>(null);
	function local(e: PointerEvent): P | null {
		const m = svg?.getScreenCTM();
		if (!m) return null;
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
		return [p.x, p.y];
	}
	function down(e: PointerEvent) {
		if (e.pointerType !== 'mouse' || e.button !== 0) return;
		const p = local(e);
		if (!p || p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1) return;
		svg?.setPointerCapture(e.pointerId);
		hold = p;
	}
	function move(e: PointerEvent) {
		const p = hold && local(e);
		if (!hold || !p) return;
		pull(hold, p);
		hold = p;
	}
	const pct = (x: number) => t(`${Math.round(x * 100)}%`, `${num(Math.round(x * 100))}٪`);
</script>

<div class="rs" class:held={hold} bind:clientWidth={cw}>
	<Svg
		bind:svg
		viewBox="0 0 640 400"
		maxHeight={430}
		label={t(
			'A rubber sheet with a gold loop, a rose point inside it, a teal point outside it and a violet curve crossing it. Five gold pins stretch the sheet',
			'یک صفحهٔ لاستیکی با یک حلقهٔ طلایی، یک نقطهٔ صورتی داخل حلقه، یک نقطهٔ فیروزه‌ای بیرونش و یک منحنیِ بنفش که حلقه را قطع می‌کند. با پنج سنجاقِ طلایی می‌شود صفحه را کشید'
		)}
		onpointerdown={down}
		onpointermove={move}
		onpointerup={() => (hold = null)}
	>
		{#each cells as c, i (i)}
			<path d={c.d} fill={c.fill} fill-opacity={c.o} />
		{/each}
		{#each lines as d, i (i)}
			<path {d} fill="none" stroke="rgba(200,230,255,0.2)" stroke-width="1" />
		{/each}
		<rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke="rgba(200,230,255,0.42)" stroke-width="1.4" />
		{#if version > 0 || amount > 0}
			<path d={path(loopRest) + 'Z'} fill="none" stroke="rgba(244,215,156,0.3)" stroke-width="1.4" stroke-dasharray="2 6" stroke-linecap="round" />
		{/if}
		{#if hole}
			<path d={hole} fill="#080d1a" stroke="var(--rose)" stroke-width="1.6" stroke-linejoin="round" filter="url(#glow)" />
		{/if}
		<path d={path(curve)} fill="none" stroke="var(--violet)" stroke-width={narrow ? 4 : 3} stroke-linecap="round" filter="url(#glow)" />
		<path d={loopPath} fill="none" stroke="var(--gold-bright)" stroke-width={narrow ? 4.8 : 3.6} stroke-linejoin="round" stroke-linecap="round" filter="url(#glow)" />
		{#if shown === 'glue' && amount > 0}
			{#each [GLUE.left, GLUE.right] as g, i (i)}
				{@const p = place(g)}
				<circle cx={p[0]} cy={p[1]} r={narrow ? 9 : 6} fill="var(--amber)" stroke="#060912" stroke-width="1.5" filter="url(#glow)" />
			{/each}
		{/if}
		<circle cx={inside[0]} cy={inside[1]} r={narrow ? 10 : 7} fill="var(--rose)" stroke="#060912" stroke-width="1.5" filter="url(#glow)" />
		<circle cx={outside[0]} cy={outside[1]} r={narrow ? 10 : 7} fill="var(--teal)" stroke="#060912" stroke-width="1.5" filter="url(#glow)" />
		{#each pins as p, i (i)}
			<Handle
				x={p[0]}
				y={p[1]}
				r={narrow ? 12 : 8.5}
				label={t(`Pin ${i + 1}: drag it, or use the arrow keys, to stretch the sheet`, `سنجاقِ ${num(i + 1)}: آن را بکشید، یا کلیدهای جهت‌دار را بزنید، تا صفحه کش بیاید`)}
				ondrag={(q) => pull(p, inFrame(q))}
				onkey={(dx, dy) => pull(p, [p[0] + 8 * Math.sign(dx), p[1] + 8 * Math.sign(dy)])}
			/>
		{/each}
	</Svg>
	<div class="panel ui">
		<div class="cols">
			<div class="col">
				<h4>{t('Changes when you stretch', 'با کشیدن عوض می‌شود')}</h4>
				<ul>
					<li>{t('length of the loop', 'طولِ حلقه:')} <b>{pct(lengthOf(loop) / L0)}</b></li>
					<li>{t('area inside it', 'مساحتِ داخلش:')} <b>{torn ? '—' : pct(areaOf(loop) / A0)}</b></li>
					<li>{t('angles, straightness, roundness', 'زاویه‌ها، صاف یا گرد بودنِ خط‌ها')}</li>
				</ul>
			</div>
			<div class="col" aria-live="polite">
				<h4>{t('Survives any stretching', 'هرچه بکشید عوض نمی‌شود')}</h4>
				<ul>
					{#each facts as f, i (i)}
						<li class:ok={f.ok} class:bad={!f.ok}><Mark ok={f.ok} label={f.ok ? t('yes', 'بله') : t('no', 'نه')} /> {f.s}</li>
					{/each}
				</ul>
			</div>
		</div>
		<div class="btns">
			<Segmented
				bind:value={mode}
				onchange={change}
				label={t('What to do to the sheet', 'با صفحه چه کار کنیم')}
				options={[
					{ value: 'stretch', label: t('Only stretch', 'فقط کشیدن') },
					{ value: 'tear', label: t('Tear it', 'پاره کردن') },
					{ value: 'glue', label: t('Glue two points', 'چسباندن دو نقطه') }
				]}
			/>
			<Button variant="subtle" onclick={reset}>{t('Reset', 'از نو')}</Button>
		</div>
	</div>
</div>

<style>
	.rs {
		padding: 0.5rem 0.5rem 0;
	}
	@media (hover: hover) {
		.rs :global(svg.svg) {
			cursor: grab;
		}
		.rs.held :global(svg.svg) {
			cursor: grabbing;
		}
	}
	.panel {
		padding: 0.75rem 1rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
		font-size: 0.83rem;
		color: var(--ink-dim);
	}
	.cols {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: 0.6rem 1.4rem;
	}
	h4 {
		margin: 0 0 0.3rem !important;
		font-size: 0.68rem !important;
	}
	ul {
		margin: 0 !important;
		padding: 0 !important;
		list-style: none;
	}
	li {
		margin: 0.15rem 0 !important;
	}
	li::before {
		display: none !important;
	}
	li b {
		color: var(--gold-bright);
	}
	li.ok {
		color: var(--green);
	}
	li.bad {
		color: var(--rose);
	}
	.btns {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-top: 0.7rem;
	}
</style>
