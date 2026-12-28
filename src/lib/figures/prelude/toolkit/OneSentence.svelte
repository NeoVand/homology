<script lang="ts">
	// Al-Khwarizmi's sentence, the reader's language, and our letters, with a thread from every part to the same part in
	// the next language (from the second film). Point at a part, and it is picked out in all three.
	import { onMount } from 'svelte';
	import { tex } from '$lib/katex/render';
	import { isFa, t } from '$lib/i18n';

	const ARABIC = ['مال', 'وعشرة أجذاره', 'يعدل تسعة وثلاثين درهماً'];
	const mine = $derived(
		isFa() ? ['یک مربع', 'و ده ریشهٔ آن', 'می‌شود سی‌ونه درهم'] : ['One square,', 'and ten roots of the same,', 'amount to thirty-nine dirhems']
	);
	const OURS = [
		['', 'x^2'],
		['+', '10x'],
		['=', '39']
	].map(([sign, s]) => [sign && tex(sign), tex(s)]);

	let box: HTMLDivElement;
	let threads = $state<{ d: string; part: number; row: number }[]>([]);
	let size = $state([0, 0]);
	let drawn = $state(false);
	let picked = $state<number | null>(null);

	function measure() {
		const o = box.getBoundingClientRect();
		const across = getComputedStyle(box).getPropertyValue('--across').trim() === '1';
		const at = (row: string, i: number) => {
			const r = box.querySelectorAll(`.${row} ${across ? '.part' : '[data-m]'}`)[i].getBoundingClientRect();
			return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width / 2, h: r.height / 2 };
		};
		const out: typeof threads = [];
		for (const [row, [from, to]] of [
			['ar', 'me'],
			['me', 'us']
		].entries())
			for (let i = 0; i < 3; i++) {
				const [a, b] = [at(from, i), at(to, i)];
				if (across) {
					const s = Math.sign(b.x - a.x);
					const [x0, x1] = [a.x + s * (a.w + 7), b.x - s * (b.w + 7)];
					const m = (x0 + x1) / 2;
					out.push({ d: `M${x0} ${a.y}C${m} ${a.y} ${m} ${b.y} ${x1} ${b.y}`, part: i, row });
				} else {
					const [y0, y1] = [a.y + a.h + (row ? 5 : 1), b.y - b.h - 6];
					out.push({ d: `M${a.x} ${y0}C${a.x} ${y0 + (y1 - y0) / 3} ${b.x} ${y1 - (y1 - y0) / 3} ${b.x} ${y1}`, part: i, row });
				}
			}
		threads = out;
		size = [o.width, o.height];
	}
	onMount(() => {
		const watch = new ResizeObserver(measure);
		watch.observe(box);
		document.fonts?.ready.then(measure);
		const seen = new IntersectionObserver(
			(e) => {
				if (!e.some((x) => x.isIntersecting)) return;
				drawn = true;
				seen.disconnect();
			},
			{ threshold: 0.6 }
		);
		seen.observe(box);
		return () => {
			watch.disconnect();
			seen.disconnect();
		};
	});
	const hands = (i: number) => ({
		onpointerenter: () => (picked = i),
		onpointerleave: () => (picked = null),
		class: ['part', `p${i}`, { off: picked !== null && picked !== i }]
	});
</script>

