<script lang="ts">
	// Figure: Lhuilier's exceptions. The picture frame and a slab with g square tunnels (V − E + F = 2 − 2g); a cube
	// with a cavity, whose surface is two spheres (4); a small cube on a big one, where one face is a ring (3) until
	// an extra edge cuts the ring open (2).
	import * as THREE from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { disposeTree } from '$lib/three/materials';
	import { isolateMath, num, t } from '$lib/i18n';
	import { cavityBox, crestedCube, pictureFrame, tunnelSlab, tunnelWalls, type QuadSurface } from './tunnels';
	import { meshCounts } from './mesh';
	import { buildPolyView, fitPositions, type PolyViewOptions } from './poly3d';
	import { fitCamera } from '../simplicial-complexes/kit3d';

	type Mode = 'frame' | 'slab' | 'cavity' | 'crest';
	let mode = $state<Mode>('frame');
	let g = $state(2);
	let cut = $state(false);
	const key = $derived(mode === 'slab' ? `slab-${g}` : mode === 'crest' ? `crest-${cut}` : mode);
	const build = (): QuadSurface => (mode === 'frame' ? pictureFrame(3, 1.2, 1) : mode === 'slab' ? tunnelSlab(g) : mode === 'cavity' ? cavityBox() : crestedCube(cut));
	const c = $derived(meshCounts(build()));

	let show = $state.raw<(() => void) | null>(null);
	$effect(() => {
		void key;
		show?.();
	});

	function setup(ctx: SceneContext) {
		const { scene, invalidate } = ctx;
		const offFit = fitCamera(ctx, 2.2);
		const holder = new THREE.Group();
		scene.add(holder);
		let built = '';
		let group: THREE.Group | null = null;
		const draw = () => {
			if (key === built) return;
			if (group) {
				holder.remove(group);
				disposeTree(group);
			}
			const s = build();
			const flat = mode === 'frame' || mode === 'slab';
			holder.rotation.set(flat ? 0.62 : 0.34, flat ? 0.35 : 0.5, 0);
			const o: PolyViewOptions = { edgeRadius: 0.016, vertexSize: 0.038, faceOpacity: flat ? 0.68 : 0.5, hues: 7 };
			const walls = flat ? tunnelWalls(s) : new Set<number>();
			if (flat) o.faceStyle = (i) => (walls.has(i) ? { opacity: 0.2, hue: 0 } : undefined);
			if (mode === 'cavity') o.faceStyle = (i) => (i < 6 ? { opacity: 0.16 } : { opacity: 0.8 });
			if (mode === 'crest') {
				const ring = crestedCube(cut).ring;
				o.patches = (i) => (i === 0 ? ring : undefined);
				o.faceStyle = (i) => (i === 0 ? { opacity: 0.1, hue: 0 } : undefined);
			}
			const v = buildPolyView(fitPositions(s.pos, mode === 'frame' ? 1.75 : mode === 'slab' ? 2.15 : mode === 'cavity' ? 1.85 : 1.95), s.faces, o);
			walls.forEach((i) => v.setFace(i, 'rose', 0.3));
			if (mode === 'crest') {
				// rose while the ring has a hole in it, green once the new edge has made it a disk
				v.setFace(0, cut ? 'green' : 'rose', cut ? 0.42 : 0.55);
				if (cut) v.edgeList.forEach(([a, b], i) => a === 7 && b === 11 && v.setEdge(i, 'gold', 2.2));
			}
			group = v.group;
			holder.add(group);
			built = key;
			invalidate();
		};
		show = draw;
		draw();
		return {
			dispose() {
				offFit();
				show = null;
			}
		};
	}

	const name = $derived(
		mode === 'frame'
			? t('Lhuilier’s picture frame', 'قاب عکسِ لوئیلیه')
			: mode === 'slab'
				? g === 0
					? t('A slab with no tunnel', 'تخته‌ای بی‌تونل')
					: t(`A slab with ${g} tunnel${g === 1 ? '' : 's'}`, `تخته‌ای با ${num(g)} تونل`)
				: mode === 'cavity'
					? t('A box with a cavity', 'جعبه‌ای با یک کاواک')
					: t('A cube on a cube', 'مکعبی روی مکعب')
	);
	const second = $derived(
		mode === 'frame'
			? '2 - 2g = 2 - 2\\cdot 1 = 0'
			: mode === 'slab'
				? `2 - 2g = 2 - 2\\cdot ${g} = ${2 - 2 * g}`
				: mode === 'cavity'
					? '2 + 2 = 4'
					: cut
						? '3 - 1 = 2'
						: '2 + 1 = 3'
	);
	const tip = $derived(
		mode === 'frame'
			? t(
					'Not 2! Each face is a flat polygon and every edge joins two faces, but there is a tunnel (rose) through the solid.',
					'حاصل ۲ نیست! هر وجه یک چندضلعیِ تخت است و هر یال دو وجه را به هم می‌رساند، ولی تونلی (صورتی) از میان جسم می‌گذرد.'
				)
			: mode === 'slab'
				? t('Each tunnel lowers V − E + F by 2. Add one with +.', isolateMath('هر تونل V − E + F را ۲ واحد کم می‌کند. با دکمهٔ + یکی اضافه کنید.'))
				: mode === 'cavity'
					? t(
							'The surface is in two pieces, the outer skin and the wall of the cavity. Each is a sphere, and each gives 2.',
							'سطح این جسم دو تکه است: پوستهٔ بیرونی و دیوارهٔ کاواک. هر کدام یک کره است و هر کدام ۲ می‌دهد.'
						)
					: cut
						? t('The new gold edge cuts the ring open. It is now a disk, and the count is right.', 'یالِ تازه (طلایی) حلقه را باز کرده است. حالا این وجه یک قرص است و شمارش درست از آب درمی‌آید.')
						: t('The rose face is a ring, not a disk. That spoils the count. Cut it open with one more edge.', 'وجهِ صورتی یک حلقه است، نه یک قرص، و همین شمارش را به هم می‌زند. با یک یالِ دیگر بازش کنید.')
	);
