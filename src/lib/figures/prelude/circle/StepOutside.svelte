<script lang="ts">
	// One metre more, and one step beside it (from the sixth film). A rope that is one metre longer than the way round floats 16 centimetres above
	// the ground, on a football and on the Earth: the picture is true to scale, and only the ground gets flatter. Then a pond whose edge the
	// reader pulls about: the way one step beside it is always 2π steps longer (pond.ts), because on the way one turns round once.
	import { asset } from '$app/paths';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { N, STEP, beside, dent, length, pond, settle, turning } from './pond';
	import { along, type Pt } from './way';

	const TAU = 2 * Math.PI;
	let view = $state<'rope' | 'pond'>('rope');
	let W = $state(640);
	const narrow = $derived(W < 560);
	// (both pictures are equally high, so that nothing below them moves)
	const H = $derived(narrow ? 384 : 326);

	// ── the rope, true to scale
	const THINGS: { name: string; r: number; size: string }[] = [
		{ name: t('a football', 'یک توپِ فوتبال'), r: 0.11, size: t('11 cm', '۱۱ سانتی‌متر') },
		{ name: t('a cartwheel', 'یک چرخِ گاری'), r: 0.6, size: t('60 cm', '۶۰ سانتی‌متر') },
		{ name: t('a pond', 'یک برکه'), r: 10, size: t('10 m', '۱۰ متر') },
		{ name: t('a town', 'یک شهر'), r: 2000, size: t('2 km', '۲ کیلومتر') },
		{ name: t('the Moon', 'ماه'), r: 1737000, size: t('1,737 km', '۱٬۷۳۷ کیلومتر') },
		{ name: t('the Earth', 'زمین'), r: 6371000, size: t('6,371 km', '۶٬۳۷۱ کیلومتر') }
	];
	let which = $state(5);
	const large = new Tween(Math.log10(6371000), { easing: cubicInOut });
	function choose(i: number) {
		which = i;
		large.set(Math.log10(THINGS[i].r), { duration: prefersReducedMotion.current ? 0 : 1100 });
	}
	const scale = $derived(narrow ? 290 : 390);
	const GAP = 1 / TAU;
	const soft = (x: number, a: number, b: number) => {
		const z = Math.min(1, Math.max(0, (x - a) / (b - a)));
		return z * z * (3 - 2 * z);
	};
	const r = $derived(10 ** large.current * scale);
	const gap = $derived(GAP * scale);
	const top = $derived(H * (narrow ? 0.4 : 0.37) + H * 0.33 * soft(large.current, -0.96, 0.7));
	/** the round line with this radius (in pixels) whose highest point is at y; it may be as large as the Earth */
	const bow = (rad: number, y: number) =>
		'M' +
		Array.from({ length: 41 }, (_, i) => {
			const x = -0.56 * W + (1.12 * W * i) / 40;
			return `${(W / 2 + x).toFixed(1)} ${(y + (x * x) / (rad + Math.sqrt(Math.max(0, rad * rad - x * x)))).toFixed(2)}`;
		}).join('L');
	const flat = $derived(r > 2 * W);
	const cat = $derived(soft(large.current, 0.55, 1));
	const ch = $derived(gap - 9);

	// ── the pond
	let edge = $state.raw<Pt[]>(pond());
	let walk = $state(1);
	const way = $derived(beside(edge));
	const len = $derived(along(way));
	const turn = $derived(turning(way));
	const px = $derived(narrow ? Math.min(57, (W - 24) / 5.8) : 60);
	const [ox, oy] = $derived(narrow ? [W / 2, 154] : [0.37 * W, H / 2]);
	const pt = ([x, y]: Pt) => `${(ox + px * x).toFixed(2)} ${(oy - px * y).toFixed(2)}`;
	const closed = (P: Pt[]) => 'M' + P.map(pt).join('L') + 'Z';
	/** how far the walker has come: so many points, and a part of the next piece */
	const at = $derived.by(() => {
		const d = walk * len[N];
		let i = 0;
		while (i < N - 1 && len[i + 1] < d) i++;
		const f = Math.min(1, (d - len[i]) / Math.max(1e-9, len[i + 1] - len[i]));
		const mix = (P: Pt[]): Pt => [P[i][0] + (P[(i + 1) % N][0] - P[i][0]) * f, P[i][1] + (P[(i + 1) % N][1] - P[i][1]) * f];
		return { i, here: mix(way), shore: mix(edge), turn: walk >= 1 ? turn[N] : turn[i] + (turn[i + 1] - turn[i]) * f };
	});
	const gone = $derived('M' + [...way.slice(0, at.i + 1), at.here].map(pt).join('L') + (walk >= 1 ? 'Z' : ''));
	const first = $derived(Math.atan2(way[1][1] - way[0][1], way[1][0] - way[0][0]));
	const SPOTS = [40, 136, 232, 328, 424];
	let from: Pt[] | null = null;
	/** (no higher and no lower than there is room in the picture) */
	const level = (y: number, d: number) => Math.min(2, Math.max(-2, y + d)) - y;
	function drag(k: number, p: [number, number]) {
		from ??= edge;
		const q = from[SPOTS[k]];
		edge = dent(from, SPOTS[k], [(p[0] - ox) / px - q[0], level(q[1], (oy - p[1]) / px - q[1])]);
		walk = 1;
	}
	function drop() {
		from = null;
		edge = settle(edge);
	}
	// the dial: how far the walker has turned
	const DR = $derived(narrow ? 34 : 50);
	const [dx, dy] = $derived(narrow ? [W / 2 - 62, H - 42] : [0.82 * W, H / 2 - 24]);
	const pie = $derived.by(() => {
		const a = Math.max(-TAU, Math.min(TAU, at.turn));
		if (Math.abs(a) > TAU - 1e-3) return '';
		return `M ${dx} ${dy} H ${dx + DR} A ${DR} ${DR} 0 ${Math.abs(a) > Math.PI ? 1 : 0} ${a > 0 ? 0 : 1} ${dx + DR * Math.cos(a)} ${dy - DR * Math.sin(a)} Z`;
	});

	const metres = (v: number) => {
		const s = v < 100 ? v.toFixed(2).replace(/^(\d\d\.\d)\d$/, '$1') : Math.floor(v).toLocaleString('en-US');
		return num(s.replace('.', t('.', '٫')).replaceAll(',', t(',', '٬')));
	};
	const eq = $derived.by(() => {
		if (view === 'rope') return `\\(\\cyc{h} = \\dfrac{1\\,\\mathrm m}{2\\pi} \\approx \\cyc{16\\,\\mathrm{cm}}\\)`;
		const [a, b] = [length(edge) / STEP, len[N] / STEP];
		return `\\(\\cyc{${b.toFixed(2)}} - ${a.toFixed(2)} = ${(b - a).toFixed(2)} \\approx 2\\pi\\)`;
	});
	const sub = $derived.by(() => {
		if (view === 'rope') {
			const [w, l] = [THINGS[which], TAU * THINGS[which].r];
			const it = which > 3 ? w.name : t(`${w.name}`, w.name);
			return t(`Once round ${it} (radius ${w.size}) is ${metres(l)} m. With a rope of ${metres(l + 1)} m there are 16 cm of room everywhere.`, `دورِ ${it} (به شعاعِ ${w.size}) ${metres(l)} متر است. با طنابی به طولِ ${metres(l + 1)} متر، همه‌جا ۱۶ سانتی‌متر جا می‌ماند.`);
		}
		if (walk < 1) return t('Where the edge bends towards you, you turn back a little. The dial shows how far you have turned.', 'هر جا که لبهٔ برکه تو می‌رود، شما کمی برمی‌گردید. صفحهٔ مدرج نشان می‌دهد تا اینجا چقدر چرخیده‌اید.');
		return t('Your way, minus the edge of the pond, in steps. All in all you have turned round once.', 'راهِ شما منهای لبهٔ برکه، به قدم. روی هم یک دورِ کامل چرخیده‌اید.');
	});
