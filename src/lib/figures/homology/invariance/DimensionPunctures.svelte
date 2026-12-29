<script lang="ts">
	// Figure 3.5.11 — remove a point from ℝ, ℝ² and ℝ³. Every remaining point slides along
	// its ray to distance 1 from the puncture, r ↦ r^(1−s), and what is left is a
	// sphere of one dimension less: two points, a circle, a 2-sphere.
	// The three stand side by side in one scene, each turning about its own centre.
	import type * as THREE_NS from 'three';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import { t } from '$lib/i18n';
	import { tex } from '$lib/katex/render';
	import { faceMaterial, glassMesh, glowCore, glowPoint, glowTube, pointCloud, color } from '$lib/three/materials';
	import { shelf } from '$lib/three/shelf';
	import { flatCircle, sphere, surfaceGeometry } from '$lib/three/surfaces';

	let s = $state(0);
	const near = 0.16;
	const far = 2.95;
	const shells = [0.3, 0.6, 1.45, 2, 2.6];
	const names = [
		{ tex: '\\R\\setminus\\{0\\}\\simeq S^0', h: '\\tilde H_0 \\cong \\Z', say: () => t('A line without a point shrinks onto two points', 'خطی که یک نقطه‌اش را برداشته‌ایم به دو نقطه جمع می‌شود') },
		{ tex: '\\R^2\\setminus\\{0\\}\\simeq S^1', h: '\\tilde H_1 \\cong \\Z', say: () => t('A plane without a point shrinks onto a circle', 'صفحه‌ای که یک نقطه‌اش را برداشته‌ایم به یک دایره جمع می‌شود') },
		{ tex: '\\R^3\\setminus\\{0\\}\\simeq S^2', h: '\\tilde H_2 \\cong \\Z', say: () => t('Space without a point shrinks onto a sphere', 'فضایی که یک نقطه‌اش را برداشته‌ایم به یک کره جمع می‌شود') }
	];

	let cw = $state(800);
	const narrow = $derived(cw < 560);
	let slide: ((s: number) => void) | null = null;
	$effect(() => {
		const now = s;
		slide?.(now);
	});

	function setup(ctx: SceneContext) {
		const { THREE, camera, invalidate, reducedMotion } = ctx;
		// in a row on a wide plate; one below the other on a phone, with the words beside them
		const { slots, update } = shelf(ctx, 3, (w) =>
			[0, 1, 2].map((i) => (w < 560 ? { x: 0.29, y: (i + 0.5) / 3, size: Math.min(27, (0.27 * w) / 3) } : { x: (i + 0.5) / 3, y: 0.37, size: Math.min(35, w / 3 / 6.4) }))
		);
		const things = slots.map((slot) => {
			const g = new THREE.Group();
			slot.add(g);
			return g;
		});
		const BLUE = 0x8cafff;
		const lineMat = (opacity: number) => new THREE.LineBasicMaterial({ color: color(BLUE), transparent: true, opacity, depthWrite: false });
		const move: ((at: (r: number) => number) => void)[] = [];

		/** rays in the given directions, from just beside the puncture to far away */
		function rays(g: THREE_NS.Group, dirs: THREE_NS.Vector3[], opacity: number) {
			const pos = new Float32Array(dirs.length * 6);
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
			const lines = new THREE.LineSegments(geo, lineMat(opacity));
			lines.frustumCulled = false;
			g.add(lines);
			move.push((at) => {
				const [a, b] = [at(near), at(far)];
				dirs.forEach((d, i) => pos.set([d.x * a, d.y * a, d.z * a, d.x * b, d.y * b, d.z * b], 6 * i));
				geo.attributes.position.needsUpdate = true;
			});
		}

		// ── the line: two halves, each shrinking to one point
		for (const e of [-1, 1]) {
			const half = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 12).rotateZ(Math.PI / 2), glowCore('blue'));
			things[0].add(half);
			const beads = shells.map(() => {
				const b = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), glowCore(0xcfe0ff));
				things[0].add(b);
				return b;
			});
			things[0].add(glowPoint([e, 0, 0], { color: 'goldBright', size: 0.19, halo: 6, xray: 0 }));
			move.push((at) => {
				const [a, b] = [at(near), at(far)];
				half.position.x = (e * (a + b)) / 2;
				half.scale.x = Math.max(1e-3, b - a);
				beads.forEach((m, i) => (m.position.x = e * at(shells[i])));
			});
		}

		// ── the plane: circles sliding onto one circle
		const round = Array.from({ length: 24 }, (_, i) => new THREE.Vector3(Math.cos((i * Math.PI) / 12), 0, Math.sin((i * Math.PI) / 12)));
		rays(things[1], round, 0.4);
		const unit = new THREE.BufferGeometry().setFromPoints(flatCircle(1).getPoints(96));
		for (const r of [near, ...shells, far]) {
			const c = new THREE.LineLoop(unit, lineMat(0.42));
			things[1].add(c);
			move.push((at) => c.scale.setScalar(at(r)));
		}
		const N = 72;
		const sheet = new THREE.RingGeometry(0.5, 1, N, 1).rotateX(-Math.PI / 2);
		const sp = sheet.attributes.position;
		things[1].add(new THREE.Mesh(sheet, faceMaterial('blue', 0.1)));
		move.push((at) => {
			for (let k = 0; k <= 1; k++)
				for (let i = 0; i <= N; i++) {
					const a = (i / N) * 2 * Math.PI;
					const r = at(k ? far : near);
					sp.setXYZ(k * (N + 1) + i, r * Math.cos(a), 0, r * Math.sin(a));
				}
			sp.needsUpdate = true;
			sheet.computeBoundingSphere();
		});
		things[1].add(glowTube(flatCircle(1), { color: 'goldBright', radius: 0.05, closed: true, haloScale: 2.6, xray: 0 }));

		// ── space: points streaming in from everywhere onto a sphere
		const dirs = Array.from({ length: 60 }, (_, i) => {
			const y = 1 - (2 * (i + 0.5)) / 60; // a golden spiral: evenly spread
			const r = Math.sqrt(1 - y * y);
			return new THREE.Vector3(r * Math.cos(i * 2.399963), y, r * Math.sin(i * 2.399963));
		});
		rays(things[2], dirs, 0.26);
		const cloud = pointCloud(new Float32Array(dirs.length * shells.length * 3), { color: 0xcfe0ff, size: 0.2, opacity: 0.9 });
		cloud.frustumCulled = false;
		things[2].add(cloud);
		const cp = cloud.geometry.attributes.position as THREE_NS.BufferAttribute;
		move.push((at) => {
			shells.forEach((r, k) => {
				const q = at(r);
				dirs.forEach((d, i) => cp.setXYZ(k * dirs.length + i, d.x * q, d.y * q, d.z * q));
			});
			cp.needsUpdate = true;
		});
		things[2].add(glassMesh(surfaceGeometry(sphere(1), 72, 48), { layers: 'all', opacity: 0.4, grid: [24, 12], gridStrength: 0.3, gridColor: 'goldPale', tint: 'gold', tintMix: 0.55, hue: 0.9, film: 0, brightness: 1.35, rim: 0 }));

		// the point that is missing: a little ring that always faces the reader
		const holes = things.map((g) => {
			const h = new THREE.Group();
			const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.036, 10, 32), glowCore('rose', 1.1));
			const dark = new THREE.Mesh(new THREE.CircleGeometry(0.15, 32), new THREE.MeshBasicMaterial({ color: color(0x070b15) }));
			rim.renderOrder = dark.renderOrder = 12;
			(rim.material as THREE_NS.Material).depthTest = (dark.material as THREE_NS.Material).depthTest = false;
			h.add(dark, rim);
			g.add(h);
			return h;
		});

		slide = (now) => {
			for (const f of move) f((r) => Math.pow(r, 1 - now));
			invalidate();
		};
		slide(s);

		let time = 0;
		const q = new THREE.Quaternion();
		return {
			update(_: number, dt: number) {
				if (!reducedMotion) {
					time += dt;
					things.forEach((g) => (g.rotation.y = 0.55 * Math.sin(time * 0.4)));
				}
				update();
				for (const h of holes) h.quaternion.copy(h.parent!.getWorldQuaternion(q).invert().multiply(camera.quaternion));
				return reducedMotion ? false : undefined;
			},
			dispose() {
				slide = null;
			}
		};
	}
