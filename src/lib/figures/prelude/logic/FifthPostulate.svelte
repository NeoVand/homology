<script lang="ts">
	// One sentence replaced: how many lines through P never meet the line below? In the plane exactly one, on a sphere none, in the disk of Poincaré
	// as many as you like. The same words, three worlds (lines.ts has the geometry).
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { ARC, C, DROP, P3, circle, depth, look, meets, type Pt, type World } from './lines';

	let world = $state<World>('plane');
	let deg = $state(34);
	const a = $derived((deg * Math.PI) / 180);
	const hit = $derived(meets(world, a));

	const S = $derived(world === 'plane' ? 118 : 140);
	const O = $derived<Pt>(world === 'plane' ? [240, 120] : [240, 156]);
	const at = ([x, y]: Pt): Pt => [O[0] + S * x, O[1] - S * y];
	const P = $derived(at(world === 'sphere' ? look(P3) : [0, 0]));
	const R3 = Math.PI / 180;

	const line = (p: Pt[]) => (p.length ? 'M' + p.map((q) => at(q).map((v) => v.toFixed(1)).join(' ')).join('L') : '');
	/** a great circle, in its near and its far half */
	function round(f: (s: number) => [number, number, number]) {
		const N = 180;
		const out = { near: '', far: '' };
		for (let i = 0; i < N; i++) {
			const [p, q] = [f((2 * Math.PI * i) / N), f((2 * Math.PI * (i + 1)) / N)];
			const [x, y] = [at(look(p)), at(look(q))];
			out[depth(p) + depth(q) > 0 ? 'near' : 'far'] += `M${x[0].toFixed(1)} ${x[1].toFixed(1)}L${y[0].toFixed(1)} ${y[1].toFixed(1)}`;
		}
		return out;
	}
	const through = (d: number) => {
		const [c, s] = [Math.cos(d * R3), Math.sin(d * R3)];
		const k = world === 'plane' ? 4 : 1;
		return line([[-k * c, -k * s], [k * c, k * s]]);
	};
	const equator = $derived(round((s) => [Math.cos(s), Math.sin(s), 0]));
	const second = $derived(round((s) => circle(a, s)));
	/** the line below, in the disk: from rim to rim */
	const arc = $derived.by(() => {
		const half = Math.atan2(Math.sqrt(1 - 1 / (C * C)), C - 1 / C);
		return line(Array.from({ length: 61 }, (_, i): Pt => { const u = half * (i / 30 - 1); return [ARC * Math.sin(u), -C + ARC * Math.cos(u)]; }));
	});
	/** the lines through P that never meet the one below: a sample of them */
	const free = $derived(world === 'disk' ? Array.from({ length: 13 }, (_, i) => -36 + 6 * i) : world === 'plane' ? [0] : []);

	const says = $derived(
		world === 'plane'
			? hit
				? Math.abs(hit[0]) * S > 236
					? t('They meet, far outside the picture. Turn it until they never do.', 'به هم می‌رسند، ولی خیلی بیرون از تصویر. آن‌قدر بچرخانیدش که هیچ‌وقت نرسند.')
					: t('They meet.', 'به هم می‌رسند.')
				: t('This one never meets it, and it is the only one.', 'این یکی هیچ‌وقت به آن نمی‌رسد، و تنها خطی است که نمی‌رسد.')
			: world === 'sphere'
				? t('They meet, and once more on the far side. Turn as you like: they always meet.', 'به هم می‌رسند، و یک بار دیگر هم آن پشت. هر جور بچرخانیدش باز به هم می‌رسند.')
				: hit
					? t('They meet.', 'به هم می‌رسند.')
					: t('They never meet, and there are endlessly many like this one.', 'هیچ‌وقت به هم نمی‌رسند، و بی‌نهایت خطِ دیگر هم همین‌طورند.')
	);
	const rule = $derived({
		plane: t('Lines: the straight ones. Parallels through \\(P\\): exactly one. The angles of a triangle add up to \\(180°\\).', 'خط: همان خطِ راستِ همیشگی. موازی‌هایی که از \\(P\\) می‌گذرند: دقیقاً یکی. جمعِ زاویه‌های مثلث \\(180°\\) است.'),
		sphere: t('Lines: the great circles, like the equator. Parallels through \\(P\\): none. The angles of a triangle add up to more than \\(180°\\).', 'خط: دایره‌های عظیمه، مثلِ خطِ استوا. موازی‌هایی که از \\(P\\) می‌گذرند: هیچ. جمعِ زاویه‌های مثلث از \\(180°\\) بیشتر است.'),
		disk: t('Lines: the arcs that meet the rim at right angles, and the diameters. Parallels through \\(P\\): endlessly many. The angles of a triangle add up to less than \\(180°\\).', 'خط: کمان‌هایی که عمود به لبه می‌رسند، و قطرها. موازی‌هایی که از \\(P\\) می‌گذرند: بی‌نهایت تا. جمعِ زاویه‌های مثلث از \\(180°\\) کمتر است.')
	}[world]);
	function go(w: World) {
		world = w;
		deg = 34;
		if (w === 'disk') deg = 60;
	}
