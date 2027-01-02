<script lang="ts">
	// Euclid's machine (from the ninth film): the reader makes a list of primes, turns the crank, and gets a prime that is not on it. The product
	// is laid in rows as long as any number of the list, and one stone is always left over. The arithmetic is in euclid.ts, the machine in
	// $lib/three/euclid-machine.
	import { onMount, tick } from 'svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { num, t } from '$lib/i18n';
	import { Follow, clamp, ease, lerp } from '$lib/three/motion';
	import type { Tile } from '$lib/three/euclid-machine';
	import { SMALL, TABLE, fits, isPrime, layRows, numbersIn, product, showable, smallest, smallestPrime, spaced } from './euclid';

	let list = $state<bigint[]>([2n, 3n, 5n]);
	/** the tiles that do not lie ready: typed by the reader, or found by the machine */
	let more = $state<bigint[]>([]);
	/** making the list; the crank turns; the result lies on the table */
	let phase = $state<'list' | 'run' | 'done'>('list');
	let found = $state<{ list: bigint[]; all: bigint; n: bigint; q: bigint } | null>(null);
	/** which number of the list the rows are as long as */
	let row = $state<bigint | null>(null);
	let typed = $state('');
	let note = $state('');
	/** how far the calculation has come: the product, the one, the answer */
	let told = $state(0);

	const tiles = $derived([...SMALL, ...more]);
	const sorted = $derived([...(found?.list ?? list)].sort((a, b) => (a < b ? -1 : 1)));
	const long = $derived(String(product(list)).length > 13);
	const stones = $derived(!!found && showable(found.list));

	const TeXn = (n: bigint) => spaced(n, '\\,');
	/** for a sentence: in the digits of the edition, and always in one piece */
	const say = (n: bigint) => `\u2066${num(spaced(n))}\u2069`;
	const factors = $derived.by(() => {
		const l = sorted.map(TeXn);
		return !l.length ? '1' : l.length > 7 ? [...l.slice(0, 3), '\\cdots', l[l.length - 1]].join('\\cdot ').replace('\\cdot \\cdots\\cdot ', '\\cdots ') : l.join('\\cdot ');
	});

	const says = $derived.by((): [string, string] => {
		if (phase === 'run') return [t('The machine is working.', 'ماشین کار می‌کند.'), t('It multiplies all your numbers, and then it adds one.', 'همهٔ عددهایتان را در هم ضرب می‌کند و بعد یکی اضافه می‌کند.')];
		if (phase === 'done' && found) {
			const { n, q, list: l } = found;
			const first = !l.length
				? t('You have put nothing in, and it still works: 1 + 1 is 2.', 'هیچ چیز در ماشین نگذاشتید و باز هم کار کرد: ۱ + ۱ می‌شود ۲.')
				: q === n
					? t(`${say(n)} is a prime itself, and it isn’t on your list.`, `${say(n)} خودش عددِ اول است و در فهرستِ شما نیست.`)
					: t(`${say(n)} isn’t a prime. But ${say(q)} is, and it goes into it exactly.`, `${say(n)} عددِ اول نیست. ولی ${say(q)} عددِ اول است و آن را عاد می‌کند.`);
			const second = !l.length
				? t('An empty list is a list, too, and two is a prime that isn’t on it.', 'فهرستِ خالی هم فهرست است، و ۲ عددِ اولی است که در آن نیست.')
				: q === n
					? t('Every number on your list leaves one stone over. Try each of them.', 'با هر عددِ فهرستتان یک سنگ اضافه می‌ماند. همه را امتحان کنید.')
					: t(`Your primes all leave one over, so ${say(q)} can’t be one of them.`, `عددهای اولِ شما همه یکی اضافه می‌آورند، پس ${say(q)} نمی‌تواند یکی از آن‌ها باشد.`);
			return [first, second];
		}
		if (!list.length) return [t('Your list is empty.', 'فهرستتان خالی است.'), t('That’s allowed. Tap some primes, or turn the crank and see what happens.', 'اشکالی ندارد. روی چند عددِ اول بزنید، یا همین‌طوری دسته را بچرخانید و ببینید چه می‌شود.')];
		return [t('This is your list of primes. Make it as you like.', 'این فهرستِ عددهای اولِ شماست. هر طور می‌خواهید درستش کنید.'), t('Then turn the crank. You’ll get a prime that isn’t on it.', 'بعد دسته را بچرخانید. عددِ اولی می‌گیرید که در آن نیست.')];
	});

	// ── the list ──
	const full = () => t('The machine has room for a product of 24 digits, and with this number it would be longer. Euclid’s reason has no such limit.', 'در این ماشین حاصل‌ضربی با حداکثر ۲۴ رقم جا می‌شود و با این عدد از آن بیشتر می‌شود. دلیلِ اقلیدس چنین محدودیتی ندارد.');
	function back() {
		if (phase === 'done') {
			phase = 'list';
			[found, row, told] = [null, null, 0];
			api?.clear();
		}
	}
	function toggle(p: bigint) {
		if (phase === 'run') return;
		note = '';
		back();
		if (list.includes(p)) list = list.filter((x) => x !== p);
		else if (fits([...list, p])) list = [...list, p];
		else note = full();
	}
	function put(e: Event) {
		e.preventDefault();
		if (phase === 'run') return;
		note = '';
		const all = numbersIn(typed);
		if (!all.length) return void (note = t('Type a number, for instance 101.', 'یک عدد بنویسید، مثلاً ۱۰۱.'));
		for (const s of all) {
			if (s.length > 12) {
				note = t('That one is too long for a tile. Twelve digits are enough for today.', 'این عدد برای یک کاشی زیادی بلند است. دوازده رقم برای امروز بس است.');
				return;
			}
			const n = BigInt(s);
			if (n < 2n) {
				note = t('A prime has to be bigger than one.', 'عددِ اول باید از یک بزرگ‌تر باشد.');
				return;
			}
			if (!isPrime(n)) {
				const q = smallest(n);
				note = t(`${say(n)} isn’t a prime. It’s ${say(q)} times ${say(n / q)}.`, `${say(n)} عددِ اول نیست. ${say(q)} ضرب در ${say(n / q)} است.`);
				return;
			}
			if (list.includes(n)) {
				note = t(`${say(n)} is on your list already.`, `${say(n)} از قبل در فهرستتان هست.`);
				continue;
			}
			if (!fits([...list, n])) return void (note = full());
			back();
			if (!tiles.includes(n)) more = [...more, n];
			list = [...list, n];
		}
		typed = '';
	}
	function empty() {
		note = '';
		back();
		[list, more] = [[], []];
	}

	// ── the machine ──
	interface Api {
		/** the tiles in the rack */
		rack(l: bigint[]): void;
		start(): void;
		/** the result comes out: laid in rows, or as one tile when there is too much of it */
		out(all: bigint, rows: bigint | null, q: bigint): void;
		lay(all: bigint, rows: bigint): void;
		clear(): void;
		/** the golden tile goes back into the funnel */
		home(then: () => void): void;
	}
	let api: Api | null = null;
	let raf = 0;
	let timers: ReturnType<typeof setTimeout>[] = [];
	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	const later = (f: () => void, ms: number) => timers.push(setTimeout(f, calm() ? 0 : ms));
	onMount(() => () => {
		cancelAnimationFrame(raf);
		timers.forEach(clearTimeout);
	});
	$effect(() => {
		const l = [...list];
		api?.rack(l);
	});

	function go() {
		if (phase !== 'list') return;
		note = '';
		phase = 'run';
		told = 0;
		const l = [...list];
		const all = product(l);
		const n = all + 1n;
		api?.start();
		later(() => (told = Math.max(told, 1)), 700);
		later(() => (told = Math.max(told, 2)), 1500);
		// the search goes on in slices of a few milliseconds, while the crank turns
		const search = smallestPrime(n);
		const began = performance.now();
		const slice = () => {
			const end = performance.now() + 9;
			let r = search.next();
			while (!r.done && performance.now() < end) r = search.next();
			if (!r.done) return void (raf = requestAnimationFrame(slice));
			const q = r.value;
			later(
				() => {
					found = { list: l, all, n, q };
					row = showable(l) && l.length ? [...l].sort((a, b) => (a < b ? -1 : 1))[0] : (l[0] ?? null);
					told = 3;
					phase = 'done';
					api?.out(all, showable(l) ? (row ?? 1n) : null, q);
				},
				Math.max(0, 2300 - (performance.now() - began))
			);
		};
		found = { list: l, all, n, q: 0n };
		slice();
	}
	function choose(p: bigint) {
		row = p;
		if (found && stones) api?.lay(found.all, p);
	}
	async function again() {
		if (!found || phase !== 'done') return;
		const q = found.q;
		if (!fits([...list, q])) return void (note = full());
		const next = () => {
			if (!tiles.includes(q)) more = [...more, q];
			list = [...list, q];
			[found, row, told, phase] = [null, null, 0, 'list'];
			later(go, 900);
		};
		if (api) api.home(next);
		else next();
		await tick();
	}

	let W = $state(800);
	const narrow = $derived(W < 620);
	const height = $derived(narrow ? 300 : 410);

	async function setup(ctx: SceneContext) {
		const { THREE, scene, camera, reducedMotion, invalidate } = ctx;
		const [{ Machine, PLACE, Stones, Tile, numerals }, { lamps, pattern }, { turnable, Touch }] = await Promise.all([import('$lib/three/euclid-machine'), import('$lib/three/real'), import('$lib/three/touch')]);
		const [walnut, slate] = await Promise.all([pattern('walnut'), pattern('slate'), numerals()]);
		const light = lamps(ctx, 6.4, { shadow: 2048 });
		const world = new THREE.Group();
		scene.add(world);
		const machine = await Machine.make({ walnut, slate });
		world.add(machine.g);
		const stone = new Stones(482, world);

		// ── the camera: the whole machine, or nearer to where something happens ──
		interface Shot {
			up: number;
			side: number;
			x: number;
			y: number;
			w: number;
			h: number;
		}
		const shots = (): Record<'list' | 'done', Shot> =>
			narrow
				? { list: { up: 20, side: -12, x: -2.25, y: 1.45, w: 6.5, h: 5 }, done: { up: 44, side: 0, x: 2.72, y: 0.35, w: 5.45, h: 4.2 } }
				: { list: { up: 21, side: -15, x: -0.1, y: 1.32, w: 11.4, h: 5.7 }, done: { up: 37, side: -5, x: 0.1, y: 1.12, w: 11.1, h: 5.7 } };
		const eye = { up: new Follow(0, 3.4), side: new Follow(0, 3.4), x: new Follow(0, 3.4), y: new Follow(0, 3.4), w: new Follow(0, 3.4), h: new Follow(0, 3.4) };
		const keys = Object.keys(eye) as (keyof Shot)[];
		let shot: 'list' | 'done' = phase === 'done' ? 'done' : 'list';
		for (const k of keys) eye[k].put(shots()[shot][k]);
		const hand = turnable(ctx, { side: 0, up: 0, reach: 0.55, low: -0.16, high: 0.34 });
		ctx.canvas.style.cursor = 'grab';
		const look = () => {
			const half = Math.tan((camera.fov * Math.PI) / 360);
			const d = Math.max(eye.w.x / 2 / (half * camera.aspect), eye.h.x / 2 / half);
			const [a, b] = [(eye.up.x * Math.PI) / 180 + hand.up, (eye.side.x * Math.PI) / 180 - hand.side];
			camera.position.set(eye.x.x + d * Math.cos(a) * Math.sin(b), eye.y.x + d * Math.sin(a), d * Math.cos(a) * Math.cos(b));
			camera.lookAt(eye.x.x, eye.y.x, 0);
			camera.near = Math.max(1, d - 8);
			camera.far = d + 14;
			camera.updateProjectionMatrix();
			camera.updateMatrixWorld();
		};

		// ── the tiles in the rack ──
		interface Held {
			p: bigint;
			tile: Tile;
			/** falling in (0 to 1), and going away */
			t: number;
			gone: number;
			z: Follow;
		}
		let held: Held[] = [];
		const R = PLACE.rack;
		const slots = () => {
			const here = held.filter((h) => !h.gone);
			const step = Math.min(0.17, 2.2 / Math.max(1, here.length));
			return new Map(here.map((h, i) => [h, R.front - 0.06 - i * step]));
		};
		function rack(l: bigint[], now = false) {
			for (const h of held) if (!h.gone && !l.includes(h.p)) h.gone = 1e-3;
			for (const p of l)
				if (!held.some((h) => !h.gone && h.p === p)) {
					const tile = new Tile(spaced(p), { h: 0.78, most: 0.82 });
					world.add(tile);
					held.push({ p, tile, t: now || reducedMotion ? 1 : 0, gone: 0, z: new Follow(0, 8) });
				}
			const s = slots();
			for (const h of held) if (now || (!h.t && s.has(h))) h.z.put(now ? s.get(h)! : -0.95);
			invalidate();
		}
		rack(list, true);

		// ── the result on the table ──
		const X = 0.8;
		const Z = -1.42;
		interface Spot {
			x: number;
			z: number;
			a: number;
		}
		let from: Spot[] = [];
		let to: Spot[] = [];
		let one: [Spot, Spot] | null = null;
		let clock = 9;
		let fresh = true; // the stones come out of the machine; otherwise they only change places
		let leave = 0;
		let slab: Tile | null = null;
		let prize: Tile | null = null;
		let prizeAt = 0;
		let homeward: { t: number; then: () => void } | null = null;
		const spots = (all: number, rows: number): [Spot[], Spot] => {
			const l = layRows(all, rows, TABLE.wide, TABLE.deep, TABLE.most);
			const a = l.pitch * 0.84;
			return [l.at.map(([x, z]) => ({ x: X + x, z: Z + z, a })), { x: X + l.one[0], z: Z + l.one[1], a }];
		};
		function out(all: bigint, rows: bigint | null, q: bigint, now = false) {
			shot = 'done';
			wipe();
			const door: Spot = { x: PLACE.door.x, z: 0, a: 0.05 };
			if (rows !== null) {
				const [l, o] = spots(Number(all), Number(rows));
				[to, one] = [l, [door, o]];
				from = l.map(() => door);
			} else {
				slab = new Tile(spaced(all), { h: 0.6, most: 2.35 });
				world.add(slab);
				one = [door, { x: X + 0.14 + slab.w + 0.34, z: 0.42, a: 0.27 }];
			}
			fresh = true;
			clock = now || reducedMotion ? 99 : 0;
			prize = new Tile(spaced(q), { h: 0.72, most: 1.9, gold: true });
			world.add(prize);
			prizeAt = now || reducedMotion ? 99 : 0;
			turning = 0;
			invalidate();
		}
		function wipe() {
			slab?.free();
			prize?.free();
			[slab, prize, from, to, one, leave] = [null, null, [], [], null, 0];
			stone.done(0);
			stone.one(0, 0, 0, 0);
		}
		let turning = 0; // how fast the crank is wanted
		let speed = 0;
		let angle = 0.14;

		api = {
			rack: (l) => rack(l),
			start() {
				shot = 'list';
				leave = one ? 1e-3 : 0;
				turning = 0.95;
				invalidate();
			},
			out,
			lay(all, rows) {
				const [l, o] = spots(Number(all), Number(rows));
				const k = flight();
				from = to.map((s, i) => now_(i, k));
				[one, to] = [[oneNow(k), o], l];
				fresh = false;
				clock = reducedMotion ? 99 : 0;
				invalidate();
			},
			clear() {
				shot = 'list';
				if (one) leave = reducedMotion ? 1 : 1e-3;
				invalidate();
			},
			home(then) {
				if (!prize || reducedMotion) {
					wipe();
					then();
					return;
				}
				homeward = { t: 0, then };
				shot = 'list';
				invalidate();
			}
		};
		/** the time of the flight; stone i is on its way from wait(i) on */
		const flight = () => clock;
		const wait = (i: number) => (fresh ? 0.15 + (1.1 * i) / Math.max(24, to.length) : (0.35 * i) / Math.max(1, to.length));
		const LONG = 0.62;
		const mix = (a: Spot, b: Spot, k: number): Spot => ({ x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k), a: lerp(a.a, b.a, k) });
		const now_ = (i: number, t_: number) => mix(from[i], to[i], ease((t_ - wait(i)) / LONG));
		const oneLate = () => (fresh ? (to.length ? 1.55 : 0.75) : 0.2);
		const oneNow = (t_: number) => mix(one![0], one![1], ease((t_ - oneLate()) / LONG));
		const hop = (x: number) => Math.sin(Math.PI * clamp(x));

		if (phase === 'done' && found) out(found.all, stones ? row : null, found.q, true);

		const grip = new Touch(ctx, { label: t('Turn the crank', 'دسته را بچرخانید'), press: () => (phase === 'done' ? again() : go()), round: true });
		const knob = new THREE.Vector3(0.9, 2.95, 0);

		function update(_: number, dt: number) {
			let busy = hand.held;
			const s = shots()[shot];
			for (const k of keys) busy = eye[k].step(s[k], dt, reducedMotion) || busy;
			look();
			// the crank gets going and runs out softly
			if (turning || speed) {
				speed += (turning - speed) * (1 - Math.exp(-4.5 * dt));
				if (!turning && speed < 0.03) speed = 0;
				angle += speed * dt;
				if (!reducedMotion) machine.turn(angle);
				busy = true;
			} else if (phase === 'list' && grip.hot) {
				angle += 0.06 * dt;
				machine.turn(angle);
				busy = true;
			}
			// tiles: through the funnel into the rack, and then forward to their place
			const places = slots();
			for (const h of [...held]) {
				if (h.gone) {
					h.gone = reducedMotion ? 1 : h.gone + dt / 0.3;
					h.tile.scale.setScalar(Math.max(0.001, 1 - ease(h.gone)));
					h.tile.position.y = R.y + 0.5 * ease(h.gone);
					busy = true;
					if (h.gone >= 1) {
						h.tile.free();
						held = held.filter((x) => x !== h);
					}
					continue;
				}
				if (h.t < 1) {
					h.t = Math.min(1, h.t + dt / 0.85);
					busy = true;
				}
				const fall = clamp(h.t / 0.55);
				const y = h.t < 0.55 ? lerp(5.4, PLACE.funnel.y - 1.5, fall * fall) : R.y;
				// (it is out of sight in the neck of the funnel)
				const size = h.t < 0.55 ? 1 - 0.55 * ease((fall - 0.62) / 0.38) : 1;
				if (h.t >= 0.55) busy = h.z.step(places.get(h)!, dt, reducedMotion) || busy;
				h.tile.position.set(R.x, y, h.t < 0.55 ? PLACE.funnel.z : h.z.x);
				h.tile.rotation.x = h.t < 0.55 ? 0 : -0.12;
				h.tile.scale.setScalar(size);
				h.tile.visible = !(h.t > 0.5 && h.t < 0.56);
			}
			// stones
			if (one && !homeward) {
				if (leave) {
					leave = Math.min(1, leave + dt / 0.35);
					busy = true;
				} else if (clock < 4) {
					clock += dt;
					busy = true;
				}
				const gone = 1 - ease(leave);
				if (busy || leave || clock > 50) {
					for (let i = 0; i < to.length; i++) {
						const p = now_(i, clock);
						const x = (clock - wait(i)) / LONG;
						const a = p.a * gone * (fresh ? clamp(8 * x) : 1);
						stone.set(i, p.x, PLACE.top + p.a / 2 + (fresh ? 0.55 : 0.16) * hop(x), p.z, a);
					}
					stone.done(to.length);
					const o = oneNow(clock);
					const x = (clock - oneLate()) / LONG;
					stone.one(o.x, PLACE.top + o.a / 2 + 0.6 * hop(x), o.z, o.a * gone * (fresh ? clamp(8 * x) : 1));
					if (slab) {
						const k = ease((clock - 0.1) / 0.8);
						slab.position.set(X + 0.14 + slab.w / 2, PLACE.top + 0.35 * hop((clock - 0.1) / 0.8), 0.42);
						slab.scale.setScalar(Math.max(0.001, k * gone));
					}
				}
				if (clock > 50) clock = 4;
			}
			if (prize) {
				if (prizeAt < 9) {
					prizeAt += dt;
					if (prizeAt < 4) busy = true;
				}
				const late = to.length ? 2.0 : 1.2;
				const k = ease((prizeAt - late) / 0.8);
				let [x, y, z, size] = [4.72 - prize.w / 2, PLACE.top, -1.32, k * (1 - ease(leave))];
				y += 0.5 * hop((prizeAt - late) / 0.8);
				if (homeward) {
					// in a high arc back to the funnel
					homeward.t += dt / 1.25;
					busy = true;
					const e = ease(homeward.t);
					y = lerp(y, PLACE.funnel.y + 0.25, e) + 2.1 * Math.sin(Math.PI * e);
					x = lerp(x, PLACE.funnel.x, e);
					z = lerp(z, PLACE.funnel.z, e);
					size = 1 - 0.35 * e;
					const g = 1 - ease(homeward.t / 0.3);
					for (let i = 0; i < to.length; i++) stone.set(i, to[i].x, PLACE.top + to[i].a / 2, to[i].z, to[i].a * g);
					stone.done(to.length);
					if (one) stone.one(one[1].x, PLACE.top + one[1].a / 2, one[1].z, one[1].a * g);
					slab?.scale.setScalar(Math.max(0.001, g));
				}
				prize.position.set(x, y, z);
				prize.scale.setScalar(Math.max(0.001, size));
				prize.glow(reducedMotion ? 1 : 1 + 0.5 * Math.exp(-3 * Math.max(0, prizeAt - late)) * (prizeAt > late ? 1 : 0));
				if (homeward && homeward.t >= 1) {
					const { then } = homeward;
					homeward = null;
					wipe();
					then();
				}
			}
			if (leave >= 1) wipe();
			grip.over(machine.crank, 2.1, 1.25, phase !== 'run' && !homeward, 44, knob);
			return busy;
		}
		machine.turn(angle);
		look();
		return {
			update,
			dispose() {
				api = null;
				grip.remove();
				light.dispose();
				walnut.dispose();
				slate.dispose();
				for (const h of held) h.tile.free();
				wipe();
			}
		};
	}
