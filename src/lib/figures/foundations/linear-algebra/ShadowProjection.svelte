<script lang="ts">
	// A rank-2 linear map from space to itself: every point slides along one
	// fixed direction k until it hits the floor, like a shadow cast by slanted
	// sunlight. The floor is the image (teal: 2 dimensions survive); the line
	// through the origin in direction k is the kernel (gold: 1 dimension is
	// crushed to 0). Every line parallel to k collapses to a single point: those
	// lines are the "fibres" (cosets of the kernel, in a paler, thinner gold),
	// and each becomes one (teal) point of the image.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import type * as T3 from 'three';
	import { glassMesh, glowTube, glowPoint, pointCloud, iridescent, color } from '$lib/three/materials';
	import { surfaceGeometry, plane } from '$lib/three/surfaces';
	import { tex } from '$lib/katex/render';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	// (t is the time of the animation here)
	import { t as tr } from '$lib/i18n';
	import { underWord } from './geom';

	let t = $state(0);
	let showFibres = $state(true);
	let api: { setT(v: number): void; setFibres(on: boolean): void } | null = null;

	// kernel direction in three.js coordinates (y is up; the floor y = 0 is the image)
	const KDIR: [number, number, number] = [0.55, 1, 0.35];

	function setup(ctx: SceneContext) {
		const { THREE, scene, invalidate, label } = ctx;
		const k = new THREE.Vector3(...KDIR);
		const kHat = k.clone().normalize();
		const xAxis = new THREE.Vector3(1, 0, 0);
		/** M_t p = p − t·(p_y / k_y)·k : slide toward the floor along k */
		const mapT = (p: T3.Vector3, tt: number, out: T3.Vector3) => out.copy(p).addScaledVector(k, (-tt * p.y) / k.y);

		// ── the floor: the image of the map (teal) ────────────────────────
		const floor = glassMesh(surfaceGeometry(plane(4.8, 4.8), 4, 4), {
			opacity: 0.45,
			grid: [12, 12],
			gridStrength: 1.0,
			gridColor: 'teal',
			tint: 0x0f3b38,
			tintMix: 0.9,
			film: 0,
			rim: 0.1,
			brightness: 1.1
		});
		floor.rotation.x = -Math.PI / 2;
		scene.add(floor);

		// faint axes
		const axisMat = new THREE.LineBasicMaterial({ color: color(0xebe5d5), transparent: true, opacity: 0.22 });
		for (const d of [
			[1, 0, 0],
			[0, 1, 0],
			[0, 0, 1]
		] as [number, number, number][]) {
			const g = new THREE.BufferGeometry().setFromPoints([
				new THREE.Vector3(...d).multiplyScalar(-2.6),
				new THREE.Vector3(...d).multiplyScalar(2.6)
			]);
			scene.add(new THREE.Line(g, axisMat));
		}

		// ── a glass cube and a lattice of points inside it ────────────────
		const cubeGeo = new THREE.BoxGeometry(1.8, 1.8, 1.8, 1, 1, 1);
		cubeGeo.translate(0.25, 0.55, -0.1);
		const cubeBase = (cubeGeo.attributes.position.array as Float32Array).slice();
		const cubeMat = iridescent({ opacity: 0.2, grid: [0, 0], tint: 'violet', tintMix: 0.35, film: 0.8, depthWrite: false });
		const cube = new THREE.Mesh(cubeGeo, cubeMat);
		cube.renderOrder = 3;
		scene.add(cube);

		const edgesGeo = new THREE.EdgesGeometry(cubeGeo);
		const edgeBase = (edgesGeo.attributes.position.array as Float32Array).slice();
		const edges = new THREE.LineSegments(
			edgesGeo,
			new THREE.LineBasicMaterial({ color: color(0xb9adff), transparent: true, opacity: 0.85 })
		);
		edges.renderOrder = 4;
		scene.add(edges);

		const pts: number[] = [];
		const cols: number[] = [];
		const cA = color(0x74a9ff);
		const cB = color(0xa493ff);
		for (let i = 0; i < 4; i++)
			for (let j = 0; j < 4; j++)
				for (let l = 0; l < 4; l++) {
					const x = 0.25 - 0.9 + (1.8 * i) / 3;
					const y = 0.55 - 0.9 + (1.8 * j) / 3;
					const z = -0.1 - 0.9 + (1.8 * l) / 3;
					pts.push(x, y, z);
					const c = cA.clone().lerp(cB, j / 3);
					cols.push(c.r, c.g, c.b);
				}
		const ptsBase = new Float32Array(pts);
		const cloud = pointCloud(ptsBase.slice(), { size: 0.22, colors: new Float32Array(cols) });
		cloud.renderOrder = 9;
		scene.add(cloud);

		// ── the kernel: the line through 0 in direction k (gold) ──────────
		const L = 2.4;
		const kernel = new THREE.Group();
		kernel.add(
			glowTube(new THREE.LineCurve3(new THREE.Vector3(-L, 0, 0), new THREE.Vector3(L, 0, 0)), {
				color: 'gold',
				radius: 0.035,
				segments: 8,
				haloScale: 3.4
			})
		);
		kernel.quaternion.setFromUnitVectors(xAxis, kHat);
		scene.add(kernel);

		// where the kernel used to be: a dashed ghost
		const ghostGeo = new THREE.BufferGeometry().setFromPoints([kHat.clone().multiplyScalar(-L), kHat.clone().multiplyScalar(L)]);
		const ghost = new THREE.Line(
			ghostGeo,
			new THREE.LineDashedMaterial({ color: color('gold'), dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0.5 })
		);
		ghost.computeLineDistances();
		scene.add(ghost);

		// the point the kernel is crushed to
		const origin = glowPoint([0, 0, 0], { color: 'gold', size: 0.055 });
		scene.add(origin);

		// ── fibres: other lines parallel to k (cosets of the kernel, pale gold),
		//    each landing on one point of the image (teal) ──────────────────
		const fibres = new THREE.Group();
		const fibreParts: T3.Group[] = [];
		const feet: [number, number, number][] = [
			[1.6, 0, 1.3],
			[-1.5, 0, 1.0],
			[1.4, 0, -1.6],
			[-1.3, 0, -1.4]
		];
		// a paler gold than the kernel, so the cosets read as the kernel's family
		const fibreMat = new THREE.LineBasicMaterial({ color: color('goldBright'), transparent: true, opacity: 0.75 });
		for (const f of feet) {
			const g = new THREE.Group();
			g.position.set(...f);
			g.quaternion.setFromUnitVectors(xAxis, kHat);
			const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.6, 0, 0), new THREE.Vector3(1.6, 0, 0)]);
			g.add(new THREE.Line(lg, fibreMat));
			fibres.add(g);
			fibreParts.push(g);
			fibres.add(glowPoint(f, { color: 'teal', size: 0.045, halo: 7 }));
		}
		scene.add(fibres);

		const kLabel = label([0, 0, 0], tr('kernel', 'هسته'), { className: 'gold tag sp-chip' });
		label([1.95, 0.04, 2.0], tr('image', 'نگاره'), { className: 'teal tag sp-chip' });

		const tmp = new THREE.Vector3();
		function setT(tt: number) {
			const write = (base: Float32Array, attr: T3.BufferAttribute) => {
				const arr = attr.array as Float32Array;
				for (let i = 0; i < base.length; i += 3) {
					tmp.set(base[i], base[i + 1], base[i + 2]);
					mapT(tmp, tt, tmp);
					arr[i] = tmp.x;
					arr[i + 1] = tmp.y;
					arr[i + 2] = tmp.z;
				}
				attr.needsUpdate = true;
			};
			write(cubeBase, cubeGeo.attributes.position as T3.BufferAttribute);
			cubeGeo.computeVertexNormals();
			write(edgeBase, edgesGeo.attributes.position as T3.BufferAttribute);
			write(ptsBase, cloud.geometry.attributes.position as T3.BufferAttribute);
			cubeGeo.computeBoundingSphere();
			edgesGeo.computeBoundingSphere();
			cloud.geometry.computeBoundingSphere();

			const s = Math.max(1 - tt, 0.0005);
			kernel.scale.set(s, 1, 1);
			for (const g of fibreParts) g.scale.set(s, 1, 1);
			kLabel.position.copy(kHat).multiplyScalar(L * s + 0.32 + 0.35 * tt);
			kLabel.set(tt > 0.97 ? tr('kernel → 0', 'هسته ← ۰') : tr('kernel', 'هسته'));
			invalidate();
		}
		api = {
			setT,
			setFibres(on: boolean) {
				fibres.visible = on;
				invalidate();
			}
		};
		setT(t);
		fibres.visible = showFibres;
		return {
			dispose: () => {
				api = null;
			}
		};
	}

	// Read the state *before* the optional call: if `api` is still null (the scene is
	// created lazily), `api?.setT(t)` would short-circuit without reading `t`, and the
	// effect would never run again.
	$effect(() => {
		const v = t;
		api?.setT(v);
	});
	$effect(() => {
		const on = showFibres;
		api?.setFibres(on);
	});

	// rank (the image) in teal, nullity (the kernel) in gold
	const badge = $derived(
		tex(
			`3 = \\underbrace{\\textcolor{#5fd6cf}{2}}_{${tr('\\text{rank}', underWord('رتبه'))}} + \\underbrace{\\textcolor{#f2d08f}{1}}_{${tr('\\text{nullity}', underWord('پوچی'))}}`
		)
	);
