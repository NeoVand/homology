<script lang="ts">
	// The 3×3 torus on a doughnut: the generators a, b of H₁, the loop a sliding
	// to its homologous copy a′ while the strip between them fills with violet,
	// and the coherently oriented 2-cycle.
	import { isolateMath, t } from '$lib/i18n';
	import { onDestroy } from 'svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { surfaceGeometry } from '$lib/three/surfaces';
	import { ghostCore, shaderColor } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import { torusGrid } from './complexes';
	import { counterclockwise, type Pt } from './flat';
	import { buildFlat3D, mapPoint, mappedLoop, torusMap, glassUnderlay } from './surface3d';
	import { DynamicTube, ease } from '$lib/figures/topology/gluing/sheet';
	import * as THREE from 'three';
	import { fitCamera } from '../invariance/three-fit';

	type Mode = 'a' | 'b' | 'both' | 'slide' | 'shell';
	let mode = $state<Mode>('both');
	/** how far the loop a has slid: 0 on the seam, 1 on the next row of the grid */
	let slid = $state(0);

	const T = torusGrid();
	const eps = counterclockwise(T.L);
	const triCount = T.K.count(2);

	const readouts: Record<Mode, string> = $derived({
		a: `a = [0,1] + [1,2] - [0,2]\\;\\;(\\text{${t('around the hole', 'دورِ حفره')}})`,
		b: `b = [0,3] + [3,6] - [0,6]\\;\\;(\\text{${t('around the tube', 'دورِ لوله')}})`,
		both: 'H_1 \\cong \\Z[a] \\oplus \\Z[b] \\cong \\Z^2',
		slide: `a - a' = \\partial(\\text{${t('strip', 'نوار')}}) \\;\\Rightarrow\\; [a'] = [a]`,
		shell: 'T = \\textstyle\\sum \\pm t,\\;\\; \\partial T = 0,\\;\\; H_2 = \\Z[T]'
	});

	let api: { set(m: Mode, s: number): void } | null = null;

	// choosing "slide" plays the slide once; after that the timeline is the reader's
	let raf = 0;
	function halt() {
		cancelAnimationFrame(raf);
		raf = 0;
	}
	onDestroy(() => {
		if (raf) halt();
	});
	function choose(m: string) {
		halt();
		if (m !== 'slide') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			slid = 1;
			return;
		}
		slid = 0;
		const t0 = performance.now() + 350;
		const tick = (now: number) => {
			const x = Math.max(0, Math.min(1, (now - t0) / 2600));
			slid = ease(x);
			raf = x < 1 ? requestAnimationFrame(tick) : 0;
		};
		raf = requestAnimationFrame(tick);
	}

	function setup(ctx: SceneContext) {
		const { scene, label, invalidate } = ctx;
		// on narrow canvases pull the camera back so the whole torus stays in frame
		const unfit = fitCamera(ctx, 1.5, 0.75);
		const map = torusMap(1.6, 0.62);
		const glass = glassUnderlay(surfaceGeometry(map.fn, 160, 64), { opacity: 0.55, grid: [0, 0], brightness: 0.95 });
		scene.add(glass);
		// the glass itself is painted: the strip swept by the loop, or the whole surface
		const paint = (glass.userData.materials as THREE.ShaderMaterial[])[0].uniforms;
		paint.uHighlightColor.value = shaderColor('violet');
		const cx = buildFlat3D(T.L, map, { edgeRadius: 0.0095, lift: 0.012 });
		scene.add(cx.group);

		const row = (j: number): Pt[] => [0, 1, 2, 3].map((i) => [i, j]);
		const col = (i: number): Pt[] => [0, 1, 2, 3].map((j) => [i, j]);
		const loopA = mappedLoop(map, row(0), { color: 'gold', closed: false, radius: 0.03, xray: 0.3 });
		// where the slide began
		const trace = mappedLoop(map, row(0), { color: 'gold', closed: false, radius: 0.016, xray: 0.2 });
		const loopB = mappedLoop(map, col(0), { color: 'rose', closed: false, radius: 0.03, xray: 0.3 });
		scene.add(loopA, trace, loopB);

		// the sliding loop: the row y = s of the square, wrapped onto the torus
		const N = 120;
		const slider = new DynamicTube({ segments: N, radius: 0.032, color: 'gold', haloScale: 2.6 });
		slider.group.add(new THREE.Mesh((slider.group.children[0] as THREE.Mesh).geometry, ghostCore('gold', 0.3)));
		const ghost = slider.group.children[slider.group.children.length - 1] as THREE.Mesh;
		ghost.renderOrder = 9;
		ghost.frustumCulled = false;
		scene.add(slider.group);
		const pts = new Float32Array((N + 1) * 3);
		const p = new THREE.Vector3();
		const place = (s: number) => {
			for (let i = 0; i <= N; i++) {
				mapPoint(map, [(3 * (i % N)) / N, s], 0.014, p);
				p.toArray(pts, 3 * i);
			}
			slider.update(pts);
		};

		const lA = label(cx.vertexPosition(T.K.indexOf([1])).multiplyScalar(1.12), tex('a'), { className: 'gold' });
		const pB = cx.vertexPosition(T.K.indexOf([3])).multiplyScalar(1.05);
		pB.y += 0.32;
		const lB = label(pB, tex('b'), { className: 'rose' });
		// a′ is named beside the moving loop, a little way off the surface
		const lA2 = label(new THREE.Vector3(), tex("a'"), { className: 'gold' });

		api = {
			set(m, s) {
				loopA.visible = m === 'a' || m === 'both';
				loopB.visible = m === 'b' || m === 'both';
				slider.group.visible = trace.visible = m === 'slide';
				lA.show(loopA.visible || m === 'slide');
				lB.show(loopB.visible);
				lA2.show(m === 'slide' && s > 0.2);
				if (m === 'slide') {
					place(s);
					mapPoint(map, [1.42, s], 0.2, lA2.position);
				}
				paint.uHighlight.value = m === 'slide' ? 0.95 : m === 'shell' ? 0.5 : 0;
				paint.uHighlightRect.value.set(-1, 2, -1, m === 'slide' ? s / 3 : 2);
				for (let i = 0; i < triCount; i++) cx.setTri(i, null);
				cx.setOrientation(m === 'shell' ? eps : null, 0xd8ccff);
				invalidate();
			}
		};
		api.set(mode, slid);
		return {
			dispose: () => {
				unfit();
				api = null;
			}
		};
	}
	// read the state before touching `api`: with `api?.set(mode)` the argument is never
	// evaluated while api is null, so the effect would never subscribe to it
	$effect(() => {
		const m = mode;
		const s = slid;
		api?.set(m, s);
	});