</script>

<div class="wrap">
	<div class="stage">
		<Scene3D
			{setup}
			height={400}
			camera={{ position: [0, 1.2, 6.2], fov: 38 }}
			controls={{ autoRotate: true, autoRotateSpeed: 0.5 }}
			label={t(
				'A polyhedron that breaks Euler’s formula, with its numbers of vertices, edges and faces',
				'چندوجهی‌ای که فرمول اویلر برایش درست درنمی‌آید، همراه با تعداد رأس‌ها، یال‌ها و وجه‌هایش'
			)}
		/>
	</div>
	<div class="side ui" aria-live="polite">
		<div class="name">{name}</div>
		<div class="counts">
			<div><span class="n v">{num(c.V)}</span><span class="k">{t('vertices', 'رأس')}</span></div>
			<div><span class="n e">{num(c.E)}</span><span class="k">{t('edges', 'یال')}</span></div>
			<div><span class="n f">{num(c.F)}</span><span class="k">{t('faces', 'وجه')}</span></div>
		</div>
		<div class="formula">
			<TeX
				tex={`\\textcolor{#f2d08f}{V} - \\textcolor{#5fd6cf}{E} + \\textcolor{#a493ff}{F} = ${c.V} - ${c.E} + ${c.F} = ${c.chi}`}
				display
			/>
			<TeX tex={second} display />
		</div>
		<p class="tip">{tip}</p>
	</div>
</div>
<div class="bar ui">
	<Segmented
		bind:value={mode}
		options={[
			{ value: 'frame', label: t('Picture frame', 'قاب عکس') },
			{ value: 'slab', label: t('Slab of cubes', 'تختهٔ مکعبی') },
			{ value: 'cavity', label: t('Cavity', 'کاواک') },
			{ value: 'crest', label: t('Cube on a cube', 'مکعب روی مکعب') }
		]}
		label={t('Which polyhedron', 'کدام چندوجهی')}
	/>
	{#if mode === 'slab'}
		<Stepper bind:value={g} min={0} max={4} label={t('Number of tunnels g', 'تعداد تونل‌ها، g')} />
	{:else if mode === 'crest'}
		<Toggle bind:checked={cut} label={t('Cut the ring with an edge', 'باز کردنِ حلقه با یک یال')} />
	{/if}
</div>

<style>
	.wrap {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		align-items: center;
	}
	.side {
		padding-block: 1rem 0.8rem;
		padding-inline: 0.4rem 1.3rem;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}
	.name {
		font-family: var(--font-elegant);
		font-size: 1.35rem;
		color: var(--ink-bright);
	}
	.counts {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.45rem;
	}
	.counts > div {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.45rem 0.2rem;
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid var(--line-faint);
	}
	.n {
		font-size: 1.5rem;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}
	.n.v {
		color: #f2d08f;
	}
	.n.e {
		color: #5fd6cf;
	}
	.n.f {
		color: #a493ff;
	}
	.k {
		font-size: 0.66rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.formula {
		color: var(--ink-bright);
		font-size: 0.92em;
		white-space: nowrap;
	}
	.formula :global(.math-block) {
		margin: 0.15rem 0;
	}
	.tip {
		font-size: 0.78rem;
		color: var(--ink-dim);
		margin: 0 !important;
		min-height: 5.2em;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.2rem;
		padding: 0.75rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	@media (max-width: 760px) {
		.wrap {
			grid-template-columns: minmax(0, 1fr);
		}
		.side {
			padding: 0.2rem 1rem 0.8rem;
		}
	}
</style>
