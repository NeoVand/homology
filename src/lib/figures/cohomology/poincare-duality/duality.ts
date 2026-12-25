// Poincaré duality on small surfaces: cap products with the fundamental class,
// dual cell decompositions drawn from the barycentric subdivision, and the
// Betti-number catalogue used in the chapter.
import type { Chain, Cochain, Delta2 } from '../cup-product/cup';
import { triVerts } from '../cup-product/cup';
import { glueFlat, type FlatModel, type Pt } from '../cup-product/flat';
import { t } from '$lib/i18n';

// ── cap products (front face is eaten by the cochain, back face is kept) ──────

/** c ⌢ φ for a 2-chain c and a 1-cochain φ:  [v0,v1,v2] ⌢ φ = φ([v0,v1]) · [v1,v2]. */
export function cap21(D: Delta2, c: Chain, phi: Cochain): Chain {
	const out = new Array<number>(D.edges.length).fill(0);
	D.tris.forEach(([f, b], t) => {
		const x = (c[t] ?? 0) * (phi[f] ?? 0);
		if (x) out[b] += x;
	});
	return out.map((x) => x || 0);
}

/** c ⌢ f for a 2-chain c and a 0-cochain f:  [v0,v1,v2] ⌢ f = f(v0) · [v0,v1,v2]. */
export function cap20(D: Delta2, c: Chain, f: Cochain): Chain {
	return D.tris.map((_, t) => (c[t] ?? 0) * f[triVerts(D, t)[0]] || 0);
}

/** c ⌢ ω for a 2-chain c and a 2-cochain ω:  [v0,v1,v2] ⌢ ω = ω([v0,v1,v2]) · [v2]. */
export function cap22(D: Delta2, c: Chain, w: Cochain): Chain {
	const out = new Array<number>(D.nV).fill(0);
	D.tris.forEach((_, t) => {
		const x = (c[t] ?? 0) * (w[t] ?? 0);
		if (x) out[triVerts(D, t)[2]] += x;
	});
	return out.map((x) => x || 0);
}

// ── dual cells ───────────────────────────────────────────────────────────────

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const bary = ([a, b, c]: [Pt, Pt, Pt]): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
const same = (a: Pt, b: Pt) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;

export interface DualCells {
	/** dual vertex of triangle t: its barycentre */
	dualVertex: Pt[];
	/** dual edge of edge e, as half-segments [barycentre, midpoint of a flat copy of e] */
	dualEdge: [Pt, Pt][][];
	/** dual face of vertex v, as the kites [v, mid(e₁), barycentre, mid(e₂)] of the barycentric subdivision */
	dualFace: Pt[][][];
	/** midpoints of the flat copies of each edge */
	edgeMid: Pt[][];
}

/**
 * The dual cell decomposition of a flat triangulated surface, built from its
 * barycentric subdivision: the dual cell of a k-simplex σ is the union of the
 * small simplices [σ̂, …] that have the barycentre of σ as their "first" corner.
 */
export function dualCells(M: FlatModel): DualCells {
	const { D, triPts, edgeSegs } = M;
	const dualVertex = triPts.map(bary);
	const dualEdge: [Pt, Pt][][] = D.edges.map(() => []);
	const dualFace: Pt[][][] = Array.from({ length: D.nV }, () => []);
	const edgeMid = edgeSegs.map((segs) => segs.map((s) => mid(s.a, s.b)));
	// which flat segment of edge e is a side of flat triangle t?
	const sideOf = (e: number, P: Pt, Q: Pt) =>
		edgeSegs[e].find((s) => (same(s.a, P) && same(s.b, Q)) || (same(s.a, Q) && same(s.b, P)))!;
	D.tris.forEach(([f, b, l], t) => {
		const [P0, P1, P2] = triPts[t];
		const B = dualVertex[t];
		const m01 = mid(P0, P1);
		const m12 = mid(P1, P2);
		const m02 = mid(P0, P2);
		for (const [e, P, Q] of [
			[f, P0, P1],
			[b, P1, P2],
			[l, P0, P2]
		] as [number, Pt, Pt][]) {
			const s = sideOf(e, P, Q);
			dualEdge[e].push([B, mid(s.a, s.b)]);
		}
		const [v0, v1, v2] = triVerts(D, t);
		dualFace[v0].push([P0, m01, B, m02]);
		dualFace[v1].push([P1, m12, B, m01]);
		dualFace[v2].push([P2, m02, B, m12]);
	});
	return { dualVertex, dualEdge, dualFace, edgeMid };
}

