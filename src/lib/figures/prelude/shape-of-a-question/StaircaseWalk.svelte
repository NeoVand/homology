<script lang="ts">
	// An impossible staircase as a loop of measurements: Penrose's staircase,
	// with a walker who may go round and round. Every step says
	// "up by one", which is perfectly sensible locally; walking all the way
	// round brings you back to where you started, yet higher. No assignment of
	// heights to the landings can agree with every step: that global failure is
	// what cohomology measures.
	import { num, t } from '$lib/i18n';
	import { N, picture, stepValue } from './staircase';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';

	let consistent = $state(false);
	let pos = $state(0); // which landing the walker is on (0..N-1)
	let climbed = $state(0); // total height gained by walking
	let timer: ReturnType<typeof setInterval> | undefined;
	let walking = $state(false);

	const change = (i: number) => stepValue(i, consistent);
	const loopSum = $derived(Array.from({ length: N }, (_, i) => change(i)).reduce((a, b) => a + b, 0));

	function step() {
		climbed += change(pos);
		pos = (pos + 1) % N;
	}
	function walkLoop() {
		if (walking) return;
		walking = true;
		let k = 0;
		timer = setInterval(() => {
			step();
			if (++k >= N) {
				clearInterval(timer);
				walking = false;
			}
		}, 260);
	}
	function reset() {
		clearInterval(timer);
		walking = false;
		pos = 0;
		climbed = 0;
	}
	$effect(() => {
		void consistent;
		reset();
	});
	$effect(() => () => clearInterval(timer));

	const BOX = { x: 34, y: 40, w: 352, h: 316 };
	const pic = $derived(picture(consistent, BOX));
	const walker = $derived(pic.tops[pos]);
	const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0');
</script>

