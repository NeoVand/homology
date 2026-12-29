<script lang="ts">
	// How much is inside a circle? (from the fifth film) The slices of a pizza, laid side by side, point down and point up, are almost a
	// rectangle: as high as the radius and as wide as half the rim. The more slices, the better it fits.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { slices, type Slice } from './pizza';

	let n = $state(8);
	let p = $state(0);
	let W = $state(640);
	const u = $derived(Math.min(W / 4.2, 138)); // the radius
	const H = $derived(2.55 * u + 26);
	const S = $derived(slices(n, p));
	const seg = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
	const done = $derived(seg(p, 0.93, 1));
	const at = (x: number, y: number) => `${(W / 2 + u * x).toFixed(2)} ${(H / 2 - u * y).toFixed(2)}`;
	const corner = (s: Slice, q: number) => at(s.x + Math.cos(s.a + (q * Math.PI) / n), s.y + Math.sin(s.a + (q * Math.PI) / n));
	const wedge = (s: Slice) => `M ${at(s.x, s.y)} L ${corner(s, -1)} A ${u} ${u} 0 0 0 ${corner(s, 1)} Z`;
	const crust = (s: Slice) => `M ${corner(s, -1)} A ${u} ${u} 0 0 0 ${corner(s, 1)}`;
	const eq = $derived(p >= 1 ? '\\(\\hole{\\pi r}\\cdot\\bdy{r} = \\pi r^2\\)' : '\\(\\hole{2\\pi r}\\)' + t(' is the length of the whole rim', ' طولِ کلِ لبه است'));
	const sub = $derived.by(() => {
		if (p < 1)
			return p > 0.02
				? t('Half of the rim goes to the top, the other half to the bottom.', 'نصفِ لبه بالا می‌رود و نصفِ دیگرش پایین.')
				: t('Cut it, and lay the slices side by side.', 'بُرشش بزنید و قاچ‌ها را کنارِ هم بچینید.');
		if (n < 16) return t(`${n} slices: a bumpy rectangle.`, `${num(n)} قاچ: مستطیلی ناصاف.`);
		if (n < 64) return t(`${n} slices: the bumps are getting flat.`, `${num(n)} قاچ: ناصافی‌ها دارند از بین می‌روند.`);
		return t(`${n} slices: hardly anybody could tell it from a rectangle.`, `${num(n)} قاچ: دیگر به‌سختی می‌شود آن را از مستطیل تشخیص داد.`);
	});
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg
		viewBox="0 0 {W} {H}"
		maxHeight={H}
		label={t('A disk cut into slices, which are laid side by side to make almost a rectangle', 'قرصی که قاچ‌هایش کنارِ هم چیده می‌شوند و تقریباً یک مستطیل می‌سازند')}
	>
		{#each S as s, i (i)}
			<path d={wedge(s)} class="slice" class:odd={i % 2} class:low={i >= n / 2} style:stroke-width={n > 32 ? 0.5 : 1} />
		{/each}
		{#each S as s, i (i)}<path d={crust(s)} class="crust" />{/each}
		<g style:opacity={done}>
			<rect x={W / 2 - (Math.PI / 2) * u} y={H / 2 - u / 2} width={Math.PI * u} height={u} class="frame" />
			<SvgTeX x={W / 2} y={H / 2 + u / 2 + 26} tex="\pi r" size={21} color="var(--rose)" />
			<SvgTeX x={W / 2 - (Math.PI / 2) * u - 18} y={H / 2} tex="r" size={21} color="var(--teal)" w={30} />
		</g>
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented bind:value={n} label={t('Slices', 'قاچ‌ها')} options={[8, 16, 32, 64].map((k) => ({ value: k, label: num(k) }))} />
	<Timeline bind:value={p} duration={5} even from={t('a disk', 'قرص')} to={t('a rectangle', 'مستطیل')} label={t('Lay the slices side by side', 'قاچ‌ها را کنارِ هم بچینید')} />
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 0.6rem 0 0;
	}
	.slice {
		fill: color-mix(in srgb, var(--gold) 20%, transparent);
		stroke: color-mix(in srgb, var(--gold) 60%, transparent);
		stroke-linejoin: round;
	}
	.slice.odd {
		fill: color-mix(in srgb, var(--gold) 30%, transparent);
	}
	.crust {
		fill: none;
		stroke: var(--rose);
		stroke-width: 4;
		stroke-linecap: butt;
	}
	.frame {
		fill: none;
		stroke: var(--teal);
		stroke-width: 1.6;
		stroke-dasharray: 5 5;
	}
	.readout {
		text-align: center;
		padding: 0 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 1.5em;
		text-wrap: balance;
	}
</style>
