import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Curls, Tiles } from './tiles';

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

describe('tiles of glass', () => {
	it('know how far each corner is from the side across from it', () => {
		const m = new Tiles([V(0, 0), V(4, 0), V(0, 3)]);
		const d = Array.from(m.geometry.attributes.aD.array);
		[2.4, 0, 0, 0, 4, 0, 0, 0, 3].forEach((x, i) => expect(d[i]).toBeCloseTo(x, 6));
		expect(Array.from(m.geometry.attributes.normal.array.slice(0, 3))).toEqual([0, 0, 1]);
	});
	it('shrink towards their middles when they stand apart', () => {
		const P = new Tiles([V(0, 0), V(3, 0), V(0, 3)], { gap: 0.1 }).geometry.attributes.position.array;
		[0.1, 0.1, 0, 2.8, 0.1, 0, 0.1, 2.8, 0].forEach((x, i) => expect(P[i]).toBeCloseTo(x, 6));
	});
});

describe('round arrows', () => {
	it('turn from x to y, with the head at the end', () => {
		const g = new Curls([{ c: V(5, 1), x: V(1, 0), y: V(0, 1), r: 2 }]).geometry;
		const P = g.attributes.position;
		const n = P.count;
		const angle = (i: number) => Math.atan2(P.getY(i) - 1, P.getX(i) - 5);
		// the first pieces go round anticlockwise
		expect(angle(2)).toBeGreaterThan(angle(1));
		// the tip of the head lies ahead of its two wings, in the same direction
		const [wing, tip] = [n - 3, n - 2];
		const turn = Math.atan2(Math.sin(angle(tip) - angle(wing)), Math.cos(angle(tip) - angle(wing)));
		expect(turn).toBeGreaterThan(0.3);
		expect(Array.from(g.attributes.normal.array.slice(0, 3))).toEqual([0, 0, 1]);
	});
});
