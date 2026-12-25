<script lang="ts">
	// Figure: the single map behind ⊗, Tor, Hom and Ext of ℤ/d with G: "multiply by d" on G.
	// Its kernel is Tor(ℤ/d, G) and also Hom(ℤ/d, G); its cokernel G/dG is ℤ/d ⊗ G and also Ext(ℤ/d, G).
	import { both } from '$lib/theme';
	import { t, num, isolateMath } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import { fitLabel } from '$lib/components/svg/fit';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import { multiplication } from './abelian';

	let d = $state(4);
	let n = $state(6);
	let kind = $state<'Zn' | 'Z'>('Zn');
	let picked = $state<number | null>(null);

	let width = $state(640);
	const narrow = $derived(width > 0 && width < 520);
	const W = $derived(narrow ? 420 : 660);
	const reach = $derived(narrow ? 3 : 5); // the window on ℤ shows −reach … reach
	const M = $derived(multiplication(d, kind === 'Z' ? 0 : n, reach));
	const g = $derived(M.classes); // the number of classes of G/dG
	const step = $derived(Math.min(narrow ? 46 : 50, (W - (narrow ? 84 : 150)) / Math.max(1, M.elements.length - (kind === 'Z' ? 0 : 0.4))));
	const cx = $derived(narrow ? W / 2 + 26 : W / 2 + 40);
	const X = $derived((v: number) => cx + (kind === 'Z' ? v : v - (n - 1) / 2) * step);
	const r = $derived(Math.min(13.5, step * 0.42));
	const size = $derived(fitLabel(r, M.elements.some((v) => v < 0 || v > 9) ? '−9' : '9'));
	const Y = { top: 40, bot: 190, cok: 292 };
	const XC = $derived((c: number) => cx + (c - (g - 1) / 2) * Math.min(narrow ? 44 : 62, (W - 110) / g));

	// one colour per class of G/dG; class 0 is the image, teal like every image and boundary in the book
	const hues = [both('#5fd6cf'), both('#a493ff'), both('#74a9ff'), both('#f4b55f'), both('#84d9a2'), both('#e7a1f0'), both('#c9d36a'), both('#8fb8c9')];
	const hue = (y: number) => hues[(((y % g) + g) % g) % hues.length];

	$effect(() => {
		// a change of map forgets the chosen element
		void [d, n, kind];
		picked = null;
	});

	const Gt = $derived(kind === 'Z' ? '\\Z' : `\\Z/${n}`);
	const cyc = (k: number) => (k === 1 ? '0' : `\\Z/${k}`);
	const kerTeX = $derived(kind === 'Z' ? '\\ker(\\times ' + d + ') = 0' : `\\ker(\\times ${d}) = \\{${M.kernel.join(',')}\\}${g === 1 ? '' : `\\cong ${cyc(g)}`}`);
	const cokTeX = $derived(`\\coker(\\times ${d}) = G/${d}G${g === 1 ? ' = 0' : `\\cong ${cyc(g)}`}`);
	const pickedTeX = $derived.by(() => {
		if (picked === null) return '';
		const v = d * picked;
		return kind === 'Z' ? `${picked}\\longmapsto ${d}\\cdot ${picked < 0 ? `(${picked})` : picked} = ${v}` : `${picked}\\longmapsto ${d}\\cdot ${picked} = ${v}${v < n ? '' : ` = ${v % n}\\ \\text{${t('in', 'در')} }\\Z/${n}`}`;
	});
	const say = $derived(
		kind === 'Z'
			? t(
					`Nothing but 0 is killed, yet only the multiples of ${d} are reached. Over ℤ the two failures are unequal.`,
					`جز ۰ چیزی کشته نمی‌شود، اما فقط مضرب‌های ${num(d)} به دست می‌آیند. روی ⁦ℤ⁩ این دو کمبود هم‌اندازه نیستند.`
				)
			: g === 1
				? t(
						`${d} and ${n} have no common factor: multiplying by ${d} only shuffles ℤ/${n}. Nothing is killed, nothing is missed, and all four groups are 0.`,
						`${num(d)} و ${num(n)} مقسوم‌علیه مشترکی ندارند: ضرب در ${num(d)} فقط عضوهای ⁦ℤ/${n}⁩ را جابه‌جا می‌کند. نه چیزی کشته می‌شود و نه چیزی جا می‌ماند، و هر چهار گروه ۰ هستند.`
					)
				: t(
						`${g} elements are killed, and once the multiples of ${d} count as zero, ${g} classes are left. On a finite group the two failures always have the same size.`,
						`${num(g)} عضو کشته می‌شوند، و اگر مضرب‌های ${num(d)} را صفر بگیریم ${num(g)} رده می‌ماند. روی گروه متناهی این دو کمبود همیشه هم‌اندازه‌اند.`
					)
	);
	function pick(v: number) {
		picked = picked === v ? null : v;
	}
