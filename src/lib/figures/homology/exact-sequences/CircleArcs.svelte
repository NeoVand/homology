<script lang="ts">
	// The circle as the union of two overlapping arcs U (upper) and V (lower).
	// Their intersection has two pieces. The loop z splits as u + v, and the
	// connecting map sends [z] to [∂u] = [p] − [q] in H₀(U ∩ V). The reader pulls
	// the arcs apart, and moves the cut points p and q inside the overlap.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Mark from '$lib/components/ui/Mark.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';

	let apart = $state(0);
	/** angles of the cut points, in degrees; each stays inside its piece of the overlap */
	let pa = $state(180);
	let qa = $state(0);

	const C: [number, number] = [230, 206];
	const R = 104;
	const LAP = 25; // half the angle covered by one piece of the overlap
	const d = $derived(66 * apart);
	const pt = (deg: number, r = R, dy = 0): [number, number] => {
		const a = (deg * Math.PI) / 180;
		return [C[0] + r * Math.cos(a), C[1] - r * Math.sin(a) + dy];
	};
	/** arc from a to b degrees (counterclockwise on screen) at radius r, moved down by dy */
	const arc = (a: number, b: number, r: number, dy = 0) => {
		const s = pt(a, r, dy);
		const e = pt(b, r, dy);
		const large = b - a > 180 ? 1 : 0;
		return `M ${s[0]} ${s[1]} A ${r} ${r} 0 ${large} 0 ${e[0]} ${e[1]}`;
	};
	const chev = (deg: number, dy = 0) => {
		// small arrowhead pointing counterclockwise at angle deg
		const a = (deg * Math.PI) / 180;
		const [x, y] = pt(deg, R, dy);
		const ux = -Math.sin(a);
		const uy = -Math.cos(a); // screen direction of increasing angle
		return `M ${x - ux * 7 - uy * 6} ${y - uy * 7 + ux * 6} L ${x + ux * 4} ${y + uy * 4} L ${x - ux * 7 + uy * 6} ${y - uy * 7 - ux * 6}`;
	};
	const P = $derived(pt(pa));
	const Q = $derived(pt(qa));

	// ── dragging p and q ──
	let svg = $state<SVGSVGElement>();
	let held = $state<'p' | 'q' | null>(null);
	function local(e: PointerEvent): [number, number] {
		const m = svg!.getScreenCTM()!.inverse();
		const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
		return [q.x, q.y];
	}
	const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
	function grab(e: PointerEvent, which: 'p' | 'q') {
		held = which;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function move(e: PointerEvent) {
		if (!held || !svg) return;
		const [x, y] = local(e);
		const a = (Math.atan2(C[1] - y, x - C[0]) * 180) / Math.PI;
		if (held === 'q') qa = clamp(a, -LAP + 4, LAP - 4);
		else pa = clamp(a < 0 ? a + 360 : a, 180 - LAP + 4, 180 + LAP - 4);
	}
	function key(e: KeyboardEvent, which: 'p' | 'q') {
		const s = e.key === 'ArrowUp' ? 3 : e.key === 'ArrowDown' ? -3 : 0;
		if (!s) return;
		e.preventDefault();
		if (which === 'q') qa = clamp(qa + s, -LAP + 4, LAP - 4);
		else pa = clamp(pa - s, 180 - LAP + 4, 180 + LAP - 4);
	}
</script>

<Svg
	bind:svg
	viewBox="0 0 460 412"
	maxHeight={430}
	label={t('A circle covered by two overlapping arcs U and V; their overlap has two pieces, with a point p in one and q in the other', 'دایره‌ای که دو کمانِ U و V آن را پوشانده‌اند و روی هم افتاده‌اند؛ قسمتِ مشترکشان دو تکه است، نقطهٔ p در یکی و نقطهٔ q در آن یکی')}
>
	<!-- guide lines from the loose ends of u and v to the overlap -->
	{#if apart > 0.04}
		{#each [P, Q] as e, i (i)}
			<line x1={e[0]} y1={e[1] - d + 9} x2={e[0]} y2={e[1] + d - 9} class="guide" />
		{/each}
	{/if}
	<!-- the two open sets, drawn as wide translucent bands slightly off the circle -->
	<path d={arc(-LAP, 180 + LAP, R + 14 * (1 - apart), -d)} class="u" />
	<path d={arc(180 - LAP, 360 + LAP, R - 14 * (1 - apart), d)} class="v" />
	<!-- the overlap: two short arcs -->
	<path d={arc(180 - LAP, 180 + LAP, R)} class="w" />
	<path d={arc(-LAP, LAP, R)} class="w" />
	<!-- the loop z = u + v -->
	<path d={arc(qa, pa, R, -d)} class="loop u-part" />
	<path d={arc(pa, 360 + qa, R, d)} class="loop v-part" />
	<path d={chev(90, -d)} class="chev up" />
	<path d={chev(270, d)} class="chev vp" />
	{#if apart > 0.04}
		<circle cx={P[0]} cy={P[1] - d} r="4.5" class="end blue" />
		<circle cx={Q[0]} cy={Q[1] - d} r="4.5" class="end blue" />
		<circle cx={P[0]} cy={P[1] + d} r="4.5" class="end violet" />
		<circle cx={Q[0]} cy={Q[1] + d} r="4.5" class="end violet" />
	{/if}
	{#each [{ id: 'p', at: P, dx: -28, name: t('Cut point p', 'نقطهٔ برشِ p') }, { id: 'q', at: Q, dx: 28, name: t('Cut point q', 'نقطهٔ برشِ q') }] as h (h.id)}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<g
			class="handle"
			class:held={held === h.id}
			role="slider"
			tabindex="0"
			aria-label={h.name}
			aria-valuenow={Math.round(h.id === 'p' ? 180 - pa : qa)}
			aria-valuemin={-LAP + 4}
			aria-valuemax={LAP - 4}
			onpointerdown={(e) => grab(e, h.id as 'p' | 'q')}
			onpointermove={move}
			onpointerup={() => (held = null)}
			onpointercancel={() => (held = null)}
			onkeydown={(e) => key(e, h.id as 'p' | 'q')}
		>
			<circle cx={h.at[0]} cy={h.at[1]} r="24" fill="transparent" />
			<circle cx={h.at[0]} cy={h.at[1]} r="7.5" class="pt" />
		</g>
		<SvgTeX x={h.at[0] + h.dx} y={h.at[1]} tex={h.id === 'p' ? '+p' : '-q'} size={19} color="var(--gold-bright)" w={34} h={26} />
	{/each}
	<SvgTeX x={C[0]} y={C[1] - R - d - 34} tex={'U'} size={20} color="var(--blue)" w={30} h={26} />
	<SvgTeX x={C[0]} y={C[1] + R + d + 33} tex={'V'} size={20} color="var(--violet)" w={30} h={26} />
	<SvgTeX x={C[0]} y={C[1] - R - d + 24} tex={'u'} size={18} color="var(--blue)" w={30} h={24} />
	<SvgTeX x={C[0]} y={C[1] + R + d - (38 - 14 * apart)} tex={'v'} size={18} color="var(--violet)" w={30} h={24} />
	<SvgTeX x={C[0]} y={C[1] - 16} tex={'z = u + v'} size={18} color="var(--ink-bright)" w={120} h={26} />
	<SvgTeX x={C[0]} y={C[1] + 14} tex={'\\partial u = p - q'} size={18} color="var(--gold-bright)" w={140} h={26} />
	<SvgTeX x={C[0] + R + 86} y={C[1] - 34} tex={'U\\cap V'} size={17} color="var(--gold-bright)" w={70} h={22} />
</Svg>

<div class="ask ui">
	<span class="q">{t('Is there a path from q to p?', 'از \u2066q\u2069 به \u2066p\u2069 راهی هست؟')}</span>
	<span class="a blue"><Mark ok /> {t('inside', 'داخلِ')} <TeX tex={'U'} />{t(': yes,', ': بله،')} <TeX tex={'u'} /></span>
	<span class="a violet"><Mark ok /> {t('inside', 'داخلِ')} <TeX tex={'V'} />{t(': yes,', ': بله،')} <TeX tex={'-v'} /></span>
	<span class="a gold"><Mark ok={false} /> {t('inside', 'داخلِ')} <TeX tex={'U\\cap V'} />{t(': no', ': نه')}</span>
</div>
<Controls>
	<Timeline bind:value={apart} from={t('together', 'کنار هم')} to={t('pulled apart', 'جدا از هم')} label={t('Pulling the two arcs apart', 'دور کردنِ دو کمان از هم')} duration={1.6} />
</Controls>

<style>
	.u,
	.v {
		fill: none;
		stroke-width: 17;
		stroke-linecap: round;
	}
	.u {
		stroke: rgba(116, 169, 255, 0.32);
	}
	.v {
		stroke: rgba(164, 147, 255, 0.34);
	}
	.w {
		fill: none;
		stroke: rgba(244, 215, 156, 0.5);
		stroke-width: 11;
		stroke-linecap: round;
		filter: url(#glow);
	}
	.loop {
		fill: none;
		stroke-width: 3.2;
	}
	.u-part {
		stroke: var(--blue);
	}
	.v-part {
		stroke: var(--violet);
	}
	.chev {
		fill: none;
		stroke-width: 2.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.chev.up {
		stroke: var(--blue);
	}
	.chev.vp {
		stroke: var(--violet);
	}
	.guide {
		stroke: rgba(244, 215, 156, 0.4);
		stroke-width: 1.2;
		stroke-dasharray: 3 5;
	}
	.end {
		stroke: #060912;
		stroke-width: 1.2;
	}
	.end.blue {
		fill: var(--blue);
	}
	.end.violet {
		fill: var(--violet);
	}
	.pt {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.4;
		transition: r 0.2s var(--ease);
	}
	.handle {
		cursor: grab;
		touch-action: none;
		outline: none;
	}
	.handle:hover .pt,
	.handle.held .pt,
	.handle:focus-visible .pt {
		r: 10px;
		stroke: #fff;
	}
	.handle.held {
		cursor: grabbing;
	}
	.ask {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: baseline;
		gap: 0.35rem 1.2rem;
		padding: 0.2rem 1rem 0.9rem;
		font-size: 0.88rem;
	}
	.q {
		color: var(--ink-dim);
	}
	.a.blue {
		color: var(--blue);
	}
	.a.violet {
		color: var(--violet);
	}
	.a.gold {
		color: var(--gold-bright);
	}
</style>
