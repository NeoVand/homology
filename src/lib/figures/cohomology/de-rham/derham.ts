// Numerics for the de Rham chapter: a gallery of 1-forms on (punctured)
// planes, the cone construction of the Poincaré lemma, and the de Rham map
// (integration over edges) on a triangulated annulus.
import { GL8, cross, dot, type Vec2 } from '$lib/figures/cohomology/differential-forms/calc';
import { isolateMath, t } from '$lib/i18n';

export const TAU = 2 * Math.PI;

// `label` and `blurb` are getters: they answer in the language of the page.
export interface GalleryForm {
	key: string;
	readonly label: string;
	tex: string;
	/** ω = P dx + Q dy */
	PQ: (x: number, y: number) => Vec2;
	/** dω = g dx∧dy (where ω is defined) */
	g: (x: number, y: number) => number;
	dTeX: string;
	closed: boolean;
	exact: boolean;
	/** a potential f with df = ω on the whole domain, if one exists */
	potential?: (x: number, y: number) => number;
	potentialTeX?: string;
	holes: Vec2[];
	/** level curves of the local potentials of a closed ω, one every `eps` */
	levels?: Vec2[][];
	eps?: number;
	readonly blurb: string;
}

const arcOf = (c: Vec2, r: number, n = 120): Vec2[] =>
	Array.from({ length: n + 1 }, (_, i) => [c[0] + r * Math.cos((TAU * i) / n), c[1] + r * Math.sin((TAU * i) / n)] as Vec2);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
/** the step between two drawn level lines of an angle: 15 degrees */
const EPS_ANGLE = TAU / 24;

const vortexAt = (c: Vec2, s = 1) => (x: number, y: number): Vec2 => {
	const dx = x - c[0];
	const dy = y - c[1];
	const r2 = dx * dx + dy * dy;
	return [(-s * dy) / r2, (s * dx) / r2];
};

export const gallery: Record<string, GalleryForm> = {
	bowl: {
		key: 'bowl',
		label: '\u2066x dx + y dy\u2069',
		tex: String.raw`\omega = x\,dx + y\,dy`,
		PQ: (x, y) => [x, y],
		g: () => 0,
		dTeX: String.raw`d\omega = 0`,
		closed: true,
		exact: true,
		potential: (x, y) => (x * x + y * y) / 2,
		potentialTeX: String.raw`\omega = d\big(\tfrac12(x^2+y^2)\big)`,
		holes: [],
		eps: 0.25,
		levels: upTo(18).map((k) => arcOf([0, 0], Math.sqrt(2 * k * 0.25))),
		get blurb() {
			return t(
				'Exact: it is the differential of ½(x² + y²), so every loop integral is zero.',
				isolateMath('دقیق است: دیفرانسیل ½(x² + y²) است، پس انتگرالش روی هر طوقه صفر می‌شود.')
			);
		}
	},
	swirl: {
		key: 'swirl',
		label: '\u2066−y dx + x dy\u2069',
		tex: String.raw`\omega = -y\,dx + x\,dy`,
		PQ: (x, y) => [-y, x],
		g: () => 2,
		dTeX: String.raw`d\omega = 2\,dx\wedge dy \neq 0`,
		closed: false,
		exact: false,
		holes: [],
		get blurb() {
			return t(
				'Not even closed: dω = 2 dx∧dy, so a loop picks up twice the area it encloses.',
				isolateMath('حتی بسته هم نیست: dω = 2 dx∧dy، پس هر طوقه دو برابرِ مساحتی را که در بر گرفته جمع می‌کند.')
			);
		}
	},
	angle: {
		key: 'angle',
		label: 'dθ',
		tex: String.raw`\omega = d\theta = \frac{-y\,dx + x\,dy}{x^2+y^2}`,
		PQ: vortexAt([0, 0]),
		g: () => 0,
		dTeX: String.raw`d\omega = 0`,
		closed: true,
		exact: false,
		holes: [[0, 0]],
		eps: EPS_ANGLE,
		levels: upTo(24).map((k) => [
			[0.05 * Math.cos(k * EPS_ANGLE), 0.05 * Math.sin(k * EPS_ANGLE)],
			[4 * Math.cos(k * EPS_ANGLE), 4 * Math.sin(k * EPS_ANGLE)]
		]),
		get blurb() {
			return t(
				'Closed but not exact on the punctured plane: loops beside the hole give 0, loops once around it give 2π.',
				isolateMath('روی صفحهٔ سوراخ‌دار بسته است ولی دقیق نیست: طوقه‌های کنار حفره صفر می‌دهند و طوقه‌هایی که یک بار دورِ آن می‌گردند 2π.')
			);
		}
	},
	pair: {
		key: 'pair',
		get label() {
			return t('two vortices', 'دو گرداب');
		},
		tex: String.raw`\omega = d\theta_{a} - d\theta_{b}`,
		PQ: (x, y) => {
			const u = vortexAt([-1, 0])(x, y);
			const v = vortexAt([1, 0])(x, y);
			return [u[0] - v[0], u[1] - v[1]];
		},
		g: () => 0,
		dTeX: String.raw`d\omega = 0`,
		closed: true,
		exact: false,
		holes: [
			[-1, 0],
			[1, 0]
		],
		eps: EPS_ANGLE,
		// where the segment ab is seen under a given angle: arcs of circles through a and b
		levels: [
			...upTo(11).map((k) => arcOf([0, 1 / Math.tan(k * EPS_ANGLE)], 1 / Math.sin(k * EPS_ANGLE), 360)),
			[
				[-4, 0],
				[4, 0]
			]
		],
		get blurb() {
			return t(
				'A vortex at a and an opposite one at b. Around a: 2π; around b: −2π; around both: 0.',
				isolateMath('گردابی در a و گردابی وارونه در b. دورِ a مقدارِ 2π به دست می‌آید، دورِ b مقدارِ −2π، و دورِ هر دو صفر.')
			);
		}
	},
	dipole: {
		key: 'dipole',
		label: '\u2066d(x / r²)\u2069',
		tex: String.raw`\omega = d\Big(\frac{x}{x^2+y^2}\Big)`,
		PQ: (x, y) => {
			const r2 = x * x + y * y;
			return [(y * y - x * x) / (r2 * r2), (-2 * x * y) / (r2 * r2)];
		},
		g: () => 0,
		dTeX: String.raw`d\omega = 0`,
		closed: true,
		exact: true,
		potential: (x, y) => x / (x * x + y * y),
		potentialTeX: String.raw`f = x/(x^2+y^2)`,
		holes: [[0, 0]],
		eps: 0.25,
		levels: [
			...upTo(20).flatMap((k) => [1, -1].map((s) => arcOf([s / (2 * k * 0.25), 0], 1 / (2 * k * 0.25)))),
			[
				[0, -4],
				[0, 4]
			]
		],
		get blurb() {
			return t(
				'Also defined only on the punctured plane, and its arrows leave the hole and come back to it. Yet it is exact, so every loop gives 0.',
				isolateMath('این هم فقط روی صفحهٔ سوراخ‌دار تعریف شده است و پیکان‌هایش از حفره بیرون می‌آیند و به آن برمی‌گردند. با این همه دقیق است، پس هر طوقه‌ای صفر می‌دهد.')
			);
		}
	}
};

