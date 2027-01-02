import { describe, expect, it } from 'vitest';
import { mulberry32 } from '$lib/math/persistence';
import { LIMIT, SMALL, TABLE, fits, isPrime, layRows, numbersIn, product, showable, smallest, smallestPrime, spaced } from './euclid';

const big = (...l: number[]) => l.map(BigInt);
const machine = (list: bigint[]) => smallest(product(list) + 1n);

describe('Euclid’s machine', () => {
	it('finds the primes of the film', () => {
		expect(machine(big(2, 3, 5))).toBe(31n);
		expect(product(big(2, 3, 5, 7, 11, 13)) + 1n).toBe(30031n);
		expect(30031n).toBe(59n * 509n);
		expect(machine(big(2, 3, 5, 7, 11, 13))).toBe(59n);
		expect(product(big(7, 19, 2, 101)) + 1n).toBe(26867n);
		expect(26867n).toBe(67n * 401n);
		expect(machine(big(7, 19, 2, 101))).toBe(67n);
	});
	it('takes an empty list, too: nothing is multiplied yet, so the result is 1 + 1', () => {
		expect(machine([])).toBe(2n);
	});
	it('goes on with its own answers, as far as it has room', () => {
		const list = [2n];
		while (fits(list)) list.push(machine(list));
		expect(list).toEqual([2n, 3n, 7n, 43n, 13n, 53n, 5n, 6221671n, 38709183810571n]);
	});
	it('whatever the list, the answer is a prime, goes into the result, and is not on the list; and everything on the list leaves one over', () => {
		const sieve = Array.from({ length: 2000 }, (_, i) => BigInt(i)).filter(isPrime);
		const r = mulberry32(9);
		for (let k = 0; k < 120; k++) {
			const list: bigint[] = [];
			for (let i = 0; i < 1 + Math.floor(r() * 9); i++) {
				const p = sieve[Math.floor(r() ** 2 * sieve.length)];
				if (!list.includes(p) && fits([...list, p])) list.push(p);
			}
			const n = product(list) + 1n;
			const q = smallest(n);
			expect(isPrime(q)).toBe(true);
			expect(n % q).toBe(0n);
			expect(list).not.toContain(q);
			for (const p of list) expect(n % p).toBe(1n);
			for (const p of sieve) if (p < q) expect(n % p).not.toBe(0n);
		}
	});
	it('never keeps the page waiting: between two stops lie a few milliseconds', () => {
		// the worst cases: a prime, and a product of two large primes, just below the limit
		for (const [n, q] of [[3317044064679887385961813n, 3317044064679887385961813n], [1821275395019n * 1821275395031n, 1821275395019n]]) {
			expect(n).toBeLessThan(LIMIT);
			const g = smallestPrime(n);
			let [longest, last] = [0, performance.now()];
			let s = g.next();
			for (; !s.done; s = g.next()) {
				longest = Math.max(longest, performance.now() - last);
				last = performance.now();
			}
			expect(s.value).toBe(q);
			expect(longest).toBeLessThan(400);
		}
	});
	it('tells primes from other numbers', () => {
		expect(Array.from({ length: 60 }, (_, i) => BigInt(i)).filter(isPrime)).toEqual(big(2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59));
		expect([91n, 561n, 3215031751n, 30031n].map(isPrime)).toEqual([false, false, false, false]);
		expect([91n, 561n, 3215031751n, 30031n, 1000003n, 999999999989n].map(smallest)).toEqual([7n, 3n, 151n, 59n, 1000003n, 999999999989n]);
		for (const p of SMALL) expect(smallest(p)).toBe(p);
	});
	it('reads what somebody types, and writes long numbers so that they can be read', () => {
		expect(numbersIn('2, 3  und 5')).toEqual(['2', '3', '5']);
		expect(numbersIn('۱۰۱')).toEqual(['101']);
		expect(numbersIn('seven')).toEqual([]);
		expect(spaced(30031n, ' ')).toBe('30 031');
	});
});

describe('the stones on the table', () => {
	it('lie in full rows, none on another, all on the table, and one is left over', () => {
		for (const list of [big(2, 3, 5), big(2, 3, 5, 7), big(7, 19, 2), big(2), big(3, 13), big(11, 31), big(2, 3, 7, 11)]) {
			expect(showable(list), list.join()).toBe(true);
			const all = Number(product(list));
			for (const p of list) {
				const { at, one, pitch } = layRows(all, Number(p), TABLE.wide, TABLE.deep, TABLE.most);
				const every = [...at, one];
				expect(at).toHaveLength(all);
				for (const [x, z] of every) {
					expect(Math.min(x, TABLE.wide - x)).toBeGreaterThan(0.49 * pitch);
					expect(Math.min(z, TABLE.deep - z)).toBeGreaterThan(0.49 * pitch);
				}
				let near = Infinity;
				for (let i = 0; i < every.length; i++) for (let j = 0; j < i; j++) near = Math.min(near, Math.max(Math.abs(every[i][0] - every[j][0]), Math.abs(every[i][1] - every[j][1])));
				expect(near).toBeGreaterThan(0.99 * pitch);
				// neighbours within a row are closer together than two rows
				for (let i = 0; i < all; i++) if (i % Number(p)) expect(at[i][0] - at[i - 1][0]).toBeCloseTo(pitch);
			}
		}
	});
	it('are too many for a long list, and then the numbers speak', () => {
		expect(showable(big(2, 3, 5, 7, 11, 13))).toBe(false);
		expect(showable(big(7, 19, 2, 101))).toBe(false);
		expect(showable(big(2, 101))).toBe(false);
	});
});