<div class="stairs">
	<svg
		viewBox="0 0 580 392"
		role="img"
		aria-label={t(
			'A closed loop of twelve stone steps, each labelled with its height change, with a walker going round',
			'دوازده پلهٔ سنگی که یک دور بسته می‌سازند، با تغییر ارتفاعِ هر پله در کنارش، و کسی که دور آن‌ها راه می‌رود'
		)}
	>
		{#each pic.faces as f, i (i)}
			<polygon points={f.points} class="f {f.side}" class:here={f.step === pos} />
		{/each}
		{#each pic.labels as p, i (i)}
			{@const v = change(i)}
			<text x={p[0]} y={p[1] + 5} text-anchor="middle" class="ch" class:down={v < 0}>{signed(v)}</text>
		{/each}
		<text x={pic.start[0]} y={pic.start[1] + 4} text-anchor="middle" class="lbl st">{t('start', 'شروع')}</text>
		<circle cx={pic.tops[0][0]} cy={pic.tops[0][1]} r="13" class="start" />
		<ellipse cx={walker[0]} cy={walker[1]} rx="9" ry="5" class="shadow" />
		<circle cx={walker[0]} cy={walker[1] - 9} r="9" class="walker" />

		<!-- altimeter -->
		<g transform="translate(430 46)">
			<rect x="0" y="0" width="36" height="300" rx="10" class="meter" />
			<rect
				x="4"
				y={296 - Math.max(0, Math.min(292, ((climbed + 12) / 36) * 292))}
				width="28"
				height={Math.max(0, Math.min(292, ((climbed + 12) / 36) * 292))}
				rx="7"
				class="fill"
				class:bad={!consistent && climbed > 0 && pos === 0}
			/>
			<line x1="-6" x2="42" y1={296 - (12 / 36) * 292} y2={296 - (12 / 36) * 292} class="zero" />
			<text x="50" y={300 - (12 / 36) * 292} class="lbl wide">{t('start height', 'ارتفاع شروع')}</text>
			<text x="50" y={300 - (12 / 36) * 292} class="lbl narrow"
				><tspan x="50" dy="-10">{t('start', 'ارتفاع')}</tspan><tspan x="50" dy="22">{t('height', 'شروع')}</tspan></text
			>
			<text x="50" y="22" class="big nums">{signed(climbed)}</text>
			<text x="50" y="42" class="lbl wide">{t('height gained', 'مقدارِ بالا رفتن')}</text>
			<text x="50" y="48" class="lbl narrow"><tspan x="50">{t('height', 'مقدارِ')}</tspan><tspan x="50" dy="22">{t('gained', 'بالا رفتن')}</tspan></text>
		</g>
	</svg>
	<div class="status ui">
		{#if pos === 0 && climbed !== 0}
			<span class="bad">{t(`Back at the start — but ${climbed} steps higher. No consistent heights exist.`, `برگشتید سر جای اولتان، ولی ${num(climbed)} پله بالاتر! نمی‌شود ارتفاعی نوشت که با همهٔ پله‌ها جور باشد.`)}</span>
		{:else if pos === 0 && climbed === 0 && consistent}
			<span class="good">{t('Every step is fine, and going round brings you back to the same height.', 'همهٔ پله‌ها درست‌اند و یک دور که بزنید، به همان ارتفاعِ اول برمی‌گردید.')}</span>
		{:else}
			<span>{t('Each step on its own makes perfect sense…', 'هر پله به‌تنهایی هیچ مشکلی ندارد…')}</span>
		{/if}
		<span class="sum">{t('sum around the loop:', 'مجموعِ یک دور:')} <TeX tex={`\\textstyle\\sum = ${loopSum}`} /></span>
	</div>
</div>
<Controls>
	<Button variant="gold" onclick={walkLoop} disabled={walking}>{t('Walk once around', 'یک دور کامل')}</Button>
	<Button onclick={step} disabled={walking}>{t('One step', 'یک پله')}</Button>
	<Button variant="subtle" onclick={reset}>{t('Reset', 'از نو')}</Button>
	<Toggle bind:checked={consistent} label={t('Make the staircase possible', 'پلکان را ممکن کنید')} />
</Controls>

<style>
	.stairs {
		padding: 0.4rem 1.25rem 0.2rem;
	}
	svg {
		display: block;
		width: 100%;
		max-width: 600px;
		height: auto;
		margin: 0 auto;
	}
	.f {
		stroke: rgba(228, 192, 124, 0.62);
		stroke-width: 1;
		stroke-linejoin: round;
		transition: fill 0.24s var(--ease);
	}
	.f.top {
		fill: #38406b;
	}
	.f.x {
		fill: #1d2546;
	}
	.f.z {
		fill: #121830;
	}
	.f.top.here {
		fill: #a5803f;
	}
	.ch {
		fill: var(--rose);
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 650;
	}
	.ch.down {
		fill: var(--teal);
	}
	.start {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.5;
		stroke-dasharray: 3 3;
	}
	.shadow {
		fill: rgba(4, 6, 12, 0.55);
		transition:
			cx 0.24s var(--ease),
			cy 0.24s var(--ease);
	}
	.walker {
		fill: #fff6df;
		filter: url(#glow-strong);
		transition:
			cx 0.24s var(--ease),
			cy 0.24s var(--ease);
	}
	.lbl {
		fill: var(--ink-faint);
		font-family: var(--font-ui);
		font-size: 11px;
		letter-spacing: 0.06em;
	}
	.big {
		fill: var(--gold-bright);
		font-family: var(--font-ui);
		font-size: 22px;
		font-weight: 700;
	}
	.meter {
		fill: rgba(255, 255, 255, 0.04);
		stroke: var(--line);
	}
	.fill {
		fill: var(--gold);
		opacity: 0.85;
		transition:
			y 0.24s var(--ease),
			height 0.24s var(--ease);
	}
	.fill.bad {
		fill: var(--rose);
	}
	.zero {
		stroke: var(--ink-faint);
		stroke-dasharray: 4 3;
	}
	.lbl.narrow {
		display: none;
	}
	/* phones: the drawing shrinks to about half size, so its lettering grows */
	@container figure (max-width: 520px) {
		.stairs {
			padding: 0.4rem 0.4rem 0.2rem;
		}
		.ch {
			font-size: 24px;
		}
		.lbl {
			font-size: 21px;
			letter-spacing: 0.02em;
		}
		.lbl.wide {
			display: none;
		}
		.lbl.narrow {
			display: inline;
		}
		.big {
			font-size: 28px;
		}
	}
	.status {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.4rem 1rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
		padding: 0.6rem 0.4rem 0.2rem;
	}
	.status .bad {
		color: var(--rose);
	}
	.status .good {
		color: var(--green);
	}
	.sum {
		color: var(--ink);
	}
</style>
