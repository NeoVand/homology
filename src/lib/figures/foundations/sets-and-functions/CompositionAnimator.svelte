<script lang="ts">
	// g ∘ f, "g after f": people → cities → countries.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { t, isolateMath } from '$lib/i18n';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { compose } from './maps';

	const X = $derived([t('Ana', 'آنا'), t('Ben', 'بن'), t('Chloé', 'کلوئه'), t('Dev', 'دِو')]);
	const Y = $derived([t('Lyon', 'لیون'), t('Paris', 'پاریس'), t('Kyoto', 'کیوتو'), t('Rio', 'ریو')]);
	const Z = $derived([t('France', 'فرانسه'), t('Japan', 'ژاپن'), t('Brazil', 'برزیل')]);
	const f = [1, 0, 2, 1];
	const g = [0, 0, 1, 2];
	const gf = compose(g, f);

	let step = $state(1);
	let traced = $state<number | null>(null);
	const travel = new Tween(0, { duration: 2200, easing: cubicInOut });

	const CX = [56, 200, 344];
	const PW = 66;
	const PH = 26;
	const yX = (i: number) => 74 + i * 48;
	const yY = (j: number) => 74 + j * 48;
	const yZ = (k: number) => 98 + k * 48;

	type Pt = [number, number];
	function bez(a: Pt, b: Pt, s: number): Pt {
		const mx = (a[0] + b[0]) / 2;
		const p0 = a;
		const p1: Pt = [mx, a[1]];
		const p2: Pt = [mx, b[1]];
		const p3 = b;
		const u = 1 - s;
		return [
			u * u * u * p0[0] + 3 * u * u * s * p1[0] + 3 * u * s * s * p2[0] + s * s * s * p3[0],
			u * u * u * p0[1] + 3 * u * u * s * p1[1] + 3 * u * s * s * p2[1] + s * s * s * p3[1]
		];
	}
	const curve = (a: Pt, b: Pt) => `M ${a[0]} ${a[1]} C ${(a[0] + b[0]) / 2} ${a[1]}, ${(a[0] + b[0]) / 2} ${b[1]}, ${b[0]} ${b[1]}`;
	const fFrom = (i: number): Pt => [CX[0] + PW / 2 + 2, yX(i)];
	const fTo = (i: number): Pt => [CX[1] - PW / 2 - 4, yY(f[i])];
	const gFrom = (j: number): Pt => [CX[1] + PW / 2 + 2, yY(j)];
	const gTo = (j: number): Pt => [CX[2] - PW / 2 - 4, yZ(g[j])];
	const hTo = (i: number): Pt => [CX[2] - PW / 2 - 4, yZ(gf[i])];

	function tokenPos(i: number, s: number): Pt {
		if (s <= 1) return bez([CX[0], yX(i)], [CX[1], yY(f[i])], s);
		return bez([CX[1], yY(f[i])], [CX[2], yZ(gf[i])], Math.min(1, s - 1));
	}

	$effect(() => {
		const s = step;
		if (s === 3) {
			travel.set(0, { duration: 0 });
			travel.set(2, { duration: prefersReducedMotion.current ? 0 : 2200 });
		}
	});

	const labels = $derived([
		t('Three sets', 'سه مجموعه'),
		t('f: who lives where', isolateMath('f: هر کس کجا زندگی می‌کند')),
		t('g: which country', isolateMath('g: هر شهر در کدام کشور است')),
		t('Follow the arrows', 'پیکان‌ها را دنبال کنید'),
		t('g ∘ f: “g after f”', isolateMath('g ∘ f: «g بعد از f»'))
	]);
	const showF = $derived(step >= 1 && step <= 3);
	const showG = $derived(step >= 2 && step <= 3);
	const showH = $derived(step >= 4);
	const midFade = $derived(step >= 4 ? 0.28 : 1);

	/** the traced person's journey, written out */
	const journey = $derived.by(() => {
		if (traced === null) return '';
		const [x, y, z] = [X[traced], Y[f[traced]], Z[gf[traced]]].map((name) => String.raw`\text{${name}}`);
		return String.raw`(g\circ f)(${x}) = g\big(f(${x})\big) = g(${y}) = ${z}`;
	});
	const readout = $derived.by(() => {
		if (traced !== null)
			return t(String.raw`First \(f\), then \(g\): read right to left.`, String.raw`اول \(f\)، بعد \(g\): فرمول را از راست به چپ بخوانید.`);
		return (
			[
				t(
					String.raw`People \(X\), cities \(Y\), countries \(Z\). Tap a person at any time to trace them.`,
					String.raw`آدم‌ها \(X\)، شهرها \(Y\)، کشورها \(Z\). هر وقت خواستید روی کسی بزنید تا مسیرش را ببینید.`
				),
				t(
					String.raw`\(f\colon X\to Y\) sends each person to the city they live in. Every person has exactly one arrow.`,
					String.raw`\(f\colon X\to Y\) هر کس را به شهری می‌فرستد که در آن زندگی می‌کند. از هر کس دقیقاً یک پیکان بیرون می‌آید.`
				),
				t(
					String.raw`\(g\colon Y\to Z\) sends each city to its country. Notice that \(f\) lands in \(Y\), which is exactly where \(g\) starts.`,
					String.raw`\(g\colon Y\to Z\) هر شهر را به کشورش می‌فرستد. توجه کنید که \(f\) به \(Y\) می‌رسد، درست همان جایی که \(g\) از آن آغاز می‌شود.`
				),
				t(
					String.raw`Follow the arrows: each person travels along \(f\), then along \(g\).`,
					String.raw`پیکان‌ها را دنبال کنید: هر کس اول در راستای \(f\) می‌رود، بعد در راستای \(g\).`
				),
				t(
					String.raw`The composite \(g\circ f\colon X\to Z\), read “\(g\) after \(f\)”: \((g\circ f)(x) = g(f(x))\). It sends each person straight to their country.`,
					String.raw`ترکیبِ \(g\circ f\colon X\to Z\)، بخوانید «\(g\) بعد از \(f\)»: \((g\circ f)(x) = g(f(x))\). این تابع هر کس را یک‌راست به کشورش می‌فرستد.`
				)
			][step] ?? ''
		);
	});
