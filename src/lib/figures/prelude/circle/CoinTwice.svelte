<script lang="ts">
	// The coin that turns twice (from the sixth film). It rolls round another one without slipping: so many turns for the way, and one more because
	// the way itself goes round once. On a straight road that one is missing.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';

	const id = $props.id();
	const TAU = 2 * Math.PI;
	let road = $state<'round' | 'straight'>('round');
	/** how many times as wide the coin in the middle is */
	let k = $state(1);
	let gone = $state(0.38);
	let W = $state(640);
	const narrow = $derived(W < 560);
	const H = $derived(narrow ? 290 : 310);
	const all = $derived(road === 'round' ? k + 1 : k);
	const turns = $derived(all * gone);
	const r = $derived(road === 'round' ? (H / 2 - 12) / (k + 2) : Math.min(46, (W - 36) / (TAU * k + 2)));
	const long = $derived(TAU * k * r);
	const [cx, cy] = $derived(road === 'round' ? [W / 2, H / 2] : [(W - long) / 2, H / 2 + r]);
	/** the middle of the rolling coin after the part f of its way */
	const at = (f: number): [number, number] => (road === 'round' ? [cx + (k + 1) * r * Math.sin(TAU * f), cy - (k + 1) * r * Math.cos(TAU * f)] : [cx + long * f, cy - r]);
	/** where the arrow has pointed up again */
	const ups = $derived(Array.from({ length: all }, (_, i) => (i + 1) / all).filter((f) => gone >= f - 1e-6 && (gone > f + 0.05 || f === 1) && !(f === 1)));
	function look(v: 'round' | 'straight') {
		road = v;
		gone = 0.38;
	}
	const done = $derived(gone > 0.9995);
	const show = (v: number) => (Math.abs(v - Math.round(v)) < 0.004 ? String(Math.round(v)) : v.toFixed(2));
	const eq = $derived(done ? (road === 'round' ? `\\(\\bdy{${k}}+\\cyc{1} = ${k + 1}\\)` : `\\(\\bdy{${k}}\\)`) + t(all === 1 ? ' turn' : ' turns', ' دور') : `\\(${show(turns)}\\)${t(' turns so far', ' دور تا اینجا')}`);
	const sub = $derived.by(() => {
		if (!done) return ups.length ? t(`The arrow has pointed up again ${ups.length === 1 ? 'once' : ups.length === 2 ? 'twice' : `${ups.length} times`}.`, `پیکان تا اینجا ${num(ups.length)} بار دوباره رو به بالا شده است.`) : t('Keep an eye on the arrow.', 'چشمتان به پیکان باشد.');
		if (road === 'straight') return t('On a straight road of the same length, there are only the turns for the way.', 'روی راهِ راستی به همین طول، فقط دورهایی هست که از خودِ راه می‌آید.');
		return k === 1 ? t('One turn for the way, and one for going round once.', 'یک دور برای راه و یک دور برای اینکه خودِ راه یک بار دور می‌زند.') : t(`${k} turns for the way, and one for going round once.`, `${num(k)} دور برای راه و یک دور برای اینکه خودِ راه یک بار دور می‌زند.`);
	});
</script>

{#snippet coin(x: number, y: number, rad: number, c: 'gold' | 'teal', turn: number | null, o = 1)}
	{#if o < 1}<circle cx={x} cy={y} r={rad} class="under" />{/if}
	<g transform="translate({x} {y})" opacity={o}>
		<circle r={rad} class="edge {c}" />
		<circle r={0.93 * rad} fill="url(#{id}-{c})" />
		<circle r={0.8 * rad} class="groove {c}" />
		{#if turn !== null}
			<g transform="rotate({360 * turn})">
				<path d="M 0 {0.54 * rad} V {-0.5 * rad}" class="shaft" style="stroke-width:{Math.max(2, 0.075 * rad)}" />
				<path d="M {-0.24 * rad} {-0.28 * rad} L 0 {-0.56 * rad} L {0.24 * rad} {-0.28 * rad}" class="shaft" style="stroke-width:{Math.max(2, 0.075 * rad)}" />
			</g>
		{/if}
	</g>
{/snippet}

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={road === 'round' ? t('A coin that rolls round another one, with an arrow on it', 'سکه‌ای با یک پیکان که دورِ سکهٔ دیگری می‌غلتد') : t('A coin that rolls along a straight road', 'سکه‌ای که روی راهی راست می‌غلتد')}>
		<defs>
			{#each ['gold', 'teal'] as c (c)}
				<radialGradient id="{id}-{c}" cx="0.36" cy="0.3" r="0.85">
					<stop offset="0" class="{c} s1" />
					<stop offset="1" class="{c} s2" />
				</radialGradient>
			{/each}
		</defs>
		{#if road === 'round'}
			<circle {cx} {cy} r={(k + 1) * r} class="track" />
			{@render coin(cx, cy, k * r, 'gold', null)}
		{:else}
			<line x1={cx - r} x2={cx + long + r} y1={cy} y2={cy} class="ground" />
			<line x1={cx} x2={cx + long} y1={cy} y2={cy} class="way" />
			{#each { length: k + 1 } as _, i (i)}<path d="M {cx + (long * i) / k} {cy - 1} v 12" class="mark" />{/each}
		{/if}
		{#each ups as f (f)}{@render coin(at(f)[0], at(f)[1], r, 'teal', 0, 0.32)}{/each}
		{@render coin(at(gone)[0], at(gone)[1], r, 'teal', turns)}
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => road, look}
		label={t('The road', 'راه')}
		options={[
			{ value: 'round', label: t('Round a coin', 'دورِ یک سکه') },
			{ value: 'straight', label: t('Straight on', 'روی راهِ راست') }
		]}
	/>
	<Slider bind:value={k} min={1} max={4} step={1} label={road === 'round' ? t('Middle coin', 'سکهٔ وسطی') : t('Road', 'راه')} format={(v) => `×${num(v)}`} />
	<Timeline bind:value={gone} duration={2.6 + 1.6 * all} even label={t('Roll the coin', 'سکه را بغلتانید')} />
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 0.6rem 0 0;
	}
	.track {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.2;
		stroke-dasharray: 3 5;
	}
	.under {
		fill: var(--panel-solid);
	}
	.edge.gold {
		fill: var(--day, #a8781f) var(--night, #d9b063);
	}
	.edge.teal {
		fill: var(--day, #22807a) var(--night, #5fd6cf);
	}
	.gold.s1 {
		stop-color: var(--day, #f3dfae) var(--night, #6b5226);
	}
	.gold.s2 {
		stop-color: var(--day, #d9b563) var(--night, #35291a);
	}
	.teal.s1 {
		stop-color: var(--day, #d3efec) var(--night, #1f5c60);
	}
	.teal.s2 {
		stop-color: var(--day, #8fccc6) var(--night, #11323c);
	}
	.groove {
		fill: none;
		stroke-width: 1.2;
		opacity: 0.6;
	}
	.groove.gold {
		stroke: var(--day, #8a5f12) var(--night, #d9b063);
	}
	.groove.teal {
		stroke: var(--day, #1c6b66) var(--night, #5fd6cf);
	}
	.shaft {
		fill: none;
		stroke: var(--day, #17233f) var(--night, #fbf5e6);
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ground {
		stroke: var(--ink-faint);
		stroke-width: 1.4;
	}
	.way {
		stroke: var(--gold);
		stroke-width: 4;
	}
	.mark {
		stroke: var(--gold);
		stroke-width: 1.6;
	}
	.readout {
		text-align: center;
		padding: 0.1rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.2rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
		min-height: 1.6em;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.3em;
		}
	}
</style>
