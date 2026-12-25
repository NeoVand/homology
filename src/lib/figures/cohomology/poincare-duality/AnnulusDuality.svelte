<script lang="ts">
	// Lefschetz duality on the annulus. Duality matches each curve with the fence
	// along it: the core circle C with its fence, a class in H¹(A, ∂A) (it never
	// meets the rim); the radial rung R, a relative cycle, with its fence, a class
	// in H¹(A). The reader tests the first fence with a path between two points of
	// the rim, the second with loops round the ring; only the class counts.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isFa, t } from '$lib/i18n';
	import { R0, R1, RC, crossCore, crossRung, testLoop, testPath, type End, type Polar } from './annulus';

	let pair = $state<'core' | 'rung'>('core');
	// the ends of the test path
	let a = $state<End>({ theta: 0.15, rim: 0 });
	let b = $state<End>({ theta: 0.95, rim: 1 });
	// the rung's angle, and how often the test loop goes round
	let phi = $state(0.62);
	let times = $state(1);

	const cx = 210;
	const cy = 172;
	const xy = ([r, theta]: Polar): [number, number] => [cx + r * Math.cos(theta), cy - r * Math.sin(theta)];
	const line = (ps: Polar[]) => ps.map((p, i) => `${i ? 'L' : 'M'}${xy(p).map((v) => v.toFixed(1)).join(' ')}`).join(' ');

	const test = $derived(pair === 'core' ? testPath(a, b) : testLoop(times, 0.62));
	const crossings = $derived(pair === 'core' ? crossCore(test) : crossRung(test, phi));
	const total = $derived(crossings.reduce((s, c) => s + c.sign, 0));
	const sumTeX = $derived.by(() => {
		const terms = crossings.map((c) => (c.sign > 0 ? '(+1)' : '(-1)'));
		return `\\ip{\\mathrm{PD}[${pair === 'core' ? 'C' : 'R'}]}{\\gamma} = ${terms.length > 1 ? `${terms.join('+')} = ` : ''}${total}`;
	});

	/** a V at point p whose tip points in the direction (dx, dy) of the drawing */
	function vee([x, y]: [number, number], dx: number, dy: number, size: number): string {
		const L = Math.hypot(dx, dy) || 1;
		const [ux, uy] = [dx / L, dy / L];
		return `M${x - ux * size - uy * size} ${y - uy * size + ux * size} L${x} ${y} L${x - ux * size + uy * size} ${y - uy * size - ux * size}`;
	}
	// chevrons across a curve point the way a crossing counts +1: from its left to its right
	const coreChevrons = Array.from({ length: 12 }, (_, k) => {
		const at = (2 * Math.PI * (k + 0.5)) / 12;
		return vee(xy([RC + 9, at]), Math.cos(at), -Math.sin(at), 6);
	}).join(' ');
	const rungChevrons = $derived(
		[0.27, 0.5, 0.73]
			.map((s) => {
				const [x, y] = xy([R0 + (R1 - R0) * s, phi]);
				const [dx, dy] = [-Math.sin(phi), -Math.cos(phi)];
				return vee([x + 9 * dx, y + 9 * dy], dx, dy, 6);
			})
			.join(' ')
	);
	/** arrowheads along the test curve */
	const testArrows = $derived(
		(pair === 'core' ? [0.27, 0.8] : times ? [0.3, 0.8] : [0.3])
			.map((s) => {
				const i = Math.round(s * (test.length - 1));
				const [p, q] = [xy(test[i - 1]), xy(test[i])];
				return vee(q, q[0] - p[0], q[1] - p[1], 6.5);
			})
			.join(' ')
	);
	/** a crossing's sign stands beside it, clear of both curves */
	function signAt(p: Polar): [number, number] {
		if (pair === 'rung') {
			// before the rung, a little further out or in than the test curve
			const [x, y] = xy([p[0] + (p[0] < RC ? -15 : 15), phi - 0.17]);
			return [x, y];
		}
		return xy([RC - 16, p[1] + (b.theta > a.theta === b.rim >= a.rim ? 1 : -1) * 0.17]);
	}
	// C is named on the side of the ring away from the path, R at its outer end
	const nameC = $derived(xy([RC - 18, (a.theta + b.theta) / 2 + Math.PI]));
	const nameR = $derived(xy([R0 - 20, phi]));
	const nameG = $derived(pair === 'core' ? xy([(b.rim ? R1 : R0) + (b.rim ? 26 : -26), b.theta]) : times === 2 ? xy([RC, Math.cos(phi + 0.6) > 0.9 ? 0.7 : -0.6]) : times ? xy([RC + 26, phi + 2.2]) : xy([RC - 8, 0.2]));

	const near = (x: number, ref: number) => x + 2 * Math.PI * Math.round((ref - x) / (2 * Math.PI));
	const polar = ([x, y]: [number, number]): Polar => [Math.hypot(x - cx, y - cy), Math.atan2(cy - y, x - cx)];
	/** move one end of the path; the path may wind round the ring, but not more than about once */
	function moveEnd(which: 'a' | 'b', theta: number, rim: 0 | 1) {
		const [self, other] = which === 'a' ? [a, b] : [b, a];
		let th = near(theta, self.theta);
		if (th - other.theta > 6.8) th -= 2 * Math.PI;
		if (th - other.theta < -6.8) th += 2 * Math.PI;
		// two ends on one rim keep a little apart, so that the way out and the way back can be told apart
		if (rim === other.rim && Math.abs(th - other.theta) < 0.45) th = other.theta + (th < other.theta ? -0.45 : 0.45);
		if (which === 'a') a = { theta: th, rim };
		else b = { theta: th, rim };
	}
	function dragEnd(which: 'a' | 'b', p: [number, number]) {
		const [r, theta] = polar(p);
		moveEnd(which, theta, r < RC ? 0 : 1);
	}
	function keyEnd(which: 'a' | 'b', dx: number, dy: number) {
		const e = which === 'a' ? a : b;
		moveEnd(which, e.theta - dx * 0.05, dy ? (dy < 0 ? 1 : 0) : e.rim);
	}
	const rimName = (e: End) => (e.rim ? t('on the outer rim', 'روی لبهٔ بیرونی') : t('on the inner rim', 'روی لبهٔ درونی'));
