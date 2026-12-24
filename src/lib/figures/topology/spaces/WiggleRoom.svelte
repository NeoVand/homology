<script lang="ts">
	// Wiggle room: drag a point around a region of the plane; the largest ball
	// (in the chosen way of measuring distance) that fits inside the region is
	// drawn. On an edge that belongs to the region no ball fits: a small one is
	// shown, with the part that sticks out in rose.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, t } from '$lib/i18n';

	type RegionId = 'open' | 'closed' | 'half' | 'punct' | 'plane';
	type MetricId = 'euclid' | 'taxi' | 'max';
	type P = [number, number];

	let region = $state<RegionId>('closed');
	let metric = $state<MetricId>('euclid');
	let px = $state(372);
	let py = $state(150);
	let cw = $state(800);
	const narrow = $derived(cw < 520);

	const U = 100; // pixels per unit
	const CX = 300;
	const CY = 190;
	const RAD = 140;
	const SQ = { x0: 170, x1: 430, y0: 60, y1: 320 };

	interface Region {
		label: string;
		/** pieces of the edge, and whether they belong to the set */
		pieces: { pts: P[]; included: boolean }[];
		contains(x: number, y: number): boolean;
		open: boolean;
		closed: boolean;
		why: string;
		/** single points left out of the set, or kept, drawn as small rings and dots */
		without?: P[];
		withs?: P[];
		/** the point removed from the middle, if any: it limits the ball too */
		puncture?: P;
	}

	const circlePts: P[] = Array.from({ length: 721 }, (_, i) => {
		const a = (i / 720) * Math.PI * 2;
		return [CX + RAD * Math.cos(a), CY + RAD * Math.sin(a)];
	});
	const seg = (a: P, b: P, n = 130): P[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
	const inDisk = (x: number, y: number) => Math.hypot(x - CX, y - CY) < RAD - 0.01;
	const onCircle = (x: number, y: number) => Math.abs(Math.hypot(x - CX, y - CY) - RAD) < 0.5;
	const TL: P = [SQ.x0, SQ.y0];
	const TR: P = [SQ.x1, SQ.y0];
	const BL: P = [SQ.x0, SQ.y1];
	const BR: P = [SQ.x1, SQ.y1];

	const regions = $derived<Record<RegionId, Region>>({
		open: {
			label: t('Open disk', 'قرص باز'),
			pieces: [{ pts: circlePts, included: false }],
			contains: inDisk,
			open: true,
			closed: false,
			why: t('Every point of the set has a little ball around it; the rim is not part of the set.', 'هر نقطهٔ مجموعه گویِ کوچکی دور خود دارد؛ لبه جزو مجموعه نیست.')
		},
		closed: {
			label: t('Closed disk', 'قرص بسته'),
			pieces: [{ pts: circlePts, included: true }],
			contains: (x, y) => inDisk(x, y) || onCircle(x, y),
			open: false,
			closed: true,
			why: t('The rim belongs to the set, and rim points have no wiggle room.', 'لبه جزو مجموعه است و نقطه‌های لبه جای تکان خوردن ندارند.')
		},
		half: {
			label: t('Half-open square', 'مربع نیم‌باز'),
			pieces: [
				{ pts: seg(BL, BR), included: true },
				{ pts: seg(TL, BL), included: true },
				{ pts: seg(TL, TR), included: false },
				{ pts: seg(TR, BR), included: false }
			],
			without: [TL, TR, BR],
			withs: [BL],
			contains: (x, y) => x >= SQ.x0 - 0.01 && x < SQ.x1 - 0.01 && y > SQ.y0 + 0.01 && y <= SQ.y1 + 0.01,
			open: false,
			closed: false,
			why: t(
				'Neither: it contains some edge points (so it is not open) but misses others (so it is not closed).',
				'هیچ‌کدام: بعضی از نقطه‌های لبه را دارد، پس باز نیست؛ و بعضی را ندارد، پس بسته نیست.'
			)
		},
		punct: {
			label: t('Disk minus centre', 'قرص بدون مرکز'),
			pieces: [{ pts: circlePts, included: false }],
			contains: (x, y) => inDisk(x, y) && Math.hypot(x - CX, y - CY) > 0.5,
			open: true,
			closed: false,
			without: [[CX, CY]],
			puncture: [CX, CY],
			why: t('Still open: removing a single point leaves every remaining point some room.', 'هنوز باز است: با برداشتنِ یک نقطه، باز هم برای هر نقطهٔ دیگر کمی جا می‌ماند.')
		},
		plane: {
			label: t('Whole plane', 'تمامِ صفحه'),
			pieces: [],
			contains: () => true,
			open: true,
			closed: true,
			why: t('Both! Every point has room, and there is no edge to leave out.', 'هر دو! همهٔ نقطه‌ها جا دارند و لبه‌ای هم نیست که جا مانده باشد.')
		}
	});
	const R = $derived(regions[region]);

	function dist(dx: number, dy: number, m: MetricId) {
		return m === 'euclid' ? Math.hypot(dx, dy) : m === 'taxi' ? Math.abs(dx) + Math.abs(dy) : Math.max(Math.abs(dx), Math.abs(dy));
	}

	const inside = $derived(R.contains(px, py));
	// the largest radius that fits: the distance to the nearest point of the edge (or to the puncture)
	const fit = $derived.by(() => {
		let r = Infinity;
		let at: P | null = null;
		for (const q of [...R.pieces.flatMap((p) => p.pts), ...(R.puncture ? [R.puncture] : [])]) {
			// (of several equally near points, the dashed radius goes to the one straight ahead)
			const d = dist(px - q[0], py - q[1], metric) + 1e-4 * Math.hypot(px - q[0], py - q[1]);
			if (d < r) {
				r = d;
				at = q;
			}
		}
		return { r, at: at as P | null };
	});
	const onEdge = $derived(inside && fit.r < 1);
	// the letter x stands on the side away from the dashed radius
	const lab = $derived.by((): P => {
		const s = narrow ? 24 : 19;
		if (!fit.at || !inside || onEdge) return [px + s * 0.8, py - s * 0.8];
		const d = Math.hypot(fit.at[0] - px, fit.at[1] - py) || 1;
		return [px - ((fit.at[0] - px) / d) * s, py - ((fit.at[1] - py) / d) * s];
	});

	function ballPath(r: number) {
		if (metric === 'euclid') return `M${px - r} ${py}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
		if (metric === 'taxi') return `M${px - r} ${py}L${px} ${py - r}L${px + r} ${py}L${px} ${py + r}Z`;
		return `M${px - r} ${py - r}H${px + r}V${py + r}H${px - r}Z`;
	}

	/** move x, catching on the edge when it comes within `near` of it, so that it is easy to land exactly there */
	function moveTo(x: number, y: number, near: number) {
		let best: P = [Math.max(15, Math.min(585, x)), Math.max(15, Math.min(365, y))];
		let bd = near;
		for (const q of R.pieces.flatMap((p) => p.pts)) {
			const d = Math.hypot(x - q[0], y - q[1]);
			if (d < bd) {
				bd = d;
				best = q;
			}
		}
		[px, py] = best;
	}
	const ruler = $derived({ euclid: t('straight-line', 'خط راست'), taxi: t('taxicab', 'تاکسی'), max: t('max', 'ماکسیمم') }[metric]);
	const verdict = $derived(!inside ? t('outside the set', 'بیرون مجموعه') : onEdge ? t('in the set, on its edge', 'در مجموعه، روی لبهٔ آن') : t('in the set', 'در مجموعه'));
</script>

{#snippet yes(v: boolean)}<b class={v ? 'yes' : 'no'}>{v ? t('yes', 'بله') : t('no', 'نه')}</b>{/snippet}

<div class="wig" bind:clientWidth={cw}>
	<Svg
		viewBox={narrow ? '120 20 360 340' : '0 0 600 380'}
		maxHeight={420}
		label={t('A region of the plane with a draggable point and the largest ball around it that stays inside the region', 'ناحیه‌ای از صفحه با نقطه‌ای که می‌شود جابه‌جایش کرد و بزرگ‌ترین گویی به مرکز آن که درون ناحیه می‌ماند')}
	>
		<defs>
			<pattern id="wig-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
				<rect width="8" height="8" fill="rgba(116,169,255,0.07)" />
				<line x1="0" y1="0" x2="0" y2="8" stroke="rgba(116,169,255,0.18)" stroke-width="2" />
			</pattern>
			<radialGradient id="wig-far">
				<stop offset="0.55" stop-color="#fff" />
				<stop offset="1" stop-color="#000" />
			</radialGradient>
			<mask id="wig-fade"><rect x="0" y="0" width="600" height="380" fill="url(#wig-far)" /></mask>
			<clipPath id="wig-view"><rect x="0" y="0" width="600" height="380" /></clipPath>
			<clipPath id="wig-disk"><circle cx={CX} cy={CY} r={RAD} /></clipPath>
			<clipPath id="wig-square"><rect x={SQ.x0} y={SQ.y0} width={SQ.x1 - SQ.x0} height={SQ.y1 - SQ.y0} /></clipPath>
		</defs>
		<!-- the set -->
		{#if region === 'plane'}
			<rect x="0" y="0" width="600" height="380" fill="url(#wig-hatch)" mask="url(#wig-fade)" />
		{:else if region === 'half'}
			<rect x={SQ.x0} y={SQ.y0} width={SQ.x1 - SQ.x0} height={SQ.y1 - SQ.y0} fill="url(#wig-hatch)" />
		{:else}
			<circle cx={CX} cy={CY} r={RAD} fill="url(#wig-hatch)" />
		{/if}

		<!-- the ball -->
		{#if inside && !onEdge}
			<path d={ballPath(Math.min(fit.r * 0.985, 95))} fill="rgba(95,214,207,0.16)" stroke="var(--teal)" stroke-width="2" stroke-dasharray={region === 'plane' ? '5 5' : undefined} clip-path="url(#wig-view)" />
			{#if fit.at}
				<line x1={px} y1={py} x2={fit.at[0]} y2={fit.at[1]} stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="3 4" />
			{/if}
		{:else if onEdge}
			<path d={ballPath(26)} fill="rgba(242,141,182,0.5)" stroke="var(--rose)" stroke-width="2" />
			<path d={ballPath(26)} fill="#173043" stroke="var(--teal)" stroke-width="2" clip-path="url(#{region === 'half' ? 'wig-square' : 'wig-disk'})" />
		{/if}

		<!-- the edge: solid where it belongs to the set, dashed where it does not -->
		{#each R.pieces as pc, i (i)}
			<polyline
				points={pc.pts.map((q) => q.join(',')).join(' ')}
				fill="none"
				stroke={pc.included ? '#74a9ff' : 'rgba(116,169,255,0.75)'}
				stroke-width={pc.included ? 3.2 : 2}
				stroke-dasharray={pc.included ? undefined : '7 6'}
				stroke-linecap="round"
			/>
		{/each}
		{#each R.withs ?? [] as h, i (i)}
			<circle cx={h[0]} cy={h[1]} r="4.5" fill="#74a9ff" />
		{/each}
		{#each R.without ?? [] as h, i (i)}
			<circle cx={h[0]} cy={h[1]} r="4.5" fill="#0b1020" stroke="#74a9ff" stroke-width="2" />
		{/each}

		<Handle
			x={px}
			y={py}
			r={narrow ? 9 : 8}
			color={!inside ? 'var(--ink-faint)' : onEdge ? 'var(--rose)' : 'var(--gold-bright)'}
			label={t('The point x: drag it, or use the arrow keys', 'نقطهٔ x: آن را بکشید یا کلیدهای جهت‌دار را بزنید')}
			valuetext={verdict}
			ondrag={([x, y]) => moveTo(x, y, 7)}
			onkey={(dx, dy) => moveTo(px + 5 * dx, py + 5 * dy, 2.4)}
		/>
		<SvgTeX x={lab[0]} y={lab[1]} tex="x" color="var(--gold-bright)" size={narrow ? 20 : 17} w={20} h={22} />
	</Svg>

	<div class="panel ui">
		<div class="row">
			<Segmented bind:value={region} options={(Object.keys(regions) as RegionId[]).map((k) => ({ value: k, label: regions[k].label }))} label={t('Region', 'ناحیه')} />
		</div>
		<div class="row">
			<span class="lab">{t('Measure distance', 'فاصله با')}</span>
			<Segmented
				bind:value={metric}
				options={[
					{ value: 'euclid', label: t('Straight line', 'خط راست') },
					{ value: 'taxi', label: t('Taxicab', 'تاکسی') },
					{ value: 'max', label: t('Max', 'ماکسیمم') }
				]}
				label={t('Metric', 'متریک')}
			/>
		</div>
		<div class="read" aria-live="polite">
			{#if isFa()}
				{#if !inside}
					<p><strong class="dim"><TeX tex="x" /> در مجموعه نیست.</strong> آن را به درون بکشید.</p>
				{:else if onEdge}
					<p><strong class="rose">هیچ گویی جا نمی‌شود:</strong> <TeX tex="x" /> روی لبه‌ای نشسته است که جزو مجموعه است، پس هر گویی به مرکز آن، هرقدر هم کوچک، از مجموعه بیرون می‌زند.</p>
				{:else if fit.r === Infinity}
					<p><strong class="teal">تا بخواهید جا هست.</strong> هر گویی به مرکز <TeX tex="x" />، هرقدر هم بزرگ، در صفحه جا می‌شود.</p>
				{:else}
					<p><strong class="teal">جای تکان خوردن هست.</strong> با فاصلهٔ {ruler}، بزرگ‌ترین گوی به مرکز <TeX tex="x" /> که درون مجموعه می‌ماند شعاع <span class="nb"><TeX tex={`r \\approx ${(fit.r / U).toFixed(2)}`} /></span> دارد.</p>
				{/if}
			{:else}
				{#if !inside}
					<p><strong class="dim"><TeX tex="x" /> is not in the set.</strong> Drag it inside.</p>
				{:else if onEdge}
					<p><strong class="rose">No ball fits:</strong> <TeX tex="x" /> sits on an edge that belongs to the set, so every ball around it, however small, pokes outside.</p>
				{:else if fit.r === Infinity}
					<p><strong class="teal">All the room in the world.</strong> Every ball around <TeX tex="x" />, however large, stays inside the plane.</p>
				{:else}
					<p><strong class="teal">Wiggle room.</strong> The largest {ruler} ball around <TeX tex="x" /> that stays inside has radius <span class="nb"><TeX tex={`r \\approx ${(fit.r / U).toFixed(2)}`} /></span>.</p>
				{/if}
			{/if}
			<p class="verdict">
				{t('Is the set open?', 'مجموعه باز است؟')} {@render yes(R.open)} · {t('closed?', 'بسته است؟')} {@render yes(R.closed)}
				<span class="why">{R.why}</span>
			</p>
		</div>
	</div>
</div>

<style>
	.wig {
		padding: 0.5rem 0.5rem 0;
	}
	.panel {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		padding: 0.8rem 0.9rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
		font-size: 0.84rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.8rem;
	}
	.lab {
		color: var(--ink-faint);
		font-size: 0.74rem;
		letter-spacing: 0.05em;
	}
	.read p {
		margin: 0.15rem 0;
		color: var(--ink-dim);
		line-height: 1.6;
	}
	.nb {
		white-space: nowrap;
	}
	.teal {
		color: var(--teal);
	}
	.rose {
		color: var(--rose);
	}
	.dim {
		color: var(--ink-faint);
	}
	.verdict {
		color: var(--ink);
	}
	.yes {
		color: var(--green);
	}
	.no {
		color: var(--rose);
	}
	.why {
		display: block;
		color: var(--ink-faint);
	}
</style>
