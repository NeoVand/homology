<script lang="ts">
	// The line of numbers three times (from the second film): a mirror at zero, in which every number has its image; a
	// long sum as a folded walk; and coins with rings of debt, where taking a debt away makes one richer.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Pane, Spark, V, coin } from '$lib/three/glassware';
	import { disposeTree, glassMesh, setGlassFade, type PaletteName } from '$lib/three/materials';
	import { Clock, Follow, clamp, seg } from '$lib/three/motion';
	import { Fold, NumberLine } from '$lib/three/numberLine';
	import { surfaceGeometry, torus } from '$lib/three/surfaces';
	import { Thread, arch } from '$lib/three/thread';
	import { Touch, change, frame } from '$lib/three/touch';
	import { t } from '$lib/i18n';

	type View = 'mirror' | 'walk' | 'debt';
	let view = $state<View>('mirror');

	// the mirror: where the light stands
	let n = $state(3);

	// the walk: its three parts, and whether the last two have changed places
	const FIRST = [8, -12, 6];
	const TONES: PaletteName[] = ['gold', 'teal', 'violet'];
	const HUES = ['cyc', 'bdy', 'chn'];
	const [LOW, HIGH] = [-6, 14];
	let parts = $state([...FIRST]);
	let swapped = $state(false);
	let walks = $state(0); // (every time it is walked anew)
	const order = $derived(swapped ? [0, 2, 1] : [0, 1, 2]);
	const legs = $derived(order.map((i) => parts[i]));
	const start = (leg: number) => legs.slice(0, leg).reduce((a, b) => a + b, 0);
	const sum = $derived(parts[0] + parts[1] + parts[2]);
	/** the end of a leg goes to the number m; both orders stay on the line */
	function pull(leg: number, m: number) {
		const i = order[leg];
		const fits = (v: number) => {
			const [a, b, c] = parts.map((p, j) => (j === i ? v : p));
			return [a, a + b, a + c, a + b + c].every((p) => p >= LOW && p <= HIGH);
		};
		const want = Math.round(m) - start(leg);
		const step = Math.sign(want - parts[i]);
		let v = parts[i];
		while (step && v !== want && fits(v + step)) v += step;
		parts[i] = v;
		api?.wake();
	}

	// the debt: which of the eight coins are owed, and what was done last
	const OWED = [5, 6, 7];
	let owed = $state([...OWED]);
	let last = $state<{ from: number; by: number } | null>(null);
	const worth = $derived(8 - owed.length);
	function touchCoin(i: number) {
		const has = owed.includes(i);
		last = { from: worth, by: has ? 1 : -1 };
		owed = has ? owed.filter((j) => j !== i) : [...owed, i];
		api?.wake();
	}
	function takeAll() {
		last = { from: worth, by: owed.length };
		owed = [];
		api?.wake();
	}

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function look(v: View) {
		view = v;
		api?.renew();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate, project } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			dispose(): void;
		}
		const Y = 0.1;

		function mirror(): Picture {
			const L = new NumberLine(ctx, { from: -6, to: 6, u: 1, size: narrow ? 0.95 : 1.15, front: narrow ? 0.9 : 0.95 });
			const pane = new Pane(2.6, narrow ? 3.4 : 2.5);
			pane.rotation.y = Math.PI / 2;
			pane.position.y = narrow ? 1.62 : 1.17;
			const thread = new Thread(110, { width: 1.8, halo: 13, waves: 0.8, hue: 0.12 });
			const [light, image] = [new Spark('gold', 0.095), new Spark('violet', 0.095)];
			const G = new THREE.Group();
			G.add(L.g, pane, thread.mesh, light, image);
			scene.add(G);
			const at = new Follow(n, 8);
			const warm = new Follow(0, 14);
			const touch = new Touch(ctx, {
				label: t('the light on the line; drag it, or use the arrow keys', 'نقطهٔ نورانی روی محور؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				scroll: 'pan-y',
				drag: (x, _, begin) => {
					if (begin) return;
					n = clamp(Math.round(L.under(x)), -6, 6);
				},
				key: (dx, dy) => (n = clamp(n + (dx || dy), -6, 6)),
				value: () => ({ now: n, min: -6, max: 6, text: t(`${n}, its image ${-n}`, `${n}، تصویرش ${-n}`) })
			});
			return {
				step: (dt) => [at.step(n, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion)].some(Boolean),
				pose() {
					frame(ctx, { x: -0.35, y: narrow ? 1.25 : 0.85, w: 14.7, h: 4.4, up: 20, side: -19 });
					const x = at.x;
					const apart = clamp(1.6 * Math.abs(x));
					thread.lay(arch(x, -x, (0.42 + 0.4 * Math.abs(x)) * (narrow ? 1.35 : 1) * apart, Y, 0.02));
					thread.at(1, 1.05 * apart);
					light.position.set(x, Y, 0.02);
					light.scale.setScalar(1 + 0.25 * warm.x);
					image.position.set(-x, Y, 0.02);
					image.fade(apart);
					L.place((m) => Math.max(0, 1 - 2 * Math.abs(Math.abs(x) - Math.abs(m))));
				},
				touch() {
					const p = project(light.getWorldPosition(V()));
					touch.place(p.x, p.y, 44, 44);
				},
				dispose() {
					L.dispose();
					touch.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		function walk(): Picture {
			const u = 0.6;
			const L = new NumberLine(ctx, { from: LOW, to: HIGH, u, size: narrow ? 0.85 : 1.05, front: narrow ? 1.15 : 0.95 });
			const fold = new Fold(u, narrow ? 1.75 : 1);
			const turns = [new THREE.Group(), new THREE.Group()];
			const sparks = turns.map((turn) => TONES.map((c) => new Spark(c, 0.07)).map((s) => (turn.add(s), s)));
			const G = new THREE.Group();
			G.add(L.g, fold.g, turns[0], turns[1]);
			scene.add(G);
			let shown = '';
			const lay = () => {
				const now = legs.join();
				if (now === shown) return;
				shown = now;
				fold.lay(legs, order.map((i) => TONES[i]));
			};
			lay();
			let time = reducedMotion || walks === 0 ? fold.total + 1 : 0;
			let seen = walks;
			const warm = [0, 1, 2].map(() => new Follow(0, 14));
			const touches = [0, 1, 2].map(
				(leg) =>
					new Touch(ctx, {
						label: '',
						round: true,
						scroll: 'pan-y',
						drag: (x, _, begin) => {
							if (!begin) pull(leg, L.under(x));
						},
						key: (dx, dy) => pull(leg, start(leg) + legs[leg] + (dx || dy)),
						value: () => ({ now: legs[leg], min: -20, max: 20, text: t(`${legs[leg]} steps, to ${start(leg) + legs[leg]}`, `${legs[leg]} قدم، تا ${start(leg) + legs[leg]}`) })
					})
			);
			return {
				step(dt) {
					lay();
					if (seen !== walks) {
						seen = walks;
						time = reducedMotion ? fold.total + 1 : 0;
					}
					const go = touches.map((x, i) => warm[i].step(x.hot || x.held ? 1 : 0, dt, reducedMotion));
					if (touches.some((x) => x.held)) time = fold.total + 1;
					if (time < fold.total + 0.7) {
						time += dt;
						return true;
					}
					return go.some(Boolean);
				},
				pose() {
					const lift = narrow ? 1.75 : 1;
					frame(ctx, { x: ((LOW + HIGH) / 2) * u, y: lift + 0.02, w: (HIGH - LOW + 2) * u, h: 2 * lift + 1.9, up: 13 });
					fold.at(time);
					fold.light.scale.setScalar(1 + 0.25 * warm[2].x);
					fold.ends.slice(0, 2).forEach(({ p }, i) => {
						turns[i].position.copy(p);
						turns[i].scale.setScalar(1 + 0.3 * warm[i].x);
						const there = clamp(3 * (time - fold.ends[i].t));
						sparks[i].forEach((s, c) => s.fade(c === order[i] ? there : 0));
					});
					const stops = new Set([0, sum, ...fold.ends.map(({ p }) => Math.round(p.x / u))]);
					L.place(
						(m) => (m === sum ? seg(time, fold.total, fold.total + 0.5) : 0),
						(m) => (!narrow || m === sum || (m % 5 === 0 && ![...stops].some((s) => Math.abs(s - m) === 1)) || stops.has(m) ? 1 : 0)
					);
				},
				touch() {
					fold.ends.forEach(({ p }, i) => {
						const q = project(G.localToWorld(p.clone()));
						touches[i].name(t(`the end of part ${i + 1} of the walk; drag it, or use the arrow keys`, `پایانِ تکهٔ ${i + 1} از راه؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید`)).place(q.x, q.y, 42, 42, time > fold.total);
					});
				},
				dispose() {
					L.dispose();
					for (const x of touches) x.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		function debt(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const wide = narrow ? 4 : 8;
			const home = (i: number) => V(((i % wide) - (wide - 1) / 2) * 1.12, narrow ? (i < 4 ? 0.62 : -0.62) : 0, 0);
			const ringGeometry = surfaceGeometry(torus(0.5, 0.05), 120, 30);
			const all = Array.from({ length: 8 }, (_, i) => {
				const c = coin(0.41);
				const ring = glassMesh(ringGeometry, { grid: [0, 0], gridStrength: 0, film: 0.5, tint: 'rose', tintMix: 0.72 });
				G.add(c, ring);
				const has = owed.includes(i);
				return { i, c, ring, on: new Clock(has ? 1 : 0), leaving: !has, warm: new Follow(0, 14) };
			});
			const touches = all.map(({ i }) => new Touch(ctx, { label: '', round: true, press: () => touchCoin(i) }));
			let clock = 0;
			return {
				step(dt) {
					if (!reducedMotion) clock += dt;
					return all
						.map((a) => {
							const has = owed.includes(a.i);
							// (all of them leave one after the other)
							const wait = !has && a.on.t === 1 && all.some((b) => b.i < a.i && !owed.includes(b.i) && b.on.t > 0.85);
							a.leaving = !has;
							return [wait ? true : a.on.step(has ? 1 : 0, 0.85 * dt, reducedMotion), a.warm.step(touches[a.i].hot ? 1 : 0, dt, reducedMotion)].some(Boolean);
						})
						.some(Boolean);
				},
				pose() {
					frame(ctx, narrow ? { w: 4.9, h: 3.1 } : { w: 9.6, h: 3.4 });
					for (const { i, c, ring, on, leaving, warm } of all) {
						const p = home(i);
						const sway = 0.16 * Math.sin(0.5 * clock + 0.5 * i);
						const x = seg(on.t, 0, 1);
						c.position.copy(p);
						c.rotation.set(-0.22, 0.42 + sway, 0);
						c.fade(1 - 0.62 * x);
						c.u.uGlow.value = 1 + 0.25 * warm.x;
						// a debt comes from outside and goes away outwards, never across another coin
						const out = narrow && i > 3 ? -1 : 1;
						const b = leaving ? 1 - x : 0;
						const a = leaving ? 1 : x;
						setGlassFade(ring, seg(leaving ? 1 - seg(b, 0.45, 1) : a, 0, 1));
						ring.position.set(p.x + 0.35 * b, p.y + out * (1.25 * (1 - a) + 1.25 * b), 0.12 + 0.6 * b);
						ring.rotation.set(Math.PI / 2 - 0.22 - 0.9 * b, 0, -0.42 - sway);
					}
				},
				touch() {
					all.forEach(({ i, c }) => {
						touches[i].name(owed.includes(i) ? t(`coin ${i + 1}, owed: take the debt away`, `سکهٔ ${i + 1}، بدهی: بدهی را بردارید`) : t(`coin ${i + 1}: put a debt on it`, `سکهٔ ${i + 1}: یک بدهی رویش بگذارید`)).over(c, 1.02, 1.02);
						touches[i].el.setAttribute('aria-pressed', String(owed.includes(i)));
					});
				},
				dispose() {
					for (const x of touches) x.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { mirror, walk, debt };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => now.touch());
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const signed = (v: number, hue: string, first = false) => `${v < 0 ? (first ? '-' : '{}-{}') : first ? '' : '{}+{}'}\\${hue}{${Math.abs(v)}}`;
	const eq = $derived.by(() => {
		if (view === 'mirror') return n > 0 ? `\\cyc{${n}} + (\\chn{-${n}}) = 0` : n ? `\\cyc{${n}} + \\chn{${-n}} = 0` : '0 + 0 = 0';
		if (view === 'walk') return `${order.map((i, k) => signed(parts[i], HUES[i], k === 0)).join(' ')} = ${sum}`;
		if (!last) return `\\cyc{8} + (\\hole{-${owed.length}}) = ${worth}`;
		return last.by > 0 ? `${last.from} - (\\hole{-${last.by}}) = ${worth}` : `${last.from} + (\\hole{-1}) = ${worth}`;
	});
	const says = $derived.by(() => {
		if (view === 'mirror') {
			if (n === 0) return t('\\(0\\) stands in the mirror itself. It is its own image.', '\\(0\\) روی خودِ آینه است و تصویرش خودش است.');
			return n > 0
				? t(`The image of \\(${n}\\) is \\(-${n}\\), just as far behind the mirror as \\(${n}\\) is in front of it.`, `تصویرِ \\(${n}\\) در آینه \\(-${n}\\) است: هر قدر \\(${n}\\) این طرفِ آینه فاصله دارد، \\(-${n}\\) همان‌قدر آن طرفِ آینه است.`)
				: t(`The image of \\(${n}\\) is \\(${-n}\\). Reflect a number twice, and it is itself again.`, `تصویرِ \\(${n}\\) می‌شود \\(${-n}\\). هر عددی را دو بار در آینه نگاه کنید، خودش را می‌بینید.`);
		}
		if (view === 'walk')
			return swapped
				? t(`The same three parts in another order, and the walk still ends at \\(${sum}\\).`, `همان سه تکه با ترتیبی دیگر، و راه باز هم به \\(${sum}\\) می‌رسد.`)
				: t('Every storey is one part of the sum, and every small arch one step. Drag a light, and the sum changes.', 'هر طبقه یک تکه از جمع است و هر کمانِ کوچک یک قدم. نقطه‌های نورانی را بکشید تا جمع عوض شود.');
		if (last && last.by < 0) return t('One more coin that you owe, and you are one coin poorer.', 'یک سکهٔ دیگر بدهکار شدید و یک سکه از دارایی‌تان کم شد.');
		if (!owed.length) return t('No debt is left. All eight coins are your own.', 'هیچ بدهی‌ای نمانده. هر هشت سکه مالِ خودتان است.');
		if (last) return t('One coin of debt has been taken away, and you are one coin richer.', 'یک سکه از بدهی‌تان برداشته شد و یک سکه پولدارتر شدید.');
		return t('You have eight coins, but you owe three of them. Tap a ring to take that debt away.', 'هشت سکه دارید، ولی سه تایش بدهی است. روی یک حلقه بزنید تا آن بدهی برداشته شود.');
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 262 : 340}
		camera={{ position: [0, 0, 14], fov: 24 }}
		controls={false}
		animate
		label={view === 'mirror'
			? t('The line of numbers with a mirror at zero', 'محورِ عددها با آینه‌ای در صفر')
			: view === 'walk'
				? t('A long walk on the line of numbers, folded into three storeys', 'راهی دراز روی محورِ عددها که در سه طبقه تا خورده است')
				: t('Eight coins; those that are owed have a ring round them', 'هشت سکه؛ دورِ آن‌هایی که بدهی‌اند یک حلقه هست')}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'mirror', label: t('A mirror', 'آینه') },
			{ value: 'walk', label: t('A long walk', 'یک راهِ دراز') },
			{ value: 'debt', label: t('A debt', 'بدهی') }
		]}
	/>
	{#if view === 'walk'}
		<Button
			variant="gold"
			onclick={() => {
				swapped = !swapped;
				walks++;
				api?.wake();
			}}>{swapped ? t('The first order', 'ترتیبِ اول') : t('Another order', 'یک ترتیبِ دیگر')}</Button
		>
		<Button
			onclick={() => {
				walks++;
				api?.wake();
			}}>{t('Walk it again', 'دوباره راه بروید')}</Button
		>
	{:else if view === 'debt'}
		<Button variant="gold" onclick={takeAll} disabled={!owed.length}>{t('Take the debt away', 'بدهی را بردارید')}</Button>
		<Button
			onclick={() => {
				owed = [...OWED];
				last = null;
				api?.wake();
			}}
			disabled={!last}>{t('Start again', 'از اول')}</Button
		>
	{/if}
</Controls>

<style>
	.readout {
		padding: 0.4rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 5rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 8.4rem;
		}
	}
	.eq {
		font-size: 1.25rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.35rem;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
