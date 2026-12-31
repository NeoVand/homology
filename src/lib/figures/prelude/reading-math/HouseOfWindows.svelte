<script lang="ts">
	// The definition of homology as a house with nine windows (from the seventh film). Tap a window, and the light goes on: how to say it, what
	// kind of thing it is, who put it there. When all nine are lit, the reader can read the line aloud.
	import { asset } from '$app/paths';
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
	let row: HTMLElement;
	function key(e: KeyboardEvent, i: number) {
		const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
		if (!d) return;
		e.preventDefault();
		row.querySelectorAll<HTMLElement>('.window')[(i + d + 9) % 9].focus({ preventScroll: true });
	}

	// ── the picture: two stills of the film's house, taken by the same camera, one dark and one with all its lights. A window that is switched on
	// shows its own stripe of the second one. Lengths are those of the house, 1 is about one step: the street is at height 0, the wall 9.5 long.
	const [WIDE, HIGH] = [2000 / 169, 1100 / 169];
	const [BAY, HALF, SILL, SPRING, LEVEL] = [1.02, 0.325, 0.46, 1.27, 1.9];
	/** from the left and from the top of the picture */
	const X = (x: number) => WIDE / 2 + x;
	const Y = (y: number) => HIGH / 2 + LEVEL - y;
	const mid = (i: number) => X((i - 4) * BAY);

	let W = $state(760);
	const narrow = $derived(W < 560);
	const H = $derived(narrow ? 0.64 * W : Math.min(0.5 * W, 440));
	const end = $derived(many === 9);
	/** on a phone we walk along the house, from window to window, and step back again when all the lights are on */
	const near = $derived(narrow && at >= 0 && !end);
	/** how long one step is on the screen: when we see the whole house, and now */
	const far = $derived(narrow ? W / 10.15 : W / 11.1);
	const step = $derived(near ? 0.215 * W : far);
	const eye = $derived.by(() => {
		const half = W / step / 2;
		const x = near ? Math.min(WIDE - half, Math.max(half, mid(at))) : WIDE / 2;
		const y = near ? Y(1.1) : narrow ? HIGH / 2 : Y(1.88);
		return [W / 2 - x * step, H / 2 - y * step];
	});
	/** the outline of an opening with its round arch, a little outside its frame */
	const arch = (door: boolean) => {
		const [w, foot] = door ? [HALF + 0.06, 0.07] : [HALF + 0.03, SILL];
		return `M${-w} ${-foot}V${-SPRING}A${w} ${w} 0 0 1 ${w} ${-SPRING}V${-foot}Z`;
	};
</script>

