<script lang="ts">
	// The ladder of powers in glass (from the third film): one step to the right multiplies by the base, one step to the
	// left divides by it. Whoever climbs down comes past 1 and on, and there everything looks as it did higher up. With
	// base -1 every step is half a turn, and the ladder is a winding stair.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { Block, Spark, V } from '$lib/three/glassware';
	import { Helicoid } from '$lib/three/helicoid';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, clamp, lerp } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Thread } from '$lib/three/thread';
	import { Touch, change, fit } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';

	let base = $state(2);
	let n = $state(0);
	const HI = 3;
	const steps = Array.from({ length: 2 * HI + 1 }, (_, i) => i - HI);
	const go = (k: number) => {
		n = clamp(k, -HI, HI);
		api?.wake();
	};

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function choose(b: number) {
		const other = b < 0 !== base < 0;
		base = b;
		if (other) api?.renew();
		else api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);

	/** the value of a power, as a whole number or a fraction */
	const value = (b: number, k: number) => {
		const v = b ** Math.abs(k);
		return k >= 0 || b === -1 ? String(v) : `\\tfrac{1}{${v}}`;
	};
	const B = $derived(base < 0 ? '(-1)' : String(base));

	interface Picture {
		step(dt: number): boolean;
		pose(clock: number): void;
		dispose(): void;
	}

	/** the columns: each is as high as the one to its right, divided by the base */
	function columns(ctx: SceneContext): Picture {
		const { scene, THREE, reducedMotion } = ctx;
		const G = new THREE.Group();
		scene.add(G);
		const [gx, a, top] = narrow ? [1, 0.68, 4.7] : [1.72, 1.02, 3.5];
		const floor = -top / 2;
		const mist: [number, number] = [floor + 1.03 * top, floor + 1.32 * top];
		const LOW = 0.14;
		const blocks = steps.map((k) => {
			const b = new Block(a, 1, a, { r: 0.045, hue: 0.03 * (HI - k), mist });
			G.add(b);
			return b;
		});
		const arcs = steps.slice(1).map(() => {
			const x = new Thread(40, { width: 1.6, halo: 11, waves: 0.4, tone: 'gold' });
			G.add(x.mesh);
			return x;
		});
		const bead = new Spark('gold', 0.085, 7);
		G.add(bead);
		const names = steps.map((k) => ({
			power: new Tag(ctx, `${base}^{${k}}`, { size: narrow ? 0.92 : 1.12 }),
			value: new Tag(ctx, value(base, k), { size: narrow ? 1 : 1.3 })
		}));
		// how many steps above the chosen one still stand in the picture: with a larger base fewer of them
		const most = () => (base === 2 ? 3 : base === 3 ? 2 : 1);
		const [at, size, room] = [new Follow(n, 4.5), new Follow(Math.log(base), 4), new Follow(most(), 4)];
		const [v, p, q, m] = [V(), V(), V(), V()];
		const height = (k: number) => Math.min(1.6 * top, top * Math.exp(size.x * (k - Math.min(HI, at.x + room.x))));
		const head = (k: number, out: typeof v) => out.set(k * gx, floor + height(k) + 0.13, 0);
		const arc = (k: number, x: number, out: typeof v) => {
			// from the top of column k to that of its neighbour on the right
			head(k, p);
			head(k + 1, q);
			m.set((p.x + q.x) / 2 - 0.2, Math.max(p.y, q.y) + 0.34, 0);
			const y = 1 - x;
			return out.set(y * y * p.x + 2 * x * y * m.x + x * x * q.x, y * y * p.y + 2 * x * y * m.y + x * x * q.y, 0);
		};
		return {
			step: (dt) => [at.step(n, dt, reducedMotion), size.step(Math.log(base), dt, reducedMotion), room.step(most(), dt, reducedMotion)].some(Boolean),
			pose(clock) {
				steps.forEach((k, i) => {
					const h = height(k);
					const b = blocks[i];
					b.resize(a, Math.max(h, LOW));
					b.scale.y = Math.min(1, h / LOW);
					b.position.set(k * gx, floor + h / 2, 0);
					const near = clamp(1 - Math.abs(k - at.x));
					b.u.uLamp.value = 0.85 * near;
					if (i) {
						const seen = clamp((1.12 * top - h) / (0.12 * top));
						arcs[i - 1].lay((x, o) => arc(k - 1, x, o));
						arcs[i - 1].at(1, seen * (0.42 + 0.7 * clamp(1 - 2 * Math.abs(at.x - (k - 0.5)))));
					}
				});
				const k = clamp(Math.floor(at.x), -HI, HI - 1);
				bead.position.copy(arc(k, clamp(at.x - k), v));
				fit(ctx, [-1, 1].flatMap((x) => [floor, mist[1]].flatMap((y) => [-1, 1].map((z) => V(x * (HI * gx + a / 2), y, (z * a) / 2)))), {
					up: 9,
					side: -7 + 1.5 * Math.sin(0.3 * clock),
					top: 8,
					bottom: narrow ? 74 : 82,
					left: narrow ? 8 : 20,
					right: narrow ? 8 : 20
				});
				steps.forEach((k, i) => {
					const on = k === n;
					const { power, value: val } = names[i];
					v.set(k * gx, floor, a / 2);
					val.write(value(base, k)).paint(on ? 'var(--gold-bright)' : 'var(--ink-bright)').pin(v).show(1, 0, narrow ? 21 : 24);
					power.write(`${base}^{${k}}`).paint(on ? 'var(--gold-bright)' : 'var(--ink-dim)').pin(v).show(1, 0, narrow ? 53 : 60);
				});
			},
			dispose() {
				for (const { power, value: val } of names) [power, val].forEach((x) => x.h.el.remove());
				scene.remove(G);
				disposeTree(G);
			}
		};
	}

	/** the powers of -1: a line of numbers on every floor, and between two floors half a turn */
	function stair(ctx: SceneContext): Picture {
		const { scene, reducedMotion } = ctx;
		const [u, h] = narrow ? [1.02, 0.78] : [1.3, 0.72];
		const band = new Helicoid(1, u, 0.075, 2 * HI);
		scene.add(band.g);
		const bead = new Spark('gold', 0.13, 6);
		band.g.add(bead);
		const x0 = narrow ? -1.5 : -1.75;
		// (the phantoms are there so that the signs of equality stand one below the other)
		const names = steps.map((k) => new Tag(ctx, `(-1)^{${k}${k < 0 ? '' : '\\phantom{-}'}}=${k % 2 ? '\\chn{-1}' : '\\cyc{\\phantom{-}1}'}`, { size: narrow ? 1 : 1.18 }));
		const ends = [-1, 1].map((k) => new Tag(ctx, String(k), { size: 1.05, color: k < 0 ? 'var(--violet)' : 'var(--gold)' }));
		const at = new Follow(n, 3.6);
		const v = V();
		return {
			step: (dt) => at.step(n, dt, reducedMotion),
			pose(clock) {
				band.stack(Array(2 * HI).fill(h), Array(2 * HI).fill(1), 1, 0.25);
				band.g.position.x = x0;
				// (from the top floor to the one with the exponent 0 there are three half turns)
				band.g.rotation.set(0, Math.PI + 0.1 * Math.sin(0.35 * clock), 0);
				band.at(1, at.x * h, Math.PI * (HI - at.x), bead.position);
				const high = HI * h;
				fit(ctx, [V(x0 - u - 0.45, high + 0.3), V(x0 - u - 0.45, -high - 0.2), V(x0, 0, u), V(narrow ? 2.4 : 2.6, high), V(narrow ? 2.4 : 2.6, -high)], { up: 8, top: 22, bottom: 12, left: 12, right: 12 });
				steps.forEach((k, i) => names[i].pin(v.set(narrow ? 1.25 : 1.5, k * h, 0)).show(0.55 + 0.45 * clamp(1 - Math.abs(k - at.x))));
				ends.forEach((x, i) => x.pin(v.set(x0 + (i ? u : -u), high, 0)).show(1, 0, -20));
			},
			dispose() {
				for (const x of [...names, ...ends]) x.h.el.remove();
				scene.remove(band.g);
				disposeTree(band.g);
			}
		};
	}

	function setup(ctx: SceneContext) {
		const { reducedMotion, onFrame, beforeRender, invalidate, container } = ctx;
		const make = () => (base < 0 ? stair(ctx) : columns(ctx));
		let now = make();
		let wide = !narrow;
		let turning = base < 0;
		const swap = () => {
			now.dispose();
			now = make();
			[wide, turning] = [!narrow, base < 0];
			now.pose(clock);
		};
		let clock = 0;
		const touch = new Touch(ctx, {
			label: t('exponent', 'توان'),
			scroll: 'pan-y',
			drag: (x, y) => {
				// the column, or the floor, that is nearest to the pointer
				const p = (k: number) => ctx.project(turning ? V(0, k * (narrow ? 0.78 : 0.72)) : V(k * (narrow ? 1 : 1.72), 0, 0.4));
				const off = (k: number) => Math.abs(turning ? p(k).y - y : p(k).x - x);
				const k = steps.reduce((a, b) => (off(b) < off(a) ? b : a));
				if (k !== n) go(k);
			},
			key: (dx, dy) => go(n + dx + dy),
			value: () => ({ now: n, min: -HI, max: HI })
		});
		now.pose(0);
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			if (wide === narrow && turning === base < 0) swap();
			const go = now.step(dt);
			if (!reducedMotion) clock += dt;
			now.pose(clock);
			return go ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => {
			const [w, h] = [container.clientWidth, container.clientHeight];
			touch.place(w / 2, h / 2, w - 16, h - 8);
		});
		api = { wake: invalidate, renew: () => change(ctx, swap) };
		return {
			dispose() {
				api = null;
				touch.remove();
				now.dispose();
			}
		};
	}

	const eq = $derived(n > 1 ? `${B}^{${n}} = ${Array(n).fill(B).join('\\cdot ')} = ${value(base, n)}` : `${B}^{${n}} = ${value(base, n).replace('tfrac', 'dfrac')}`);
	const says = $derived.by(() => {
		if (base < 0)
			return n === 0
				? t('No half turn at all. The light is at \\(1\\).', 'هنوز هیچ نیم‌دوری نچرخیده‌ایم. نور روی \\(1\\) است.')
				: n % 2
					? t('An odd number of half turns. The light is on the other side, at \\(-1\\).', 'تعدادِ نیم‌دورها فرد است. نور آن طرف است، روی \\(-1\\).')
					: t('An even number of half turns. The light is back at \\(1\\).', 'تعدادِ نیم‌دورها زوج است. نور دوباره روی \\(1\\) است.');
		if (n > 1) return t(`One step to the left divides by \\(${base}\\).`, `هر قدم به چپ یک تقسیم بر \\(${base}\\) است.`);
		if (n === 1) return t('The base itself.', 'خودِ پایه.');
		if (n === 0) return t(`One step to the left of \\(${base}^1 = ${base}\\), so \\(${base}\\) divided by \\(${base}\\).`, `یک قدم به چپ از \\(${base}^1 = ${base}\\)، یعنی \\(${base}\\) تقسیم بر \\(${base}\\).`);
		return t(`Start at \\(1\\) and divide by \\(${base}\\)${n === -1 ? ' once' : n === -2 ? ' twice' : ' three times'}.`, `از \\(1\\) شروع کنید و ${n === -1 ? 'یک' : n === -2 ? 'دو' : 'سه'} بار بر \\(${base}\\) تقسیم کنید.`);
	});
	const plain = $derived(base < 0 ? '(−1)' : base);
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 370 : 380}
		camera={{ position: [0, 0, 14], fov: 24 }}
		controls={false}
		animate
		label={base < 0
			? t('A winding stair: on every floor a number line, and from floor to floor half a turn', 'یک پلکانِ مارپیچ: در هر طبقه یک محورِ عددها، و از هر طبقه تا بعدی نیم‌دور')
			: t(`The powers of ${base} as columns; one step to the right multiplies, one step to the left divides`, `توان‌های ${base} به شکلِ ستون؛ هر قدم به راست یک ضرب است و هر قدم به چپ یک تقسیم`)}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Segmented bind:value={() => base, choose} label={t('Base', 'پایه')} options={[2, 3, 10, -1].map((v) => ({ value: v, label: `\u2066${v < 0 ? '−1' : v}\u2069` }))} />
	<div class="pair">
		<Button disabled={n === -HI} onclick={() => go(n - 1)}>÷ {plain}</Button>
		<Button disabled={n === HI} onclick={() => go(n + 1)}>× {plain}</Button>
	</div>
</Controls>

<style>
	.pair {
		direction: ltr;
		display: flex;
		gap: 0.5rem;
	}
	.readout {
		padding: 0.2rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 6rem;
	}
	.eq {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 3.2rem;
		font-size: 1.15rem;
		color: var(--ink-bright);
		white-space: nowrap;
	}
	.sub {
		margin: 0.1rem 0 0;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 7.4rem;
		}
	}
</style>
