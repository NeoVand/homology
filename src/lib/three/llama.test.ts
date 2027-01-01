import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/paths', () => ({ asset: (x: string) => x }));
const { readLlama } = await import('./llama');
// (the book has no types of node: a name that is only known at run time needs none)
const { readFileSync, statSync } = await import('node:fs' as string);

describe('the llama', () => {
	const b = readFileSync('static/pictures/logic/llama.bin');
	const L = readLlama(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
	it('is read as a whole, and every triangle has its points', () => {
		expect([L.n, L.f]).toEqual([14037, 27998]);
		expect(56 + 6 * L.n + 4 * L.n + 4 * L.n + 6 * L.f + L.n).toBe(b.byteLength);
		expect(L.index.reduce((a, x) => Math.max(a, x), 0)).toBe(L.n - 1);
	});
	it('is about 1.8 m high and stands on the ground; only the neck and the head turn', () => {
		expect(L.high[1] - L.low[1]).toBeCloseTo(1.8, 1);
		expect(Math.abs(L.low[1])).toBeLessThan(0.01);
		const y = (i: number) => L.low[1] + ((L.high[1] - L.low[1]) * L.place[3 * i + 1]) / 65535;
		for (let i = 0; i < L.n; i += 7) if (L.turn[i] > 128) expect(y(i)).toBeGreaterThan(1);
	});
	it('comes with everything it needs in less than 700 kB', () => {
		const all = ['llama.bin', 'llama-face.webp', 'moor-sky.webp', 'moor-plants.webp'].reduce((s, f) => s + statSync(`static/pictures/logic/${f}`).size, 0);
		expect(all).toBeLessThan(700_000);
	});
});
