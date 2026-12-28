<script lang="ts">
	// Figure: Lhuilier's exceptions. The picture frame, the same surface as a round torus cut by circles (from the
	// first film), and a slab with g square tunnels (V − E + F = 2 − 2g); a cube
	// with a cavity, whose surface is two spheres (4); a small cube on a big one, where one face is a ring (3) until
	// an extra edge cuts the ring open (2).
	import * as THREE from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { disposeTree, glassMesh, setGlassFade } from '$lib/three/materials';
	import Tally from './Tally.svelte';
	import { isolateMath, num, t } from '$lib/i18n';
	import { boxFaces, cavityBox, crestedCube, fitPositions, pictureFrame, tunnelSlab, tunnelWalls, type QuadSurface } from './tunnels';
	import { meshCounts } from './mesh';
	import { Lines, pixelsPerUnit } from '$lib/three/lines';
	import { clamp, ease } from '$lib/three/motion';
	import { CutTorus, torusCount } from './cutTorus';
	import { GlassSolid } from './glassSolid';
	import { fitCamera, polygonsGeometry } from '../simplicial-complexes/kit3d';

	type Mode = 'frame' | 'torus' | 'slab' | 'cavity' | 'crest';
	let mode = $state<Mode>('frame');
	let g = $state(2);
	let cut = $state(false);
	let halved = $state(false);
	const key = $derived(mode === 'slab' ? `slab-${g}` : mode === 'crest' ? `crest-${cut}` : mode);
	const build = (): QuadSurface => (mode === 'frame' ? pictureFrame(3, 1.2, 1) : mode === 'slab' ? tunnelSlab(g) : mode === 'cavity' ? cavityBox() : crestedCube(cut));
	const c = $derived(mode === 'torus' ? torusCount(halved) : meshCounts(build()));

	let wake: (() => void) | null = null;
	$effect(() => {
		void key;
		void halved;
		wake?.();
	});

	function setup(ctx: SceneContext) {
		const { scene, camera, canvas, invalidate, onFrame, beforeRender, reducedMotion } = ctx;
		const offFit = fitCamera(ctx, 2.4);
		const holder = new THREE.Group();
		scene.add(holder);
		let built = '';
		let group: THREE.Group | null = null;
		let round: CutTorus | null = null;
		/** what it is made of, in clear glass, and how these stand before one another */
		let parts: GlassSolid[] = [];
		let arrange: ((whole: number) => void) | null = null;
		const ones = new Float32Array(400).fill(1);
		const draw = () => {
			if (group) {
				holder.remove(group);
				disposeTree(group);
			}
			built = key;
			group = new THREE.Group();
			holder.add(group);
			const flat = mode === 'frame' || mode === 'slab' || mode === 'torus';
			holder.rotation.y = flat ? 0.35 : 0.5;
			round = null;
			parts = [];
			arrange = null;
			if (mode === 'torus') {
				round = new CutTorus();
				if (reducedMotion) round.finish(halved);
				group.add(round.group);
				return;
			}
			const s = build();
			if (flat) {
				const walls = tunnelWalls(s);
				const slab = mode === 'slab';
				// (the i-th tunnel of the slab lies between 2i + 1 and 2i + 2)
				const middle = (i: number) => s.faces[i].reduce((x, v) => x + s.pos[v][0], 0) / s.faces[i].length;
				parts = [
					new GlassSolid(fitPositions(s.pos, slab ? 2.15 : 1.75), s.faces, {
						bead: slab ? 0.036 : 0.055,
						tunnel: (i) => (walls.has(i) ? (slab ? Math.floor((middle(i) - 1) / 2) : 0) : -1),
						pieces: slab ? 5 : 14,
						fine: slab ? 0.62 : 0.85
					})
				];
				group.add(parts[0].group);
				return;
			}
			// two boxes, one in the other or one on the other
			const pos = fitPositions(s.pos, mode === 'cavity' ? 1.85 : 1.95);
			const [big, small] = [pos.slice(0, 8), pos.slice(8)];
			if (mode === 'cavity') {
				parts = [new GlassSolid(big, boxFaces(0), { fine: 0.85, bead: 0.055 }), new GlassSolid(small, boxFaces(0), { fine: 0.85, bead: 0.055 })];
				parts[1].stand(1.75, 2.9);
			} else {
				// the top of the big one is not a square but a ring, and the small one has no bottom
				const [TOP, BOTTOM] = [1, 0];
				parts = [new GlassSolid(big, boxFaces(0), { fine: 0.85, bead: 0.055, without: TOP }), new GlassSolid(small, boxFaces(0), { fine: 0.85, bead: 0.055, without: BOTTOM })];
				const at = (v: number) => new THREE.Vector3(...pos[v]);
				const color = cut ? 'green' : 'rose';
				const ring = glassMesh(polygonsGeometry(crestedCube(cut).ring.map((q) => q.map(at))), {
					grid: [0, 0],
					gridStrength: 0,
					film: 1,
					tint: color,
					tintMix: 0.8,
					brightness: 1.05,
					inner: { tint: color, tintMix: 0.8, brightness: 1 },
					opacity: 0.62,
					layers: 'all',
					sheen: [0.2, 0.26],
					rim: 0.12
				});
				const pane = ring.children[1] as THREE.Mesh;
				(pane.material as THREE.Material).depthTest = false;
				group.add(ring);
				// the edge that cuts it open
				const slit = cut ? new Lines(1, { color: 'gold', width: 0.03 }) : null;
				if (slit) {
					slit.mat.depthTest = false;
					slit.set(0, at(7), at(11));
					group.add(slit.obj);
				}
				const [eye, box] = [new THREE.Vector3(), group];
				arrange = (whole) => {
					// from above the small box stands before the big one, from below behind it
					const above = box.worldToLocal(eye.copy(camera.position)).y > pos[4][1];
					parts[0].stand(...((above ? [1, 3] : [3.2, 5.2]) as [number, number]));
					parts[1].stand(...((above ? [3.2, 5.2] : [1, 3]) as [number, number]));
					setGlassFade(ring, whole);
					pane.renderOrder = above ? 2 : 3.2;
					if (!slit) return;
					slit.fit(pixelsPerUnit(camera, canvas.clientHeight, camera.position.length()));
					slit.opacity = whole * (above ? 1 : 0.4);
					slit.obj.renderOrder = above ? 2.75 : 3.3;
				};
			}
			for (const p of parts) group.add(p.group);
		};
		draw();

		// one shape goes before the next one comes
		let whole = 1;
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			let moved = false;
			if (built !== key || whole < 1) {
				moved = true;
				whole = clamp(whole + (built !== key ? -dt / 0.22 : dt / 0.35));
				if (reducedMotion) whole = built === key ? 1 : 0;
				if (built !== key && whole === 0) draw();
				if (reducedMotion) whole = 1;
				round?.fade(ease(whole));
			}
			if (round && built === key && whole === 1) moved = round.play(reducedMotion ? Infinity : dt, halved) || moved;
			return moved;
		});
		const offDraw = beforeRender(() => {
			const scale = pixelsPerUnit(camera, canvas.clientHeight, camera.position.length());
			round?.look(camera.position, scale);
			arrange?.(ease(whole));
			for (const p of parts) p.draw({ V: ones, E: ones, F: ones }, camera.position, scale, ease(whole));
		});
		wake = invalidate;
		return {
			dispose() {
				offFit();
				offDraw();
				wake = null;
			}
		};
	}

	const name = $derived(
		mode === 'frame'
			? t('Lhuilier’s picture frame', 'قاب عکسِ لوئیلیه')
			: mode === 'torus'
				? t('A round torus', 'چنبرهٔ گرد')
				: mode === 'slab'
					? g === 0
						? t('A slab with no tunnel', 'تختهٔ بدون تونل')
						: t(`A slab with ${g} tunnel${g === 1 ? '' : 's'}`, `تخته با ${num(g)} تونل`)
					: mode === 'cavity'
						? t('A box with a cavity', 'جعبه‌ای با محفظه')
						: t('A cube on a cube', 'مکعب روی مکعب')
	);
	const second = $derived(
		mode === 'frame' || mode === 'torus'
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
					'این بار ۲ نشد! هر وجه یک چندضلعیِ تخت است و هر یال بینِ دو وجه، ولی یک تونل (صورتی) از وسطِ جسم رد می‌شود.'
				)
			: mode === 'torus'
				? halved
					? t(
							'Forty new edges and forty new faces: in the sum they cancel, as before. However you cut a torus into disks, you get 0.',
							'چهل یالِ تازه و چهل وجهِ تازه، که باز همدیگر را خنثی می‌کنند. تا وقتی تکه‌ها قرص باشند، چنبره را هر جور ببُرید صفر درمی‌آید.'
						)
					: t(
							'The frame is a torus with corners. Here is a smooth one, cut by eight circles one way and five the other. Again the sum is 0.',
							'قاب هم چنبره است، فقط گوشه دارد. این یکی گرد است و با هشت دایره از یک طرف و پنج دایره از طرفِ دیگر بریده شده. باز هم صفر می‌شود.'
						)
				: mode === 'slab'
					? t('Each tunnel lowers V − E + F by 2. Add one with +.', isolateMath('هر تونل V − E + F را ۲ تا پایین می‌آورد. با + یکی اضافه کنید.'))
					: mode === 'cavity'
						? t(
								'The surface is in two pieces, the outer skin and the wall of the cavity. Each is a sphere, and each gives 2.',
								'سطحِ این جسم دو تکه است: پوستهٔ بیرون و دیوارهٔ محفظه. هر کدام یک کره است و ۲ دارد.'
							)
						: cut
							? t('The new gold edge cuts the ring open. It is now a disk, and the count is right.', 'یالِ طلاییِ تازه وجهِ سوراخ‌دار را باز کرد. حالا این وجه قرص است و حساب درست درمی‌آید.')
							: t('The rose face is a ring, not a disk. That spoils the count. Cut it open with one more edge.', 'وجهِ صورتی وسطش سوراخ دارد و قرص نیست؛ حساب برای همین به هم خورده. با یک یالِ دیگر بازش کنید.')
	);