</script>

<Scene3D
	{setup}
	height={460}
	controls={{ autoRotate: true, autoRotateSpeed: 0.45 }}
	camera={{ position: [4.9, 3.5, 5.6], target: [0, 0.15, 0], fov: 40 }}
	label={tr(
		'A glass cube floats above a teal floor, the image. Applying a linear map slides every point along one slanted gold direction until it reaches the floor: the cube flattens into its shadow, the gold line through the origin (the kernel) shrinks to a single point, and four thin pale-gold lines parallel to it each collapse to one teal point on the floor.',
		'مکعبی شیشه‌ای در هوا، بالای کفی فیروزه‌ای که همان نگاره است. نگاشتی خطی همهٔ نقطه‌ها را در یک راستای مایل و طلایی سُر می‌دهد تا به کف برسند: مکعب له می‌شود و سایهٔ خودش می‌شود، خط طلایی‌ای که از مبدأ می‌گذرد (هسته) در یک نقطه جمع می‌شود، و چهار خط باریکِ طلاییِ کم‌رنگ که با آن موازی‌اند هر کدام در یک نقطهٔ فیروزه‌ایِ کف جمع می‌شوند.'
	)}
>
	<div class="badge ui">{@html badge}</div>
</Scene3D>
<Controls>
	<Timeline bind:value={t} duration={2.2} from={tr('cube', 'مکعب')} to={tr('shadow', 'سایه')} label={tr('Applying the map', 'اثر دادنِ نگاشت')} />
	<Toggle bind:checked={showFibres} label={tr('show parallel lines (fibres)', 'نمایشِ خط‌های موازی (تارها)')} />
</Controls>

<style>
	/* the two names float over a busy grid: a dark chip keeps them legible */
	:global(.sp-chip.sp-chip) {
		padding: 0.12rem 0.5rem 0.16rem;
		border-radius: 999px;
		background: rgba(6, 10, 20, 0.78);
	}
	.badge {
		position: absolute;
		top: 0.8rem;
		left: 0.9rem;
		padding: 0.35rem 0.7rem 0.15rem;
		border-radius: 9px;
		background: rgba(6, 10, 20, 0.66);
		border: 1px solid var(--line-faint);
		color: var(--ink);
		font-size: 0.9rem;
		backdrop-filter: blur(4px);
	}
</style>