</script>

<div class="one" bind:clientWidth={width}>
	<Svg
		viewBox="0 0 {W} 326"
		maxHeight={380}
		label={t(
			`Multiplication by ${d} drawn as lines from the elements of G to the elements of G; the elements sent to zero are rose, and the target is coloured by its classes modulo ${d}G`,
			`ضرب در ${num(d)} به شکل خط‌هایی از عضوهای ⁦G⁩ به عضوهای ⁦G⁩؛ عضوهایی که به صفر می‌روند صورتی‌اند و مقصد به رنگِ رده‌هایش به پیمانهٔ ⁦${d}G⁩ درآمده است`
		)}
	>
		<defs>
			<linearGradient id="om-fade" x1={cx - (reach + 0.9) * step} x2={cx + (reach + 0.9) * step} y1="0" y2="0" gradientUnits="userSpaceOnUse">
				<stop offset="0" stop-color="#000" />
				<stop offset="0.07" stop-color="#fff" />
				<stop offset="0.93" stop-color="#fff" />
				<stop offset="1" stop-color="#000" />
			</linearGradient>
			<mask id="om-window" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height="326">
				<rect x="0" y="0" width={W} height="326" fill={kind === 'Z' ? 'url(#om-fade)' : '#fff'} />
			</mask>
		</defs>

		<!-- the maps, named at the side -->
		{#if !narrow}
			<SvgTeX x={52} y={Y.top} tex={`G = ${Gt}`} size={17} w={100} h={28} />
			<SvgTeX x={52} y={Y.bot} tex={`G = ${Gt}`} size={17} w={100} h={28} />
			<SvgTeX x={52} y={Y.cok} tex={`G/${d}G`} size={17} w={100} h={28} />
		{:else}
			<SvgTeX x={18} y={Y.top} tex="G" size={18} w={30} h={28} />
			<SvgTeX x={18} y={Y.bot} tex="G" size={18} w={30} h={28} />
			<SvgTeX x={24} y={Y.cok} tex={`G/${d}G`} size={16} w={52} h={28} />
		{/if}
		<path d="M {narrow ? 18 : 52} {Y.top + 20} L {narrow ? 18 : 52} {Y.bot - 20}" class="ar" marker-end="url(#arrow-ivory)" />
		<path d="M {narrow ? 18 : 52} {Y.bot + 20} L {narrow ? 18 : 52} {Y.cok - 20}" class="ar" marker-end="url(#arrow-ivory)" />
		<SvgTeX x={narrow ? 38 : 74} y={(Y.top + Y.bot) / 2} tex={`\\times ${d}`} size={17} w={40} h={26} />

		<!-- x ↦ dx -->
		<g mask="url(#om-window)">
			{#each M.elements as v (v)}
				<line
					x1={X(v)}
					y1={Y.top + r}
					x2={X(M.image(v))}
					y2={Y.bot - r}
					class="map"
					class:kill={M.image(v) === 0 && (kind === 'Zn' || v !== 0)}
					class:pick={picked === v}
					class:back={picked !== null && picked !== v}
				/>
			{/each}
		</g>
		<!-- every element of the target falls into its class -->
		{#each M.elements as v (v)}
			<path d="M {X(v)} {Y.bot + r} C {X(v)} {Y.bot + 52}, {XC(M.classOf(v))} {Y.cok - 58}, {XC(M.classOf(v))} {Y.cok - 14}" class="fall" style="stroke:{hue(v)}" />
		{/each}

		{#if kind === 'Z'}
			{#each [Y.top, Y.bot] as y (y)}
				{#each [-1, 1] as side (side)}
					<text x={cx + side * (reach + 0.85) * step} {y} dy="4" text-anchor="middle" class="dots">…</text>
				{/each}
			{/each}
		{/if}

		{#each M.elements as v (v)}
			{@const dead = M.kernel.includes(v)}
			<g
				class="src"
				class:dead
				class:on={picked === v}
				transform="translate({X(v)} {Y.top})"
				role="button"
				tabindex="0"
				aria-pressed={picked === v}
				aria-label={t(`element ${v}`, `عضو ${num(v)}`)}
				onclick={() => pick(v)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(v))}
			>
				<rect x={-step / 2} y="-26" width={step} height="52" fill="transparent" />
				<circle {r} />
				<text text-anchor="middle" dy="0.36em" style="font-size:{size}px">{v < 0 ? `−${-v}` : v}</text>
			</g>
			<g transform="translate({X(v)} {Y.bot})" class="tgt" class:hit={M.classOf(v) === 0} class:on={picked !== null && M.image(picked) === v} style="--h:{hue(v)}">
				<circle {r} />
				<text text-anchor="middle" dy="0.36em" style="font-size:{size}px">{v < 0 ? `−${-v}` : v}</text>
			</g>
		{/each}
		{#each Array.from({ length: g }, (_, c) => c) as c (c)}
			<g transform="translate({XC(c)} {Y.cok})" class="cls" style="--h:{hue(c)}">
				<rect x="-19" y="-14" width="38" height="28" rx="9" />
				<text text-anchor="middle" dy="4.5">[{c}]</text>
			</g>
		{/each}
	</Svg>

	<div class="cards">
		<div class="card ker">
			<div class="ui head">{t('Killed on the way in: the kernel', 'کشته در مبدأ: هسته')}</div>
			<TeX tex={kerTeX} />
			<div class="is"><TeX tex={`=\\Tor(\\Z/${d},G)\\;\\cong\\;\\Hom(\\Z/${d},G)`} /></div>
		</div>
		<div class="card cok">
			<div class="ui head">{t('Missed at the end: the cokernel', 'جا مانده در مقصد: هم‌هسته')}</div>
			<TeX tex={cokTeX} />
			<div class="is"><TeX tex={`=\\Ext(\\Z/${d},G)\\;\\cong\\;\\Z/${d}\\otimes G`} /></div>
		</div>
	</div>
	<p class="ui note" aria-live="polite">
		{#if picked !== null}<TeX tex={pickedTeX} />{:else}{say}{/if}
	</p>
	<Controls>
		<Stepper bind:value={d} min={2} max={8} label={t('multiply by d', isolateMath('ضرب در d'))} />
		<Segmented
			bind:value={kind}
			label={t('The group G', isolateMath('گروه G'))}
			options={[
				{ value: 'Zn', label: '\u2066G = ℤ/n\u2069' },
				{ value: 'Z', label: '\u2066G = ℤ\u2069' }
			]}
		/>
		{#if kind === 'Zn'}<Stepper bind:value={n} min={2} max={12} label="n" />{/if}
	</Controls>
</div>

<style>
	.one {
		padding-top: 0.9rem;
	}
	.ar {
		stroke: #ebe5d5;
		stroke-width: 1.8;
		fill: none;
	}
	.map {
		stroke: rgba(235, 229, 213, 0.5);
		stroke-width: 1.6;
	}
	.map.kill {
		stroke: #f28db6;
		stroke-width: 2.4;
	}
	.map.pick {
		stroke: #f2d08f;
		stroke-width: 3.2;
	}
	.map.back {
		opacity: 0.25;
	}
	.fall {
		fill: none;
		stroke-width: 1.3;
		opacity: 0.55;
	}
	.dots {
		fill: var(--ink-faint);
	}
	.src {
		cursor: pointer;
		outline: none;
	}
	.src circle {
		fill: #16203a;
		stroke: rgba(235, 229, 213, 0.75);
		stroke-width: 1.4;
	}
	.src.dead circle {
		fill: #f28db6;
		stroke: #ffd7e6;
		filter: url(#glow);
	}
	.src:hover circle,
	.src:focus-visible circle,
	.src.on circle {
		stroke: #f2d08f;
		stroke-width: 2.6;
	}
	.src text,
	.tgt text,
	.cls text {
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		pointer-events: none;
	}
	.src.dead text {
		fill: #2a0a18;
	}
	.tgt circle {
		fill: color-mix(in srgb, var(--h) 22%, #0c1326);
		stroke: var(--h);
		stroke-width: 1.4;
	}
	.tgt.hit circle {
		fill: var(--h);
	}
	.tgt.hit text {
		fill: #06231f;
	}
	.tgt.on circle {
		stroke: #f2d08f;
		stroke-width: 3;
	}
	.cls rect {
		fill: color-mix(in srgb, var(--h) 18%, #0c1326);
		stroke: var(--h);
		stroke-width: 1.5;
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.7rem;
		padding: 0.5rem 1rem 0.2rem;
	}
	@container figure (max-width: 30rem) {
		.cards {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.5rem;
		}
	}
	.card {
		border-radius: 12px;
		border: 1px solid;
		padding: 0.55rem 0.7rem 0.65rem;
		text-align: center;
		background: rgba(5, 9, 18, 0.45);
	}
	.card.ker {
		border-color: rgba(242, 141, 182, 0.5);
	}
	.card.cok {
		border-color: rgba(164, 147, 255, 0.5);
	}
	.head {
		font-size: 0.76rem;
		margin-bottom: 0.25rem;
	}
	.ker .head {
		color: var(--rose);
	}
	.cok .head {
		color: var(--violet);
	}
	.is {
		margin-top: 0.15rem;
		color: var(--ink-bright);
	}
	.note {
		margin: 0;
		padding: 0.5rem 1.2rem 0.8rem;
		min-height: 3.9rem;
		text-align: center;
		font-size: 0.84rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
</style>