</script>

<div class="wrap">
	<div class="stage">
		<Scene3D
			{setup}
			height={400}
			camera={{ position: [0, 4.9, 6.9], fov: 30 }}
			controls={{ autoRotate: true, autoRotateSpeed: 0.5 }}
			label={t(
				'A polyhedron that breaks Euler’s formula, with its numbers of vertices, edges and faces',
				'چندوجهی‌ای که فرمول اویلر برایش درست نیست؛ تعداد رأس‌ها و یال‌ها و وجه‌هایش هم کنارش هست'
			)}
		/>
	</div>
	<div class="side ui" aria-live="polite">
		<div class="name">{name}</div>
		<Tally {c} />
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
			{ value: 'torus', label: t('Round torus', 'چنبرهٔ گرد') },
			{ value: 'slab', label: t('Slab of cubes', 'تختهٔ مکعبی') },
			{ value: 'cavity', label: t('Cavity', 'محفظه') },
			{ value: 'crest', label: t('Cube on a cube', 'مکعب روی مکعب') }
		]}
		label={t('Which polyhedron', 'کدام چندوجهی')}
	/>
	{#if mode === 'slab'}
		<Stepper bind:value={g} min={0} max={4} label={t('Number of tunnels g', 'تعداد تونل‌ها g')} />
	{:else if mode === 'torus'}
		<Toggle bind:checked={halved} label={t('Cut every face in two', 'هر وجه را دو نیم کنید')} />
	{:else if mode === 'crest'}
		<Toggle bind:checked={cut} label={t('Cut the ring with an edge', 'یک یال، تا وجه باز شود')} />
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
