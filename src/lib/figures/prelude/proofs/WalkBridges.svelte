<script lang="ts">
	// Across the bridges of Königsberg (from the ninth film): choose where to begin, then tap bridges, and a line of light goes along the streets
	// and over them. In 1735 every walk gets stuck; today one can get over all five. The city is a picture of the film's model; what joins what is in
	// bridges.ts, where it lies in cityMap.ts.
	import { onMount, untrack } from 'svelte';
	import { asset } from '$app/paths';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { num, t } from '$lib/i18n';
	import { theme } from '$lib/theme';
	import { LANDS, across, bridgesOf, count, end, left, open, type Land, type Year } from './bridges';
	import { PICTURE, homeOf, landsOf, walkway, wetOf, type P2, type Way } from './cityMap';

	let year = $state<Year>('old');
	let start = $state<Land | null>(null);
	let over = $state<string[]>([]);
	let counts = $state(false);
	/** a kind word about something that doesn't work here; gone with the next step */
	let note = $state('');
	/** how many walks have got stuck, and how far the best of them came */
	let stuckWalks = $state(0);
	let best = $state(0);

	const bridges = $derived(bridgesOf[year]);
	const all = $derived(bridges.length);
	const walk = $derived(start ? { start, over } : null);
	const here = $derived(walk && end(year, walk));
	const ways = $derived(walk ? open(year, walk) : []);
	const rest = $derived(walk ? left(year, walk) : bridges);
	const done = $derived(!!walk && !rest.length);
	const stuck = $derived(!!walk && !ways.length && !done);

	// ── names ──
	const landName = (l: Land) => ({ N: t('the north bank', 'ساحلِ شمالی'), S: t('the south bank', 'ساحلِ جنوبی'), K: t('the cathedral island', 'جزیرهٔ کلیسا'), L: t('the eastern island', 'جزیرهٔ شرقی') })[l];
	const bridgeName = (id: string) =>
		({
			Kraemer: t('the Merchants’ Bridge', 'پلِ بازرگان‌ها'),
			Schmiede: t('the Blacksmiths’ Bridge', 'پلِ آهنگرها'),
			Gruene: t('the Green Bridge', 'پلِ سبز'),
			Koettel: t('the Köttel Bridge', 'پلِ کوتل'),
			Honig: t('the Honey Bridge', 'پلِ عسل'),
			Holz: t('the Wooden Bridge', 'پلِ چوبی'),
			Hohe: t('the High Bridge', 'پلِ بلند'),
			RoadN: t('the highway over the northern arm of the river', 'بزرگراه روی شاخهٔ شمالیِ رود'),
			RoadS: t('the highway over the southern arm of the river', 'بزرگراه روی شاخهٔ جنوبیِ رود')
		})[id]!;
	const word = (n: number) => t(['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][n], ['هیچ', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت'][n]);
	const Cap = (s: string) => s[0].toUpperCase() + s.slice(1);

	const says = $derived.by((): [string, string] => {
		if (!walk || !here)
			return [
				t('Where does your walk begin?', 'گردشتان از کجا شروع می‌شود؟'),
				t('Tap one of the four pieces of land. You may end wherever you like. Only, no bridge twice, and none left out.', 'روی یکی از چهار تکه خشکی بزنید. هر جا که خواستید می‌توانید تمامش کنید. فقط از هیچ پلی دو بار رد نشوید و هیچ پلی را هم جا نگذارید.')
			];
		const n = over.length;
		const got = t(`${Cap(word(n))} of ${word(all)}.`, `${word(n)} پل از ${word(all)} پل.`);
		if (done) return [t(`All ${word(all)}, and each of them once!`, `هر ${word(all)} پل، هر کدام فقط یک بار!`), t(`From ${landName(start!)} to ${landName(here)}: the only two places where the number of bridges is odd.`, `از ${landName(start!)} تا ${landName(here)}: فقط در همین دو جا تعدادِ پل‌ها فرد است.`)];
		if (stuck) {
			const more =
				year === 'old' && stuckWalks >= 3
					? t('This city has 372 different walks, and not one of them gets over more than six bridges.', 'در این شهر ۳۷۲ گردشِ مختلف هست و هیچ‌کدام از بیشتر از شش پل رد نمی‌شود.')
					: year === 'now' && count('now', start!) % 2 === 0
						? t('Try it again, and begin on one of the two islands.', 'دوباره امتحان کنید و این بار از یکی از دو جزیره شروع کنید.')
						: t('Take back a step, or begin somewhere else.', 'یک قدم برگردید، یا از جای دیگری شروع کنید.');
			return rest.length === 1
				? [`${got} ${t(`One is left, and you can’t get to it.`, 'یکی مانده است و راهی به آن ندارید.')}`, `${t(`It’s ${bridgeName(rest[0].id)}.`, `${bridgeName(rest[0].id)} ماند.`)} ${more}`]
				: [`${got} ${t(`${Cap(word(rest.length))} are left, and you can’t get to them.`, `${word(rest.length)} پل مانده است و راهی به آن‌ها ندارید.`)}`, more];
		}
		if (!n) return [t(`You’re on ${landName(here)}.`, `در ${landName(here)} ایستاده‌اید.`), t(`${Cap(word(ways.length))} bridges begin here. Tap the one that you want to cross.`, `${word(ways.length)} پل از اینجا شروع می‌شود. روی پلی که می‌خواهید از آن رد شوید بزنید.`)];
		return [
			`${got} ${t(`You’re on ${landName(here)} now.`, `حالا در ${landName(here)} هستید.`)}`,
			ways.length === 1 ? t('One bridge here is still unused.', 'اینجا یک پل مانده که از آن رد نشده‌اید.') : t(`${Cap(word(ways.length))} bridges here are still unused.`, `اینجا ${word(ways.length)} پل مانده که از آن‌ها رد نشده‌اید.`)
		];
	});
	const counted = $derived(
		year === 'old'
			? t('Three, three, three and five. All four are odd, but a walk has only one beginning and one end.', 'سه، سه، سه و پنج. هر چهار تا فردند، ولی هر گردش فقط یک شروع دارد و یک پایان.')
			: t('Two, two, three and three. Only two are odd: one for the beginning, one for the end.', 'دو، دو، سه و سه. فقط دو تا فردند: یکی برای شروع، یکی برای پایان.')
	);

	// ── what one can do ──
	function onLand(l: Land) {
		note = '';
		if (!start) {
			start = l;
			return;
		}
		if (l === here) return;
		if (!over.length) start = l;
		else note = t(`To get to ${landName(l)}, you have to cross a bridge.`, `برای رسیدن به ${landName(l)} باید از روی یک پل رد شوید.`);
	}
	function onBridge(id: string) {
		note = '';
		if (!walk || !here) return void (note = t('First choose where you begin: tap a piece of land.', 'اول جای شروع را انتخاب کنید: روی یکی از خشکی‌ها بزنید.'));
		if (over.includes(id)) return void (note = t('You have crossed this bridge already.', 'از این پل یک بار رد شده‌اید.'));
		const b = bridges.find((x) => x.id === id)!;
		if (!across(b, here)) return void (note = t(`You’re on ${landName(here)}, and this bridge doesn’t begin there.`, `شما در ${landName(here)} هستید و این پل از آنجا شروع نمی‌شود.`));
		over = [...over, id];
		best = Math.max(best, over.length);
		if (stuck) stuckWalks++;
	}
	function back() {
		note = '';
		if (over.length) over = over.slice(0, -1);
		else start = null;
	}
	function again() {
		note = '';
		[start, over] = [null, []];
	}
	function change(y: Year) {
		year = y;
		[best, stuckWalks] = [0, 0];
		again();
	}

	// ── the picture: on a narrow page only the part with the bridges ──
	let W = $state(830);
	const narrow = $derived(W < 560);
	const view = $derived(narrow ? [470, 130, 1100, 910] : [0, 0, ...PICTURE]);
	const k = $derived(W / view[2]);
	const H = $derived(view[3] * k);
	/** so many units of the picture are one pixel */
	const px = $derived(1 / k);
	const line = (P: P2[]) => 'M' + P.map((p) => p.join(' ')).join('L');
	const middle = (P: P2[]): P2 => {
		const i = (P.length - 1) / 2;
		const [a, b] = [P[Math.floor(i)], P[Math.ceil(i)]];
		return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
	};
	const markAt: Record<Land, P2> = { N: [1040, 205], S: [985, 850], K: [815, 436], L: [1480, 560] };
	/** the little number of a used bridge stands beside it, over the water */
	const beside = (id: string): P2 => {
		const [x, y] = middle(wetOf(id));
		const r = 11 * px;
		if (id === 'Schmiede') return [x - r - 20, y]; // (on the other side is the spire of the cathedral)
		return id === 'Honig' ? [x, y - r - 20] : [x + r + (id.startsWith('Road') ? 32 : 20), y];
	};

	// the right picture is fetched when the figure comes near, and the old one stays until the new one is there
	let near = $state(false);
	let shown = $state('');
	const wanted = $derived(`city-${year}-${theme.day ? 'day' : 'night'}`);
	let root: HTMLElement;
	onMount(() => {
		const eye = new IntersectionObserver(([e]) => e.isIntersecting && (near = true), { rootMargin: '500px' });
		eye.observe(root);
		return () => eye.disconnect();
	});
	$effect(() => {
		const name = wanted;
		if (!near || untrack(() => shown) === name) return;
		const img = new Image();
		let off = false;
		img.onload = () => !off && (shown = name);
		img.src = asset(`/pictures/proofs/${name}.webp`);
		return () => (off = true);
	});

	// ── the line of light ──
	let canvas: HTMLCanvasElement;
	let way: Way | null = null;
	let head = 0; // how far the light has come
	let speed = 0;
	let gone = 1; // 1: the line is there; on its way to 0: it goes out
	let raf = 0;
	let last = 0;
	let born = 0;
	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	const wake = () => {
		if (!raf) {
			last = 0;
			raf = requestAnimationFrame(frame);
		}
	};
	$effect(() => {
		const next = walk ? walkway(year, walk) : null;
		untrack(() => {
			if (next) {
				if (!way || !walk!.over.length) [way, head, speed, gone, born] = [next, way && next.length < head ? head : 0, 0, 1, performance.now()];
				// one step back: the old line stays until the light has gone back along it
				if (next.length >= head - 1 || calm()) way = next;
				else goal = next;
				if (next.length >= head - 1) goal = null;
				if (calm()) [head, goal] = [next.length, null];
			}
			wake();
		});
	});
	let goal: Way | null = null;
	$effect(() => {
		void [W, H, done];
		wake();
	});
	$effect(() => () => cancelAnimationFrame(raf));

	const mix = (a: number[], b: number[], x: number) => a.map((v, i) => v + (b[i] - v) * x);
	/** from copper at the beginning to pale gold where the light is */
	const hue = (x: number) => (x < 0.5 ? mix([226, 112, 58], [255, 186, 84], x * 2) : mix([255, 186, 84], [255, 232, 176], x * 2 - 1));
	const rgba = (c: number[], a: number) => `rgba(${c.map((v) => Math.round(v)).join(',')},${a.toFixed(3)})`;

	function frame(now: number) {
		raf = 0;
		const c = canvas?.getContext('2d');
		if (!c) return;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
		last = now;
		const still = calm();
		let busy = false;
		if (!walk && way) {
			gone = still ? 0 : Math.max(0, gone - dt / 0.35);
			if (!gone) way = goal = null;
			busy = true;
		}
		const target = (goal ?? way)?.length ?? 0;
		if (way && walk && Math.abs(target - head) > 0.5) {
			// it sets off softly and arrives softly, and hurries when it is far behind
			const far = target - head;
			const top = Math.sign(far) * Math.max(680, Math.abs(far) * 1.5);
			const brake = Math.sign(far) * Math.sqrt(2 * 2600 * Math.abs(far)) + 20 * Math.sign(far);
			const wish = Math.abs(brake) < Math.abs(top) ? brake : top;
			speed += Math.max(-3600 * dt, Math.min(3600 * dt, wish - speed));
			if (Math.sign(speed) === Math.sign(far) && Math.abs(speed) > Math.abs(brake)) speed = brake;
			head += Math.abs(speed * dt) > Math.abs(far) && Math.sign(speed) === Math.sign(far) ? far : speed * dt;
			busy = true;
		} else if (way && walk) {
			head = target;
			speed = 0;
			if (goal) [way, goal] = [goal, null];
		}
		const r = Math.min(window.devicePixelRatio || 1, 2.5);
		const [w, h] = [Math.round(W * r), Math.round(H * r)];
		if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
		c.setTransform(1, 0, 0, 1, 0, 0);
		c.clearRect(0, 0, w, h);
		if (way) {
			c.setTransform(k * r, 0, 0, k * r, -view[0] * k * r, -view[1] * k * r);
			draw(c, way, now / 1000, still);
			if (done && head >= target - 0.5 && !still) busy = true; // the whole line shimmers, quietly
			if (walk && !over.length && !still && now - born < 900) busy = true;
		}
		if (busy) raf = requestAnimationFrame(frame);
	}
	function draw(c: CanvasRenderingContext2D, q: Way, time: number, still: boolean) {
		const n = Math.max(1, Math.min(q.P.length - 1, Math.floor(head / 4)));
		const P = head > 4 ? [...q.P.slice(0, n + 1), q.at(head)] : [];
		const whole = done && !goal && head >= q.length - 0.5;
		c.lineCap = 'butt';
		c.lineJoin = 'round';
		c.globalAlpha = gone;
		// the colour goes with the distance from the beginning, so it changes slowly as the walk grows
		const long = Math.max(head, 900);
		const piece = 6;
		const stroke = (width: number, alpha: number, glow: boolean) => {
			c.lineWidth = width * px;
			for (let i = 0; i < P.length - 1; i += piece) {
				const x = (i * 4) / long;
				let col = hue(x);
				if (whole && !still) {
					// a light that runs along the line, again and again
					const d = ((i * 4) / q.length - time * 0.16) % 1;
					const e = Math.exp(-(((d < 0 ? d + 1 : d) - 0.5) ** 2) * 160);
					col = mix(col, [255, 250, 232], e * 0.85);
				}
				c.strokeStyle = rgba(col, alpha);
				c.beginPath();
				const e = Math.min(P.length - 1, i + piece);
				c.moveTo(...P[i]);
				for (let j = i + 1; j <= e; j++) c.lineTo(...P[j]);
				// (a hair further, so that no seam shows between two colours)
				if (!glow && e < P.length - 1) c.lineTo(P[e][0] + (P[e + 1][0] - P[e][0]) * 0.3, P[e][1] + (P[e + 1][1] - P[e][1]) * 0.3);
				c.stroke();
			}
		};
		if (P.length > 1) {
			c.globalCompositeOperation = 'source-over';
			stroke(narrow ? 5 : 6, 0.34, false); // (a dark street under the light, so that it is seen on pale roofs too)
			c.globalCompositeOperation = 'lighter';
			stroke(narrow ? 9 : 12, 0.1, true);
			c.globalCompositeOperation = 'source-over';
			stroke(narrow ? 1.9 : 2.3, 1, false);
		}
		if (!walk && !over.length && gone < 1 && !P.length) return;
		const at = q.at(head);
		const pulse = still ? 1 : 1 + 0.25 * Math.exp(-(performance.now() - born) / 260);
		c.globalCompositeOperation = 'lighter';
		const R = (narrow ? 15 : 20) * px * pulse;
		const g = c.createRadialGradient(at[0], at[1], 0, at[0], at[1], R);
		g.addColorStop(0, 'rgba(255,214,140,0.95)');
		g.addColorStop(0.28, 'rgba(255,176,80,0.42)');
		g.addColorStop(1, 'rgba(255,160,60,0)');
		c.fillStyle = g;
		c.beginPath();
		c.arc(at[0], at[1], R, 0, 7);
		c.fill();
		c.globalCompositeOperation = 'source-over';
		c.fillStyle = '#fff6dc';
		c.beginPath();
		c.arc(at[0], at[1], (narrow ? 3 : 3.6) * px * pulse, 0, 7);
		c.fill();
	}
	const press = (act: () => void) => (e: KeyboardEvent) => {
		if (e.key !== 'Enter' && e.key !== ' ') return;
		e.preventDefault();
		act();
	};
