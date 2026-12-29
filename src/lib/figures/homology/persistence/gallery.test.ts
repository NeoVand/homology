import { describe, expect, it } from 'vitest';
import { COVER, FENCE, HEAR, atoms, dist, failed, hexagonOfLinks, links, rings, sensors } from './gallery';
import { RipsPH } from './ph';

describe('Figure 3.8.10', () => {
	it('sensors: the disks cover the fenced region except for one gap, at the failed sensor', () => {
		const free: string[] = [];
		for (let x = FENCE.x; x <= FENCE.x + FENCE.w; x += 0.5) for (let y = FENCE.y; y <= FENCE.y + FENCE.h; y += 0.5) if (sensors.every((s) => dist(s, [x, y]) > COVER)) free.push(`${x},${y}`);
		expect(free.length).toBeGreaterThan(200);
		const left = new Set(free);
		const stack = [`${failed[0]},${failed[1]}`];
		while (stack.length) {
			const c = stack.pop()!;
			if (!left.delete(c)) continue;
			const [x, y] = c.split(',').map(Number);
			stack.push(`${x + 0.5},${y}`, `${x - 0.5},${y}`, `${x},${y + 0.5}`, `${x},${y - 0.5}`);
		}
		expect([...left]).toEqual([]);
	});
	it('sensors: the links obey the theorem’s ratio, and their Rips complex has exactly one hole', () => {
		expect(HEAR).toBeLessThanOrEqual(Math.sqrt(3) * COVER);
		expect(new RipsPH(sensors).betti(HEAR / 2)).toEqual([1, 1]);
		expect(hexagonOfLinks).toHaveLength(6);
		hexagonOfLinks.forEach((p, i) => expect(links.some(([a, b]) => [a, b].includes(p) && [a, b].includes(hexagonOfLinks[(i + 1) % 6]))).toBe(true));
	});
	it('glass: each lit ring runs through six atoms around an empty site', () => {
		for (const ring of rings) {
			expect(ring).toHaveLength(6);
			ring.forEach((p, i) => expect(dist(p, ring[(i + 1) % 6])).toBeLessThan(26));
		}
		for (const [x, y] of atoms) expect(x > 3 && x < 197 && y > 3 && y < 121).toBe(true);
	});
});