// ── Poincaré lemma: the cone construction ──────────────────────────────────

/**
 * f(p) = ∫₀¹ ω(c + u(p − c)) · (p − c) du, the integral of ω along the ray from c to p.
 * On a region that is star-shaped about c and a closed ω, df = ω.
 */
export function conePotential(PQ: (x: number, y: number) => Vec2, c: Vec2, p: Vec2): number {
	const dx = p[0] - c[0];
	const dy = p[1] - c[1];
	let s = 0;
	for (let i = 0; i < 8; i++) {
		const u = GL8.x[i];
		const [P, Q] = PQ(c[0] + u * dx, c[1] + u * dy);
		s += GL8.w[i] * (P * dx + Q * dy);
	}
	return s;
}

/** The closed form used for the star-shaped demo, ω = df with f hidden from the reader. */
export const hiddenF = (x: number, y: number) => Math.sin(1.3 * x) * Math.cos(0.9 * y) + 0.3 * x * y;
export const hiddenPQ = (x: number, y: number): Vec2 => [
	1.3 * Math.cos(1.3 * x) * Math.cos(0.9 * y) + 0.3 * y,
	-0.9 * Math.sin(1.3 * x) * Math.sin(0.9 * y) + 0.3 * x
];

/** a five-petalled star-shaped region about the origin: r < starR(θ) */
export const starR = (th: number) => 1.55 + 0.38 * Math.sin(5 * th + 0.4);

/** Does the straight segment from c to p avoid the closed disk of radius r0 about the origin? */
export function segmentAvoidsDisk(c: Vec2, p: Vec2, r0: number): boolean {
	const d: Vec2 = [p[0] - c[0], p[1] - c[1]];
	const L2 = dot(d, d);
	const u = Math.max(0, Math.min(1, L2 > 0 ? -dot(c, d) / L2 : 0));
	const q: Vec2 = [c[0] + u * d[0], c[1] + u * d[1]];
	return Math.hypot(q[0], q[1]) > r0;
}

// ── the de Rham map on a triangulated annulus ──────────────────────────────

/**
 * The annulus of §4.1, drawn as symmetrically as it allows: an inner triangle a0 a1 a2 (ids 0, 1, 2)
 * and an outer one b0 b1 b2 (ids 3, 4, 5) with b0 at the top; a_i sits halfway between b_i and b_{i+1}.
 */
