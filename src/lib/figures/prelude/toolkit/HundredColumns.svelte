<script lang="ts">
	// One to a hundred (from the third film): a staircase of columns, and the same staircase upside down comes down
	// on top of it in gold. Every column is then as high as all the others.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { Columns } from '$lib/three/columns';
	import { V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Touch, fit, onPlane } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { theme } from '$lib/theme';
	import { t } from '$lib/i18n';

	const MOST = 100;
	const PLAY = 3.6;
	let n = $state(MOST);
	/** the column that one looks at, from 1 */
	let at = $state(37);
	let gold = $state(false);
	/** and has all of it arrived? */
	let whole = $state(false);
	const k = $derived(Math.min(at, n));

	let api = $state.raw<{ wake(): void } | null>(null);
	let W = $state(800);
	const narrow = $derived(W < 560);

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		const G = new THREE.Group();
		scene.add(G);
		const [stairs, above] = [new Columns(MOST, { tint: 'violet', mix: theme.day ? 0.62 : 0, hue: 0.02 }), new Columns(MOST, { tint: 'gold' })];
		G.add(stairs.mesh, above.mesh);
		const [low, high] = [new Tag(ctx, String(k), { size: 1.15, color: 'var(--violet)' }), new Tag(ctx, String(n + 1 - k), { size: 1.15, color: 'var(--gold)' })];

		const [many, here] = [new Follow(n, 5), new Follow(k, 9)];
		let come = gold ? 1 : 0;
		let clock = 0;
		const v = V();
		const size = { w: 1, h: 4.2 };

		const pose = () => {
			const N = many.x;
			size.w = narrow ? 4.8 : 8.8;
			const [p, u] = [size.w / N, size.h / (N + 1)];
			const d = clamp(0.86 * p, 0.05, 0.5);
			// (many columns stand side by side without a gap: one that is narrower than a pixel would only flicker)
			const w = p * lerp(0.86, 1, seg(N, 30, 70));
			const strong = lerp(0.3, 0.8, seg(N, 10, 60));
			const now = come * PLAY;
			// the first two come down one at a time, and then the rest like a wave
			const start = (i: number) => (i === 0 ? 0 : i === 1 ? 0.75 : 1.4 + (1.5 * (i - 2)) / Math.max(1, N - 2));
			for (let i = 0; i < MOST; i++) {
				const on = clamp(N - i);
				const x = (i + 0.5) * p - size.w / 2;
				const g = come >= 1 ? 1 : come <= 0 ? 0 : seg(now, start(i), start(i) + 0.7);
				const mine = clamp(1 - Math.abs(i + 1 - here.x));
				// a light that walks through the staircase as long as nothing else happens
				const far = ((0.6 + clock * 0.32) % 2.4) - 0.5 - (i + 0.5) / N;
				const lit = Math.max(strong * mine, 0.45 * Math.exp(-far * far * 60) * (1 - come), 0.7 * clamp(1 - Math.abs(now - start(i) - 0.5) / 0.6) * (come > 0 && come < 1 ? 1 : 0));
				stairs.set(i, x, 0, (i + 1) * u, w, d, on, lit);
				const fall = 0.9 * (1 - g);
				// (a hair deeper than the stairs, so that the seam between them belongs to one of the two)
				above.set(i, x, (i + 1) * u + fall, (N + 1) * u + fall, w, d + 0.008, on * g, lit);
			}
			fit(ctx, [-1, 1].flatMap((x) => [0, 1].flatMap((y) => [-1, 1].map((z) => V((x * size.w) / 2, y * size.h, (z * d) / 2)))), {
				up: 6,
				side: (narrow ? -5 : -7) + 1.4 * Math.sin(0.3 * clock),
				top: 44,
				bottom: 40,
				left: 18,
				right: 18
			});
			// its two numbers, one below the column and one above it
			const x = (here.x - 0.5) * p - size.w / 2;
			const g = come >= 1 ? 1 : come <= 0 ? 0 : seg(now, start(here.x - 1) + 0.3, start(here.x - 1) + 0.8);
			low.write(String(k)).pin(v.set(x, 0, d / 2)).show(1, 0, 20);
			high.write(String(n + 1 - k)).pin(v.set(x, size.h, d / 2)).show(g, 0, -20);
		};

		const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
		const pick = (x: number, y: number) => {
			const q = onPlane(ctx, x, y, plane);
			if (q) at = Math.round(clamp(Math.floor((q.x / size.w + 0.5) * n) + 1, 1, n));
		};
		const touch = new Touch(ctx, {
			label: t('column', 'ستون'),
			scroll: 'pan-y',
			drag: pick,
			key: (dx, dy) => (at = clamp(k + dx + dy, 1, n)),
			value: () => ({ now: k, min: 1, max: n })
		});
		touch.el.addEventListener('pointermove', (e) => {
			if (e.pointerType !== 'mouse') return;
			const r = ctx.container.getBoundingClientRect();
			pick(e.clientX - r.left, e.clientY - r.top);
			invalidate();
		});

		pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			let go = [many.step(n, dt, reducedMotion), here.step(k, dt, reducedMotion)].some(Boolean);
			const goal = gold ? 1 : 0;
			if (come !== goal) {
				come = reducedMotion ? goal : goal ? Math.min(1, come + dt / PLAY) : Math.max(0, come - (2.6 * dt) / PLAY);
				if ((come >= 1) !== whole) whole = come >= 1;
				go = true;
			}
			if (!reducedMotion) clock += dt;
			pose();
			return go ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => {
			const [a, b] = [ctx.project(V(-size.w / 2, 0)), ctx.project(V(size.w / 2, size.h))];
			touch.place((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x), Math.abs(b.y - a.y));
		});
		api = { wake: invalidate };
		return {
			dispose() {
				api = null;
				touch.remove();
				disposeTree(G);
			}
		};
	}

	const list = $derived(n <= 6 ? Array.from({ length: n }, (_, i) => i + 1).join('+') : `1+2+3+\\cdots+${n}`);
	const eq = $derived(gold && whole ? `\\displaystyle\\sum_{k=1}^{${n}}k=\\frac{${n}\\cdot${n + 1}}{2}=\\cyc{${(n * (n + 1)) / 2}}` : `\\displaystyle\\sum_{k=1}^{${n}}k=${list}`);
	const says = $derived(
		gold
			? t(
					`\\(\\chn{${k}}+\\cyc{${n + 1 - k}}=${n + 1}\\). Every column is \\(${n + 1}\\) high, there are \\(${n}\\) of them, and half of all that is our sum.`,
					`\\(\\chn{${k}}+\\cyc{${n + 1 - k}}=${n + 1}\\). بلندیِ هر ستون \\(${n + 1}\\) است، \\(${n}\\) ستون داریم، و نصفِ همهٔ این‌ها جمعِ ماست.`
				)
			: t(`\\(${n}\\) columns, each one higher than the one before.`, `\\(${n}\\) ستون، هر کدام یکی بلندتر از قبلی.`)
	);
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 330 : 380}
		camera={{ position: [0, 2, 14], fov: 24 }}
		controls={false}
		animate
		label={t(`A staircase of ${n} columns${gold ? ', and the same one upside down on top of it: together a rectangle' : ''}`, `پلکانی از ${n} ستون${gold ? '، و همان پلکان وارونه روی آن: با هم یک مستطیل' : ''}`)}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Slider bind:value={() => n, (v) => ((n = v), api?.wake())} min={3} max={MOST} step={1} label={t('Up to', 'تا')} />
	<Button variant={gold ? undefined : 'gold'} onclick={() => ((gold = !gold), api?.wake())}>
		{gold ? t('Start again', 'از نو') : t('The same, upside down', 'همان پلکان، وارونه')}
	</Button>
</Controls>

<style>
	.readout {
		padding: 0.2rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 7rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 8.6rem;
		}
	}
	.eq {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 3.9rem;
		font-size: 1.12rem;
		color: var(--ink-bright);
		white-space: nowrap;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
