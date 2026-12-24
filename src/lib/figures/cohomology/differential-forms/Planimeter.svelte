<script lang="ts">
	// Amsler's polar planimeter. The pointer traces the outline of a region; the
	// wheel on the tracer arm rolls by the sideways part of its motion and skids
	// along the rest. The outline is coloured as it is traced: gold where the wheel
	// rolls forwards, rose where it rolls backwards, faint where it only skids.
	// Once round, roll × arm length = area, wherever the pivot stands.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';
	import { clamp, fmtTeX, signedArea, windingNumber, type Vec2 } from './calc';
	import { closedPath, elbow, trace, type Linkage } from './planimeter';
	import { outlines } from './outlines';

	const S = 40; // pixels per centimetre
	const H = 400;
	const N = 1440; // steps once round
	const px = (p: Vec2): Vec2 => [p[0] * S, H - p[1] * S];
	const CIRC = 2; // circumference of the wheel, in centimetres

	let shape = $state('field');
	let s = $state(0.42);
	let O = $state<Vec2>([4, 1.2]);

	const link = $derived<Linkage>({ O, A: 5, L: 5.5, c: 1.5, side: 1 });
	const poly = $derived(outlines[shape].poly());
	const path = $derived(closedPath(poly, N));
	const area = $derived(signedArea(poly));
	const tr = $derived(trace(path, link)!);
	const at = $derived(Math.round(s * N));
	const roll = $derived(tr.roll[at]);
	const done = $derived(at === N);

	const P = $derived(path[at]);
	const E = $derived(elbow(P, link)!);
	const u = $derived<Vec2>([(P[0] - E[0]) / link.L, (P[1] - E[1]) / link.L]);
	const W = $derived<Vec2>([E[0] + link.c * u[0], E[1] + link.c * u[1]]);
	const tilt = $derived((-Math.atan2(u[1], u[0]) * 180) / Math.PI);

	const outline = $derived('M' + poly.map((p) => px(p).map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z');
	const STEP = 8;
	const pieces = $derived.by(() => {
		const out: { d: string; r: number }[] = [];
		for (let i = 0; i < N; i += STEP) {
			const a = px(path[i]);
			const b = px(path[i + STEP / 2]);
			const c = px(path[i + STEP]);
			let r = 0;
			for (let k = 0; k < STEP; k++) r += tr.rate[i + k] / STEP;
			out.push({ d: `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${c[0].toFixed(1)} ${c[1].toFixed(1)}`, r });
		}
		return out;
	});

	function movePivot(q: Vec2) {
		const p: Vec2 = [clamp(q[0], 1.6, 14.6), clamp(q[1], 0.6, 9.4)];
		// the pivot stays beside the region, close enough for the arms to reach all of it
		if (windingNumber(poly, p) !== 0) return;
		if (path.some((c) => { const d = Math.hypot(c[0] - p[0], c[1] - p[1]); return d > 10.35 || d < 0.7; })) return;
		O = p;
	}
	function pick(k: string) {
		shape = k;
		s = 0;
	}
	const o = $derived(px(O));
	const e = $derived(px(E));
	const p = $derived(px(P));
	const w = $derived(px(W));
	const needle = $derived((roll / CIRC) * 2 * Math.PI);

	let width = $state(640);
	const narrow = $derived(width > 0 && width < 520);
	const dial: Vec2 = $derived(narrow ? [98, 62] : [64, 62]);
	const cm = String.raw`\,\mathrm{cm}`;
</script>

<div class="planimeter" bind:clientWidth={width}>
	<Svg
		viewBox={narrow ? '44 6 460 394' : '0 0 640 400'}
		maxHeight={570}
		label={t(
			'A planimeter seen from above: a bar turns about a pivot, a second arm is hinged to it, its far end follows the outline of a region, and a small wheel on that arm rolls as it moves sideways.',
			'پلانی‌متری که از بالا دیده می‌شود: میله‌ای دور یک میخ می‌چرخد، بازوی دومی به آن لولا شده، سرِ آزاد این بازو مرز ناحیه‌ای را دنبال می‌کند، و چرخ کوچکی روی همان بازو با حرکت پهلویی‌اش می‌چرخد.'
		)}
	>
		<defs>
			<clipPath id="plm-wheel"><rect x="-6" y="-15" width="12" height="30" rx="3" /></clipPath>
		</defs>
		{#each Array(17) as _, i (i)}<line x1={i * S} y1="0" x2={i * S} y2={H} class="grid" />{/each}
		{#each Array(11) as _, i (i)}<line x1="0" y1={i * S} x2="640" y2={i * S} class="grid" />{/each}

		<path d={outline} class="region" />
		{#each pieces as q, i (i)}
			{#if (i + 1) * STEP <= at}
				<path d={q.d} class="traced" class:back={q.r < 0} style:--w="{Math.round(18 + 82 * Math.min(1, Math.abs(q.r) * 1.25))}%" />
			{/if}
		{/each}

		<!-- the two arms -->
		<line x1={o[0]} y1={o[1]} x2={e[0]} y2={e[1]} class="bar-edge" />
		<line x1={o[0]} y1={o[1]} x2={e[0]} y2={e[1]} class="bar" />
		<line x1={e[0]} y1={e[1]} x2={p[0]} y2={p[1]} class="bar-edge" />
		<line x1={e[0]} y1={e[1]} x2={p[0]} y2={p[1]} class="bar" />
		<circle cx={e[0]} cy={e[1]} r="7" class="joint" />

		<!-- the wheel, seen from above: its axle runs along the arm -->
		<g transform="translate({w[0].toFixed(2)} {w[1].toFixed(2)}) rotate({tilt.toFixed(2)})">
			<line x1="-13" y1="0" x2="13" y2="0" class="axle" />
			<rect x="-6" y="-15" width="12" height="30" rx="3" class="wheel" />
			<g clip-path="url(#plm-wheel)">
				{#each [-4, -3, -2, -1, 0, 1, 2, 3, 4] as i (i)}
					<!-- the rim we see from above runs against the ground below it -->
					<line x1="-6" x2="6" y1={i * 7 + ((((roll * S) % 7) + 7) % 7)} y2={i * 7 + ((((roll * S) % 7) + 7) % 7)} class="tread" />
				{/each}
			</g>
			<rect x="-6" y="-15" width="12" height="30" rx="3" class="wheel-edge" />
		</g>

		<!-- the pointer -->
		<circle cx={p[0]} cy={p[1]} r="8.5" class="lens" />
		<circle cx={p[0]} cy={p[1]} r="2.6" class="point" />

		<Handle x={o[0]} y={o[1]} r={9} color="var(--violet)" label={t('The pivot', 'میخِ پلانی‌متر')} ondrag={(q) => movePivot([q[0] / S, (H - q[1]) / S])} onkey={(dx, dy) => movePivot([O[0] + 0.1 * dx, O[1] - 0.1 * dy])} />

		<!-- the dial that counts the turns of the wheel -->
		<g transform="translate({dial[0]} {dial[1]})">
			<circle r="38" class="dial" />
			{#each Array(20) as _, i (i)}
				{@const a = (i * Math.PI) / 10}
				<line x1={33 * Math.sin(a)} y1={-33 * Math.cos(a)} x2={(i % 5 ? 29 : 25) * Math.sin(a)} y2={-(i % 5 ? 29 : 25) * Math.cos(a)} class="dtick" />
			{/each}
			<line x1={-7 * Math.sin(needle)} y1={7 * Math.cos(needle)} x2={24 * Math.sin(needle)} y2={-24 * Math.cos(needle)} class="needle" />
			<circle r="3" class="hub" />
		</g>
		<text x={dial[0] + 46} y={dial[1] + 5} class="dlabel" class:big={narrow}>{t('the wheel’s dial', 'عقربهٔ چرخ')}</text>
	</Svg>
	<Controls>
		<Segmented
			value={shape}
			onchange={pick}
			label={t('The region', 'ناحیه')}
			options={[
				{ value: 'field', label: t('A field', 'یک زمین') },
				{ value: 'square', label: t('A 3 × 3 square', 'مربع ۳ در ۳') },
				{ value: 'bay', label: t('A bay', 'یک خلیج') }
			]}
		/>
		<Timeline bind:value={s} duration={9} label={t('Tracing the outline once', 'یک بار پیمودن مرز')} />
	</Controls>
	<div class="readout">
		<div>
			<span class="cap ui gold">{t('Roll of the wheel × length of its arm', 'غلتش چرخ × طول بازویش')}</span>
			<TeX tex={`${fmtTeX(roll, 2)}${cm} \\times ${link.L}${cm} \\approx ${fmtTeX(roll * link.L, 2)}${cm}^2`} />
		</div>
		<div>
			<span class="cap ui teal">{t('Area of the region', 'مساحت ناحیه')}</span>
			<TeX tex={`${fmtTeX(area, 2)}${cm}^2`} />
		</div>
		<p class="note">
			{#if done}
				{t('Once round, and the two numbers agree. The pointer never went inside.', 'یک دور کامل شد و دو عدد برابرند. نوک دستگاه هیچ‌وقت به درون ناحیه نرفت.')}
			{:else if at === 0}
				{t('Send the pointer once round the outline, back to where it starts.', 'نوک دستگاه را یک دور روی مرز بفرستید تا به جای نخست برگردد.')}
			{:else}
				{t('Part-way round, the product means nothing yet: it becomes the area when the outline closes.', 'در میانهٔ راه این حاصل‌ضرب هنوز معنایی ندارد؛ وقتی مرز بسته شود همان مساحت است.')}
			{/if}
		</p>
	</div>
</div>

<style>
	.grid {
		stroke: rgba(116, 169, 255, 0.14);
		stroke-width: 1;
	}
	.region {
		fill: rgba(95, 214, 207, 0.09);
		stroke: rgba(95, 214, 207, 0.6);
		stroke-width: 1.6;
		stroke-linejoin: round;
	}
	.traced {
		fill: none;
		stroke: color-mix(in srgb, var(--gold-bright) var(--w), #26324f);
		stroke-width: 5;
		stroke-linecap: round;
	}
	.traced.back {
		stroke: color-mix(in srgb, var(--rose) var(--w), #26324f);
	}
	.bar-edge {
		stroke: rgba(200, 212, 240, 0.75);
		stroke-width: 8;
		stroke-linecap: round;
	}
	.bar {
		stroke: #1b2440;
		stroke-width: 5.4;
		stroke-linecap: round;
	}
	.joint {
		fill: #1b2440;
		stroke: rgba(220, 228, 248, 0.9);
		stroke-width: 2;
	}
	.axle {
		stroke: rgba(220, 228, 248, 0.9);
		stroke-width: 3;
	}
	.wheel {
		fill: #3a2e17;
	}
	.wheel-edge {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.6;
	}
	.tread {
		stroke: var(--gold-bright);
		stroke-width: 1.5;
	}
	.lens {
		fill: rgba(9, 14, 27, 0.35);
		stroke: rgba(251, 246, 232, 0.9);
		stroke-width: 1.8;
	}
	.point {
		fill: var(--gold-pale);
	}
	.dial {
		fill: rgba(9, 14, 27, 0.8);
		stroke: rgba(242, 208, 143, 0.55);
		stroke-width: 1.4;
	}
	.dtick {
		stroke: rgba(242, 208, 143, 0.6);
		stroke-width: 1.2;
	}
	.needle {
		stroke: var(--gold-bright);
		stroke-width: 2.4;
		stroke-linecap: round;
	}
	.hub {
		fill: var(--gold-pale);
	}
	.dlabel {
		fill: var(--ink-dim);
		font-family: var(--font-ui);
		font-size: 12px;
	}
	.dlabel.big {
		font-size: 15px;
	}
	.readout {
		display: grid;
		grid-template-columns: 1.4fr 1fr;
		gap: 0.6rem 1.4rem;
		padding: 0.85rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		font-size: 1.02rem;
	}
	.readout > div {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.cap {
		font-size: 0.72rem;
		letter-spacing: 0.04em;
	}
	.gold {
		color: var(--gold);
	}
	.teal {
		color: var(--teal);
	}
	.note {
		grid-column: 1 / -1;
		margin: 0;
		font-size: 0.92rem;
		color: var(--ink-dim);
		min-height: 1.5em;
	}
	@media (max-width: 560px) {
		.readout {
			grid-template-columns: 1fr;
		}
		.note {
			min-height: 3.2em;
		}
	}
</style>
