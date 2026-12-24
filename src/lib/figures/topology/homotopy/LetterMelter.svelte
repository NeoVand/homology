<script lang="ts">
	// Hatcher's thick letters, in three states: thick; shrunk evenly onto the
	// centre line (a deformation retraction); and as small as the letter can get,
	// when loose ends are reeled in and loops rounded off: a point, a circle or a
	// figure eight. Tap a letter to take it one step on, or move them all at once.
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { pathD } from './geom';
	import { letters, order, root, skeleton, type Kind } from './letters';

	const THICK = 20;
	const THIN = 3.4;
	const S = 0.72; // letter scale
	const LW = 100 * S;
	const LH = 140 * S;
	const W = 720;
	const H = 372;

	// on a phone the drawing shrinks to about half size, so its labels grow
	let cw = $state(800);
	const lk = $derived(cw < 520 ? 1.55 : 1);

	type Stage = 0 | 1 | 2;
	// where each letter is on its way from thick (0) to thin (1) to as small as possible (2)
	let target = $state<Record<string, Stage>>(Object.fromEntries(order.map((c) => [c, 0])));
	let at = $state<Record<string, number>>(Object.fromEntries(order.map((c) => [c, 0])));
	let sorted = $state(false);
	/** the stage all letters are at, or '' when they differ */
	const all = $derived.by((): Stage | '' => (order.every((c) => target[c] === target.A) ? target.A : ''));

	let raf = 0;
	let last = 0;
	function tick(now: number) {
		const dt = Math.min(0.05, (now - last) / 1000);
		last = now;
		let moving = false;
		for (const c of order) {
			const d = target[c] - at[c];
			if (!d) continue;
			const step = dt * 1.15;
			at[c] = Math.abs(d) <= step ? target[c] : at[c] + Math.sign(d) * step;
			if (at[c] !== target[c]) moving = true;
		}
		raf = moving ? requestAnimationFrame(tick) : 0;
	}
	function go() {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			for (const c of order) at[c] = target[c];
			return;
		}
		if (raf) return;
		last = performance.now();
		raf = requestAnimationFrame(tick);
	}
	onMount(() => () => cancelAnimationFrame(raf));

	function tap(c: string) {
		target[c] = ((target[c] + 1) % 3) as Stage;
		go();
	}
	function setAll(v: Stage) {
		for (const c of order) target[c] = v;
		go();
	}

	const ease = (x: number) => x * x * (3 - 2 * x);
	const width = (p: number) => THICK + (THIN - THICK) * ease(Math.min(1, p));
	const bones = (c: string, p: number) =>
		skeleton(c, Math.max(0, p - 1))
			.map((s) => pathD(s))
			.join('');

	// mixed: two rows of five; sorted: three columns
	const colX = [122, 368, 610];
	const slots: Record<Kind, [number, number][]> = {
		0: [
			[-48, 0],
			[48, 0],
			[-48, 128],
			[48, 128]
		],
		1: [
			[-82, 0],
			[0, 0],
			[82, 0],
			[-41, 128],
			[41, 128]
		],
		2: [[0, 64]]
	};
	function place(i: number): [number, number] {
		if (!sorted) return [W / 2 + ((i % 5) - 2) * 134 - LW / 2, 26 + Math.floor(i / 5) * 162];
		const { kind } = letters[order[i]];
		const k = order.slice(0, i).filter((c) => letters[c].kind === kind).length;
		const [dx, dy] = slots[kind][k];
		return [colX[kind] + dx - LW / 2, 82 + dy];
	}

	const types = $derived([`\\simeq \\text{${t('a point', 'یک نقطه')}}`, String.raw`\simeq S^1`, String.raw`\simeq S^1 \vee S^1`]);
	const next = $derived([t('shrink it onto its skeleton', 'جمعش کنید روی اسکلتش'), t('make it as small as it can get', 'تا جایی که می‌شود کوچکش کنید'), t('make it thick again', 'دوباره ضخیمش کنید')]);
</script>

