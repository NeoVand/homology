<script module lang="ts">
	import type { Pt } from './graph';

	/** Where a point of the map at a height is seen, in the units of the drawing that lies over the picture. */
	export type Eye = (x: number, y: number, h: number) => Pt;
</script>

<script lang="ts">
	// The ground of the trail map as a landscape of glass that rises out of the flat map, first at its highest place and
	// then further and further out (from the fourth film). It lies under the drawing with the junctions and the trails, and
	// tells it where every point is seen.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { Lines, pixelsPerUnit } from '$lib/three/lines';
	import { disposeTree, glassMesh, tickMaterials } from '$lib/three/materials';
	import { lerp, seg } from '$lib/three/motion';
	import { Thread } from '$lib/three/thread';
	import { between, fit, frame } from '$lib/three/touch';
	import { theme } from '$lib/theme';
	import { risen, weigh, type Sheet } from './terrain';

	let {
		sheet,
		weights,
		heights,
		contours,
		base,
		top,
		far,
		view,
		turn,
		box,
		height,
		label,
		onlook
	}: {
		sheet: Sheet;
		/** the weight of every given height at the point p of the map */
		weights: (p: Pt) => number[];
		heights: number[];
		contours: { level: number; loops: Pt[][] }[];
		base: number;
		/** where it rises first, and how far it is from there to the furthest corner */
		top: Pt;
		far: number;
		/** 0 the map, 1 the landscape */
		view: number;
		/** in degrees: how far it is turned to the side, and from how far above one looks */
		turn: { side: number; up: number };
		/** the part of the map that is shown: middle, width and height */
		box: [number, number, number, number];
		/** in pixels */
		height: number;
		label: string;
		onlook: (eye: Eye) => void;
	} = $props();

	/** units of the map to a unit of length, and metres to a unit of length (the landscape of the film is as high) */
	const [S, M] = [66, 440];
	const Y0 = -1.05;

	let wake = $state.raw<(() => void) | null>(null);
	$effect(() => {
		void [heights, contours, view, turn.side, turn.up, height];
		wake?.();
	});

	function setup(ctx: SceneContext) {
		const { scene, THREE, camera, container, reducedMotion, onFrame, invalidate } = ctx;
		const X = (x: number) => (x - box[0]) / S;
		const Z = (y: number) => (y - box[1]) / S;
		const up = (h: number) => (h - base) / M;

		// the ground, twice as fine as the sheet its contour lines are read from
		const [nx, ny] = [2 * sheet.nx - 1, 2 * sheet.ny - 1];
		const at = (i: number, j: number): Pt => [sheet.x0 + (i * sheet.dx) / 2, sheet.y0 + (j * sheet.dy) / 2];
		const W: number[][] = [];
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) W.push(weights(at(i, j)));
		const g = new THREE.BufferGeometry();
		const P = new Float32Array(3 * nx * ny);
		const N = new Float32Array(3 * nx * ny).fill(0);
		const uv = new Float32Array(2 * nx * ny);
		const index: number[] = [];
		for (let j = 0; j < ny; j++)
			for (let i = 0; i < nx; i++) {
				const k = j * nx + i;
				uv.set([i / (nx - 1), j / (ny - 1)], 2 * k);
				if (i < nx - 1 && j < ny - 1) index.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
			}
		g.setAttribute('position', new THREE.BufferAttribute(P, 3));
		g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
		g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
		g.setIndex(index);
		g.userData.oriented = true; // (it looks up)
		const glass = glassMesh(g, { film: 1.2, grid: [0, 0], gridStrength: 0, hue: 0.1 });
		const day = theme.day;
		const thin = new Lines(5200, { color: day ? 'violet' : 'goldPale', width: 0.011, opacity: day ? 0.5 : 0.42, order: 3 });
		const thick = new Lines(1600, { color: day ? 'violet' : 'goldPale', width: 0.019, opacity: 0.85, order: 3 });
		const rim = new Thread(420, { width: 1.8, halo: 13, waves: 0.8, tone: 'gold', closed: true, order: 4 });
		scene.add(glass, thin.obj, thick.obj, rim.mesh);

		let height_: (p: Pt) => number = () => base;
		const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
		let made: unknown[] = [];
		function ground() {
			const now = [heights, contours, view];
			if (now.every((x, i) => x === made[i])) return false;
			made = now;
			const k = seg(view, 0.1, 1);
			const e = (p: Pt) => risen(p, top, far, k);
			height_ = (p) => Math.max(base, weigh(weights(p), heights));
			for (let j = 0; j < ny; j++)
				for (let i = 0; i < nx; i++) {
					const n = j * nx + i;
					const p = at(i, j);
					P[3 * n] = X(p[0]);
					P[3 * n + 1] = Y0 + up(Math.max(base, weigh(W[n], heights))) * e(p);
					P[3 * n + 2] = Z(p[1]);
				}
			// which way it looks, from its neighbours
			for (let j = 0; j < ny; j++)
				for (let i = 0; i < nx; i++) {
					const [l, r, u, d] = [Math.max(0, i - 1), Math.min(nx - 1, i + 1), Math.max(0, j - 1), Math.min(ny - 1, j + 1)];
					const sx = (P[3 * (j * nx + r) + 1] - P[3 * (j * nx + l) + 1]) / (P[3 * (j * nx + r)] - P[3 * (j * nx + l)]);
					const sz = (P[3 * (d * nx + i) + 1] - P[3 * (u * nx + i) + 1]) / (P[3 * (d * nx + i) + 2] - P[3 * (u * nx + i) + 2]);
					const q = Math.hypot(sx, 1, sz);
					N.set([-sx / q, 1 / q, -sz / q], 3 * (j * nx + i));
				}
			g.attributes.position.needsUpdate = true;
			g.attributes.normal.needsUpdate = true;
			// the contour lines go up with it
			const [x1, y1] = [sheet.x0 + (sheet.nx - 1) * sheet.dx, sheet.y0 + (sheet.ny - 1) * sheet.dy];
			const edge = (p: Pt, q: Pt) =>
				(p[0] === q[0] && (p[0] === sheet.x0 || Math.abs(p[0] - x1) < 1e-6)) || (p[1] === q[1] && (p[1] === sheet.y0 || Math.abs(p[1] - y1) < 1e-6));
			const count = new Map([[thin, 0], [thick, 0]]);
			for (const { level, loops } of contours) {
				const L = level % 250 ? thin : thick;
				let n = count.get(L)!;
				for (const loop of loops)
					loop.forEach((p, i) => {
						const q = loop[(i + 1) % loop.length];
						if (n >= L.n || edge(p, q)) return;
						a.set(X(p[0]), Y0 + 0.008 + up(level) * e(p), Z(p[1]));
						b.set(X(q[0]), Y0 + 0.008 + up(level) * e(q), Z(q[1]));
						L.set(n++, a, b);
					});
				count.set(L, n);
			}
			for (const [L, n] of count) for (let i = n; i < L.n; i++) L.hide(i);
			// its rim, all the way round
			const [w, h] = [x1 - sheet.x0, y1 - sheet.y0];
			rim.lay((x, o) => {
				let s = (x % 1) * 2 * (w + h);
				const p: Pt = s < w ? [sheet.x0 + s, y1] : (s -= w) < h ? [x1, y1 - s] : (s -= h) < w ? [x1 - s, sheet.y0] : [sheet.x0, sheet.y0 + s - w];
				return o.set(X(p[0]), Y0 + 0.012 + up(height_(p)) * e(p), Z(p[1]));
			});
			return true;
		}

		// everything the reader can make of it stays in the picture: the corners low, the back as high as it can get
		const [lx, lz] = [((sheet.nx - 1) * sheet.dx) / 2 / S, ((sheet.ny - 1) * sheet.dy) / 2 / S];
		const all = [-1, 1].flatMap((x) => [new THREE.Vector3(x * lx, Y0 + 0.1, lz), new THREE.Vector3(x * lx, Y0 + 0.1, -lz)]);
		all.push(new THREE.Vector3(-0.35 * lx, Y0 + up(2000), -0.8 * lz), new THREE.Vector3(0.75 * lx, Y0 + up(2000), -0.65 * lz));
		const m = new THREE.Matrix4();
		const v = new THREE.Vector4();
		function look() {
			const k = seg(view, 0.1, 1);
			const narrow = container.clientWidth < 560;
			// seen from straight above, it is the map; then it leans back
			const [u, s] = [lerp(89.99, turn.up, k), lerp(0, turn.side, k)];
			between(
				ctx,
				seg(k, 0, 0.35),
				() => {
					frame(ctx, { y: Y0, w: box[2] / S, h: box[3] / S, up: u, side: s });
				},
				() => {
					fit(ctx, all, { up: u, side: s, top: narrow ? 24 : 34, bottom: narrow ? 10 : 22, left: narrow ? 8 : 60, right: narrow ? 8 : 60 });
				}
			);
			const [w, h] = [container.clientWidth, container.clientHeight];
			m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
			const M4 = m.clone();
			const unit = Math.min(w / box[2], h / box[3]);
			onlook((x, y, z) => {
				v.set(X(x), Y0 + up(z) * risen([x, y], top, far, k), Z(y), 1).applyMatrix4(M4);
				return [box[0] + ((v.x / v.w) * w) / 2 / unit, box[1] - ((v.y / v.w) * h) / 2 / unit];
			});
			const px = pixelsPerUnit(camera, h, camera.position.distanceTo(scene.position));
			thin.fit(px);
			thick.fit(px, 1.2);
		}
		rim.at(1, day ? 0.9 : 0.6);
		let last = '';
		onFrame((time) => {
			const new_ = ground();
			const now = [view, turn.side, turn.up, container.clientWidth, container.clientHeight].join(' ');
			if (now !== last) look();
			const moved = new_ || now !== last;
			last = now;
			tickMaterials(glass, reducedMotion ? 0 : time);
			return moved ? true : reducedMotion ? false : undefined;
		});
		wake = invalidate;
		return {
			dispose: () => {
				wake = null;
				disposeTree(scene);
			}
		};
	}
</script>

<Scene3D {setup} {height} camera={{ position: [0, 8, 9], fov: 24 }} controls={false} {label} />
