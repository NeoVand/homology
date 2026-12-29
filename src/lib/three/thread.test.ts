import { describe, expect, it } from 'vitest';
import { Thread, straight } from './thread';
import { V } from './glassware';
import { TAU } from './motion';

describe('a thread of light', () => {
	const at = (T: Thread, name: string, i: number) => {
		const a = T.mesh.geometry.attributes[name];
		return [a.getX(i), a.getY(i), a.getZ(i)].map((x) => +x.toFixed(5) + 0);
	};
	const arc = (to: number) => new Thread(40).lay((x, o) => o.set(Math.cos(to * x), Math.sin(to * x), 0));

	it('goes on at either end by one piece more, for its round ends', () => {
		const T = new Thread(4).lay(straight(V(), V(1)));
		expect(T.mesh.geometry.attributes.position.count).toBe(2 * 7);
		expect(at(T, 'position', 0)).toEqual(at(T, 'position', 2));
		expect(at(T, 'position', 13)).toEqual([1, 0, 0]);
		expect([0, 2, 12].map((i) => at(T, 'aS', i)[2])).toEqual([-1, 0, 1]);
	});
	it('is closed once it comes back to where it began, and only then', () => {
		expect(arc(TAU).u.uClosed.value).toBe(1);
		expect(arc(0.99 * TAU).u.uClosed.value).toBe(0);
		expect(new Thread(4).lay(straight(V(1), V(1))).u.uClosed.value).toBe(0);
	});
	it('goes the same way on both sides of the seam', () => {
		const T = arc(TAU);
		expect(at(T, 'aDir', 0)).toEqual(at(T, 'aDir', 2 * 42));
	});
	it('stops where it is told to, not a little beyond', () => {
		const T = arc(2);
		T.at(0.5, 1, 0.25);
		expect([T.u.uFrom.value, T.u.uTo.value]).toEqual([0.25, 0.5]);
		T.at(0);
		expect(T.mesh.visible).toBe(false);
	});
});
