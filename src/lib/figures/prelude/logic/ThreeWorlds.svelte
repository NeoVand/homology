<script lang="ts">
	// One sentence replaced (from the eighth film): a golden line, a point P beside it, and a second line through P that the reader turns. On a
	// flat sheet exactly one position never meets the golden line, on a saddle a whole range of them, on a ball none. All lines are the
	// straightest ones of their surface; worlds.ts has the geometry, and its test looks as far as 400 widths of the sheet.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { num, t } from '$lib/i18n';
	import { renderMathInText } from '$lib/katex/render';
	import { Laid, greatCircle, type Way } from '$lib/three/lay';
	import { glassMesh, glowPoint, setGlowFade } from '$lib/three/materials';
	import { Follow, lerp } from '$lib/three/motion';
	import { Sheet, type Bend } from '$lib/three/sheet';
	import { sphere, surfaceGeometry } from '$lib/three/surfaces';
	import { change, fit, turnable } from '$lib/three/touch';
	import { FREE, LINE, NORTH, axis, crossing, crossings, height, line, meets, onBall, way, type Pt, type World } from './worlds';

	let world = $state<World>('flat');
	let deg = $state(34);
	/** a small piece of the sheet, or one that is three times as wide */
	let wide = $state(false);

	const SMALL = 1.62;
	const LARGE = 3 * SMALL;
	/** how far a line is followed, so that it reaches the edge of the large piece */
	const LONG = 1.6 * LARGE;
	/** both are the same to the left and to the right, so one side is enough */
	const cross = $derived.by<Pt | null>(() => {
		if (world === 'ball') return null;
		const p = crossing(line(world, LONG), way(world, Math.abs(deg), LONG));
		return p && Math.hypot(...p) < (wide ? LARGE : SMALL) ? [Math.sign(deg) * p[0], p[1]] : null;
	});
	const never = $derived(!meets(world, deg));

	const says = $derived(
		world === 'ball'
			? t('They meet, and once more on the far side. Turn it as you like: every line through \\(P\\) crosses the golden one.', 'به هم می‌رسند، و یک بار دیگر هم آن پشت. هر جور بچرخانیدش، هر خطی که از \\(P\\) بگذرد خطِ طلایی را قطع می‌کند.')
			: never
				? world === 'flat'
					? t('This one never meets the golden line, and it is the only one.', 'این یکی هیچ‌وقت به خطِ طلایی نمی‌رسد، و تنها خطی است که نمی‌رسد.')
					: t('This one never meets the golden line, however large the sheet is. There are infinitely many like it.', 'این یکی هیچ‌وقت به خطِ طلایی نمی‌رسد، کاغذ هر قدر هم بزرگ باشد. بی‌نهایت خطِ دیگر هم همین‌طورند.')
				: cross
					? t('They meet.', 'به هم می‌رسند.')
					: t('They do meet, but beyond the edge. The sheet stops there, that world goes on.', 'به هم می‌رسند، ولی بیرون از لبه. کاغذ آنجا تمام می‌شود، آن دنیا ادامه دارد.')
	);
	const rule = $derived(
		{
			flat: t('Lines through \\(P\\) that never meet the golden one: exactly one. The angles of a triangle add up to \\(180°\\).', 'خط‌هایی که از \\(P\\) می‌گذرند و به خطِ طلایی نمی‌رسند: دقیقاً یکی. جمعِ زاویه‌های مثلث \\(180°\\) است.'),
			saddle: t('Lines through \\(P\\) that never meet the golden one: infinitely many. The angles of a triangle add up to less than \\(180°\\).', 'خط‌هایی که از \\(P\\) می‌گذرند و به خطِ طلایی نمی‌رسند: بی‌نهایت تا. جمعِ زاویه‌های مثلث از \\(180°\\) کمتر است.'),
			ball: t('Lines through \\(P\\) that never meet the golden one: none. The angles of a triangle add up to more than \\(180°\\).', 'خط‌هایی که از \\(P\\) می‌گذرند و به خطِ طلایی نمی‌رسند: هیچ. جمعِ زاویه‌های مثلث از \\(180°\\) بیشتر است.')
		}[world]
	);

	let W = $state(800);
	const H = $derived(W < 560 ? 300 : 410);

	interface Picture {
		look(w: World): void;
		draw(deg: number, never: boolean, cross: Pt | null): void;
		grow(on: boolean): void;
	}
	let api: Picture | null = null;
	$effect(() => {
		const w = world;
		api?.look(w);
	});
	$effect(() => {
		const args = [deg, never, cross] as const;
		api?.draw(...args);
	});
	$effect(() => {
		const on = wide;
		api?.grow(on);
	});
	function go(w: World) {
		world = w;
		wide = false;
		deg = 34;
	}

	function setup(ctx: SceneContext) {
		const { THREE, scene, camera, container, reducedMotion, invalidate, label } = ctx;
		const G = new THREE.Group();
		scene.add(G);
		const sheet = new Sheet({ around: 200, out: 44, square: 0.405, sheen: 0.5 });
		const RB = 1.5;
		const ball = glassMesh(surfaceGeometry(sphere(RB), 128, 64), { opacity: 0.92, grid: [24, 12] });
		G.add(sheet, ball);
		const gold = new Laid({ color: 'gold', n: 320, width: 0.0135 });
		const second = new Laid({ color: 'ivory', n: 320, width: 0.0135, order: 9 });
		const fan = [-FREE, -17, -9, 0, 9, 17, FREE].map((d) => ({ d, l: new Laid({ color: 'teal', n: 200, width: 0.0085, order: 7 }) }));
		G.add(gold.group, second.group, ...fan.map((f) => f.l.group));
		const P = glowPoint([0, 0, 0], { color: 'ivory', size: 0.045, halo: 6 });
		const hits = [0, 1].map(() => glowPoint([0, 0, 0], { color: 'rose', size: 0.05, halo: 7 }));
		G.add(P, ...hits);
		const at = new THREE.Vector3();
		const name = label(at, renderMathInText('\\(P\\)'));
		const pole = new THREE.Vector3(0, 1, 0);

		/** from how far above we look at each of them, and from which side */
		const home: Record<World, [number, number]> = { flat: [0.78, 0.42], saddle: [0.98, 0.6], ball: [0.36, 0.12] };
		const REACH = 0.62;
		const turn = turnable(ctx, { side: home.flat[1], reach: REACH, low: 0.15, high: 1.4 });
		const grown = new Follow(wide ? 1 : 0, 2.6);
		let now: World = world;
		let state: Parameters<Picture['draw']> = [deg, never, cross];
		let stale = true;
		/** which sheet lies there, and how large */
		let bent = '';

		/** a list of places to the right of the middle and one to the left, as one way that ends just beyond the edge of the sheet */
		function through(right: Pt[], left: Pt[], r: number): Way {
			const reach = (p: Pt[]) => {
				const i = p.findIndex(([x, z]) => Math.hypot(x, z) > r);
				return i < 0 ? p.length - 1 : Math.min(p.length - 1, i + 2);
			};
			const [a, b] = [reach(left), reach(right)];
			return (x) => {
				const s = x * (a + b) - a;
				const list = s < 0 ? left : right;
				const i = Math.min(list.length - 2, Math.floor(Math.abs(s)));
				const k = Math.abs(s) - i;
				return [lerp(list[i][0], list[i + 1][0], k), lerp(list[i][1], list[i + 1][1], k)];
			};
		}
		const mirror = (p: Pt[]) => p.map(([x, z]): Pt => [-x, z]);
		/** the lines stay the same as long as nobody turns them: remembered by world and angle */
		const known = new Map<string, Pt[]>();
		const walk = (w: 'flat' | 'saddle', d: number | 'line') => {
			const key = `${w} ${d}`;
			let p = known.get(key);
			if (!p) {
				if (known.size > 400) known.clear();
				known.set(key, (p = d === 'line' ? line(w, LONG) : way(w, d, LONG)));
			}
			return p;
		};

		function draw() {
			const [deg, never, cross] = state;
			const r = SMALL * (LARGE / SMALL) ** grown.x;
			const k = r / SMALL;
			const flat = now !== 'ball';
			ball.visible = !flat;
			sheet.visible = flat;
			G.rotation.set(turn.up, turn.side, 0);
			second.setColor(never ? 'teal' : 'ivory');
			if (now === 'ball') {
				const n = new THREE.Vector3(...axis(deg)).normalize();
				P.position.set(...onBall).multiplyScalar(RB);
				gold.lay(...greatCircle(pole, RB, new THREE.Vector3(0, 0, -1)));
				second.lay(...greatCircle(n, RB, P.position.clone().negate()));
				for (const f of fan) f.l.show({ opacity: 0 });
				crossings(deg).forEach((c, i) => {
					hits[i].position.set(...c).multiplyScalar(RB);
					hits[i].scale.setScalar(1);
					setGlowFade(hits[i], 1);
				});
				P.scale.setScalar(1);
			} else {
				const f = height[now];
				const bend: Bend = (a, q, out) => out.set(q * Math.sin(a), 0, q * Math.cos(a)).setY(f(q * Math.sin(a), q * Math.cos(a)));
				const place = (x: number, z: number, out: InstanceType<typeof THREE.Vector3>) => out.set(x, f(x, z), z);
				const border = (x: number, z: number) => r - Math.hypot(x, z);
				if (bent !== `${now} ${r}`) sheet.lay(bend, { from: 0, to: 2 * Math.PI, radius: r });
				bent = `${now} ${r}`;
				const l = walk(now, 'line');
				const w = now;
				const both = (d: number) => through(walk(w, d), mirror(walk(w, -d)), r);
				gold.lay(place, through(l, mirror(l), r), { border, width: 0.0135 * k });
				second.lay(place, both(deg), { border, width: 0.0135 * k });
				fan.forEach(({ d, l }) => l.lay(place, both(d), { border, width: 0.0085 * k, opacity: now === 'flat' && d ? 0 : d === deg ? 0 : 0.5 }));
				place(0, -LINE, P.position);
				P.scale.setScalar(k);
				setGlowFade(hits[1], 0);
				setGlowFade(hits[0], cross ? 1 : 0);
				if (cross) place(...cross, hits[0].position);
				hits[0].scale.setScalar(k);
			}
			frame(r);
			// the name stands where no line goes: in the middle between the second line and the ones that never meet
			G.updateMatrixWorld(true);
			const here = ctx.project(G.localToWorld(at.copy(P.position)));
			const free = now === 'saddle' ? FREE : 0;
			const up = ((90 - (Math.sign(deg) * Math.max(0, Math.abs(deg) - free)) / 2) * Math.PI) / 180;
			const [c, n] = [0.04 * Math.cos(up), 0.04 * Math.sin(up)];
			// (on the saddle on the near side of them: the far side bends away from us)
			if (now === 'saddle') spot.set(-c, height[now](-c, n - LINE), n - LINE);
			else if (now === 'ball') spot.set(c, n * Math.cos(NORTH), -n * Math.sin(NORTH)).add(P.position);
			else spot.set(c, height[now](c, -LINE - n), -LINE - n);
			const there = ctx.project(G.localToWorld(spot));
			const l = Math.hypot(there.x - here.x, there.y - here.y) || 1;
			name.el.style.translate = `${((21 * (there.x - here.x)) / l).toFixed(1)}px ${((21 * (there.y - here.y)) / l).toFixed(1)}px`;
		}
		const spot = new THREE.Vector3();
		/** The camera stands where the whole of it is seen, whichever way the reader turns it. */
		const edge = Array.from({ length: 7 * 32 }, () => new THREE.Vector3());
		let framed = '';
		function frame(r: number) {
			const key = `${now} ${turn.up} ${r} ${container.clientWidth} ${container.clientHeight}`;
			if (key === framed) return;
			framed = key;
			const [cu, su] = [Math.cos(turn.up), Math.sin(turn.up)];
			edge.forEach((p, i) => {
				const s = home[now][1] + REACH * (Math.floor(i / 32) / 3 - 1);
				const a = (2 * Math.PI * (i % 32)) / 32;
				if (now === 'ball') return void p.set(RB * Math.cos(a), RB * Math.sin(a), 0);
				const [x, z] = [r * Math.sin(a), r * Math.cos(a)];
				const y = height[now](x, z);
				const [X, Z] = [x * Math.cos(s) + z * Math.sin(s), z * Math.cos(s) - x * Math.sin(s)];
				p.set(X, y * cu - Z * su, y * su + Z * cu);
			});
			fit(ctx, edge, { left: 16, right: 16, top: 14, bottom: 12 });
		}
		function look(w: World) {
			[turn.up, turn.side] = home[w];
			now = w;
			grown.x = grown.v = 0;
			stale = true;
		}
		look(world);
		grown.x = wide ? 1 : 0;
		api = {
			look(w) {
				if (w === now) return;
				change(ctx, () => look(w));
			},
			draw(...s) {
				state = s;
				stale = true;
				invalidate();
			},
			grow() {
				stale = true;
				invalidate();
			}
		};
		let seen = '';
		return {
			update(_t: number, dt: number) {
				const view = `${turn.side} ${turn.up} ${camera.aspect}`;
				const moving = grown.step(wide ? 1 : 0, dt, reducedMotion);
				if (!stale && !moving && view === seen) return false;
				seen = view;
				stale = false;
				draw();
				return true;
			},
			dispose: () => (api = null)
		};
	}
