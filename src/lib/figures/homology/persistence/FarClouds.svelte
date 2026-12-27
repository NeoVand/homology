<script lang="ts">
	// Two clouds of points in four and in ten dimensions, from the first film (scene "data"). They turn there, and we
	// see a shadow in three. The bars grow with r, and no turning ever changes them.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { fitCamera } from '$lib/figures/topology/simplicial-complexes/kit3d';
	import { num, t } from '$lib/i18n';
	import { Lines, pixelsPerUnit } from '$lib/three/lines';
	import { color, pointCloud } from '$lib/three/materials';
	import { clamp, ease, lerp, TAU } from '$lib/three/motion';
	import { theme } from '$lib/theme';
	import Barcode, { type BarDatum } from './Barcode.svelte';
	import { clouds, DRAWN, shadowOfFour, shadowOfTen, type CloudName } from './clouds';
	import { bettiAt } from './ph';

	let name = $state<CloudName>('torus');
	let r = $state(0.17);
	let found = $state(false);
	const cloud = $derived(clouds[name]);
	const b = $derived(bettiAt(cloud.bars, r, 2));

	// the longest bars of each dimension
	const LONGEST = 8;
	const bars = $derived<BarDatum[]>([0, 1, 2].flatMap((dim) => cloud.bars.filter((x) => x.dim === dim).slice(0, LONGEST)).map((x, id) => ({ id, ...x })));

	// (kept outside the scene, which is built anew when day turns to night)
	let clock = 0;
	const rest = { torus: 0, circle: 0 };
	const seen = { torus: 1, circle: 0 };
	let api = $state.raw<{ wake(): void } | null>(null);
	$effect(() => {
		void [name, r, found];
		api?.wake();
	});

	function setup(ctx: SceneContext) {
		const { THREE, scene, camera, container } = ctx;
		fitCamera(ctx, 1.84);
		const inks = [color('gold'), color('rose'), color('violet'), color('teal')];
		const ink = (x: number) => {
			const y = (((x % 1) + 1) % 1) * 4;
			const i = Math.floor(y);
			return inks[i].clone().lerp(inks[(i + 1) % 4], y - i);
		};
		const make = (which: CloudName, scale: number, tilt: number, line: 'violet' | 'gold') => {
			const { points, near, dim } = clouds[which];
			const colors = new Float32Array(3 * points.length);
			points.forEach((p, i) => ink(Math.atan2(p[1], p[0]) / TAU).toArray(colors, 3 * i));
			const dots = pointCloud(new Float32Array(3 * points.length), { size: theme.day ? 0.4 : 0.55, colors });
			dots.frustumCulled = false;
			dots.renderOrder = 6;
			const lines = new Lines(near.length, { color: line, width: 0.011 });
			const g = new THREE.Group();
			g.add(lines.obj, dots);
			g.scale.setScalar(scale);
			g.rotation.x = tilt;
			g.position.y = 0.09;
			scene.add(g);
			const P = dots.geometry.attributes.position as import('three').BufferAttribute;
			const [a, c] = [new THREE.Vector3(), new THREE.Vector3()];
			return {
				at(time: number) {
					const k = ease(seen[which]);
					g.visible = k > 0.003;
					if (!g.visible) return;
					(dim === 4 ? shadowOfFour : shadowOfTen)(points, time, ease(rest[which]), (i, x, y, z) => P.setXYZ(i, x, y, z));
					P.needsUpdate = true;
					g.rotation.y = dim === 4 ? 0.16 * time : 0.42 * Math.sin(0.4 * time - 1);
					(dots.material as import('three').PointsMaterial).opacity = 0.95 * k;
					// each link comes in softly as r passes half its length
					lines.opacity = (theme.day ? 0.5 : 0.34) * (dim === 4 ? 1 : 0.72) * k;
					near.forEach(([i, j, half], n) => {
						const on = clamp((r - half) / 0.004);
						if (!on) return lines.hide(n);
						a.fromBufferAttribute(P, i);
						lines.set(n, a, c.fromBufferAttribute(P, j).sub(a).multiplyScalar(ease(on)).add(a));
					});
					lines.fit(scale * pixelsPerUnit(camera, container.clientHeight, camera.position.length()));
				}
			};
		};
		const both = { torus: make('torus', 1.04, 0.92, 'violet'), circle: make('circle', 1.55, 0.3, 'gold') };
		let stale = true;
		ctx.onFrame((_t, dt) => {
			const step = ctx.reducedMotion ? 1 : dt;
			let moving = stale;
			stale = false;
			const go = (o: Record<CloudName, number>, k: CloudName, to: number, seconds: number) => {
				if (o[k] === to) return;
				o[k] = to > o[k] ? Math.min(to, o[k] + step / seconds) : Math.max(to, o[k] - step / seconds);
				moving = true;
			};
			for (const k of ['torus', 'circle'] as const) {
				// one leaves before the other comes
				const other = k === 'torus' ? 'circle' : 'torus';
				if (k !== name) go(seen, k, 0, 0.45);
				else if (seen[other] === 0) go(seen, k, 1, 0.45);
				if (k !== name && seen[k] === 0) rest[k] = found ? 1 : 0;
				else go(rest, k, found ? 1 : 0, 2.8);
			}
			if (!ctx.reducedMotion) clock += Math.min(dt, 0.1);
			both.torus.at(clock);
			both.circle.at(clock);
			return moving || ctx.reducedMotion ? moving : undefined;
		});
		api = {
			wake() {
				stale = true;
				ctx.invalidate();
			}
		};
		return { dispose: () => (api = null) };
	}
