<script lang="ts">
	// The infinite cyclic cover, as a tower. For the unknot the floors are disks
	// and every loop shrinks. For the trefoil each floor is a hexagon with
	// opposite sides glued and a hole in the middle, and the shift carries it one
	// floor up with a sixth of a turn; slid back down, the loop a has become b.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { num, t } from '$lib/i18n';
	import { classTeX, corners, HOLE, loop, shifted, turn, type P2 } from './stack';

	let knot = $state<'unknot' | 'trefoil'>('trefoil');
	let k = $state(1);
	let shrunk = $state(false);
	let cw = $state(800);
	const narrow = $derived(cw < 560);

	const still = () => (prefersReducedMotion.current ? 0 : 900);
	const climb = Tween.of(() => k, { duration: still });
	const small = Tween.of(() => (shrunk ? 0 : 1), { duration: () => still() * 1.6 });

	// ---- the tower ----
	const S = 158; // screen size of the arrow a
	const TILT = 0.34;
	const GAP = 46;
	const FLOORS = 7;
	let yaw = $state(0.22);
	const cx = 165;
	const base = 366;
	const at = (p: P2, h: number): P2 => {
		const [x, y] = turn(p, yaw);
		return [cx + x * S, base - h * GAP - y * S * TILT];
	};
	const path = (ps: P2[]) => 'M ' + ps.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L ') + ' Z';
	const circle = (r: number, h: number, c: P2 = [0, 0]) =>
		path(Array.from({ length: 48 }, (_, i) => at([c[0] + r * Math.cos((i * Math.PI) / 24), c[1] + r * Math.sin((i * Math.PI) / 24)], h)));
	const sideHue = ['var(--teal)', 'var(--violet)', 'var(--rose)'];

	/** an arrowhead on the segment p→q (screen points) at fraction s */
	function head(p: P2, q: P2, size: number, s = 0.8): string {
		const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
		const [ux, uy] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
		const [x, y] = [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
		return `M ${x - ux * size - uy * size * 0.7} ${y - uy * size + ux * size * 0.7} L ${x} ${y} L ${x - ux * size + uy * size * 0.7} ${y - uy * size - ux * size * 0.7}`;
	}

	const floors = $derived(Array.from({ length: FLOORS }, (_, h) => h));
	const settled = $derived(Math.abs(climb.current - k) < 0.01);
	const now = $derived(loop(climb.current));

	let held = false;
	let lastX = 0;
	function down(e: PointerEvent) {
		if (e.button) return;
		held = true;
		lastX = e.clientX;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (!held) return;
		yaw += (e.clientX - lastX) / 140;
		lastX = e.clientX;
	}

	// ---- the ground floor from above ----
	const plan = $derived(narrow ? { x: 165, y: 560, s: 150 } : { x: 470, y: 205, s: 176 });
	const flat = (p: P2): P2 => [plan.x + p[0] * plan.s, plan.y - p[1] * plan.s];
	const six = [0, 1, 2, 3, 4, 5].map((i) => ({ i, tex: classTeX(shifted(i)), at: turn([0.69, 0], (i * Math.PI) / 3) }));
	const power = $derived(k === 0 ? 'a' : k === 1 ? 't\\,a' : `t^${k}a`);
</script>

<div bind:clientWidth={cw}>
	<Svg
		viewBox={knot === 'unknot' ? '0 0 330 440' : narrow ? '0 0 330 716' : '0 0 620 440'}
		maxHeight={narrow && knot === 'trefoil' ? 700 : 430}
		label={knot === 'unknot'
			? t('A tower of round floors, one above the other, with a loop on the lowest one.', 'برجی از طبقه‌های گرد که روی هم‌اند، با حلقه‌ای روی پایین‌ترین طبقه.')
			: t(
					'A tower of hexagonal floors with a hole through the middle. A gold arrow crosses one floor from side to side, and on each higher floor its copy is turned by a sixth of a turn. Beside it, the lowest floor seen from above.',
					'برجی از طبقه‌های شش‌ضلعی با سوراخی در وسط. پیکانی طلایی روی یک طبقه از ضلعی به ضلعِ روبه‌رو می‌رود، و نسخه‌اش در هر طبقهٔ بالاتر یک ششمِ دور چرخیده است. کنارِ آن پایین‌ترین طبقه از بالا دیده می‌شود.'
				)}
	>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<g class="tower" onpointerdown={down} onpointermove={move} onpointerup={() => (held = false)} onpointercancel={() => (held = false)}>
			<rect x="20" y="0" width="290" height="440" fill="transparent" />
			{#each [base + 34, 30] as y, i (i)}
				{#each [-1, 0, 1] as d (d)}
					<circle {cx} cy={y + d * 9 + (i ? -14 : 24)} r="2" class="dots" />
				{/each}
			{/each}
			{#each floors as h (h)}
				<g class="floor" class:high={h === FLOORS - 1}>
					{#if knot === 'trefoil'}
						<path d={path(corners.map((c) => at(c, h))) + ' ' + circle(HOLE, h)} class="plate" fill-rule="evenodd" />
						{#each corners as c, i (i)}
							{@const p = at(corners[(i + 5) % 6], h)}
							{@const q = at(c, h)}
							<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="side" style="stroke:{sideHue[i % 3]}" />
						{/each}
						<path d={circle(HOLE, h)} class="hole" />
						{#if h < k && settled}
							{@const [p, q] = loop(h).map((x) => at(x, h))}
							<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="old" />
							<path d={head(p, q, 8)} class="old" />
						{/if}
						{#if h === 0 && k > 0 && settled}
							{@const [p, q] = loop(k).map((x) => at(x, 0))}
							{@const [p2, q2] = loop(k).map((x) => at(x, k))}
							<line x1={p[0]} y1={p[1]} x2={p2[0]} y2={p2[1]} class="drop" />
							<line x1={q[0]} y1={q[1]} x2={q2[0]} y2={q2[1]} class="drop" />
							<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="down" />
							<path d={head(p, q, 8)} class="down" style="stroke-dasharray:none" />
						{/if}
						{#if Math.floor(climb.current + 0.001) === h}
							{@const [p, q] = now.map((x) => at(x, climb.current))}
							<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="now" />
							<path d={head(p, q, 10)} class="now" />
						{/if}
					{:else}
						<path d={circle(0.58, h)} class="plate" />
						<path d={circle(0.58, h)} class="rim" />
						{#if h === 0}
							<path d={circle(0.3 * small.current + 0.012, 0, [0.1, -0.06])} class="now" />
						{/if}
					{/if}
				</g>
			{/each}
			{#if knot === 'trefoil'}
				{#each [0, 1, 2, 3, 4, 5, 6] as h (h)}
					<text x="30" y={base - h * GAP + 5} class="t-ui count" class:on={h === k}>{num(h)}</text>
				{/each}
			{/if}
		</g>

		{#if knot === 'trefoil'}
			<path d={path(corners.map(flat))} class="plate big" />
			{#each corners as c, i (i)}
				{@const p = flat(corners[(i + 5) % 6])}
				{@const q = flat(c)}
				<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="side big" style="stroke:{sideHue[i % 3]}" />
			{/each}
			<circle cx={plan.x} cy={plan.y} r={HOLE * plan.s} class="hole big" />
			{#each six as d (d.i)}
				{#if d.i < k && settled}
					{@const [p, q] = loop(d.i).map(flat)}
					<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="old thin" />
				{/if}
			{/each}
			{#if true}
				{@const [p, q] = now.map(flat)}
				<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} class="now" />
				<path d={head(p, q, 12, 0.86)} class="now" />
			{/if}
			{#each six as d (d.i)}
				{@const [x, y] = flat(d.at)}
				<SvgTeX {x} {y} tex={d.tex} size={18} w={64} h={28} color={d.i === k % 6 ? 'var(--gold-bright)' : 'var(--ink-faint)'} />
			{/each}
			<text x={plan.x} y={plan.y + plan.s * 0.58 + 48} class="t-ui cap" text-anchor="middle">{t('FLOOR 0, FROM ABOVE', 'طبقهٔ صفر، از بالا')}</text>
		{/if}
	</Svg>
</div>

<p class="readout" aria-live="polite">
	{#if knot === 'unknot'}
		{shrunk
			? t('The loop has shrunk to a point. On these floors every loop does.', 'حلقه جمع شد و به یک نقطه رسید. روی این طبقه‌ها هر حلقه‌ای همین‌طور می‌شود.')
			: t('A loop on a floor of the unknot’s stack. The floors are disks.', 'حلقه‌ای روی یکی از طبقه‌های برجِ گرهِ بدیهی. طبقه‌ها قرص‌اند.')}
	{:else if k === 0}
		{t('The loop a, on floor 0. It leaves by one side and comes back by the opposite one, which is glued to it.', 'حلقهٔ a در طبقهٔ صفر. از یک ضلع بیرون می‌رود و از ضلعِ روبه‌رو برمی‌گردد، چون این دو به هم چسبیده‌اند.')}
	{:else if k === 6}
		<TeX tex="t^6a = a" />{t(': after six floors the loop has turned all the way round.', ': بعد از شش طبقه حلقه یک دورِ کامل چرخیده است.')}
	{:else}
		{t(`On floor ${k} the loop has turned by ${k === 1 ? 'a sixth' : `${k} sixths`} of a turn. Slide it straight down to floor 0: `, `در طبقهٔ ${num(k)} حلقه به اندازهٔ ${k === 1 ? 'یک‌ششمِ' : `${num(k)} تا یک‌ششمِ`} دور چرخیده است. یک‌راست پایین بیاوریدش تا طبقهٔ صفر: `)}<TeX tex={`${power} = ${classTeX(shifted(k))}`} />.
	{/if}
</p>
<Controls>
	<Segmented
		bind:value={knot}
		label={t('Knot', 'گره')}
		options={[
			{ value: 'unknot', label: t('unknot', 'گرهِ بدیهی') },
			{ value: 'trefoil', label: t('trefoil', 'سه‌پَر') }
		]}
	/>
	{#if knot === 'trefoil'}
		<Button onclick={() => k--} disabled={k === 0}>{t('One floor down', 'یک طبقه پایین')}</Button>
		<Button onclick={() => k++} disabled={k === 6}>{t('One floor up', 'یک طبقه بالا')}</Button>
	{:else}
		<Button onclick={() => (shrunk = !shrunk)}>{shrunk ? t('Draw the loop again', 'حلقه را دوباره بکش') : t('Let it shrink', 'بگذار جمع شود')}</Button>
	{/if}
</Controls>

<style>
	.tower {
		cursor: grab;
		touch-action: pan-y;
	}
	.tower:active {
		cursor: grabbing;
	}
	.plate {
		fill: color-mix(in srgb, var(--blue) 15%, var(--panel-solid));
		fill-opacity: 0.72;
		stroke: none;
	}
	.plate.big {
		fill-opacity: 1;
	}
	.high {
		opacity: 0.75;
	}
	.side {
		stroke-width: 2;
		stroke-linecap: round;
	}
	.side.big {
		stroke-width: 3;
	}
	.rim {
		fill: none;
		stroke: var(--blue);
		stroke-width: 2;
	}
	.hole {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 1.4;
	}
	.hole.big {
		fill: var(--panel-solid);
	}
	.old,
	.now,
	.down,
	.drop {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.old {
		stroke: var(--gold-bright);
		stroke-width: 2;
		opacity: 0.45;
	}
	.old.thin {
		opacity: 0.22;
	}
	.now {
		stroke: var(--gold-bright);
		stroke-width: 3.6;
	}
	.down {
		stroke: var(--gold-bright);
		stroke-width: 2.4;
		stroke-dasharray: 6 5;
	}
	.drop {
		stroke: var(--gold-bright);
		stroke-width: 1.2;
		stroke-dasharray: 2 5;
		opacity: 0.8;
	}
	.dots {
		fill: var(--ink-faint);
	}
	.count {
		font-size: 13px;
		fill: var(--ink-faint);
	}
	.count.on {
		fill: var(--gold-bright);
		font-weight: 700;
	}
	.cap {
		letter-spacing: 0.08em;
	}
	:global([lang='fa']) .cap {
		letter-spacing: 0;
	}
	.readout {
		margin: 0;
		min-height: 3.2em;
		padding: 0.2rem 1rem 0.7rem;
		text-align: center;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
