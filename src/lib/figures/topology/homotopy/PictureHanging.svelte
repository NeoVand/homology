<script lang="ts" module>
	import { hang, windings, type Rope, type Winding } from './hang';
	// the settled string of each winding, worked out once
	const settled = new Map<Winding, Rope>();
	function rest(k: Winding): Rope {
		let r = settled.get(k);
		if (!r) settled.set(k, (r = hang(windings[k].word, windings[k].length)));
		return r;
	}
</script>

<script lang="ts">
	// A picture hangs from two nails; the string is wound as a word in a, b.
	// Pull out a nail: its letter drops out of the word, and the picture falls
	// exactly when the rest cancels. The string is simulated (hang.ts).
	import { onMount } from 'svelte';
	import { isFa, t } from '$lib/i18n';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { ResetIcon } from '$lib/icons';
	import { cancellingIndices, reduceWord, wordTeX, type Letter } from './geom';
	import { clone, FLOOR, nailAt, NAIL_R, PICTURE, step, VIEW, type Nail } from './hang';

	let winding = $state<Winding>('abAB');
	let nails = $state<Record<Nail, boolean>>({ a: true, b: true });
	// the moving state lives outside Svelte's proxies; `frame` announces a new picture
	let rope = clone(rest('abAB'));
	let frame = $state(0);
	let raf = 0;
	let last = 0;
	let calm = 0;

	const word = $derived(windings[winding].word);
	const isA = (x: Letter) => x === 'a' || x === 'A';
	const held = (x: Letter) => nails[isA(x) ? 'a' : 'b'];
	const left = $derived(word.filter(held));
	const reduced = $derived(reduceWord(left));
	// which letters of the full word cancel, once the pulled ones are gone
	const gone = $derived.by(() => {
		const at = word.map((x, i) => (held(x) ? i : -1)).filter((i) => i >= 0);
		return new Set([...cancellingIndices(left)].map((i) => at[i]));
	});
	const letterTeX: Record<Letter, string> = { a: 'a', b: 'b', A: 'a^{-1}', B: 'b^{-1}' };

	const chains = $derived.by(() => {
		void frame;
		const { x, y } = rope;
		const n = x.length;
		const p = (i: number) => `${x[i].toFixed(1)} ${y[i].toFixed(1)}`;
		const pieces: { d: string; ext: string }[] = [];
		const size = 5;
		for (let a = 0; a < n - 1; a += size) {
			const b = Math.min(n - 1, a + size);
			const pts = Array.from({ length: b - a + 1 }, (_, i) => p(a + i));
			pieces.push({ d: 'M' + pts.join('L'), ext: 'M' + [...(a > 0 ? [p(a - 2), p(a - 1)] : []), ...pts].join('L') });
		}
		// arrowheads near both ends: the direction in which the word is read
		const head = (i: number) => {
			const l = Math.hypot(x[i + 2] - x[i - 2], y[i + 2] - y[i - 2]) || 1;
			const u = (x[i + 2] - x[i - 2]) / l;
			const v = (y[i + 2] - y[i - 2]) / l;
			const s = 6;
			return `M${x[i] - u * s - v * s} ${y[i] - v * s + u * s}L${x[i] + u * s * 0.6} ${y[i] + v * s * 0.6}L${x[i] - u * s + v * s} ${y[i] - v * s - u * s}`;
		};
		return { pieces, heads: [head(8), head(n - 9)], cx: rope.cx, cy: rope.cy };
	});

	function tick(now: number) {
		const dt = Math.min(0.034, (now - last) / 1000);
		last = now;
		const was = [rope.cx, rope.cy];
		for (let i = 0; i < Math.max(1, Math.round(dt * 480)); i++) step(rope);
		frame++;
		calm = Math.hypot(rope.cx - was[0], rope.cy - was[1]) < 0.06 ? calm + dt : 0;
		raf = calm < 1.2 ? requestAnimationFrame(tick) : 0;
	}
	function run() {
		calm = 0;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			for (let i = 0; i < 480 * 5; i++) step(rope);
			frame++;
			return;
		}
		if (raf) return;
		last = performance.now();
		raf = requestAnimationFrame(tick);
	}
	onMount(() => () => cancelAnimationFrame(raf));

	function pull(k: Nail) {
		if (!nails[k]) return;
		nails[k] = false;
		rope.nails[k] = false;
		run();
	}
	function again(k: Winding = winding) {
		cancelAnimationFrame(raf);
		raf = 0;
		winding = k;
		nails = { a: true, b: true };
		rope = clone(rest(k));
		frame++;
	}
	const both = $derived(nails.a && nails.b);
	const none = $derived(!nails.a && !nails.b);
	const colour = { a: 'var(--gold-bright)', b: 'var(--teal)' };
