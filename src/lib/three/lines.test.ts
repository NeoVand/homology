import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Lines, Net, offRing, pixelsPerUnit, type NetEdge } from './lines';
import { torus } from './surfaces';

const at = (f: (u: number, v: number, o: THREE.Vector3) => unknown, u: number, v: number) => {
	const o = new THREE.Vector3();
	f(u, v, o);
	return o;
};
const ends = (l: Lines, i: number) => Array.from((l.obj.geometry.attributes.instanceStart as THREE.InterleavedBufferAttribute).data.array.slice(6 * i, 6 * i + 6));

describe('fine lines', () => {
	it('fit the line shader of three.js, whose words they change', () => {
		// (Lines throws if the shader no longer says what it expects)
		for (const o of [{}, { facing: true }, { soft: true }, { facing: true, soft: true }, { fading: true }, { facing: true, fading: true }]) {
			const m = new Lines(2, o).mat;
			expect(m.fragmentShader).toContain('strength');
			expect(m.vertexShader.includes('vFace')).toBe('facing' in o);
			expect(m.fragmentShader.includes('* vStrength')).toBe('fading' in o);
		}
	});
	it('have the width they are given, in units of length, and never less than a hairline', () => {
		const l = new Lines(1, { width: 0.02 });
		const cam = new THREE.PerspectiveCamera(26);
		l.fit(pixelsPerUnit(cam, 400, 7.3));
		expect(l.mat.linewidth).toBeCloseTo((0.02 * 400) / (2 * 7.3 * Math.tan((13 * Math.PI) / 180)), 9);
		l.fit(1);
		expect(l.mat.linewidth).toBe(0.8);
	});
	it('a net draws each of its lines from its first end, in its own time, and knows which way the surface looks', () => {
		const f = torus(1.35, 0.56);
		const edges: NetEdge[] = [
			[0, 0, 0, 0.5, 0, 1],
			[0.25, 0.1, 0.5, 0.1, 5, 1]
		];
		const net = new Net(edges, f, offRing(1.35), 4);
		net.at(0);
		expect(ends(net.lines, 0).every((x) => x === 10000)).toBe(true);
		net.at(1);
		const first = new THREE.Vector3().fromArray(ends(net.lines, 0));
		const last = new THREE.Vector3().fromArray(ends(net.lines, 3), 3);
		expect(first.distanceTo(at(f, 0, 0))).toBeLessThan(1e-5);
		expect(last.distanceTo(at(f, 0, 0.5))).toBeLessThan(1e-5);
		expect(ends(net.lines, 4).every((x) => x === 10000)).toBe(true); // not born yet
		const n = net.lines.obj.geometry.attributes.nA;
		expect([n.getX(0), n.getY(0), n.getZ(0)].map((x) => +x.toFixed(6) + 0)).toEqual([1, 0, 0]);
	});
});
