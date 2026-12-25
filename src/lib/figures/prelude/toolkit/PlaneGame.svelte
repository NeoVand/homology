<script lang="ts">
	// A point of the plane is an address: so many steps across, so many steps up. First walk, then hunt.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { show, texNum } from './toolkit';

	let mode = $state<'walk' | 'hunt'>('walk');
	let x = $state(3);
	let y = $state(2);
	const HUNT = [
		[-3, 2],
		[4, -1],
		[0, 3],
		[-2, -3],
		[-5, 0],
		[1, -4]
	];
	let round = $state(0);
	const goal = $derived(HUNT[round % HUNT.length]);
	const found = $derived(mode === 'hunt' && x === goal[0] && y === goal[1]);
	function choose(m: 'walk' | 'hunt') {
		mode = m;
		if (m === 'hunt') [x, y] = [0, 0];
	}
	function next() {
		round++;
		[x, y] = [0, 0];
	}

	const X = 6;
	const Y = 4;
	const U = 40;
	const px = (v: number) => v * U;
	const py = (v: number) => -v * U;
	let svgEl = $state<SVGSVGElement>();
	let dragging = false;
	const clamp = (v: number, m: number) => Math.min(m, Math.max(-m, Math.round(v))) + 0;
	function place(e: PointerEvent) {
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgEl!.getScreenCTM()!.inverse());
		x = clamp(p.x / U, X);
		y = clamp(-p.y / U, Y);
	}
	function key(e: KeyboardEvent) {
		const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		const dy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
		if (!dx && !dy) return;
		e.preventDefault();
		x = clamp(x + dx, X);
		y = clamp(y + dy, Y);
	}
	const across = $derived(
		x === 0
			? t('stay where you are', 'از جایتان تکان نخورید')
			: t(`go \\(${Math.abs(x)}\\) ${x > 0 ? 'right' : 'left'}`, `\\(${Math.abs(x)}\\) قدم به ${x > 0 ? 'راست' : 'چپ'} بروید`)
	);
	const up = $derived(y === 0 ? t('and neither up nor down', 'و نه بالا بروید نه پایین') : t(`then \\(${Math.abs(y)}\\) ${y > 0 ? 'up' : 'down'}`, `بعد \\(${Math.abs(y)}\\) قدم ${y > 0 ? 'بالا' : 'پایین'}`));
	const head = $derived(mode === 'walk' ? `\\((x, y) = (${texNum(x)}, ${texNum(y)})\\)` : t(`Find \\((${goal[0]}, ${goal[1]})\\)`, `\\((${goal[0]}, ${goal[1]})\\) کجاست؟`));
	const sub = $derived(
		mode === 'walk'
			? t(`Start at the origin: ${across}, ${up}.`, `از مبدأ شروع کنید: ${across}، ${up}.`)
			: found
				? t('Found! Across first, then up: the order matters.', 'پیدایش کردید! اول راست یا چپ، بعد بالا یا پایین: ترتیب مهم است.')
				: t(`You are at \\((${texNum(x)}, ${texNum(y)})\\).`, `الان روی \\((${texNum(x)}, ${texNum(y)})\\) ایستاده‌اید.`)
	);
</script>

