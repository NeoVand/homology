<script lang="ts">
	// Every field has a number (from the sixth film). The path stays where it is, and the boat moves: whenever it crosses the path, the number of turns
	// changes by one. The reader may also pull the path. Then the same question for every point of a page: that is how a computer fills a letter.
	import Handle from '$lib/components/svg/Handle.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { even, pull } from '$lib/figures/prelude/circle/way';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { theme } from '$lib/theme';
	import { apart, around, cuts, fields, letters, path, type Field } from './fields';
	import { pathD, type Pt } from './geom';

	let view = $state<'path' | 'letter'>('path');
	let W = $state(640);
	const narrow = $derived(W < 560);

	// ── the path, in the coordinates of the film
	const FIRST = path();
	let curve = $state.raw<Pt[]>(FIRST);
	let boat = $state<Pt>([238, 330]);
	let every = $state(false);
	const BOX = [120, 56, 1040, 684] as const;
	const n = $derived(around([curve], boat[0], boat[1]));

	// ── the letter
	let which = $state('g');
	let probe = $state<Pt>([0, 0]);
	let ink = $state(false);
	const shape = $derived.by(() => {
		const C = letters[which];
		const all = C.flat();
		const [x0, x1] = [Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0]))];
		const [y0, y1] = [Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[1]))];
		const s = 540 / (y1 - y0);
		// (upright on the screen, and in the middle of the same frame as the path)
		return C.map((c) => c.map((p): Pt => [580 + (p[0] - (x0 + x1) / 2) * s, 370 - (p[1] - (y0 + y1) / 2) * s]));
	});
	const HOME: Record<string, Pt> = { a: [528, 490], g: [470, 240], B: [604, 231], '&': [485, 209] };
	$effect(() => {
		probe = HOME[which];
	});
	const m = $derived(Math.abs(around(shape, probe[0], probe[1])));

	const H = $derived((BOX[3] - BOX[1]) * (narrow ? (W - 8) / (BOX[2] - BOX[0]) : Math.min(0.62, W / 1180)));
	const k = $derived(H / (BOX[3] - BOX[1]));
	const place = (x: number, y: number): Pt => [W / 2 + (x - (BOX[0] + BOX[2]) / 2) * k, (y - BOX[1]) * k];
	const back = (x: number, y: number): Pt => [(x - W / 2) / k + (BOX[0] + BOX[2]) / 2, y / k + BOX[1]];
	const drawn = $derived((view === 'path' ? [curve] : shape).map((c) => c.map((p) => place(p[0], p[1]))));
	const d = $derived(drawn.map((c) => pathD(c, true, 2)).join(''));
	/** a number with a minus sign is wider than high: it looks for a place where both ends keep clear of the lines */
	function wide(f: Field): Field {
		if (f.n >= 0) return f;
		let [at, far] = [f.at, 0];
		for (let dx = -12; dx <= 12; dx += 3)
			for (let dy = -12; dy <= 12; dy += 3) {
				const [x, y] = [f.at[0] + dx / k, f.at[1] + dy / k];
				const e = Math.min(...[-9, 9].flatMap((a) => [-5, 5].map((b) => (around([curve], x + a / k, y + b / k) === f.n ? apart([curve], x + a / k, y + b / k) : 0))));
				if (e > far) [at, far] = [[x, y], e];
			}
		return { ...f, at };
	}
	const labels = $derived(view === 'path' && every ? fields([curve], [...BOX] as [number, number, number, number], 14).filter((f) => f.room * k > (f.n ? 7 : 24)).map(wide) : []);
	/** the number stands beside the boat, in the same field and away from the lines; if there is no room, only the line below says it */
	const beside = $derived.by(() => {
		const [x, y] = view === 'path' ? boat : probe;
		const C = view === 'path' ? [curve] : shape;
		let [best, far] = [null as Pt | null, 11];
		for (let i = 0; i < 12; i++) {
			const a = (Math.PI * 2 * i) / 12 - Math.PI / 2;
			const q: Pt = [x + (34 / k) * Math.cos(a), y + (31 / k) * Math.sin(a)];
			const [sx, sy] = place(...q);
			if (sx < 14 || sx > W - 14 || sy < 14 || sy > H - 14) continue;
			if (around(C, ...q) !== around(C, x, y)) continue;
			// (above the boat, if there is as good as no difference)
			const e = Math.min(apart(C, ...q) * k, 16) - 0.02 * i;
			if (e > far) [best, far] = [q, e];
		}
		return best && place(best[0], best[1]);
	});

	// the fields in the colours of their numbers, row by row, so that their edges lie exactly under the lines
	let canvas = $state<HTMLCanvasElement>();
	type C3 = [number, number, number];
	const TONES: Record<number, [night: C3, day: C3]> = { 1: [[52, 104, 214], [96, 146, 232]], 2: [[116, 78, 214], [150, 122, 232]], 3: [[214, 76, 138], [226, 110, 160]], '-1': [[34, 150, 140], [60, 172, 160]] };
	const tone = (v: number): C3 => (TONES[Math.max(-1, Math.min(3, v))] ?? TONES[-1])[theme.day ? 1 : 0];
	$effect(() => {
		if (!canvas || !W) return;
		const dpr = window.devicePixelRatio || 1;
		const [w, h] = [Math.round(W * dpr), Math.round(H * dpr)];
		if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
		const g = canvas.getContext('2d')!;
		g.clearRect(0, 0, w, h);
		if (view === 'letter') return;
		const lines = drawn;
		for (let y = 0; y < h; y++) {
			const row = cuts(lines, (y + 0.5) / dpr);
			let v = 0;
			for (let i = 0; i + 1 < row.length; i++) {
				v += row[i][1];
				if (!v) continue;
				g.fillStyle = `rgba(${tone(v)}, ${every ? 0.62 : v === n ? 0.62 : 0.12})`;
				g.fillRect(row[i][0] * dpr, y, (row[i + 1][0] - row[i][0]) * dpr, 1);
			}
		}
	});

	let svg = $state<SVGSVGElement>();
	const under = (e: PointerEvent): Pt => {
		const b = svg!.getBoundingClientRect();
		return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H];
	};
	let held: { i: number; from: Pt; base: Pt[] } | null = null;
	let hot = $state(false);
	const nearest = (q: Pt, reach: number) => {
		let [i, e] = [-1, reach];
		drawn[0].forEach((p, j) => {
			const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
			if (l < e) [i, e] = [j, l];
		});
		return i;
	};
	function grab(e: PointerEvent) {
		if (view !== 'path' || e.button) return;
		const q = under(e);
		const i = nearest(q, e.pointerType === 'mouse' ? 14 : 22);
		if (i < 0) return;
		e.preventDefault();
		held = { i, from: q, base: curve };
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (view !== 'path') return;
		const q = under(e);
		if (!held) {
			if (e.pointerType === 'mouse') hot = nearest(q, 14) >= 0;
			return;
		}
		const p = held.base[held.i];
		const [x, y] = [Math.min(BOX[2] - 14, Math.max(BOX[0] + 14, p[0] + (q[0] - held.from[0]) / k)), Math.min(BOX[3] - 14, Math.max(BOX[1] + 14, p[1] + (q[1] - held.from[1]) / k))];
		curve = pull(held.base, held.i, [x - p[0], y - p[1]], 120);
	}
	function up() {
		if (held) curve = even(curve);
		held = null;
	}
	/** a finger on the line pulls it, anywhere else it scrolls the page */
	function listen(el: SVGSVGElement) {
		const f = (e: TouchEvent) => {
			const b = el.getBoundingClientRect();
			const c = e.touches[0];
			if (view === 'path' && e.touches.length === 1 && nearest([((c.clientX - b.left) / b.width) * W, ((c.clientY - b.top) / b.height) * H], 22) >= 0) e.preventDefault();
		};
		el.addEventListener('touchstart', f, { passive: false });
		return () => el.removeEventListener('touchstart', f);
	}
	$effect(() => (svg ? listen(svg) : undefined));
	const inside = ([x, y]: Pt): Pt => [Math.min(BOX[2] - 22, Math.max(BOX[0] + 22, x)), Math.min(BOX[3] - 22, Math.max(BOX[1] + 22, y))];

	const sign = (v: number) => String(v).replace('-', '−');
	const eq = $derived(view === 'path' ? `\\(${n}\\)` : `\\(${m}\\)`);
	const sub = $derived.by(() => {
		if (view === 'letter') return m ? t('The outline goes round this point: it turns into ink.', 'این خط دورِ این نقطه می‌گردد: پس نقطه رنگی می‌شود.') : t('The outline does not go round this point: it stays paper.', 'این خط دورِ این نقطه نمی‌گردد: پس کاغذ سفید می‌ماند.');
		if (!n) return t('From here the lamp only swings to and fro. All in all it does not turn.', 'از اینجا چراغ فقط این‌ور و آن‌ور می‌رود. روی هم هیچ دوری نمی‌زند.');
		const a = Math.abs(n);
		return n > 0
			? t(`Whoever sits here and follows the walker turns ${a === 1 ? 'once' : a === 2 ? 'twice' : `${a} times`} round, anticlockwise.`, `هر کس اینجا بنشیند و رهگذر را دنبال کند، ${num(a)} دور می‌زند، پادساعتگرد.`)
			: t(`Whoever sits here and follows the walker turns ${a === 1 ? 'once' : a === 2 ? 'twice' : `${a} times`} round, clockwise.`, `هر کس اینجا بنشیند و رهگذر را دنبال کند، ${num(a)} دور می‌زند، ساعتگرد.`);
	});
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<canvas bind:this={canvas} style="width:{W}px;height:{H}px" aria-hidden="true"></canvas>
	<Svg bind:svg viewBox="0 0 {W} {H}" maxHeight={H} label={view === 'path' ? t('A path that crosses itself, and a boat that can be moved from field to field', 'راهی که خودش را قطع می‌کند و قایقی که از ناحیه‌ای به ناحیهٔ دیگر می‌رود') : t('The outline of a letter, and a point that asks how often the outline goes round it', 'خطِ دورِ یک حرف، و نقطه‌ای که می‌پرسد این خط چند بار دورش می‌گردد')}>
		<g role="presentation" onpointerdown={grab} onpointermove={move} onpointerup={up} onpointercancel={up} onpointerleave={() => (hot = false)} style="cursor:{hot ? 'grab' : 'default'}">
			<rect width={W} height={H} fill="transparent" />
			<!-- (here the browser does the asking itself: “nonzero” is its name for our rule) -->
			{#if view === 'letter' && ink}<path {d} class="ink" fill-rule="nonzero" />{/if}
			<path {d} class="line" class:hot class:thin={view === 'letter'} class:gone={view === 'letter' && ink} />
		</g>
		{#each labels as f (f.at.join())}
			{@const [x, y] = place(...f.at)}
			{#if Math.hypot(x - place(...boat)[0], y - place(...boat)[1]) > 46}<text {x} {y} dy="0.34em" class="n" style="font-size:{Math.max(13, Math.min(26, 1.3 * f.room * k))}px">{sign(f.n)}</text>{/if}
		{/each}
		{#if beside && !(view === 'letter' && ink)}<text x={beside[0]} y={beside[1]} dy="0.34em" class="n here">{sign(view === 'path' ? n : m)}</text>{/if}
		{#if view === 'path'}
			{@const [bx, by] = place(...boat)}
			<g transform="translate({bx} {by}) scale({narrow ? 0.72 : 1})" class="boat">
				<path d="M -17 -6.5 C -6 -10 8 -8.5 19 0 C 8 8.5 -6 10 -17 6.5 Z" class="hull" />
				<path d="M -14.5 -4.6 C -5 -7.2 6 -6 13.6 0 C 6 6 -5 7.2 -14.5 4.6 Z" class="deck" />
				<path d="M -8 -6.4 V 6.4 M 3 -6 V 6" class="seat" />
				<circle r="3.4" class="lamp" />
			</g>
			<Handle x={bx} y={by} r={0.1} label={t('the boat; drag it, or use the arrow keys', 'قایق؛ بکشیدش یا کلیدهای جهت را بزنید')} valuetext={String(n)} ondrag={(p) => (boat = inside(back(...p)))} onkey={(a, b) => (boat = inside([boat[0] + 14 * Math.sign(a), boat[1] + 14 * Math.sign(b)]))} />
		{:else}
			{@const [px, py] = place(...probe)}
			<circle cx={px} cy={py} r="9.5" class="under" />
			<Handle x={px} y={py} r={7} color="var(--teal)" label={t('the point that asks; drag it, or use the arrow keys', 'نقطه‌ای که می‌پرسد؛ بکشیدش یا کلیدهای جهت را بزنید')} valuetext={String(m)} ondrag={(p) => (probe = inside(back(...p)))} onkey={(a, b) => (probe = inside([probe[0] + 14 * Math.sign(a), probe[1] + 14 * Math.sign(b)]))} />
		{/if}
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={view}
		label={t('What to ask about', 'دربارهٔ چه')}
		options={[
			{ value: 'path', label: t('A path', 'یک راه') },
			{ value: 'letter', label: t('A letter', 'یک حرف') }
		]}
	/>
	{#if view === 'path'}
		<Toggle bind:checked={every} label={t('Every field', 'همهٔ ناحیه‌ها')} />
		{#if curve !== FIRST}<Button onclick={() => (curve = FIRST)}>{t('The first path', 'همان راهِ اول')}</Button>{/if}
	{:else}
		<Segmented bind:value={which} label={t('Letter', 'حرف')} options={Object.keys(letters).map((l) => ({ value: l, label: l }))} />
		<Toggle bind:checked={ink} label={t('Ask every point', 'از همهٔ نقطه‌ها بپرسید')} />
	{/if}
</Controls>

<style>
	.pic {
		direction: ltr;
		position: relative;
		margin: 0.8rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	canvas {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.pic :global(svg) {
		position: relative;
	}
	.line {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 3;
		stroke-linejoin: round;
	}
	.line.hot {
		stroke-width: 4;
	}
	.line.thin {
		stroke-width: 2.2;
	}
	.ink {
		fill: var(--day, #20294c) var(--night, #f1dcab);
	}
	.line.gone {
		opacity: 0;
	}
	.under {
		fill: var(--panel-solid);
	}
	.n {
		font-family: 'KaTeX_Main', serif;
		text-anchor: middle;
		fill: var(--ink-bright);
		pointer-events: none;
	}
	.n.here {
		font-size: 27px;
	}
	.boat {
		pointer-events: none;
	}
	.hull {
		fill: var(--day, #6f4a22) var(--night, #8a6236);
		stroke: var(--panel-solid);
		stroke-width: 1.2;
	}
	.deck {
		fill: var(--day, #c89b62) var(--night, #54381f);
	}
	.seat {
		stroke: var(--day, #6f4a22) var(--night, #a77a48);
		stroke-width: 2;
	}
	.lamp {
		fill: var(--day, #fff0b8) var(--night, #ffe39a);
		stroke: var(--gold);
		stroke-width: 1.4;
	}
	.readout {
		text-align: center;
		padding: 0.3rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.4rem;
		color: var(--ink-bright);
	}
	.sub {
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
		min-height: 1.6em;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.3em;
		}
	}
</style>