/** A hexagonal patch of the triangular lattice (radius r): an ordinary planar triangulated disk. */
export function hexPatch(r = 2, scale = 1): FlatModel {
	const e1: Pt = [scale, 0];
	const e2: Pt = [scale / 2, (scale * Math.sqrt(3)) / 2];
	const inHex = (a: number, b: number) => Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b)) <= r;
	const P = (a: number, b: number): Pt => [a * e1[0] + b * e2[0], a * e1[1] + b * e2[1]];
	const tris: [Pt, Pt, Pt][] = [];
	for (let a = -r; a <= r; a++)
		for (let b = -r; b <= r; b++) {
			if (inHex(a, b) && inHex(a + 1, b) && inHex(a, b + 1)) tris.push([P(a, b), P(a + 1, b), P(a, b + 1)]);
			if (inHex(a + 1, b) && inHex(a, b + 1) && inHex(a + 1, b + 1)) tris.push([P(a + 1, b), P(a + 1, b + 1), P(a, b + 1)]);
		}
	const corners: Pt[] = [P(r, 0), P(0, r), P(-r, r), P(-r, 0), P(0, -r), P(r, -r)];
	return glueFlat(corners, [], tris, 'sorted');
}

// ── Betti numbers that read the same backwards ──────────────────────────────

export interface BettiEntry {
	id: string;
	/** its name, in the language of the page */
	name: () => string;
	/** TeX name */
	tex: string;
	/** dimension of the space (top degree) */
	n: number;
	/** Betti numbers over ℚ */
	b: number[];
	/** Betti numbers over ℤ/2 (when they differ from b) */
	b2?: number[];
	closed: boolean;
	orientable: boolean;
	/** one sentence (may contain \( \) math), in the language of the page */
	note: () => string;
}