</script>

<div class="three" class:narrow dir="ltr" bind:clientWidth={cw}>
	{#key narrow}
		<Scene3D
			{setup}
			height={narrow ? 480 : 300}
			camera={{ position: [0, 9.2, 18.7], target: [0, 0, 0], fov: 9 }}
			label={names.map((n) => n.say()).join('. ')}
		>
			<div class="words">
				{#each names as n (n.tex)}
					<div class="word">
						<span class="space">{@html tex(n.tex)}</span>
						<span class="hom">{@html tex(n.h)}</span>
					</div>
				{/each}
			</div>
		</Scene3D>
	{/key}
</div>
<Controls>
	<Timeline
		bind:value={s}
		from={t('one point removed', 'بدونِ یک نقطه')}
		to={t('a sphere', 'یک کره')}
		label={t('Sliding every point along its ray to distance 1', 'سُر دادنِ هر نقطه روی نیم‌خطِ خودش تا فاصلهٔ ۱')}
		duration={2.8}
	/>
</Controls>

<style>
	.words {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		pointer-events: none !important;
	}
	.word {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		gap: 0.35rem;
		padding-bottom: 0.7rem;
	}
	.space {
		font-size: 1.12rem;
		color: var(--ink-bright);
	}
	.hom {
		color: var(--gold-bright);
	}
	.narrow .words {
		grid-template-columns: 1fr;
		grid-template-rows: repeat(3, 1fr);
		padding-left: 57%;
	}
	.narrow .word {
		align-items: flex-start;
		justify-content: center;
		padding: 0;
	}
	.narrow .space {
		font-size: 1rem;
	}
</style>
