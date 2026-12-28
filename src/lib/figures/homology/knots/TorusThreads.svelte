<script lang="ts">
	// Threads on a torus (from the third film): how often the long way round, how often around the tube? The greatest
	// common divisor of the two numbers says how many threads it takes. Then the torus goes away, and the threads grow
	// into ropes of glass, so that one sees which of them are knotted.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { disposeTree, glassMesh, setGlassFade, type PaletteName } from '$lib/three/materials';
	import { Follow, lerp, seg } from '$lib/three/motion';
	import { Rope } from '$lib/three/rope';
	import { surfaceGeometry, torus } from '$lib/three/surfaces';
	import { Thread, type Path } from '$lib/three/thread';
	import { frame, turnable } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { num, t } from '$lib/i18n';
	import { halfway, onThread, threadKnot, torusThreads } from './torus';

	let view = $state<'threads' | 'ropes'>('threads');
	let p = $state(2);
	let q = $state(3);
	const now = $derived(torusThreads(p, q));

	let api = $state.raw<{ wake(): void } | null>(null);
	let W = $state(800);
	const narrow = $derived(W < 560);

	const TONES: PaletteName[] = ['gold', 'teal', 'violet', 'rose', 'blue', 'green', 'red'];

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, invalidate } = ctx;
		const [R, r] = [1.75, 0.78];
		const G = new THREE.Group();
		scene.add(G);
		const glass = glassMesh(surfaceGeometry(torus(R, r), 160, 72), { grid: [28, 12], gridStrength: 0.12 });
		G.add(glass);
		const above = torus(R, r + 0.03);

		interface Strand {
			path: Path;
			own: Thread;
			ghost: Thread;
			rope: Rope;
		}
		let strands: Strand[] = [];
		let shown = { p: 0, q: 0, half: 0, time: 1 };
		const clear = () => {
			for (const x of strands)
				for (const m of [x.own.mesh, x.ghost.mesh, x.rope.mesh]) {
					G.remove(m);
					disposeTree(m);
				}
			strands = [];
		};
		const build = () => {
			clear();
			const T = torusThreads(p, q);
			shown = { p, q, half: Math.min(0.1, 0.62 * halfway(p, q, R, r)), time: 1.5 + 0.5 * T.count };
			const turns = Math.max(T.long, T.tube);
			strands = Array.from({ length: T.count }, (_, k) => {
				const path: Path = (x, out) => {
					const [u, v] = onThread(T, k, x);
					above(u, v + 0.1, out);
					return out;
				};
				const make = (behind: boolean) => {
					const x = new Thread(240 * turns, { width: 2.1, halo: 14, waves: turns, tone: TONES[k], closed: true, phase: 0.13 * k, order: behind ? 4.8 : 5 });
					x.mesh.material.depthTest = !behind;
					x.lay(path);
					G.add(x.mesh);
					return x;
				};
				const rope = new Rope(190 * turns, 20, 0.004, { tint: TONES[k], tintMix: 0.7, hue: 0.1 + 0.17 * k });
				// (drawn before the torus, so that it is never cut by it while the glass fades)
				rope.mesh.children.forEach((m, i) => (m.renderOrder = 1.2 + 0.01 * k + 0.001 * i));
				rope.mesh.visible = false;
				G.add(rope.mesh);
				return { path, own: make(false), ghost: make(true), rope };
			});
			grown = reducedMotion ? 1 : 0;
			thick = -1;
		};
		let grown = 0;
		let thick = -1;
		const [bare, there] = [new Follow(view === 'ropes' ? 1 : 0, 2.4), new Follow(1, 9)];
		const hand = turnable(ctx, { up: 0, low: -0.75, high: 0.75 });
		let clock = 0;

		const pose = () => {
			const k = bare.x;
			setGlassFade(glass, 1 - k);
			const each = 1 / strands.length;
			// the ropes grow out of the threads once these are closed
			const now = k * seg(grown, 0.85, 1) * there.x;
			strands.forEach((x, i) => {
				const to = grown >= 1 ? 1 : seg(grown, i * each * 0.85, (i + 1) * each * 0.85);
				x.own.at(to, 1.2 * there.x * (1 - 0.85 * now));
				x.ghost.at(to, 0.2 * there.x * (1 - k));
				x.rope.mesh.visible = now > 0.002;
				if (now > 0.002 && now !== thick) {
					x.rope.r = lerp(0.004, shown.half, now);
					x.rope.lay(x.path);
				}
			});
			thick = now;
			G.rotation.y = hand.side + 0.12 * clock;
			const up = Math.min(89, Math.max(4, lerp(48, 74, k) + (hand.up * 180) / Math.PI));
			const s = Math.sin((up * Math.PI) / 180);
			frame(ctx, { w: 5.5, h: 2 * (2.53 * s + 0.82 * Math.sqrt(1 - s * s)) + 0.35, up });
			hand.cursor();
		};
		build();
		pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const other = shown.p !== p || shown.q !== q;
			const go = [bare.step(view === 'ropes' ? 1 : 0, dt, reducedMotion), there.step(other ? 0 : 1, dt, reducedMotion)];
			if (other && there.x < 0.02) {
				build();
				go.push(true);
			}
			if (grown < 1) {
				grown = Math.min(1, grown + dt / shown.time);
				go.push(true);
			}
			if (!reducedMotion && !hand.held) clock += dt;
			pose();
			return go.some(Boolean) || other || hand.held ? true : reducedMotion ? false : undefined;
		});
		api = { wake: invalidate };
		return {
			dispose() {
				api = null;
				clear();
				disposeTree(G);
			}
		};
	}

	const times = (n: number) => t(n === 1 ? 'once' : n === 2 ? 'twice' : `\\(${n}\\) times`, n === 1 ? 'یک بار' : `\\(${n}\\) بار`);
	const says = $derived.by(() => {
		const { count, long, tube } = now;
		const knot = threadKnot(long, tube);
		if (count === 1) {
			if (knot === '') return t('One thread is enough. It isn’t knotted: without the torus it is only a circle that has been bent.', 'یک نخ بس است. گره نخورده: چنبره را که بردارید فقط دایره‌ای است که خم شده.');
			const name = { '3_1': t('the trefoil', 'سه‌پَر'), '5_1': t('the cinquefoil', 'پنج‌پَر'), '7_1': t('the septafoil', 'هفت‌پَر') }[knot ?? ''];
			if (name) return t(`One thread is enough, and it is knotted. It is ${name}, \\(${knot}\\).`, `یک نخ بس است، و گره خورده. این ${name} است، \\(${knot}\\).`);
			return knot ? t(`One thread is enough, and it is knotted. The tables call it \\(${knot}\\).`, `یک نخ بس است، و گره خورده. اسمش در جدول‌ها \\(${knot}\\) است.`) : t('One thread is enough, and it is knotted.', 'یک نخ بس است، و گره خورده.');
		}
		const first = t(`It takes \\(${count}\\) threads. Each of them goes ${times(long)} the long way round and ${times(tube)} around the tube.`, `\\(${count}\\) نخ لازم است. هر کدام ${times(long)} دورِ چنبره می‌گردد و ${times(tube)} دورِ لوله‌اش.`);
		if (count === 2 && knot === '' && long * tube === 1) return first + t(' Together they are the Hopf link.', ' با هم پیوندِ هوپف‌اند.');
		if (count === 2 && knot === '' && long * tube === 2) return first + t(' Together they are Solomon’s knot.', ' با هم گرهِ سلیمان‌اند.');
		if (knot === '3_1') return first + t(' Both are trefoils.', ' هر دو سه‌پَرند.');
		return first;
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 320 : 400}
		camera={{ position: [0, 9, 8], fov: 24 }}
		controls={false}
		animate
		label={t(
			`${view === 'ropes' ? 'Ropes of glass that lie as if on a torus' : 'A torus of glass with threads on it'}: ${p} times the long way round, ${q} times around the tube, ${now.count} in all`,
			`${view === 'ropes' ? 'طناب‌های شیشه‌ای که انگار روی یک چنبره خوابیده‌اند' : 'چنبره‌ای شیشه‌ای با نخ‌هایی روی آن'}: ${num(p)} بار دورِ چنبره، ${num(q)} بار دورِ لوله، روی هم ${num(now.count)} تا`
		)}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(\\gcd(${p},${q}) = \\cyc{${now.count}}\\)`)}</div>
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Segmented
		bind:value={() => view, (v: 'threads' | 'ropes') => ((view = v), api?.wake())}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'threads', label: t('Threads', 'نخ') },
			{ value: 'ropes', label: t('Ropes', 'طناب') }
		]}
	/>
	<Slider bind:value={() => p, (v) => ((p = v), api?.wake())} min={1} max={7} step={1} label={t('The long way round', 'دورِ چنبره')} />
	<Slider bind:value={() => q, (v) => ((q = v), api?.wake())} min={1} max={7} step={1} label={t('Around the tube', 'دورِ لوله')} />
</Controls>

<style>
	.readout {
		padding: 0.2rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 5.4rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 8.2rem;
		}
	}
	.eq {
		font-size: 1.2rem;
		color: var(--ink-bright);
	}
	.sub {
		margin: 0.35rem 0 0;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
