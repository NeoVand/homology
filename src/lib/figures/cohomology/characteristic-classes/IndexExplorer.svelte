<script lang="ts">
	// Figure: indices of zeros of a planar vector field. The background colour
	// shows the direction of the field (one colour per direction), so around a
	// zero of index k the colours cycle |k| times. A dial in the corner shows which
	// colour is which direction, and records how far the arrow has turned. A draggable
	// test loop reports its winding number: the sum of the indices of the zeros inside it.
	import { both, theme } from '$lib/theme';
	import { onMount } from 'svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { circleLoop, fieldAt, indexOf, windingAlong, type Zero, type ZeroKind } from './fields';
	import { svgPoint } from '../sheaves/svgutil';
	import { t } from '$lib/i18n';
	import { dec } from './say';

	type Mode = 'gallery' | 'play';
	let mode = $state<Mode>('gallery');
	let kind = $state<ZeroKind>('source');
	let zs = $state<Zero[]>([
		{ x: -1.7, y: 0.5, kind: 'source' },
		{ x: 0.3, y: -0.6, kind: 'saddle' },
		{ x: 2.0, y: 0.7, kind: 'centre' }
	]);
	let loop = $state({ x: -0.6, y: 0, r: 1.55 });
	let walk = $state(0.3);

	// a phone sees a narrower piece of the plane, at a size where the numbers can be read
	let width = $state(700);
	const narrow = $derived(width < 480);
	const W = $derived(narrow ? 420 : 640);
	const H = 400;
	const S = 80; // pixels per unit
	const toX = (x: number) => W / 2 + x * S;
	const toY = (y: number) => H / 2 - y * S;
	const fromX = (px: number) => (px - W / 2) / S;
	const fromY = (py: number) => (H / 2 - py) / S;

	const zeros = $derived<Zero[]>(mode === 'gallery' ? [{ x: 0, y: 0, kind }] : zs);
	const L = $derived(mode === 'gallery' ? { x: 0, y: 0, r: 1.6 } : loop);

	// cyclic palette through the book's colours: direction angle → colour
	const stops = ['#f2d08f', '#f28db6', '#a493ff', '#74a9ff', '#5fd6cf', '#84d9a2'].map((h) => [
		parseInt(h.slice(1, 3), 16),
		parseInt(h.slice(3, 5), 16),
		parseInt(h.slice(5, 7), 16)
	]);
	function colourOf(theta: number, dim = 1): [number, number, number] {
		const at = (((theta / (2 * Math.PI)) % 1 + 1) % 1) * stops.length;
		const i = Math.floor(at);
		const f = at - i;
		const a = stops[i % stops.length];
		const b = stops[(i + 1) % stops.length];
		return [0, 1, 2].map((k) => (a[k] + (b[k] - a[k]) * f) * dim) as [number, number, number];
	}
	const css = (c: [number, number, number]) => both(`rgb(${c.map((v) => Math.round(v)).join(',')})`);

	// background image of directions
	let bg = $state('');
	let cnv: HTMLCanvasElement | null = null;
	function paint() {
		if (typeof document === 'undefined') return;
		const w = W / 4;
		const h = H / 4;
		cnv ??= document.createElement('canvas');
		cnv.width = w;
		cnv.height = h;
		const ctx = cnv.getContext('2d');
		if (!ctx) return;
		const img = ctx.createImageData(w, h);
		for (let j = 0; j < h; j++)
			for (let i = 0; i < w; i++) {
				const x = fromX(((i + 0.5) / w) * W);
				const y = fromY(((j + 0.5) / h) * H);
				const [vx, vy] = fieldAt(zeros, x, y);
				const a = Math.atan2(vy, vx);
				// by night the colours are dimmed towards the dark, by day washed onto the paper
				const c = theme.day ? colourOf(a).map((v, i) => 0.46 * v + 0.54 * [255, 251, 243][i]) : colourOf(a, 0.42);
				const k = 4 * (j * w + i);
				img.data[k] = c[0];
				img.data[k + 1] = c[1];
				img.data[k + 2] = c[2];
				img.data[k + 3] = 255;
			}
		ctx.putImageData(img, 0, 0);
		bg = cnv.toDataURL();
	}
	let raf = 0;
	$effect(() => {
		void W;
		void theme.day;
		void zeros.map((z) => z.x + z.y);
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(paint);
	});
	onMount(() => {
		paint();
		return () => cancelAnimationFrame(raf);
	});

	// a grid of small arrows, well under the distance between neighbours; none under the loop or under a
	// zero, where they would only tangle with what is drawn there
	const arrows = $derived.by(() => {
		let d = '';
		const nx = narrow ? 18 : 28;
		const ny = 17;
		for (let j = 0; j < ny; j++)
			for (let i = 0; i < nx; i++) {
				const px = ((i + 0.5) / nx) * W;
				const py = ((j + 0.5) / ny) * H;
				if (Math.abs(Math.hypot(px - toX(L.x), py - toY(L.y)) - L.r * S) < 13) continue;
				if (zeros.some((z) => Math.hypot(px - toX(z.x), py - toY(z.y)) < 20)) continue;
				const [vx, vy] = fieldAt(zeros, fromX(px), fromY(py));
				const m = Math.hypot(vx, vy);
				if (m < 1e-9) continue;
				const ux = vx / m;
				const uy = -vy / m; // screen y is down
				const len = 11;
				const x0 = px - (ux * len) / 2;
				const y0 = py - (uy * len) / 2;
				const x1 = px + (ux * len) / 2;
				const y1 = py + (uy * len) / 2;
				const hx = -uy * 2.5;
				const hy = ux * 2.5;
				d += `M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`;
				d += `M${(x1 - ux * 3.8 + hx).toFixed(1)} ${(y1 - uy * 3.8 + hy).toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}L${(x1 - ux * 3.8 - hx).toFixed(1)} ${(y1 - uy * 3.8 - hy).toFixed(1)}`;
			}
		return d;
	});

	const angleAt = (x: number, y: number) => {
		const [a, b] = fieldAt(zeros, x, y);
		return Math.atan2(b, a);
	};
	const loopWinding = $derived(Math.round(windingAlong(angleAt, circleLoop(L.x, L.y, L.r, 720))));
	const total = $derived(zeros.reduce((s, z) => s + indexOf[z.kind], 0));

	// little arrows along the loop
	const loopArrows = $derived.by(() =>
		Array.from({ length: 28 }, (_, k) => {
			const s = (2 * Math.PI * k) / 28;
			const x = L.x + L.r * Math.cos(s);
			const y = L.y + L.r * Math.sin(s);
			const a = angleAt(x, y);
			return { x: toX(x), y: toY(y), a, c: css(colourOf(a)) };
		})
	);

	// the walker (gallery mode): accumulated turning so far
	const walker = $derived.by(() => {
		const n = 400;
		const steps = Math.round(walk * n);
		const pts: [number, number][] = [];
		for (let k = 0; k <= steps; k++) {
			const s = (2 * Math.PI * k) / n;
			pts.push([L.x + L.r * Math.cos(s), L.y + L.r * Math.sin(s)]);
		}
		let acc = 0;
		let prev = angleAt(pts[0][0], pts[0][1]);
		for (let k = 1; k < pts.length; k++) {
			const a = angleAt(pts[k][0], pts[k][1]);
			let d = a - prev;
			while (d > Math.PI) d -= 2 * Math.PI;
			while (d < -Math.PI) d += 2 * Math.PI;
			acc += d;
			prev = a;
		}
		const last = pts[pts.length - 1];
		return { x: toX(last[0]), y: toY(last[1]), a: prev, start: prev - acc, turns: acc / (2 * Math.PI) };
	});

	// ── the dial: a wheel of directions, the arrow, and a spiral of the turning so far ──
	const wheel = Array.from({ length: 48 }, (_, k) => {
		const a0 = (2 * Math.PI * (k - 0.52)) / 48;
		const a1 = (2 * Math.PI * (k + 0.52)) / 48;
		const at = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(2)} ${(-r * Math.sin(a)).toFixed(2)}`;
		return { d: `M${at(34, a0)}A34 34 0 0 0 ${at(34, a1)}`, c: css(colourOf((2 * Math.PI * k) / 48)) };
	});
	const spiral = $derived.by(() => {
		const all = 2 * Math.PI * walker.turns;
		const n = Math.max(2, Math.ceil(Math.abs(all) * 12));
		let d = '';
		for (let k = 0; k <= n; k++) {
			const a = walker.start + (all * k) / n;
			const r = 9 + (15 * Math.abs((all * k) / n)) / (4 * Math.PI);
			d += `${k ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(2)} ${(-r * Math.sin(a)).toFixed(2)}`;
		}
		return d;
	});
	// a loop that runs through a zero has no winding number
	const through = $derived(mode === 'play' && zs.some((z) => Math.abs(Math.hypot(z.x - loop.x, z.y - loop.y) - loop.r) < 0.05));

	// dragging
	let svgEl = $state<SVGSVGElement>();
	let drag: { kind: 'zero' | 'loop' | 'radius'; i: number; dx: number; dy: number } | null = null;
	function start(kindOf: 'zero' | 'loop' | 'radius', i: number, e: PointerEvent) {
		if (!svgEl) return;
		e.preventDefault();
		(e.currentTarget as Element).setPointerCapture?.(e.pointerId);
		const p = svgPoint(svgEl, e);
		const ox = kindOf === 'zero' ? toX(zs[i].x) : toX(loop.x);
		const oy = kindOf === 'zero' ? toY(zs[i].y) : toY(loop.y);
		drag = { kind: kindOf, i, dx: ox - p.x, dy: oy - p.y };
	}
	function move(e: PointerEvent) {
		if (!drag || !svgEl) return;
		const p = svgPoint(svgEl, e);
		const half = W / (2 * S) - 0.2;
		const cx = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
		if (drag.kind === 'zero') {
			zs[drag.i] = { ...zs[drag.i], x: cx(fromX(p.x + drag.dx), -half, half), y: cx(fromY(p.y + drag.dy), -2.3, 2.3) };
		} else if (drag.kind === 'loop') {
			loop = { ...loop, x: cx(fromX(p.x + drag.dx), -half + 0.2, half - 0.2), y: cx(fromY(p.y + drag.dy), -2.2, 2.2) };
		} else {
			loop = { ...loop, r: cx(Math.hypot(fromX(p.x) - loop.x, fromY(p.y) - loop.y), 0.3, 3.4) };
		}
	}
	function end() {
		drag = null;
	}
	function add(k: ZeroKind) {
		if (zs.length >= 8) return;
		const spots = [
			[2.6, -1.4],
			[-2.8, -1.3],
			[-0.6, 1.6],
			[1.2, 1.7],
			[-3.0, 1.5],
			[3.1, 1.6]
		];
		const s = spots[zs.length % spots.length];
		const half = W / (2 * S) - 0.3;
		zs = [...zs, { x: Math.max(-half, Math.min(half, s[0])), y: s[1], kind: k }];
	}
	const zeroColour: Record<ZeroKind, string> = {
		source: 'var(--gold-bright)',
		sink: 'var(--gold-bright)',
		centre: 'var(--gold-bright)',
		saddle: 'var(--teal)',
		dipole: 'var(--rose)',
		monkey: 'var(--blue)'
	};
	const sgn = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
</script>

<div class="wrap" bind:clientWidth={width}>
	<Svg
		bind:svg={svgEl}
		viewBox="0 0 {W} {H}"
		maxHeight={460}
		label={t(
			'A vector field in the plane, coloured by direction, with its zeros marked by their indices and a test loop whose winding number is shown.',
			'یک میدان برداری در صفحه که هر جهتش یک رنگ دارد. شاخصِ هر صفر کنارش نوشته شده، و عدد پیچشِ یک حلقهٔ آزمایشی هم نشان داده می‌شود.'
		)}
		onpointermove={move}
		onpointerup={end}
		onpointerleave={end}
	>
		{#if bg}<image href={bg} x="0" y="0" width={W} height={H} preserveAspectRatio="none" />{/if}
		<path d={arrows} stroke="rgba(251,246,232,0.66)" stroke-width="1.25" fill="none" stroke-linecap="round" stroke-linejoin="round" />

		<!-- the test loop -->
		<circle cx={toX(L.x)} cy={toY(L.y)} r={L.r * S} fill="none" stroke="#fff6dc" stroke-width="2" stroke-dasharray="6 5" opacity="0.9" />
		{#each loopArrows as a, k (k)}
			<g transform="translate({a.x} {a.y}) rotate({(-a.a * 180) / Math.PI})">
				<line x1="-7.5" y1="0" x2="7.5" y2="0" stroke={a.c} stroke-width="2.5" stroke-linecap="round" />
				<path d="M3.6 -3.8 L8 0 L3.6 3.8" fill="none" stroke={a.c} stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
			</g>
		{/each}
		{#if mode === 'play'}
			<circle cx={toX(loop.x)} cy={toY(loop.y)} r="9" class="handle" role="button" tabindex="-1" aria-label={t('Move the loop', 'جابه‌جا کردن حلقه')} onpointerdown={(e) => start('loop', 0, e)} />
			<circle cx={toX(loop.x) + loop.r * S} cy={toY(loop.y)} r="9" class="handle r" role="button" tabindex="-1" aria-label={t('Resize the loop', 'بزرگ و کوچک کردن حلقه')} onpointerdown={(e) => start('radius', 0, e)} />
		{:else}
			<!-- the walker -->
			<g transform="translate({walker.x} {walker.y})">
				<circle r="7" fill="#fff6dc" />
				<g transform="rotate({(-walker.a * 180) / Math.PI})">
					<line x1="0" y1="0" x2="34" y2="0" stroke="#fff6dc" stroke-width="3.4" stroke-linecap="round" />
					<path d="M26 -7 L35 0 L26 7" fill="none" stroke="#fff6dc" stroke-width="3.2" stroke-linejoin="round" />
				</g>
			</g>
		{/if}

		<!-- zeros -->
		{#each zeros as z, i (i)}
			<g transform="translate({toX(z.x)} {toY(z.y)})">
				{#if mode === 'play'}
					<circle r="24" fill="transparent" class="hit" role="button" tabindex="-1" aria-label={t('Move this zero', 'جابه‌جا کردن این صفر')} onpointerdown={(e) => start('zero', i, e)} />
				{/if}
				<circle r="14" fill="rgba(6,10,20,0.85)" stroke={zeroColour[z.kind]} stroke-width="2.4" pointer-events="none" />
				<text dy="0.36em" text-anchor="middle" class="idx" fill={zeroColour[z.kind]} pointer-events="none">{sgn(indexOf[z.kind])}</text>
			</g>
		{/each}

		<!-- the dial -->
		<g transform="translate({W - 52} 52)" pointer-events="none">
			<circle r="42" fill="rgba(6,10,20,0.86)" stroke="rgba(255,246,220,0.18)" />
			{#each wheel as w, k (k)}
				<path d={w.d} fill="none" stroke={w.c} stroke-width="6" />
			{/each}
			{#if mode === 'gallery'}
				<path d={spiral} fill="none" stroke={walker.turns < 0 ? 'var(--teal)' : 'var(--gold-bright)'} stroke-width="2.2" stroke-linecap="round" />
				<g transform="rotate({(-walker.a * 180) / Math.PI})">
					<line x1="0" y1="0" x2="26" y2="0" stroke="#fff6dc" stroke-width="2.6" stroke-linecap="round" />
					<path d="M20.5 -5 L27 0 L20.5 5" fill="none" stroke="#fff6dc" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
				</g>
				<circle r="2.6" fill="#fff6dc" />
			{/if}
		</g>
	</Svg>

	<div class="readout ui" aria-live="polite">
		{#if mode === 'gallery'}
			<div>
				{t('As you walk around the loop, the arrow of the field has turned', 'تا اینجای حلقه، پیکانِ میدان')}
				<strong class="tx">{dec(walker.turns)}</strong>
				{t('times so far. A whole walk gives the index,', 'دور چرخیده است. حلقه را که تا آخر بروید شاخص به دست می‌آید:')}
				<TeX tex={`\\operatorname{ind} = ${loopWinding}`} />.
			</div>
		{:else}
			<div>
				{#if through}
					{t('The loop runs through a zero, where the field has no direction. Move one of them a little.', 'حلقه از روی یک صفر رد می‌شود و میدان آنجا جهتی ندارد. یکی‌شان را کمی جابه‌جا کنید.')}
				{:else}
					{t('The winding number of the loop is', 'عدد پیچش حلقه')}
					<TeX tex={String(loopWinding)} />{t(
						', the sum of the indices of the zeros inside it.',
						' است: جمعِ شاخص‌های صفرهای داخلش.'
					)}
				{/if}
			</div>
			<div>{t('All zeros together:', 'همهٔ صفرها با هم:')} <TeX tex={`\\textstyle\\sum \\operatorname{ind} = ${total}`} /></div>
			<div class="sphere">
				{#if total === 2}
					{t(
						'On a sphere (the plane plus one point at infinity) the field need not vanish at ∞, and the total is already',
						'روی کره (صفحه به‌علاوهٔ یک نقطه در بی‌نهایت) لازم نیست میدان در ∞ صفر شود و جمع از همین حالا می‌شود'
					)}
					<TeX tex={'2 = \\chi(S^2)'} />.
				{:else}
					{t(
						'On a sphere (the plane plus one point at infinity) the field has one more zero, at ∞, of index',
						'روی کره (صفحه به‌علاوهٔ یک نقطه در بی‌نهایت) میدان یک صفرِ دیگر هم در ∞ دارد، با شاخصِ'
					)}
					<TeX tex={`2 - ${total < 0 ? `(${total})` : total} = ${2 - total}`} />{t(', so the total is', '؛ پس جمع، هر کاری که بکنید،')}
					<TeX tex={'2 = \\chi(S^2)'} />
					{t('whatever you do.', 'است.')}
				{/if}
			</div>
		{/if}
	</div>

	<Controls>
		<Segmented
			bind:value={mode}
			options={[
				{ value: 'gallery', label: t('One zero', 'یک صفر') },
				{ value: 'play', label: t('Playground', 'زمین بازی') }
			]}
			label={t('Mode', 'حالت')}
		/>
		{#if mode === 'gallery'}
			<Segmented
				bind:value={kind}
				options={[
					{ value: 'source', label: t('Source', 'چشمه') },
					{ value: 'sink', label: t('Sink', 'چاه') },
					{ value: 'centre', label: t('Centre', 'مرکز') },
					{ value: 'saddle', label: t('Saddle', 'زین') },
					{ value: 'dipole', label: t('Dipole', 'دوقطبی') },
					{ value: 'monkey', label: t('Monkey saddle', 'زینِ میمون') }
				]}
				label={t('Kind of zero', 'نوع صفر')}
			/>
			<Timeline bind:value={walk} duration={4} from={t('start', 'شروع')} to={t('once around', 'یک دور کامل')} label={t('Walking around the loop', 'یک دور راه رفتن روی حلقه')} />
		{:else}
			<span class="add">{t('Add a zero of index', 'یک صفر اضافه کنید با شاخصِ')}</span>
			{#each [['source', '+1'], ['saddle', '−1'], ['dipole', '+2'], ['monkey', '−2']] as [k, name] (k)}
				<Button onclick={() => add(k as ZeroKind)} disabled={zs.length >= 8}><span dir="ltr">{name}</span></Button>
			{/each}
			<Button onclick={() => (zs = zs.slice(0, -1))} disabled={zs.length === 0}>{t('Remove last', 'آخری را بردار')}</Button>
		{/if}
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.5rem;
	}
	.handle {
		fill: #fff6dc;
		stroke: rgba(6, 10, 20, 0.8);
		stroke-width: 2;
		cursor: grab;
		touch-action: none;
	}
	.handle.r {
		fill: var(--gold);
	}
	.hit {
		cursor: grab;
		touch-action: none;
	}
	.idx {
		font-family: var(--font-ui);
		font-size: 11.5px;
		font-weight: 700;
	}
	.readout {
		display: grid;
		gap: 0.35rem;
		padding: 0.5rem 1.2rem 0.7rem;
		font-size: 0.84rem;
		color: var(--ink);
		line-height: 1.5;
	}
	.tx {
		color: var(--gold-bright);
	}
	.sphere {
		color: var(--ink-dim);
	}
	.add {
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
</style>
