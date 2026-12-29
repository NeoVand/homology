<script lang="ts">
	// Lights that are off or on (from the third film). Every new light doubles the list of all the ways; the list has a
	// shape, a line, a square, a cube and the shadow of the next cube; and stood on one corner the shape sorts the list by
	// how many lights are on. It is all one picture: the columns of the list fly to the corners.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { V } from '$lib/three/glassware';
	import { disposeTree, type PaletteName } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Beads, Lamp } from '$lib/three/rings';
	import { Tag } from '$lib/three/tags';
	import { Thread } from '$lib/three/thread';
	import { between, fit } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { shadow, standing } from '$lib/figures/prelude/toolkit/toolkit';

	const HUES: PaletteName[] = ['gold', 'teal', 'violet', 'rose'];
	const NAMES = [t('first light', 'چراغِ اول'), t('second light', 'چراغِ دوم'), t('third light', 'چراغِ سوم'), t('fourth light', 'چراغِ چهارم')];
	type Look = 'list' | 'shape' | 'corner';
	let view = $state<Look>('list');
	let n = $state(3);
	/** the lights as the reader has set them: one bit each */
	let set = $state(5);
	const on = (j: number) => (set >> j) & 1;

	let api = $state.raw<{ wake(): void } | null>(null);
	function lights(v: number) {
		n = v;
		set &= (1 << v) - 1;
		api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, reducedMotion, onFrame, invalidate } = ctx;
		const G = new THREE.Group();
		scene.add(G);
		const ALL = 16;
		const bit = (a: number, j: number) => (a >> j) & 1;
		const lamps = Array.from({ length: ALL }, (_, a) =>
			HUES.map((c, j) => {
				const m = new Lamp(0.27, c);
				G.add(m);
				return { m, j, on: bit(a, j) };
			})
		);
		const edges = Array.from({ length: ALL }, (_, a) => a).flatMap((a) =>
			[0, 1, 2, 3]
				.filter((d) => !bit(a, d))
				.map((d) => {
					const x = new Thread(12, { width: 1.9, halo: 13, waves: 0.5, tone: HUES[d], phase: 0.13 * a });
					G.add(x.mesh);
					return { a, b: a | (1 << d), d, x };
				})
		);
		const dots = new Beads(ALL + 1, 0.1, 'gold', 'ivory');
		G.add(dots.g);
		const counts = [0, 1, 2, 3, 4].map(() => new Tag(ctx, '1', { size: 1.35, color: 'var(--gold)' }));

		// how much of each light there is, where the reader's own choice stands, and which picture is seen
		const g = HUES.map((_, j) => new Follow(j < n ? 1 : 0, 3.2));
		const mine = HUES.map((_, j) => new Follow(on(j), 6));
		const shape = new Follow(view === 'list' ? 0 : 1, 3.2);
		const stand = new Follow(view === 'corner' ? 1 : 0, 3.2);
		const S = 1.3;
		const P = Array.from({ length: ALL }, () => V());
		const [at, right, up, v, w] = [V(), V(), V(), V(), V()];

		let clock = 0;
		const pose = () => {
			const k = g.map((x) => clamp(x.x));
			const [s, c] = [clamp(shape.x), clamp(stand.x)];
			// ── the list: a column for every way, and the second half of it comes with the last light ──
			const gx = lerp(1.18, 0.76, k[3]);
			const gy = lerp(0.86, 0.74, k[3]);
			const deep = 1 + k[1] + k[2] + k[3];
			const column = (m: (j: number) => number) => [0, 1, 2, 3].reduce((x, j) => x + (m(j) - 0.5) * (1 << j) * gx * k[j], 0);
			const row = (j: number) => (deep / 2 - 0.5 - j) * gy;
			const list = { x: ((1 + k[0] + 2 * k[1] + 4 * k[2] + 8 * k[3]) / 2) * gx, y: (deep / 2) * gy };
			// ── the shape: its corners lie in as many directions as there are lights ──
			const base = standing(k, c);
			const turn = (reducedMotion ? 0.35 : 0.24 * clock) * k[3] + 0.6 * c * k[3];
			const place = (m: (j: number) => number, out: typeof v, way = turn) => {
				const q = shadow(base, k.map((x, j) => (m(j) - 0.5) * 2 * x), way, k[3] * (1 - c));
				const f = S * (1 - 0.14 * k[3]);
				return out.set(q[0] * f, q[1] * f, q[2] * f);
			};
			for (let a = 0; a < ALL; a++) place((j) => bit(a, j), P[a]);

			// ── the camera: one place for the list, one for the shape, and between the two while one becomes the other ──
			const sway = 1.6 * Math.sin(0.3 * clock);
			const flat = 1 - k[2];
			const lies = () => fit(ctx, [-1, 1].flatMap((x) => [-1, 1].map((y) => V(x * list.x, y * list.y - 0.18))), { up: 5, side: -5 + sway, top: 20, bottom: 14, left: 16, right: 16 });
			const wide = S * lerp(1.5, 1.62, c);
			const stands = () => {
				// (while it turns through the fourth direction the camera stays where all of it can be seen all the time)
				const all = k[3] < 0.01 ? P : Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 12).flatMap((q) => P.map((_, a) => place((j) => bit(a, j), V(), turn + q)));
				return fit(ctx, all.flatMap((p) => [V(p.x - 0.4, p.y, p.z), V(p.x + 0.4, p.y, p.z), V(p.x, p.y + (p.y > 0.01 ? 0.5 : -0.5) * lerp(1, 0.3, k[3]), p.z)]), {
					up: lerp(lerp(19, 4, flat), 9, c),
					side: lerp(lerp(27, 0, flat), -24, c) + sway,
					top: 20,
					bottom: 14,
					left: lerp(16, narrow ? 12 : 60, c),
					right: lerp(16, narrow ? 58 : 120, c)
				});
			};
			between(ctx, s, lies, stands);
			right.setFromMatrixColumn(camera.matrixWorld, 0);
			up.setFromMatrixColumn(camera.matrixWorld, 1);

			// ── the lamps, on their way from the columns to the corners ──
			const near = (a: number) => [0, 1, 2, 3].reduce((q, j) => q * lerp(1, 1 - Math.abs(clamp(mine[j].x) - bit(a, j)), k[j]), 1);
			for (let a = 0; a < ALL; a++) {
				const top = a >> 3 ? 3 : a >> 2 ? 2 : a >> 1 ? 1 : a ? 0 : -1;
				const own = top < 0 ? 1 : seg(k[top], 0.01, 0.1);
				const fly = top < 0 ? 0 : Math.sin(Math.PI * k[top]);
				const x = column((j) => bit(a, j));
				const mark = near(a);
				const above = P[a].y > 0.01 ? 1 : -1;
				const many = k[0] + k[1] + k[2] + k[3];
				for (const { m, j, on } of lamps[a]) {
					const there = own * seg(k[j], j ? 0.45 : 0, 1) * lerp(1, 1 - k[3], seg(s, 0.5, 1));
					if (there < 0.004) {
						m.set(0, 0);
						continue;
					}
					// (a copy goes up and over, it never slides through the others)
					v.set(x, row(j) + fly * (0.75 + 0.45 * top) * gy, 0.9 * fly);
					w.copy(P[a]).addScaledVector(right, (j - (many - 1) / 2) * 0.25).addScaledVector(up, above * 0.38);
					m.position.copy(v.lerp(w, s));
					m.scale.setScalar(lerp(lerp(0.94, 1.1, mark), 0.38, s) * lerp(1, 0.96, k[3]));
					m.set(there, on);
				}
				dots.set(a, P[a], own * seg(s, 0.55, 1), 0, lerp(1, 0.85, k[3]));
			}
			for (const { a, b, d, x } of edges) {
				const top = b >> 3 ? 3 : b >> 2 ? 2 : b >> 1 ? 1 : 0;
				const k0 = seg(k[top], 0.02, 0.4) * seg(k[d], 0.02, 0.5) * seg(s, 0.5, 1);
				if (k0 > 0.003) x.lay((q, o) => o.copy(P[a]).lerp(P[b], q));
				x.at(1, k0);
			}
			// ── the reader's own choice: a light under its column, and at its corner ──
			at.set(column((j) => clamp(mine[j].x)), -list.y - 0.2, 0);
			place((j) => clamp(mine[j].x), v);
			dots.set(ALL, at.lerp(v, s), 1, 1, lerp(0.95, 1.5, s));
			// ── how many corners there are on every floor ──
			const m = Math.round(k[0] + k[1] + k[2] + k[3]);
			const len = Math.sqrt(k[0] ** 2 + k[1] ** 2 + k[2] ** 2 + k[3] ** 2) || 1;
			const steady = 1 - clamp(4 * k.reduce((q, x) => Math.max(q, Math.min(x, 1 - x)), 0));
			let choose = 1;
			counts.forEach((q, i) => {
				if (i <= m) q.write(`${choose}`);
				choose = (choose * (m - i)) / (i + 1);
				const h = (((2 * i) / Math.max(1, m) - 1) * (k[0] ** 2 + k[1] ** 2 + k[2] ** 2 + k[3] ** 2)) / len;
				q.pin(v.set(0, h * S * (1 - 0.14 * k[3]), 0).addScaledVector(right, wide + 0.45));
				q.show(i <= m ? seg(c, 0.6, 1) * steady : 0, narrow ? 12 : 26);
			});
		};
		pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const go = [
				...g.map((x, j) => x.step(j < n ? 1 : 0, dt, reducedMotion)),
				...mine.map((x, j) => x.step(on(j), dt, reducedMotion)),
				shape.step(view === 'list' ? 0 : 1, dt, reducedMotion),
				stand.step(view === 'corner' ? 1 : 0, dt, reducedMotion)
			].some(Boolean);
			if (!reducedMotion) clock += dt;
			pose();
			return go ? true : reducedMotion ? false : undefined;
		});
		api = { wake: invalidate };
		return {
			dispose() {
				api = null;
				for (const q of counts) q.h.remove();
				disposeTree(G);
			}
		};
	}

	const ways = $derived(1 << n);
	const row = $derived.by(() => {
		const out = [1];
		for (let i = 0; i < n; i++) out.push((out[i] * (n - i)) / (i + 1));
		return out;
	});
	const eq = $derived(view === 'corner' ? `\\cyc{${row.join(' + ')}} = ${ways}` : n === 1 ? '2' : `${Array(n).fill('2').join('\\cdot ')} = 2^${n} = ${ways}`);
	const says = $derived.by(() => {
		if (view === 'list') return t(`${n === 1 ? 'One light can be off or on.' : `Every column is one way to set the ${['', '', 'two', 'three', 'four'][n]} lights.`} The bead marks yours.`, n === 1 ? 'یک چراغ یا خاموش است یا روشن. مهره انتخابِ شما را نشان می‌دهد.' : `هر ستون یکی از حالت‌های ${['', '', 'دو', 'سه', 'چهار'][n]} چراغ است. مهره حالتی را نشان می‌دهد که شما انتخاب کرده‌اید.`);
		if (view === 'corner')
			return [
				'',
				t('Below the light is off, above it is on.', 'پایین چراغ خاموش است و بالا روشن.'),
				t('None is on in one way, one in two, both in one.', 'هیچ‌کدام روشن نباشد: یک حالت. یکی: دو حالت. هر دو: یک حالت.'),
				t('None is on in one way, one in three, two in three, all of them in one.', 'هیچ‌کدام روشن نباشد: یک حالت. یکی: سه حالت. دو تا: سه حالت. هر سه: یک حالت.'),
				t('On every floor one more light is on.', 'در هر طبقه یک چراغِ دیگر هم روشن است.')
			][n];
		return [
			'',
			t('The two ends of a line. If you walk along it, the light is switched.', 'دو سرِ یک خط. اگر از یک سر به سرِ دیگر بروید، چراغ عوض می‌شود.'),
			t('The four corners of a square. Every side switches one light, the one of its own colour.', 'چهار گوشهٔ یک مربع. هر ضلع یک چراغ را عوض می‌کند، همان که هم‌رنگِ خودش است.'),
			t('The eight corners of a cube. Every edge switches one light, the one of its own colour.', 'هشت گوشهٔ یک مکعب. هر یال یک چراغ را عوض می‌کند، همان که هم‌رنگِ خودش است.'),
			t('Sixteen corners need one more direction than we have. This is the shadow of such a cube.', 'شانزده گوشه یک جهتِ دیگر می‌خواهد که ما نداریم. این سایهٔ چنین مکعبی است.')
		][n];
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 300 : 390}
		camera={{ position: [0, 1, 14], fov: 24 }}
		controls={false}
		animate
		label={view === 'list' ? t(`All ${ways} ways to set ${n} lights off or on`, `همهٔ ${ways} حالتِ خاموش و روشن بودنِ ${n} چراغ`) : t(`The ${ways} ways as the corners of a shape`, `${ways} حالت، هر کدام روی یک گوشهٔ شکل`)}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Segmented
		bind:value={() => view, (v: Look) => ((view = v), api?.wake())}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'list', label: t('List', 'فهرست') },
			{ value: 'shape', label: t('Shape', 'شکل') },
			{ value: 'corner', label: t('On one corner', 'روی یک گوشه') }
		]}
	/>
	<Slider bind:value={() => n, lights} min={1} max={4} step={1} label={t('Lights', 'چراغ‌ها')} />
	<div class="lamps" role="group" aria-label={t('Your choice', 'انتخابِ شما')}>
		{#each HUES.slice(0, n) as c, j (c)}
			<button type="button" class="lamp" class:on={on(j)} aria-pressed={!!on(j)} aria-label={NAMES[j]} style="--c:var(--{c})" onclick={() => ((set ^= 1 << j), api?.wake())}></button>
		{/each}
	</div>
</Controls>

<style>
	.readout {
		padding: 0.4rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 5.4rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 7rem;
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
	.lamps {
		display: flex;
		direction: ltr;
		gap: 0.55rem;
		min-width: 8.6rem;
	}
	.lamp {
		width: 1.75rem;
		height: 1.75rem;
		border-radius: 50%;
		padding: 0;
		cursor: pointer;
		border: 1.5px solid var(--c);
		background: color-mix(in srgb, var(--c) 9%, transparent);
		transition:
			background 0.25s,
			box-shadow 0.25s;
	}
	.lamp.on {
		background: var(--c);
		box-shadow: 0 0 0.9rem color-mix(in srgb, var(--c) 45%, transparent);
	}
	.lamp:focus-visible {
		outline: 2px solid var(--gold);
		outline-offset: 3px;
	}
</style>
