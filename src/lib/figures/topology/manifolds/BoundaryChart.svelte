<script lang="ts">
	// Interior and boundary points of the closed disk, seen through one real chart:
	// (x, y) ↦ (2x, 1 − x² − y²) / (x² + (1 − y)²) takes the closed disk without its
	// top point onto the closed half-plane, the rim onto the edge, and circles to
	// circles. Drag p or q, in the disk or in the half-plane.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { num, t } from '$lib/i18n';
	import { diskChart, diskChartInverse } from './charts';

	type P = [number, number];
	const TAU = 2 * Math.PI;

	let cw = $state(0);
	const narrow = $derived(cw > 0 && cw < 560);
	const uid = $props.id();

	// ── the two pictures ──
	const VW = $derived(narrow ? 340 : 640);
	const VH = $derived(narrow ? 552 : 300);
	const D = $derived(narrow ? { x: 170, y: 142, r: 108 } : { x: 146, y: 158, r: 114 });
	const S = 62; // pixels per unit in the half-plane
	const H = $derived(narrow ? { x: 14, w: 312, top: 304, edge: 512 } : { x: 326, w: 300, top: 44, edge: 258 });
	const smax = $derived((H.w / 2 - 14) / S);
	const hmax = $derived((H.edge - H.top - 18) / S);
	const inDisk = (z: P): P => [D.x + D.r * z[0], D.y - D.r * z[1]];
	const inHalf = (w: P): P => [H.x + H.w / 2 + S * w[0], H.edge - S * w[1]];
	const path = (pts: P[], close = false) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('') + (close ? 'Z' : '');

	// ── the two points ──
	let p = $state<P>([-0.42, 0.12]);
	/** q sits on the rim at this angle */
	let a = $state(-0.42);
	const q = $derived<P>([Math.cos(a), Math.sin(a)]);
	const fp = $derived(diskChart(p[0], p[1]));
	const fq = $derived<P>([diskChart(q[0], q[1])[0], 0]);

	const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
	/** p stays in the open disk, and its image in the picture */
	function moveP(w: P) {
		p = diskChartInverse(clamp(w[0], -smax, smax), clamp(w[1], 0.16, hmax));
	}
	function moveQ(s: number) {
		const z = diskChartInverse(clamp(s, -smax, smax), 0);
		a = Math.atan2(z[1], z[0]);
	}
	const dragPDisk = ([x, y]: P) => {
		let z: P = [(x - D.x) / D.r, (D.y - y) / D.r];
		const n = Math.hypot(...z);
		if (n > 0.93) z = [(z[0] * 0.93) / n, (z[1] * 0.93) / n];
		moveP(diskChart(z[0], z[1]));
	};
	const dragPHalf = ([x, y]: P) => moveP([(x - H.x - H.w / 2) / S, (H.edge - y) / S]);
	const dragQDisk = ([x, y]: P) => {
		const b = Math.atan2(D.y - y, x - D.x);
		// near the missing point the image is out of the picture: go no nearer than its edge
		const s = Math.cos(b) / Math.max(1e-6, 1 - Math.sin(b));
		moveQ(s);
	};
	const dragQHalf = ([x]: P) => moveQ((x - H.x - H.w / 2) / S);

	// ── the neighbourhoods, and their images point by point ──
	const discRound = $derived.by(() => {
		const r = Math.min(0.24, 0.9 * (1 - Math.hypot(...p)));
		return Array.from({ length: 96 }, (_, i): P => [p[0] + r * Math.cos((i * TAU) / 96), p[1] + r * Math.sin((i * TAU) / 96)]);
	});
	const halfRound = $derived.by(() => {
		const r = Math.min(0.3, 0.75 * Math.hypot(q[0], 1 - q[1]));
		// the circle of radius r round q meets the rim at the angles a ± b
		const b = 2 * Math.asin(r / 2);
		const rim: P[] = Array.from({ length: 33 }, (_, i) => [Math.cos(a - b + (i * b) / 16), Math.sin(a - b + (i * b) / 16)]);
		const c0 = Math.atan2(Math.sin(a + b) - q[1], Math.cos(a + b) - q[0]);
		const c1 = Math.atan2(Math.sin(a - b) - q[1], Math.cos(a - b) - q[0]);
		const sweep = (((c1 - c0) % TAU) + TAU) % TAU;
		const arc: P[] = Array.from({ length: 65 }, (_, i) => [q[0] + r * Math.cos(c0 + (i * sweep) / 64), q[1] + r * Math.sin(c0 + (i * sweep) / 64)]);
		return { rim, arc };
	});
	const image = (pts: P[]) => pts.map((z) => inHalf(diskChart(z[0], z[1])));

	// ── a polar grid on the disk, and what the chart makes of it ──
	const grid: P[][] = [
		...[0.25, 0.5, 0.75].map((r) => Array.from({ length: 121 }, (_, i): P => [r * Math.cos((i * TAU) / 120), r * Math.sin((i * TAU) / 120)])),
		...Array.from({ length: 12 }, (_, k) =>
			Array.from({ length: 41 }, (_, i): P => {
				const b = (k * TAU) / 12;
				const r = 0.25 + (0.75 * i) / 40;
				return [r * Math.cos(b), r * Math.sin(b)];
			}).filter(([x, y]) => Math.hypot(x, y - 1) > 0.02)
		)
	];
	const f2 = (x: number) => (x < -0.005 ? '-' : '') + Math.abs(x).toFixed(2);