<div class="scene">
	<Svg bind:svg={svgEl} viewBox="-268 -186 536 372" maxHeight={390} label={t('The plane with its two number lines and one point that can be moved', 'صفحه با دو محورِ عددهایش و نقطه‌ای که جابه‌جا می‌شود')}>
		{#each { length: 2 * X + 1 } as _, i (i)}<line x1={px(i - X)} x2={px(i - X)} y1={py(Y) - 12} y2={py(-Y) + 12} class="grid" />{/each}
		{#each { length: 2 * Y + 1 } as _, i (i)}<line x1={px(-X) - 12} x2={px(X) + 12} y1={py(i - Y)} y2={py(i - Y)} class="grid" />{/each}
		<line x1={px(-X) - 18} x2={px(X) + 18} y1="0" y2="0" class="axis" marker-end="url(#arrow-dim)" />
		<line y1={py(-Y) + 18} y2={py(Y) - 18} x1="0" x2="0" class="axis" marker-end="url(#arrow-dim)" />
		{#each { length: 2 * X + 1 } as _, i (i)}{#if i !== X}<text x={px(i - X)} y="21" class="num" class:odd={(i - X) % 2 !== 0}>{show(i - X)}</text>{/if}{/each}
		{#each { length: 2 * Y + 1 } as _, i (i)}{#if i !== Y}<text x="-9" y={py(i - Y)} dy="0.34em" class="num v" class:odd={(i - Y) % 2 !== 0}>{show(i - Y)}</text>{/if}{/each}
		<text x="-9" y="19" class="num v">0</text>
		<text x={px(X) + 14} y="-11" class="ax">x</text>
		<text x="12" y={py(Y) - 12} class="ax">y</text>
		<rect x={px(-X) - 18} y={py(Y) - 18} width={2 * px(X) + 36} height={2 * px(Y) + 36} class="hit" role="presentation" onpointerdown={place} />
		{#if x !== 0}<line x1="0" y1="0" x2={px(x) - Math.sign(x) * 3} y2="0" class="leg gold" marker-end="url(#arrow-gold)" />{/if}
		{#if y !== 0}<line x1={px(x)} y1="0" x2={px(x)} y2={py(y) + Math.sign(y) * 12} class="leg teal" marker-end="url(#arrow-teal)" />{/if}
		<circle cx="0" cy="0" r="3.6" class="origin" />
		<g
			class="grip"
			class:found
			role="slider"
			tabindex="0"
			aria-label={t('the point', 'نقطه')}
			aria-valuemin={-X}
			aria-valuemax={X}
			aria-valuenow={x}
			aria-valuetext="({x}, {y})"
			onpointerdown={(e) => {
				if (e.button) return;
				dragging = true;
				(e.currentTarget as Element).setPointerCapture(e.pointerId);
			}}
			onpointermove={(e) => dragging && place(e)}
			onpointerup={() => (dragging = false)}
			onpointercancel={() => (dragging = false)}
			onkeydown={key}
		>
			<circle cx={px(x)} cy={py(y)} r="24" class="hit" />
			{#if found}<circle cx={px(x)} cy={py(y)} r="17" class="ring" />{/if}
			<circle cx={px(x)} cy={py(y)} r="8.5" class="knob" />
		</g>
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq" class:found>{@html renderMathInText(head)}</div>
	<div class="sub">{@html renderMathInText(sub)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => mode, choose}
		label={t('Mode', 'حالت')}
		options={[
			{ value: 'walk', label: t('Read an address', 'خواندنِ نشانی') },
			{ value: 'hunt', label: t('Find an address', 'پیدا کردنِ نشانی') }
		]}
	/>
	{#if mode === 'hunt'}<Button variant={found ? 'gold' : 'ghost'} onclick={next}>{t('Next', 'بعدی')}</Button>{/if}
</Controls>

<style>
	.scene {
		direction: ltr;
		padding: 0.4rem 0 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.grid {
		stroke: var(--ink);
		stroke-width: 0.7;
		opacity: 0.13;
	}
	.axis {
		stroke: rgba(200, 192, 170, 0.65);
		stroke-width: 1.5;
	}
	.num {
		font-family: 'KaTeX_Main', serif;
		font-size: 14px;
		text-anchor: middle;
		fill: var(--ink-dim);
	}
	.num.v {
		text-anchor: end;
	}
	.ax {
		font-family: 'KaTeX_Math', serif;
		font-style: italic;
		font-size: 18px;
		fill: var(--ink);
		text-anchor: middle;
	}
	.leg {
		stroke-width: 3;
	}
	.leg.gold {
		stroke: var(--gold);
	}
	.leg.teal {
		stroke: var(--teal);
	}
	.origin {
		fill: var(--ink-dim);
	}
	.hit {
		fill: transparent;
	}
	.grip {
		cursor: grab;
		touch-action: none;
		outline: none;
	}
	.grip:active {
		cursor: grabbing;
	}
	.knob {
		fill: var(--panel-solid);
		stroke: var(--violet);
		stroke-width: 3;
	}
	.grip:hover .knob,
	.grip:focus-visible .knob {
		fill: var(--violet);
	}
	.found .knob {
		fill: var(--green);
		stroke: var(--green);
	}
	.ring {
		fill: none;
		stroke: var(--green);
		stroke-width: 1.8;
		opacity: 0.8;
	}
	.readout {
		text-align: center;
		padding: 0.2rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.eq.found {
		color: var(--green);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.num {
			font-size: 19px;
		}
		.num.odd {
			display: none;
		}
		.ax {
			font-size: 24px;
		}
	}
</style>
