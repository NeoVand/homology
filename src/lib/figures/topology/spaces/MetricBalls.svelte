<script lang="ts">
	// Three ways to measure distance in the plane. Left: two corners of a street
	// grid, to be dragged about, and the way of the crow, the taxi and the chess
	// king between them. Right: the open unit balls of the three distances (rims
	// dashed, because an open ball does not contain its rim).
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import { num, t } from '$lib/i18n';

	type C = [number, number]; // a corner of the grid, in blocks from the bottom left
	const S = 40; // block size
	const NX = 6;
	const NY = 4;
	const ox = 34;
	const oy = 48;
	const px = ([i, j]: C): [number, number] => [ox + i * S, oy + (NY - j) * S];
	let A = $state<C>([1, 0]);
	let B = $state<C>([5, 3]);
	const clamp = (v: number, hi: number) => Math.min(hi, Math.max(0, Math.round(v)));
	const corner = (x: number, y: number): C => [clamp((x - ox) / S, NX), clamp(NY - (y - oy) / S, NY)];

	const a = $derived(Math.abs(B[0] - A[0]));
	const b = $derived(Math.abs(B[1] - A[1]));
	const sx = $derived(Math.sign(B[0] - A[0]));
	const sy = $derived(Math.sign(B[1] - A[1]));
	const line = (cs: C[]) => cs.map((c) => px(c).join(',')).join(' ');
	// the taxi: half of the way across, most of the way up, the rest across, the rest up
	const taxi = $derived.by((): C[] => {
		const i = Math.ceil(a / 2) * sx;
		const j = Math.floor((2 * b) / 3) * sy;
		return [A, [A[0] + i, A[1]], [A[0] + i, A[1] + j], [B[0], A[1] + j], B];
	});
	// the king: diagonal moves first, then straight ones
	const king = $derived(
		Array.from({ length: Math.max(a, b) + 1 }, (_, k): C => [A[0] + sx * Math.min(k, a), A[1] + sy * Math.min(k, b)])
	);
	const d2 = $derived(Math.hypot(a, b));
	const d2tex = $derived(`\\cyc{d_2(A,B)=\\sqrt{${a}^2+${b}^2}${Number.isInteger(d2) ? '=' + d2 : '\\approx ' + d2.toFixed(2)}}`);
	/** the letters stand on the far sides of the two corners */
	const off = $derived.by(() => {
		const l = Math.hypot(a, b) || 1;
		return [(a * sx) / l, (b * sy) / l].map((v) => v * 21);
	});

	const cx = 486;
	const cy = 164;
	const u = 100;
	// on narrow plates the two panels stack, so each can be drawn larger
	let cw = $state(800);
	const narrow = $derived(cw < 520);
	const fr = $derived(narrow ? 10 : 8.5);
</script>

