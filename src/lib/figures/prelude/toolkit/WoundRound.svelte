<script lang="ts">
	// A hundred days wound round a week (from the third film). One step for each unit: a full round is one n, and what
	// sticks out beyond the last full round is the remainder. Seen from above the rounds lie on top of each other, and
	// only the remainder is left.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { Spark, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Beads, Dial } from '$lib/three/rings';
	import { Thread, straight } from '$lib/three/thread';
	import { change, fit, turnable } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { divide } from './toolkit';

	const DAYS = [
		['Tue', 'سه‌شنبه', 'Tuesday'],
		['Wed', 'چهارشنبه', 'Wednesday'],
		['Thu', 'پنجشنبه', 'Thursday'],
		['Fri', 'جمعه', 'Friday'],
		['Sat', 'شنبه', 'Saturday'],
		['Sun', 'یکشنبه', 'Sunday'],
		['Mon', 'دوشنبه', 'Monday']
	];
	const LOW = -20;
	const top = (n: number) => Math.min(100, 15 * n);

	let n = $state(7);
	let x = $state(16);
	let above = $state(false);
	const { q, r } = $derived(divide(x, n));

	let api = $state.raw<{ wake(): void; renew(): void; tilt(up: boolean): void } | null>(null);
	function ring(v: number) {
		n = v;
		x = Math.min(x, top(v));
		api?.renew();
	}
	function look(v: 'side' | 'above') {
		above = v === 'above';
		api?.tilt(above);
	}

	let W = $state(800);
	const narrow = $derived(W < 560);
	const R = 2.35;
	const SIDE = 0.29;
	const TOP = 1.53;

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, invalidate } = ctx;
		const turn = turnable(ctx, { side: 0.18, up: above ? TOP : SIDE, low: 0.16, high: TOP, reach: 0.7 });
		const up = new Follow(turn.up, 4);
		let goal: number | null = null;

		function build() {
			const m = n;
			const most = Math.max(top(m), 24 + m);
			const G = new THREE.Group();
			scene.add(G);
			const names = m === 7 ? DAYS.map((d) => t(d[0], d[1])) : m === 2 ? [t('even', 'زوج'), t('odd', 'فرد')] : Array.from({ length: m }, (_, k) => `${k}`);
			const D = new Dial(ctx, { n: m, R, r: { 2: 0.85, 5: 0.6, 12: 0.42 }[m] ?? 0.56, names, words: m === 7 || m === 2, size: narrow ? (m === 7 ? 0.72 : 0.85) : m === 7 ? 0.86 : 1.05, clock: m === 12, hue: (k) => (k ? 0.3 : 0.02) });
			G.add(D.g);
			// the full rounds, those that go backwards, and the steps that are left over (the last round once it has been
			// completed goes over into the others)
			// (`closed`: they end in a bead and need no soft end of their own)
			const rounds = new Thread(1200, { width: 1.25, halo: 9, waves: 9, closed: true });
			const back = new Thread(500, { width: 1.25, halo: 9, waves: 3, tone: 'violet', closed: true });
			const rest = [0, 1].map(() => new Thread(90, { width: 2.4, halo: 16, waves: 0.6, tone: 'gold' }));
			const plumb = new Thread(40, { width: 1.1, halo: 9, waves: 1, tone: 'gold' });
			const beads = new Beads(most + 1, 0.062);
			const behind = new Beads(25 + m, 0.055, 'gold', 'violet');
			const light = new Spark('gold', 0.085);
			G.add(rounds.mesh, back.mesh, ...rest.map((x) => x.mesh), plumb.mesh, beads.g, behind.g, light);
			// what the camera has to keep in sight: the rim of the ring, and of the tower at its foot and at its top
			const seen = Array.from({ length: 36 }, () => V());

			const want = () => ({ b: x < 0 ? -m * q : 0, f: x < 0 ? r : x });
			const f = new Follow(want().f, 3.2);
			const b = new Follow(want().b, 3.2);
			const gold = [new Follow(1, 7), new Follow(0, 7)];
			let round = Math.floor((f.x + 1e-4) / m);
			const lit = D.stones.map((_, k) => new Follow(k === r ? 1 : 0, 9));
			const still = new Follow(1, 7);
			const v = V();
			return {
				step(dt: number) {
					const w = want();
					const go = [f.step(w.f, dt, reducedMotion), b.step(w.b, dt, reducedMotion)];
					const now = Math.floor((f.x + 1e-4) / m);
					if (now > round) {
						gold[1].put(now === round + 1 ? gold[0].x : 0);
						gold[0].put(1);
					} else if (now < round) {
						gold[0].put(now === round - 1 ? gold[1].x : 0);
						gold[1].put(0);
					}
					round = now;
					const there = Math.abs(f.x - w.f) < 0.4 && Math.abs(b.x - w.b) < 0.4;
					go.push(gold[0].step(1, dt, reducedMotion), gold[1].step(0, dt, reducedMotion), still.step(there ? 1 : 0, dt, reducedMotion));
					lit.forEach((l, k) => go.push(l.step(there && k === r ? 1 : 0, dt, reducedMotion)));
					return go.some(Boolean);
				},
				pose() {
					const flat = seg(up.x, 0.85, 1.42);
					const all = (b.x + f.x) / m;
					const pitch = Math.min(0.27, 3.6 / Math.max(all, 1)) * (1 - flat);
					// (so high that no round runs across the names at the far side of the ring)
					const y0 = lerp(1.65 + 0.45 * clamp(all / 14), 0.13, flat);
					const wide = 1 + 0.34 * flat;
					const high = y0 + pitch * all;
					seen.forEach((p, i) => {
						const [ring, turn] = [Math.floor(i / 12), ((i % 12) / 12) * Math.PI * 2];
						const far = ring ? R * wide : R + (D.q.r ?? 0.56);
						p.set(far * Math.sin(turn), [0, y0, high][ring], far * Math.cos(turn));
					});
					fit(ctx, seen, { up: (up.x * 180) / Math.PI, side: ((turn.side * 180) / Math.PI) * (1 - flat), top: 18, bottom: 14, left: 16, right: 16 });
					/** the end of the k-th step forward, and of the k-th step back */
					const F = (k: number, o: InstanceType<typeof THREE.Vector3>) => D.pos(k - b.x, y0 + (pitch * (b.x + k)) / m, wide, o);
					const B = (k: number, o: InstanceType<typeof THREE.Vector3>) => D.pos(-k, y0 + (pitch * k) / m, wide, o);
					// a round that is complete turns from gold into the colours of the others, along its whole length
					const end = Math.min(f.x, m * (gold[1].x ? round - gold[1].x : round + 1 - gold[0].x));
					rounds.lay((s, o) => F(s * end, o));
					rounds.at(1, end > 0.02 ? 0.95 * (1 - flat) : 0);
					back.lay((s, o) => B(s * b.x, o));
					back.at(1, (b.x > 0.02 ? 1 : 0) * 0.9 * (1 - flat));
					rest.forEach((g, i) => {
						const from = m * (round - i);
						const to = i ? from + m : f.x;
						g.lay((s, o) => F(lerp(from, to, s), o));
						g.at(1, from >= 0 && to - from > 0.02 ? 1.25 * gold[i].x : 0);
					});
					for (let k = 0; k <= most; k++) {
						const own = Math.floor((k - 1) / m); // the round it ends
						const warm = k === 0 ? (round <= 0 ? 1 : 0) : own === round ? gold[0].x : own === round - 1 ? gold[1].x : 0;
						const on = k === 0 ? 1 : clamp(f.x - k + 1);
						beads.set(k, F(k, v), on * lerp(1 - flat, 1, warm), warm, 1 + 0.45 * warm);
					}
					for (let k = 0; k < 25 + m; k++) behind.set(k, B(k, v), k ? clamp(b.x - k + 1) * (1 - flat) : 0, 0);
					F(f.x, light.position);
					light.fade(1);
					F(f.x, v);
					plumb.lay(straight(v.clone(), v.clone().setY(0.14)));
					plumb.at(still.x, 0.85 * (1 - flat));
					D.place({ lit: (k) => lit[k].x, line: 1 });
				},
				dispose() {
					D.dispose();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		let now = build();
		let clock = 0;
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			clock += dt;
			let moving = now.step(dt);
			if (turn.held) {
				goal = null;
				up.put(turn.up);
			} else if (goal !== null) {
				if (up.step(goal, dt, reducedMotion)) moving = true;
				else goal = null;
				turn.up = up.x;
			}
			if (above !== up.x > 0.95 && goal === null) above = up.x > 0.95;
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = build();
					now.pose();
				}),
			tilt: (on) => {
				goal = on ? TOP : SIDE;
				invalidate();
			}
		};
		return { dispose: () => (api = null) };
	}

	const eq = $derived(`${x} = ${n}\\cdot ${q < 0 ? `(${q})` : q} + \\cyc{${r}}`);
	const says = $derived.by(() => {
		const m = Math.abs(q);
		if (n === 2) return r ? t(`One step is left over. \\(${x}\\) is odd.`, `یک قدم باقی می‌ماند. پس \\(${x}\\) فرد است.`) : t(`Nothing is left over. \\(${x}\\) is even.`, `چیزی باقی نمی‌ماند. پس \\(${x}\\) زوج است.`);
		if (n === 7) {
			const day = t(DAYS[r][2], DAYS[r][1]);
			if (x < 0)
				return t(
					`${m === 1 ? 'A whole week' : `\\(${m}\\) whole weeks`} back${r ? `, and then \\(${r}\\) ${r === 1 ? 'day' : 'days'} forward again` : ''}. If today is Tuesday, \\(${-x}\\) ${x === -1 ? 'day' : 'days'} ago it was a ${day}.`,
					`\\(${m}\\) هفتهٔ کامل به عقب${r ? ` و بعد \\(${r}\\) روز به جلو` : ''}. اگر امروز سه‌شنبه باشد، \\(${-x}\\) روز پیش ${day} بوده است.`
				);
			const weeks = q ? t(`\\(${q}\\) full ${q === 1 ? 'week' : 'weeks'}, and \\(${r}\\) ${r === 1 ? 'day is' : 'days are'} left.`, `\\(${q}\\) هفتهٔ کامل، و \\(${r}\\) روز باقی می‌ماند.`) : t('Not a full week yet.', 'هنوز یک هفتهٔ کامل نشده است.');
			return weeks + ' ' + (x ? t(`If today is Tuesday, in \\(${x}\\) ${x === 1 ? 'day' : 'days'} it will be a ${day}.`, `اگر امروز سه‌شنبه باشد، \\(${x}\\) روزِ دیگر ${day} است.`) : t('Today is Tuesday.', 'امروز سه‌شنبه است.'));
		}
		if (x < 0) return t(`\\(${m}\\) full ${m === 1 ? 'round' : 'rounds'} back${r ? `, and then \\(${r}\\) ${r === 1 ? 'step' : 'steps'} forward again` : ''}.`, `\\(${m}\\) دورِ کامل به عقب${r ? ` و بعد \\(${r}\\) قدم به جلو` : ''}.`);
		return t(`\\(${q}\\) full ${q === 1 ? 'round' : 'rounds'}, and \\(${r}\\) ${r === 1 ? 'step is' : 'steps are'} left over.`, `\\(${q}\\) دورِ کامل، و \\(${r}\\) قدم باقی می‌ماند.`);
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 340 : 430}
		camera={{ position: [0, 3, 14], fov: 24 }}
		controls={false}
		animate
		label={t(`${x} steps, wound as a tower round a ring of ${n} stones`, `${x} قدم که مثل یک برج دورِ حلقه‌ای از ${n} سنگ پیچیده شده است`)}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Slider bind:value={x} min={LOW} max={top(n)} step={1} label={t('Steps', 'تعدادِ قدم‌ها')} oninput={() => api?.wake()} />
	<Segmented bind:value={() => n, ring} label={t('Places on the ring', 'تعدادِ خانه‌های حلقه')} options={[2, 5, 7, 12].map((v) => ({ value: v, label: String(v) }))} />
	<Segmented
		bind:value={() => (above ? 'above' : 'side'), look}
		label={t('Look', 'نگاه')}
		options={[
			{ value: 'side', label: t('From the side', 'از کنار') },
			{ value: 'above', label: t('From above', 'از بالا') }
		]}
	/>
</Controls>

<style>
	.readout {
		padding: 0.4rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 5.6rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 8.6rem;
		}
	}
	.eq {
		font-size: 1.25rem;
		color: var(--ink-bright);
		white-space: nowrap;
	}
	.sub {
		margin: 0.35rem 0 0;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