export const INNER = 0.6;
export const OUTER = 2.4;
export const annulusPos: Vec2[] = (() => {
	const at = (r: number, deg: number): Vec2 => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
	return [150, 270, 30].map((a) => at(INNER, a)).concat([90, 210, 330].map((b) => at(OUTER, b)));
})();

/** edges, oriented from the lower to the higher label (the book's convention) */
export const annulusEdges: [number, number][] = [
	[0, 1],
	[0, 2],
	[0, 3],
	[0, 4],
	[1, 2],
	[1, 4],
	[1, 5],
	[2, 3],
	[2, 5],
	[3, 4],
	[3, 5],
	[4, 5]
];

/** triangles [v0, v1, v2] with v0 < v1 < v2 */
export const annulusTris: [number, number, number][] = [
	[0, 1, 4],
	[1, 2, 5],
	[0, 2, 3],
	[0, 3, 4],
	[1, 4, 5],
	[2, 3, 5]
];

export type EdgeForm = 'angle' | 'xdy' | 'exact';

/** ∫ over the straight edge p→q of the chosen 1-form */
export function edgeIntegral(form: EdgeForm, p: Vec2, q: Vec2): number {
	if (form === 'angle') return Math.atan2(cross(p, q), dot(p, q));
	if (form === 'xdy') return ((p[0] + q[0]) / 2) * (q[1] - p[1]);
	const f = (v: Vec2) => (v[0] * v[0] + v[1] * v[1]) / 2;
	return f(q) - f(p);
}

/** the 1-cochain obtained by integrating over each edge */
export function deRhamCochain(form: EdgeForm): number[] {
	return annulusEdges.map(([i, j]) => edgeIntegral(form, annulusPos[i], annulusPos[j]));
}

/** value of a cochain on an oriented edge i→j (either orientation) */
export function onEdge(cochain: number[], i: number, j: number): number {
	const k = annulusEdges.findIndex(([a, b]) => (a === i && b === j) || (a === j && b === i));
	if (k < 0) throw new Error(`no edge ${i}${j}`);
	return annulusEdges[k][0] === i ? cochain[k] : -cochain[k];
}

/** sum of a cochain around a closed vertex path v0 → v1 → … → v0 */
export function loopSum(cochain: number[], path: number[]): number {
	let s = 0;
	for (let k = 0; k < path.length; k++) s += onEdge(cochain, path[k], path[(k + 1) % path.length]);
	return s;
}

export const innerLoop = [0, 1, 2];
export const outerLoop = [3, 4, 5];

/** Is the point inside the drawn annulus: in the outer triangle but not in the inner one? */
export function inAnnulus(p: Vec2): boolean {
	const inside = (ids: number[]) => ids.every((i, k) => {
		const a = annulusPos[i];
		const b = annulusPos[ids[(k + 1) % 3]];
		return cross([b[0] - a[0], b[1] - a[1]], [p[0] - a[0], p[1] - a[1]]) > 0;
	});
	return inside(outerLoop) && !inside(innerLoop);
}

// ── Mayer–Vietoris on the circle: local potentials on two arcs ─────────────

export type CircleForm = 'angle' | 'cos' | 'both';

/** ω on the circle (θ in radians) and a potential of it on the line, both in whole turns, i.e. divided by 2π */
export const circleForms: Record<CircleForm, { tex: string; F: (th: number) => number }> = {
	angle: { tex: String.raw`d\theta`, F: (th) => th / TAU },
	cos: { tex: String.raw`\cos\theta\,d\theta`, F: (th) => Math.sin(th) / TAU },
	both: { tex: String.raw`(1+\cos\theta)\,d\theta`, F: (th) => (th + Math.sin(th)) / TAU }
};

const D = Math.PI / 180;
/** The two arcs, in degrees. U is the back of the ring, V the front; they overlap in W1 (around 180°) and W2 (around 0°). */
export const ARC_U: [number, number] = [-35, 215];
export const ARC_V: [number, number] = [145, 395];

/** The potential on U (raised by a) at the angle `deg` ∈ U. */
export const potU = (f: CircleForm, deg: number, a = 0) => circleForms[f].F(deg * D) + a;
/** The potential on V (raised by b) at the angle `deg` ∈ V. */
export const potV = (f: CircleForm, deg: number, b = 0) => circleForms[f].F(deg * D) + b;
/** The jumps from the potential on U to the one on V over the two overlaps: constants, since both have the same differential. */
export function jumps(f: CircleForm, a: number, b: number): [number, number] {
	return [potV(f, 180, b) - potU(f, 180, a), potV(f, 360, b) - potU(f, 0, a)];
}
