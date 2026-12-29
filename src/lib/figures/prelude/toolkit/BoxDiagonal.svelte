<script lang="ts">
	// An address in space has three numbers. The distance from the corner takes Pythagoras twice: once on
	// the floor, and once more in the upright triangle that stands on the floor's diagonal.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { AXES, address } from '$lib/three/board';
	import { Spark } from '$lib/three/glassware';
	import { faceMaterial, type PaletteName } from '$lib/three/materials';
	import { Follow } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { boxWire, chain, lattice } from '$lib/three/wire';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { texNum } from './toolkit';

	let x = $state(2);
	let y = $state(3);
	let z = $state(2);
	const K = 0.72;

	let api = $state.raw<{ wake(): void } | null>(null);
	function setup(ctx: SceneContext) {
		const { scene, THREE, invalidate, label, onFrame, reducedMotion } = ctx;
		// x comes towards the reader's left, y goes right, z goes up
		const at = (a: number, b: number, c: number, out = new THREE.Vector3()) => out.set((b - 2) * K, (c - 1.6) * K, (a - 2) * K);
		// the three rulers from the corner, and the floor
		const rulers = chain([at(4.5, 0, 0), at(0, 0, 0), at(0, 4.7, 0)], false, { width: 0.9, halo: 7, tone: 'ivory', order: 1.6 });
		const height = lattice([[at(0, 0, 0), at(0, 0, 3.8)]], { width: 0.9, halo: 7, tone: 'ivory', order: 1.6 });
		const floor = lattice(
			[1, 2, 3, 4].flatMap((i) => [
				[at(i, 0, 0), at(i, 4.4, 0)],
				[at(0, i, 0), at(4.4, i, 0)]
			]),
			{ width: 0.72, halo: 6, tone: 'blue', order: 1.5 }
		);
		rulers.fade(0.5);
		height.fade(0.5);
		floor.fade(0.42);
		scene.add(rulers.mesh, height.mesh, floor.mesh);
		label(at(5.15, 0.02, 0), tex('x'));
		label(at(0, 4.98, 0), tex('y'));
		label(at(0, 0, 4.05), tex('z'));

		const tri = (c: PaletteName) => {
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
			const m = new THREE.Mesh(g, faceMaterial(c, 0.2));
			m.renderOrder = 2;
			scene.add(m);
			return (P: InstanceType<typeof THREE.Vector3>[]) => {
				P.forEach((p, i) => g.attributes.position.setXYZ(i, p.x, p.y, p.z));
				g.attributes.position.needsUpdate = true;
			};
		};
		const [lower, upper] = [tri('rose'), tri('gold')];
		// the walk that the address describes, the two short cuts, and the box that has them as diagonals
		const [O, X, F, P] = Array.from({ length: 4 }, () => new THREE.Vector3());
		const walk = chain([O, X, F, P], false, { width: 2.1, halo: 13, tone: AXES.slice(0, 3), order: 4 });
		const cuts = lattice(
			[
				[O, F],
				[O, P]
			],
			{ width: 2.1, halo: 13, tone: ['rose', 'ivory'], order: 4 }
		);
		const box = boxWire(new THREE.Vector3(), new THREE.Vector3(1, 1, 1), { width: 0.8, halo: 6, tone: 'blue', order: 3 });
		box.fade(0.55);
		// (its sides along the walk and along the rulers are drawn already)
		const drawn = ['0,4', '4,5', '5,7', '0,1', '0,2'];
		box.E.forEach((e, i) => (box.k[i] = drawn.includes(e.join()) ? 0 : 1));
		const light = new Spark('gold', 0.1, 8);
		scene.add(walk.mesh, cuts.mesh, box.mesh, light);
		const tag = new Tag(ctx, address(x, y, z), { size: 1.05 });
		const now = [x, y, z].map((v) => new Follow(v, 9));
		const draw = () => {
			const [a, b, c] = now.map((f) => f.x);
			at(0, 0, 0, O);
			at(a, 0, 0, X);
			at(a, b, 0, F);
			at(a, b, c, P);
			walk.set([O, X, F, P]);
			cuts.set([O, F, O, P]);
			box.set(box.P.map((_, i) => at(i & 4 ? a : 0, i & 1 ? b : 0, i & 2 ? c : 0)));
			lower([O, X, F]);
			upper([O, F, P]);
			light.position.copy(P);
			// (beside the point, where the box never is)
			tag.write(address(x, y, z)).pin(P).show(1, 46, -17);
		};
		draw();
		onFrame((_, dt) => {
			const go = [x, y, z].map((v, i) => now[i].step(v, Math.min(dt, 0.05), reducedMotion)).some(Boolean);
			if (go) draw();
			return go;
		});
		api = { wake: invalidate };
		return { dispose: () => (api = null) };
	}
	$effect(() => {
		void [x, y, z];
		api?.wake();
	});
	const floor = $derived(x * x + y * y);
	const all = $derived(floor + z * z);
	const root = (n: number) => (Number.isInteger(Math.sqrt(n)) ? `\\sqrt{${n}} = ${Math.sqrt(n)}` : `\\sqrt{${n}} \\approx ${texNum(Math.sqrt(n))}`);
</script>

<Scene3D {setup} height={360} camera={{ position: [-2.1, 2.9, 7.6], target: [0.1, -0.24, 0], fov: 33 }} controls={{ autoRotate: false }} label={t('A point in space with the walk that leads to it and its distance from the corner', 'نقطه‌ای در فضا با راهی که به آن می‌رسد و فاصله‌اش از گوشه')} />
<div class="readout" aria-live="polite">
	<div>{@html renderMathInText(`${t('On the floor:', 'روی زمین:')} \\(\\cyc{${x}}^2 + \\bdy{${y}}^2 = \\hole{${floor}}\\)`)}</div>
	<div class="eq">{@html renderMathInText(`${t('Straight to the point:', 'یک‌راست تا نقطه:')} \\(\\hole{${floor}} + \\chn{${z}}^2 = ${all}\\)\u2003\\(${root(all)}\\)`)}</div>
</div>
<Controls>
	<Slider bind:value={x} min={0} max={4} step={1} label="x" />
	<Slider bind:value={y} min={0} max={4} step={1} label="y" />
	<Slider bind:value={z} min={0} max={3} step={1} label="z" />
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.6rem 1rem 0.8rem;
		color: var(--ink-dim);
	}
	.readout :global(.katex) {
		white-space: nowrap;
	}
	.eq {
		margin-top: 0.3rem;
		font-size: 1.08rem;
		color: var(--ink);
	}
</style>
