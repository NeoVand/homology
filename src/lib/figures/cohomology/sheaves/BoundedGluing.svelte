<script lang="ts">
	// Figure: why "bounded" is not a sheafy property but "bounded by 1" is.
	// The line is covered by the overlapping intervals U_n = (n − 1, n + 1). In the
	// first story the pieces are those of x ↦ x: each has a ceiling of its own, but
	// whatever common ceiling you try, some piece breaks through it. In the second
	// the ceiling was fixed before anything was glued, and nothing breaks through.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import { isolateMath, num, t } from '$lib/i18n';
	import { clamp } from './svgutil';
	import { fits, glued, ownBound, type Mode } from './bounds';

	let mode = $state<Mode>('bounded');
	let M = $state(3);
	let ceiling = $state(2.5);

	// On a narrow plate the line is drawn shorter (the picture is then scaled down less) and
	// the labels larger (k).
	let width = $state(820);
	const narrow = $derived(width > 0 && width < 520);
	const W = $derived(narrow ? 460 : 820);
	const k = $derived(narrow ? 1.35 : 1);
	const uid = $props.id();
	const XMAX = 7.4;
	const YMAX = 7.4;
	const AXIS = 166;
	const H = 372;
	const sx = (x: number) => 34 + ((x + XMAX) / (2 * XMAX)) * (W - 68);
	const scaleY = $derived(mode === 'bounded' ? 1 : 4.2); // the |f| ≤ 1 picture is magnified
	const sy = (y: number) => AXIS - ((y * scaleY) / YMAX) * 146;
	const uy = (py: number) => ((AXIS - py) / 146 / scaleY) * YMAX;

	const B = $derived(mode === 'bounded' ? ceiling : 1);
	const pieces = $derived(Array.from({ length: 2 * M + 1 }, (_, i) => i - M));
	const broken = $derived(pieces.filter((n) => !fits(mode, n, B)));
	const colours = ['var(--violet)', 'var(--blue)', 'var(--teal)'];
	const colour = (n: number) => colours[(n + 30) % 3];
	function setCeiling(y: number) {
		ceiling = Math.round(clamp(y, 0.5, 7) * 10) / 10;
	}

	const d = $derived.by(() => {
		const n = 300;
		let s = '';
		for (let i = 0; i <= n; i++) {
			const x = -M - 1 + ((2 * M + 2) * i) / n;
			s += `${i ? 'L' : 'M'} ${sx(x).toFixed(1)} ${sy(glued(mode, x)).toFixed(1)} `;
		}
		return s;
	});
	const top = $derived(sy(B));
	const bottom = $derived(sy(-B));
</script>

