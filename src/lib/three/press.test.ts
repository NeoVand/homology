import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { facing, presser, slerpAlong } from './press';

const camera = () => {
	const c = new THREE.PerspectiveCamera(20, 1, 0.1, 100);
	c.position.set(0, 3, 9);
	c.lookAt(0, 0, 0);
	return c;
};
const orbit = (c: THREE.PerspectiveCamera, az: number, el: number) => {
	c.position.set(9 * Math.sin(az) * Math.cos(el), 9 * Math.sin(el), 9 * Math.cos(az) * Math.cos(el));
	c.lookAt(0, 0, 0);
};

describe('pressed flat', () => {
	it('faces the reader, leaning no more than it may, wherever they go', () => {
		const c = camera();
		const home = c.quaternion.clone();
		const q = new THREE.Quaternion();
		facing(c.quaternion, home, 0.5, q);
		expect(q.angleTo(home)).toBeLessThan(1e-6);
		let most = 0;
		for (let az = -Math.PI; az <= Math.PI; az += 0.1)
			for (let el = -1.4; el <= 1.4; el += 0.2) {
				orbit(c, az, el);
				facing(c.quaternion, home, 0.5, q);
				expect(q.length()).toBeCloseTo(1, 9);
				most = Math.max(most, q.angleTo(c.quaternion));
			}
		expect(most).toBeLessThan(0.51);
		expect(most).toBeGreaterThan(0.4);
	});
	it('stays as it is when it is whole, and never jumps while the reader turns it', () => {
		const c = camera();
		const whole = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 2.1, -0.3));
		const q = new THREE.Quaternion();
		for (const s of [0, 0.3, 0.5, 0.8, 1]) {
			const press = presser(c);
			const last = new THREE.Quaternion();
			for (let i = 0; i <= 1500; i++) {
				orbit(c, i * 0.01, 0.4 + 0.5 * Math.sin(i * 0.007));
				press.at(s, whole, q);
				if (s === 0) expect(q.angleTo(whole)).toBeLessThan(1e-6);
				if (i) expect(q.angleTo(last), `s = ${s}, step ${i}`).toBeLessThan(0.12);
				last.copy(q);
			}
		}
	});
	it('goes the way the signs say', () => {
		const a = new THREE.Quaternion();
		const b = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 1);
		const q = slerpAlong(a, b, 0.5, new THREE.Quaternion());
		expect(q.angleTo(a)).toBeCloseTo(0.5, 6);
		const back = new THREE.Quaternion(-b.x, -b.y, -b.z, -b.w);
		expect(slerpAlong(a, back, 0.5, new THREE.Quaternion()).angleTo(a)).toBeCloseTo(Math.PI - 0.5, 6);
	});
});
