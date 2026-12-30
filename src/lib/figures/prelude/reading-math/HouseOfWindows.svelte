<script lang="ts">
	// The definition of homology as a house with nine windows (from the seventh film). Tap a window, and the light goes on: how to say it, what
	// kind of thing it is, who put it there. When all nine are lit, the reader can read the line aloud.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { ArrowRightIcon } from '$lib/icons';
	import { chapterById } from '$lib/content/toc';
	import { num, t } from '$lib/i18n';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { chapterHref } from '$lib/util/paths';
	import { rooms as all } from './house';

	const rooms = $derived(all());
	let lit = $state<boolean[]>(Array(9).fill(false));
	let at = $state(-1);
	const many = $derived(lit.filter(Boolean).length);
	const room = $derived(at < 0 ? null : rooms[at]);
	const where = $derived(room?.where ? chapterById.get(room.where) : undefined);

	function enter(i: number) {
		at = i;
		lit[i] = true;
	}
	function next() {
		for (let k = 1; k <= 9; k++) {
			const i = (at + k + 9) % 9;
			if (!lit[i]) return enter(i);
		}
	}
	function again() {
		lit = Array(9).fill(false);
		at = -1;
	}
	let row: SVGGElement;
	function key(e: KeyboardEvent, i: number) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			enter(i);
		}
		const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
		if (!d) return;
		e.preventDefault();
		row.querySelectorAll<SVGGElement>('.window')[(i + d + 9) % 9].focus();
	}

	let W = $state(760);
	const narrow = $derived(W < 560);
	/** the drawing: as wide as the plate; the storey keeps a height at which the signs can be read */
	const H = $derived(narrow ? 196 : 300);
	const wide = $derived(Math.min(W - (narrow ? 24 : 40), 800));
	const k = $derived(wide / 760);
	const x0 = $derived((W - wide) / 2);
	const [top, sill, ground] = $derived(narrow ? [62, 146, 172] : [84, 206, 262]);
	const size = $derived(narrow ? 14.5 + 6 * Math.max(0, k - 0.42) : 30 * Math.min(1, k + 0.02));
	const cells = $derived.by(() => {
		let x = x0 + 8 * k;
		return rooms.map((r, i) => {
			const w = r.w * k;
			const gap = narrow ? 4 : 12 * k;
			const door = i === 3;
			const small = i === 1;
			const y = door ? top + 4 : small ? top + 0.42 * (sill - top) : top;
			const out = { x: x + gap / 2, y, w: w - gap, h: (door ? ground : small ? sill + 0.1 * (sill - top) : sill) - y, cx: x + w / 2, door, small };
			x += w;
			return out;
		});
	});
	/** a window with a round arch */
	const arch = (c: { x: number; y: number; w: number; h: number }, m = 0) => {
		const [x, y, w, h] = [c.x - m, c.y - m, c.w + 2 * m, c.h + 2 * m];
		const r = Math.min(w / 2, 0.3 * h);
		return `M${x} ${y + h}V${y + r}A${w / 2} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}Z`;
	};
	const end = $derived(many === 9);
</script>

