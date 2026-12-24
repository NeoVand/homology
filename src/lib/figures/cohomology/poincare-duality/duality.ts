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
		note: () => t('One component, no loops, one enclosed void.', 'یک مؤلفه دارد، هیچ حفرهٔ یک‌بعدی ندارد و یک کاواک را در میان گرفته است.')
	},
	{
		id: 't2', tex: 'T^2', n: 2, b: [1, 2, 1], closed: true, orientable: true,
		name: () => t('Torus', 'چنبره'),
		note: () => t(
			'The middle number is matched with itself: the two loops cross once, so the fence of each one detects the other.',
			'عدد وسط با خودش جفت می‌شود: دو طوقه یک بار از هم می‌گذرند، پس پرچینِ هر کدام آن دیگری را آشکار می‌کند.'
		)
	},
	{
		id: 'g2', tex: '\\Sigma_2', n: 2, b: [1, 4, 1], closed: true, orientable: true,
		name: () => t('Surface with two handles', 'رویه‌ای با دو دسته'),
		note: () => t(
			'In general \\(\\Sigma_g\\) has \\(1, 2g, 1\\): the middle number is matched with itself.',
			'در حالت کلی، عددهای بتیِ \\(\\Sigma_g\\) برابرند با \\(1, 2g, 1\\): عدد وسط با خودش جفت می‌شود.'
		)
	},
	{
		id: 'rp2', tex: '\\RP^2', n: 2, b: [1, 0, 0], b2: [1, 1, 1], closed: true, orientable: false,
		name: () => t('Projective plane', 'صفحهٔ تصویری'),
		note: () => t(
			'Not orientable: over \\(\\Q\\) the mirror fails (\\(1,0,0\\)), but over \\(\\Z/2\\) it holds (\\(1,1,1\\)).',
			'جهت‌پذیر نیست: روی \\(\\Q\\) آینه درست کار نمی‌کند (\\(1,0,0\\))، ولی روی \\(\\Z/2\\) درست کار می‌کند (\\(1,1,1\\)).'
		)
	},
	{
		id: 'klein', tex: 'K', n: 2, b: [1, 1, 0], b2: [1, 2, 1], closed: true, orientable: false,
		name: () => t('Klein bottle', 'بطری کلاین'),
		note: () => t(
			'Over \\(\\Q\\): \\(1,1,0\\) — no mirror. Over \\(\\Z/2\\): \\(1,2,1\\), a perfect palindrome.',
			'روی \\(\\Q\\): \\(1,1,0\\)، بی هیچ تقارنی. روی \\(\\Z/2\\): \\(1,2,1\\)، که از هر دو سو یکی خوانده می‌شود.'
		)
	},
	{
		id: 's3', tex: 'S^3', n: 3, b: [1, 0, 0, 1], closed: true, orientable: true,
		name: () => t('3-sphere', 'کرهٔ سه‌بعدی'),
		note: () => t(
			'Odd dimension: the alternating sum \\(1-0+0-1\\) cancels in pairs.',
			'بُعد فرد است: جمله‌های جمع متناوبِ \\(1-0+0-1\\) دوبه‌دو یکدیگر را حذف می‌کنند.'
		)
	},
	{
		id: 't3', tex: 'T^3', n: 3, b: [1, 3, 3, 1], closed: true, orientable: true,
		name: () => t('3-torus', 'چنبرهٔ سه‌بعدی'),
		note: () => t('Three loops, three “walls”: \\(b_1 = b_2 = 3\\).', 'سه طوقه و سه «دیوار»: \\(b_1 = b_2 = 3\\).')
	},
	{
		id: 's1s2', tex: 'S^1\\times S^2', n: 3, b: [1, 1, 1, 1], closed: true, orientable: true,
		name: () => t('Circle times sphere', 'حاصل‌ضرب دایره در کره'),
		note: () => t(
			'The loop \\(S^1\\times\\{\\text{pt}\\}\\) meets the sphere \\(\\{\\text{pt}\\}\\times S^2\\) once, so each detects the other: \\(b_1 = b_2 = 1\\).',
			'طوقهٔ \\(S^1\\times\\{\\text{pt}\\}\\) یک بار از کرهٔ \\(\\{\\text{pt}\\}\\times S^2\\) می‌گذرد، پس هر کدام دیگری را آشکار می‌کند: \\(b_1 = b_2 = 1\\).'
		)
	},
	{
		id: 'rp3', tex: '\\RP^3', n: 3, b: [1, 0, 0, 1], b2: [1, 1, 1, 1], closed: true, orientable: true,
		name: () => t('Projective 3-space', 'فضای تصویری سه‌بعدی'),
		note: () => t(
			'Orientable, with torsion \\(H_1 = \\Z/2\\) hiding from the rational Betti numbers.',
			'جهت‌پذیر است و تابی دارد، \\(H_1 = \\Z/2\\)، که از چشم عددهای بتیِ گویا پنهان می‌ماند.'
		)
	},
	{
		id: 'cp2', tex: '\\CP^2', n: 4, b: [1, 0, 1, 0, 1], closed: true, orientable: true,
		name: () => t('Complex projective plane', 'صفحهٔ تصویری مختلط'),
		note: () => t(
			'One cell in each even dimension. The middle class meets itself: its self-intersection is \\(1\\).',
			'در هر بُعد زوج یک سلول دارد. ردهٔ وسط با خودش برخورد می‌کند: عدد تقاطعی‌اش با خودش \\(1\\) است.'
		)
	},
	{
		id: 's2s2', tex: 'S^2\\times S^2', n: 4, b: [1, 0, 2, 0, 1], closed: true, orientable: true,
		name: () => t('Sphere times sphere', 'حاصل‌ضرب دو کره'),
		note: () => t(
			'The spheres \\(S^2\\times\\{\\text{pt}\\}\\) and \\(\\{\\text{pt}\\}\\times S^2\\) meet once, and each can be pushed off itself: \\(b_2 = 2\\) is matched with itself.',
			'کره‌های \\(S^2\\times\\{\\text{pt}\\}\\) و \\(\\{\\text{pt}\\}\\times S^2\\) در یک نقطه به هم می‌رسند و هر کدام را می‌توان از روی خودش کنار زد: \\(b_2 = 2\\) با خودش جفت می‌شود.'
		)
	},
	{
		id: 't4', tex: 'T^4', n: 4, b: [1, 4, 6, 4, 1], closed: true, orientable: true,
		name: () => t('4-torus', 'چنبرهٔ چهاربعدی'),
		note: () => t(
			'Binomial coefficients \\(\\binom{4}{k}\\) — a row of Pascal’s triangle, symmetric by nature.',
			'ضریب‌های دوجمله‌ایِ \\(\\binom{4}{k}\\)، یعنی یک سطر از مثلث خیام–پاسکال که خودبه‌خود متقارن است.'
		)
	},
	{
		id: 'wedge', tex: 'S^2\\vee S^2', n: 2, b: [1, 0, 2], closed: false, orientable: true,
		name: () => t('Two spheres touching', 'دو کرهٔ چسبیده در یک نقطه'),
		note: () => t(
			'Not a manifold (the touching point has no disk neighbourhood): \\(1,0,2\\) is no palindrome.',
			'خمینه نیست، چون نقطهٔ تماس هیچ همسایگی‌ای به شکل قرص ندارد: \\(1,0,2\\) از دو سو یکی خوانده نمی‌شود.'
		)
	},
	{
		id: 'disk', tex: 'D^2', n: 2, b: [1, 0, 0], closed: false, orientable: true,
		name: () => t('Disk', 'قرص'),
		note: () => t(
			'A manifold with boundary: duality needs the boundary taken into account (Lefschetz duality, below).',
			'خمینهٔ مرزدار است: برای دوگانی باید مرز را هم به حساب آورد (دوگانی لفشتز، پایین‌تر در همین فصل).'
		)
	}
];

export function isPalindrome(b: number[]): boolean {
	return b.every((x, k) => x === b[b.length - 1 - k]);
}

export function euler(b: number[]): number {
	return b.reduce((s, x, k) => s + (k % 2 ? -x : x), 0);
}
