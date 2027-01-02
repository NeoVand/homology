// Euclid's machine (from the ninth film): multiply the primes of a list, add one, and take the smallest prime factor of the result. It is never on
// the list. All of it is exact, and a long search can be done a slice at a time, so that the page never stands still.

/** the primes that lie ready as tiles */
export const SMALL = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47].map(BigInt);

/** The largest result that the machine takes apart (up to here, the thirteen tests in isPrime leave no doubt: Sorenson and Webster, 2015). */
export const LIMIT = 3317044064679887385961981n;

export const product = (list: bigint[]) => list.reduce((a, b) => a * b, 1n);
export const fits = (list: bigint[]) => product(list) + 1n < LIMIT;

function power(a: bigint, e: bigint, n: bigint) {
	let r = 1n;
	for (a %= n; e; e >>= 1n) {
		if (e & 1n) r = (r * a) % n;
		a = (a * a) % n;
	}
	return r;
}
/** Is n a prime? (Miller and Rabin; certain for every n below LIMIT.) */
export function isPrime(n: bigint): boolean {
	if (n < 2n) return false;
	const tests = SMALL.slice(0, 13);
	for (const p of tests) if (n % p === 0n) return n === p;
	let [d, r] = [n - 1n, 0];
	while (!(d & 1n)) [d, r] = [d >> 1n, r + 1];
	return tests.every((a) => {
		let x = power(a, d, n);
		if (x === 1n || x === n - 1n) return true;
		for (let i = 1; i < r; i++) {
			x = (x * x) % n;
			if (x === n - 1n) return true;
		}
		return false;
	});
}

const gcd = (a: bigint, b: bigint): bigint => {
	while (b) [a, b] = [b, a % b];
	return a;
};
/** some factor of a number that is not a prime (Pollard's way: two runners on a track that must close) */
function* part(n: bigint): Generator<void, bigint> {
	for (let c = 1n; ; c++) {
		let [x, y, q, g, steps] = [2n, 2n, 1n, 1n, 0];
		const on = (v: bigint) => (v * v + c) % n;
		let [ax, ay] = [x, y];
		while (g === 1n) {
			[ax, ay] = [x, y];
			for (let i = 0; i < 128; i++) {
				x = on(x);
				y = on(on(y));
				q = (q * (x > y ? x - y : y - x)) % n;
			}
			g = gcd(q, n);
			if (++steps % 8 === 0) yield;
		}
		if (g === n) {
			// both factors were passed at once: go back, and look at every step
			[x, y, g] = [ax, ay, 1n];
			while (g === 1n) {
				x = on(x);
				y = on(on(y));
				g = gcd(x > y ? x - y : y - x, n);
			}
		}
		if (g !== n) return g;
	}
}
function* primesOf(n: bigint): Generator<void, bigint[]> {
	if (isPrime(n)) return [n];
	const a = yield* part(n);
	return [...(yield* primesOf(a)), ...(yield* primesOf(n / a))];
}

/** how far every number is tried out */
const TRIED = 1_000_000;
/** The smallest prime that goes into n (n > 1). It stops now and then, so that somebody else can have a turn. */
export function* smallestPrime(n: bigint): Generator<void, bigint> {
	// n in pieces of thirty bits, so that the remainders can be worked out with ordinary numbers
	const bits: number[] = [];
	for (let m = n; m; m >>= 30n) bits.unshift(Number(m & 0x3fffffffn));
	const goes = (d: number) => {
		let r = 0;
		for (const b of bits) r = (r * 0x40000000 + b) % d;
		return r === 0;
	};
	const top = n < BigInt(TRIED) * BigInt(TRIED) ? Math.floor(Math.sqrt(Number(n))) : TRIED;
	for (const d of [2, 3]) if (goes(d)) return BigInt(d);
	for (let d = 5, k = 0; d <= top; d += 6) {
		if (goes(d)) return BigInt(d);
		if (goes(d + 2)) return BigInt(d + 2);
		if (++k % 4096 === 0) yield;
	}
	if (top < TRIED) return n;
	return (yield* primesOf(n)).reduce((a, b) => (b < a ? b : a));
}
/** the same at one go */
export function smallest(n: bigint): bigint {
	const g = smallestPrime(n);
	for (;;) {
		const r = g.next();
		if (r.done) return r.value;
	}
}

/** The numbers in what somebody has typed, with the digits of either language. */
export function numbersIn(s: string): string[] {
	return s.replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).match(/\d+/g) ?? [];
}

/** 30031 → "30 031" */
export const spaced = (n: bigint | number, gap = '\u202f') => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, gap);

export interface Laid {
	/** the distance from one stone to the next */
	pitch: number;
	/** the places of the stones: across and down, from the upper left corner */
	at: [number, number][];
	/** the place of the one that is left over: it begins a new row */
	one: [number, number];
}
/** Lay `even` stones in rows of `row`, and one more, on a table of this width and depth: in as many columns of rows as make the stones largest. */
export function layRows(even: number, row: number, wide: number, deep: number, most = Infinity): Laid {
	const rows = even / row;
	const [GAP, LINE] = [1.1, 1.3]; // between two columns, and from row to row
	let best = { pitch: 0, per: 1, cols: 1 };
	for (let cols = 1; cols <= rows + 1; cols++) {
		const per = Math.ceil((rows + 1) / cols);
		const pitch = Math.min(wide / (cols * (row + GAP) - GAP), deep / (per * LINE), most);
		if (pitch > best.pitch + 1e-9) best = { pitch, per, cols };
	}
	const { pitch, per } = best;
	const cols = Math.ceil((rows + 1) / per);
	const left = (wide - (cols * (row + GAP) - GAP) * pitch) / 2;
	const top = (deep - Math.min(per, rows + 1) * LINE * pitch) / 2;
	const place = (r: number, k: number): [number, number] => [left + (Math.floor(r / per) * (row + GAP) + k + 0.5) * pitch, top + ((r % per) + 0.5) * LINE * pitch];
	return { pitch, at: Array.from({ length: even }, (_, i) => place(Math.floor(i / row), i % row)), one: place(rows, 0) };
}
/** the table of the machine, and how small a stone may get */
export const TABLE = { wide: 2.82, deep: 2.85, least: 0.06, most: 0.3 };
/** Can the product be laid in stones, whatever number of the list one takes for the rows? */
export function showable(list: bigint[]): boolean {
	const all = product(list);
	return all <= 480n && list.every((p) => layRows(Number(all), Number(p), TABLE.wide, TABLE.deep).pitch >= TABLE.least);
}