export const bettiCatalogue: BettiEntry[] = [
	{
		id: 's2', tex: 'S^2', n: 2, b: [1, 0, 1], closed: true, orientable: true,
		name: () => t('Sphere', 'کره'),
		note: () => t('One piece, no independent loops, one enclosed cavity.', 'یک تکه است، حلقهٔ مستقل ندارد و دورِ یک محفظه را بسته است.')
	},
	{
		id: 't2', tex: 'T^2', n: 2, b: [1, 2, 1], closed: true, orientable: true,
		name: () => t('Torus', 'چنبره'),
		note: () => t(
			'The middle number is its own partner: the two loops cross once, so the fence along each one detects the other.',
			'عددِ وسط جفتِ خودش است: دو حلقه یک بار از روی هم رد می‌شوند، پس پرچینِ هر کدام آن یکی را پیدا می‌کند.'
		)
	},
	{
		id: 'g2', tex: '\\Sigma_2', n: 2, b: [1, 4, 1], closed: true, orientable: true,
		name: () => t('Surface with two handles', 'سطحی با دو دسته'),
		note: () => t(
			'Each handle brings two loops, so with \\(g\\) handles the list is \\(1, 2g, 1\\).',
			'هر دسته دو حلقه با خودش می‌آورد، پس با \\(g\\) دسته فهرست \\(1, 2g, 1\\) می‌شود.'
		)
	},
	{
		id: 'rp2', tex: '\\RP^2', n: 2, b: [1, 0, 0], b2: [1, 1, 1], closed: true, orientable: false,
		name: () => t('Projective plane', 'صفحهٔ تصویری'),
		note: () => t(
			'Not orientable: over \\(\\Q\\) the mirror fails (\\(1,0,0\\)), but over \\(\\Z/2\\) it holds (\\(1,1,1\\)).',
			'جهت‌پذیر نیست: روی \\(\\Q\\) آینه جواب نمی‌دهد (\\(1,0,0\\))، ولی روی \\(\\Z/2\\) جواب می‌دهد (\\(1,1,1\\)).'
		)
	},
	{
		id: 'klein', tex: 'K', n: 2, b: [1, 1, 0], b2: [1, 2, 1], closed: true, orientable: false,
		name: () => t('Klein bottle', 'بطری کلاین'),
		note: () => t(
			'Not orientable either: over \\(\\Q\\) the list is \\(1,1,0\\), no palindrome, but over \\(\\Z/2\\) it is \\(1,2,1\\).',
			'این هم جهت‌پذیر نیست: روی \\(\\Q\\) فهرستش \\(1,1,0\\) است و متقارن نیست، ولی روی \\(\\Z/2\\) می‌شود \\(1,2,1\\).'
		)
	},
	{
		id: 's3', tex: 'S^3', n: 3, b: [1, 0, 0, 1], closed: true, orientable: true,
		name: () => t('3-sphere', '۳-کره'),
		note: () => t(
			'The dimension is odd, so in \\(\\chi = 1-0+0-1\\) the terms cancel in pairs.',
			'بُعدش فرد است، پس در \\(\\chi = 1-0+0-1\\) جمله‌ها دوبه‌دو حذف می‌شوند.'
		)
	},
	{
		id: 't3', tex: 'T^3', n: 3, b: [1, 3, 3, 1], closed: true, orientable: true,
		name: () => t('3-torus', 'چنبرهٔ سه‌بعدی'),
		note: () => t('Three loops, three “walls”: \\(b_1 = b_2 = 3\\).', 'سه حلقه و سه «دیوار»: \\(b_1 = b_2 = 3\\).')
	},
	{
		id: 's1s2', tex: 'S^1\\times S^2', n: 3, b: [1, 1, 1, 1], closed: true, orientable: true,
		name: () => t('Circle times sphere', 'دایره ضرب در کره'),
		note: () => t(
			'The loop \\(S^1\\times\\{\\text{pt}\\}\\) meets the sphere \\(\\{\\text{pt}\\}\\times S^2\\) once, so each detects the other: \\(b_1 = b_2 = 1\\).',
			'حلقهٔ \\(S^1\\times\\{\\text{pt}\\}\\) یک بار کرهٔ \\(\\{\\text{pt}\\}\\times S^2\\) را سوراخ می‌کند، پس هر کدام آن یکی را پیدا می‌کند: \\(b_1 = b_2 = 1\\).'
		)
	},
	{
		id: 'rp3', tex: '\\RP^3', n: 3, b: [1, 0, 0, 1], b2: [1, 1, 1, 1], closed: true, orientable: true,
		name: () => t('Projective 3-space', 'فضای تصویریِ سه‌بعدی'),
		note: () => t(
			'Orientable. It has torsion, \\(H_1 = \\Z/2\\), which the Betti numbers over \\(\\Q\\) do not see.',
			'جهت‌پذیر است. تاب هم دارد، \\(H_1 = \\Z/2\\)، ولی عددهای بتی روی \\(\\Q\\) آن را نمی‌بینند.'
		)
	},
	{
		id: 'cp2', tex: '\\CP^2', n: 4, b: [1, 0, 1, 0, 1], closed: true, orientable: true,
		name: () => t('Complex projective plane', 'صفحهٔ تصویریِ مختلط'),
		note: () => t(
			'One cell in each even dimension. A complex line meets a shifted copy of itself once, so the middle class pairs with itself to give \\(1\\).',
			'در هر بُعدِ زوج یک سلول دارد. هر خطِ مختلط نسخهٔ جابه‌جاشدهٔ خودش را یک بار قطع می‌کند، پس عدد تقاطعیِ ردهٔ وسطی با خودش \\(1\\) است.'
		)
	},
	{
		id: 's2s2', tex: 'S^2\\times S^2', n: 4, b: [1, 0, 2, 0, 1], closed: true, orientable: true,
		name: () => t('Sphere times sphere', 'کره ضرب در کره'),
		note: () => t(
			'The spheres \\(S^2\\times\\{\\text{pt}\\}\\) and \\(\\{\\text{pt}\\}\\times S^2\\) meet once, so each detects the other: \\(b_2 = 2\\) is its own partner.',
			'کره‌های \\(S^2\\times\\{\\text{pt}\\}\\) و \\(\\{\\text{pt}\\}\\times S^2\\) یک بار به هم می‌رسند، پس هر کدام آن یکی را پیدا می‌کند: \\(b_2 = 2\\) جفتِ خودش است.'
		)
	},
	{
		id: 't4', tex: 'T^4', n: 4, b: [1, 4, 6, 4, 1], closed: true, orientable: true,
		name: () => t('4-torus', 'چنبرهٔ چهاربعدی'),
		note: () => t(
			'These are the binomial coefficients \\(\\binom{4}{k}\\), a row of Pascal’s triangle, and such a row is always symmetric.',
			'این‌ها ضریب‌های دوجمله‌ایِ \\(\\binom{4}{k}\\) هستند، یک سطر از مثلث خیام–پاسکال، و این سطرها همیشه متقارن‌اند.'
		)
	},
	{
		id: 'wedge', tex: 'S^2\\vee S^2', n: 2, b: [1, 0, 2], closed: false, orientable: true,
		name: () => t('Two spheres touching', 'دو کرهٔ چسبیده به هم'),
		note: () => t(
			'Not a manifold: near the point where the spheres touch, it does not look like a disk. And \\(1,0,2\\) is no palindrome.',
			'خمینه نیست: نزدیکِ نقطهٔ چسبیدن شبیهِ قرص نیست. \\(1,0,2\\) هم متقارن نیست.'
		)
	},
	{
		id: 'disk', tex: 'D^2', n: 2, b: [1, 0, 0], closed: false, orientable: true,
		name: () => t('Disk', 'قرص'),
		note: () => t(
			'A manifold, but with a boundary, and duality has to be told about it. That is Lefschetz duality, further down.',
			'خمینه است، ولی مرز دارد و دوگانی باید مرز را هم حساب کند. این کارِ دوگانی لفشتز است، پایین‌تر در همین فصل.'
		)
	}
];

export function isPalindrome(b: number[]): boolean {
	return b.every((x, k) => x === b[b.length - 1 - k]);
}

export function euler(b: number[]): number {
	return b.reduce((s, x, k) => s + (k % 2 ? -x : x), 0);
}