</script>

<div class="ad">
	<div class="top ui">
		<Segmented
			bind:value={pair}
			label={t('Which duality', 'کدام دوگانی')}
			options={[
				{ value: 'core', label: 'H¹(A, ∂A) ≅ H₁(A)' },
				{ value: 'rung', label: 'H¹(A) ≅ H₁(A, ∂A)' }
			]}
		/>
	</div>
	<Svg
		viewBox="0 0 420 344"
		maxHeight={390}
		label={t(
			'An annulus with dashed rims. Either its core circle is drawn with the fence along it, crossed by a path between two points of the rim, or a radial rung with the fence along it, crossed by a loop going round the ring. Every crossing carries a sign.',
			'یک تاج دایره با لبه‌های خط‌چین. یا دایرهٔ مرکزی‌اش با پرچینِ خودش کشیده شده و مسیری بینِ دو نقطهٔ لبه از رویش رد می‌شود، یا یک پلهٔ راست با پرچینِ خودش، و حلقه‌ای که دورِ تاج می‌گردد از رویش رد می‌شود. هر عبور یک علامت دارد.'
		)}
	>
		<defs>
			<radialGradient id="ad-fill" cx="50%" cy="50%" r="50%">
				<stop offset="0.4" stop-color="#8f7cf7" stop-opacity="0.1" />
				<stop offset="0.75" stop-color="#6fd6e8" stop-opacity="0.2" />
				<stop offset="1" stop-color="#ee8fbf" stop-opacity="0.13" />
			</radialGradient>
			<filter id="ad-glow" filterUnits="userSpaceOnUse" x="0" y="0" width="420" height="344">
				<feGaussianBlur stdDeviation="2.6" result="g" />
				<feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
			</filter>
		</defs>
		<path d="M{cx + R1} {cy} A{R1} {R1} 0 1 1 {cx - R1} {cy} A{R1} {R1} 0 1 1 {cx + R1} {cy} M{cx + R0} {cy} A{R0} {R0} 0 1 0 {cx - R0} {cy} A{R0} {R0} 0 1 0 {cx + R0} {cy} Z" fill="url(#ad-fill)" fill-rule="evenodd" />
		<circle {cx} {cy} r={R1} class="bd" />
		<circle {cx} {cy} r={R0} class="bd" />
		<SvgTeX x={cx - 122} y={cy + 122} tex="\partial A" size={15} w={40} h={22} color="var(--ink-dim)" />
		<SvgTeX x={cx - 34} y={cy + 34} tex="\partial A" size={15} w={40} h={22} color="var(--ink-dim)" />
		{#if pair === 'core'}
			<circle {cx} {cy} r={RC} class="curve own" filter="url(#ad-glow)" />
			<path d={coreChevrons} class="chev" />
			<path d={vee([cx - RC, cy + 4], 0, 1, 8)} class="chev" />
			<SvgTeX x={nameC[0]} y={nameC[1]} tex="C" size={19} w={30} h={24} color="var(--gold-bright)" />
		{:else}
			{@const [x1, y1] = xy([R1, phi])}
			{@const [x2, y2] = xy([R0, phi])}
			<line {x1} {y1} {x2} {y2} class="curve own" filter="url(#ad-glow)" />
			<path d={rungChevrons} class="chev" />
			<path d={vee([x2 + 5 * Math.cos(phi), y2 - 5 * Math.sin(phi)], -Math.cos(phi), Math.sin(phi), 8)} class="chev" />
			<SvgTeX x={nameR[0]} y={nameR[1]} tex="R" size={19} w={30} h={24} color="var(--gold-bright)" />
		{/if}
		<path d={line(test)} class="curve test" filter="url(#ad-glow)" />
		<path d={testArrows} class="chev v" />
		<SvgTeX x={nameG[0]} y={nameG[1]} tex="\gamma" size={19} w={30} h={24} color="var(--violet)" />
		{#each crossings as c, k (k)}
			{@const p = xy(c.at)}
			{@const s = signAt(c.at)}
			<circle cx={p[0]} cy={p[1]} r="10" class="halo" />
			<circle cx={p[0]} cy={p[1]} r="5" class="dot" class:neg={c.sign < 0} />
			<text x={s[0]} y={s[1]} class="sgn">{c.sign > 0 ? '+1' : '−1'}</text>
		{/each}
		{#if pair === 'core'}
			{#each [['a', a], ['b', b]] as const as [k, e] (k)}
				{@const p = xy([e.rim ? R1 : R0, e.theta])}
				<Handle
					x={p[0]}
					y={p[1]}
					r={7}
					color="var(--violet)"
					label={k === 'a' ? t('Start of the test path', 'اولِ مسیرِ آزمایشی') : t('End of the test path', 'آخرِ مسیرِ آزمایشی')}
					valuetext={rimName(e)}
					ondrag={(q) => dragEnd(k, q)}
					onkey={(dx, dy) => keyEnd(k, dx, dy)}
				/>
			{/each}
		{:else}
			{@const p = xy([R1, phi])}
			<Handle x={p[0]} y={p[1]} r={7} label={t('The rung: turn it round the ring', 'پله: آن را دورِ تاج بچرخانید')} ondrag={(q) => (phi = near(polar(q)[1], phi))} onkey={(dx, dy) => (phi -= (dx + dy) * 0.05)} />
		{/if}
	</Svg>
	<div class="ctl ui">
		{#if pair === 'rung'}
			<div class="pick">
				<span class="lbl">{t('the loop goes round', 'حلقه دورِ تاج می‌گردد:')}</span>
				<Segmented
					bind:value={times}
					label={t('How often the test loop goes round', 'حلقهٔ آزمایشی چند بار دور می‌زند')}
					options={[
						{ value: 0, label: t('not at all', 'هیچ') },
						{ value: 1, label: t('once', 'یک بار') },
						{ value: 2, label: t('twice', 'دو بار') },
						{ value: -1, label: t('once backwards', 'یک بار برعکس') }
					]}
				/>
			</div>
		{/if}
		<div class="sum" aria-live="polite"><TeX tex={sumTeX} /></div>
		<p class="read">
			{#if isFa()}
				{#if pair === 'core'}
					پرچینِ \(C\) به لبه نمی‌رسد، پس رده‌ای در \(H^1(A,\partial A)\) است و دوگانی آن را با خودِ \(C\) جفت می‌کند. دو سرِ مسیر را بکشید: مسیری که از لبهٔ
					درونی به لبهٔ بیرونی برود \(1\) می‌گیرد، و مسیری که به همان لبهٔ اول برگردد \(0\)، از هر راهی هم که برود.
				{:else}
					پرچینِ \(R\) می‌شمارد که حلقه چند بار دورِ تاج می‌گردد، پس رده‌ای در \(H^1(A)\) است و دوگانی آن را با \(R\) جفت می‌کند، که یک دور نسبی است.
					پله را دورِ تاج بچرخانید: عبورها جابه‌جا می‌شوند، ولی شمارش عوض نمی‌شود.
				{/if}
			{:else if pair === 'core'}
				The fence along \(C\) never reaches the rim, so it is a class in \(H^1(A,\partial A)\); duality matches it with \(C\) itself. Drag the
				ends of the path: a path from the inner rim to the outer one scores \(1\), one that returns to the same rim scores \(0\), whatever way it takes.
			{:else}
				The fence along \(R\) counts how often a loop goes round, so it is a class in \(H^1(A)\); duality matches it with \(R\), read as a
				relative cycle. Turn the rung round the ring: the crossings move, the count does not.
			{/if}
		</p>
	</div>
</div>

<style>
	.top {
		display: flex;
		justify-content: center;
		padding: 0.8rem 1rem 0.2rem;
	}
	.top :global(.seg button) {
		direction: ltr;
	}
	.bd {
		fill: none;
		stroke: rgba(235, 229, 213, 0.6);
		stroke-width: 1.6;
		stroke-dasharray: 6 5;
	}
	.curve {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.own {
		stroke: var(--gold-bright);
		stroke-width: 3.4;
	}
	.test {
		stroke: var(--violet);
		stroke-width: 2.6;
	}
	.chev {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.chev.v {
		stroke: var(--violet);
	}
	.halo {
		fill: var(--rose);
		opacity: 0.3;
		filter: blur(3px);
	}
	.dot {
		fill: var(--rose);
		stroke: #fff4f8;
		stroke-width: 1.2;
	}
	.dot.neg {
		fill: #0c1222;
		stroke: var(--rose);
		stroke-width: 2;
	}
	.ad text.sgn {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 750;
		fill: var(--rose);
		text-anchor: middle;
		dominant-baseline: central;
		stroke: #0a0f1d;
		stroke-width: 4px;
		stroke-linejoin: round;
		paint-order: stroke;
		pointer-events: none;
	}
	.ctl {
		display: grid;
		gap: 0.6rem;
		padding: 0.8rem 1.2rem 1rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.pick {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 0.8rem;
	}
	.lbl {
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.sum {
		color: var(--ink-bright);
	}
	.read {
		margin: 0;
		color: var(--ink-dim);
		font-size: 0.86rem;
		line-height: 1.6;
		min-height: 4.8em;
	}
</style>
