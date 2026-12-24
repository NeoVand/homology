<script lang="ts">
	// A continuous bijection that is not a homeomorphism: the half-open interval
	// [0, 1) is bent round until its two ends meet on the circle. Forwards nothing
	// tears; run backwards, the circle rips open at p, and the arc U around p, with
	// two neighbours p and q in it, falls into two pieces at opposite ends.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { t } from '$lib/i18n';

	type P = [number, number];
	let s = $state(0); // 0: the interval, 1: the circle
	let cw = $state(800);
	const narrow = $derived(cw < 520);

	const EPS = 0.12;
	const Q = 0.94; // the neighbour q of p
	const TAU = Math.PI * 2;
	const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

	// where the interval and the circle stand; on narrow plates one above the other
	const g = $derived(narrow ? { w: 340, h: 520, ix: 170, iy: 84, len: 250, cx: 160, cy: 366, r: 92 } : { w: 640, h: 330, ix: 168, iy: 158, len: 250, cx: 496, cy: 158, r: 92 });

	/** the string at stage s, as points for u = 0, 1/N, …, 1: an arc that turns through 360°·s, tipped over so that it ends as f says */
	const N = 200;
	function bend(k: number): P[] {
		const len = lerp(g.len, TAU * g.r, k);
		const pts: P[] = [[0, 0]];
		for (let i = 0; i < N; i++) {
			const phi = (-Math.PI / 2) * k + TAU * k * ((i + 0.5) / N - 0.5);
			const [x, y] = pts[i];
			pts.push([x + (len / N) * Math.cos(phi), y - (len / N) * Math.sin(phi)]);
		}
		const mx = pts.reduce((a, p) => a + p[0], 0) / (N + 1);
		const my = pts.reduce((a, p) => a + p[1], 0) / (N + 1);
		const X = lerp(g.ix, g.cx, k);
		const Y = lerp(g.iy, g.cy, k);
		return pts.map(([x, y]) => [x - mx + X, y - my + Y]);
	}
	const string = $derived(bend(s));
	const at = (u: number) => string[Math.round(u * N)];
	const path = (a: number, b: number) => 'M' + string.slice(Math.round(a * N), Math.round(b * N) + 1).map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L');

	const closed = $derived(s > 0.999);
	/** the labels step back while the string sweeps past them */
	const clear = $derived(0.12 + 0.88 * Math.abs(2 * s - 1) ** 1.5);
	const status = $derived(
		s < 0.001
			? t('The teal set is in two pieces, at opposite ends of the interval.', 'مجموعهٔ فیروزه‌ای دو تکه است، در دو سرِ بازه.')
			: closed
				? t('Now it is one piece, the arc U around p. Go back and watch p and q.', 'حالا یک تکه است: کمانِ U در اطرافِ p. به عقب برگردید و p و q را تماشا کنید.')
				: t('Bending tears nothing. Going back, the circle opens at p and its neighbour q ends up at the far end.', 'خم کردن چیزی را پاره نمی‌کند. در راهِ برگشت، دایره در p باز می‌شود و همسایه‌اش q به آن سرِ دیگر می‌افتد.')
	);
	const label = $derived((u: number, side: number): P => {
		// beside the string, along its normal at u
		const i = Math.min(N - 1, Math.round(u * N));
		const [a, b] = [string[i], string[i + 1]];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		return [string[i][0] + (side * (b[1] - a[1])) / l, string[i][1] - (side * (b[0] - a[0])) / l];
	});
</script>