</script>

<div class="pic" class:soft={view === 'rope' && r > 80} bind:clientWidth={W} style="height:{H}px">
	{#if view === 'rope'}
		<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('The ground of a round thing and a rope above it, true to scale', 'سطحِ یک چیزِ گرد و طنابی بالای آن، با مقیاسِ درست')}>
			{#if flat}
				<path d="{bow(r, top)} V {H + 4} H {-0.1 * W} Z" class="ground" />
				<path d={bow(r, top)} class="skin" />
			{:else}
				<circle cx={W / 2} cy={top + r} {r} class="ground" />
				<circle cx={W / 2} cy={top + r} {r} class="skin" />
			{/if}
			{#if cat > 0.01}
				<image href={asset('/pictures/cat.webp')} x={W / 2 - 24 - ch * 3.2} y={top - ch + 2} width={ch * 3.2} height={ch} opacity={cat} preserveAspectRatio="xMaxYMax meet" />
			{/if}
			{#each ['rope', 'twist'] as c (c)}
				{#if flat}<path d={bow(r + gap, top - gap)} class={c} />{:else}<circle cx={W / 2} cy={top + r} r={r + gap} pathLength={c === 'twist' ? 8 * Math.round((TAU * (r + gap)) / 8) : undefined} class={c} />{/if}
			{/each}
			<path d="M {W / 2} {top - 1} V {top - gap + 4} M {W / 2 - 6} {top - 1} h 12 M {W / 2 - 6} {top - gap + 4} h 12" class="size" />
			<text x={W / 2} y={top - gap - 19} dy="0.34em" class="cm ui">{t('16 cm', '۱۶ سانتی‌متر')}</text>
		</Svg>
	{:else}
		<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('A pond with dents from above, a way one step beside its edge, and a dial that shows how far the walker has turned', 'برکه‌ای فرورفته و برآمده از بالا، راهی که همه‌جا یک قدم از لبه‌اش فاصله دارد، و صفحهٔ مدرجی که نشان می‌دهد رهگذر چقدر چرخیده است')}>
			<path d={closed(way)} class="gravel" style="stroke-width:{0.62 * px}" />
			<path d={closed(edge)} class="water" />
			<path d={closed(way)} class="rest" />
			<path d={gone} class="way" />
			<path d={closed(edge)} class="shore" />
			<path d="M {pt(at.here)} L {pt(at.shore)}" class="step" />
			{#each SPOTS as i, k (k)}
				<Handle
					x={ox + px * edge[i][0]}
					y={oy - px * edge[i][1]}
					r={6.5}
					color="var(--blue)"
					label={t(`the edge of the pond, place ${k + 1} of 5: drag it, or use the arrow keys`, `لبهٔ برکه، جای ${num(k + 1)} از ۵: بکشیدش یا کلیدهای جهت را بزنید`)}
					ondrag={(p) => drag(k, p)}
					onend={drop}
					onkey={(a, b) => {
						edge = settle(dent(edge, i, [0.12 * Math.sign(a), level(edge[i][1], -0.12 * Math.sign(b))]));
						walk = 1;
					}}
				/>
			{/each}
			<path
				d="M 9 0 L -6 6.4 L -2.6 0 L -6 -6.4 Z"
				class="who"
				transform="translate({pt(at.here).replace(' ', ',')}) rotate({(-(first + at.turn) * 180) / Math.PI})"
			/>
			<circle cx={dx} cy={dy} r={DR} class="dial" />
			{#if pie}<path d={pie} class="pie" />{:else}<circle cx={dx} cy={dy} r={DR} class="pie" />{/if}
			<path d="M {dx} {dy} L {dx + DR * Math.cos(at.turn)} {dy - DR * Math.sin(at.turn)}" class="hand" />
			<circle cx={dx} cy={dy} r="3" class="hub" />
			{#if narrow}
				<text x={dx + DR + 14} y={dy - 9} dy="0.34em" class="cap ui start">{t('how far you', 'تا اینجا')}</text>
				<text x={dx + DR + 14} y={dy + 9} dy="0.34em" class="cap ui start">{t('have turned', 'چقدر چرخیده‌اید')}</text>
			{:else}
				<text x={dx} y={dy + DR + 24} class="cap ui">{t('how far you have turned', 'تا اینجا چقدر چرخیده‌اید')}</text>
			{/if}
		</Svg>
	{/if}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={view}
		label={t('What to go round', 'دورِ چه چیزی')}
		options={[
			{ value: 'rope', label: t('One metre more', 'یک متر بیشتر') },
			{ value: 'pond', label: t('One step beside it', 'یک قدم آن‌طرف‌تر') }
		]}
	/>
	{#if view === 'rope'}
		<Slider bind:value={() => which, choose} min={0} max={5} step={1} label={t('Round', 'دورِ')} format={(i) => THINGS[i].name} />
	{:else}
		<Timeline bind:value={walk} duration={9} even label={t('Walk round the pond', 'دورِ برکه راه بروید')} />
	{/if}
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 0.6rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.pic.soft {
		overflow: hidden;
		mask-image: linear-gradient(#000 74%, transparent);
	}
	.ground {
		fill: var(--day, #cfd9e8) var(--night, #16244a);
	}
	.skin {
		fill: none;
		stroke: var(--teal);
		stroke-width: 2.4;
	}
	.rope,
	.twist {
		fill: none;
		stroke: var(--gold);
		stroke-width: 8;
	}
	.twist {
		stroke: var(--day, rgba(70, 40, 0, 0.5)) var(--night, rgba(20, 10, 0, 0.55));
		stroke-dasharray: 1.8 6.2;
	}
	.size {
		fill: none;
		stroke: var(--ink-bright);
		stroke-width: 1.6;
	}
	.cm {
		font-size: 16px;
		text-anchor: middle;
		fill: var(--ink-bright);
	}
	.gravel {
		fill: none;
		stroke: var(--day, #ddd8cc) var(--night, #2b3357);
		stroke-linejoin: round;
	}
	.water {
		fill: var(--day, #cfe3ee) var(--night, #0b1836);
	}
	.shore {
		fill: none;
		stroke: var(--blue);
		stroke-width: 2.4;
	}
	.rest,
	.way {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.4;
		opacity: 0.4;
	}
	.way {
		stroke-width: 3.2;
		stroke-linejoin: round;
		stroke-linecap: round;
		opacity: 1;
	}
	.step {
		stroke: var(--teal);
		stroke-width: 2.4;
	}
	.who {
		fill: var(--ink-bright);
		stroke: var(--panel-solid);
		stroke-width: 1.4;
		stroke-linejoin: round;
	}
	.dial {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.4;
	}
	.pie {
		fill: color-mix(in srgb, var(--gold) 30%, transparent);
		stroke: var(--gold);
		stroke-width: 1.6;
		stroke-linejoin: round;
	}
	.hand {
		stroke: var(--ink-bright);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.hub {
		fill: var(--ink-bright);
	}
	.cap {
		font-size: 13px;
		text-anchor: middle;
		fill: var(--ink-dim);
	}
	.cap.start {
		text-anchor: start;
	}
	.readout {
		text-align: center;
		padding: 0.3rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink-bright);
		min-height: 2.9rem;
		display: grid;
		place-items: center;
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
		min-height: 3.3em;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 6.6em;
		}
	}
</style>
