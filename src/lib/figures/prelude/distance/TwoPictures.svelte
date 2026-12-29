<script lang="ts">
	// How different are two pictures? (from the fifth film) Tile by tile: every difference is the side of a small square, and all the small
	// squares together are as large as one, whose side is the distance. Then the same with fewer tiles and with more, and who is closest then.
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { people } from '$lib/content/people';
	import { num, t } from '$lib/i18n';
	import { ShuffleIcon } from '$lib/icons';
	import { renderMathInText } from '$lib/katex/render';
	import { shine } from '$lib/three/mosaic';
	import { theme } from '$lib/theme';
	import { asset } from '$app/paths';
	import { onMount } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import { average, closest, keys, runs, sizes } from './scales';

	let first = $state('descartes');
	let scale = $state(sizes.indexOf(28));
	/** how many of the columns have been compared, from 0 to 1 */
	let scan = $state(1);
	const n = $derived(sizes[scale]);
	const near = $derived(closest(first, scale));
	const stays = $derived(runs(first));
	const stay = $derived(stays.find((r) => scale >= r.from && scale < r.from + r.long)!);
	const longest = $derived(Math.max(...stays.map((r) => r.long)));

	// the pictures come when somebody looks
	const [SIDE, LEFT, TOP] = [524, 57, 38];
	let root: HTMLElement | undefined = $state();
	let seen = $state(false);
	const gray = new SvelteMap<string, Float32Array>();
	const asked: Record<string, true> = {};
	async function load(k: string) {
		if (asked[k]) return;
		asked[k] = true;
		const img = new Image();
		img.src = asset(`/portraits/${k}.webp`);
		await img.decode();
		const c = document.createElement('canvas');
		c.width = c.height = SIDE;
		const g = c.getContext('2d', { willReadFrequently: true })!;
		g.drawImage(img, LEFT, TOP, SIDE, SIDE, 0, 0, SIDE, SIDE);
		const d = g.getImageData(0, 0, SIDE, SIDE).data;
		gray.set(
			k,
			Float32Array.from({ length: SIDE * SIDE }, (_, i) => (0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]) / 255)
		);
	}
	onMount(() => {
		const eye = new IntersectionObserver(([e]) => e.isIntersecting && (seen = true), { rootMargin: '400px' });
		eye.observe(root!);
		return () => eye.disconnect();
	});
	$effect(() => {
		if (!seen) return;
		load(first);
		for (const r of stays) load(r.who);
	});
	const cut: Record<string, Float32Array> = {};
	/** a portrait as n × n numbers, or nothing while it has not come */
	function tiles(k: string, n: number) {
		const g = gray.get(k);
		return g && (cut[`${k} ${n}`] ??= average(g, SIDE, n));
	}

	// drawing
	type RGB = [number, number, number];
	const inks = $derived<{ dark: RGB; light: RGB; paper: string; line: string; rose: RGB }>(
		theme.day
			? { dark: [44, 53, 100], light: [255, 231, 178], paper: '#f1eee6', line: 'rgba(60, 60, 110, 0.11)', rose: [196, 45, 115] }
			: { dark: [15, 20, 45], light: [246, 214, 150], paper: '#0c1124', line: 'rgba(150, 170, 255, 0.10)', rose: [242, 141, 182] }
	);
	function sheet(n: number, color: (i: number, d: Uint8ClampedArray, at: number) => void) {
		const c = document.createElement('canvas');
		c.width = c.height = n;
		const g = c.getContext('2d')!;
		const im = g.createImageData(n, n);
		for (let i = 0; i < n * n; i++) color(i, im.data, 4 * i);
		g.putImageData(im, 0, 0);
		return c;
	}
	const photo = (v: Float32Array, n: number) =>
		sheet(n, (i, d, at) => {
			const b = shine(v[i]);
			for (let q = 0; q < 3; q++) d[at + q] = inks.dark[q] + b * (inks.light[q] - inks.dark[q]);
			d[at + 3] = 255;
		});
	/** makes the canvas as sharp as the screen, and gives its side in pixels */
	function ready(c: HTMLCanvasElement) {
		const side = Math.round(c.clientWidth * (window.devicePixelRatio || 1));
		if (c.width !== side) c.width = c.height = side;
		const g = c.getContext('2d')!;
		g.clearRect(0, 0, side, side);
		return [g, side] as const;
	}
	function grid(g: CanvasRenderingContext2D, side: number, n: number, color: string, width: number) {
		if (side / n < 7) return;
		g.fillStyle = color;
		for (let i = 1; i < n; i++) {
			g.fillRect((i * side) / n - width / 2, 0, width, side);
			g.fillRect(0, (i * side) / n - width / 2, side, width);
		}
	}
	function drawPhoto(c: HTMLCanvasElement | undefined, k: string, n: number) {
		if (!c || !W) return;
		const [g, side] = ready(c);
		const v = tiles(k, n);
		if (!v) return;
		g.imageSmoothingEnabled = n > 200;
		g.drawImage(photo(v, n), 0, 0, side, side);
		grid(g, side, n, theme.day ? 'rgba(44, 53, 100, 0.55)' : 'rgba(6, 9, 22, 0.6)', Math.max(1, (0.07 * side) / n));
	}

	let W = $state(0);
	let side = $state(0);
	let [one, two, both3] = $state<(HTMLCanvasElement | undefined)[]>([undefined, undefined, undefined]);
	const small = $state<(HTMLCanvasElement | undefined)[]>([]);
	$effect(() => {
		void side;
		drawPhoto(one, first, n);
	});
	$effect(() => {
		void side;
		drawPhoto(two, near.who, n);
	});
	$effect(() => sizes.forEach((m, s) => drawPhoto(small[s], closest(first, s).who, m)));

	// every difference is the side of a square; the squares lie flat, each on its own tile
	const pair = $derived.by(() => {
		const [a, b] = [tiles(first, n), tiles(near.who, n)];
		return a && b ? a.map((v, i) => Math.abs(v - b[i])) : undefined;
	});
	/** the squares of the first so many columns together, as a part of all of them */
	const part = $derived.by(() => {
		if (!pair || scan >= 1) return 1;
		let [now, all] = [0, 0];
		pair.forEach((d, i) => {
			all += d * d;
			if (i % n < Math.floor(scan * n + 1e-6)) now += d * d;
		});
		return all ? now / all : 1;
	});
	const fine = $derived(pair && n > 112 ? sheet(n, (i, d, at) => d.set([...inks.rose, 255 * pair[i] ** 2], at)) : undefined);
	$effect(() => {
		if (!both3 || !side) return;
		const [g, px] = ready(both3);
		g.fillStyle = inks.paper;
		g.fillRect(0, 0, px, px);
		grid(g, px, n, inks.line, 1);
		if (!pair) return;
		const u = px / n;
		const upTo = Math.floor(scan * n + 1e-6);
		if (fine) g.drawImage(fine, 0, 0, upTo, n, 0, 0, upTo * u, px);
		else {
			g.fillStyle = `rgb(${inks.rose})`;
			for (let r = 0; r < n; r++)
				for (let c = 0; c < upTo; c++) {
					const d = pair[r * n + c] * u;
					if (d > 0.05) g.fillRect((c + 0.5) * u - d / 2, (r + 0.5) * u - d / 2, d, d);
				}
		}
	});

	/** three digits that count */
	const short = (v: number) =>
		v >= 99.95 ? v.toFixed(0) : v >= 9.995 ? v.toFixed(1) : v >= 0.9995 ? v.toFixed(2) : v >= 0.0995 ? v.toFixed(3) : String(+v.toPrecision(3)).replace(/e-(\d+)$/, '\\cdot10^{-$1}');
	const far = $derived(near.far * Math.sqrt(part));
	const eq = $derived(`\\(\\sqrt{${short(far * far)}} \\approx ${short(far)}\\)`);
	const sub = $derived.by(() => {
		const [a, b] = [people[first].name, people[near.who].name];
		if (scan < 1) return t('The greater the difference, the larger the square.', 'هر چه اختلاف بیشتر باشد، مربعش بزرگ‌تر است.');
		if (n === 1) return t(`A single tile knows only how bright the whole picture is. Closest to ${a} is ${b}.`, `یک کاشی فقط می‌داند کلِ تصویر چقدر روشن است. نزدیک‌ترین چهره به ${a}: ${b}.`);
		return stay.long > 1
			? t(`Closest to ${a} is ${b}, at ${num(stay.long)} scales in a row.`, `نزدیک‌ترین چهره به ${a}: ${b}، در ${num(stay.long)} مقیاسِ پشتِ سرِ هم.`)
			: t(`Closest to ${a} is ${b}, but only at this scale.`, `نزدیک‌ترین چهره به ${a}: ${b}، اما فقط در همین مقیاس.`);
	});
	const list = [...keys].sort((a, b) => people[a].name.localeCompare(people[b].name));
	function pick(k: string) {
		first = k;
		scan = 1;
	}
	function another() {
		let k = first;
		while (k === first) k = keys[Math.floor(Math.random() * keys.length)];
		pick(k);
	}
