<script lang="ts">
	// A key for every lock (from the eighth film): a street with six doors. Swap the two quantifiers, and it is somebody else who chooses first: the
	// lock and then its key, or a key and then every lock. What opens what, and what is true in which town, is in doors.ts.
	import { flip } from 'svelte/animate';
	import { asset } from '$app/paths';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { isFa, num, t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { HOLE_Y, LOCKS, doors, keysOf, opens, truth, type Order, type Town } from './doors';

	const street = $derived(doors());
	let order = $state<Order>('every-exists');
	let town = $state<Town>('own');
	const lockFirst = $derived(order === 'every-exists');
	const keys = $derived(keysOf(town));

	/** which locks are open (lit from behind) */
	let lit = $state<boolean[]>(Array(LOCKS).fill(false));
	/** the key on its way, and at which lock it is (-1: back in its place) */
	let held = $state<{ key: number; lock: number } | null>(null);
	/** the doors that have been asked about, and the keys that have been tried at every lock */
	let asked = $state<number[]>([]);
	let tried = $state<number[]>([]);
	/** somebody wanted to choose what is not to be chosen first */
	let wrong = $state(false);
	let busy = $state(false);

	const done = $derived(lockFirst ? asked.length === LOCKS : tried.includes(LOCKS) || tried.length === keys.length || (town === 'own' && tried.length === LOCKS));
	const isTrue = $derived(truth(order, town));

	let timer: ReturnType<typeof setTimeout> | undefined;
	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	function reset() {
		clearTimeout(timer);
		[lit, held, asked, tried, wrong, busy] = [Array(LOCKS).fill(false), null, [], [], false, false];
	}
	$effect(() => () => clearTimeout(timer));
	function change(o: Order) {
		order = o;
		reset();
	}

	/** the key of this door goes into its lock */
	function door(i: number) {
		if (busy) return;
		wrong = !lockFirst;
		if (wrong) return;
		held = { key: i, lock: i };
		if (!asked.includes(i)) asked = [...asked, i];
		timer = setTimeout(() => (lit[i] = true), calm() ? 0 : 620);
	}
	/** this key goes along the street, from lock to lock */
	function key(k: number, then?: () => void) {
		if (busy) return;
		wrong = lockFirst;
		if (wrong) return;
		busy = true;
		lit = Array(LOCKS).fill(false);
		const pace = then ? 210 : 430;
		const at = (l: number) => {
			if (l === LOCKS) {
				if (!tried.includes(k)) tried = [...tried, k];
				held = k === LOCKS ? { key: k, lock: LOCKS - 1 } : null;
				busy = false;
				then?.();
				return;
			}
			held = { key: k, lock: l };
			timer = setTimeout(() => {
				if (opens(k, l)) lit[l] = true;
				timer = setTimeout(() => at(l + 1), pace * 0.35);
			}, pace);
		};
		if (calm()) {
			lit = lit.map((_, l) => opens(k, l));
			if (!tried.includes(k)) tried = [...tried, k];
			busy = false;
			then?.();
		} else at(0);
	}
	function rest() {
		if (lockFirst) {
			const i = street.findIndex((_, j) => !asked.includes(j));
			if (i < 0) return;
			door(i);
			if (calm()) rest();
			else timer = setTimeout(() => ((lit[i] = true), rest()), 560);
		} else {
			const k = keys.find((x) => !tried.includes(x));
			if (k !== undefined && !done) key(k, rest);
		}
	}

	let W = $state(760);
	const narrow = $derived(W < 560);
	const s = $derived(W / 1600);
	const PIC = $derived(740 * s);
	const KEY = $derived(narrow ? 58 : 84);
	const ROW = $derived(KEY + (narrow ? 34 : 38));
	/** where a key hangs, or stands at a lock: the middle of it */
	function place(k: number) {
		if (held?.key === k) return [street[held.lock].hole * s, HOLE_Y * s + KEY / 2 - 4 * s];
		return [((k + 0.5) * W) / keys.length, PIC + 10 + KEY / 2];
	}

	const first = $derived(lockFirst ? t('First the lock, then the key.', 'اول قفل، بعد کلید.') : t('First the key, then every lock.', 'اول کلید، بعد همهٔ قفل‌ها.'));
	const says = $derived.by(() => {
		if (wrong)
			return lockFirst
				? t('In this sentence the lock comes first. Choose a door, and the key may wait for it.', 'در این جمله اول قفل می‌آید. یک در انتخاب کنید؛ کلید منتظر می‌ماند.')
				: t('In this sentence the key comes first. Choose one before you know which lock it will be.', 'در این جمله اول کلید می‌آید. پیش از آنکه بدانید کدام قفل است، یک کلید انتخاب کنید.');
		if (lockFirst) {
			if (!asked.length) return t('Somebody shows you a lock. Can you find a key for it? Choose a door.', 'کسی یک قفل نشانتان می‌دهد. کلیدش را پیدا می‌کنید؟ یک در انتخاب کنید.');
			if (done) return t('There was a key for each of the six locks. For each one it was another key, and that is allowed.', 'برای هر شش قفل کلیدی پیدا شد. برای هر کدام یک کلیدِ دیگر بود، و این اشکالی ندارد.');
			const n = street[asked[asked.length - 1]].name;
			return t(`You chose ${n}, and only then did I look for the key. It has to open this one lock, and no other.`, `شما ${n} را انتخاب کردید، و تازه بعد از آن دنبالِ کلید گشتیم. این کلید فقط باید همین قفل را باز کند.`);
		}
		if (busy && held) return t('This one key has to open every lock …', 'همین یک کلید باید همهٔ قفل‌ها را باز کند…');
		if (!tried.length) return t('Now you have to choose a key before anybody shows you a lock. Which one do you take?', 'حالا باید پیش از آنکه کسی قفلی نشانتان بدهد یک کلید انتخاب کنید. کدام را برمی‌دارید؟');
		const k = tried[tried.length - 1];
		if (k === LOCKS) return t('This one opens all six. One such key is enough. And in this town, there is of course also a key for each lock.', 'این یکی هر شش قفل را باز می‌کند. یک کلیدِ این‌طوری بس است. در این شهر البته هر قفل هم کلیدی دارد.');
		if (done) return t('Each of the six keys opens one lock and leaves five shut. In this town there is no key for all of them.', 'هر کدام از این شش کلید یک قفل را باز می‌کند و پنج تا بسته می‌مانند. در این شهر کلیدی که همه را باز کند وجود ندارد.');
		return t('It opens one lock, and five stay shut. So it wasn’t this one.', 'یک قفل را باز می‌کند و پنج تا بسته می‌مانند. پس این یکی نبود.');
	});
	const tiles = $derived(lockFirst ? ['every', 'exists'] : ['exists', 'every']);
</script>

<div class="dk" class:narrow>
	<div class="top">
		<div class="tiles">
			{#each tiles as x, i (x)}
				<span class="tile {x}" animate:flip={{ duration: 520 }}><small class="ui">{i ? t('then', 'بعد') : t('first', 'اول')}</small><span>{@html tex(x === 'every' ? '\\forall' : '\\exists')} {x === 'every' ? t('lock', 'قفل') : t('key', 'کلید')}</span></span>
			{/each}
			<Button variant="gold" onclick={() => change(lockFirst ? 'exists-every' : 'every-exists')}>{t('Swap them', 'جایشان را عوض کنید')}</Button>
		</div>
		<p class="sentence">
			{lockFirst ? t('For every lock there exists a key that opens it.', 'برای هر قفل کلیدی وجود دارد که بازش می‌کند.') : t('There exists a key that opens every lock.', 'کلیدی وجود دارد که هر قفلی را باز می‌کند.')}
			{#if done}<span class="tag ui" class:yes={isTrue}>{isTrue ? t('true', 'درست') : t('false', 'نادرست')}</span>{/if}
		</p>
	</div>

	<div class="stage" bind:clientWidth={W} style="height:{PIC + ROW}px">
		<img class="street" src={asset('/pictures/logic/doors.webp')} width="1600" height="740" alt={t('A street at night with six doors of different colours, each with a brass lock', 'خیابانی در شب با شش درِ رنگارنگ، هر کدام با یک قفلِ برنجی')} loading="lazy" decoding="async" />
		<svg viewBox="0 0 1600 740" style="height:{PIC}px" aria-hidden="true">
			<defs><radialGradient id="dk-glow"><stop offset="0" stop-color="#ffcf7c" stop-opacity="0.85" /><stop offset="0.3" stop-color="#ffb04a" stop-opacity="0.32" /><stop offset="1" stop-color="#ffb04a" stop-opacity="0" /></radialGradient></defs>
			{#each street as d, i (i)}
				<g class="light" class:on={lit[i]} transform="translate({d.hole} {HOLE_Y})"><circle r="92" fill="url(#dk-glow)" /><path d="M-3.4 -3A6.4 6.4 0 1 1 3.4 -3L5.6 11H-5.6Z" class="hole" /></g>
			{/each}
		</svg>
		{#each street as d, i (i)}
			<button type="button" class="door" style="left:{(d.x - 106) * s}px;top:{52 * s}px;width:{212 * s}px;height:{572 * s}px" aria-label={d.name} onclick={() => door(i)}></button>
		{/each}
		{#each keys as k (k)}
			{@const p = place(k)}
			{@const gone = held?.key === k}
			<button type="button" class="key" class:gone style="left:{p[0]}px;top:{p[1]}px;width:{Math.max(KEY * 0.42, Math.min(46, W / keys.length - 4))}px;height:{KEY}px" aria-label={k === LOCKS ? t('the master key', 'شاه‌کلید') : t(`the key of ${street[k].name}`, `کلیدِ ${street[k].name}`)} onclick={() => key(k)}>
				<img src={asset(`/pictures/logic/key-${k === LOCKS ? 'all' : 'one'}.webp`)} alt="" style="height:{KEY}px" draggable="false" decoding="async" />
			</button>
			<span class="under ui" style="left:{((k + 0.5) * W) / keys.length}px;top:{PIC + 14 + KEY}px"
				>{#if k < LOCKS}<i style="background:{street[k].tag}"></i>{/if}{#if !lockFirst && tried.includes(k)}<b dir={isFa() ? 'rtl' : 'ltr'} class:all={k === LOCKS}>{narrow ? t(`${k === LOCKS ? 6 : 1}/6`, `${num(k === LOCKS ? 6 : 1)} از ۶`) : t(`${k === LOCKS ? 6 : 1} of 6`, `${num(k === LOCKS ? 6 : 1)} از ۶`)}</b>{:else if k === LOCKS && !narrow}{t('master key', 'شاه‌کلید')}{/if}</span
			>
		{/each}
	</div>

	<div class="says" aria-live="polite"><p class="first">{first}</p><p>{says}</p></div>
	<Controls>
		<Segmented
			bind:value={() => town, (v) => ((town = v), reset())}
			label={t('Which town', 'کدام شهر')}
			options={[
				{ value: 'own', label: t('Every lock has its own key', 'هر قفل کلیدِ خودش را دارد') },
				{ value: 'master', label: t('And there is a master key', 'شاه‌کلید هم هست') }
			]}
		/>
		<Button onclick={rest} disabled={done || busy}>{lockFirst ? t('All the doors', 'همهٔ درها') : t('All the keys', 'همهٔ کلیدها')}</Button>
		<Button variant="subtle" onclick={reset} disabled={!asked.length && !tried.length && !wrong}>{t('Start again', 'از نو')}</Button>
	</Controls>
</div>

<style>
	.top {
		padding: 0.9rem 1.2rem 0.8rem;
	}
	.tiles {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.7rem;
	}
	.tile {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		min-width: 6.2rem;
		padding: 0.3rem 0.9rem 0.42rem;
		border-radius: 11px;
		border: 1px solid color-mix(in srgb, var(--c) 55%, transparent);
		background: color-mix(in srgb, var(--c) 11%, transparent);
		font-size: 1.2rem;
		line-height: 1.35;
		color: var(--ink-bright);
	}
	.tile.every {
		--c: var(--teal);
	}
	.tile.exists {
		--c: var(--violet);
	}
	.tile small {
		font-size: 0.68rem;
		color: var(--c);
	}
	.sentence {
		margin: 0.75rem 0 0 !important;
		text-align: center;
		text-indent: 0;
		font-family: var(--font-elegant);
		font-size: 1.6rem;
		line-height: 1.3;
		color: var(--ink-bright);
	}
	:global(html[lang='fa']) .sentence {
		font-family: var(--font-body);
		font-size: 1.3rem;
	}
	.tag {
		--c: var(--rose);
		margin-inline-start: 0.5rem;
		padding: 0.16rem 0.6rem 0.2rem;
		border-radius: 99px;
		border: 1px solid color-mix(in srgb, var(--c) 60%, transparent);
		background: color-mix(in srgb, var(--c) 14%, transparent);
		font-size: 0.76rem;
		font-weight: 600;
		vertical-align: 0.2em;
		color: var(--c);
	}
	.tag.yes {
		--c: var(--green);
	}
	.stage {
		position: relative;
		direction: ltr;
	}
	/* the street lies in the night, by day too: it is a picture */
	.street {
		display: block;
		width: 100%;
		height: auto;
		margin: 0;
		border-radius: 0;
	}
	.stage svg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		pointer-events: none;
	}
	/* same by day */
	.light {
		opacity: 0;
		transition: opacity 0.35s var(--ease);
		mix-blend-mode: screen;
	}
	.light.on {
		opacity: 1;
	}
	.hole {
		fill: #ffe9bb;
	}
	.door {
		position: absolute;
		padding: 0;
		border: 0;
		border-radius: 48% 48% 3px 3px / 18% 18% 2px 2px;
		background: transparent;
		cursor: pointer;
		transition: box-shadow 0.25s var(--ease);
		-webkit-tap-highlight-color: transparent;
	}
	.door:hover {
		box-shadow: inset 0 0 0 2px rgba(255, 214, 140, 0.55);
	}
	/* /same by day */
	.key {
		position: absolute;
		z-index: 2;
		display: grid;
		place-items: center;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		transform: translate(-50%, -50%);
		transition: left 0.42s var(--ease), top 0.42s var(--ease), opacity 0.4s var(--ease);
		-webkit-tap-highlight-color: transparent;
	}
	.key.gone {
		z-index: 3;
		pointer-events: none;
	}
	.key img {
		width: auto;
		max-width: none;
		margin: 0;
		border-radius: 0;
		transition: transform 0.25s var(--ease);
	}
	.key:hover img {
		transform: translateY(-3px);
	}
	.under {
		position: absolute;
		display: flex;
		align-items: center;
		gap: 0.3rem;
		height: 1rem;
		transform: translateX(-50%);
		font-size: 0.72rem;
		white-space: nowrap;
		color: var(--ink-faint);
	}
	.under i {
		flex: none;
		width: 0.62rem;
		height: 0.62rem;
		border-radius: 50%;
		box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.25);
	}
	.under b {
		font-weight: 600;
		color: var(--ink-dim);
	}
	.under b.all {
		color: var(--green);
	}
	.says {
		max-width: 39rem;
		min-height: 5.6rem;
		margin: 0.7rem auto 0.5rem;
		padding: 0 1.2rem;
		text-align: center;
	}
	.says p {
		margin: 0 0 0.25rem !important;
		text-indent: 0;
		text-wrap: balance;
		line-height: 1.5;
		color: var(--ink);
	}
	.says .first {
		font-weight: 600;
		color: var(--violet);
	}
	@container figure (max-width: 38rem) {
		.sentence {
			font-size: 1.28rem;
		}
		:global(html[lang='fa']) .sentence {
			font-size: 1.1rem;
		}
		.tile {
			min-width: 4.9rem;
			padding-inline: 0.5rem;
			font-size: 1.05rem;
		}
		.sentence {
			min-height: 3.5rem;
		}
		.under {
			height: auto;
			flex-direction: column;
			gap: 0.1rem;
		}
		.says {
			min-height: 8.6rem;
		}
	}
</style>