<div class="house">
	<div
		class="view"
		bind:clientWidth={W}
		class:far={narrow && !near}
		style="height:{H}px"
		role="group"
		aria-label={t('A long stone house at night, with eight windows and a door; above each of them stands one symbol of the definition of homology', 'خانهٔ سنگیِ درازی در شب، با هشت پنجره و یک در؛ بالای هر کدام یکی از نشانه‌های تعریفِ همولوژی')}
	>
		<div class="scene" bind:this={row} style="font-size:{far}px;width:{WIDE}em;height:{HIGH}em;transform:translate({eye[0]}px,{eye[1]}px) scale({step / far})">
			<img src={asset('/pictures/house/dark.webp')} alt="" width="2000" height="1100" loading="lazy" decoding="async" />
			{#each rooms as _, i (i)}
				<img src={asset('/pictures/house/lit.webp')} alt="" width="2000" height="1100" loading="lazy" decoding="async" class="light" class:on={lit[i]} style="--a:{i ? mid(i) - BAY / 2 : 0.2}em;--b:{i < 8 ? mid(i) + BAY / 2 : WIDE - 0.2}em" />
			{/each}
			{#each rooms as r, i (i)}
				<button
					type="button"
					class="window"
					class:lit={lit[i]}
					class:weak={r.weak}
					class:here={at === i}
					style="left:{mid(i) - BAY / 2}em;top:{Y(2.36)}em;width:{BAY}em;height:2.4em"
					tabindex={at === i || (at < 0 && i === 0) ? 0 : -1}
					aria-pressed={lit[i]}
					aria-label={t(`window ${i + 1}: ${lit[i] ? r.say : 'dark'}`, `پنجرهٔ ${num(i + 1)}: ${lit[i] ? r.say : 'تاریک'}`)}
					onclick={() => enter(i)}
					onkeydown={(e) => key(e, i)}
				>
					<svg viewBox="{-BAY / 2} -2.36 {BAY} 2.4" aria-hidden="true"><path d={arch(i === 3)} /></svg>
					<span class="sign"><span class:small={i === 1}>{@html tex(r.tex)}</span></span>
					<span class="year" class:door={i === 3}>{num(r.year)}</span>
				</button>
			{/each}
		</div>
	</div>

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
	/* the house stands in the night, by day too: it is a picture in a frame */
	/* same by day */
	.view {
		position: relative;
		overflow: hidden;
		direction: ltr;
		margin: 0.9rem 1.2rem 0;
		border-radius: 10px;
		box-shadow: 0 0 0 1px rgba(216, 178, 110, 0.35), 0 14px 34px -18px rgba(0, 0, 0, 0.6);
		background: #080c18;
	}
	.scene {
		position: absolute;
		left: 0;
		top: 0;
		transform-origin: 0 0;
		transition: transform 0.9s cubic-bezier(0.45, 0.05, 0.2, 1);
	}
	.scene img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		margin: 0;
		border-radius: 0;
		user-select: none;
		pointer-events: none;
	}
	/* the stripe between the two pillars; its edges are soft, and where two of them meet, both are whole */
	.light {
		opacity: 0;
		transition: opacity 1s var(--ease);
		-webkit-mask-image: linear-gradient(90deg, transparent calc(var(--a) - 0.2em), #000 var(--a), #000 var(--b), transparent calc(var(--b) + 0.2em));
		mask-image: linear-gradient(90deg, transparent calc(var(--a) - 0.2em), #000 var(--a), #000 var(--b), transparent calc(var(--b) + 0.2em));
	}
	.light.on {
		opacity: 1;
	}
	.window {
		position: absolute;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		line-height: 1;
		color: #a3aed4;
		cursor: pointer;
		outline: none;
		-webkit-tap-highlight-color: transparent;
	}
	.window svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.window path {
		fill: none;
		stroke: #f3c46c;
		stroke-width: 0.022;
		opacity: 0;
		transition: opacity 0.25s var(--ease);
	}
	.window:hover path {
		opacity: 0.5;
	}
	.window:is(.here, :focus-visible) path {
		opacity: 1;
	}
	.sign,
	.year {
		position: absolute;
		inset-inline: 0;
		display: grid;
		place-items: center;
		white-space: nowrap;
	}
	/* the middle of the sign is 2.05 above the street */
	.sign {
		top: 0.03em;
		height: 0.56em;
		transition: color 0.6s var(--ease);
		text-shadow: 0 0 0.09em rgba(9, 15, 36, 0.95), 0 0 0.16em rgba(9, 15, 36, 0.9);
	}
	.sign > span {
		font-size: 0.42em;
	}
	.sign > .small {
		font-size: 0.5em;
	}
	.lit .sign {
		color: #f6cd80;
	}
	.lit.weak .sign {
		color: #d3b27c;
	}
	/* on the brass plate below the window; the year of the door stands on the brass above it */
	.year {
		font-family: var(--font-elegant);
		font-size: 0.175em;
		font-weight: 500;
		font-variant-numeric: lining-nums;
		top: 11.27em;
		height: 1em;
		color: #c79a4c;
		transition: color 0.6s var(--ease);
	}
	.year.door {
		top: 5.66em;
	}
	.lit .year {
		color: #ffd88e;
	}
	.far .year {
		opacity: 0;
	}
	/* /same by day */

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
		.view {
			margin: 0.7rem 0.7rem 0;
			border-radius: 8px;
		}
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
			min-height: 4.5em;
			font-size: 1.2rem;
		}
		.plain {
			min-height: 6.2em;
			font-size: 0.93rem;
			padding: 0 1rem;
		}
	}
</style>
