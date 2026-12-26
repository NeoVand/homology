<script lang="ts">
	// An equation is a balance. Tap a thing to take it off its pan; the beam tips unless the same is done
	// on the other side. When both pans can be shared out into equal parts, one part will do.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { backOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import Bag from './Bag.svelte';
	import { panTex, shares, type Pan } from './toolkit';

	interface Puzzle {
		l: Pan;
		r: Pan;
		/** what a bag weighs */
		x: number;
	}
	const PUZZLES: Puzzle[] = [
		{ l: { x: 3, c: 2 }, r: { x: 1, c: 8 }, x: 3 },
		{ l: { x: 2, c: 5 }, r: { x: 0, c: 11 }, x: 3 },
		{ l: { x: 4, c: 1 }, r: { x: 1, c: 7 }, x: 2 }
	];
	let which = $state(0);
	const P = $derived(PUZZLES[which]);
	let L = $state<Pan>({ ...PUZZLES[0].l });
	let R = $state<Pan>({ ...PUZZLES[0].r });
	function start(i = which) {
		which = i;
		L = { ...PUZZLES[i].l };
		R = { ...PUZZLES[i].r };
	}
	const diff = $derived((L.x - R.x) * P.x + L.c - R.c);
	const level = $derived(diff === 0);
	const d = $derived(shares(L, R));
	const alone = (a: Pan, b: Pan) => a.x === 1 && a.c === 0 && b.x === 0;
	const solved = $derived(level && (alone(L, R) || alone(R, L)));
	const fresh = $derived(L.x === P.l.x && L.c === P.l.c && R.x === P.r.x && R.c === P.r.c);

	const tilt = Tween.of(() => Math.max(-0.24, Math.min(0.24, diff * 0.05)), {
		duration: () => (prefersReducedMotion.current ? 0 : 700),
		easing: backOut
	});
	const CX = 190;
	const TOP = 34;
	const ARM = 104;
	const HANG = 118;
	const pans = $derived([
		{ side: 'l' as const, pan: L, x: CX - ARM * Math.cos(tilt.current), y: TOP + ARM * Math.sin(tilt.current) },
		{ side: 'r' as const, pan: R, x: CX + ARM * Math.cos(tilt.current), y: TOP - ARM * Math.sin(tilt.current) }
	]);
	const PEB = 13.6;
	/** where the things lie on a pan: the bags in a row, the pebbles in stacks of three beside them */
	function layout({ x, c }: Pan) {
		const bag = 28;
		const cols = Math.ceil(c / 3);
		const w = x * bag + cols * PEB + (x && c ? 5 : 0);
		const left = -w / 2;
		return {
			bags: Array.from({ length: x }, (_, i) => left + bag * (i + 0.5)),
			pebbles: Array.from({ length: c }, (_, i) => ({ x: left + x * bag + (x && c ? 5 : 0) + PEB * (Math.floor(i / 3) + 0.5), y: -PEB * ((i % 3) + 0.5) }))
		};
	}
	function take(side: 'l' | 'r', what: 'x' | 'c') {
		const p = side === 'l' ? L : R;
		if (p[what]) p[what]--;
	}
	const press = (f: () => void) => (e: KeyboardEvent) => {
		if (e.key !== 'Enter' && e.key !== ' ') return;
		e.preventDefault();
		f();
	};
	function share() {
		const k = d;
		for (const p of [L, R]) {
			p.x /= k;
			p.c /= k;
		}
	}
	const sign = $derived(level ? '=' : diff > 0 ? '>' : '<');
	const says = $derived.by(() => {
		if (solved) {
			const { l, r, x } = P;
			const side = (p: Pan) => (p.x ? `${p.x > 1 ? `${p.x}\\cdot ` : ''}${x}${p.c ? ` + ${p.c}` : ''}` : `${p.c}`);
			return t(`One bag weighs as much as ${x} pebbles. Check: \\(${side(l)} = ${l.x * x + l.c}\\) and \\(${side(r)} = ${r.x * x + r.c}\\).`, `یک کیسه هم‌وزنِ \\(${x}\\) سنگ‌ریزه است. امتحان کنید: \\(${side(l)} = ${l.x * x + l.c}\\) و \\(${side(r)} = ${r.x * x + r.c}\\).`);
		}
		if (!level) return t('The beam tips. Do the same on the other side, and it is level again.', 'ترازو کج شد. همین کار را با طرفِ دیگر هم بکنید تا دوباره صاف شود.');
		if (d > 1) return t(`Level. Now each side can be shared out into ${d} equal parts, and one part is enough.`, `ترازو صاف است. حالا هر طرف را می‌شود \\(${d}\\) قسمتِ مساوی کرد، و یک قسمتش کافی است.`);
		return fresh
			? t('The beam is level. How many pebbles are in a bag?', 'ترازو صاف ایستاده است. در هر کیسه چند سنگ‌ریزه هست؟')
			: t('Level again: the equation is a new one, but the bag weighs what it always did.', 'دوباره صاف شد: معادله عوض شده، ولی وزنِ کیسه همان است که بود.');
	});
