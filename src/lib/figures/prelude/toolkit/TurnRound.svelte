<script lang="ts">
	// Multiplying by k takes the whole number line and stretches it about 0; when k is negative the line
	// turns round. So a negative number, multiplied by a negative number, lands on the positive side. The second view
	// turns it in space (from the second film): times -1 is half a turn, and the threads wind into a band.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { fade } from 'svelte/transition';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Helicoid } from '$lib/three/helicoid';
	import { Follow, clamp, lerp } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Touch, frame, turnable } from '$lib/three/touch';
	import { V } from '$lib/three/glassware';
	import { t } from '$lib/i18n';
	import { show, texNum } from './toolkit';

	let k = $state(2);
	let pick = $state(3);
	const tk = new Tween(2, { easing: cubicInOut });
	function choose(v: number) {
		k = v;
		tk.set(v, { duration: prefersReducedMotion.current ? 0 : 900 });
	}

	let W = $state(640);
	const H = $derived(W < 480 ? 236 : 300);
	const Y1 = 56;
	const Y2 = $derived(H - 62);
	const unit = $derived((W - 16) / 13.2);
	const sx = (v: number) => W / 2 + v * unit;
	const small = $derived(W < 480);

	// in space: how often the line has been turned round
	let space = $state(false);
	let turns = $state(1);
	const N = 4;
	const turned = $derived(turns % 2 ? -1 : 1);
	let wake: (() => void) | null = null;
	function look(v: boolean) {
		space = v;
		if (v && Math.abs(pick) > N) pick = 3;
	}
	function setup(ctx: SceneContext) {
		const { scene, reducedMotion, onFrame, beforeRender, invalidate, project } = ctx;
		const u = 0.86;
		const band = new Helicoid(N, u);
		scene.add(band.g);
		const hand = turnable(ctx, { up: 0.21, low: -0.25, high: 0.7, reach: 1.15 });
		const NUMBERS = Array.from({ length: 2 * N + 1 }, (_, i) => i - N);
		const tag = (n: number) => new Tag(ctx, `${n}`, { size: small ? 0.9 : 1.1, color: n < 0 ? 'var(--violet)' : 'var(--ink-bright)' });
		const [above, below] = [NUMBERS.map(tag), NUMBERS.map(tag)];
		const touches = NUMBERS.map((n) => (n ? new Touch(ctx, { label: t(`follow the number ${n}`, `دنبال کردنِ عددِ ${n}`), round: true, press: () => (pick = n) }) : null));
		const [first, second] = [new Follow(turns > 0 ? 1 : 0, 2.6), new Follow(turns > 1 ? 1 : 0, 2.6)];
		const v = V();
		let clock = 0;
		const pose = () => {
			const b = second.x;
			band.set(lerp(2.5, 1.72, b), 1.72 * b, first.x, b, pick, 0.75);
			band.g.rotation.set(hand.up, hand.side + (reducedMotion ? 0 : 0.12 * Math.sin(0.35 * clock)), 0);
			band.g.updateMatrixWorld();
			hand.cursor();
			// (seen from higher up the band needs more room)
			const room = 2 * ((1.25 + 0.47 * b) * Math.cos(hand.up) + 3.7 * Math.abs(Math.sin(hand.up)) + 0.5);
			frame(ctx, { w: small ? 7.9 : 8.6, h: Math.max(small ? 5.5 : 5.1, room), y: -0.12 * b });
			const end = band.bars[2];
			// the names stand at the places of the last line, and they are the same as above: what has moved is the threads
			const calm = clamp(1 - 12 * Math.abs(first.x + b - Math.round(first.x + b)));
			NUMBERS.forEach((n, i) => {
				above[i].pin(band.at(n, band.bars[0].y, 0, v), band.g).show(1, 0, small ? -15 : -19);
				below[i].pin(band.at(n, end.y, 0, v), band.g).show(calm, 0, lerp(small ? 16 : 20, small ? 34 : 45, b)); // (clear of the band, which hangs lower than the line)
			});
		};
		pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			if (!reducedMotion && !hand.held) clock += dt;
			const go = [first.step(turns > 0 ? 1 : 0, dt, reducedMotion), second.step(turns > 1 && first.x > 0.9 ? 1 : 0, dt, reducedMotion)].some(Boolean);
			pose();
			return go || hand.held ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() =>
			touches.forEach((x, i) => {
				if (!x) return;
				const p = project(band.g.localToWorld(band.at(NUMBERS[i], band.bars[0].y, 0, v)));
				x.place(p.x, p.y - 10, small ? 32 : 42, 48);
				x.el.setAttribute('aria-pressed', String(pick === NUMBERS[i]));
			})
		);
		wake = invalidate;
		return { dispose: () => (wake = null) };
	}

	let svgEl = $state<SVGSVGElement>();
	let dragging = false;
	const at = (e: PointerEvent) => {
		const b = svgEl!.getBoundingClientRect();
		return ((e.clientX - b.left) / b.width) * W;
	};
	function down(e: PointerEvent) {
		if (e.button !== 0) return;
		dragging = true;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
	}
	function move(e: PointerEvent) {
		if (!dragging) return;
		set((at(e) - W / 2) / unit / pick);
	}
	function set(v: number) {
		k = Math.round(Math.min(2, Math.max(-2, v)) * 10) / 10 + 0;
		tk.set(k, { duration: 0 });
	}
	function key(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.1 : 0;
		if (!d) return;
		e.preventDefault();
		set(k + d * Math.sign(pick));
	}
	const POINTS = [-3, -2, -1, 0, 1, 2, 3];
	const paren = (v: number) => (v < 0 ? `(${texNum(v)})` : texNum(v));
	const says = $derived.by(() => {
		const up = pick > 0;
		if (space)
			return [
				t('Nothing has been turned yet. Every thread goes straight down.', 'هنوز چیزی نچرخیده است. همهٔ نخ‌ها راست پایین می‌روند.'),
				t('Times \\(-1\\) is half a turn of the line, and the threads wind into a band.', 'ضرب در \\(-1\\) یعنی محور نیم‌دور بچرخد، و نخ‌ها دورِ هم می‌پیچند و یک نوار می‌سازند.'),
				t('Two half turns, and every number is home again. Minus times minus is plus.', 'دو نیم‌دور، و هر عددی دوباره سرِ جای خودش است. منفی در منفی می‌شود مثبت.')
			][turns];
		if (k === 0) return t('Everything lands on \\(0\\).', 'همه‌چیز روی \\(0\\) می‌افتد.');
		if (k > 0)
			return up
				? t('The line is only stretched or shrunk: right stays right.', 'محور فقط کش آمده یا جمع شده است: سمتِ راست همان راست می‌ماند.')
				: t('The line is only stretched or shrunk: left stays left.', 'محور فقط کش آمده یا جمع شده است: سمتِ چپ همان چپ می‌ماند.');
		return up
			? t('The minus sign has turned the line round: what was on the right is now on the left.', 'علامتِ منفی محور را پشت‌ورو کرده است: عددی که سمتِ راست بود حالا سمتِ چپ است.')
			: t('The minus sign has turned the line round: what was on the left is now on the right. Minus times minus is plus.', 'علامتِ منفی محور را پشت‌ورو کرده است: عددی که سمتِ چپ بود حالا سمتِ راست است. منفی در منفی می‌شود مثبت.');
	});
