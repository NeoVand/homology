import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Wire, boxWire, chain, lattice } from './wire';
import { address, steps, toEye } from './board';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const own = (w: Wire, i: number) => {
	const a = w.mesh.geometry.attributes.iOwn;
	return [a.getX(i), a.getY(i), +a.getZ(i).toFixed(3)];
};
const at = (w: Wire, name: string, i: number) => {
	const a = w.mesh.geometry.attributes[name];
	return [a.getX(i), a.getY(i), a.getZ(i)].map((x) => +x.toFixed(6) + 0);
};

describe('lines that meet', () => {
	it('put the lines that end at a corner in an order, so that every pixel there belongs to one of them', () => {
		const box = boxWire(V(), V(1, 1, 1));
		expect(box.E).toHaveLength(12);
		const ranks: number[][] = Array.from({ length: 8 }, () => []);
		box.E.forEach(([a, b], i) => {
			ranks[a].push(own(box, i)[0]);
			ranks[b].push(own(box, i)[1]);
		});
		for (const r of ranks) expect(r.sort()).toEqual([0, 1, 2]);
	});
	it('have open ends where nothing meets them', () => {
		const path = chain([V(0), V(1), V(1, 1)]);
		expect(own(path, 0)).toEqual([-1, 0, 1]);
		expect(own(path, 1)).toEqual([1, -1, 1]);
		// the second line has not reached the corner of the first one's far end any more once it is gone
		path.to[1] = 0;
		path.set();
		expect(own(path, 0)).toEqual([-1, -1, 1]);
		expect(own(path, 1)[2]).toBe(0);
		expect(lattice([[V(), V(1)], [V(0, 1), V(1, 1)]]).E).toEqual([[0, 1], [2, 3]]);
	});
	it('know where their neighbours go', () => {
		const path = chain([V(0), V(1), V(1, 1)]);
		expect(at(path, 'b1', 0)).toEqual([1, 1, 0]);
		expect(at(path, 'a1', 1)).toEqual([0, 0, 0]);
	});
	it('are traced at an even pace along the whole path', () => {
		const path = chain([V(0), V(3), V(3, 1)]);
		path.trace(0.5);
		expect(path.to[0]).toBeCloseTo(2 / 3, 5);
		expect(path.to[1]).toBe(0);
		expect(path.spot(0.875).toArray().map((x) => +x.toFixed(6))).toEqual([3, 0.5, 0]);
	});
});

describe('the sheet with addresses', () => {
	it('walks across, then up, then into the height', () => {
		expect(steps(2, -1)).toEqual([[0, 0], [1, 0], [2, 0], [2, -1]]);
		expect(steps(1, 1, 1)).toEqual([[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]]);
		expect(steps(0, 0)).toEqual([[0, 0]]);
		expect(address(3, 2)).toBe('(\\cyc{3},\\,\\bdy{2})');
	});
	it('a layer moved towards the eye looks the same', () => {
		const cam = new THREE.PerspectiveCamera(30, 1.6, 0.1, 100);
		cam.position.set(1, 5, 9);
		cam.lookAt(0, 0, 0);
		cam.updateMatrixWorld();
		const [parent, layer] = [new THREE.Group(), new THREE.Group()];
		parent.rotation.y = 0.4;
		parent.position.x = 0.7;
		parent.add(layer);
		const p = V(1.3, 0.2, -0.8);
		const before = parent.updateMatrixWorld() ?? parent.localToWorld(p.clone()).project(cam);
		toEye(cam, layer, 0.5);
		layer.updateWorldMatrix(true, false);
		const after = layer.localToWorld(p.clone());
		expect(after.distanceTo(cam.position)).toBeLessThan(parent.localToWorld(p.clone()).distanceTo(cam.position) - 0.4);
		after.project(cam);
		expect(after.x).toBeCloseTo(before.x, 6);
		expect(after.y).toBeCloseTo(before.y, 6);
	});
});