</script>

<div class="fifth">
	<Svg viewBox="0 0 480 312" maxHeight={340} label={t('A line, a point beside it, and a second line through the point', 'یک خط، نقطه‌ای کنارش، و خطِ دومی که از آن نقطه می‌گذرد')}>
		<defs>
			<clipPath id="fp-sheet"><rect x="4" y="8" width="472" height="296" rx="10" /></clipPath>
			<clipPath id="fp-disk"><circle cx={O[0]} cy={O[1]} r={S} /></clipPath>
			<radialGradient id="fp-ball" cx="0.38" cy="0.3" r="0.85"><stop offset="0" class="b0" /><stop offset="1" class="b1" /></radialGradient>
		</defs>
		{#if world === 'plane'}<rect x="4" y="8" width="472" height="296" rx="10" class="sheet" />{:else}<circle cx={O[0]} cy={O[1]} r={S} class={world === 'sphere' ? 'ball' : 'sheet'} />{/if}
		<g clip-path="url(#{world === 'plane' ? 'fp-sheet' : 'fp-disk'})">
			{#if world === 'sphere'}
				<path d={equator.far} class="line far" /><path d={second.far} class="turn far" />
				<path d={equator.near} class="line" /><path d={second.near} class="turn" />
			{:else}
				{#each free as d (d)}<path d={through(d)} class="free" />{/each}
				<path d={world === 'plane' ? line([[-4, -DROP], [4, -DROP]]) : arc} class="line" />
				<path d={through(deg)} class="turn" class:never={!hit} />
			{/if}
		</g>
		{#if hit}{@const h = at(hit)}{#if h[0] > 8 && h[0] < 472}<circle cx={h[0]} cy={h[1]} r="7" class="hit" />{/if}{/if}
		<circle cx={P[0]} cy={P[1]} r="6" class="p" />
		<SvgTeX x={P[0]} y={P[1] - 24} tex="P" size={17} w={30} h={26} />
	</Svg>
	<p class="says" aria-live="polite">{says}</p>
	<p class="rule">{@html renderMathInText(rule)}</p>
	<Controls>
		<Segmented bind:value={() => world, go} label={t('Which world', 'کدام دنیا')} options={[{ value: 'plane', label: t('A plane', 'صفحه') }, { value: 'sphere', label: t('A sphere', 'کره') }, { value: 'disk', label: t('A disk', 'قرص') }]} />
		<Slider bind:value={deg} min={-88} max={88} step={2} label={t('Turn the line', 'خط را بچرخانید')} format={(v) => `${v < 0 ? '−' : ''}${num(Math.abs(v))}°`} />
	</Controls>
</div>

<style>
	.fifth {
		padding: 0.7rem 0 0;
	}
	.fifth :global(svg) {
		direction: ltr;
	}
	.sheet {
		fill: var(--day, #f7f1e2) var(--night, #101a34);
		stroke: var(--line);
	}
	.b0 {
		stop-color: var(--day, #ffffff) var(--night, #2b3f73);
	}
	.b1 {
		stop-color: var(--day, #d9dfec) var(--night, #0b1329);
	}
	.ball {
		fill: url(#fp-ball);
		stroke: var(--line);
	}
	.line {
		fill: none;
		stroke: var(--blue);
		stroke-width: 3;
	}
	.turn {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 3;
	}
	.turn.never {
		stroke: var(--teal);
	}
	.far {
		opacity: 0.25;
	}
	.free {
		fill: none;
		stroke: var(--teal);
		stroke-width: 1.4;
		opacity: 0.4;
	}
	.hit {
		fill: none;
		stroke: var(--rose);
		stroke-width: 2.6;
	}
	.p {
		fill: var(--ink-bright);
	}
	.says,
	.rule {
		max-width: 36rem;
		margin: 0.5rem auto 0 !important;
		padding: 0 1rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		color: var(--ink-bright);
	}
	.says {
		min-height: 3.3em;
	}
	.rule {
		min-height: 3.4em;
		margin: 0.2rem auto 0.4rem !important;
		font-size: 0.93rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	@container figure (max-width: 38rem) {
		.fifth {
			padding: 0.5rem 0.6rem 0;
		}
		.says {
			min-height: 3.2em;
		}
		.rule {
			min-height: 8em;
		}
	}
</style>