</script>

<div class="tg">
	<Scene3D
		{setup}
		height={430}
		animate
		controls={{ autoRotate: true, autoRotateSpeed: 0.45 }}
		camera={{ position: [0, 3.4, 5.6] }}
		label={t(
			'A glass torus triangulated by the 3 by 3 grid, with the loop a around the hole and the loop b around the tube.',
			'چنبره‌ای شیشه‌ای که با شبکهٔ ۳ در ۳ مثلث‌بندی شده است، با طوقهٔ a به دور حفره و طوقهٔ b به دور لوله.'
		)}
	/>
	<div class="ctl ui">
		<Segmented
			bind:value={mode}
			onchange={choose}
			options={[
				{ value: 'a', label: 'a' },
				{ value: 'b', label: 'b' },
				{ value: 'both', label: t('a and b', 'a و b') },
				{ value: 'slide', label: t('slide a to a′', isolateMath('لغزاندن a تا a′')) },
				{ value: 'shell', label: t('the 2-cycle', '۲-دور') }
			]}
			label={t('What to show', 'چه چیزی نشان داده شود')}
		/>
		<div class="read"><TeX tex={readouts[mode]} /></div>
		<!-- the place of the timeline is kept in every mode, so that the page does not jump -->
		<div class="time" class:off={mode !== 'slide'} inert={mode !== 'slide'} onpointerdowncapture={halt} onkeydowncapture={halt}>
			<Timeline bind:value={slid} duration={2.6} from="a" to="a′" label={t('Slide the loop a to a′', isolateMath('لغزاندن طوقهٔ a تا a′'))} />
		</div>
	</div>
</div>

<style>
	.ctl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.2rem;
		align-items: center;
		justify-content: space-between;
		padding: 0.75rem 1.1rem 1rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.read {
		font-size: 1rem;
		color: var(--ink-bright);
		min-height: 1.6rem;
	}
	.time {
		flex: 1 1 100%;
		display: flex;
		transition: opacity 0.3s;
	}
	.time.off {
		visibility: hidden;
		opacity: 0;
	}
</style>