</script>

<div class="em" class:narrow bind:clientWidth={W}>
	<div class="list ui">
		<div class="tiles" role="group" aria-label={t('Your list of primes', 'فهرستِ عددهای اولِ شما')}>
			{#each tiles as p (p)}
				<button type="button" class="tile" class:on={list.includes(p)} aria-pressed={list.includes(p)} disabled={phase === 'run'} onclick={() => toggle(p)}>{spaced(p)}</button>
			{/each}
		</div>
		<form onsubmit={put}>
			<label for="em-more">{t('another prime', 'یک عددِ اولِ دیگر')}</label>
			<input id="em-more" type="text" inputmode="numeric" autocomplete="off" dir="ltr" bind:value={typed} placeholder="101" disabled={phase === 'run'} />
			<button type="submit" class="add" disabled={phase === 'run'}>{t('Add', 'اضافه کردن')}</button>
		</form>
	</div>

	<div class="stage">
		<Scene3D {setup} {height} controls={false} camera={{ position: [0, 5, 20], fov: 20 }} label={t('Euclid’s machine: a funnel for number tiles, a glass drum with wheels and a crank, and a table of slate on which stones lie in rows', 'ماشینِ اقلیدس: قیفی برای کاشی‌های عدد، استوانه‌ای شیشه‌ای با چرخ‌دنده و دسته، و میزی از سنگِ لوح که سنگ‌ها رویش ردیف شده‌اند')} />
		<div class="sum" class:long>
			{#if !found || told < 1}
				<p class="idle"><TeX tex={`${factors}+1=\\;?`} /></p>
			{:else}
				<!-- (long numbers are not said twice) -->
				{#if found.list.length}<p><TeX tex={`${factors}=${TeXn(found.all)}`} /></p>{/if}
				{#if told >= 2}<p class="one"><TeX tex={`${long ? '{}' : TeXn(found.all)}+1=${TeXn(found.n)}`} /></p>{/if}
				{#if told >= 3 && found.q !== found.n}<p class="two"><TeX tex={`${long ? '{}' : TeXn(found.n)}=${TeXn(found.q)}\\cdot ${TeXn(found.n / found.q)}`} /></p>{/if}
			{/if}
		</div>
	</div>

	<div class="rows ui" class:off={phase !== 'done' || !found?.list.length}>
		{#if phase === 'done' && found?.list.length}
			<span class="of">{t('In rows of', 'طولِ ردیف‌ها:')}</span>
			<span class="chips" role="radiogroup" aria-label={t('How long the rows are', 'طولِ ردیف‌ها')}>
				{#each sorted as p (p)}
					<button type="button" role="radio" class="tile small on" class:chosen={row === p} aria-checked={row === p} onclick={() => choose(p)}>{spaced(p)}</button>
				{/each}
			</span>
			{#if row !== null}
				<span class="eq" class:long><TeX tex={`${TeXn(found.n)}=${TeXn(row)}\\cdot ${TeXn(found.all / row)}+\\cyc{1}`} /></span>
			{/if}
		{/if}
	</div>

	<div class="says" aria-live="polite">
		<p class="first">{says[0]}</p>
		<p>{note || says[1]}</p>
	</div>
	<Controls>
		{#if phase === 'done' && found}
			<Button variant="gold" onclick={again}>{t(`Put ${spaced(found.q)} on the list and go again`, `${num(spaced(found.q))} را هم در فهرست بگذارید و دوباره بچرخانید`)}</Button>
		{:else}
			<Button variant="gold" onclick={go} disabled={phase === 'run'}>{t('Turn the crank', 'دسته را بچرخانید')}</Button>
		{/if}
		<Button variant="subtle" onclick={empty} disabled={phase === 'run' || !list.length}>{t('Empty the list', 'خالی کردنِ فهرست')}</Button>
	</Controls>
</div>

<style>
	.list {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.7rem 1.6rem;
		padding: 1rem 1.25rem 0.4rem;
	}
	.tiles,
	.chips {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.42rem;
		direction: ltr;
	}
	.tile {
		min-width: 2.45rem;
		height: 2.75rem;
		padding: 0 0.5rem;
		border-radius: 6px;
		border: 1px solid var(--line);
		background: transparent;
		font-family: KaTeX_Main, serif;
		font-size: 1.22rem;
		font-weight: 700;
		line-height: 1;
		color: var(--ink-faint);
		cursor: pointer;
		transition:
			background 0.25s var(--ease),
			color 0.25s var(--ease),
			transform 0.2s var(--ease),
			box-shadow 0.25s var(--ease);
		-webkit-tap-highlight-color: transparent;
	}
	.tile:hover:not(:disabled) {
		transform: translateY(-2px);
		border-color: var(--line-strong);
		color: var(--ink);
	}
	.tile:disabled {
		cursor: default;
	}
	/* same by day */
	.tile.on,
	.tile.on:hover:not(:disabled) {
		border-color: #b7a57d;
		background: linear-gradient(168deg, #f3ead6, #dccfb1 62%, #cdbd99);
		color: #2a1f16;
		text-shadow: 0 1px 0 rgba(255, 252, 240, 0.85);
		box-shadow:
			0 3px 0 -0.5px #a8976f,
			0 6px 10px -3px rgba(0, 0, 0, 0.5);
	}
	.tile.chosen,
	.tile.chosen:hover:not(:disabled) {
		border-color: #a8701a;
		background: linear-gradient(168deg, #f8d58c, #e2a53c 62%, #cf8e28);
		color: #3a2206;
		text-shadow: 0 1px 0 rgba(255, 236, 190, 0.8);
		box-shadow:
			0 3px 0 -0.5px #9c6a1c,
			0 6px 10px -3px rgba(0, 0, 0, 0.5);
	}
	/* /same by day */
	.tile.small {
		min-width: 2.1rem;
		height: 2.1rem;
		font-size: 1.02rem;
	}
	form {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.76rem;
		color: var(--ink-dim);
	}
	input {
		width: 6.6rem;
		height: 2.2rem;
		padding: 0 0.6rem;
		border-radius: 8px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.04);
		font-family: KaTeX_Main, serif;
		font-size: 1rem;
		color: var(--ink-bright);
	}
	input::placeholder {
		color: var(--ink-ghost);
	}
	.add {
		height: 2.2rem;
		padding: 0 0.8rem;
		border-radius: 8px;
		border: 1px solid rgba(216, 178, 110, 0.32);
		background: transparent;
		color: var(--gold-pale);
		font-size: 0.76rem;
		cursor: pointer;
	}
	.add:hover:not(:disabled) {
		border-color: rgba(216, 178, 110, 0.62);
		background: rgba(216, 178, 110, 0.08);
	}
	.stage {
		position: relative;
	}
	/* the calculation stands over the empty table, to the right of the drum in both languages: the picture is not turned round */
	.sum {
		position: absolute;
		z-index: 3;
		top: 0.7rem;
		right: 1.6rem;
		width: 43%;
		direction: ltr;
		text-align: center;
		font-size: 1.28rem;
		color: var(--ink-bright);
		pointer-events: none;
	}
	.sum.long {
		font-size: 0.95rem;
	}
	.sum p {
		margin: 0 0 0.35rem !important;
		text-indent: 0;
		line-height: 1.45;
		animation: in 0.6s var(--ease);
	}
	.sum .idle {
		color: var(--ink-faint);
		animation: none;
	}
	.sum .two {
		color: var(--gold-bright);
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	.rows {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.55rem 0.9rem;
		min-height: 3rem;
		padding: 0.3rem 1.25rem 0;
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	.eq {
		direction: ltr;
		text-align: center;
		font-size: 1.14rem;
		color: var(--ink-bright);
	}
	.says {
		max-width: 41rem;
		min-height: 5rem;
		margin: 0.7rem auto 0.7rem;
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
	.narrow .list {
		padding: 0.8rem 0.9rem 0.3rem;
	}
	.narrow .tiles {
		gap: 0.36rem;
	}
	.narrow .tiles .tile {
		min-width: 2.22rem;
		padding: 0 0.3rem;
		font-size: 1.1rem;
	}
	.narrow .stage {
		display: flex;
		flex-direction: column-reverse;
	}
	.narrow .sum {
		position: static;
		width: auto;
		min-height: 3.2rem;
		padding: 0.7rem 0.8rem 0;
		font-size: 1.1rem;
	}
	.narrow .sum.long {
		font-size: 0.82rem;
	}
	.narrow .rows {
		min-height: 0;
		flex-direction: column;
	}
	.narrow .eq.long {
		font-size: 0.86rem;
	}
	.narrow .says {
		min-height: 7.6rem;
		padding: 0 1rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.sum p {
			animation: none;
		}
	}
</style>
