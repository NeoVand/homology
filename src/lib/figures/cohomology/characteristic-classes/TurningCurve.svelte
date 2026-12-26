<script lang="ts">
	// Figure: the total curvature of a closed plane curve. Drag the control points. The "comb" shows
	// the curvature along the curve (gold teeth where it turns left, teal where it turns right). Drive
	// once around: the arrow on the curve is the needle of the dial, and the dial's spiral records
	// every turn to the left and to the right. After a whole lap the total is always a whole number of
	// full turns: 360° times the turning number.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { closedSpline, turningAngles, type P2 } from './geometry';
	import { turningPresets as presets } from './presets';
	import { svgPoint } from '../sheaves/svgutil';
	import { dec } from './say';
	import { num, t } from '$lib/i18n';

	type Preset = keyof typeof presets;
	let preset = $state<Preset>('bean');
	let ctrl = $state<P2[]>(presets.bean.map((p) => [...p] as P2));
	let drive = $state(1);

	const curve = $derived(closedSpline(ctrl, 36));
	// screen y points down, so a turn to the left is negative here: flip the sign
	const turns = $derived(turningAngles(curve).map((x) => -x));
	const path = $derived('M' + curve.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'Z');

	// the lap: for every sample, the distance driven, the direction of the tangent and the turning so far
	const lap = $derived.by(() => {
		const n = curve.length;
		const dist = [0];
		const turned = [0];
		for (let i = 0; i < n; i++) {
			const a = curve[i];
			const b = curve[(i + 1) % n];
			dist.push(dist[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
			turned.push(turned[i] + turns[(i + 1) % n]);
		}
		const start = Math.atan2(curve[0][1] - curve[1][1], curve[1][0] - curve[0][0]);
		return { dist, turned, start, length: dist[n] };
	});
	const T = $derived(lap.turned[curve.length]);
	const k = $derived(Math.round(T / (2 * Math.PI)));

	/** Where the driver is after the fraction s of the lap. */
	function where(s: number) {
		const d = s * lap.length;
		const n = curve.length;
		let i = lap.dist.findIndex((x) => x > d) - 1;
		if (i < 0) i = n - 1;
		const f = Math.min(1, (d - lap.dist[i]) / (lap.dist[i + 1] - lap.dist[i] || 1));
		const [a, b] = [curve[i], curve[(i + 1) % n]];
		return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, turned: lap.turned[i] + (lap.turned[i + 1] - lap.turned[i]) * f };
	}
	const car = $derived(where(drive));
	const done = $derived(drive > 0.9995);
	const deg = $derived(Math.round(((done ? T : car.turned) * 180) / Math.PI));
	const heading = $derived(-((lap.start + car.turned) * 180) / Math.PI); // on the screen, in degrees
	// arrowheads halfway between control points
	const chevrons = $derived(
		[0, 2, 4, 6].map((j) => {
			const i = Math.min(j, ctrl.length - 1) * 36 + 18;
			return { x: curve[i][0], y: curve[i][1], a: (-(lap.start + lap.turned[i]) * 180) / Math.PI };
		})
	);

	// curvature comb: at each sample, a tooth along the normal of length ∝ curvature
	const comb = $derived.by(() => {
		const out: { x0: number; y0: number; x1: number; y1: number; left: boolean }[] = [];
		const n = curve.length;
		for (let i = 0; i < n; i += 2) {
			const a = curve[(i - 1 + n) % n];
			const b = curve[i];
			const c = curve[(i + 1) % n];
			const ds = (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2;
			const kappa = turns[i] / Math.max(ds, 1e-6); // radians per pixel, positive to the left
			const tx = c[0] - a[0];
			const ty = c[1] - a[1];
			const tl = Math.hypot(tx, ty) || 1;
			const len = Math.max(-46, Math.min(46, kappa * 1400));
			// the teeth stand on the outer side of the bend
			out.push({ x0: b[0], y0: b[1], x1: b[0] - (ty / tl) * len, y1: b[1] + (tx / tl) * len, left: kappa > 0 });
		}
		return out;
	});

	let svgEl = $state<SVGSVGElement>();
	let dragI = -1;
	function down(i: number, e: PointerEvent) {
		e.preventDefault();
		(e.currentTarget as Element).setPointerCapture?.(e.pointerId);
		dragI = i;
	}
	function move(e: PointerEvent) {
		if (dragI < 0 || !svgEl) return;
		const p = svgPoint(svgEl, e);
		ctrl[dragI] = [Math.min(540, Math.max(30, p.x)), Math.min(370, Math.max(30, p.y))];
	}
	function up() {
		dragI = -1;
	}
	function load(p: Preset) {
		preset = p;
		ctrl = presets[p].map((q) => [...q] as P2);
		drive = 1;
	}

	// the dial's spiral: its angle is the direction of the tangent, its radius grows with the distance
	const spiral = $derived.by(() => {
		let d = '';
		for (let i = 0; i <= 240; i++) {
			const s = (i / 240) * drive;
			const a = lap.start + (i === 240 ? car : where(s)).turned;
			const r = 9 + 28 * s;
			d += `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(-r * Math.sin(a)).toFixed(1)}`;
		}
		return d;
	});

	// On a narrow plate the dial moves out of the picture, next to the readout, and the
	// picture is cropped to where the curve can be (so it is scaled down less).
	let width = $state(720);
	const narrow = $derived(width > 0 && width < 520);
	const degrees = $derived(`\u2066${deg < 0 ? '−' : ''}${num(String(Math.abs(deg)))}°\u2069`);
</script>

{#snippet dial()}
	<circle r="50" fill="rgba(6,10,20,0.7)" stroke="rgba(216,178,110,0.35)" />
	{#each [0, 90, 180, 270] as a (a)}
		<line x1="44" x2="50" y1="0" y2="0" stroke="rgba(216,178,110,0.5)" stroke-width="1.5" transform="rotate({a})" />
	{/each}
	<path d={spiral} fill="none" stroke="var(--gold-bright)" stroke-width="2.2" stroke-linejoin="round" />
	<g transform="rotate({heading})">
		<line x1="0" x2="38" y1="0" y2="0" stroke="#fff6dc" stroke-width="2.6" stroke-linecap="round" />
		<path d="M31 -6 L40 0 L31 6" fill="none" stroke="#fff6dc" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />
	</g>
	<circle r="3.4" fill="#fff6dc" />
{/snippet}

<div class="wrap" bind:clientWidth={width}>
	<Svg
		bind:svg={svgEl}
		viewBox={narrow ? '10 12 550 376' : '0 0 720 400'}
		maxHeight={430}
		label={t(
			'A closed curve through draggable points, with a comb showing how sharply it turns at each place, and a dial adding up the turning of its tangent.',
			'یک منحنی بسته که از چند نقطه می‌گذرد، و نقطه‌ها را می‌شود کشید. دندانه‌های یک شانه نشان می‌دهند هر جا چقدر تند می‌پیچد، و عقربه‌ای چرخشِ مماس را با هم جمع می‌کند.'
		)}
		onpointermove={move}
		onpointerup={up}
		onpointerleave={up}
	>
		{#each comb as c, i (i)}
			<line x1={c.x0} y1={c.y0} x2={c.x1} y2={c.y1} stroke={c.left ? 'var(--gold)' : 'var(--teal)'} stroke-width="1.4" opacity="0.75" />
		{/each}
		<path d={path} fill="none" stroke="var(--gold-bright)" stroke-width="3" filter="url(#glow)" stroke-linejoin="round" />
		{#each chevrons as c, i (i)}
			<path d="M-7 -8 L6 0 L-7 8" fill="none" stroke="#fff6dc" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" transform="translate({c.x} {c.y}) rotate({c.a})" />
		{/each}
		{#each ctrl as p, i (i)}
			<circle cx={p[0]} cy={p[1]} r="20" fill="transparent" class="hit" role="button" tabindex="-1" aria-label={t('Drag this control point', 'این نقطه را بکشید')} onpointerdown={(e) => down(i, e)} />
			<circle cx={p[0]} cy={p[1]} r="7" fill="url(#vertex-fill)" stroke="#fff6dc" stroke-width="1" pointer-events="none" />
		{/each}
		<!-- the driver: the tangent arrow -->
		<g transform="translate({car.x} {car.y}) rotate({heading})" pointer-events="none">
			<line x1="0" x2="50" y1="0" y2="0" stroke="#0a0f1c" stroke-width="8" stroke-linecap="round" />
			<line x1="0" x2="50" y1="0" y2="0" stroke="#fff6dc" stroke-width="3.6" stroke-linecap="round" />
			<path d="M41 -8 L52 0 L41 8" fill="none" stroke="#fff6dc" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" />
			<circle r="6" fill="#fff6dc" stroke="#0a0f1c" stroke-width="1.5" />
		</g>
		{#if !narrow}
			<g transform="translate(640 196)">{@render dial()}</g>
			<text x="640" y="128" text-anchor="middle" class="dlab">{t('turning', 'چرخش')}</text>
			<text x="640" y="276" text-anchor="middle" class="ddeg">{degrees}</text>
		{/if}
	</Svg>

	<div class="readrow">
		{#if narrow}
			<svg class="dialsvg" viewBox="-54 -54 108 108" aria-hidden="true">{@render dial()}</svg>
		{/if}
		<div class="readout ui" aria-live="polite">
			{#if !done}
				{t('So far the tangent has turned through', 'مماس تا اینجا')} <strong class="tx">{degrees}</strong>{t('. Finish the lap: the total will be a whole number of turns.', ' چرخیده است. دور را تا آخر بروید: کلِ چرخش تعدادِ صحیحی دور می‌شود.')}
			{:else}
				{t('The tangent turns through', 'مماس روی هم')} <strong class="tx">{degrees}</strong>
				{t('in all:', 'می‌چرخد:')} <strong class="tx">{k === 1 ? t('1', 'یک') : dec(k, 0)}</strong>
				{t(`full turn${Math.abs(k) === 1 ? '' : 's'}.`, 'دور کامل.')}
				{#if k === 1}
					{t('So it is for every simple closed curve traversed anticlockwise.', 'برای هر منحنی بستهٔ ساده که پادساعتگرد طی شود همین است.')}
				{:else if k === -1}
					{t('So it is for every simple closed curve traversed clockwise.', 'برای هر منحنی بستهٔ ساده که ساعتگرد طی شود همین است.')}
				{:else if k === 0}
					{t('The left turns and the right turns cancel, as for a figure eight.', 'پیچ‌های چپ و راست همدیگر را خنثی می‌کنند، مثلِ هشتِ لاتین.')}
				{:else}
					{t('Each extra loop adds one whole turn, never a fraction of one.', 'هر حلقهٔ اضافه یک دورِ کامل اضافه می‌کند؛ هیچ‌وقت کسری از دور به دست نمی‌آید.')}
				{/if}
			{/if}
		</div>
	</div>

	<Controls>
		<Segmented
			bind:value={preset}
			options={[
				{ value: 'bean', label: t('Bean', 'لوبیا') },
				{ value: 'eight', label: t('Figure eight', 'هشتِ لاتین') },
				{ value: 'loop', label: t('With a loop', 'با یک حلقه') }
			]}
			label={t('Curve', 'منحنی')}
			onchange={(v) => load(v)}
		/>
		<Timeline bind:value={drive} duration={7} from={t('start', 'شروع')} to={t('one lap', 'یک دور')} label={t('Driving around the curve', 'یک دور رانندگی دورِ منحنی')} />
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.4rem;
	}
	.hit {
		cursor: grab;
		touch-action: none;
	}
	.readout {
		padding: 0.3rem 1.2rem 0.6rem;
		font-size: 0.86rem;
		color: var(--ink);
		line-height: 1.5;
	}
	.tx {
		color: var(--gold-bright);
	}
	.readrow {
		display: flex;
		align-items: center;
		gap: 0.2rem;
		padding-inline-start: 0.8rem;
	}
	.readrow .readout {
		flex: 1;
		padding-inline-start: 0.4rem;
	}
	.dialsvg {
		flex: none;
		width: 92px;
		height: auto;
		overflow: visible;
	}
	.dlab {
		font-family: var(--font-ui);
		font-size: 13px !important;
		fill: var(--ink-dim) !important;
	}
	.ddeg {
		font-family: var(--font-ui);
		font-size: 19px !important;
		font-weight: 600;
		fill: var(--gold-bright) !important;
	}
</style>