<div class="house" bind:clientWidth={W}>
	<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('A long house with nine windows; in each of them stands one sign of the definition of homology', 'خانه‌ای دراز با نُه پنجره؛ در هر پنجره یکی از نشانه‌های تعریفِ همولوژی')}>
		<defs>
			<linearGradient id="hw-lit" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" class="l0" /><stop offset="1" class="l1" />
			</linearGradient>
			<linearGradient id="hw-weak" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" class="w0" /><stop offset="1" class="w1" />
			</linearGradient>
			<radialGradient id="hw-street"><stop offset="0" class="s0" /><stop offset="1" class="s1" /></radialGradient>
		</defs>
		<!-- the light on the street -->
		{#each cells as c, i (i)}<ellipse cx={c.cx} cy={ground + (narrow ? 6 : 10)} rx={c.w * 0.85} ry={narrow ? 9 : 17} fill="url(#hw-street)" class="pool" class:on={lit[i]} class:weak={rooms[i].weak} />{/each}
		<g class="stone">
			{#each [0.17, 0.79] as u (u)}<rect x={x0 + u * wide} y={narrow ? 8 : 6} width={narrow ? 14 : 30} height="40" class="chimney" />{/each}
			<path d="M{x0 - 5} {top - (narrow ? 17 : 27)}L{x0 + 0.06 * wide} {narrow ? 18 : 22}H{x0 + 0.94 * wide}L{x0 + wide + 5} {top - (narrow ? 17 : 27)}Z" class="roof" />
			<rect x={x0} y={top - (narrow ? 17 : 27)} width={wide} height={ground - top + (narrow ? 17 : 27)} class="wall" />
			<rect x={x0 - 5} y={top - (narrow ? 19 : 30)} width={wide + 10} height={narrow ? 4 : 6} rx="1.5" class="ledge" />
			<rect x={x0} y={sill + (narrow ? 16 : 27)} width={wide} height={ground - sill - (narrow ? 16 : 27)} class="plinth" />
		</g>
		<g bind:this={row}>
			{#each cells as c, i (i)}
				{@const r = rooms[i]}
				<g
					class="window"
					class:lit={lit[i]}
					class:weak={r.weak}
					class:here={at === i}
					role="button"
					tabindex={at === i || (at < 0 && i === 0) ? 0 : -1}
					aria-pressed={lit[i]}
					aria-label={t(`window ${i + 1}: ${lit[i] ? r.say : 'dark'}`, `پنجرهٔ ${num(i + 1)}: ${lit[i] ? r.say : 'تاریک'}`)}
					onclick={() => enter(i)}
					onkeydown={(e) => key(e, i)}
				>
					<path d={arch(c, narrow ? 1.4 : 4)} class="frame" />
					<path d={arch(c)} class="glass" />
					<path d={arch(c)} class="shine" fill={r.weak ? 'url(#hw-weak)' : 'url(#hw-lit)'} />
					{#if c.door}
						<circle cx={c.x + c.w - (narrow ? 5 : 11)} cy={c.y + 0.62 * c.h} r={narrow ? 1.6 : 3} class="knob" />
						<rect x={c.x - (narrow ? 1 : 4)} y={ground - 2} width={c.w + (narrow ? 2 : 8)} height={narrow ? 4 : 7} rx="1" class="step" />
					{:else}
						<rect x={c.x - (narrow ? 1 : 4)} y={c.y + c.h} width={c.w + (narrow ? 2 : 8)} height={narrow ? 3 : 6} rx="1" class="step" />
					{/if}
					<SvgTeX x={c.cx} y={c.y + (c.door ? 0.42 : c.small ? 0.56 : 0.58) * c.h} tex={r.tex} size={c.small ? 0.82 * size : size} w={c.w} h={40} color={lit[i] ? 'var(--on)' : 'var(--off-sign)'} />
					{#if !narrow}<text x={c.cx} y={sill + 46} class="year">{num(r.year)}</text>{/if}
					<rect x={c.x - (narrow ? 2 : 6)} y={top - 8} width={c.w + (narrow ? 4 : 12)} height={ground - top + 8} fill="transparent" />
				</g>
			{/each}
		</g>
		<path d="M{narrow ? 0 : 8} {ground}H{W - (narrow ? 0 : 8)}" class="street" />
	</Svg>

	<div class="card" aria-live="polite">
		{#if room}
			<div class="sym">{@html tex(room.tex)}</div>
			<div class="body">
				<div class="say ui"><span class="k">{t('Name', 'اسم')}</span> {t(`“${room.say.replace(/[.,]$/, '')}”`, `«${room.say.replace(/[.،]$/, '')}»`)} <span class="k second">{t('Kind', 'جنس')}</span> {room.kind}</div>
				<div class="mean">{@html renderMathInText(room.mean)}</div>
				<div class="foot ui">
					<span>{num(room.year)} · {room.who}</span>
					{#if where}<a href={chapterHref(where.id)}>{t(`Explained in §${where.num}`, `توضیح در §${num(where.num)}`)}<Icon icon={ArrowRightIcon} size={12} stroke={1.8} /></a>{/if}
				</div>
			</div>
		{:else}
			<p class="dark">{t('Nine windows, and behind every one of them there is a meaning. Ask each of them two things: what is your name, and what kind of thing are you?', 'نُه پنجره، و پشتِ هر کدام یک معنی. از هر کدام دو چیز بپرسید: اسمت چیست، و از چه جنسی هستی؟')}</p>
		{/if}
	</div>

	<p class="sentence" aria-label={t('The line read aloud, as far as it is lit', 'خواندنِ این خط، تا جایی که روشن شده')}>
		{#each rooms as r, i (i)}<button type="button" class="ph" class:on={lit[i]} class:here={at === i} onclick={() => enter(i)} tabindex="-1">{lit[i] ? r.say : '…'}</button>{' '}{/each}
	</p>
	<p class="plain" class:on={end} aria-hidden={!end}>{t('Take all the walks that come back to where they started. And whenever two of them differ only by the edge of something, count them as one.', 'همهٔ راه‌هایی را بردارید که به نقطهٔ شروعشان برمی‌گردند. و هر وقت دو تا از آن‌ها فقط به اندازهٔ لبهٔ یک چیزی با هم فرق داشتند، یکی حسابشان کنید.')}</p>

	<Controls>
		<Button variant="gold" onclick={next} disabled={end}>{many ? t('The next window', 'پنجرهٔ بعدی') : t('Switch on a light', 'یک چراغ روشن کنید')}</Button>
		<Button onclick={() => ((lit = Array(9).fill(true)), (at = at < 0 ? 0 : at))} disabled={end}>{t('All the lights', 'همهٔ چراغ‌ها')}</Button>
		<Button variant="subtle" onclick={again} disabled={!many}>{t('Dark again', 'دوباره تاریک')}</Button>
	</Controls>
</div>

<style>
	.house {
		--on: var(--day, #3a2205) var(--night, #2a1804);
		--off-sign: var(--day, #5c6783) var(--night, #7684a8);
		padding-top: 0.9rem;
	}
	.house :global(svg) {
		direction: ltr;
	}
	.house :global(.svgtex) {
		text-shadow: none;
	}
	.wall {
		fill: var(--day, #efe2c8) var(--night, #1d2642);
	}
	.plinth {
		fill: var(--day, #e2d1b0) var(--night, #171f38);
	}
	.roof {
		fill: var(--day, #b7a180) var(--night, #252f50);
	}
	.chimney {
		fill: var(--day, #cdb893) var(--night, #2c3759);
	}
	.ledge {
		fill: var(--day, #d8c39b) var(--night, #2c3759);
	}
	.street {
		stroke: var(--day, #b9a27a) var(--night, #35415f);
		stroke-width: 1.5;
	}
	.pool {
		opacity: 0;
		transition: opacity 0.9s var(--ease);
	}
	.pool.on {
		opacity: 1;
	}
	.pool.on.weak {
		opacity: 0.45;
	}
	.s0 {
		stop-color: var(--day, #f3b44a) var(--night, #ffc76a);
		stop-opacity: var(--day, 0.42) var(--night, 0.4);
	}
	.s1 {
		stop-color: var(--day, #f3b44a) var(--night, #ffc76a);
		stop-opacity: 0;
	}
	.l0 {
		stop-color: var(--day, #ffd373) var(--night, #ffe6ab);
	}
	.l1 {
		stop-color: var(--day, #f6b340) var(--night, #f3b04c);
	}
	.w0 {
		stop-color: var(--day, #f3dcae) var(--night, #b08a55);
	}
	.w1 {
		stop-color: var(--day, #dfb777) var(--night, #86602f);
	}
	.window {
		cursor: pointer;
		outline: none;
	}
	.frame {
		fill: var(--day, #fffaf0) var(--night, #35416a);
		transition: fill 0.25s var(--ease);
	}
	.glass {
		fill: var(--day, #bcc6d6) var(--night, #0c1428);
	}
	.shine {
		opacity: 0;
		transition: opacity 0.9s var(--ease);
	}
	.lit .shine {
		opacity: 1;
	}
	.window:hover .frame {
		fill: var(--day, #fff) var(--night, #57659a);
	}
	.window.here .frame,
	.window:focus-visible .frame {
		fill: var(--gold-bright);
	}
	.knob {
		fill: var(--day, #6b7690) var(--night, #7684a8);
	}
	.lit .knob {
		fill: var(--on);
	}
	.step {
		fill: var(--day, #cfb98d) var(--night, #3a4672);
	}
	.year {
		text-anchor: middle;
		font-family: var(--font-ui);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.04em;
		fill: var(--day, #7b6b4c) var(--night, #8f9bbd);
	}
	.lit .year {
		fill: var(--gold-bright);
	}
	/* (the year of the door stands on the door) */
	.lit:nth-of-type(4) .year {
		fill: var(--on);
	}

	.card {
		display: flex;
		gap: 1rem;
		align-items: flex-start;
		margin: 1rem 1.2rem 0.4rem;
		padding: 0.9rem 1rem;
		min-height: 8.4rem;
		border-radius: 12px;
		border: 1px solid var(--line);
		background: linear-gradient(180deg, rgba(216, 178, 110, 0.07), rgba(216, 178, 110, 0.02));
	}
	.sym {
		flex: none;
		display: grid;
		place-items: center;
		min-width: 3.6rem;
		height: 3.6rem;
		padding: 0 0.6rem;
		border-radius: 12px;
		border: 1px solid var(--line-faint);
		background: rgba(6, 9, 18, 0.6);
		font-size: 1.45rem;
		color: var(--gold-bright);
	}
	.body {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}
	.say {
		font-size: 0.88rem;
		color: var(--ink-bright);
	}
	.k {
		font-size: 0.66rem;
		font-weight: 650;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--gold);
		margin-inline-end: 0.3rem;
	}
	.k.second {
		margin-inline-start: 1rem;
	}
	.mean {
		font-size: 0.99rem;
		line-height: 1.55;
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 1.2rem;
		font-size: 0.76rem;
		color: var(--ink-faint);
	}
	.foot a {
		display: inline-flex;
		align-items: center;
		gap: 0.3em;
		color: var(--gold);
		text-decoration: none;
	}
	.foot a:hover {
		text-decoration: underline;
	}
	.dark {
		margin: auto !important;
		max-width: 32rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		font-size: 1rem;
		color: var(--ink-dim);
	}
	.sentence {
		margin: 0.7rem 1.2rem 0.1rem !important;
		text-align: center;
		text-indent: 0;
		font-family: var(--font-elegant);
		font-size: 1.32rem;
		line-height: 1.5;
		word-spacing: 0.06em;
	}
	:global(html[lang='fa']) .sentence {
		font-size: 1.12rem;
	}
	.ph {
		border: 0;
		background: none;
		padding: 0 0.14em;
		margin: 0 -0.14em;
		font: inherit;
		color: var(--ink-ghost);
		cursor: pointer;
		border-radius: 0.2em;
		transition: color 0.4s var(--ease);
	}
	.ph.on {
		color: var(--ink-bright);
	}
	.ph.here {
		color: var(--gold-bright);
	}
	.plain {
		max-width: 38rem;
		min-height: 3.2em;
		margin: 0.2rem auto 0.8rem !important;
		padding: 0 1.2rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
		font-size: 0.96rem;
		line-height: 1.55;
		color: var(--ink-dim);
		opacity: 0;
		transition: opacity 0.8s var(--ease) 0.3s;
	}
	.plain.on {
		opacity: 1;
	}
	@container figure (max-width: 38rem) {
		.card {
			margin: 0.8rem 0.8rem 0.3rem;
			padding: 0.8rem 0.85rem;
			min-height: 15rem;
			gap: 0.8rem;
		}
		.sym {
			min-width: 3rem;
			height: 3rem;
			font-size: 1.15rem;
			padding: 0 0.4rem;
		}
		.mean {
			font-size: 0.95rem;
		}
		.sentence {
			margin-inline: 0.8rem !important;
			min-height: 3em;
			font-size: 1.2rem;
		}
		.plain {
			min-height: 6.2em;
			font-size: 0.93rem;
			padding: 0 1rem;
		}
	}
</style>