</script>

<div class="worlds" bind:clientWidth={W}>
	<Scene3D {setup} height={H} controls={false} camera={{ fov: 24 }} label={t('A surface with a golden line, a point beside it, and a second line through the point', 'یک رویه با خطی طلایی، نقطه‌ای که روی آن خط نیست، و خطِ دومی که از آن نقطه می‌گذرد')} />
	<p class="says" aria-live="polite">{@html renderMathInText(says)}</p>
	<p class="rule">{@html renderMathInText(rule)}</p>
	<Controls>
		<Segmented bind:value={() => world, go} label={t('Which world', 'کدام دنیا')} options={[{ value: 'flat', label: t('A flat sheet', 'کاغذِ صاف') }, { value: 'saddle', label: t('A saddle', 'زین') }, { value: 'ball', label: t('A ball', 'کره') }]} />
		<Slider bind:value={deg} min={-88} max={88} step={1} label={t('Turn the line', 'خط را بچرخانید')} format={(v) => `${v < 0 ? '−' : ''}${num(Math.abs(v))}°`} />
		<Button disabled={world === 'ball'} active={wide} onclick={() => (wide = !wide)}>{wide ? t('A smaller piece', 'تکه‌ای کوچک‌تر') : t('A larger piece of it', 'تکه‌ای بزرگ‌تر از آن')}</Button>
	</Controls>
</div>

<style>
	.worlds {
		padding-top: 0.3rem;
	}
	.says,
	.rule {
		max-width: 38rem;
		margin: 0.4rem auto 0 !important;
		padding: 0 1rem;
		text-align: center;
		text-indent: 0;
		text-wrap: balance;
	}
	.says {
		min-height: 3.3em;
		color: var(--ink-bright);
	}
	.rule {
		min-height: 3.2em;
		margin: 0.1rem auto 0.5rem !important;
		font-size: 0.93rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	@container figure (max-width: 30rem) {
		.says {
			min-height: 5em;
		}
		.rule {
			min-height: 4.8em;
		}
	}
</style>