</script>

<div class="comp">
	<Svg viewBox="0 -26 400 286" maxHeight={390} label={t('People, cities and countries with arrows f and g and their composite g after f', 'آدم‌ها، شهرها و کشورها با پیکان‌های f و g و ترکیبشان، g بعد از f')}>
		<!-- the three sets, and the maps between them as they are met -->
		<text x={CX[0]} y="27" class="cap">X</text>
		<text x={CX[1]} y="27" class="cap" style="opacity:{midFade}">Y</text>
		<text x={CX[2]} y="27" class="cap">Z</text>
		<text x={CX[0]} y="45" class="sub">{t('people', 'آدم‌ها')}</text>
		<text x={CX[1]} y="45" class="sub" style="opacity:{midFade}">{t('cities', 'شهرها')}</text>
		<text x={CX[2]} y="45" class="sub">{t('countries', 'کشورها')}</text>
		{#if showF}
			<line x1={CX[0] + 22} x2={CX[1] - 22} y1="21" y2="21" class="big f" marker-end="url(#arrow-blue)" />
			<text x={(CX[0] + CX[1]) / 2} y="11" class="mapname f">f</text>
		{/if}
		{#if showG}
			<line x1={CX[1] + 22} x2={CX[2] - 22} y1="21" y2="21" class="big g" marker-end="url(#arrow-violet)" />
			<text x={(CX[1] + CX[2]) / 2} y="11" class="mapname g">g</text>
		{/if}
		{#if showH}
			<path d="M {CX[0] + 20} 15 C {CX[0] + 70} -4, {CX[2] - 70} -4, {CX[2] - 20} 15" class="big h" marker-end="url(#arrow-gold)" />
			<text x={CX[1]} y="-8" class="mapname h">g ∘ f</text>
		{/if}

		{#each X as _, i (i)}
			{#if showF || (traced === i && !showH)}
				<path d={curve(fFrom(i), fTo(i))} class="arr f" class:hot={traced === i} marker-end={traced === i ? 'url(#arrow-gold)' : 'url(#arrow-blue)'} />
			{/if}
		{/each}
		{#each Y as _, j (j)}
			{@const hot = traced !== null && f[traced] === j}
			{#if showG || (hot && !showH)}
				<path d={curve(gFrom(j), gTo(j))} class="arr g" class:hot marker-end={hot ? 'url(#arrow-gold)' : 'url(#arrow-violet)'} />
			{/if}
		{/each}
		{#if showH}
			{#each X as _, i (i)}
				<path d={curve(fFrom(i), hTo(i))} class="arr h" class:dim={traced !== null && traced !== i} class:hot={traced === i} marker-end="url(#arrow-gold)" />
			{/each}
		{/if}

		{#each X as name, i (i)}
			<g class="pill person" class:hot={traced === i} role="button" tabindex="0" aria-label={t(`trace ${name}`, `دنبال کردنِ ${name}`)} onclick={() => (traced = traced === i ? null : i)} onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), (traced = traced === i ? null : i))}>
				<rect x={CX[0] - PW / 2} y={yX(i) - PH / 2} width={PW} height={PH} rx="13" />
				<text x={CX[0]} y={yX(i) + 4.5}>{name}</text>
			</g>
		{/each}
		{#each Y as name, j (j)}
			<g class="pill city" class:hot={traced !== null && f[traced] === j} style="opacity:{midFade}">
				<rect x={CX[1] - PW / 2} y={yY(j) - PH / 2} width={PW} height={PH} rx="13" />
				<text x={CX[1]} y={yY(j) + 4.5}>{name}</text>
			</g>
		{/each}
		{#each Z as name, k (k)}
			<g class="pill country" class:hot={traced !== null && gf[traced] === k}>
				<rect x={CX[2] - PW / 2} y={yZ(k) - PH / 2} width={PW} height={PH} rx="13" />
				<text x={CX[2]} y={yZ(k) + 4.5}>{name}</text>
			</g>
		{/each}

		{#if step === 3 && travel.current < 2}
			{#each X as _, i (i)}
				{@const p = tokenPos(i, travel.current)}
				<circle cx={p[0]} cy={p[1]} r="6" class="token" />
			{/each}
		{/if}
	</Svg>
	<p class="readout" aria-live="polite">
		{#if journey}<span class="journey">{@html tex(journey)}</span>{/if}
		{@html renderMathInText(readout)}
	</p>
	<Controls>
		<StepControls bind:step count={5} {labels} interval={2600} />
	</Controls>
</div>

<style>
	.comp > :global(svg) {
		padding: 0.8rem 0.4rem 0;
	}
	.cap {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 21px !important;
		fill: var(--gold) !important;
		text-anchor: middle;
		transition: opacity 0.4s;
	}
	.sub {
		font-family: var(--font-ui);
		font-size: 11px !important;
		letter-spacing: 0.03em;
		fill: var(--ink-dim) !important;
		text-anchor: middle;
		transition: opacity 0.4s;
	}
	.big {
		fill: none;
		stroke-width: 1.8;
	}
	.big.f {
		stroke: var(--blue);
	}
	.big.g {
		stroke: var(--violet);
	}
	.big.h {
		stroke: var(--gold-bright);
	}
	.arr {
		fill: none;
		stroke-width: 1.7;
		transition: stroke 0.2s;
	}
	.arr.f {
		stroke: var(--blue);
	}
	.arr.g {
		stroke: var(--violet);
	}
	.arr.h {
		stroke: var(--gold-bright);
		stroke-width: 2;
	}
	.arr.dim {
		opacity: 0.4;
	}
	.arr.hot {
		stroke: var(--gold-bright);
		stroke-width: 2.8;
	}
	.mapname {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 19px !important;
		text-anchor: middle;
	}
	.mapname.f {
		fill: var(--blue) !important;
	}
	.mapname.g {
		fill: var(--violet) !important;
	}
	.mapname.h {
		fill: var(--gold-bright) !important;
	}
	.pill {
		transition: opacity 0.4s;
	}
	.pill rect {
		fill: rgba(20, 28, 52, 0.95);
		stroke: rgba(200, 192, 170, 0.4);
		stroke-width: 1.1;
		transition: all 0.2s;
	}
	.pill text {
		font-family: var(--font-ui);
		font-size: 11.5px !important;
		font-weight: 600;
		fill: var(--ink) !important;
		text-anchor: middle;
		pointer-events: none;
	}
	.pill.person {
		cursor: pointer;
	}
	.pill.person:focus {
		outline: none;
	}
	.pill.person:hover rect,
	.pill.person:focus-visible rect {
		stroke: var(--gold);
	}
	.pill.hot rect {
		fill: #f2d08f;
		stroke: #fff6dc;
	}
	.pill.hot text {
		fill: #120d05 !important;
	}
	.token {
		fill: var(--gold-bright);
		stroke: #fff;
		stroke-width: 1.2;
		filter: drop-shadow(0 0 6px rgba(242, 208, 143, 0.9));
	}
	.journey {
		display: block;
		color: var(--ink-bright);
		margin-bottom: 0.15rem;
	}
	.journey :global(.katex .text) {
		unicode-bidi: isolate; /* Persian names stay where the formula puts them */
	}
	.readout {
		margin: 0.4rem 1.3rem 0.9rem !important;
		text-align: center;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 3em;
		text-wrap: balance;
	}
	/* phones: the diagram shrinks, so its lettering grows */
	@container figure (max-width: 34rem) {
		.cap {
			font-size: 23px !important;
		}
		.sub {
			font-size: 13px !important;
		}
		.pill text {
			font-size: 13px !important;
		}
	}
</style>
