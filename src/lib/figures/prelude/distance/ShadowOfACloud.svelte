<script lang="ts">
	// What a shadow leaves out (from the fifth film). First a rod in the light: its shadow drops the height, which is one of the squares under
	// the root. Then the 72 portraits, points with 784 directions, of which one only ever sees a shadow: turn the cloud, and the distance between
	// two of them in the picture changes all the time, while the real one stays.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import FACES from '$lib/figures/homology/persistence/faces.json';
	import { people } from '$lib/content/people';
	import { num, t } from '$lib/i18n';
	import { ShuffleIcon } from '$lib/icons';
	import { renderMathInText } from '$lib/katex/render';
	import { Spark, V } from '$lib/three/glassware';
	import { Heads } from '$lib/three/heads';
	import { LitFloor } from '$lib/three/light';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, TAU, clamp, seg } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, fit, frame, onPlane, turnable } from '$lib/three/touch';
	import { apart, card, cast, keys, real } from './shadow';

	type View = 'rod' | 'cloud';
	let view = $state<View>('rod');
	let W = $state(800);
	const narrow = $derived(W < 560);

	const dec = (v: number, d: number) => num(v.toFixed(d)).replace('.', t('.', '٫'));
	const ROD = 5;
	/** how steeply the rod stands, in degrees */
	let steep = $state(37);
	/** how far the cloud has been turned, from 0 to 1 for once round, and how far up and down (radians) */
	let turn = $state(0);
	let up = $state(0.35);
	const FROM = 0.72;
	const side = $derived(FROM + TAU * turn);
	const ONE = keys.indexOf('descartes');
	let two = $state(keys.indexOf('leibniz'));

	const whole = $derived(view === 'rod' ? ROD : real(ONE, two));
	const flat = $derived(view === 'rod' ? ROD * Math.cos((steep * Math.PI) / 180) : Math.min(whole, apart(ONE, two, side, up)));
	const lost = $derived(Math.sqrt(Math.max(0, whole * whole - flat * flat)));

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void [steep, turn, up, two];
		api?.wake();
	});
	function look(v: View) {
		view = v;
		api?.renew();
	}
	function another() {
		let k = two;
		while (k === two || k === ONE) k = Math.floor(Math.random() * keys.length);
		two = k;
	}

	function setup(ctx: SceneContext) {
		const { THREE, scene, canvas, onFrame, invalidate, reducedMotion } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			dispose(): void;
		}

		function rod(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const LOW = 0.34;
			canvas.style.maskImage = 'linear-gradient(#000 84%, transparent)';
			const floor = new LitFloor(0, 2, 3.3);
			G.add(floor.g);
			const line = (o: ConstructorParameters<typeof Thread>[1], n = 30) => {
				const T = new Thread(n, o);
				G.add(T.mesh);
				return T;
			};
			const stick = line({ width: 3, halo: 16, tone: 'gold', order: 6, waves: 0.6 });
			const shade = line({ width: 3.2, halo: 12, tone: 'blue', order: 2, waves: 0.4 });
			shade.mesh.material.depthTest = false;
			const high = line({ width: 1.5, halo: 8, tone: 'violet', order: 5, waves: 0.4 });
			const rays = [0, 1].map(() => line({ width: 0.8, halo: 7, tone: 'blue', order: 3, waves: 0.4 }));
			const rain = Array.from({ length: 9 }, (_, i) => {
				const [a, r] = [i * 2.4 + 0.5, 1.5 + 0.23 * i];
				const T = line({ width: 0.6, halo: 5, tone: 'blue', order: 1.5, soft: 0.3, waves: 0.5 }, 12);
				T.lay(straight(V(r * Math.cos(a), 6.1, 0.8 * r * Math.sin(a)), V(r * Math.cos(a), 0, 0.8 * r * Math.sin(a))));
				return T;
			});
			const ends = [new Spark('gold', 0.12, 7), new Spark('gold', 0.12, 7)];
			G.add(...ends);
			const size = narrow ? 1.2 : 1.45;
			const [nR, nS, nH] = [new Tag(ctx, num(ROD), { size, color: 'var(--gold-bright)', plate: true }), new Tag(ctx, '', { size, color: 'var(--blue)', plate: true }), new Tag(ctx, '', { size, color: 'var(--violet)', plate: true })];
			const wall = new THREE.Plane(V(0, 0, 1), 0);
			const to = (d: number) => (steep = clamp(Math.round(d), 0, 90));
			const touch = new Touch(ctx, {
				label: t('the upper end of the rod; drag it, or use the arrow keys', 'سرِ بالاییِ میله؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				drag: (x, y, begin) => {
					const p = onPlane(ctx, x, y, wall);
					// (its middle stays over the middle of the floor)
					if (p && !begin) to((Math.atan2(Math.max(0, p.y - LOW) / ROD, Math.max(0, (2 * p.x) / ROD)) * 180) / Math.PI);
				},
				key: (dx, dy) => to(steep + 3 * (dy - dx)),
				value: () => ({ now: steep, min: 0, max: 90, text: `${num(steep)}°` })
			});
			const s = new Follow(steep, 14);
			const warm = new Follow(0, 14);
			return {
				step: (dt) => [s.step(steep, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion)].some(Boolean),
				pose() {
					fit(ctx, [V(-3.1, 0, 0.9), V(3.1, 0, 0.9), V(-3.1, 5.6), V(3.1, 5.6)], { up: 13, side: -6, left: 6, right: 6, top: 8, bottom: narrow ? 26 : 34 });
					const a = (s.x * Math.PI) / 180;
					const [c, h] = [ROD * Math.cos(a), ROD * Math.sin(a)];
					const [A, B] = [V(-c / 2, LOW), V(c / 2, LOW + h)];
					stick.lay(straight(A, B)).at(1, 1.1);
					ends[0].position.copy(A);
					ends[1].position.copy(B);
					ends[1].scale.setScalar(1 + 0.3 * warm.x);
					floor.set(0, A.x, 0, 0.27).set(1, B.x, 0, 0.27);
					floor.fade(1);
					const [S0, S1] = [V(A.x, 0.005), V(Math.max(B.x, A.x + 0.002), 0.005)];
					shade.lay(straight(S0, S1)).at(1, 0.95 * seg(c, 0.05, 0.4));
					rays[0].lay(straight(A, S0)).at(1, 0.35);
					rays[1].lay(straight(B, V(B.x, 0.005))).at(1, 0.35);
					rain.forEach((r) => r.at(1, 0.2));
					// how much higher the one end is than the other
					high.lay(straight(V(B.x, LOW), B)).at(1, 0.95 * seg(h, 0.15, 0.6) * seg(c, 0.1, 0.6));
					const off = narrow ? 20 : 27;
					nR.pin(A.clone().lerp(B, 0.5)).show(1, -off * Math.sin(a) - 4, -off * Math.cos(a) - 2);
					nS.write(dec(ROD * Math.cos(a), 1));
					nS.pin(V(0, 0, 0)).show(1, 0, narrow ? 19 : 25);
					nH.write(dec(ROD * Math.sin(a), 1));
					nH.pin(V(B.x, LOW + h * (s.x > 80 ? 0.72 : 0.5))).show(seg(h, 0.3, 0.8), off + 2, 0);
					touch.over(ends[1], 0, 0, true, 46);
				},
				dispose() {
					for (const n of [nR, nS, nH]) n.h.remove();
					touch.remove();
					canvas.style.maskImage = '';
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// ── the portraits
		let last = 0;
		const drag = turnable(ctx, { up, low: -0.9, high: 1.3, on: () => view === 'cloud' });
		let [downAt, moved] = [[0, 0], false];
		const positions = keys.map(() => V());
		const down = (e: PointerEvent) => ([downAt, moved] = [[e.clientX, e.clientY], false]);
		const move = (e: PointerEvent) => {
			if (Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) moved = true;
		};
		/** a tap on a face: the distance from Descartes to this one */
		const tap = (e: MouseEvent) => {
			if (view !== 'cloud' || moved) return;
			const r = ctx.container.getBoundingClientRect();
			let [best, d] = [-1, narrow ? 20 : 26];
			positions.forEach((p, i) => {
				const q = ctx.project(p);
				const l = Math.hypot(q.x - (e.clientX - r.left), q.y - (e.clientY - r.top));
				if (l < d) [best, d] = [i, l];
			});
			if (best >= 0 && best !== ONE) two = best;
		};
		canvas.addEventListener('pointerdown', down);
		canvas.addEventListener('pointermove', move);
		canvas.addEventListener('click', tap);

		function cloud(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const H = new Heads(FACES.keys.length, invalidate);
			// (the two of the pair stand in front of the line between them)
			const F = new Heads(FACES.keys.length, invalidate, 10, H);
			G.add(H.mesh, F.mesh);
			const L = new Thread(30, { width: 2.8, halo: 14, tone: 'blue', order: 9, waves: 0.6 });
			L.mesh.material.depthTest = false;
			G.add(L.mesh);
			const size = narrow ? 0.82 : 0.95;
			const names = [0, 1].map(() => new Tag(ctx, '', { words: true, size, color: 'var(--ink-bright)', plate: true }));
			drag.cursor();
			const a = new Follow(side, 12);
			const b = new Follow(up, 12);
			const on = keys.map((_, i) => new Follow(i === two || i === ONE ? 1 : 0, 8));
			last = drag.side;
			return {
				step(dt) {
					// (what has been dragged goes into the slider)
					if (drag.side !== last) {
						turn = (((turn + (drag.side - last) / TAU) % 1) + 1) % 1;
						last = drag.side;
						up = drag.up;
						// the shortest way round, not all the way back
						a.x += TAU * Math.round((side - a.x) / TAU);
					}
					if (drag.up !== up) up = drag.up;
					return [a.step(side, dt, reducedMotion), b.step(up, dt, reducedMotion), ...on.map((f, i) => f.step(i === two || i === ONE ? 1 : 0, dt, reducedMotion))].some(Boolean);
				},
				pose() {
					const s = narrow ? 0.9 : 0.8;
					const box = [0, 1].map(() => [Infinity, -Infinity]);
					keys.forEach((_, i) => {
						const [x, y, z] = cast(i, a.x, b.x);
						const k = on[i].x;
						// the two of the pair stand in front
						const p = positions[i].set(x, y, 0.02 * z + 0.4 * k + (i === ONE ? 0.01 : 0));
						const here = H.ready ? 1 : 0;
						H.set(card[i], p, s * (1 + 0.5 * k), here * 0.55 * (1 - k));
						F.set(card[i], p, k > 0.003 ? s * (1 + 0.5 * k) : 1e-4, here * k, 0.25 * k);
						for (const [q, v] of [[0, x], [1, y]] as const) {
							box[q][0] = Math.min(box[q][0], v);
							box[q][1] = Math.max(box[q][1], v);
						}
					});
					// (the cloud stays in the middle of the picture)
					const [mx, my] = box.map(([lo, hi]) => (lo + hi) / 2);
					frame(ctx, narrow ? { x: mx, y: my, w: 8, h: 8 } : { x: mx, y: my, w: 9.5, h: 7.5 });
					H.done(ctx.camera);
					F.done(ctx.camera);
					const [p, q] = [positions[ONE], positions[two]];
					const l = Math.hypot(p.x - q.x, p.y - q.y);
					L.lay(straight(V(p.x, p.y, 0.6), V(q.x, q.y, 0.6))).at(1, 1.05 * seg(l, 0.12, 0.5));
					// one name above and one below, so that they never meet
					const hi = p.y >= q.y ? 0 : 1;
					[ONE, two].forEach((i, j) => {
						names[j].write(people[keys[i]].name);
						// (and none of them runs out of the picture)
						const at = ctx.project(positions[i]).x;
						const half = names[j].h.el.offsetWidth / 2 + 6;
						names[j].pin(positions[i]).show(1, clamp(at, half, ctx.container.clientWidth - half) - at, (j === hi ? -1 : 1) * (narrow ? 34 : 42));
					});
				},
				dispose() {
					for (const n of names) n.h.remove();
					canvas.style.cursor = '';
					F.dispose();
					H.dispose();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { rod, cloud };
		let now: Picture = make[view]();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return {
			dispose() {
				api = null;
				canvas.removeEventListener('pointerdown', down);
				canvas.removeEventListener('pointermove', move);
				canvas.removeEventListener('click', tap);
				now.dispose();
			}
		};
	}

	const digits = $derived(view === 'rod' ? 1 : 2);
	const eq = $derived(`\\(\\sqrt{\\hlb{${flat.toFixed(digits)}}^2+\\chn{${lost.toFixed(digits)}}^2} = \\cyc{${view === 'rod' ? ROD : whole.toFixed(2)}}\\)`);
	const sub = $derived.by(() => {
		if (view === 'rod') {
			if (steep > 89) return t('Both ends throw their shadow on the same spot, and yet they are 5 apart.', 'سایهٔ هر دو سر روی یک نقطه می‌افتد، با اینکه خودشان ۵ واحد از هم فاصله دارند.');
			if (steep < 1) return t('The rod lies flat. Now its shadow is as long as the rod itself, and it never gets longer than that.', 'میله صاف خوابیده است. حالا سایه‌اش به اندازهٔ خودش است و از این بلندتر هم نمی‌شود.');
			return t('The light comes from straight above, so the shadow knows nothing of the height.', 'نور درست از بالا می‌آید، پس سایه از ارتفاع هیچ خبری ندارد.');
		}
		const [a, b] = [people[keys[ONE]].name, people[keys[two]].name];
		if (flat < 0.5) return t(`In this shadow ${a} and ${b} cover each other, and yet they are still ${whole.toFixed(2)} apart.`, `در این سایه ${a} و ${b} روی هم افتاده‌اند، با اینکه هنوز ${dec(whole, 2)} واحد از هم فاصله دارند.`);
		if (flat > 0.985 * whole) return t('From this side the shadow shows the whole distance. It never shows more than that.', 'از این طرف، سایه همهٔ فاصله را نشان می‌دهد. بیشتر از این هیچ‌وقت نشان نمی‌دهد.');
		return t('Turn the cloud: the distance in the shadow changes, and the real one stays as it is.', 'ابر را بچرخانید: فاصله در سایه عوض می‌شود و فاصلهٔ واقعی همان می‌ماند.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 370 : 460}
			camera={{ position: [0, 1, 20], fov: 22 }}
			controls={false}
			label={view === 'rod'
				? t('A rod in the light of a lamp far above it, and its shadow on the floor', 'میله‌ای زیرِ نوری که از بالا می‌تابد، و سایه‌اش روی زمین')
				: t('Seventy-two portraits as a cloud of points, seen from a side that changes; a line joins two of them', 'هفتاد و دو چهره به شکلِ ابری از نقطه‌ها، از سمتی که عوض می‌شود؛ خطی دو تا از آن‌ها را به هم وصل می‌کند')}
		/>
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="keys ui">
		<span class="blue">{t('in the shadow', 'در سایه')}</span>
		<span class="violet">{t('left out', 'جامانده')}</span>
		<span class="gold">{t('the real distance', 'فاصلهٔ واقعی')}</span>
	</div>
	<div class="sub">{sub}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('What throws the shadow', 'سایهٔ چه چیزی')}
		options={[
			{ value: 'rod', label: t('A rod', 'یک میله') },
			{ value: 'cloud', label: t('72 portraits', '۷۲ چهره') }
		]}
	/>
	{#if view === 'rod'}
		<Slider bind:value={steep} min={0} max={90} step={1} label={t('How steep', 'شیب')} format={(v) => `${num(v)}°`} />
	{:else}
		<Timeline bind:value={turn} duration={22} even label={t('Turn the cloud', 'ابر را بچرخانید')} />
		<Button onclick={another} icon={ShuffleIcon}>{t('Somebody else', 'یک نفرِ دیگر')}</Button>
	{/if}
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.2rem;
		color: var(--ink-bright);
	}
	.keys {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0 1.1rem;
		margin-top: 0.15rem;
		font-size: 0.8rem;
	}
	.keys span::before {
		content: '';
		display: inline-block;
		width: 0.55em;
		height: 0.55em;
		border-radius: 50%;
		background: currentColor;
		margin-inline-end: 0.45em;
	}
	.blue {
		color: var(--blue);
	}
	.violet {
		color: var(--violet);
	}
	.gold {
		color: var(--gold-bright);
	}
	.sub {
		margin-top: 0.4rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
		min-height: 1.5em;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 5em;
		}
	}
</style>
