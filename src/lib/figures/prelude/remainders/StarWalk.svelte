<script lang="ts">
	// A walk round a ring in steps of one size (from the third film): which places get a visit? The light draws a star,
	// and it comes by every place exactly when the size of the ring and the size of the step have no common divisor.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, clamp, seg } from '$lib/three/motion';
	import { Beads, Dial } from '$lib/three/rings';
	import { Wire, type WireOptions } from '$lib/three/wire';
	import { change, fit } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { gcd } from '$lib/figures/prelude/toolkit/toolkit';

	let n = $state(12);
	let k = $state(4);
	const d = $derived(gcd(n, k));
	const visits = $derived(n / d);
	/** a new walk begins whenever this changes */
	let walk = $state(0);
	let there = $state(true);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function ring(v: number) {
		n = v;
		k = Math.min(k, v);
		walk++;
		api?.renew();
	}
	function step(v: number) {
		k = v;
		again();
	}
	function again() {
		walk++;
		api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, invalidate } = ctx;

		function build() {
			const m = n;
			const R = 2.45;
			const r = Math.min(0.62, 0.74 * R * Math.sin(Math.PI / m));
			const G = new THREE.Group();
			scene.add(G);
			const D = new Dial(ctx, { n: m, R, r, clock: true, names: Array.from({ length: m }, (_, i) => `${i}`), size: Math.min(narrow ? 1.1 : 1.35, 2.5 * r) * (narrow ? 0.95 : 1) });
			G.add(D.g);
			const light = new Beads(1, 0.115);
			G.add(light.g);
			// the walk itself, and quietly behind it the walks that begin at the places it leaves out
			const star = (y: number, o: WireOptions) =>
				new Wire(
					Array.from({ length: m }, (_, i) => D.pos(i, y, D.inner)),
					Array.from({ length: m }, () => [0, 0]),
					o
				);
			const legs = star(0.1, { width: 1.8, halo: 13, waves: 0.12, tone: 'gold' });
			const others = star(0.07, { width: 1.1, halo: 9, waves: 0.12, tone: 'violet', order: 4.6 });
			G.add(legs.mesh, others.mesh);
			const seen = Array.from({ length: 24 }, (_, i) => D.pos((i / 24) * m, 0, (R + r) / R));
			const lit = D.stones.map(() => new Follow(0, 8));
			const out = new Follow(1, 5); // the walk before this one goes out
			let old = { k, walk };
			let time = there ? 1e3 : 0;
			const v = V();
			const lay = () => {
				const [e, c] = [gcd(m, k), m / gcd(m, k)];
				const from = (a: number, i: number): [number, number] => [(a + i * k) % m, (a + (i + 1) * k) % m];
				for (let i = 0; i < m; i++) {
					legs.E[i] = from(0, i);
					legs.k[i] = i < c ? 1 : 0;
					others.E[i] = from(1 + Math.floor(i / c), i % c);
					others.k[i] = i < (e - 1) * c ? 1 : 0;
				}
				others.set();
				return { c };
			};
			let now = lay();
			const per = () => clamp(4.6 / now.c, 0.42, 0.75);
			return {
				step(dt: number) {
					const go: boolean[] = [];
					if (old.walk !== walk) {
						// first the old star goes out, then the new one begins
						there = false;
						if (out.step(0, dt * 1.6, reducedMotion) && out.x > 0.02) go.push(true);
						else {
							old = { k, walk };
							now = lay();
							time = reducedMotion ? 1e3 : 0;
							out.put(1);
							go.push(true);
						}
					} else if (time < 1e3) {
						time += dt;
						go.push(true);
						if (time > 0.35 + per() * now.c + 1.2) time = 1e3;
					}
					if (time >= 1e3 && !there && old.walk === walk) there = true;
					const done = clamp((time - 0.35) / per(), 0, now.c);
					D.stones.forEach((_, j) => {
						const at = Array.from({ length: now.c }, (_, i) => (i * old.k) % m).indexOf(j);
						go.push(lit[j].step(old.walk === walk && at >= 0 && done > (at ? at - 0.2 : -1) ? 1 : 0, dt, reducedMotion));
					});
					return go.some(Boolean);
				},
				pose(clock: number) {
					fit(ctx, seen, { up: 66, side: 2.5 * Math.sin(0.3 * clock), top: 14, bottom: 14, left: 14, right: 14 });
					const done = (time - 0.35) / per();
					D.pos(0, 0.12, D.inner, v);
					for (let i = 0; i < now.c; i++) {
						const g = seg(done, i + 0.02, i + 0.95);
						legs.to[i] = g;
						if (g > 0 && old.k % m) D.chord((i * old.k) % m, ((i + 1) * old.k) % m, 0.12)(g, v);
					}
					legs.set().fade(1.2 * out.x);
					light.set(0, v, out.x, 1);
					const late = seg(time, 0.35 + per() * now.c + 0.1, 0.35 + per() * now.c + 1.1);
					others.fade(0.62 * late * out.x);
					D.place({ lit: (j) => lit[j].x, named: (j) => 0.55 + 0.45 * lit[j].x });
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
					there = false;
					now.dispose();
					now = build();
					now.pose(clock);
				})
		};
		return { dispose: () => (api = null) };
	}

	const says = $derived(
		d === 1
			? t(`No common divisor but \\(1\\). The walk comes by all \\(${n}\\) places before it is home.`, `مقسوم‌علیهِ مشترکی جز \\(1\\) ندارند. پیش از آنکه به خانهٔ اول برگردید، از هر \\(${n}\\) خانه رد می‌شوید.`)
			: visits === 1
				? t('One step is a whole round. The walk never leaves its place.', 'هر قدم یک دورِ کامل است. از جایتان تکان نمی‌خورید.')
				: t(`\\(${d}\\) divides them both. Only \\(\\frac{${n}}{${d}} = ${visits}\\) places get a visit, and the others lie on walks of their own.`, `هر دو بر \\(${d}\\) بخش‌پذیرند. فقط به \\(\\frac{${n}}{${d}} = ${visits}\\) خانه سر می‌زنید، و بقیهٔ خانه‌ها روی راه‌های دیگری‌اند.`)
	);
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 330 : 400}
		camera={{ position: [0, 10, 5], fov: 24 }}
		controls={false}
		animate
		label={t(`A ring of ${n} places and the star that a walk in steps of ${k} draws on it`, `حلقه‌ای با ${n} خانه و ستاره‌ای که با قدم‌های ${k}تایی روی آن کشیده می‌شود`)}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(\\gcd(${n},${k}) = \\cyc{${d}}\\)`)}</div>
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Slider bind:value={() => n, ring} min={3} max={12} step={1} label={t('Places on the ring', 'تعدادِ خانه‌ها')} />
	<Slider bind:value={() => k, step} min={1} max={n} step={1} label={t('Size of a step', 'اندازهٔ هر قدم')} />
	<Button onclick={again} disabled={!there}>{t('Walk again', 'دوباره بروید')}</Button>
</Controls>

<style>
	.readout {
		padding: 0.4rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 5.6rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 8rem;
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
