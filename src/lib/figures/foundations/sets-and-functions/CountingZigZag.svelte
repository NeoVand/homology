<script lang="ts">
	// Listing the integers: a walker hops 0, 1, −1, 2, −2, … over ever wider gaps, to
	// the right above the line and to the left below it, and each landing is written
	// into the list underneath. Tapping an integer asks when its turn comes.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { zigzag, zigzagPosition } from './maps';

	const M = 5; // the integers −M … M are drawn
	const N = 2 * M + 1;
	let step = $state(N - 1); // the walker has reached position `step` of the list

	const X0 = 210;
	const DX = 35;
	const Y = 104;
	const R = 14;
	const xOf = (z: number) => X0 + z * DX;
	const ints = Array.from({ length: N }, (_, i) => i - M);
	const list = Array.from({ length: N }, (_, k) => zigzag(k));
	const at = $derived(zigzag(step));
	const minus = (z: number) => (z < 0 ? `−${-z}` : String(z));

	/** the hop from position k − 1 to position k */
	function hop(k: number) {
		const a = xOf(zigzag(k - 1));
		const b = xOf(zigzag(k));
		const rx = Math.abs(b - a) / 2;
		const above = b > a;
		const y = above ? Y - R - 1.5 : Y + R + 1.5;
		return `M ${a} ${y} A ${rx} ${rx * 0.42} 0 0 1 ${b} ${y}`;
	}

	// the list: position k on top, the integer it holds below
	const colX = (k: number) => 62 + k * 33;
	const LY = 224;

	const readout = $derived.by(() => {
		if (step === 0) return t(String.raw`Position \(0\) of the list holds the integer \(0\). Off we go.`, String.raw`در جایگاهِ \(0\) فهرست عدد \(0\) نشسته است. راه بیفتیم.`);
		const k = Math.abs(at);
		return at > 0
			? t(String.raw`Position \(${step} = 2\cdot ${k} - 1\) holds the integer \(${k}\).`, String.raw`در جایگاهِ \(${step} = 2\cdot ${k} - 1\) عدد صحیحِ \(${k}\) نشسته است.`)
			: t(String.raw`Position \(${step} = 2\cdot ${k}\) holds the integer \(-${k}\).`, String.raw`در جایگاهِ \(${step} = 2\cdot ${k}\) عدد صحیحِ \(-${k}\) نشسته است.`);
	});
</script>

<div class="wrap">
<Svg viewBox="0 0 420 274" maxHeight={400} label={t('The integers listed in the order 0, 1, minus 1, 2, minus 2, and so on, by hops along the number line', 'فهرست عددهای صحیح به ترتیبِ صفر، یک، منفی یک، دو، منفی دو و به همین ترتیب، با پرش روی محور عددها')}>
	<line x1="8" y1={Y} x2="412" y2={Y} class="line" />

	{#each Array.from({ length: N - 1 }, (_, i) => i + 1) as k (k)}
		{#if k <= step}
			<path d={hop(k)} class="hop" class:last={k === step} marker-end="url(#arrow-gold)" />
		{/if}
	{/each}

	{#each ints as z (z)}
		{@const p = zigzagPosition(z)}
		<g
			class="int"
			class:seen={p <= step}
			class:here={p === step}
			role="button"
			tabindex="0"
			aria-label={t(`the integer ${minus(z)}`, `عدد صحیح ${minus(z)}`)}
			onclick={() => (step = p)}
			onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), (step = p))}
		>
			<rect x={xOf(z) - DX / 2} y={Y - 22} width={DX} height="44" class="hit" />
			<circle cx={xOf(z)} cy={Y} r={R} class="disc" />
			<text x={xOf(z)} y={Y} dy="0.36em" class="n">{minus(z)}</text>
		</g>
	{/each}

	<!-- the list -->
	<rect x="8" y={LY - 20} width="404" height="62" rx="12" class="table" />
	<text x="28" y={LY + 3} class="set">ℕ</text>
	<text x="28" y={LY + 34} class="set">ℤ</text>
	{#each list as z, k (k)}
		{#if k <= step}
			<g class="pair" class:here={k === step}>
				<text x={colX(k)} y={LY} class="k">{k}</text>
				<line x1={colX(k)} y1={LY + 6} x2={colX(k)} y2={LY + 17} class="tie" />
				<text x={colX(k)} y={LY + 32} class="z">{minus(z)}</text>
			</g>
		{:else}
			<circle cx={colX(k)} cy={LY + 11} r="1.4" class="wait" />
		{/if}
	{/each}
</Svg>
<p class="readout" aria-live="polite">{@html renderMathInText(readout)}</p>
<Controls>
	<StepControls bind:step count={N} interval={750} />
</Controls>
</div>

<style>
	.wrap > :global(svg) {
		padding: 0.4rem 0.4rem 0;
	}
	.line {
		stroke: rgba(200, 192, 170, 0.4);
		stroke-width: 1.4;
	}
	.hop {
		fill: none;
		stroke: var(--gold);
		stroke-width: 1.5;
		opacity: 0.5;
	}
	.hop.last {
		stroke: var(--gold-bright);
		stroke-width: 2.6;
		opacity: 1;
	}
	.int {
		cursor: pointer;
	}
	.int:focus {
		outline: none;
	}
	.hit {
		fill: transparent;
	}
	.disc {
		fill: rgb(18, 25, 46);
		stroke: rgba(200, 192, 170, 0.5);
		stroke-width: 1.3;
		transition: fill 0.25s;
	}
	.n {
		font-family: var(--font-ui);
		font-size: 11.5px !important;
		font-weight: 650;
		fill: var(--ink-dim) !important;
		text-anchor: middle;
		pointer-events: none;
	}
	.int.seen .disc {
		fill: #d9b571;
		stroke: #fff1d0;
	}
	.int.seen .n {
		fill: #120d05 !important;
	}
	.int.here .disc {
		fill: #fff3d2;
		stroke: #fff;
		stroke-width: 2;
		filter: drop-shadow(0 0 7px rgba(242, 208, 143, 0.95));
	}
	.int:hover .disc,
	.int:focus-visible .disc {
		stroke: #fff;
		stroke-width: 2;
	}
	.table {
		fill: rgba(255, 255, 255, 0.025);
		stroke: rgba(200, 192, 170, 0.18);
	}
	.set {
		font-size: 15px !important;
		fill: var(--ink-dim) !important;
		text-anchor: middle;
	}
	.k,
	.z {
		font-family: var(--font-ui);
		font-size: 12.5px !important;
		font-weight: 600;
		text-anchor: middle;
	}
	.k {
		fill: var(--ink-dim) !important;
	}
	.z {
		fill: var(--gold) !important;
	}
	.tie {
		stroke: rgba(200, 192, 170, 0.45);
		stroke-width: 1.1;
	}
	.pair.here .k {
		fill: var(--ink-bright) !important;
		font-weight: 750;
	}
	.pair.here .z {
		fill: var(--gold-bright) !important;
		font-weight: 750;
	}
	.wait {
		fill: var(--ink-faint);
		opacity: 0.6;
	}
	.readout {
		margin: 0.5rem 1.3rem 0.8rem !important;
		text-align: center;
		font-size: 1rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	/* phones: the strip shrinks, so its numbers grow */
	@container figure (max-width: 34rem) {
		.n {
			font-size: 12.5px !important;
		}
		.k,
		.z {
			font-size: 15px !important;
		}
	}
</style>
