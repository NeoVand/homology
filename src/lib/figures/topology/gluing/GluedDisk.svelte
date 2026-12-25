<script lang="ts">
	// What a small disk about a glued point looked like before the gluing: on an edge two halves,
	// at the corner of the torus four quarters. On the right the pieces lie together again.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { t } from '$lib/i18n';
	import { home, pieces, type Glue, type P } from './patch';

	let cw = $state(800);
	const narrow = $derived(cw < 520);

	let glue = $state<Glue>('torus');
	type Where = 'inside' | 'edge' | 'corner' | 'free';
	const spots: Record<Exclude<Where, 'free'>, P> = { inside: [0.36, 0.62], edge: [1, 0.62], corner: [1, 1] };
	let where = $state<Where>('inside');
	const at = new Tween<P>([...spots.inside], { easing: cubicInOut });
	const p = $derived(at.current);
	$effect(() => {
		if (where !== 'free') at.set([...spots[where]], { duration: prefersReducedMotion.current ? 0 : 900 });
	});

	const R = 0.21;
	const S = 210;
	const o = $derived(narrow ? { x: 55, y: 40, dx: 160, dy: 388, r: 74 } : { x: 60, y: 45, dx: 455, dy: 150, r: 92 });
	const px = ([x, y]: P) => [o.x + x * S, o.y + (1 - y) * S];
	const path = (poly: P[], f: (q: P) => number[]) => 'M' + poly.map((q) => f(q).map((v) => v.toFixed(2)).join(' ')).join('L') + 'Z';

	const HUES = ['var(--violet)', 'var(--teal)', 'var(--gold)', 'var(--rose)'];
	const hue = (m: number, n: number) => HUES[(m ? 1 : 0) + (n ? 2 : 0)];
	const parts = $derived(pieces(glue, p, R));
	/** the same point, wherever it lies in the square */
	const twins = $derived.by(() => {
		const seen = new Map<string, P>();
		const near = (v: number) => (v < 1e-3 ? [0, -1] : v > 1 - 1e-3 ? [0, 1] : [0]);
		for (const n of near(p[1])) for (const m of near(p[0])) {
			const q = home(glue, m, n, p);
			seen.set(q.map((v) => v.toFixed(3)).join(), q);
		}
		return [...seen.values()];
	});
	/** the disk, enlarged: coordinates measured from its centre */
	const big = $derived((q: P) => [o.dx + ((q[0] - p[0]) / R) * o.r, o.dy - ((q[1] - p[1]) / R) * o.r]);

	let svgEl = $state<SVGSVGElement>();
	let held = $state(false);
	const snap = (v: number) => {
		const c = Math.min(1, Math.max(0, v));
		return c < 0.045 ? 0 : c > 0.955 ? 1 : c;
	};
	function put(q: P) {
		where = 'free';
		at.set([snap(q[0]), snap(q[1])], { duration: 0 });
	}
	function drag(e: PointerEvent) {
		if (!held) return;
		const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgEl!.getScreenCTM()!.inverse());
		put([(q.x - o.x) / S, 1 - (q.y - o.y) / S]);
	}
	function key(e: KeyboardEvent) {
		const d: Record<string, P> = { ArrowRight: [0.05, 0], ArrowLeft: [-0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] };
		const s = d[e.key];
		if (!s) return;
		e.preventDefault();
		put([p[0] + s[0], p[1] + s[1]]);
	}
	const sides = $derived(
		glue === 'klein' ? { top: { label: 'a', dir: -1 as const, marks: 1 as const, color: 'var(--gold-bright)' } } : {}
	);
	const say = $derived(
		parts.length === 1
			? t('One whole disk. Nothing is glued here.', 'یک قرصِ کامل. اینجا چیزی به چیزی نچسبیده.')
			: twins.length === 4
				? t('Four corners, four quarter-disks. Glued together, they fill one whole turn.', 'چهار گوشه و چهار ربعِ قرص. کنارِ هم که بچسبند، یک دورِ کامل را پر می‌کنند.')
				: twins.length === 2
					? t('Two points on two edges, each with half a disk. The gluing makes them one point with a whole disk.', 'دو نقطه روی دو ضلع، هر کدام با نیم‌قرصی دورش. وقتی بچسبند، یک نقطه می‌شوند با یک قرصِ کامل.')
					: t('Before the gluing the disk was in pieces. Together they are a round disk like any other.', 'قبل از چسباندن، این قرص چند تکه بود. تکه‌ها کنارِ هم قرصی معمولی می‌سازند.')
	);
