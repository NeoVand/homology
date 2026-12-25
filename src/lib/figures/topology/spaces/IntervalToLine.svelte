<script lang="ts">
	// (0, 1) and ℝ are homeomorphic. Bend the interval into a half circle and shine
	// a light from its centre: the shadow of the point x on the line below is
	// tan(π(x − 1/2)), and every point of the line is the shadow of exactly one x.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';

	let x = $state(0.76);
	let cw = $state(800);
	const narrow = $derived(cw < 520);

	const CX = 320;
	const CY = 118;
	const R = 112;
	const LINE = 262; // the line lies one unit (LINE − CY) below the centre
	const UNIT = LINE - CY;
	const FLAT = 44;
	const LEN = Math.PI * R; // bending keeps the length

	const flat = (u: number) => CX + (u - 0.5) * LEN;
	const ang = (u: number) => Math.PI * (u - 0.5);
	const bent = (u: number): [number, number] => [CX + R * Math.sin(ang(u)), CY + R * Math.cos(ang(u))];
	const shadow = (u: number) => Math.tan(ang(u));
	const marks = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

	const clamp = (u: number) => Math.max(0.005, Math.min(0.995, u));
	const y = $derived(shadow(x));
	const [bx, by] = $derived(bent(x));
	const view = $derived(narrow ? [136, 504] : [0, 640]);
	const px = $derived(CX + y * UNIT);
	const outside = $derived(px > view[1] - 14 || px < view[0] + 14);
	/** the ray, cut off at the edge of the picture */
	const end = $derived.by((): [number, number] => {
		if (!outside) return [px, LINE];
		const ex = px > CX ? view[1] : view[0];
		return [ex, CY + (LINE - CY) * ((ex - CX) / (px - CX))];
	});
</script>

