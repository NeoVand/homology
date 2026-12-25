<script lang="ts">
	// A film that shrinks a loop is a square. Three of its edges stay at the basepoint: draw them
	// together, and the square is a disk filled by the frames of the film.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t as tr } from '$lib/i18n';
	import { bag, type P } from './bag';

	let cw = $state(800);
	const narrow = $derived(cw < 520);

	let time = $state(0.3);
	const m = new Tween(0, { easing: cubicInOut });
	const closed = $derived(m.target > 0.5);

	const R = 100;
	/** the square on the left stays as it is; on a phone only the one that closes is drawn */
	const panels = $derived(narrow ? [{ x: 160, m: m.current, live: true }] : [{ x: 150, m: 0, live: false }, { x: 450, m: m.current, live: true }]);
	const CY = 150;
	const xy = (x: number, p: P) => `${(x + p[0] * R).toFixed(2)} ${(CY - p[1] * R).toFixed(2)}`;
	const steps = Array.from({ length: 61 }, (_, i) => i / 60);
	const frame = (x: number, t: number, m: number) => 'M' + steps.map((s) => xy(x, bag(s, t, m))).join('L');
	const beam = (x: number, s: number, m: number) => 'M' + steps.map((t) => xy(x, bag(s, t, m))).join('L');
	/** the two sides and the top, all of them at the basepoint */
	const home = (x: number, m: number) => 'M' + [...steps.map((t) => bag(0, t, m)), ...steps.toReversed().map((t) => bag(1, t, m))].map((p) => xy(x, p)).join('L');
	const tenths = Array.from({ length: 9 }, (_, i) => (i + 1) / 10);

	const say = $derived(
		time < 0.005
			? tr('The first frame is the loop \\(\\alpha\\) itself. In the disk it is the rim.', 'فریمِ اول خودِ حلقهٔ \\(\\alpha\\) است. در قرص، این فریم همان لبه است.')
			: time > 0.995
				? tr('The last frame is the constant loop. It is only the point \\(x_0\\).', 'فریمِ آخر حلقهٔ ثابت است، یعنی فقط نقطهٔ \\(x_0\\).')
				: tr('A frame in between is a smaller loop, still tied to \\(x_0\\). All of them together fill the disk.', 'هر فریمِ وسطی حلقه‌ای است کوچک‌تر که هنوز به \\(x_0\\) بسته است. همه‌شان با هم قرص را پر می‌کنند.')
	);
</script>

<div bind:clientWidth={cw}>
	<Svg
		viewBox={narrow ? '20 8 280 282' : '0 8 600 282'}
		maxHeight={narrow ? 340 : 320}
		label={tr('The square of a film. Three of its edges are drawn together into one point, and the square becomes a disk', 'مربعِ یک فیلم. سه ضلعش را به یک نقطه جمع می‌کنیم و مربع قرص می‌شود')}
	>
		{#each panels as q (q.live)}
			<path d="{home(q.x, q.m)}Z" class="fill" />
			<path d="{frame(q.x, 0, q.m)}Z" class="fill" />
			{#each tenths as v (v)}
				<path d={frame(q.x, v, q.m)} class="thin" />
				<path d={beam(q.x, v, q.m)} class="thin s" />
			{/each}
			<path d={home(q.x, q.m)} class="home" />
			<path d={frame(q.x, 0, q.m)} class="rim" />
			<path d={frame(q.x, time, q.m)} class="frame" />
			{#if q.m > 0.97}
				<circle cx={q.x} cy={CY - R} r="6" class="base" />
				<SvgTeX x={q.x} y={CY - R - 20} tex="x_0" size={18} color="var(--gold-bright)" />
			{:else if q.m < 0.03}
				<SvgTeX x={q.x} y={CY - R - 16} tex="x_0" size={18} color="var(--gold-bright)" />
				<SvgTeX x={q.x - R - 18} y={CY} tex="x_0" size={18} color="var(--gold-bright)" />
				<SvgTeX x={q.x + R + 18} y={CY} tex="x_0" size={18} color="var(--gold-bright)" />
			{/if}
			<SvgTeX x={q.x} y={CY + R + 20} tex="\alpha" size={19} color="var(--violet)" />
		{/each}
		{#if !narrow}<SvgTeX x={300} y={CY} tex="\longrightarrow" size={20} w={60} color="var(--ink-dim)" />{/if}
	</Svg>
</div>
<p class="readout" aria-live="polite">{@html renderMathInText(say)}</p>
<Controls>
	<Slider bind:value={time} min={0} max={1} step={0.01} label={tr('Time t', 'زمان t')} format={(v) => v.toFixed(2)} />
	<Button onclick={() => m.set(closed ? 0 : 1, { duration: prefersReducedMotion.current ? 0 : 1500 })} variant={closed ? 'ghost' : 'gold'}>
		{closed ? tr('Open it again', 'دوباره بازش کنید') : tr('Draw the three edges together', 'سه ضلع را جمع کنید')}
	</Button>
</Controls>

<style>
	.fill {
		fill: color-mix(in srgb, var(--violet) 12%, transparent);
	}
	.thin {
		fill: none;
		stroke: var(--violet);
		stroke-width: 1;
		opacity: 0.32;
	}
	.thin.s {
		opacity: 0.16;
	}
	.home {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 3;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.rim {
		fill: none;
		stroke: var(--violet);
		stroke-width: 3;
	}
	.frame {
		fill: none;
		stroke: var(--teal);
		stroke-width: 3;
		stroke-linecap: round;
	}
	.base {
		fill: var(--gold-bright);
	}
	.readout {
		margin: 0;
		padding: 0.2rem 1rem 0.9rem;
		text-align: center;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
