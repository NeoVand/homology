<script lang="ts">
	// Do coats cause accidents? An old classroom story about London (from the eighth film). First one only sees two things that come together, and
	// guesses. Then the rain is uncovered, and one may try what really changes something.
	import { asset } from '$app/paths';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { t } from '$lib/i18n';

	type Guess = 'coats' | 'accidents' | 'neither';
	let guess = $state<Guess | null>(null);
	/** the rain has been uncovered */
	let open = $state(false);
	let rain = $state(true);
	let banned = $state(false);
	const coats = $derived(rain && !banned);

	function again() {
		[guess, open, rain, banned] = [null, false, true, false];
	}

	let W = $state(760);
	const narrow = $derived(W < 560);
	const [BW, BH] = $derived(narrow ? [340, 372] : [900, 430]);
	const k = $derived(W / BW);
	/** as long as the cloud is not there, the two others stand in the middle; then they make room */
	const lift = $derived(open ? 0 : narrow ? 56 : 66);
	/** middle and height of each thing */
	const at = $derived(
		narrow
			? { coat: [58, 262, 196], cloud: [170, 66, 112], skid: [254, 286, 112] }
			: { coat: [170, 288, 262], cloud: [450, 92, 168], skid: [716, 312, 178] }
	);

	type P = [number, number];
	/** an arrow that swells from nothing along a bent way, with its head at the end */
	function swoosh(a: P, c: P, b: P, w: number) {
		const on = (s: number): P => [(1 - s) ** 2 * a[0] + 2 * s * (1 - s) * c[0] + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * s * (1 - s) * c[1] + s * s * b[1]];
		const along = (s: number): P => {
			const d: P = [2 * (1 - s) * (c[0] - a[0]) + 2 * s * (b[0] - c[0]), 2 * (1 - s) * (c[1] - a[1]) + 2 * s * (b[1] - c[1])];
			const l = Math.hypot(...d) || 1;
			return [d[0] / l, d[1] / l];
		};
		const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const neck = 1 - (3.4 * w) / long;
		const edge = (s: number, side: number, h: number) => {
			const [p, d] = [on(s), along(s)];
			return `${(p[0] - side * h * d[1]).toFixed(1)} ${(p[1] + side * h * d[0]).toFixed(1)}`;
		};
		const steps = Array.from({ length: 25 }, (_, i) => (neck * i) / 24);
		const h = (s: number) => w * 0.62 * Math.sqrt(s / neck);
		return `M${steps.map((s) => edge(s, 1, h(s))).join('L')}L${edge(neck, 1, 1.65 * w)}L${b.map((x) => x.toFixed(1)).join(' ')}L${edge(neck, -1, 1.65 * w)}L${[...steps].reverse().map((s) => edge(s, -1, h(s))).join('L')}Z`;
	}
	const arrows = $derived.by(() => {
		const [l, r, y, w] = narrow ? [112, 176, 262, 4.2] : [258, 566, 300, 7];
		return {
			coats: swoosh([l, y], [(l + r) / 2, y - 1], [r, y], w),
			accidents: swoosh([r, y], [(l + r) / 2, y - 1], [l, y], w),
			left: narrow ? swoosh([116, 116], [66, 116], [60, 156], 4.2) : swoosh([352, 172], [262, 172], [248, 262], 7),
			right: narrow ? swoosh([228, 118], [272, 126], [272, 212], 4.2) : swoosh([548, 172], [690, 170], [716, 222], 7),
			mark: [(l + r) / 2, y + (narrow ? 8 : 16)] as P,
			ends: { l, r }
		};
	});

	const says = $derived(
		!open
			? guess === null
				? t('On the days when the cab drivers wore coats, there were far more accidents. What does that tell us?', 'روزهایی که راننده‌های تاکسی پالتو می‌پوشیدند، تصادف خیلی بیشتر بود. از این چه نتیجه‌ای می‌گیرید؟')
				: {
						coats: t('Then one would only have to forbid the coats, and the accidents would stop. But we have not looked at everything yet.', 'پس کافی است پالتو را ممنوع کنیم تا دیگر تصادف نشود. ولی هنوز همه چیز را ندیده‌ایم.'),
						accidents: t('Then the drivers would put on a coat because somewhere a car is going to skid. But we have not looked at everything yet.', 'یعنی راننده‌ها پالتو می‌پوشند چون قرار است یک جایی ماشینی سُر بخورد. ولی هنوز همه چیز را ندیده‌ایم.'),
						neither: t('Then why do they always come together? We have not looked at everything yet.', 'پس چرا همیشه با هم می‌آیند؟ هنوز همه چیز را ندیده‌ایم.')
					}[guess]
			: rain
				? banned
					? t('Nobody wears a coat, and the cars skid as before. There was no arrow from the coat to the accident.', 'هیچ‌کس پالتو نپوشیده، و ماشین‌ها مثلِ قبل سُر می‌خورند. از پالتو هیچ پیکانی به تصادف نمی‌رفت.')
					: t('It was raining. When it rains, people put on a coat. And when it rains, the road gets slippery. Both arrows come from the rain, and none of them goes from the coat to the accident.', 'باران می‌آمد. وقتی باران می‌آید، آدم پالتو می‌پوشد. وقتی باران می‌آید، خیابان هم لیز می‌شود. هر دو پیکان از باران می‌آیند، و هیچ پیکانی از پالتو به تصادف نمی‌رود.')
				: banned
					? t('A dry day. The cars stay on the road, and nobody would have needed a coat anyway.', 'هوا خشک است. ماشین‌ها سُر نمی‌خورند، و کسی هم پالتو لازم نداشت که ممنوعش کنیم.')
					: t('A dry day. No coats and no skidding cars: with the rain, both have gone.', 'هوا خشک است. نه پالتویی هست و نه ماشینی سُر می‌خورد: باران که رفت، هر دو رفتند.')
	);
	const options = $derived<[Guess, string][]>([
		['coats', t('Coats cause accidents', 'پالتو باعثِ تصادف می‌شود')],
		['accidents', t('Accidents cause coats', 'تصادف باعث می‌شود پالتو بپوشند')],
		['neither', t('Neither', 'هیچ‌کدام')]
	]);
