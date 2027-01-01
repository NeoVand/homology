<script lang="ts">
	// Figure: cobordisms between circles. A surface W whose rims are two circles
	// below and one above (a pair of pants), or two below and none, or one and
	// none; a horizontal slice moves up, and its circles merge or vanish.
	import { isFa, t } from '$lib/i18n';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { PauseIcon, PlayIcon } from '$lib/icons';
	import { tex } from '$lib/katex/render';
	import { gradient, project } from '$lib/figures/topology/manifolds/implicit';
	import { laidLine, onSurface } from '$lib/three/lay';
	import { disposeTree, glassMesh } from '$lib/three/materials';
	import { smoothLoop } from '$lib/three/surfaces';
	import type * as THREE_NS from 'three';
	import { field, heightOf, mesh, saddle, sliceCurves, slices, type Kind } from './cobordism';

	let kind = $state<Kind>('pants');
	/** the height of the slice, from 0 (the bottom rims) to 1 */
	let height = $state(0.3);
	let playing = $state(false);
	let api: { show(k: Kind): void; slice(k: Kind, h: number): void } | null = null;

	const h = $derived(2 * height - 1);
	const count = $derived(slices(kind, h));
	const pinch = $derived(saddle[kind] !== null && Math.abs(h - saddle[kind]!) < 0.011);

	function setup({ THREE, scene, invalidate, label }: SceneContext) {
		let body = new THREE.Group();
		let cut = new THREE.Group();
		scene.add(body, cut);
		const q: [number, number, number] = [0, 0, 0];
		const q2: [number, number, number] = [0, 0, 0];
		/** curves that lie in the surface; a rim keeps the half of its line that is on the surface (`side`: above it or below it) */
		const lines = (k: Kind, curves: [number, number, number][][], color: 'gold' | 'teal', width: number, side: 0 | 1 | -1 = 0) => {
			const g = new THREE.Group();
			const f = field(k);
			const bring = (p: THREE_NS.Vector3, n: THREE_NS.Vector3) => {
				project(f, p.toArray(q) as typeof q, 2);
				gradient(f, q[0], q[1], q[2], q2);
				p.fromArray(q);
				n.fromArray(q2).normalize();
			};
			const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
			for (const c of curves) {
				const [surface, way] = onSurface(smoothLoop(c.map((p) => new THREE.Vector3(...p))), bring);
				const up = surface(0, 0.01, a).y > surface(0, 0, b).y ? 1 : -1;
				g.add(laidLine(surface, way, { color, width, n: 180, least: side ? 0.9 : 0, hidden: 1.3, border: side ? (_, s) => s * up * side : undefined, order: side ? 8 : 9 }));
			}
			return g;
		};
		const names = {
			M: label([0, -1.25, 0], tex('M'), { className: 'teal' }),
			N: label([0, 1.25, 0], tex('N'), { className: 'teal' }),
			W: label([0, 0, 0], tex('W'), {})
		};
		function show(k: Kind) {
			scene.remove(body);
			disposeTree(body);
			body = new THREE.Group();
			const m = mesh(k);
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.Float32BufferAttribute(m.position, 3));
			geo.setAttribute('normal', new THREE.Float32BufferAttribute(m.normal, 3));
			geo.setAttribute('uv', new THREE.Float32BufferAttribute(m.uv, 2));
			geo.setIndex(m.index);
			geo.userData.oriented = true;
			body.add(glassMesh(geo, { opacity: 0.55, grid: [0, 0], hue: 0.05, film: 1.2 }));
			body.add(lines(k, sliceCurves(k, -1), 'teal', 0.032, 1));
			if (k === 'pants') body.add(lines(k, sliceCurves(k, 1), 'teal', 0.032, -1));
			scene.add(body);
			names.M.position.set(0, heightOf(k, -1) - (k === 'dome' ? 0.16 : 0), k === 'dome' ? 1.3 : 0);
			names.N.show(k === 'pants');
			names.N.position.set(0, 1.28, 0);
			names.W.position.set(0, k === 'pants' ? 0.5 : k === 'arch' ? 0.2 : 0.1, 0);
			invalidate();
		}
		function slice(k: Kind, x: number) {
			scene.remove(cut);
			disposeTree(cut);
			// at the saddle itself the two circles touch in one point; draw the slice a hair above it
			const s = saddle[k];
			const at = s !== null && Math.abs(x - s) < 0.004 ? s + 0.004 : x;
			cut = lines(k, sliceCurves(k, Math.min(at, k === 'pants' ? 1 : 0.9995)), 'gold', 0.024);
			if (x >= 1 && k !== 'pants') cut.visible = false;
			scene.add(cut);
			invalidate();
		}
		api = { show, slice };
		show(kind);
		slice(kind, h);
		return { dispose: () => (api = null) };
	}
	$effect(() => {
		const k = kind;
		api?.show(k);
	});
	$effect(() => {
		const k = kind;
		const x = h;
		api?.slice(k, x);
	});
	// the film: from the bottom to the top in about five seconds
	$effect(() => {
		if (!playing) return;
		let last = performance.now();
		let id = requestAnimationFrame(function step(now) {
			height = Math.min(1, height + (now - last) / 5000);
			last = now;
			if (height >= 1) playing = false;
			else id = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(id);
	});
	function play() {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			height = height < 1 ? 1 : 0;
			return;
		}
		if (!playing && height >= 1) height = 0;
		playing = !playing;
	}

	const M = $derived(kind === 'dome' ? 'S^1' : 'S^1\\sqcup S^1');
	const N = $derived(kind === 'pants' ? 'S^1' : '\\varnothing');
</script>

<div>
	<Scene3D
		{setup}
		height={400}
		camera={{ position: [1.75, 2.05, 6.1], target: [0, 0.02, 0], fov: 34 }}
		controls={{ autoRotate: true, autoRotateSpeed: 0.5, zoom: false }}
		label={t(
			'A glass surface with teal rims and a golden horizontal slice through it. Low down the slice is one or two circles; on the way up two circles may merge into one, or everything may vanish',
			'یک سطحِ شیشه‌ای با لبه‌های فیروزه‌ای و یک برشِ افقیِ طلایی. برش آن پایین یک یا دو دایره است، و هر چه بالاتر برود ممکن است دو دایره یکی شوند یا همه‌چیز ناپدید شود'
		)}
	/>
	<div class="readout ui" aria-live="polite">
		<span class="eq"><TeX tex={`M = \\textcolor{#5fd6cf}{${M}}`} /><TeX tex={`N = \\textcolor{#5fd6cf}{${N}}`} /><TeX tex={'\\partial W = M\\sqcup N'} /></span>
		<span>
			{#if isFa()}
				برش در این ارتفاع: <b>{pinch ? 'دو دایره که در یک نقطه به هم خورده‌اند' : count === 2 ? 'دو دایره' : count === 1 ? 'یک دایره' : 'هیچ'}</b>
			{:else}
				the slice at this height: <b>{pinch ? 'two circles touching in one point' : count === 2 ? 'two circles' : count === 1 ? 'one circle' : 'nothing'}</b>
			{/if}
		</span>
	</div>
	<Controls>
		<Segmented
			bind:value={kind}
			label={t('Cobordism', 'کوبوردیسم')}
			options={[
				{ value: 'pants', label: t('two circles to one', 'دو دایره به یکی') },
				{ value: 'arch', label: t('two circles to nothing', 'دو دایره به هیچ') },
				{ value: 'dome', label: t('one circle to nothing', 'یک دایره به هیچ') }
			]}
		/>
		<Button icon={playing ? PauseIcon : PlayIcon} onclick={play}>{playing ? t('Pause', 'توقف') : t('Play', 'پخش')}</Button>
		<Slider bind:value={height} min={0} max={1} step={0.005} label={t('Height of the slice', 'ارتفاعِ برش')} format={(v) => v.toFixed(2)} oninput={() => (playing = false)} />
	</Controls>
</div>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: baseline;
		gap: 0.3rem 2rem;
		padding: 0.5rem 1rem 0.8rem;
		text-align: center;
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.readout b {
		color: var(--gold-bright);
	}
	.eq {
		display: inline-flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.2rem 1.6rem;
		direction: ltr;
		font-size: 1rem;
		color: var(--ink);
	}
</style>
