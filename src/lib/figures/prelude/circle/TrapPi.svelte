<script lang="ts">
	// If you cannot measure the circle, trap it (from the sixth film): a polygon inside, another one around it, and π between two numbers. With
	// every step they have twice as many corners. Archimedes went on to 96, al-Kashi to 805 306 368. The glass follows, so that one still sees
	// the circle between the two; the digits are worked out in trap.ts.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import Glass from './Glass.svelte';
	import { bounds, certain, corners } from './trap';

	const TAU = 2 * Math.PI;
	const LAST = 27;
	let step = $state(0);
	const at = new Tween(0, { easing: cubicInOut });
	function go(k: number) {
		at.set(k, { duration: prefersReducedMotion.current ? 0 : 420 + 90 * Math.abs(k - step) });
		step = k;
	}
	const n = $derived(corners(step));

	let W = $state(640);
	const narrow = $derived(W < 560);
	const H = $derived(narrow ? 236 : 300);
	const R = $derived(narrow ? 0.224 * W : 122);
	const [cx, cy] = $derived(narrow ? [R * 1.16 + 6, 106] : [0.28 * W, H / 2]);
	const G = $derived(narrow ? 0.185 * W : 96);
	const [gx, gy] = $derived(narrow ? [W - G - 12, cy - 14] : [0.7 * W, H / 2 - 12]);

	// Between two numbers of corners the polygons change into each other: every corner stays and a new one grows out of the middle of each side.
	// θ is half the angle that belongs to one side.
	const k0 = $derived(Math.min(LAST - 1, Math.floor(at.current)));
	const f = $derived(at.current - k0);
	const half = (k: number) => Math.PI / corners(k);
	const FEW = 4; // (96 corners: from there on nobody can tell a polygon from a circle, and the glass does the rest)
	/** how far from the middle a side of the inner polygon is in the direction a, for a circle of radius 1 */
	const side = (k: number, a: number) => {
		const h = half(k);
		const x = (((a % (2 * h)) + 2 * h) % (2 * h)) - h;
		return Math.cos(h) / Math.cos(x);
	};
	const ring = (out: boolean) => {
		if (k0 >= FEW) return '';
		const m = corners(k0 + 1);
		const mix = (a: number, b: number) => a + (b - a) * f;
		const grow = out ? 1 / mix(Math.cos(half(k0)), Math.cos(half(k0 + 1))) : 1;
		return (
			'M' +
			Array.from({ length: m }, (_, i) => {
				const a = (TAU * i) / m;
				const r = R * grow * mix(side(k0, a), side(k0 + 1, a));
				return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy - r * Math.sin(a)).toFixed(2)}`;
			}).join('L') +
			'Z'
		);
	};
	const [inner, outer] = $derived([ring(false), ring(true)]);

	// ── through the glass: a place on the rim a little beside a corner, so many times larger that the two polygons stay ROOM apart
	const ROOM = $derived((narrow ? 0.46 : 0.42) * G);
	const h = $derived(half(at.current));
	/** where on the rim: this far from a corner, in the direction of the next one. (The corner on the far right is there from the beginning.) */
	const beside = $derived(0.3 * h);
	const psi = $derived(h - beside);
	const look = $derived(beside);
	const big = $derived((ROOM * Math.cos(psi)) / (2 * Math.sin(h / 2) ** 2));
	const times = $derived(big / R);
	// x along the rim, towards the next corner, and y outwards; the middle of the glass lies on the rim. (Written so that no digit gets lost,
	// however large the circle is.)
	const through = $derived.by(() => {
		const e = 1.05 * G;
		const line = (out: boolean) => {
			const y0 = (out ? 2 * big * Math.sin(psi / 2) ** 2 : -2 * big * Math.sin((h + psi) / 2) * Math.sin((h - psi) / 2)) / Math.cos(psi);
			const P: [number, number][] = [[e, y0 - e * Math.tan(psi)]];
			// the corner, and from there the side before it, which leans the other way
			const x = (-big * Math.sin(beside)) / (out ? Math.cos(h) : 1);
			if (x < -e) return [...P, [-e, y0 + e * Math.tan(psi)] as [number, number]];
			const y = out ? (2 * big * Math.sin((h + beside) / 2) * Math.sin((h - beside) / 2)) / Math.cos(h) : -2 * big * Math.sin(beside / 2) ** 2;
			return [...P, [x, y] as [number, number], [-e, y - (x + e) * Math.tan(h + beside)] as [number, number]];
		};
		const path = (P: [number, number][]) => 'M' + P.map(([x, y]) => `${x.toFixed(2)} ${(-y).toFixed(2)}`).join('L');
		const rim = Array.from({ length: 65 }, (_, i): [number, number] => {
			const x = -e + (2 * e * i) / 64;
			return [x, -(x * x) / (big + Math.sqrt(Math.max(0, big * big - x * x)))];
		});
		const [a, b] = [line(false), line(true)];
		return { inner: path(a), outer: path(b), rim: path(rim), band: path([...a, ...[...b].reverse()]) + 'Z' };
	});
	const eye = $derived([cx + R * Math.cos(look), cy - R * Math.sin(look)]);
	const spot = $derived(Math.max(2.6, Math.min(0.5 * R, G / times)));
	/** the two lines from the place on the rim to the edge of the glass that touch both */
	const sight = $derived.by(() => {
		const [dx, dy] = [gx - eye[0], gy - eye[1]];
		const l = Math.hypot(dx, dy);
		const a = Math.acos((spot - G) / l);
		const b = Math.atan2(dy, dx);
		return [1, -1].map((s) => `M ${eye[0] + spot * Math.cos(b + s * a)} ${eye[1] + spot * Math.sin(b + s * a)} L ${gx + G * Math.cos(b + s * a)} ${gy + G * Math.sin(b + s * a)}`);
	});

	/** 340 or 1.2 · 10^17: how strong the glass is */
	const strong = $derived.by(() => {
		if (times < 9.95) return times.toFixed(1);
		if (times < 1e6) return Number(times.toPrecision(2)).toLocaleString('en-US').replaceAll(',', '\\,');
		const e = Math.floor(Math.log10(times));
		return `${(times / 10 ** e).toFixed(0)}\\cdot 10^{${e}}`;
	});
	const sure = $derived(certain(n));
	const d = $derived(Math.max(3, sure.length));
	const two = $derived(bounds(n, d));
	const paint = (v: string, c: string) => `\\cyc{${v.slice(0, sure.length)}}${c}{${v.slice(sure.length)}}`;
	const eq = $derived(`\\(${paint(two[0], '\\bdy')}\\;<\\;\\pi\\;<\\;${paint(two[1], '\\hole')}\\)`);
	const known = $derived(Math.max(0, sure.length - 2));
	const sub = $derived.by(() => {
		if (step === 0) return t('Six corners. The inner polygon is exactly three times as long as the circle is wide.', 'شش گوشه. چندضلعیِ داخلی درست سه برابرِ پهنای دایره طول دارد.');
		const c = t(`${n.toLocaleString('en-US').replaceAll(',', ' ')} corners`, `${num(n.toLocaleString('en-US').replaceAll(',', '٬'))} گوشه`);
		if (step === 4) return t(`${c}. Here Archimedes stopped, with two certain decimals.`, `${c}. ارشمیدس اینجا دست کشید، با دو رقمِ اعشارِ قطعی.`);
		if (step === LAST) return t(`${c}. This is how far al\u2011Kashi went: ${known} certain decimals.`, `${c}. کاشانی تا اینجا رفت: ${num(known)} رقمِ اعشارِ قطعی.`);
		return known
			? t(`${c}, and ${known === 1 ? 'one decimal is' : `${known} decimals are`} certain.`, `${c}، و ${num(known)} رقمِ اعشار قطعی است.`)
			: t(`${c}. Both polygons agree only on the 3.`, `${c}. دو چندضلعی فقط سرِ عددِ ۳ هم‌نظرند.`);
	});
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('A circle with a polygon inside and another one around it, and a magnifying glass that shows the rim between the two', 'دایره‌ای با یک چندضلعی داخلش و یکی دورش، و ذره‌بینی که لبهٔ دایره را بینِ آن دو نشان می‌دهد')}>
		{#if inner}
			<path d={outer + inner} class="band" fill-rule="evenodd" />
		{/if}
		{#if inner}
			<path d={outer} class="outer" />
			<path d={inner} class="inner" />
		{/if}
		<circle {cx} {cy} r={R} class="rim" />
		<text x={cx} y={cy - 2} class="n" style="font-size:{n > 1e6 ? 0.2 * R : n > 9999 ? 0.3 * R : 0.42 * R}px">{num(n.toLocaleString('en-US').replaceAll(',', t(' ', '٬')))}</text>
		<text x={cx} y={cy + 0.24 * R} class="cap ui">{t('corners', 'گوشه')}</text>
		{#each sight as s, i (i)}<path d={s} class="sight" />{/each}
		<circle cx={eye[0]} cy={eye[1]} r={spot} class="spot" />
		<Glass x={gx} y={gy} r={G} turn={narrow ? 96 : 44}>
			<g transform="matrix({-Math.sin(look)} {-Math.cos(look)} {-Math.cos(look)} {Math.sin(look)} 0 0)">
				<path d={through.band} class="band strong" />
				<path d={through.rim} class="rim" />
				<path d={through.inner} class="inner" />
				<path d={through.outer} class="outer" />
			</g>
		</Glass>
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq" class:long={d > 9}>{@html renderMathInText(eq)}</div>
	<div class="sub">{sub} <span class="dim">{@html renderMathInText(t(`(The glass makes everything \\(${strong}\\) times as large.)`, `(ذره‌بین همه چیز را \\(${strong}\\) برابر می‌کند.)`))}</span></div>
</div>
<Controls>
	<Slider bind:value={() => step, go} min={0} max={LAST} step={1} label={t('Double the corners', 'گوشه‌ها را دو برابر کنید')} format={(v) => `${num(v)}×`} />
	<Segmented
		bind:value={() => step, go}
		label={t('How far', 'تا کجا')}
		options={[
			{ value: 0, label: num(6) },
			{ value: 1, label: num(12) },
			{ value: 4, label: t('Archimedes', 'ارشمیدس') },
			{ value: LAST, label: t('al-Kashi', 'کاشانی') }
		]}
	/>
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 0.8rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.rim,
	.inner,
	.outer,
	.sight,
	.spot {
		fill: none;
		stroke-linejoin: round;
	}
	.rim {
		stroke: var(--gold-bright);
		stroke-width: 3;
	}
	.inner {
		stroke: var(--teal);
		stroke-width: 2.2;
	}
	.outer {
		stroke: var(--rose);
		stroke-width: 2.2;
	}
	.band {
		fill: color-mix(in srgb, var(--violet) 22%, transparent);
	}
	.sight {
		stroke: var(--ink-faint);
		stroke-width: 1.2;
		stroke-dasharray: 3 5;
	}
	.spot {
		stroke: var(--ink-dim);
		stroke-width: 1.4;
	}
	.n {
		font-family: 'KaTeX_Main', serif;
		text-anchor: middle;
		fill: var(--ink-bright);
	}
	.cap {
		font-size: 13px;
		text-anchor: middle;
		fill: var(--ink-dim);
	}
	.readout {
		text-align: center;
		padding: 0.2rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
		min-height: 1.9rem;
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
		min-height: 3.3em;
	}
	.dim {
		opacity: 0.8;
	}
	@container (max-width: 480px) {
		.eq.long {
			font-size: 0.78rem;
			min-height: 2.36rem;
		}
		.sub {
			min-height: 6.4em;
		}
	}
</style>