</script>

{#snippet thing(name: 'coat' | 'cloud' | 'skid', alt: string, on: boolean, gone = false)}
	{@const [x, y, h] = at[name]}
	<img src={asset(`/pictures/logic/${name}.webp`)} {alt} class={name} class:on class:gone style="left:{x * k}px;top:{(y - (name === 'cloud' ? 0 : lift)) * k}px;height:{h * k}px" draggable="false" loading="lazy" decoding="async" />
{/snippet}

<div class="cr" class:narrow>
	<div class="stage" bind:clientWidth={W} style="height:{BH * k}px">
		{@render thing('coat', t('A long heavy coat on a hanger, with a cap', 'پالتوی بلند و کلفتی روی چوب‌لباسی، با یک کلاه'), !open || coats)}
		{@render thing('skid', t('A black London taxi that skids on a wet road', 'تاکسیِ سیاهِ لندن که روی خیابانِ خیس سُر می‌خورد'), !open || rain)}
		{@render thing('cloud', open ? t('A dark cloud with rain', 'ابری تیره با باران') : '', open && rain, !open)}
		<svg viewBox="0 0 {BW} {BH}" aria-hidden="true">
			<defs>
				<linearGradient id="cr-right" gradientUnits="userSpaceOnUse" x1={arrows.ends.l} x2={arrows.ends.r} y1="0" y2="0"><stop offset="0" class="rose" stop-opacity="0.1" /><stop offset="0.6" class="rose" /></linearGradient>
				<linearGradient id="cr-left" gradientUnits="userSpaceOnUse" x1={arrows.ends.r} x2={arrows.ends.l} y1="0" y2="0"><stop offset="0" class="rose" stop-opacity="0.1" /><stop offset="0.6" class="rose" /></linearGradient>
			</defs>
			<g class="guess" style="transform:translateY({-lift}px)">
			<path d={arrows.coats} fill="url(#cr-right)" class="arrow" class:on={guess === 'coats' && !open} />
			<path d={arrows.accidents} fill="url(#cr-left)" class="arrow" class:on={guess === 'accidents' && !open} />
			<text x={arrows.mark[0]} y={arrows.mark[1]} class="mark arrow" class:on={!open && (guess === null || guess === 'neither')}>?</text>
			</g>
			<path d={arrows.left} class="arrow blue late" class:on={open && rain && !banned} />
			<path d={arrows.right} class="arrow blue late" class:on={open && rain} />
		</svg>
	</div>
	<p class="says" aria-live="polite">{says}</p>
	<Controls>
		{#if !open}
			{#each options as [g, label] (g)}<Button active={guess === g} onclick={() => (guess = g)}>{label}</Button>{/each}
			{#if guess}<Button variant="gold" onclick={() => (open = true)}>{t('What was the weather like?', 'هوا چطور بود؟')}</Button>{/if}
		{:else}
			<Toggle bind:checked={rain} label={t('It rains', 'باران می‌آید')} />
			<Toggle bind:checked={banned} label={t('Coats are forbidden', 'پالتو ممنوع')} />
			<Button variant="subtle" onclick={again}>{t('Start again', 'از نو')}</Button>
		{/if}
	</Controls>
	<p class="note ui">{t('An old classroom story. Nobody seems to know the true numbers.', 'این یک داستانِ قدیمیِ کلاس‌های درس است. انگار هیچ‌کس عددهای واقعی را نمی‌داند.')}</p>
</div>

<style>
	.cr {
		padding-top: 0.8rem;
	}
	.stage {
		position: relative;
		direction: ltr;
		margin: 0 1rem;
	}
	.stage svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	img {
		position: absolute;
		width: auto;
		max-width: none;
		margin: 0;
		border-radius: 0;
		transform: translate(-50%, -50%);
		opacity: 0.13;
		transition: opacity 0.7s var(--ease), transform 0.8s var(--ease), top 0.8s var(--ease);
	}
	img.on {
		opacity: 1;
	}
	/* the cloud comes down from above when it is uncovered */
	img.gone {
		opacity: 0;
		transform: translate(-50%, -75%);
	}
	.skid {
		filter: var(--day, drop-shadow(0 0 1px rgba(40, 52, 96, 0.55))) var(--night, none);
	}
	.guess {
		transition: transform 0.8s var(--ease);
	}
	.arrow {
		opacity: 0;
		transition: opacity 0.5s var(--ease);
	}
	.arrow.on {
		opacity: 1;
	}
	.arrow.late.on {
		transition-delay: 0.5s;
	}
	.blue {
		fill: var(--blue);
	}
	stop.rose {
		stop-color: var(--rose);
	}
	.mark {
		fill: var(--rose);
		font-family: var(--font-elegant);
		font-size: 76px;
		text-anchor: middle;
	}
	.narrow .mark {
		font-size: 44px;
	}
	.says {
		max-width: 39rem;
		min-height: 5.4rem;
		margin: 1rem auto 0.9rem !important;
		padding: 0 1.2rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		line-height: 1.55;
		color: var(--ink-bright);
	}
	.note {
		margin: 0 !important;
		padding: 0.55rem 1.25rem 0.75rem;
		text-indent: 0;
		font-size: 0.74rem;
		color: var(--ink-faint);
	}
	@container figure (max-width: 38rem) {
		.stage {
			margin-inline: 0.5rem;
		}
		.says {
			min-height: 8rem;
		}
	}
</style>