</script>

<div class="wrap">
	<Svg
		viewBox="0 0 {VIEW.w} {VIEW.h}"
		maxHeight={470}
		label={t(
			'A picture hanging from two nails by a string that is wound round them as the chosen word says. Pulling out a nail makes the picture swing to the other nail or fall to the floor.',
			'تابلویی که با نخی از دو میخ آویزان است؛ نخ همان‌طور که واژهٔ انتخاب‌شده می‌گوید دور میخ‌ها پیچیده است. با کشیدن یک میخ، تابلو یا به میخ دیگر آویزان می‌ماند یا به زمین می‌افتد.'
		)}
	>
		<defs>
			<radialGradient id="ph-nail" cx="0.35" cy="0.3" r="0.8">
				<stop offset="0" stop-color="var(--day, #fbfaf6) var(--night, #f4f1e6)" />
				<stop offset="0.5" stop-color="var(--day, #9ca2b8) var(--night, #8f94a8)" />
				<stop offset="1" stop-color="var(--day, #3f4560) var(--night, #3a3f55)" />
			</radialGradient>
			<linearGradient id="ph-frame" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="#e9cb92" />
				<stop offset="0.5" stop-color="#a87f43" />
				<stop offset="1" stop-color="#d8b26e" />
			</linearGradient>
		</defs>
		<line x1="40" x2={VIEW.w - 40} y1={FLOOR} y2={FLOOR} stroke="rgba(235,229,213,0.28)" stroke-width="1.5" />
		<!-- the holes the nails leave -->
		{#each ['a', 'b'] as const as k (k)}
			<circle cx={nailAt[k][0]} cy={nailAt[k][1]} r="2.2" fill="#02040a" stroke="rgba(235,229,213,0.35)" />
		{/each}
		<!-- the picture: a figure eight, what else -->
		<g transform="translate({chains.cx.toFixed(1)} {chains.cy.toFixed(1)})">
			<rect x={-PICTURE.w / 2} y="0" width={PICTURE.w} height={PICTURE.h} rx="2" fill="url(#ph-frame)" />
			<rect x={-PICTURE.w / 2 + 8} y="8" width={PICTURE.w - 16} height={PICTURE.h - 16} fill="#0d142b" stroke="#6b4f28" />
			<circle cx="-19" cy={PICTURE.h / 2} r="19" fill="none" stroke="var(--gold-bright)" stroke-width="2.4" />
			<circle cx="19" cy={PICTURE.h / 2} r="19" fill="none" stroke="var(--teal)" stroke-width="2.4" />
			<circle cx="0" cy={PICTURE.h / 2} r="3.2" fill="#fbf6e8" />
		</g>
		<!-- the nails -->
		{#each ['a', 'b'] as const as k (k)}
			{@const [x, y] = nailAt[k]}
			<g
				class="nail"
				class:out={!nails[k]}
				role="button"
				tabindex={nails[k] ? 0 : -1}
				aria-disabled={!nails[k]}
				aria-label={t(`Pull out nail ${k}`, `میخ ${k} را بکشید`)}
				onclick={() => pull(k)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						pull(k);
					}
				}}
			>
				<circle cx={x} cy={y} r="26" fill="transparent" />
				<circle cx={x} cy={y} r={NAIL_R - 1} fill="url(#ph-nail)" style="stroke: {colour[k]}" stroke-width="2" />
				<SvgTeX {x} y={y - 40} tex={k} size={24} color={colour[k]} w={30} h={30} />
			</g>
		{/each}
		<!-- the string, later turns lying over earlier ones -->
		{#each chains.pieces as c, i (i)}
			<path d={c.d} class="case" />
			<path d={c.ext} class="string" />
		{/each}
		{#each chains.heads as h, i (i)}<path d={h} class="arrow" />{/each}
		{#each [-1, 1] as s (s)}<circle cx={chains.cx + s * PICTURE.eye} cy={chains.cy + 3} r="3.4" fill="#fbf6e8" stroke="#060912" />{/each}
	</Svg>

	<div class="read ui" aria-live="polite">
		<div class="word">
			{#each word as x, i (i)}
				<span class="letter" class:a={isA(x)} class:pulled={!held(x)} class:off={gone.has(i)}><TeX tex={letterTeX[x]} /></span>
			{/each}
		</div>
		<p>
			{#if both}
				{t('Both nails are in. Nothing in this word cancels, so the string cannot come off.', 'هر دو میخ سر جایشان‌اند. در این واژه چیزی با چیزی ساده نمی‌شود، پس نخ آزاد نمی‌شود.')}
			{:else if none && isFa()}
				بدون میخ‌ها از واژه چیزی نمی‌ماند، و تابلو می‌افتد.
			{:else if none}
				Without the nails nothing is left of the word, and the picture falls.
			{:else if reduced.length === 0 && isFa()}
				بدون میخ <TeX tex={nails.a ? 'b' : 'a'} />، از واژه <TeX tex={wordTeX(left)} /> می‌ماند که ساده می‌شود و از بین می‌رود: <strong class="falls">تابلو می‌افتد</strong>.
			{:else if reduced.length === 0}
				Without nail <TeX tex={nails.a ? 'b' : 'a'} /> the word is <span class="nw"><TeX tex={wordTeX(left)} />,</span> which cancels: <strong class="falls">the picture falls</strong>.
			{:else if isFa()}
				بدون میخ <TeX tex={nails.a ? 'b' : 'a'} />، از واژه <TeX tex={wordTeX(left)} /> می‌ماند. نخ هنوز دور میخ دیگر است و
				<strong class="hangs">تابلو آویزان می‌ماند</strong>.
			{:else}
				Without nail <TeX tex={nails.a ? 'b' : 'a'} /> the word is <span class="nw"><TeX tex={wordTeX(left)} />.</span> The string still goes round the other nail, and
				<strong class="hangs">the picture hangs</strong>.
			{/if}
		</p>
	</div>
	<Controls>
		<Segmented
			value={winding}
			label={t('How the string is wound', 'نخ چطور پیچیده شده')}
			options={[
				{ value: 'ab', label: 'ab' },
				{ value: 'abA', label: 'aba⁻¹' },
				{ value: 'abAB', label: 'aba⁻¹b⁻¹' }
			]}
			onchange={(v) => again(v as Winding)}
		/>
		<Button onclick={() => pull('a')} disabled={!nails.a}>{t('Pull out', 'کشیدن')} <TeX tex="a" /></Button>
		<Button onclick={() => pull('b')} disabled={!nails.b}>{t('Pull out', 'کشیدن')} <TeX tex="b" /></Button>
		<Button icon={ResetIcon} onclick={() => again()} disabled={both}>{t('Hang it again', 'دوباره آویزان کنید')}</Button>
	</Controls>
</div>

<style>
	.wrap {
		padding-top: 0.4rem;
	}
	.case {
		fill: none;
		stroke: #0a1021;
		stroke-width: 6;
	}
	.string {
		fill: none;
		stroke: #efe6d0;
		stroke-width: 2.4;
		stroke-linejoin: round;
	}
	.arrow {
		fill: none;
		stroke: #efe6d0;
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.nail {
		cursor: pointer;
		outline: none;
		transition:
			opacity 0.35s var(--ease),
			transform 0.35s var(--ease);
	}
	.nail.out {
		opacity: 0;
		transform: translateY(-22px);
		pointer-events: none;
	}
	.nail:focus-visible circle:first-child {
		stroke: var(--gold-bright);
		stroke-width: 1.5;
	}
	.nail:hover circle:first-child {
		fill: rgba(216, 178, 110, 0.1);
	}
	.read {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem 1.4rem;
		min-height: 4.4rem;
		padding: 0.2rem 1.25rem 0.6rem;
		font-size: 0.9rem;
		line-height: 1.6;
		color: var(--ink-dim);
	}
	.read p {
		flex: 1 1 18rem;
		margin: 0;
	}
	/* a word is read left to right in either edition */
	.word {
		direction: ltr;
		display: flex;
		gap: 0.35rem;
		font-size: 1.35rem;
	}
	.letter {
		position: relative;
		padding: 0 0.15rem 0.1rem;
		border-bottom: 2px solid currentColor;
		color: var(--teal);
		transition: opacity 0.3s;
	}
	.letter.a {
		color: var(--gold-bright);
	}
	.letter.pulled {
		border-bottom-color: transparent;
		opacity: 0.25;
	}
	.letter.off {
		border-bottom-style: dashed;
		opacity: 0.65;
	}
	.falls {
		color: var(--rose);
	}
	.hangs {
		color: var(--green);
	}
	.nw {
		white-space: nowrap;
	}
	@media (prefers-reduced-motion: reduce) {
		.nail {
			transition: none;
		}
	}
</style>
