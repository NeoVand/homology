<script lang="ts">
	// An address in space has three numbers. The distance from the corner takes Pythagoras twice: once on
	// the floor, and once more in the upright triangle that stands on the floor's diagonal.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { disposeTree, faceMaterial, glowPoint, glowTube, type PaletteName } from '$lib/three/materials';
	import { curveOf } from '$lib/three/surfaces';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { texNum } from './toolkit';

	let x = $state(2);
	let y = $state(3);
	let z = $state(2);
	const K = 0.72;
	// x comes towards the reader's left, y goes right, z goes up
	const at = (a: number, b: number, c: number): [number, number, number] => [(b - 2) * K, (c - 1.6) * K, (a - 2) * K];

	let api = $state.raw<{ draw(x: number, y: number, z: number): void } | null>(null);
	function setup({ scene, THREE, invalidate, label }: SceneContext) {
		let group = new THREE.Group();
		scene.add(group);
		const v = (p: [number, number, number]) => new THREE.Vector3(...p);
		const line = (p: [number, number, number], q: [number, number, number], color: PaletteName | string, radius: number, halo = false) => {
			const [a, b] = [v(p), v(q)];
			return glowTube(curveOf((s, out) => out.copy(a).lerp(b, s)), { color, radius, halo });
		};
		// the three rulers from the corner, and the floor
		for (const [end, name] of [
			[at(4.5, 0, 0), 'x'],
			[at(0, 4.7, 0), 'y'],
			[at(0, 0, 3.8), 'z']
		] as [[number, number, number], string][]) {
			scene.add(line(at(0, 0, 0), end, '#8b8676', 0.012));
			label([end[0] * (name === 'y' ? 1.09 : 1), end[1] + (name === 'z' ? 0.18 : name === 'x' ? 0.22 : 0), end[2]], tex(name));
		}
		const lines: number[] = [];
		for (let i = 0; i <= 4; i++) lines.push(...at(i, 0, 0), ...at(i, 4, 0), ...at(0, i, 0), ...at(4, i, 0));
		const grid = new THREE.BufferGeometry();
		grid.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
		scene.add(new THREE.LineSegments(grid, new THREE.LineBasicMaterial({ color: '#8b8676', transparent: true, opacity: 0.35 })));
		const tag = label(at(2, 3, 2), '', { className: 'gold' });
		const tri = (a: [number, number, number], b: [number, number, number], c: [number, number, number], color: PaletteName) => {
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3));
			g.computeVertexNormals();
			return new THREE.Mesh(g, faceMaterial(color, 0.22));
		};
		api = {
			draw(a, b, c) {
				scene.remove(group);
				disposeTree(group);
				group = new THREE.Group();
				const [O, X, F, P] = [at(0, 0, 0), at(a, 0, 0), at(a, b, 0), at(a, b, c)];
				group.add(line(O, X, 'violet', 0.034), line(X, F, 'blue', 0.034), line(F, P, 'teal', 0.034));
				group.add(line(O, F, 'rose', 0.03), line(O, P, 'gold', 0.042, true));
				group.add(tri(O, X, F, 'rose'), tri(O, F, P, 'gold'));
				group.add(glowPoint(v(P), { color: 'gold', size: 0.12 }));
				scene.add(group);
				tag.set(tex(`(${a}, ${b}, ${c})`));
				tag.position.set(P[0], P[1] + 0.3, P[2]);
				invalidate();
			}
		};
		return { dispose: () => (api = null) };
	}
	$effect(() => {
		const [a, b, c] = [x, y, z];
		api?.draw(a, b, c);
	});
	const floor = $derived(x * x + y * y);
	const all = $derived(floor + z * z);
	const root = (n: number) => (Number.isInteger(Math.sqrt(n)) ? `\\sqrt{${n}} = ${Math.sqrt(n)}` : `\\sqrt{${n}} \\approx ${texNum(Math.sqrt(n))}`);
</script>

<Scene3D {setup} height={360} camera={{ position: [-2.1, 3.1, 7.6], target: [0.1, -0.1, 0], fov: 31 }} controls={{ autoRotate: false }} label={t('A point in space with the walk that leads to it and its distance from the corner', 'نقطه‌ای در فضا با راهی که به آن می‌رسد و فاصله‌اش از گوشه')} />
<div class="readout" aria-live="polite">
	<div>{@html renderMathInText(`${t('On the floor:', 'روی زمین:')} \\(\\textcolor{#f28db6}{${x}^2 + ${y}^2 = ${floor}}\\)`)}</div>
	<div class="eq">{@html renderMathInText(`${t('Straight to the point:', 'یک‌راست تا نقطه:')} \\(\\textcolor{#f4d79c}{${floor} + ${z}^2 = ${all}}\\)\u2003\\(\\textcolor{#f4d79c}{${root(all)}}\\)`)}</div>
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