</script>

<div bind:clientWidth={cw}>
	<Svg
		bind:svg={svgEl}
		viewBox={narrow ? '0 0 320 505' : '0 0 600 300'}
		maxHeight={narrow ? 540 : 320}
		label={t('A glued square with a point and the pieces of a small disk about it, and beside it the disk put together', 'مربعی با ضلع‌های چسبیده، یک نقطه و تکه‌های قرصِ کوچکِ دورش، و کنارش همان قرص که تکه‌هایش کنارِ هم آمده‌اند')}
	>
		<GluingSquare preset="torus" {sides} x={o.x} y={o.y} size={S} />
		{#each parts as q (`${q.m},${q.n}`)}
			<path d={path(q.flat, px)} class="piece" style:--c={hue(q.m, q.n)} />
			<path d={path(q.whole, big)} class="piece" style:--c={hue(q.m, q.n)} />
		{/each}
		<circle cx={o.dx} cy={o.dy} r={o.r} class="rim" />
		<circle cx={o.dx} cy={o.dy} r="5" class="dot" />
		{#each twins as q (q.join())}
			<circle cx={px(q)[0]} cy={px(q)[1]} r="5" class="dot" />
		{/each}
		<text x={o.dx} y={o.dy + o.r + 26} class="t-ui cap" text-anchor="middle">{t('AFTER THE GLUING', 'بعد از چسباندن')}</text>
		<SvgTeX x={narrow ? 160 : 328} y={narrow ? 292 : o.dy} tex={narrow ? '\\downarrow' : '\\longrightarrow'} size={20} w={50} h={26} color="var(--ink-dim)" />
		<g
			class="grip"
			role="slider"
			tabindex="0"
			aria-label={t('The point', 'نقطه')}
			aria-valuemin={0}
			aria-valuemax={1}
			aria-valuenow={+p[0].toFixed(2)}
			aria-valuetext={`${p[0].toFixed(2)}, ${p[1].toFixed(2)}`}
			onpointerdown={(e) => {
				if (e.button) return;
				held = true;
				(e.currentTarget as Element).setPointerCapture(e.pointerId);
			}}
			onpointermove={drag}
			onpointerup={() => (held = false)}
			onpointercancel={() => (held = false)}
			onkeydown={key}
		>
			<circle cx={px(p)[0]} cy={px(p)[1]} r="24" class="hit" />
			<circle cx={px(p)[0]} cy={px(p)[1]} r="8" class="knob" />
		</g>
	</Svg>
</div>
<p class="readout" aria-live="polite">{say}</p>
<Controls>
	<Segmented
		bind:value={glue}
		label={t('Surface', 'سطح')}
		options={[
			{ value: 'torus', label: t('torus', 'چنبره') },
			{ value: 'klein', label: t('Klein bottle', 'بطری کلاین') }
		]}
	/>
	<Segmented
		bind:value={where}
		label={t('Where the point is', 'جای نقطه')}
		options={[
			{ value: 'inside', label: t('inside', 'وسط') },
			{ value: 'edge', label: t('on an edge', 'روی ضلع') },
			{ value: 'corner', label: t('at a corner', 'سرِ گوشه') }
		]}
	/>
</Controls>

<style>
	.piece {
		fill: color-mix(in srgb, var(--c) 42%, transparent);
		stroke: var(--c);
		stroke-width: 1.3;
		stroke-linejoin: round;
	}
	.rim {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 1.4;
	}
	.dot {
		fill: var(--ink);
	}
	.cap {
		letter-spacing: 0.08em;
	}
	:global([lang='fa']) .cap {
		letter-spacing: 0;
	}
	.hit {
		fill: transparent;
	}
	.grip {
		cursor: grab;
		touch-action: none;
		outline: none;
	}
	.grip:active {
		cursor: grabbing;
	}
	.knob {
		fill: var(--panel-solid);
		stroke: var(--ink);
		stroke-width: 2.6;
	}
	.grip:hover .knob,
	.grip:focus-visible .knob {
		fill: var(--ink);
	}
	.readout {
		margin: 0;
		padding: 0.2rem 1rem 0.9rem;
		text-align: center;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.cap {
			font-size: 13px;
		}
	}
</style>
