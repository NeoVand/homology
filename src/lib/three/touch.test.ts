import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { SceneContext } from '$lib/components/three/Scene3D.svelte';
import { fit } from './touch';

describe('fit', () => {
	it('keeps every point inside the margins, as large as it can, from any side and in any frame', () => {
		const box = [-1, 1].flatMap((x) => [-0.2, 2.6].flatMap((y) => [-1.5, 1.5].map((z) => new THREE.Vector3(3 * x + 0.7, y, z - 0.4))));
		for (const [W, H] of [[860, 400], [380, 340], [300, 500]])
			for (const up of [0, 16, 60, 88])
				for (const side of [-40, 0, 25]) {
					const camera = new THREE.PerspectiveCamera(24, W / H, 0.05, 400);
					const pad = { left: 10, right: 60, top: 40, bottom: 14 };
					fit({ camera, container: { clientWidth: W, clientHeight: H } } as unknown as SceneContext, box, { up, side, ...pad });
					let [l, r, t, b] = [Infinity, -Infinity, Infinity, -Infinity];
					for (const p of box) {
						const q = p.clone().project(camera);
						expect(Math.abs(q.z)).toBeLessThan(1);
						const [x, y] = [((q.x + 1) / 2) * W, ((1 - q.y) / 2) * H];
						[l, r, t, b] = [Math.min(l, x), Math.max(r, x), Math.min(t, y), Math.max(b, y)];
					}
					expect(l).toBeGreaterThan(pad.left - 1e-3);
					expect(W - r).toBeGreaterThan(pad.right - 1e-3);
					expect(t).toBeGreaterThan(pad.top - 1e-3);
					expect(H - b).toBeGreaterThan(pad.bottom - 1e-3);
					// one of the two directions is filled to the margins
					expect(Math.min(l - pad.left + W - r - pad.right, t - pad.top + H - b - pad.bottom)).toBeLessThan(1);
				}
	});
});