</script>

<div class="fc">
	<Scene3D
		{setup}
		height={360}
		camera={{ position: [0, 0, 8.4], fov: 32 }}
		label={name === 'torus'
			? t('420 points of a space of four dimensions, turning there and seen in three', '۴۲۰ نقطه از یک فضای چهاربعدی که همان‌جا می‌چرخند و ما سایه‌شان را در سه بُعد می‌بینیم')
			: t('170 points of a space of ten dimensions, turning there and seen in three', '۱۷۰ نقطه از یک فضای ده‌بعدی که همان‌جا می‌چرخند و ما سایه‌شان را در سه بُعد می‌بینیم')}
	/>
	<div class="code">
		<div class="chips ui">
			<span class="chip"><TeX tex={`r = ${r.toFixed(2)}`} /></span>
			<span class="chip h0"><TeX tex={`b_0 = ${b[0]}`} /></span>
			<span class="chip h1"><TeX tex={`b_1 = ${b[1]}`} /></span>
			<span class="chip h2"><TeX tex={`b_2 = ${b[2]}`} /></span>
		</div>
		<Barcode
			{bars}
			xmax={1}
			now={r}
			growing
			dims={[0, 1, 2]}
			height={236}
			ticks={[0, 0.25, 0.5, 0.75, 1]}
			onscrub={(x) => (r = x)}
			label={t('The longest bars of the cloud in dimensions 0, 1 and 2', 'بلندترین میله‌های ابر در بُعدهای ۰ و ۱ و ۲')}
		/>
	</div>
	<Controls>
		<Segmented
			bind:value={name}
			label={t('Cloud', 'ابر')}
			options={[
				{ value: 'torus', label: t('in four dimensions', 'در چهار بُعد') },
				{ value: 'circle', label: t('in ten dimensions', 'در ده بُعد') }
			]}
		/>
		<Toggle bind:checked={found} label={t('Turn it until the shape shows', 'چرخاندن تا پیدا شدنِ شکل')} />
		<div class="play">
			<Timeline bind:value={r} max={1} duration={9} label={t('Growing r', 'بزرگ کردنِ r')} readout={(v) => `\u2066r = ${num(v.toFixed(2).replace('.', t('.', '٫')))}\u2069`} />
		</div>
	</Controls>
</div>

<style>
	.code {
		padding: 0.2rem 1rem 0.4rem;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 0.7rem;
		justify-content: center;
		margin-bottom: 0.3rem;
		direction: ltr;
		font-size: 0.95rem;
	}
	.chip {
		min-width: 4.4rem;
		color: var(--ink);
	}
	.h0 {
		color: var(--teal);
	}
	.h1 {
		color: var(--gold-bright);
	}
	.h2 {
		color: var(--rose);
	}
	@media (max-width: 640px) {
		.chips {
			gap: 0.3rem 0.95rem;
			font-size: 0.86rem;
		}
		.chip {
			min-width: 0;
		}
	}
	.play {
		display: flex;
		flex: 1 1 280px;
	}
</style>