</script>

{#snippet bead(at: P, label: string, tex: string, color: string, dy: number, ondrag: (q: P) => void, onkey: (dx: number, dy: number) => void)}
	<Handle x={at[0]} y={at[1]} r={8} {color} {label} {ondrag} {onkey} />
	<SvgTeX x={at[0]} y={at[1] + dy} {tex} size={15} {color} w={50} h={20} />
{/snippet}

<div bind:clientWidth={cw}>
	<Svg
		viewBox="0 0 {VW} {VH}"
		maxHeight={narrow ? 600 : 350}
		label={t(
			'A closed disk with an interior point p and a boundary point q, and a chart that flattens the disk without its top point onto the half-plane: the disk around p goes to a disk, and the half-disk at q to a half-disk on the edge',
			'قرصی بسته با نقطهٔ درونی p و نقطهٔ مرزی q، و نقشه‌ای که همهٔ قرص، غیر از بالاترین نقطه‌اش، را روی نیم‌صفحه پهن می‌کند: قرصِ دورِ p باز هم قرص می‌شود و نیم‌قرصِ دورِ q نیم‌قرصی روی لبه'
		)}
	>
		<defs>
			<clipPath id="{uid}-half"><rect x={H.x} y={H.top} width={H.w} height={H.edge - H.top + 1} /></clipPath>
		</defs>

		<!-- the closed disk -->
		<circle cx={D.x} cy={D.y} r={D.r} class="space" />
		{#each grid as line, i (i)}<path d={path(line.map(inDisk))} class="grid" />{/each}
		<path d={path(discRound.map(inDisk), true)} class="nb violet" />
		<path d={path([...halfRound.rim, ...halfRound.arc].map(inDisk), true)} class="nb amber" />
		<circle cx={D.x} cy={D.y} r={D.r} class="rim" />
		<path d={path(halfRound.rim.map(inDisk))} class="part" />
		<circle cx={D.x} cy={D.y - D.r} r="4.6" class="gone" />

		<!-- the half-plane -->
		<rect x={H.x} y={H.top} width={H.w} height={H.edge - H.top} class="space" />
		<g clip-path="url(#{uid}-half)">
			{#each grid as line, i (i)}<path d={path(image(line))} class="grid" />{/each}
			<path d={path(image(discRound), true)} class="nb violet" />
			<path d={path(image([...halfRound.rim, ...halfRound.arc]), true)} class="nb amber" />
		</g>
		<line x1={H.x} y1={H.edge} x2={H.x + H.w} y2={H.edge} class="rim" />
		<path d={path(image(halfRound.rim))} class="part" clip-path="url(#{uid}-half)" />

		<!-- the chart -->
		{#if narrow}
			<path d="M170 258V292" class="map" marker-end="url(#arrow-ivory)" />
			<SvgTeX x={188} y={273} tex={'\\varphi'} size={17} w={24} h={24} />
		{:else}
			<path d="M272 158H316" class="map" marker-end="url(#arrow-ivory)" />
			<SvgTeX x={294} y={143} tex={'\\varphi'} size={17} w={24} h={24} />
		{/if}

		<SvgTeX x={D.x - D.r * 0.82} y={D.y - D.r * 0.86} tex={'D^2'} size={16} color="var(--ink)" w={40} h={24} />
		<SvgTeX x={H.x + 20} y={H.top + 16} tex={'\\mathbb H^2'} size={16} color="var(--ink)" w={40} h={24} />
		<SvgTeX x={H.x + H.w - 24} y={H.edge + 18} tex={'\\partial\\mathbb H^2'} size={14} color="var(--teal)" w={50} h={22} />
		<text x={D.x} y={D.y - D.r - 13} class="gone-label">{t('missing from this chart', 'در این نقشه نیست')}</text>

		{@const keyP = (dx: number, dy: number) => moveP([fp[0] + 0.05 * dx, fp[1] - 0.05 * dy])}
		{@const keyQ = (dx: number) => moveQ(fq[0] + 0.05 * dx)}
		{@render bead(inDisk(p), t('The interior point p', 'نقطهٔ درونی p'), 'p', 'var(--violet)', -20, dragPDisk, keyP)}
		{@render bead(inHalf(fp), t('The image of p', 'جای p در نیم‌صفحه'), '\\varphi(p)', 'var(--violet)', -20, dragPHalf, keyP)}
		{@render bead(
			[inDisk(q)[0], inDisk(q)[1]],
			t('The boundary point q', 'نقطهٔ مرزی q'),
			'q',
			'var(--amber)',
			q[1] > 0.5 ? -20 : 20,
			dragQDisk,
			keyQ
		)}
		{@render bead(inHalf(fq), t('The image of q', 'جای q در نیم‌صفحه'), '\\varphi(q)', 'var(--amber)', 22, dragQHalf, keyQ)}
	</Svg>
	<div class="readout ui" aria-live="polite">
		<span class="p"><TeX tex={`\\varphi(p) = (${f2(fp[0])},\\ ${f2(fp[1])})`} /> <span class="say">{t('above the edge: an interior point', 'بالای لبه: نقطهٔ درونی')}</span></span>
		<span class="q"><TeX tex={`\\varphi(q) = (${f2(fq[0])},\\ 0)`} /> <span class="say">{t('on the edge: a boundary point', 'روی لبه: نقطهٔ مرزی')}</span></span>
	</div>
</div>

<style>
	.space {
		fill: rgba(116, 169, 255, 0.09);
	}
	.grid {
		fill: none;
		stroke: rgba(235, 229, 213, 0.13);
		stroke-width: 1;
	}
	.rim {
		fill: none;
		stroke: var(--teal);
		stroke-width: 2.4;
		filter: url(#glow);
	}
	.part {
		fill: none;
		stroke: var(--amber);
		stroke-width: 3.4;
		stroke-linecap: round;
	}
	.nb {
		stroke-width: 1.4;
	}
	.nb.violet {
		fill: rgba(164, 147, 255, 0.26);
		stroke: var(--violet);
	}
	.nb.amber {
		fill: rgba(244, 181, 95, 0.24);
		stroke: var(--amber);
	}
	.gone {
		fill: #0b1020;
		stroke: var(--ink-dim);
		stroke-width: 1.4;
	}
	text.gone-label {
		fill: var(--ink-dim);
		font-family: var(--font-ui);
		font-size: 11.5px;
		text-anchor: middle;
	}
	.map {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 1.5;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.8rem;
		padding: 0.6rem 1.2rem 0.75rem;
		border-top: 1px solid var(--line-faint);
		font-size: 0.86rem;
	}
	.p {
		color: var(--violet);
	}
	.q {
		color: var(--amber);
	}
	.say {
		margin-inline-start: 0.5rem;
		color: var(--ink-dim);
	}
</style>