<div class="wrap" bind:clientWidth={cw}>
	<Svg viewBox="0 0 {W} {H}" maxHeight={460} label={t('Ten thick capital letters. Each can shrink onto its thin skeleton and then to a point, a circle or a figure eight; the letters sort into these three families', 'ده حرف بزرگ و ضخیم لاتین. هر یک می‌تواند روی اسکلت نازکش و سپس تا یک نقطه، یک دایره یا یک هشتِ لاتین جمع شود؛ حرف‌ها در همین سه خانواده جا می‌گیرند')}>
		<defs>
			<linearGradient id="lm-fill" x1="0" y1="0" x2="100" y2="140" gradientUnits="userSpaceOnUse">
				<stop offset="0" stop-color="#58a9c0" />
				<stop offset="0.5" stop-color="#6f61c4" />
				<stop offset="1" stop-color="#b66f9b" />
			</linearGradient>
			<linearGradient id="lm-rim" x1="0" y1="0" x2="100" y2="140" gradientUnits="userSpaceOnUse">
				<stop offset="0" stop-color="#a6ecf5" />
				<stop offset="0.5" stop-color="#b9adff" />
				<stop offset="1" stop-color="#f7bad8" />
			</linearGradient>
		</defs>

		<!-- the three families (named when sorted) -->
		<g class="groups" class:on={sorted} aria-hidden={!sorted}>
			{#each types as h, k (k)}
				<SvgTeX x={colX[k]} y={32} tex={h} size={20 * Math.min(lk, 1.4)} color="var(--gold-bright)" w={230} h={34} />
			{/each}
			<line x1="243" x2="243" y1="16" y2={H - 16} stroke="rgba(216,178,110,0.18)" />
			<line x1="493" x2="493" y1="16" y2={H - 16} stroke="rgba(216,178,110,0.18)" />
		</g>

		{#each order as c, i (c)}
			{@const p = place(i)}
			{@const s = at[c]}
			{@const kind = letters[c].kind}
			{@const w = width(s)}
			{@const d = bones(c, s)}
			<g
				class="glyph"
				style="transform: translate({p[0]}px, {p[1]}px)"
				role="button"
				tabindex="0"
				aria-label={t(`Letter ${c}: ${next[target[c]]}`, `حرف ${c}: ${next[target[c]]}`)}
				onclick={() => tap(c)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						tap(c);
					}
				}}
			>
				<rect class="hit" x="-12" y="-14" width={LW + 24} height={LH + 28} rx="10" />
				<g transform="scale({S})">
					{#if s < 1}
						<path {d} stroke="url(#lm-rim)" style="stroke-width: {w + 3}px" />
						<path {d} stroke="url(#lm-fill)" style="stroke-width: {w}px" />
					{/if}
					<path {d} class="bone" style="stroke-width: {s < 1 ? 2 + s : THIN}px; opacity: {0.55 + 0.45 * Math.min(1, s)}" filter={s >= 1 ? 'url(#glow)' : undefined} />
					{#if kind === 0 && s > 1.02}
						{@const o = root(c, s - 1)}
						<circle cx={o[0]} cy={o[1]} r={3 + 3.5 * (s - 1)} fill="var(--gold-bright)" filter="url(#glow)" />
					{/if}
				</g>
				<g class="type" class:show={target[c] === 2 && !sorted}>
					<SvgTeX x={LW / 2} y={LH + 24} tex={types[kind]} size={16 * lk} color="var(--gold)" w={150} h={34} />
				</g>
			</g>
		{/each}
	</Svg>
	<Controls>
		<Segmented
			value={all}
			options={[
				{ value: 0, label: t('Thick', 'ضخیم') },
				{ value: 1, label: t('Thin', 'نازک') },
				{ value: 2, label: t('As small as possible', 'هرچه کوچک‌تر') }
			]}
			label={t('Size of the letters', 'اندازهٔ حرف‌ها')}
			onchange={(v) => v !== '' && setAll(v as Stage)}
		/>
		<Toggle bind:checked={sorted} label={t('Sort by homotopy type', 'دسته‌بندی بر اساس نوع هموتوپی')} />
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.3rem;
	}
	.glyph {
		cursor: pointer;
		outline: none;
		transition: transform 0.9s var(--ease);
	}
	@media (prefers-reduced-motion: reduce) {
		.glyph {
			transition: none;
		}
	}
	.hit {
		fill: transparent;
		stroke: transparent;
		transition: fill 0.2s var(--ease);
	}
	.glyph:hover .hit {
		fill: rgba(216, 178, 110, 0.05);
	}
	.glyph:focus-visible .hit {
		stroke: var(--gold-bright);
		stroke-width: 1.5;
	}
	.glyph path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.bone {
		stroke: #f4d79c;
	}
	.type {
		opacity: 0;
		transition: opacity 0.4s var(--ease);
	}
	.type.show {
		opacity: 1;
		transition-delay: 0.6s;
	}
	.groups {
		opacity: 0;
		transition: opacity 0.6s var(--ease);
	}
	.groups.on {
		opacity: 1;
	}
</style>