<div class="wt" bind:clientWidth={cw}>
	<Svg
		viewBox="0 0 {g.w} {g.h}"
		maxHeight={narrow ? 620 : 380}
		label={t(
			'The interval from 0 to 1, with 0 included and 1 left out, bends round until it closes into a circle. A small arc around the point where the ends meet comes from two separate pieces at the two ends of the interval',
			'بازهٔ ۰ تا ۱ که ۰ را دارد و ۱ را ندارد، خم می‌شود تا به شکل دایره بسته شود. کمان کوچکی در اطراف نقطه‌ای که دو سر در آن به هم می‌رسند، از دو تکهٔ جدا در دو سر بازه می‌آید'
		)}
	>
		<!-- where the string starts and where it ends -->
		<line x1={g.ix - g.len / 2} y1={g.iy} x2={g.ix + g.len / 2} y2={g.iy} stroke="rgba(235,229,213,0.24)" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round" />
		<circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="rgba(235,229,213,0.24)" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round" />
		<g opacity={clear}>
			<SvgTeX x={g.ix} y={g.iy - 44} tex={'[0,1)'} size={18} w={80} h={24} />
			<SvgTeX x={g.cx} y={g.cy} tex={'S^1'} size={20} w={40} h={26} />
			<SvgTeX x={g.ix - g.len / 2} y={g.iy + 26} tex="0" size={15} w={20} h={20} color={s < 0.02 ? 'var(--ink)' : 'var(--ink-faint)'} />
			<SvgTeX x={g.ix + g.len / 2} y={g.iy + 26} tex="1" size={15} w={20} h={20} color={s < 0.02 ? 'var(--ink)' : 'var(--ink-faint)'} />
			<SvgTeX x={g.ix} y={g.iy + 62} tex={'\\bdy{f^{-1}(U)=[0,\\varepsilon)\\cup(1-\\varepsilon,1)}'} size={15} w={280} h={24} />
			{#if narrow}
				<SvgTeX x={g.cx} y={g.cy + g.r + 40} tex={'f(t)=(\\cos 2\\pi t,\\ \\sin 2\\pi t)'} size={15} w={240} h={24} color="var(--gold-bright)" />
				<path d="M{g.cx} 174 V236" fill="none" stroke="rgba(242,208,143,0.55)" stroke-width="1.8" marker-end="url(#arrow-gold)" />
				<SvgTeX x={g.cx + 16} y={205} tex="f" size={17} w={24} h={22} color="var(--gold-bright)" />
			{:else}
				<SvgTeX x={g.cx} y={g.cy + g.r + 40} tex={'f(t)=(\\cos 2\\pi t,\\ \\sin 2\\pi t)'} size={16} w={260} h={24} color="var(--gold-bright)" />
				<path d="M308 {g.iy} H376" fill="none" stroke="rgba(242,208,143,0.55)" stroke-width="1.8" marker-end="url(#arrow-gold)" />
				<SvgTeX x={342} y={g.iy - 15} tex="f" size={17} w={24} h={22} color="var(--gold-bright)" />
			{/if}
		</g>

		<!-- the string itself -->
		<path d={path(0, 1)} fill="none" stroke="#080d1a" stroke-width="9" />
		<path d={path(0, 1)} fill="none" stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round" />
		{#each [path(0, EPS), path(1 - EPS, 1)] as d, i (i)}
			<path {d} fill="none" stroke="var(--teal)" stroke-opacity="0.2" stroke-width="16" stroke-linecap="round" />
			<path {d} fill="none" stroke="var(--teal)" stroke-width="7" stroke-linecap="round" />
		{/each}
		{#if !closed}
			<circle cx={at(1)[0]} cy={at(1)[1]} r="6" fill="#0b1020" stroke="var(--ink)" stroke-width="2" />
		{/if}
		<circle cx={at(Q)[0]} cy={at(Q)[1]} r="5.5" fill="var(--rose)" stroke="#060912" stroke-width="1.4" />
		<circle cx={at(0)[0]} cy={at(0)[1]} r="7" fill="var(--gold-bright)" stroke="#060912" stroke-width="1.4" />
		<SvgTeX x={label(0, 22)[0]} y={label(0, 22)[1]} tex="p" size={17} w={20} h={20} color="var(--gold-bright)" />
		<SvgTeX x={label(Q, 22)[0]} y={label(Q, 22)[1]} tex="q" size={17} w={20} h={20} color="var(--rose)" />
		{#if closed}
			<SvgTeX x={label(EPS * 0.8, 24)[0]} y={label(EPS * 0.8, 24)[1]} tex={'\\bdy{U}'} size={18} w={24} h={22} />
		{/if}
	</Svg>
	<div class="bar ui">
		<p class="status" aria-live="polite">{status}</p>
		<Timeline bind:value={s} duration={3.2} loop from={t('interval', 'بازه')} to={t('circle', 'دایره')} label={t('Wrapping the interval round the circle, and back', 'پیچیدنِ بازه دور دایره و برگشت')} />
	</div>
</div>

<style>
	.wt {
		padding-top: 0.4rem;
	}
	.bar {
		padding: 0.6rem 1.2rem 0.8rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.status {
		margin: 0 0 0.3rem;
		min-height: 1.6em;
		font-size: 0.85rem;
		color: var(--ink-dim);
		text-align: center;
		text-wrap: balance;
	}
	@container figure (max-width: 34rem) {
		.status {
			min-height: 4.6em;
		}
	}
</style>