</script>

<div class="scene">
	<Svg viewBox="0 0 380 196" maxHeight={330} label={t('A balance with bags and pebbles on its two pans', 'ترازویی که در هر کفه‌اش کیسه و سنگ‌ریزه هست')}>
		<path d="M {CX} {TOP} V 178 M {CX - 34} 184 Q {CX} 164 {CX + 34} 184 Z" class="post" />
		{#each pans as p (p.side)}
			<path d="M {p.x} {p.y} L {p.x - 66} {p.y + HANG} M {p.x} {p.y} L {p.x + 66} {p.y + HANG}" class="cord" />
			<path d="M {p.x - 72} {p.y + HANG} H {p.x + 72} Q {p.x + 60} {p.y + HANG + 13} {p.x} {p.y + HANG + 13} Q {p.x - 60} {p.y + HANG + 13} {p.x - 72} {p.y + HANG} Z" class="pan" />
			{@const lay = layout(p.pan)}
			{#each lay.pebbles as q, i (i)}
				<g class="thing" role="button" tabindex="0" aria-label={t('a pebble: take it away', 'یک سنگ‌ریزه: آن را بردارید')} onclick={() => take(p.side, 'c')} onkeydown={press(() => take(p.side, 'c'))}>
					<circle cx={p.x + q.x} cy={p.y + HANG + q.y - 1} r="9" class="hit" />
					<circle cx={p.x + q.x} cy={p.y + HANG + q.y - 1} r="5.9" class="pebble" />
				</g>
			{/each}
			{#each lay.bags as bx, i (i)}
				<g class="thing" role="button" tabindex="0" aria-label={t('a bag: take it away', 'یک کیسه: آن را بردارید')} onclick={() => take(p.side, 'x')} onkeydown={press(() => take(p.side, 'x'))}>
					<rect x={p.x + bx - 14} y={p.y + HANG - 34} width="28" height="34" class="hit" />
					<Bag x={p.x + bx} y={p.y + HANG - 1.5} scale={0.8} />
				</g>
			{/each}
		{/each}
		<line x1={pans[0].x} y1={pans[0].y} x2={pans[1].x} y2={pans[1].y} class="beam" />
		<circle cx={CX} cy={TOP} r="6" class="pin" />
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="eq" class:solved class:off={!level}>{@html renderMathInText(`\\(${panTex(L)} ${sign} ${panTex(R)}\\)`)}</div>
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => which, start}
		label={t('Puzzle', 'معما')}
		options={PUZZLES.map((p, i) => ({ value: i, label: `\u2066${panTex(p.l)} = ${panTex(p.r)}\u2069` }))}
	/>
	<Button variant="gold" onclick={share} disabled={!level || d < 2 || solved}>{t('Share out', 'تقسیم کنید')}</Button>
	<Button onclick={() => start()} disabled={fresh}>{t('Start again', 'از اول')}</Button>
</Controls>

<style>
	.scene {
		direction: ltr;
		padding: 0.8rem 0 0;
	}
	.post {
		fill: color-mix(in srgb, var(--gold) 22%, var(--panel-solid));
		stroke: var(--gold-deep);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.beam {
		stroke: var(--gold);
		stroke-width: 5;
		stroke-linecap: round;
	}
	.pin {
		fill: var(--panel-solid);
		stroke: var(--gold-bright);
		stroke-width: 2.4;
	}
	.cord {
		fill: none;
		stroke: var(--gold-deep);
		stroke-width: 1.1;
		opacity: 0.8;
	}
	.pan {
		fill: color-mix(in srgb, var(--gold) 26%, var(--panel-solid));
		stroke: var(--gold);
		stroke-width: 1.5;
	}
	.thing {
		cursor: pointer;
		outline: none;
	}
	.hit {
		fill: transparent;
	}
	.pebble {
		fill: color-mix(in srgb, var(--gold) 78%, var(--panel-solid));
		stroke: var(--gold-bright);
		stroke-width: 1.2;
	}
	.thing:hover,
	.thing:focus-visible {
		filter: brightness(1.25) drop-shadow(0 0 4px var(--gold-glow));
	}
	.readout {
		padding: 0.5rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 5.8rem;
	}
	.eq {
		font-size: 1.3rem;
		color: var(--ink-bright);
	}
	.eq.off {
		color: var(--rose);
	}
	.eq.solved {
		color: var(--green);
	}
	.sub {
		margin-top: 0.35rem;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