<div class="wrap" bind:clientWidth={width}>
	<Svg
		viewBox="0 0 {W} {H}"
		maxHeight={420}
		label={t(
			'The line covered by overlapping intervals, with one function on their union. A ceiling and a floor at the same distance from the axis; the parts of the function beyond them are drawn in rose.',
			'خط راست با بازه‌هایی پوشانده شده که هم‌پوشانی دارند، و یک تابع روی اجتماعشان. سقف و کفی به یک فاصله از محور کشیده شده و بخش‌هایی از تابع که از آن‌ها بیرون می‌زند به رنگ سرخابی است.'
		)}
	>
		<defs>
			<clipPath id="{uid}-in"><rect x="0" y={top} width={W} height={bottom - top} /></clipPath>
			<clipPath id="{uid}-out">
				<rect x="0" y="-40" width={W} height={top + 40} />
				<rect x="0" y={bottom} width={W} height={H} />
			</clipPath>
		</defs>

		<!-- each piece's own ceiling: a box round its part of the graph -->
		{#each pieces as n (n)}
			{@const own = ownBound(mode, n)}
			{@const ok = fits(mode, n, B)}
			<rect
				x={sx(n - 1) + 2}
				y={sy(own)}
				width={sx(n + 1) - sx(n - 1) - 4}
				height={sy(-own) - sy(own)}
				rx="3"
				fill={ok ? colour(n) : 'var(--rose)'}
				fill-opacity={mode === 'one' ? 0.03 : 0.045}
				stroke={ok ? colour(n) : 'var(--rose)'}
				stroke-width="1"
				stroke-opacity={mode === 'one' ? 0.18 : 0.4}
			/>
		{/each}

		<!-- axes -->
		<line x1={sx(-XMAX)} y1={AXIS} x2={sx(XMAX)} y2={AXIS} stroke="rgba(235,229,213,0.35)" />
		{#each [-6, -4, -2, 2, 4, 6] as x (x)}
			<line x1={sx(x)} y1={AXIS - 4} x2={sx(x)} y2={AXIS + 4} stroke="rgba(235,229,213,0.35)" />
			<text x={sx(x)} y={AXIS + 18 + 3 * (k - 1)} text-anchor="middle" class="t-ui tick" style:font-size={narrow ? '14px' : null}
				>{x < 0 ? `−${-x}` : x}</text
			>
		{/each}

		<!-- the common ceiling, and the floor below -->
		<rect x={sx(-XMAX)} y={top} width={sx(XMAX) - sx(-XMAX)} height={bottom - top} fill={broken.length ? 'var(--gold)' : 'var(--green)'} opacity="0.045" />
		{#each [top, bottom] as y, i (i)}
			<line
				x1={sx(-XMAX)}
				y1={y}
				x2={sx(XMAX)}
				y2={y}
				stroke={broken.length ? 'var(--gold-bright)' : 'var(--green)'}
				stroke-width="2"
				stroke-dasharray={i ? '7 6' : null}
				opacity={i ? 0.6 : 0.95}
			/>
		{/each}

		<!-- the glued function -->
		<g clip-path="url(#{uid}-in)"><path {d} stroke="var(--gold-bright)" stroke-width="3.2" fill="none" filter="url(#glow)" /></g>
		<g clip-path="url(#{uid}-out)"><path {d} stroke="var(--rose)" stroke-width="3.6" fill="none" filter="url(#glow)" /></g>

		<!-- the cover: intervals U_n in two staggered rows -->
		{#each pieces as n (n)}
			{@const y = 336 + (((n % 2) + 2) % 2) * 17}
			{@const c = fits(mode, n, B) ? colour(n) : 'var(--rose)'}
			<line x1={sx(n - 1) + 4} y1={y} x2={sx(n + 1) - 4} y2={y} stroke={c} stroke-width="7" opacity="0.85" />
			<circle cx={sx(n - 1) + 4} cy={y} r="4.5" fill="#0b1020" stroke={c} stroke-width="1.6" />
			<circle cx={sx(n + 1) - 4} cy={y} r="4.5" fill="#0b1020" stroke={c} stroke-width="1.6" />
		{/each}
		{#if M < 6 || !narrow}
			<SvgTeX x={sx(-M - 1) - 18 * k} y={344} tex={'U_n'} size={16 * k} color="var(--ink-dim)" w={40 * k} h={40 * k} />
		{/if}

		{#if mode === 'bounded'}
			<Handle
				x={sx(-XMAX) + 16}
				y={top}
				r={9}
				label={t('height of the ceiling', 'ارتفاعِ سقف')}
				valuetext={num(ceiling.toFixed(1))}
				ondrag={(p) => setCeiling(uy(p[1]))}
				onkey={(dx, dy) => setCeiling(ceiling + (dx - dy) * 0.1)}
			/>
			<SvgTeX x={sx(-XMAX) + 34} y={top - 15 * k} tex={`B = ${ceiling.toFixed(1)}`} size={16 * k} color="var(--gold-bright)" w={110 * k} h={30} anchor="start" />
		{:else}
			<SvgTeX x={sx(-XMAX) + 6} y={top - 15 * k} tex={'1'} size={16 * k} color="var(--green)" w={30} h={30} anchor="start" />
			<SvgTeX x={sx(-XMAX) + 6} y={bottom + 15 * k} tex={'-1'} size={16 * k} color="var(--green)" w={30} h={30} anchor="start" />
		{/if}
	</Svg>

	<div class="readout ui" aria-live="polite">
		{#if mode === 'bounded'}
			<p>
				{isolateMath(
					t(
						'Each piece of x ↦ x fits into a box of its own (the outlined boxes), so each piece is bounded.',
						'هر تکه از x ↦ x در کادرِ خودش جا می‌شود (کادرهای خط‌کشیده)، پس هر تکه کران‌دار است.'
					)
				)}
			</p>
			<p class:bad={broken.length > 0}>
				{#if broken.length}
					{t(
						`But ${broken.length} of the ${pieces.length} pieces drawn break through your ceiling. Raise it over all of them, then add more pieces: no ceiling holds for good.`,
						`ولی از ${num(pieces.length)} تکهٔ رسم‌شده، ${num(broken.length)} تکه از سقفِ شما بیرون زده است. سقف را از همه بالاتر ببرید و بعد باز تکه اضافه کنید: هیچ سقفی تا آخر دوام نمی‌آورد.`
					)}
				{:else}
					{t(
						'Your ceiling holds for the pieces drawn so far. Add more pieces on each side, and it will be broken.',
						'سقفِ شما برای تکه‌هایی که تا اینجا رسم شده کافی است. از دو طرف تکه‌های بیشتری اضافه کنید تا شکسته شود.'
					)}
				{/if}
			</p>
		{:else}
			<p>
				{isolateMath(
					t(
						'Here the ceiling, |f| ≤ 1, was fixed before anything was glued, and it is the same for every piece.',
						'اینجا سقف، یعنی |f| ≤ 1، پیش از چسباندن تعیین شده و برای همهٔ تکه‌ها یکی است.'
					)
				)}
			</p>
			<p class="ok">
				{t(
					'Whatever you glue stays below it, because it can be checked point by point. (The picture is stretched vertically.)',
					'هر چه بچسبانید زیرِ همان سقف می‌ماند، چون این شرط را می‌شود نقطه به نقطه وارسی کرد. (تصویر در راستای عمودی کشیده شده است.)'
				)}
			</p>
		{/if}
	</div>

	<Controls>
		<Segmented
			bind:value={mode}
			options={[
				{ value: 'bounded', label: t('Bounded', 'کران‌دار') },
				{ value: 'one', label: t('Bounded by 1', 'کران‌دار به ۱') }
			]}
			label={t('Property', 'ویژگی')}
		/>
		<Stepper bind:value={M} min={0} max={6} label={t('Pieces on each side', 'تکه‌های هر طرف')} />
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.8rem;
	}
	.tick {
		letter-spacing: 0;
	}
	.readout {
		padding: 0.4rem 1.2rem 0.5rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		line-height: 1.55;
	}
	.readout p {
		margin: 0.2rem 0;
	}
	p.bad {
		color: var(--rose);
	}
	p.ok {
		color: var(--green);
	}
</style>