</script>

<div class="wb" class:narrow bind:this={root}>
	<div class="stage" bind:clientWidth={W} style="height:{H}px">
		{#if shown}
			{#key shown}
				<img src={asset(`/pictures/proofs/${shown}.webp`)} width="2000" height="1178" alt="" draggable="false" decoding="async" style="width:{PICTURE[0] * k}px;height:{PICTURE[1] * k}px;left:{-view[0] * k}px;top:{-view[1] * k}px" />
			{/key}
		{/if}
		<svg class:waiting={!shown} viewBox={view.join(' ')} role="group" aria-label={t('A model of the city seen from above: a river with two islands, and the bridges between the islands and the banks', 'مدلی از شهر که از بالا دیده می‌شود: رودی با دو جزیره، و پل‌هایی بینِ جزیره‌ها و دو ساحل')}>
			{#each LANDS as l (l)}
				<path
					d="{line(landsOf[l])}Z"
					class="land"
					class:choose={!start}
					class:here={here === l && !over.length}
					class:ends={done && (l === start || l === here)}
					style="stroke-width:{1.6 * px}"
					role="button"
					tabindex="0"
					aria-label={start && here === l ? t(`${landName(l)}: you are here`, `${landName(l)}: شما اینجا هستید`) : start ? landName(l) : t(`Begin on ${landName(l)}`, `شروع از ${landName(l)}`)}
					onclick={() => onLand(l)}
					onkeydown={press(() => onLand(l))}
				/>
			{/each}
			{#each bridges as b (b.id)}
				{@const d = line(wetOf(b.id))}
				{@const wide = b.id.startsWith('Road') ? 46 : 26}
				{@const ready = ways.includes(b)}
				{@const missed = (stuck || done) && rest.includes(b)}
				<g class="bridge" class:ready class:missed class:used={over.includes(b.id)}>
					<path {d} class="halo" style="stroke-width:{wide + 13 * px}" />
					<path {d} class="deck" style="stroke-width:{wide}" />
					<path
						{d}
						class="hit"
						style="stroke-width:{Math.max(wide + 30, 38 * px)}"
						role="button"
						tabindex="0"
						aria-label={`${bridgeName(b.id)}${t(`, between ${landName(b.a)} and ${landName(b.b)}`, `، بینِ ${landName(b.a)} و ${landName(b.b)}`)}${over.includes(b.id) ? t(', crossed', '، رد شده‌اید') : ready ? t(', you can cross it now', '، حالا می‌توانید از آن رد شوید') : ''}`}
						onclick={() => onBridge(b.id)}
						onkeydown={press(() => onBridge(b.id))}
					/>
				</g>
			{/each}
		</svg>
		<canvas bind:this={canvas} style="width:{W}px;height:{H}px" aria-hidden="true"></canvas>
		<svg viewBox={view.join(' ')} class="marks" aria-hidden="true">
			{#each over as id, i (id)}
				{@const [x, y] = beside(id)}
				<g class="order" transform="translate({x} {y})"><circle r={9.5 * px} style="stroke-width:{px}" /><text dy="0.355em" style="font-size:{12 * px}px">{num(i + 1)}</text></g>
			{/each}
			{#if counts}
				{#each LANDS as l (l)}
					{@const n = count(year, l)}
					<g class="count" class:odd={n % 2} transform="translate({markAt[l].join(' ')})"><circle r={17 * px} style="stroke-width:{1.5 * px}" /><text dy="0.34em" style="font-size:{22 * px}px">{num(n)}</text></g>
				{/each}
			{/if}
		</svg>
	</div>

	<div class="says" aria-live="polite">
		<p class="first" class:stuck class:done>{says[0]}</p>
		<p>{note || says[1]}</p>
		{#if counts}<p class="counted">{counted}</p>{/if}
	</div>
	<Controls>
		<Segmented
			bind:value={() => year, change}
			label={t('Which city', 'کدام شهر')}
			options={[
				{ value: 'old', label: num(1735) },
				{ value: 'now', label: t('Today', 'امروز') }
			]}
		/>
		<Button onclick={back} disabled={!start}>{t('One step back', 'یک قدم عقب')}</Button>
		<Button onclick={again} disabled={!start}>{t('Start again', 'از نو')}</Button>
		<Toggle bind:checked={counts} label={t('Count the bridges', 'شمردنِ پل‌ها')} />
		<span class="tally ui"
			><span class="pips" aria-hidden="true">{#each bridges as b, i (b.id)}<i class:on={i < over.length}></i>{/each}</span>{#if best}{t(`best so far: ${best}`, `بهترین تا حالا: ${num(best)}`)}{:else}{t(`${all} bridges`, `${num(all)} پل`)}{/if}</span
		>
	</Controls>
</div>

<style>
	.stage {
		position: relative;
		direction: ltr;
		overflow: hidden;
		margin-top: 0.6rem;
		user-select: none;
	}
	.stage img {
		position: absolute;
		max-width: none;
		margin: 0;
		border-radius: 0;
		animation: come 0.6s var(--ease);
	}
	@keyframes come {
		from {
			opacity: 0;
		}
	}
	.stage svg,
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	canvas,
	.marks {
		pointer-events: none;
	}
	.waiting {
		opacity: 0;
	}
	/* same by day */
	.land,
	.hit {
		outline: none;
		-webkit-tap-highlight-color: transparent;
	}
	.land {
		fill: rgba(255, 214, 140, 0);
		stroke: rgba(255, 220, 158, 0);
		stroke-linejoin: round;
		transition:
			fill 0.35s,
			stroke 0.35s;
	}
	.land.choose {
		cursor: pointer;
		stroke: rgba(255, 220, 158, 0.55);
	}
	.land.choose:hover,
	.land.here {
		fill: rgba(255, 214, 140, 0.13);
		stroke: rgba(255, 224, 168, 0.9);
	}
	.land.ends {
		fill: rgba(255, 206, 120, 0.15);
		stroke: rgba(255, 224, 168, 0.95);
	}
	.land:focus-visible {
		stroke: #fff3d2;
		fill: rgba(255, 214, 140, 0.16);
	}
	.halo,
	.deck {
		fill: none;
		stroke: rgba(255, 226, 170, 0);
		pointer-events: none;
		transition: stroke 0.35s;
	}
	.hit {
		fill: none;
		stroke: transparent;
		pointer-events: stroke;
	}
	.ready .hit {
		cursor: pointer;
	}
	.halo {
		filter: blur(4px);
	}
	.ready .halo {
		stroke: rgba(255, 214, 140, 0.62);
		animation: breathe 2.4s ease-in-out infinite;
	}
	.ready .deck {
		stroke: rgba(255, 228, 176, 0.2);
	}
	.ready:hover .deck {
		stroke: rgba(255, 238, 200, 0.55);
	}
	.bridge:has(.hit:focus-visible) .halo {
		stroke: #fff3d2;
	}
	.used .deck {
		stroke: rgba(255, 176, 70, 0.3);
	}
	.missed .halo {
		stroke: rgba(255, 110, 160, 0.55);
	}
	.missed .deck {
		stroke: rgba(255, 150, 190, 0.24);
	}
	@keyframes breathe {
		50% {
			stroke: rgba(255, 214, 140, 0.25);
		}
	}
	.order circle {
		fill: rgba(8, 12, 28, 0.86);
		stroke: rgba(255, 206, 128, 0.85);
	}
	.order text {
		fill: #ffe3ac;
		font-weight: 600;
	}
	.marks text {
		font-family: var(--font-ui);
		text-anchor: middle;
	}
	.count circle {
		fill: rgba(8, 12, 28, 0.9);
		stroke: #7fe0d9;
	}
	.count text {
		fill: #a5efe9;
		font-weight: 600;
	}
	.count.odd circle {
		stroke: #ff9cc2;
	}
	.count.odd text {
		fill: #ffc1d8;
	}
	/* /same by day */
	.says {
		max-width: 42rem;
		min-height: 6.9rem;
		margin: 0.8rem auto 0.7rem;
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
		font-size: 1.1rem;
		font-weight: 600;
		color: var(--ink-bright);
	}
	.says .first.stuck {
		color: var(--rose);
	}
	.says .first.done {
		color: var(--gold-bright);
	}
	.says .counted {
		font-size: 0.95rem;
		color: var(--ink-dim);
	}
	.tally {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		margin-inline-start: auto;
		font-size: 0.76rem;
		color: var(--ink-faint);
	}
	.pips {
		display: inline-flex;
		gap: 0.28rem;
	}
	.pips i {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		border: 1px solid var(--gold);
		transition: background 0.4s;
	}
	.pips i.on {
		background: var(--gold-bright);
	}
	@media (prefers-reduced-motion: reduce) {
		.ready .halo {
			animation: none;
		}
	}
	@container figure (max-width: 38rem) {
		.says {
			min-height: 8.6rem;
			padding: 0 1rem;
		}
		.tally {
			margin-inline-start: 0;
		}
	}
</style>