<div class="il" bind:clientWidth={cw}>
	<Svg
		viewBox={narrow ? '136 14 368 290' : '0 14 640 290'}
		maxHeight={380}
		label={t(
			'The open interval from 0 to 1, the same interval bent into a half circle, and the whole number line below it. A ray from the centre of the half circle through the point x lands on the line',
			'بازهٔ بازِ ۰ تا ۱، همان بازه که به شکل نیم‌دایره خم شده، و زیر آن‌ها کلِ خط اعداد. پرتوی نوری از مرکز نیم‌دایره از نقطهٔ x رد می‌شود و روی خط می‌افتد'
		)}
	>
		<!-- nine evenly spaced points and their shadows -->
		{#each marks as u (u)}
			{@const b = bent(u)}
			{@const sx = CX + shadow(u) * UNIT}
			{@const k = Math.min(1, ((view[1] - view[0]) / 2) / Math.abs(sx - CX || 1))}
			<line x1={CX} y1={CY} x2={CX + k * (sx - CX)} y2={CY + k * UNIT} stroke="rgba(242,208,143,0.13)" stroke-width="1" />
			<circle cx={flat(u)} cy={FLAT} r="2.6" fill="var(--ink-faint)" />
			<circle cx={b[0]} cy={b[1]} r="2.6" fill="var(--ink-faint)" />
			{#if k === 1}<circle cx={sx} cy={LINE} r="2.6" fill="var(--teal)" fill-opacity="0.7" />{/if}
		{/each}

		<!-- the interval, flat -->
		<line x1={flat(0)} y1={FLAT} x2={flat(1)} y2={FLAT} stroke="var(--ink)" stroke-width="3" />
		<line x1={flat(0)} y1={FLAT} x2={flat(x)} y2={FLAT} stroke="var(--gold)" stroke-width="3" />
		{#each [0, 1] as u (u)}
			<circle cx={flat(u)} cy={FLAT} r="5" fill="#0b1020" stroke="var(--ink)" stroke-width="2" />
			<SvgTeX x={flat(u)} y={FLAT + 20} tex={String(u)} size={14} w={18} h={18} />
		{/each}

		<!-- and bent -->
		<path d="M{CX - R} {CY} A{R} {R} 0 0 0 {CX + R} {CY}" fill="none" stroke="var(--ink)" stroke-width="3" />
		<path d="M{CX - R} {CY} A{R} {R} 0 0 0 {bx} {by}" fill="none" stroke="var(--gold)" stroke-width="3" />
		<line x1={CX - R} y1={CY} x2={CX + R} y2={CY} stroke="rgba(200,192,170,0.22)" stroke-width="1" stroke-dasharray="3 5" />
		{#each [CX - R, CX + R] as ex (ex)}
			<circle cx={ex} cy={CY} r="5" fill="#0b1020" stroke="var(--ink)" stroke-width="2" />
		{/each}

		<!-- the line -->
		<line x1={view[0]} y1={LINE} x2={view[1]} y2={LINE} stroke="var(--teal)" stroke-width="3" />
		{#each narrow ? [-1, 0, 1] : [-2, -1, 0, 1, 2] as k (k)}
			<line x1={CX + k * UNIT} y1={LINE - 6} x2={CX + k * UNIT} y2={LINE + 6} stroke="var(--teal)" stroke-width="1.4" />
			<SvgTeX x={CX + k * UNIT} y={LINE + 21} tex={String(k)} size={14} w={26} h={18} color="var(--ink-dim)" />
		{/each}
		<SvgTeX x={y > 0 ? view[0] + 18 : view[1] - 18} y={LINE - 20} tex={'\\R'} size={18} w={26} h={22} color="var(--teal)" />

		<!-- the ray through x -->
		<line x1={CX} y1={CY} x2={end[0]} y2={end[1]} stroke="var(--gold-bright)" stroke-width="1.8" stroke-dasharray="6 5" />
		<circle cx={CX} cy={CY} r="4" fill="var(--gold-bright)" />
		<Handle
			x={bx}
			y={by}
			r={8}
			label={t('The point x on the bent interval: drag it, or use the arrow keys', 'نقطهٔ x روی بازهٔ خمیده: آن را بکشید یا کلیدهای جهت‌دار را بزنید')}
			valuetext={x.toFixed(2)}
			ondrag={([mx, my]) => (x = clamp(Math.atan2(mx - CX, Math.max(1e-6, my - CY)) / Math.PI + 0.5))}
			onkey={(dx, dy) => (x = clamp(x + 0.01 * (dx || -dy)))}
		/>
		<Handle
			x={flat(x)}
			y={FLAT}
			r={8}
			label={t('The point x on the straight interval: drag it, or use the arrow keys', 'نقطهٔ x روی بازهٔ راست: آن را بکشید یا کلیدهای جهت‌دار را بزنید')}
			valuetext={x.toFixed(2)}
			ondrag={([mx]) => (x = clamp((mx - CX) / LEN + 0.5))}
			onkey={(dx, dy) => (x = clamp(x + 0.01 * (dx || -dy)))}
		/>
		<SvgTeX x={flat(x)} y={FLAT - 19} tex="x" size={17} w={20} h={20} color="var(--gold-bright)" />
		{#if !outside}
			<Handle
				x={px}
				y={LINE}
				r={8}
				color="var(--teal)"
				label={t('The shadow y on the line: drag it, or use the arrow keys', 'سایهٔ y روی خط: آن را بکشید یا کلیدهای جهت‌دار را بزنید')}
				valuetext={y.toFixed(2)}
				ondrag={([mx]) => (x = clamp(Math.atan((mx - CX) / UNIT) / Math.PI + 0.5))}
				onkey={(dx, dy) => (x = clamp(Math.atan(y + 0.05 * (dx || -dy)) / Math.PI + 0.5))}
			/>
			<SvgTeX x={px + (px > CX ? 15 : -15)} y={LINE - 18} tex="y" size={17} w={20} h={20} color="var(--teal)" />
		{/if}
	</Svg>
	<div class="read ui" aria-live="polite">
		<span class="f"><TeX tex={`x=${x.toFixed(3)}\\ \\longmapsto\\ y=\\tan\\bigl(\\pi(x-\\tfrac12)\\bigr)=${y.toFixed(2)}`} /></span>
		<span class="say">
			{outside
				? t('The shadow is off the picture, but it is still a point of the line.', 'سایه از قاب بیرون رفته، ولی هنوز نقطه‌ای از خط است.')
				: t('Every x has one shadow, and every point of the line is the shadow of one x.', 'هر x یک سایه دارد و هر نقطهٔ خط سایهٔ یک x است.')}
		</span>
	</div>
</div>

<style>
	.il {
		padding-top: 0.4rem;
	}
	.read {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: baseline;
		gap: 0.2rem 1.4rem;
		padding: 0.7rem 1rem 0.85rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
		font-size: 0.85rem;
		color: var(--ink-dim);
	}
	.f {
		direction: ltr;
		color: var(--ink);
	}
	.say {
		flex-basis: 100%;
		text-align: center;
		text-wrap: balance;
	}
</style>