<div class="wrap">
	<div class="sentence" class:drawn bind:this={box}>
		<p class="ar" lang="ar" dir="rtl">
			{#each ARABIC as s, i (i)}{' '}<span {...hands(i)}><span data-m>{s}</span></span>{/each}
		</p>
		<p class="me">
			{#each mine as s, i (i)}{' '}<span {...hands(i)}><span data-m>{s}</span></span>{/each}
		</p>
		<p class="us" dir="ltr">
			{#each OURS as [sign, s], i (i)}<span {...hands(i)}>{#if sign}<span class="sign">{@html sign}</span>{/if}<span data-m>{@html s}</span></span>{/each}
		</p>
		<svg viewBox="0 0 {size[0]} {size[1]}" width={size[0]} height={size[1]} aria-hidden="true">
			{#each threads as { d, part, row } (`${row}${part}`)}
				<g class="p{part}" class:off={picked !== null && picked !== part} class:on={picked === part} style="--late:{0.25 + row * 1.1 + part * 0.3}s">
					<path class="halo" {d} pathLength="1" />
					<path class="line" {d} pathLength="1" />
					<path class="tip" {d} pathLength="1" />
				</g>
			{/each}
		</svg>
	</div>
	<div class="cap ui">
		{t('The sentence as it stands in his book, from right to left; the same in English; the same in our letters.', 'جمله همان‌طور که در کتابِ او آمده؛ همان به فارسی؛ و همان با حرف‌های ما.')}
	</div>
</div>

<style>
	@font-face {
		font-family: 'Amiri Sentence';
		src: url('$lib/assets/amiri/amiri-sentence.woff2') format('woff2');
		font-display: swap;
	}
	.wrap {
		container: sentence / inline-size;
		margin: 0.9rem 0 1.4rem;
	}
	.sentence {
		--across: 0;
		position: relative;
		text-align: center;
	}
	p {
		margin: 0;
		position: relative;
		z-index: 1;
		text-indent: 0;
	}
	.ar {
		font-family: 'Amiri Sentence', 'Vazirmatn Variable', serif;
		font-size: 1.95rem;
		line-height: 1.7;
		color: var(--ink-bright);
	}
	.me {
		margin-top: 3.4rem;
		font-size: 1.22rem;
		line-height: 1.5;
		font-style: italic;
	}
	:global(html[lang='fa']) .me {
		font-style: normal;
	}
	.us {
		margin-top: 3.2rem;
		font-size: 1.55rem;
		line-height: 1.4;
	}
	.part {
		display: inline-block;
		transition: opacity 0.3s var(--ease);
	}
	.me .part:hover,
	.ar .part:hover,
	.us .part:hover {
		text-shadow: 0 0 18px color-mix(in srgb, var(--c) 55%, transparent);
	}
	.sign {
		margin: 0 0.42em;
		color: var(--ink-dim);
	}
	[data-m] {
		display: inline-block;
	}
	.me,
	.us [data-m] {
		color: var(--c);
	}
	.p0 {
		--c: var(--violet);
	}
	.p1 {
		--c: var(--teal);
	}
	.p2 {
		--c: var(--gold-bright);
	}
	.me .part {
		color: var(--c);
	}
	.off {
		opacity: 0.3;
	}
	svg {
		position: absolute;
		inset: 0;
		overflow: visible;
		pointer-events: none;
	}
	g {
		transition: opacity 0.3s var(--ease);
	}
	path {
		fill: none;
		stroke: var(--c);
		stroke-linecap: round;
		stroke-dasharray: 1 2;
		stroke-dashoffset: 1.01;
		transition:
			stroke-dashoffset 0.9s cubic-bezier(0.45, 0, 0.3, 1) var(--late),
			stroke-width 0.3s var(--ease);
	}
	.line {
		stroke-width: 1.3;
		opacity: 0.85;
	}
	.halo {
		stroke-width: 5;
		opacity: 0.32;
		filter: blur(2.5px);
	}
	.on .line {
		stroke-width: 2;
	}
	.drawn path {
		stroke-dashoffset: 0;
	}
	/* the light on the tip of the thread */
	.tip {
		stroke-width: 5;
		stroke-dasharray: 0.001 2;
		stroke-dashoffset: 0;
		opacity: 0;
	}
	.drawn .tip {
		stroke-dashoffset: -0.999;
		animation: tip 1.7s ease var(--late) both;
	}
	@keyframes tip {
		0%,
		100% {
			opacity: 0;
		}
		8%,
		52% {
			opacity: 1;
		}
	}
	.cap {
		margin-top: 0.9rem;
		text-align: center;
		text-wrap: balance;
		font-size: 0.82rem;
		line-height: 1.5;
		color: var(--ink-dim);
	}
	/* narrow: part by part, one under the other, and the threads run across */
	@container sentence (max-width: 32rem) {
		.sentence {
			--across: 1;
			display: grid;
			grid-template-columns: auto minmax(0, 1fr) auto;
			column-gap: 2.3rem;
			row-gap: 1.1rem;
			align-items: center;
		}
		.ar,
		.me,
		.us {
			display: contents;
		}
		.ar .part {
			grid-column: 1;
			font-size: 1.3rem;
			line-height: 1.5;
			max-width: 6rem;
		}
		.me .part {
			grid-column: 2;
			font-size: 1.02rem;
			line-height: 1.4;
		}
		.us .part {
			grid-column: 3;
			text-align: end;
			white-space: nowrap;
			font-size: 1.25rem;
		}
		.us .sign {
			margin: 0 0.3em 0 0;
		}
		.p0 {
			grid-row: 1;
		}
		.p1 {
			grid-row: 2;
		}
		.p2 {
			grid-row: 3;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		path {
			transition: none;
		}
		.drawn .tip {
			animation: none;
		}
	}
</style>
