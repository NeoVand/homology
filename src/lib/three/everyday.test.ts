import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { mug, mugField, mugHoleLoop, shirt, trousers } from './everyday';
import { gradient, meshField } from './implicit';

/** pieces, Euler characteristic, boundary edges and edges used more than twice, with vertices joined by position */
function study(g: THREE.BufferGeometry) {
	const pos = g.getAttribute('position');
	const id = new Map<string, number>();
	const v = Array.from({ length: pos.count }, (_, i) => {
		const k = [pos.getX(i), pos.getY(i), pos.getZ(i)].map((x) => x.toFixed(5)).join();
		if (!id.has(k)) id.set(k, id.size);
		return id.get(k)!;
	});
	const idx = Array.from(g.getIndex()!.array, (i) => v[i]);
	const edges = new Map<string, number>();
	const up = [...Array(id.size).keys()];
	const find = (a: number): number => (up[a] === a ? a : (up[a] = find(up[a])));
	let faces = 0;
	for (let t = 0; t < idx.length; t += 3) {
		const f = idx.slice(t, t + 3);
		if (new Set(f).size < 3) continue;
		faces++;
		for (let s = 0; s < 3; s++) {
			const [a, b] = [f[s], f[(s + 1) % 3]];
			const k = a < b ? `${a},${b}` : `${b},${a}`;
			edges.set(k, (edges.get(k) ?? 0) + 1);
			up[find(a)] = find(b);
		}
	}
	const used = new Set(idx);
	return {
		pieces: new Set([...used].map(find)).size,
		chi: used.size - edges.size + faces,
		rim: [...edges.values()].filter((n) => n === 1).length,
		bad: [...edges.values()].filter((n) => n > 2).length
	};
}

describe('surfaces from fields', () => {
	it('a ball closes up, faces outward and lies on its sphere', () => {
		const g = meshField((x, y, z) => Math.hypot(x, y, z) - 1, { min: [-1.2, -1.2, -1.2], max: [1.2, 1.2, 1.2], cell: 0.1 }).geometry();
		expect(study(g)).toEqual({ pieces: 1, chi: 2, rim: 0, bad: 0 });
		const pos = g.getAttribute('position');
		const at = (k: number) => new THREE.Vector3().fromBufferAttribute(pos, g.getIndex()!.getX(k));
		for (let i = 0; i < pos.count; i++) expect(new THREE.Vector3().fromBufferAttribute(pos, i).length()).toBeCloseTo(1, 3);
		for (let t = 0; t < g.getIndex()!.count; t += 30) {
			const [a, b, c] = [at(t), at(t + 1), at(t + 2)];
			expect(b.clone().sub(a).cross(c.clone().sub(a)).dot(a)).toBeGreaterThan(0);
		}
	});
	it('a mug has one hole: its surface has Euler characteristic 0, like a torus', () => {
		expect(study(mug().geometry())).toEqual({ pieces: 1, chi: 0, rim: 0, bad: 0 });
	});
	it('trousers have three openings, so χ = −1 and b₁ = 2', () => {
		const m = trousers();
		expect(study(m.geometry())).toMatchObject({ pieces: 1, chi: -1, bad: 0 });
		expect(m.rims.map((r) => r.length)).toEqual([1, 2]);
	});
	it('a T-shirt has four openings, so χ = −2 and b₁ = 3', () => {
		const m = shirt();
		expect(study(m.geometry())).toMatchObject({ pieces: 1, chi: -2, bad: 0 });
		expect(m.rims.map((r) => r.length)).toEqual([1, 1, 1, 1]);
	});
	it('the loop round the hole of the handle stays off the ceramic', () => {
		const loop = mugHoleLoop();
		for (const p of loop) expect(mugField(p.x, p.y, p.z)).toBeGreaterThan(0.03);
		expect(gradient(mugField, new THREE.Vector3(-0.95, 0, 0)).x).toBeCloseTo(-1, 2);
	});
});
