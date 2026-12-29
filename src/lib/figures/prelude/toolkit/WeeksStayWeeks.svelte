<script lang="ts">
	// Why one may throw the full weeks away and go on with what is left (from the third film). First nine beads: a week
	// and two days, and twice that is two weeks and four days. Then the powers of a number: their remainders go round
	// in a ring of their own, and so nobody has to write down 2¹⁰⁰ to know where it ends.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, TAU, clamp, ease, lerp, seg } from '$lib/three/motion';
	import { Beads, Dial } from '$lib/three/rings';
	import { Thread, straight } from '$lib/three/thread';
	import { chain } from '$lib/three/wire';
	import { change, fit } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { divide, rounds } from './toolkit';

	let view = $state<'beads' | 'powers'>('beads');
	// the beads: how many days, and how far one has come (a row, wound up, doubled)
	let days = $state(9);
	let stage = $state(0);
	// the powers: base, ring, exponent
	let b = $state(2);
	let n = $state(7);
	let e = $state(0);
	/** while the light runs on to the hundredth power: the one it is passing */
	let passing = $state<number | null>(null);
	const cycle = $derived(rounds(b, n));
	const END = 100;

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	const fresh = (f: () => void) => {
		f();
		api?.renew();
	};
	const look = (v: 'beads' | 'powers') => fresh(() => (view = v));
	const pick = (v: number) => fresh(() => ((days = v), (stage = 0)));
	const base = (v: number) => fresh(() => ((b = v), (e = 0)));
	const ring = (v: number) => fresh(() => ((n = v), (e = 0)));
	function next() {
		if (view === 'beads') stage++;
		else e++;
		api?.wake();
	}
	function again() {
		if (view === 'beads') {
			stage = 0;
			api?.wake();
		} else fresh(() => (e = 0));
	}
	function run() {
		e = END;
		api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);
	const DAYS = [
		['Tue', 'سه‌شنبه', 'Tuesday'],
		['Wed', 'چهارشنبه', 'Wednesday'],
		['Thu', 'پنجشنبه', 'Thursday'],
		['Fri', 'جمعه', 'Friday'],
		['Sat', 'شنبه', 'Saturday'],
		['Sun', 'یکشنبه', 'Sunday'],
		['Mon', 'دوشنبه', 'Monday']
	];

	interface Picture {
		step(dt: number): boolean;
		pose(clock: number): void;
		dispose(): void;
	}
	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, invalidate } = ctx;

		// ── nine beads ─────────────────────────────────────────────────────
		function beads(): Picture {
			const [m, r, gap] = [days, 0.78, 0.62];
			const rest = m - 7;
			const G = [0, 1].map(() => {
				const g = new THREE.Group();
				scene.add(g);
				return g;
			});
			const B = G.map((g) => {
				const x = new Beads(m, 0.125);
				g.add(x.g);
				return x;
			});
			const R = G.map((g) => {
				const x = new Thread(160, { width: 1.6, halo: 12, waves: 1, tone: 'teal', closed: true }).lay((s, o) => o.set(r * Math.sin(s * TAU), r * Math.cos(s * TAU), 0));
				x.mesh.position.x = -0.95;
				g.add(x.mesh);
				return x;
			});
			const H = G.map((g) => {
				const x = new Thread(40, { width: 1.6, halo: 12, waves: 0.4, tone: 'gold' }).lay(straight(V(1.0, 0, 0), V(1.2 + gap * (rest - 1), 0, 0)));
				g.add(x.mesh);
				return x;
			});
			const wound = new Follow(stage > 0 ? 1 : 0, 3.6);
			const twice = new Follow(stage > 1 ? 1 : 0, 4);
			const wide = Math.max(((m - 1) / 2) * gap, 1.9) + 0.2;
			const seen = [-1, 1].flatMap((x) => [-1.9, 1.9].map((y) => V(x * wide, y, 0)));
			const [v, A] = [V(), V()];
			return {
				step: (dt) => [wound.step(stage > 0 ? 1 : 0, dt, reducedMotion), twice.step(stage > 1 ? 1 : 0, dt, reducedMotion)].some(Boolean),
				pose(clock) {
					fit(ctx, seen, { up: 8, side: -6 + 2.5 * Math.sin(0.2 * clock), top: 14, bottom: 10, left: 18, right: 18 });
					const [c, d] = [wound.x, twice.x];
					G.forEach((g, j) => {
						const on = j ? clamp(4 * d) : 1;
						g.position.set(-0.1 - 0.31 * (rest - 1) * c * 0.5, (j ? -1 : 1) * 0.98 * d, 0);
						for (let i = 0; i < m; i++) {
							// in a row; then the first seven on a ring, and the others beside it
							A.set((i - (m - 1) / 2) * gap, 0, 0);
							const a = ((i + 0.5) / 7 + 0.02 * clock) * TAU;
							if (i < 7) v.set(-0.95 + r * Math.sin(a), r * Math.cos(a), 0);
							else v.set(1.1 + gap * (i - 7), 0, 0);
							v.lerpVectors(A, v, c);
							v.y += 0.28 * Math.sin(Math.PI * c) * (i % 2 ? 1 : -1);
							B[j].set(i, v, on, i < 7 ? 0 : clamp(1.3 * c));
						}
						R[j].at(1, 0.95 * on * seg(c, 0.7, 1));
						H[j].at(1, rest > 1 ? 0.95 * on * seg(c, 0.8, 1) : 0);
					});
				},
				dispose() {
					for (const g of G) {
						disposeTree(g);
						scene.remove(g);
					}
				}
			};
		}

		// ── the powers ─────────────────────────────────────────────────────
		function powers(): Picture {
			const C = cycle;
			const [m, k] = [n, C.length];
			const G = new THREE.Group();
			scene.add(G);
			const stone = (R: number, count: number, most: number) => Math.min(most, 0.76 * R * Math.sin(Math.PI / Math.max(count, 3)));
			const [RK, RD] = [1.62, 2.05];
			const rk = stone(RK, k, 0.6);
			const rd = stone(RD, m, 0.52);
			const px = narrow ? 1 : 1.55;
			const K = new Dial(ctx, { n: k, R: RK, r: rk, names: C.map(String), size: Math.max(0.68, 1.45 * rk * px), hue: () => 0.02 });
			const week = m === 7;
			const D = new Dial(ctx, { n: m, R: RD, r: rd, names: week ? DAYS.map((d) => t(d[0], d[1])) : Array.from({ length: m }, (_, i) => `${i}`), words: week, size: week ? (narrow ? 0.68 : 0.84) : Math.max(0.66, 1.5 * rd * px) });
			if (narrow) {
				K.g.position.set(0, 0, -2.75);
				D.g.position.set(0, 0, 2.35);
			} else {
				K.g.position.x = -2.6;
				D.g.position.x = 2.45;
			}
			const [lightK, lightD] = [new Beads(1, 0.115), new Beads(1, 0.115)];
			K.g.add(lightK.g);
			D.g.add(lightD.g);
			G.add(K.g, D.g);
			const inner = 0.93 * K.inner; // clear of the stones all the way round
			// the way from each remainder to the next, and the light when it is too fast for the eye: a ring
			const ways = chain(
				C.map((a) => D.pos(a, 0.1, D.inner)),
				true,
				{ width: 1.8, halo: 13, waves: 0.12, tone: 'gold' }
			);
			D.g.add(ways.mesh);
			const tail = new Thread(120, { width: 2, halo: 14, waves: 0.5, tone: 'gold' });
			const whole = new Thread(200, { width: 2, halo: 14, waves: 2, tone: 'gold', closed: true }).lay((s, o) => K.pos(k * s, 0.1, inner, o));
			K.g.add(tail.mesh, whole.mesh);
			const seen = [K, D].flatMap((d, j) => Array.from({ length: 16 }, (_, i) => d.pos((i / 16) * d.q.n, 0, (d.q.R + (j ? rd : rk)) / d.q.R).add(d.g.position)));

			// one step at a time, or in one go up to the hundredth
			let y = e;
			let go = { from: e, to: e, t: 0, long: 1 };
			let speed = 0;
			const blur = new Follow(0, 6);
			const far = new Follow(e, 6); // how much of the ring is known
			const v = V();
			const w = V();
			return {
				step(dt) {
					if (go.to !== e) go = { from: y, to: e, t: 0, long: reducedMotion ? 0.001 : Math.abs(e - y) > 3 ? 5.5 : 0.75 };
					const before = y;
					if (y !== e) {
						go.t = Math.min(go.long, go.t + dt);
						y = go.t >= go.long ? e : lerp(go.from, go.to, ease(go.t / go.long));
					}
					const now = y !== e && go.long > 1 ? Math.floor(y) : null;
					if (now !== passing) passing = now;
					speed = reducedMotion ? 0 : Math.abs(y - before) / Math.max(dt, 1e-3);
					const more = blur.step(speed > 7 ? 1 : 0, dt, reducedMotion);
					far.x = Math.max(far.x, y);
					return more || y !== e;
				},
				pose() {
					fit(ctx, seen, { up: narrow ? 64 : 58, top: 14, bottom: 14, left: 14, right: 14 });
					const f = y - Math.floor(y);
					const at = Math.floor(y) + (speed > 4 ? f : seg(f, 0.02, 0.98));
					const slow = 1 - blur.x;
					K.pos(at, 0.12, inner, v);
					lightK.set(0, v, slow, 1);
					const i = Math.floor(at) % k;
					D.pos(C[i], 0.12, D.inner, w).lerp(D.pos(C[(i + 1) % k], 0.12, D.inner), at - Math.floor(at));
					lightD.set(0, w, slow, 1);
					whole.at(1, 1.2 * blur.x);
					const long = Math.min(at, 0.75 * k, 2.4);
					tail.lay((s, o) => K.pos(at - long * (1 - s), 0.1, inner, o));
					tail.at(1, long > 0.02 ? 1.2 * slow : 0);
					for (let j = 0; j < k; j++) ways.to[j] = clamp(far.x - j);
					ways.set().fade(lerp(0.75, 1.1, blur.x));
					const near = (d: Dial, p: typeof v) => (j: number) => {
						d.pos(j, 0.12, d === K ? inner : d.inner, q);
						return clamp(1.15 - q.distanceTo(p) / 0.95) * slow + 0.5 * blur.x * (d === K || C.includes(j) ? 1 : 0);
					};
					K.place({ lit: near(K, v), named: (j) => clamp(3 * (far.x - j) + 1) });
					D.place({ lit: near(D, w) });
				},
				dispose() {
					K.dispose();
					D.dispose();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}
		const q = V();

		const make = () => (view === 'beads' ? beads() : powers());
		let now = make();
		let clock = 0;
		now.pose(0);
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			if (!reducedMotion) clock += dt;
			now.pose(clock);
			return moving ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make();
					now.pose(clock);
				})
		};
		return { dispose: () => (api = null) };
	}

	const mod = (m: number) => `\\pmod{${m}}`;
	const r = $derived(days - 7);
	const eq = $derived.by(() => {
		if (view === 'beads') return [`${days}`, `${days} = \\bdy{7} + \\cyc{${r}} \\equiv \\cyc{${r}} ${mod(7)}`, `2\\cdot ${days} = 2\\cdot\\bdy{7} + \\cyc{${2 * r}} \\equiv \\cyc{${2 * r}} ${mod(7)}`][stage];
		if (passing !== null) return `${b}^{${passing}}`;
		const { q: full, r: left } = divide(e, cycle.length);
		const rest = cycle[left];
		if (full && e === END) return `${b}^{${e}} \\equiv ${b}^{${left}} \\equiv \\cyc{${rest}} ${mod(n)}`;
		const value = b ** e;
		if (e === 0) return `${b}^0 = \\cyc{1}`;
		return value < 1e7 ? `${b}^{${e}} = ${value} ${value === rest ? '' : `\\equiv \\cyc{${rest}} ${mod(n)}`}`.replace(`= ${rest} `, `= \\cyc{${rest}} `) : `${b}^{${e}} \\equiv \\cyc{${rest}} ${mod(n)}`;
	});
	const says = $derived.by(() => {
		if (view === 'beads')
			return [
				t(`\\(${days}\\) days in a row. Wind up the full week.`, `\\(${days}\\) روزِ پشتِ سرِ هم. هفتهٔ کاملش را حلقه کنید.`),
				t(`One week, and \\(${r}\\) ${r === 1 ? 'day' : 'days'} more.`, `یک هفته، و \\(${r}\\) روزِ دیگر.`),
				t(`Two weeks, and \\(${2 * r}\\) days more. The weeks stay weeks, and only \\(2\\cdot ${r}\\) counts.`, `دو هفته، و \\(${2 * r}\\) روزِ دیگر. هفته‌ها هفته می‌مانند و فقط \\(2\\cdot ${r}\\) مهم است.`)
			][stage];
		const k = cycle.length;
		const { q: full, r: left } = divide(e, k);
		if (passing !== null) return t('Round and round, and always on the same places.', 'دور می‌زند و دور می‌زند، و همیشه روی همان خانه‌ها.');
		if (e === END) {
			const day = n === 7 ? t(` If today is Tuesday, it will be a ${DAYS[cycle[left]][2]}.`, ` اگر امروز سه‌شنبه باشد، آن روز ${DAYS[cycle[left]][1]} است.`) : '';
			return t(`\\(100 = ${k}\\cdot ${full} + ${left}\\), so it ends where \\(${b}^{${left}}\\) does.`, `\\(100 = ${k}\\cdot ${full} + ${left}\\)، پس به همان جایی می‌رسیم که \\(${b}^{${left}}\\) می‌رسد.`) + day;
		}
		if (e >= k) return t(`After \\(${k}\\) steps we are back at \\(1\\), and the same remainders come again.`, `بعد از \\(${k}\\) قدم دوباره به \\(1\\) رسیدیم، و باز همان باقی‌مانده‌ها می‌آیند.`);
		return e === 0
			? t(`Multiply by \\(${b}\\) again and again. ${narrow ? 'Below' : 'On the right'} are the steps on a ring of \\(${n}\\), ${narrow ? 'above' : 'on the left'} only the remainders.`, `مدام در \\(${b}\\) ضرب کنید. ${narrow ? 'پایین' : 'سمتِ راست'} حلقه‌ای با \\(${n}\\) خانه است و ${narrow ? 'بالا' : 'سمتِ چپ'} فقط باقی‌مانده‌ها.`)
			: t(`The remainder is multiplied by \\(${b}\\), and full rounds are thrown away.`, `باقی‌مانده را در \\(${b}\\) ضرب می‌کنیم و دورهای کامل را کنار می‌گذاریم.`);
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={view === 'powers' && narrow ? 430 : narrow ? 300 : 380}
		camera={{ position: [0, 3, 14], fov: 24 }}
		controls={false}
		animate
		label={view === 'beads'
			? t(`${days} beads: seven of them make a ring, the others are left over`, `${days} مهره: هفت تا از آن‌ها یک حلقه می‌سازند و بقیه می‌مانند`)
			: t(`A light goes round a ring of ${n} places and, beside it, round the ring of the remainders of the powers of ${b}`, `نقطه‌ای نورانی روی حلقه‌ای با ${n} خانه می‌گردد، و کنارِ آن روی حلقهٔ باقی‌مانده‌های توان‌های ${b}`)}
	/>
</div>
<div class="readout" class:tall={view === 'powers'} aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'beads', label: t('Twice nine days', 'دو برابرِ نه روز') },
			{ value: 'powers', label: t('Powers', 'توان‌ها') }
		]}
	/>
	{#if view === 'beads'}
		<Segmented bind:value={() => days, pick} label={t('Days', 'تعدادِ روزها')} options={[8, 9, 10].map((v) => ({ value: v, label: String(v) }))} />
		<Button variant="gold" onclick={next} disabled={stage === 2}>{stage === 0 ? t('Wind up the week', 'هفته را حلقه کنید') : t('Double it', 'دو برابرش کنید')}</Button>
		<Button onclick={again} disabled={stage === 0}>{t('Start again', 'از اول')}</Button>
	{:else}
		<Segmented bind:value={() => b, base} label={t('Powers of', 'توان‌های')} options={[2, 3, 10].map((v) => ({ value: v, label: String(v) }))} />
		<Segmented bind:value={() => n, ring} label={t('Places on the ring', 'تعدادِ خانه‌های حلقه')} options={[7, 11, 13].map((v) => ({ value: v, label: String(v) }))} />
		<Button variant="gold" onclick={next} disabled={e >= END}>{t(`Times ${b}`, `ضرب در ${b}`)}</Button>
		<Button onclick={run} disabled={e >= END}>{t('Run to 100', 'تا توانِ ۱۰۰')}</Button>
		<Button onclick={again} disabled={e === 0}>{t('Start again', 'از اول')}</Button>
	{/if}
</Controls>

<style>
	.readout {
		padding: 0.4rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 5.6rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 7.4rem;
		}
		.readout.tall {
			min-height: 9rem;
		}
	}
	.eq {
		font-size: 1.25rem;
		color: var(--ink-bright);
		white-space: nowrap;
	}
	@container figure (max-width: 34rem) {
		.eq {
			font-size: 1.12rem;
		}
	}
	.sub {
		margin: 0.35rem 0 0;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
