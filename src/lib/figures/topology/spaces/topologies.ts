// Topologies on a small set, found by trying every collection of subsets.
// Subsets are bit masks: on {a, b, c}, a = 1, b = 2, c = 4, so {a, c} = 5.

/** Does a collection of subsets of an n-point set satisfy the three rules? */
export function isTopology(sets: Iterable<number>, n: number) {
	const S = new Set(sets);
	if (!S.has(0) || !S.has((1 << n) - 1)) return false;
	for (const A of S) for (const B of S) if (!S.has(A | B) || !S.has(A & B)) return false;
	return true;
}

/** All the topologies on n points (n ≤ 4), each as an increasing list of its open sets. */
export function topologies(n: number): number[][] {
	const subsets = 1 << n;
	const out: number[][] = [];
	for (let code = 0; code < 2 ** subsets; code++) {
		const sets = Array.from({ length: subsets }, (_, s) => s).filter((s) => (code >> s) & 1);
		if (isTopology(sets, n)) out.push(sets);
	}
	return out;
}
