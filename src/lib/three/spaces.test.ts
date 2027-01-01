import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { AROUND, HALF, TO_EDGE, back, chain, corner, distance, frameOf, home, roomsWithin, star, step, tidy, towardsEdge, turn, type Space } from './spaces';

const SPACES: Space[] = ['flat', 'hyperbolic', 'closed'];
const same = (a: THREE.Matrix4, b: THREE.Matrix4, digits = 8) => a.elements.forEach((x, i) => expect(x).toBeCloseTo(b.elements[i], digits));
const apart = (a: THREE.Vector4, b: THREE.Vector4) => a.clone().sub(b).length();
const middle = (m: THREE.Matrix4) => new THREE.Vector4(0, 0, 0, 1).applyMatrix4(m);

describe('spaces built of rooms', () => {
	it('how many rooms lie within four steps, the own one counted: 129, 661, and 8, which is all there are', () => {
		const layers = (s: Space) => [0, 1, 2, 3, 4].map((n) => roomsWithin(s, n).length);
		expect(layers('flat')).toEqual([1, 7, 25, 63, 129]);
		expect(layers('hyperbolic')[1]).toBe(7);
		expect(layers('hyperbolic')[4]).toBe(661);
		expect(layers('closed')).toEqual([1, 7, 8, 8, 8]);
	});
	it('after one turn around an edge one is back in the first room: 4, 5 or 3 rooms fit exactly', () => {
		for (const s of SPACES) {
			const rooms = star(s);
			expect(rooms).toHaveLength(AROUND[s]);
			const on = rooms[1];
			same(rooms[AROUND[s] - 1].clone().multiply(on), new THREE.Matrix4());
			// and each of them touches the next one: one step through a wall leads there
			const around = [0, 1, 2].flatMap((i) => [1, -1].map((d) => middle(step(s, i, 2 * d * HALF[s]))));
			const c = middle(on);
			expect(around.some((p) => apart(p, c) < 1e-9)).toBe(true);
		}
	});
	it('the corners of a room lie on its walls, and the edges are where they should be', () => {
		for (const s of SPACES) {
			const [a, b] = [corner(s, 1, 1, 1), corner(s, 1, 1, -1)];
			const mid = a.clone().add(b);
			const e = middle(towardsEdge(s, TO_EDGE(s)));
			const k = s === 'flat' ? 0.5 : e.w / mid.w;
			expect(apart(mid.multiplyScalar(k), e)).toBeLessThan(1e-9);
			// the corner is as far from the middle of the next room as from this one
			const next = a.clone().applyMatrix4(step(s, 0, -2 * HALF[s]));
			expect(distance(s, next)).toBeCloseTo(distance(s, a), 9);
		}
	});
	it('back() undoes a motion, tidy() leaves a motion as it is and repairs a worn one', () => {
		for (const s of SPACES) {
			const m = chain(step(s, 0, 0.4), turn(0.3, 1.1, -0.2), step(s, 2, -0.7));
			same(m.clone().multiply(back(s, m)), new THREE.Matrix4());
			same(tidy(s, m.clone()), m);
			const worn = m.clone();
			worn.elements.forEach((x, i) => (worn.elements[i] = x + 1e-6 * Math.sin(i + 1) * (s === 'flat' && i % 4 === 3 ? 0 : 1)));
			tidy(s, worn);
			same(worn.clone().multiply(back(s, worn)), new THREE.Matrix4());
		}
	});
	it('a flight through a thousand rooms ends in the first one, with the same view', () => {
		for (const s of SPACES) {
			const start = chain(step(s, 2, 0.13), turn(0.1, 0.2));
			const eye = start.clone();
			for (let i = 0; i < 4000; i++) {
				eye.premultiply(step(s, 2, -HALF[s] / 2));
				home(s, eye);
			}
			same(eye, start, 6);
		}
	});
	it('home() says by which motion it moved, and always ends inside the first room', () => {
		for (const s of SPACES) {
			for (let i = 0; i < 20; i++) {
				const eye = chain(step(s, 0, 1.7 * Math.sin(i)), step(s, 1, 1.3 * Math.cos(2 * i)), turn(i, 2 * i), step(s, 2, 0.9));
				const was = eye.clone();
				const m = home(s, eye);
				same(m.multiply(was), eye, 6);
				expect(distance(s, middle(eye))).toBeLessThanOrEqual(distance(s, corner(s, 1, 1, 1)) + 1e-9);
			}
		}
	});
	it('every beam and every knot is listed once', () => {
		const closed = frameOf('closed', 4);
		expect(closed.beams.length / 8).toBe(32);
		expect(closed.knots.length / 4).toBe(16);
		// in the flat space: the edges of a grid whose middles lie in a ball
		const r = 3.1;
		const d = 2 * HALF.flat;
		let n = 0;
		for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (let z = -5; z <= 5; z++) if (Math.hypot((x + 0.5) * d, (y + 0.5) * d, z * d) <= r) n += 3;
		expect(frameOf('flat', r).beams.length / 8).toBe(n);
		expect(frameOf('flat', r).upTo(r)[0]).toBe(n);
	});
	it('in the hyperbolic space five rooms share each beam, and twenty each knot', () => {
		const rooms = roomsWithin('hyperbolic', 5);
		const count = (p: THREE.Vector4) => rooms.filter((m) => Math.abs(distance('hyperbolic', p.clone().applyMatrix4(back('hyperbolic', m))) - distance('hyperbolic', corner('hyperbolic', 1, 1, 1))) < 1e-6).length;
		expect(count(corner('hyperbolic', 1, 1, 1))).toBe(20);
		// the same beams, counted in the slow way: no two that are listed are the same one, and none is missing
		const f = frameOf('hyperbolic', 2.2);
		const listed = Array.from({ length: f.beams.length / 8 }, (_, i) => new THREE.Vector4(...f.beams.slice(8 * i, 8 * i + 4)).add(new THREE.Vector4(...f.beams.slice(8 * i + 4, 8 * i + 8))));
		listed.forEach((p, i) => listed.slice(0, i).forEach((q) => expect(apart(p, q)).toBeGreaterThan(0.5)));
		const found: THREE.Vector4[] = [];
		const e = [0, 1, 2].flatMap((i) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [0, 1].map((j) => corner('hyperbolic', ...([0, 1, 2].map((k) => (k === i ? 2 * j - 1 : k === (i + 1) % 3 ? a : b)) as [number, number, number])))));
		for (const m of rooms)
			for (const [a, b] of e) {
				const p = a.clone().add(b).applyMatrix4(m);
				if (distance('hyperbolic', p.clone().multiplyScalar(1 / Math.sqrt(p.w ** 2 - p.x ** 2 - p.y ** 2 - p.z ** 2))) <= 2.2 && !found.some((q) => apart(p, q) < 1e-6)) found.push(p);
			}
		expect(listed.length).toBe(found.length);
	});
});