</script>

<div class="pic" bind:clientWidth={W} style="height:{H}px">
	{#if space}
		<div class="layer" in:fade={{ duration: 350 }}>
			<Scene3D {setup} height={H} camera={{ position: [0, 0, 14], fov: 24 }} controls={false} animate label={t('The line of numbers, turned in space; the threads of its numbers wind into a band', 'محورِ عددها که در فضا می‌چرخد و نخِ عددهایش به شکلِ یک نوار دورِ هم می‌پیچد')} />
		</div>
	{:else}
		<div class="layer" in:fade={{ duration: 350 }}>
		<Svg bind:svg={svgEl} viewBox="0 0 {W} {H}" maxHeight={H} label={t('Two number lines; threads join every number of the upper one to its multiple on the lower one', 'دو محور عددها؛ از هر عددِ محورِ بالا نخی به مضربش روی محورِ پایین کشیده شده است')}>
			<line x1="4" x2={W - 4} y1={Y1} y2={Y1} class="axis" />
			<line x1="4" x2={W - 4} y1={Y2} y2={Y2} class="axis" />
			{#each { length: 13 } as _, i (i)}
				<line x1={sx(i - 6)} x2={sx(i - 6)} y1={Y2 - 5} y2={Y2 + 5} class="tick" />
				<text x={sx(i - 6)} y={Y2 + 27} class="num" class:hit-num={Math.abs(k * pick - (i - 6)) < 0.01}>{show(i - 6)}</text>
			{/each}
			{#each POINTS as n (n)}
				<path d="M {sx(n)} {Y1} C {sx(n)} {Y1 + 46} {sx(n * tk.current)} {Y2 - 46} {sx(n * tk.current)} {Y2}" class="thread" class:neg={n < 0} class:zero={n === 0} class:on={n === pick} />
			{/each}
			{#each POINTS as n (n)}
				<circle cx={sx(n * tk.current)} cy={Y2} r="3.4" class="dot" class:neg={n < 0} class:zero={n === 0} />
			{/each}
			{#each POINTS as n (n)}
				{#if n !== 0}
					<g
						class="top"
						class:neg={n < 0}
						class:on={n === pick}
						role="button"
						tabindex="0"
						aria-pressed={n === pick}
						aria-label={t(`follow the number ${n}`, `دنبال کردنِ عددِ ${n}`)}
						onclick={() => (pick = n)}
						onkeydown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								pick = n;
							}
						}}
					>
						<rect x={sx(n) - Math.max(16, unit / 2)} y={Y1 - 44} width={Math.max(32, unit)} height="60" class="hit" />
						<circle cx={sx(n)} cy={Y1} r={n === pick ? 6 : 4.5} class="knob" />
						<text x={sx(n)} y={Y1 - 16} class="num">{show(n)}</text>
					</g>
				{:else}
					<circle cx={sx(0)} cy={Y1} r="3.4" class="dot zero" />
					<text x={sx(0)} y={Y1 - 16} class="num">0</text>
				{/if}
			{/each}
			<g
				class="grip"
				class:neg={pick < 0}
				role="slider"
				tabindex="0"
				aria-label={t('the factor k; drag to stretch the line or turn it round', 'ضریبِ k؛ بکشید تا محور کش بیاید یا پشت‌ورو شود')}
				aria-valuemin={-2}
				aria-valuemax={2}
				aria-valuenow={k}
				onpointerdown={down}
				onpointermove={move}
				onpointerup={() => (dragging = false)}
				onpointercancel={() => (dragging = false)}
				onkeydown={key}
			>
				<circle cx={sx(pick * tk.current)} cy={Y2} r="22" class="hit" />
				<circle cx={sx(pick * tk.current)} cy={Y2} r="12.5" class="ring" />
				<circle cx={sx(pick * tk.current)} cy={Y2} r="8" class="knob" />
			</g>
		</Svg>
		</div>
	{/if}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(space ? `\\(${'(-1)\\cdot '.repeat(turns)}${turns ? paren(pick) : `1\\cdot ${paren(pick)}`} = ${pick * turned}\\)` : `\\(${paren(k)}\\cdot ${paren(pick)} = ${texNum(k * pick)}\\)`)}</div>
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => (space ? 'space' : 'paper'), (v) => look(v === 'space')}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'paper', label: t('On paper', 'روی کاغذ') },
			{ value: 'space', label: t('In space', 'در فضا') }
		]}
	/>
	{#if space}
		<Segmented
			bind:value={
				() => turns,
				(v) => {
					turns = v;
					wake?.();
				}
			}
			label={t('Multiply by', 'ضرب در')}
			options={['× 1', '× (−1)', '× (−1) × (−1)'].map((s, i) => ({ value: i, label: `\u2066${s}\u2069` }))}
		/>
	{:else}
		<Segmented
			bind:value={() => k, choose}
			label={t('Multiply by', 'ضرب در')}
			options={[2, 1, 0.5, 0, -1, -2].map((v) => ({ value: v, label: `\u2066${small ? '' : '× '}${v === 0.5 ? '½' : show(v)}\u2069` }))}
		/>
	{/if}
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 1rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.layer {
		height: 100%;
	}
	.axis {
		stroke: rgba(200, 192, 170, 0.6);
		stroke-width: 1.5;
	}
	.tick {
		stroke: rgba(200, 192, 170, 0.5);
		stroke-width: 1.2;
	}
	.num {
		font-family: 'KaTeX_Main', serif;
		font-size: 16px;
		text-anchor: middle;
		fill: var(--ink-dim);
		pointer-events: none;
	}
	.hit-num {
		fill: var(--ink-bright);
	}
	.thread {
		fill: none;
		stroke: var(--gold);
		stroke-width: 1.4;
		opacity: 0.42;
		transition: opacity 0.2s;
	}
	.thread.neg {
		stroke: var(--violet);
	}
	.thread.zero {
		stroke: var(--ink-faint);
		stroke-dasharray: 3 4;
	}
	.thread.on {
		stroke-width: 3;
		opacity: 1;
	}
	.dot,
	.top .knob {
		fill: var(--gold);
	}
	.dot.neg,
	.top.neg .knob {
		fill: var(--violet);
	}
	.dot.zero {
		fill: var(--ink-dim);
	}
	.hit {
		fill: transparent;
	}
	.top {
		cursor: pointer;
		outline: none;
	}
	.top .num {
		fill: var(--gold-bright);
	}
	.top.neg .num {
		fill: var(--violet);
	}
	.top .knob {
		stroke: transparent;
		stroke-width: 7;
		transition: stroke 0.15s;
	}
	.top:hover .knob,
	.top:focus-visible .knob {
		stroke: var(--gold-glow);
	}
	.top.neg:hover .knob,
	.top.neg:focus-visible .knob {
		stroke: color-mix(in srgb, var(--violet) 35%, transparent);
	}
	.grip {
		cursor: grab;
		touch-action: pan-y;
		outline: none;
	}
	.grip:active {
		cursor: grabbing;
	}
	.grip .knob {
		fill: var(--gold-bright);
	}
	.grip .ring {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.4;
		opacity: 0.55;
	}
	.grip.neg .knob {
		fill: var(--violet);
	}
	.grip.neg .ring {
		stroke: var(--violet);
	}
	.grip:hover .ring,
	.grip:focus-visible .ring {
		opacity: 1;
		stroke-width: 2.4;
	}
	.readout {
		padding: 0.4rem 1.1rem 0.85rem;
		text-align: center;
		min-height: 5.6rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.92rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