</script>

{#snippet who(k: string)}
	<span class="nm">{people[k].name}</span>
	<span class="dt ui">{people[k].dates}</span>
{/snippet}

<div class="tp" bind:this={root} bind:clientWidth={W}>
	<div class="row">
		<div class="col">
			<canvas bind:this={one} bind:clientWidth={side} aria-hidden="true"></canvas>
			{@render who(first)}
		</div>
		<div class="col">
			<canvas bind:this={two} aria-hidden="true"></canvas>
			{@render who(near.who)}
		</div>
		<div class="col last">
			<canvas bind:this={both3} aria-hidden="true"></canvas>
			<div class="sum">
				<span class="box"><i style="width:{(near.far * Math.sqrt(part) * side) / n}px"></i></span>
				<span class="lab ui">{t('all these squares in one', 'همهٔ این مربع‌ها، یک‌جا')}</span>
			</div>
		</div>
	</div>
	<div class="readout" aria-live="polite">
		<div class="eq">{@html renderMathInText(eq)}</div>
		<div class="sub">{sub}</div>
	</div>
	<div class="strip" dir="ltr" role="group" aria-label={t('Who is closest at every scale', 'در هر مقیاس کی از همه نزدیک‌تر است')}>
		{#each sizes as m, s (m)}
			{@const r = stays.find((r) => s >= r.from && s < r.from + r.long)!}
			<button
				type="button"
				class:on={s === scale}
				aria-pressed={s === scale}
				aria-label="{num(m)} × {num(m)}: {people[r.who].name}"
				title={people[r.who].name}
				onclick={() => ((scale = s), (scan = 1))}
			>
				<canvas bind:this={small[s]}></canvas>
				<span class="m ui">{num(m)}</span>
				<i class="bar" class:begins={s === r.from} class:ends={s === r.from + r.long - 1} class:long={r.long === longest && longest > 1}></i>
			</button>
		{/each}
	</div>
</div>
<Controls>
	<label class="pick ui">
		<span>{t('Who', 'چه کسی')}</span>
		<select value={first} onchange={(e) => pick(e.currentTarget.value)}>
			{#each list as k (k)}<option value={k}>{people[k].name}</option>{/each}
		</select>
	</label>
	<Button onclick={another} icon={ShuffleIcon}>{t('Somebody else', 'یک نفرِ دیگر')}</Button>
	<Slider bind:value={scale} min={0} max={sizes.length - 1} step={1} label={t('Tiles', 'کاشی‌ها')} format={(s) => `${num(sizes[s])} × ${num(sizes[s])}`} oninput={() => (scan = 1)} />
	<Timeline bind:value={scan} duration={6} even label={t('Compare the two, column by column', 'این دو را ستون به ستون مقایسه کنید')} />
</Controls>

<style>
	.tp {
		padding: 1.1rem 1.1rem 0.9rem;
	}
	.row {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 15.5rem));
		justify-content: center;
		gap: 0 1.6rem;
	}
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		min-width: 0;
	}
	.col > canvas {
		width: 100%;
		aspect-ratio: 1;
		border-radius: 4px;
	}
	.nm {
		margin-top: 0.55rem;
		font-family: var(--font-display, inherit);
		color: var(--ink-bright);
		line-height: 1.25;
		text-wrap: balance;
	}
	.dt {
		font-size: 0.72rem;
		color: var(--gold);
	}
	.sum {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.7rem;
		margin-top: 0.6rem;
		min-height: 3.9rem;
	}
	.box {
		display: grid;
		place-items: center;
		flex: none;
	}
	.box i {
		display: block;
		aspect-ratio: 1;
		background: var(--rose);
	}
	.lab {
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	.readout {
		text-align: center;
		padding: 0.3rem 0 0.7rem;
		color: var(--ink-dim);
	}
	.eq {
		font-size: 1.15rem;
		color: var(--rose);
	}
	.sub {
		margin-top: 0.25rem;
		font-size: 0.95rem;
		text-wrap: balance;
		min-height: 1.5em;
	}
	/* who is closest, from one tile to two hundred thousand */
	.strip {
		display: grid;
		grid-template-columns: repeat(10, minmax(0, 3.7rem));
		justify-content: center;
	}
	.strip button {
		display: block;
		min-width: 0;
		padding: 0 7%;
		border: 0;
		background: none;
		color: var(--ink-faint);
		cursor: pointer;
	}
	.strip canvas {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		border-radius: 3px;
		opacity: 0.62;
		outline: 1px solid transparent;
		outline-offset: 2px;
	}
	.strip button:hover canvas {
		opacity: 0.9;
	}
	.strip .on canvas {
		opacity: 1;
		outline-color: var(--gold-bright);
	}
	.strip button:focus-visible {
		outline: none;
	}
	.strip button:focus-visible canvas {
		outline: 2px solid var(--gold);
	}
	.m {
		display: block;
		margin: 0.45rem -20% 0.2rem;
		font-size: 0.72rem;
	}
	.strip .on .m {
		color: var(--ink-bright);
	}
	.bar {
		display: block;
		height: 4px;
		margin: 0 -8.2%;
		background: color-mix(in srgb, var(--ink-faint) 60%, transparent);
	}
	.bar.begins {
		margin-inline-start: 6%;
		border-radius: 2px 0 0 2px;
	}
	.bar.ends {
		margin-inline-end: 6%;
		border-radius: 0 2px 2px 0;
	}
	.bar.begins.ends {
		border-radius: 2px;
	}
	.bar.long {
		background: var(--gold);
	}
	.pick {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8rem;
		color: var(--ink-dim);
	}
	select {
		max-width: 13rem;
		text-overflow: ellipsis;
		font-family: var(--font-ui);
		font-size: 0.8rem;
		color: var(--ink);
		background: rgba(12, 17, 32, 0.9);
		border: 1px solid var(--line);
		border-radius: 8px;
		padding: 0.3rem 0.5rem;
	}
	@container (max-width: 560px) {
		.tp {
			padding-inline: 0.8rem;
		}
		.row {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.9rem 0.8rem;
		}
		.last {
			grid-column: 1 / -1;
			flex-direction: row;
			justify-content: flex-start;
			gap: 0.8rem;
		}
		.last > canvas {
			width: calc(50% - 0.4rem);
		}
		.sum {
			flex: 1;
			flex-direction: column;
			margin: 0;
		}
	}
</style>
