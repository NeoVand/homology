<script lang="ts">
	// Walk once round a triangle. At every corner you turn; a dial that always points the way you are
	// facing adds the turns up. Home again, you face as you did at the start: one whole turn, 360°.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { linear } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { turns } from './toolkit';

	type P = [number, number];
	/** the corners, y upwards; the walk goes A → B → C → A */
	let V = $state<P[]>([
		[-105, -78],
		[118, -52],
		[-28, 92]
	]);
	const HUE = ['gold', 'violet', 'teal'];
	const p = new Tween(2.45, { easing: linear });
	const deg = $derived(turns(V));

	const dir = (i: number) => {
		const [a, b] = [V[i], V[(i + 1) % 3]];
		return Math.atan2(b[1] - a[1], b[0] - a[0]);
	};
	/** how far the walk turns at corner i, always anticlockwise */
	const bend = (i: number) => (((dir(i) - dir((i + 2) % 3)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
	// phases of the walk: along AB, turn at B, along BC, turn at C, along CA, turn at A
	const phase = $derived(Math.min(5, Math.floor(p.current)));
	const part = $derived(p.current - phase);
	const walking = $derived(phase % 2 === 0);
	const leg = $derived(phase >> 1);
	const place = $derived.by<P>(() => {
		const [a, b] = [V[leg], V[(leg + 1) % 3]];
		const u = walking ? part : 1;
		return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
	});
	/** how much of the turn at the corner after leg k is already done (0 … 1) */
	const done = (k: number) => Math.min(1, Math.max(0, p.current - 2 * k - 1));
	const facing = $derived(dir(0) + [0, 1, 2].reduce((s, k) => s + bend((k + 1) % 3) * done(k), 0));
	/** the sectors on the dial, one for each corner */
	const sectors = $derived.by(() => {
		let from = dir(0);
		return [0, 1, 2].map((k) => {
			const c = (k + 1) % 3;
			const s = { c, from, by: bend(c) * done(k), full: bend(c) };
			from += bend(c);
			return s;
		});
	});
	const pt = (r: number, a: number, [x, y]: P = [0, 0]) => `${x + r * Math.cos(a)} ${-y - r * Math.sin(a)}`;
	const wedge = (r: number, from: number, by: number, at: P = [0, 0]) =>
		by > 6.28 ? `M ${pt(r, 0, at)} A ${r} ${r} 0 1 0 ${pt(r, Math.PI, at)} A ${r} ${r} 0 1 0 ${pt(r, 0, at)} Z` : `M ${at[0]} ${-at[1]} L ${pt(r, from, at)} A ${r} ${r} 0 ${by > Math.PI ? 1 : 0} 0 ${pt(r, from + by, at)} Z`;

	function walk() {
		if (p.current > 5.99) p.set(0, { duration: 0 });
		p.set(6, { duration: prefersReducedMotion.current ? 0 : (6 - p.current) * 1100 });
	}
	let svgEl = $state<SVGSVGElement>();
	let held = $state<number | null>(null);
	const area = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
	function put(i: number, q: P) {
		const w = V.map((v, k) => (k === i ? ([Math.max(-152, Math.min(152, q[0])), Math.max(-108, Math.min(108, q[1]))] as P) : v));
		// keep it a real triangle, walked round anticlockwise
		if (area(w[0], w[1], w[2]) > 9000) V = w;
	}
	function drag(e: PointerEvent) {
		if (held === null) return;
		const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgEl!.getScreenCTM()!.inverse());
		put(held, [q.x, -q.y]);
	}
	function key(i: number, e: KeyboardEvent) {
		const dx = e.key === 'ArrowRight' ? 6 : e.key === 'ArrowLeft' ? -6 : 0;
		const dy = e.key === 'ArrowUp' ? 6 : e.key === 'ArrowDown' ? -6 : 0;
		if (!dx && !dy) return;
		e.preventDefault();
		put(i, [V[i][0] + dx, V[i][1] + dy]);
	}
	const outside = $derived(`\\(${deg[1]}^\\circ + ${deg[2]}^\\circ + ${deg[0]}^\\circ = 360^\\circ\\)`);
	const inside = $derived(`\\(${180 - deg[1]}^\\circ + ${180 - deg[2]}^\\circ + ${180 - deg[0]}^\\circ = 180^\\circ\\)`);
	const finished = $derived(p.current > 5.99);
</script>

<div class="pair">
	<div class="field">
		<Svg bind:svg={svgEl} viewBox="-190 -146 380 292" maxHeight={330} label={t('A triangle with a walker on its edge; the turn at each corner is marked', 'یک مثلث و رهروی که روی لبه‌اش راه می‌رود؛ چرخشِ هر گوشه علامت خورده است')}>
			<path d="M {V.map((v) => `${v[0]} ${-v[1]}`).join(' L ')} Z" class="tri" />
			{#each [0, 1, 2] as c (c)}
				{@const from = dir((c + 2) % 3)}
				{@const seen = done((c + 2) % 3)}
				<line x1={V[c][0]} y1={-V[c][1]} x2={V[c][0] + 58 * Math.cos(from)} y2={-V[c][1] - 58 * Math.sin(from)} class="onward" style="--c:var(--{HUE[c]})" />
				<path d={wedge(32, from, bend(c), V[c])} class="turn faint" style="--c:var(--{HUE[c]})" />
				<path d={wedge(32, from, bend(c) * seen, V[c])} class="turn" style="--c:var(--{HUE[c]})" />
				<text x={V[c][0] + 47 * Math.cos(from + bend(c) / 2)} y={-V[c][1] - 47 * Math.sin(from + bend(c) / 2)} dy="0.35em" class="deg" style="--c:var(--{HUE[c]})">{deg[c]}°</text>
			{/each}
			{#each V as v, i (i)}
				<g
					class="corner"
					style="--c:var(--{HUE[i]})"
					role="slider"
					tabindex="0"
					aria-label={t(`corner ${i + 1}: drag it`, `گوشه‌ی ${i + 1}: جابه‌جایش کنید`)}
					aria-valuenow={180 - deg[i]}
					aria-valuemin={0}
					aria-valuemax={180}
					onpointerdown={(e) => {
						if (e.button) return;
						held = i;
						(e.currentTarget as Element).setPointerCapture(e.pointerId);
					}}
					onpointermove={drag}
					onpointerup={() => (held = null)}
					onpointercancel={() => (held = null)}
					onkeydown={(e) => key(i, e)}
				>
					<circle cx={v[0]} cy={-v[1]} r="22" class="hit" />
					<circle cx={v[0]} cy={-v[1]} r="6.5" class="knob" />
				</g>
			{/each}
			<g transform="translate({place[0]} {-place[1]}) rotate({(-facing * 180) / Math.PI})" class="walker">
				<path d="M 19 0 L -11 -11 L -5 0 L -11 11 Z" />
			</g>
		</Svg>
	</div>
	<div class="dial">
		<Svg viewBox="-92 -92 184 184" maxHeight={210} label={t('A dial that adds the three turns up to a full circle', 'صفحه‌ای که سه چرخش را روی هم می‌گذارد تا یک دورِ کامل شوند')}>
			<circle r="78" class="plate" />
			{#each sectors as s (s.c)}
				{#if s.by > 0.001}<path d={wedge(78, s.from, s.by)} class="turn" style="--c:var(--{HUE[s.c]})" />{/if}
				{#if s.by > 0.35}<text x={52 * Math.cos(s.from + s.by / 2)} y={-52 * Math.sin(s.from + s.by / 2)} dy="0.35em" class="deg" style="--c:var(--{HUE[s.c]})">{Math.round(s.by > s.full - 0.001 ? deg[s.c] : (deg[s.c] * s.by) / s.full)}°</text>{/if}
			{/each}
			<line x1="0" y1="0" x2={78 * Math.cos(facing)} y2={-78 * Math.sin(facing)} class="hand" />
			<circle r="4" class="hub" />
		</Svg>
	</div>
</div>
<div class="readout" aria-live="polite">
	<div class="eq" class:finished>{@html renderMathInText(`${t('The three turns:', 'سه چرخش:')} ${outside}`)}</div>
	<div class="sub">{@html renderMathInText(`${t('The three angles inside:', 'سه زاویهٔ درونِ مثلث:')} ${inside}`)}</div>
</div>
<Controls>
	<Button variant="gold" onclick={walk}>{finished ? t('Walk again', 'یک دورِ دیگر') : t('Walk round', 'یک دور بزنید')}</Button>
	<Slider value={p.current} min={0} max={6} step={0.01} label={t('The walk', 'راه')} format={() => ''} oninput={(v) => p.set(v, { duration: 0 })} />
</Controls>

<style>
	.pair {
		direction: ltr;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0 0.8rem;
		padding: 0.6rem 0.4rem 0;
		user-select: none;
		-webkit-user-select: none;
	}
	.field {
		flex: 1 1 300px;
		max-width: 440px;
	}
	.dial {
		flex: 0 1 190px;
	}
	.tri {
		fill: color-mix(in srgb, var(--gold) 9%, transparent);
		stroke: var(--gold-deep);
		stroke-width: 2.4;
		stroke-linejoin: round;
	}
	.onward {
		stroke: var(--c);
		stroke-width: 1.3;
		stroke-dasharray: 4 4;
		opacity: 0.8;
	}
	.turn {
		fill: color-mix(in srgb, var(--c) 40%, transparent);
		stroke: var(--c);
		stroke-width: 1.2;
		stroke-linejoin: round;
	}
	.turn.faint {
		fill: color-mix(in srgb, var(--c) 12%, transparent);
		stroke-width: 0.8;
	}
	.deg {
		font-family: 'KaTeX_Main', serif;
		font-size: 15px;
		text-anchor: middle;
		fill: var(--ink-bright);
	}
	.walker {
		pointer-events: none;
	}
	.walker path {
		fill: var(--ink-bright);
		stroke: var(--panel-solid);
		stroke-width: 1.4;
		stroke-linejoin: round;
	}
	.plate {
		fill: none;
		stroke: var(--ink-faint);
		stroke-width: 1.3;
	}
	.hand {
		stroke: var(--ink-bright);
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.hub {
		fill: var(--ink-bright);
	}
	.corner {
		cursor: grab;
		touch-action: none;
		outline: none;
	}
	.corner:active {
		cursor: grabbing;
	}
	.hit {
		fill: transparent;
	}
	.knob {
		fill: var(--panel-solid);
		stroke: var(--c);
		stroke-width: 2.6;
	}
	.corner:hover .knob,
	.corner:focus-visible .knob {
		fill: var(--c);
	}
	.readout {
		text-align: center;
		padding: 0.2rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.04rem;
		color: var(--ink-bright);
	}
	.eq.finished {
		color: var(--green);
	}
	.eq :global(.katex),
	.sub :global(.katex) {
		white-space: nowrap;
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.96rem;
		color: var(--ink-dim);
	}
</style>