<div bind:clientWidth={cw}>
	<Svg
		viewBox={narrow ? '0 0 308 652' : '0 0 640 338'}
		maxHeight={narrow ? 760 : 380}
		label={t(
			`A street grid. From A to B it is ${d2.toFixed(2)} blocks in a straight line, ${a + b} by taxi and ${Math.max(a, b)} moves of a chess king. Beside it, the open balls of radius 1 of the three distances: a diamond inside a disk inside a square`,
			`چپ: شبکه‌ای از خیابان‌ها. از A تا B در خط راست ${num(+d2.toFixed(2))} بلوک، با تاکسی ${num(a + b)} بلوک و با شاهِ شطرنج ${num(Math.max(a, b))} حرکت راه است. راست: گوی‌های بازِ به شعاع ۱ برای این سه فاصله: لوزی درون قرص و قرص درون مربع`
		)}
	>
		<!-- the city -->
		<text x={ox + (NX * S) / 2} y={24} text-anchor="middle" class="t-ui">{t('THREE WAYS FROM A TO B', 'سه راه از A تا B')}</text>
		{#each Array(NX * NY) as _, k (k)}
			<rect x={ox + (k % NX) * S + 5} y={oy + Math.floor(k / NX) * S + 5} width={S - 10} height={S - 10} rx="3" fill="rgba(116,169,255,0.07)" stroke="rgba(116,169,255,0.16)" />
		{/each}
		<!-- (a glow filter would swallow a route that runs straight up or across) -->
		<polyline points={line(taxi)} fill="none" stroke="var(--teal)" stroke-opacity="0.18" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" />
		<polyline points={line(taxi)} fill="none" stroke="var(--teal)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" />
		<polyline points={line(king)} fill="none" stroke="var(--violet)" stroke-width="2" stroke-linejoin="round" />
		{#each king.slice(1, -1) as c, k (k)}
			<circle cx={px(c)[0]} cy={px(c)[1]} r="4" fill="var(--violet)" stroke="#060912" />
		{/each}
		<polyline points={line([A, B])} fill="none" stroke="var(--gold-bright)" stroke-width="2.4" stroke-dasharray="7 6" />
		<Handle x={px(A)[0]} y={px(A)[1]} r={fr} label={t('Corner A: drag it, or use the arrow keys', 'نقطهٔ A: آن را بکشید یا کلیدهای جهت‌دار را بزنید')} ondrag={([x, y]) => (A = corner(x, y))} onkey={(dx, dy) => (A = [clamp(A[0] + Math.sign(dx), NX), clamp(A[1] - Math.sign(dy), NY)])} />
		<Handle x={px(B)[0]} y={px(B)[1]} r={fr} label={t('Corner B: drag it, or use the arrow keys', 'نقطهٔ B: آن را بکشید یا کلیدهای جهت‌دار را بزنید')} ondrag={([x, y]) => (B = corner(x, y))} onkey={(dx, dy) => (B = [clamp(B[0] + Math.sign(dx), NX), clamp(B[1] - Math.sign(dy), NY)])} />
		<SvgTeX x={px(A)[0] - off[0]} y={px(A)[1] + off[1]} tex="A" size={16} color="var(--ink-bright)" w={20} h={20} />
		<SvgTeX x={px(B)[0] + off[0]} y={px(B)[1] - off[1]} tex="B" size={16} color="var(--ink-bright)" w={20} h={20} />
		<SvgTeX x={ox + (NX * S) / 2} y={oy + NY * S + 46} tex={d2tex} size={14.5} w={280} h={24} />
		<SvgTeX x={ox + (NX * S) / 2} y={oy + NY * S + 72} tex={`\\bdy{d_1(A,B)=${a}+${b}=${a + b}}`} size={14.5} w={280} h={24} />
		<SvgTeX x={ox + (NX * S) / 2} y={oy + NY * S + 98} tex={`\\chn{d_\\infty(A,B)=\\max(${a},${b})=${Math.max(a, b)}}`} size={14.5} w={280} h={24} />

		<!-- the unit balls (below the city on narrow plates) -->
		<g transform={narrow ? 'translate(-332 326)' : undefined}>
			<text x={cx} y={24} text-anchor="middle" class="t-ui">{t('OPEN BALLS OF RADIUS 1', 'گوی‌های باز به شعاع ۱')}</text>
			<rect x={cx - u} y={cy - u} width={2 * u} height={2 * u} fill="rgba(164,147,255,0.12)" stroke="var(--violet)" stroke-width="2" stroke-dasharray="7 5" />
			<circle {cx} {cy} r={u} fill="#141a30" />
			<circle {cx} {cy} r={u} fill="rgba(242,208,143,0.13)" stroke="var(--gold-bright)" stroke-width="2" stroke-dasharray="7 5" />
			<path d="M{cx - u} {cy}L{cx} {cy - u}L{cx + u} {cy}L{cx} {cy + u}Z" fill="#13202f" />
			<path d="M{cx - u} {cy}L{cx} {cy - u}L{cx + u} {cy}L{cx} {cy + u}Z" fill="rgba(95,214,207,0.17)" stroke="var(--teal)" stroke-width="2" stroke-dasharray="7 5" />
			<circle {cx} {cy} r="4.5" fill="var(--ink-bright)" />
			<SvgTeX x={cx} y={cy + 17} tex="x" size={16} color="var(--ink-bright)" w={16} h={18} />
			<SvgTeX x={cx + 0.33 * u} y={cy - 0.33 * u} tex={'\\bdy{d_1}'} size={16} w={30} h={22} />
			<SvgTeX x={cx + 0.605 * u} y={cy - 0.605 * u} tex={'\\cyc{d_2}'} size={16} w={30} h={22} />
			<SvgTeX x={cx + 0.85 * u} y={cy - 0.87 * u} tex={'\\chn{d_\\infty}'} size={16} w={40} h={22} />
			<SvgTeX x={cx} y={cy + u + 30} tex={'\\bdy{\\lozenge}\\subset\\cyc{\\bigcirc}\\subset\\chn{\\square}'} size={17} w={200} h={26} />
		</g>
	</Svg>
</div>
