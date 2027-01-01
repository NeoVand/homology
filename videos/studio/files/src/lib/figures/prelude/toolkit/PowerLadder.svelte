<script lang="ts">
	// A ladder of powers: one step to the right multiplies by the base, one step to the left divides by it.
	// Read leftwards past the first power, it says by itself what a⁰ and a⁻¹ have to be.
	import { prefersReducedMotion } from 'svelte/motion';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';

	let base = $state(2);
	let n = $state(0);
	const LO = -3;
	const HI = 5;
	const steps = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i);

	let W = $state(640);
	const cell = $derived((W - 24) / steps.length);
	const x = (k: number) => 12 + (k - LO + 0.5) * cell;
	const small = $derived(W < 520);
	const H = 178;
	const Y = 100;

	/** the value of a power, as a whole number or a fraction */
	const value = (k: number) => {
		const v = Math.pow(base, Math.abs(k));
		if (k >= 0) return String(v);
		return base === -1 ? String(v) : `\\tfrac{1}{${v}}`;
	};
	const B = $derived(base < 0 ? '(-1)' : String(base));
	const long = $derived.by(() => {
		if (n === 0) return t(`\\(${B}^0 = 1\\): one step to the left of \\(${B}^1 = ${base}\\), so \\(${base}\\) divided by \\(${base}\\).`, `\\(${B}^0 = 1\\): یک قدم به چپ از \\(${B}^1 = ${base}\\)، یعنی \\(${base}\\) تقسیم بر \\(${base}\\).`);
		const prod = Array.from({ length: Math.abs(n) }, () => B).join('\\cdot ');
		if (n > 0) {
			if (base === -1)
				return n % 2
					? t(`\\((-1)^{${n}} = -1\\): the sign has flipped an odd number of times.`, `\\((-1)^{${n}} = -1\\): علامت تعدادِ فردی بار عوض شده است.`)
					: t(`\\((-1)^{${n}} = 1\\): the flips cancel in pairs, because \\(${n}\\) is even.`, `\\((-1)^{${n}} = 1\\): عوض شدن‌ها جفت‌جفت همدیگر را خنثی کرده‌اند، چون \\(${n}\\) زوج است.`);
			return n === 1 ? t(`\\(${B}^1 = ${base}\\): the base itself.`, `\\(${B}^1 = ${base}\\): خودِ پایه.`) : `\\(${B}^{${n}} = ${prod} = ${value(n)}\\)`;
		}
		return t(`\\(${B}^{${n}} = ${value(n)}\\): start at \\(1\\) and divide by \\(${base}\\)${n === -1 ? ' once' : n === -2 ? ' twice' : ' three times'}.`, `\\(${B}^{${n}} = ${value(n)}\\): از \\(1\\) شروع کنید و ${n === -1 ? 'یک' : n === -2 ? 'دو' : 'سه'} بار بر \\(${base}\\) تقسیم کنید.`);
	});
	const go = (k: number) => (n = Math.min(HI, Math.max(LO, k)));
	function key(e: KeyboardEvent) {
		if (e.key === 'ArrowRight') go(n + 1);
		else if (e.key === 'ArrowLeft') go(n - 1);
		else return;
		e.preventDefault();
	}
	/** the little arc from one rung to the next */
	const arc = (a: number, b: number, up: boolean) => {
		const [p, q] = [x(a) + (b > a ? 7 : -7), x(b) - (b > a ? 7 : -7)];
		const s = up ? -1 : 1;
		const y = Y + s * 27;
		return `M ${p} ${y} Q ${(p + q) / 2} ${y + s * 25} ${q} ${y}`;
	};
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('The powers of a number in a row; one step to the right multiplies, one step to the left divides', 'توان‌های یک عدد پشتِ سرِ هم؛ هر قدم به راست یک ضرب است و هر قدم به چپ یک تقسیم')}>
		<g role="slider" tabindex="0" class="ladder" aria-label={t('exponent', 'توان')} aria-valuemin={LO} aria-valuemax={HI} aria-valuenow={n} onkeydown={key}>
			{#each steps.slice(0, -1) as k (k)}
				<path d={arc(k, k + 1, true)} class="jump" class:on={n === k} marker-end="url(#arrow-{n === k ? 'gold' : 'dim'})" />
				<path d={arc(k + 1, k, false)} class="jump" class:on={n === k + 1} marker-end="url(#arrow-{n === k + 1 ? 'gold' : 'dim'})" />
			{/each}
			{#if n < HI}<text x={(x(n) + x(n + 1)) / 2} y={Y - 50} class="op">× {base < 0 ? '−1' : base}</text>{/if}
			{#if n > LO}<text x={(x(n) + x(n - 1)) / 2} y={Y + 64} class="op">÷ {base < 0 ? '−1' : base}</text>{/if}
			<rect x={x(n) - Math.min(34, cell / 2 - 3)} y={Y - 24} width={2 * Math.min(34, cell / 2 - 3)} height="48" rx="9" class="here" class:still={prefersReducedMotion.current} />
			{#each steps as k (k)}
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
				<g class="rung" onclick={() => go(k)}>
					<rect x={x(k) - cell / 2} y={Y - 27} width={cell} height="54" class="hit" />
					<SvgTeX x={x(k)} y={Y} tex={value(k)} size={small ? 15 : 19} w={cell} color={k === n ? 'var(--gold-bright)' : 'var(--ink)'} />
				</g>
			{/each}
			{#each steps as k (k)}
				<SvgTeX x={x(k)} y={18} tex={`${B}^{${k}}`} size={small ? 12 : 16} w={cell} h={24} color={k === n ? 'var(--gold-bright)' : 'var(--ink-dim)'} />
			{/each}
		</g>
	</Svg>
</div>
<div class="says" aria-live="polite">{@html renderMathInText(long)}</div>
<Controls>
	<Segmented bind:value={base} label={t('Base', 'پایه')} options={[2, 3, 10, -1].map((v) => ({ value: v, label: `\u2066${v < 0 ? '−1' : v}\u2069` }))} />
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 1rem 0 0;
	}
	.ladder {
		outline: none;
	}
	.jump {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.2;
		opacity: 0.6;
	}
	.jump.on {
		stroke: var(--gold);
		stroke-width: 2;
		opacity: 1;
	}
	.op {
		font-family: 'KaTeX_Main', serif;
		font-size: 15px;
		text-anchor: middle;
		fill: var(--gold-bright);
	}
	.here {
		fill: color-mix(in srgb, var(--gold) 16%, transparent);
		stroke: var(--gold);
		stroke-width: 1.4;
		transition: x 0.25s ease;
	}
	.here.still {
		transition: none;
	}
	.ladder:focus-visible .here {
		stroke: var(--gold-bright);
		stroke-width: 2.6;
	}
	.rung {
		cursor: pointer;
	}
	.hit {
		fill: transparent;
	}
	.says {
		text-align: center;
		padding: 0.3rem 1rem 0.9rem;
		min-height: 3rem;
		color: var(--ink);
		text-wrap: balance;
	}
</style>
