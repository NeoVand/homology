// Every colour in the book is written once, as it looks at night, and has a twin for the day.
//
// The night edition is ivory ink and gold leaf on navy paper. By day the two materials change
// places: navy ink on ivory paper, with the gold burnished and the jewel colours deepened until
// they read on paper. dayTwin() is that exchange, worked out in OKLab, where equal steps look
// equal: what stood out from the page at night stands out from it as much by day.
//
// It is plain JavaScript because it has two readers: the build, which writes the twin beside
// every colour it finds in the styles and the markup (preprocess.js), and the figures drawn by
// script, which ask for a colour at run time (index.svelte.ts).

/** @typedef {[number, number, number]} RGB  each from 0 to 1 */

/** The palette of the book (the same values as in app.css): these pairs are chosen by eye. */
export const palette = /** @type {const} */ ({
	gold: ['#d8b26e', '#8e6317'],
	goldLine: ['#f2d08f', '#9b670b'],
	goldRich: ['#f3c46c', '#ad7409'],
	goldBright: ['#f4d79c', '#90600a'],
	goldPale: ['#f9e9c4', '#5d3f0c'],
	goldDeep: ['#a5803f', '#a67d33'],
	teal: ['#5fd6cf', '#0a7974'],
	violet: ['#a493ff', '#6046d8'],
	rose: ['#f28db6', '#c42d73'],
	blue: ['#74a9ff', '#2563cf'],
	green: ['#84d9a2', '#237947'],
	amber: ['#f4b55f', '#a85608'],
	red: ['#ff7f7f', '#c93434'],
	ink: ['#ebe5d5', '#272d45'],
	inkBright: ['#fbf6e8', '#121730'],
	inkDim: ['#bdb6a4', '#555b73'],
	inkFaint: ['#8b8676', '#666b81'],
	inkGhost: ['#5d5a50', '#8a8d9b']
});

// ── colour spaces ──────────────────────────────────────────────────────────

/** @param {number} x */
const toLinear = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
/** @param {number} x */
const toDisplay = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

/** @param {RGB} c @returns {[number, number, number]} lightness, a, b */
export function toLab(c) {
	const [r, g, b] = c.map(toLinear);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
	];
}

/** @param {[number, number, number]} lab @returns {RGB} not clipped: may leave the screen's colours */
function fromLab([L, A, B]) {
	const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
	const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
	const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
	return /** @type {RGB} */ (
		[4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(
			(x) => (x <= 0 ? 12.92 * x : toDisplay(x))
		)
	);
}

/** The colour of this lightness and hue with as much of the chroma as a screen can show. @param {number} L @param {number} C @param {number} h @returns {RGB} */
function inGamut(L, C, h) {
	const at = (/** @type {number} */ c) => fromLab([L, c * Math.cos(h), c * Math.sin(h)]);
	const fits = (/** @type {RGB} */ x) => x.every((v) => v > -0.002 && v < 1.002);
	let c = at(C);
	if (!fits(c)) {
		let [lo, hi] = [0, C];
		for (let i = 0; i < 14; i++) {
			const mid = (lo + hi) / 2;
			if (fits(at(mid))) lo = mid;
			else hi = mid;
		}
		c = at(lo);
	}
	return /** @type {RGB} */ (c.map((v) => Math.min(1, Math.max(0, v))));
}

// ── the exchange ───────────────────────────────────────────────────────────

/** A line through points [x, y], straight between them. @param {[number, number][]} pts @param {number} x */
function through(pts, x) {
	if (x <= pts[0][0]) return pts[0][1];
	for (let i = 1; i < pts.length; i++) {
		const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
		if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
	}
	return pts[pts.length - 1][1];
}
/** @param {number} a @param {number} b @param {number} x */
const step = (a, b, x) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
const deg = Math.PI / 180;

/** Greys, from navy paper to ivory ink: lightness by night → by day. @type {[number, number][]} */
const NEUTRAL = [[0, 0.997], [0.1, 0.994], [0.17, 0.984], [0.22, 0.968], [0.28, 0.944], [0.35, 0.9], [0.45, 0.8], [0.55, 0.67], [0.63, 0.565], [0.72, 0.49], [0.78, 0.445], [0.85, 0.37], [0.92, 0.3], [0.97, 0.22], [1, 0.2]];
/** Colours: the bright ones of the night all deepen to about the same tone. @type {[number, number][]} */
const COLOURED = [[0, 0.99], [0.2, 0.965], [0.3, 0.925], [0.4, 0.85], [0.5, 0.73], [0.6, 0.63], [0.68, 0.575], [0.75, 0.545], [0.82, 0.53], [0.88, 0.5], [0.92, 0.44], [0.97, 0.32], [1, 0.2]];

const PAIRS = Object.values(palette).map(([n, d]) => ({ night: toLab(hex(n)), day: hex(d) }));

/** The day twin of a night colour. @param {RGB} c @returns {RGB} */
export function dayTwin(c) {
	const [L, A, B] = toLab(c);
	for (const p of PAIRS) if (Math.hypot(L - p.night[0], A - p.night[1], B - p.night[2]) < 0.012) return p.day;
	const C = Math.hypot(A, B);
	let h = Math.atan2(B, A);

	// the greys: night paper is a cool navy and its ink a warm ivory; by day it is the other way round
	const Ln = through(NEUTRAL, L);
	const paper = step(0.42, 0.75, Ln); // 1 for paper, 0 for ink
	const grey = [Ln, paper * 0.001 + (1 - paper) * 0.004, paper * 0.013 * step(1.02, 0.93, Ln) - (1 - paper) * 0.042];

	// the colours: gold darkens towards bronze, never towards olive
	const H = ((h / deg) + 360) % 360;
	if (H > 70 && H < 115) h = (H - (H < 92 ? (H - 70) * 0.55 : 12.1 * step(115, 92, H))) * deg;
	const Lc = through(COLOURED, L);
	// a pale colour of the night carries little chroma: deepened, it needs more to say the same thing
	const Cc = Lc > 0.8 ? C * 0.55 : Math.min(0.21, C * 1.32 + 0.03 * step(0.8, 0.95, L));
	const colour = toLab(inGamut(Lc, Cc, h));

	// how much of a colour it is (the dark navy grounds count as grey)
	const navy = L < 0.45 && Math.cos(h - 268 * deg) > 0.8;
	const w = navy ? step(0.055, 0.095, C) : step(0.024, 0.055, C);
	const mix = /** @type {[number, number, number]} */ (grey.map((g, i) => g + (colour[i] - g) * w));
	return inGamut(mix[0], Math.hypot(mix[1], mix[2]), Math.atan2(mix[2], mix[1]));
}

// ── reading and writing colours ────────────────────────────────────────────

/** @param {string} s @returns {RGB} */
export function hex(s) {
	let x = s.replace('#', '');
	if (x.length < 6) x = [...x].map((d) => d + d).join('');
	return /** @type {RGB} */ ([0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255));
}

/**
 * Read a colour written as #rgb, #rrggbb(aa), rgb(…) or hsl(…).
 * @param {string} s @returns {{ rgb: RGB; a: number } | null}
 */
export function read(s) {
	const x = s.trim().toLowerCase();
	if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(x)) {
		const full = x.length < 6 ? '#' + [...x.slice(1)].map((d) => d + d).join('') : x;
		return { rgb: hex(full.slice(0, 7)), a: full.length > 7 ? parseInt(full.slice(7), 16) / 255 : 1 };
	}
	const m = /^(rgb|hsl)a?\(([^()]*)\)$/.exec(x);
	if (!m) return null;
	const n = m[2].split(/[\s,/]+/).filter(Boolean);
	const v = n.map((q) => parseFloat(q) / (q.endsWith('%') ? 100 : 1));
	if (n.length < 3 || v.some(Number.isNaN)) return null;
	const a = v[3] ?? 1;
	if (m[1] === 'rgb') return { rgb: /** @type {RGB} */ ([0, 1, 2].map((i) => (n[i].endsWith('%') ? v[i] : v[i] / 255))), a };
	const f = (/** @type {number} */ k) => {
		const q = (k + v[0] / 30) % 12;
		return v[2] - v[1] * Math.min(v[2], 1 - v[2]) * Math.max(-1, Math.min(q - 3, 9 - q, 1));
	};
	return { rgb: [f(0), f(8), f(4)], a };
}

/** @param {number} x */
const byte = (x) => Math.round(255 * Math.min(1, Math.max(0, x)));
/** @param {RGB} c */
export const triple = (c) => c.map(byte).join(',');
/** @param {RGB} c @param {number} [a] */
export function write(c, a = 1) {
	return a >= 0.9995 ? '#' + c.map((x) => byte(x).toString(16).padStart(2, '0')).join('') : `rgba(${triple(c)},${+a.toFixed(3)})`;
}

/**
 * What a colour is for, where the plain twin would be wrong:
 * - `shadow`: the dark under a card. By day a shadow is still dark, only warmer and far lighter;
 *   a glow (a coloured shadow) becomes a faint wash of its colour.
 * - `halo`: the dark outline that lifts a label off a drawing. By day it is paper.
 * - `wash`: a thin layer of colour over an area. Deep gold laid thinly is beige, so a wash of gold is
 *   made of a lighter, purer one, and the faint white that lifts a button off the night is a warm shade.
 * - `line`, `shape`: a stroke, a filled shape. Gold must be deep to be read as letters, and looks brown
 *   there; where nothing has to be read it can be gold.
 * @typedef {'ink' | 'shadow' | 'halo' | 'wash' | 'line' | 'shape'} Role
 */

/** @type {RGB} */
const GOLD_WASH = hex('#dfa63a');
/** @type {RGB} what a veil of white is by day: a little shade on the paper, as warm as the paper itself */
const SHADE = hex('#8a6a34');
/** @type {RGB} gold leaf */
export const LEAF = hex('#b07910');

/** The day twin of a colour with its opacity. @param {RGB} c @param {number} a @param {Role} [role] @returns {{ rgb: RGB; a: number }} */
export function dayOf(c, a, role = 'ink') {
	const [L, A, B] = toLab(c);
	const C = Math.hypot(A, B);
	if ((role === 'shadow' || role === 'halo') && L >= 0.3) {
		if (C < 0.02 && L > 0.9) return { rgb: [1, 1, 1], a: Math.min(1, a * 6) }; // the lit edge of a card stays light
		return { rgb: inGamut(0.68, Math.min(0.17, C * 1.3), Math.atan2(B, A)), a: a * 0.45 };
	}
	if (role === 'shadow') return { rgb: [0.27, 0.2, 0.1], a: a * 0.24 };
	if (role === 'halo') return { rgb: [1, 0.992, 0.972], a };
	const H = (Math.atan2(B, A) / deg + 360) % 360;
	const gold = L > 0.72 && C > 0.045 && H > 75 && H < 100;
	if ((role === 'wash' || role === 'shape') && a < 0.5 && L > 0.6 && C > 0.045 && H > 55 && H < 100) return { rgb: GOLD_WASH, a: Math.min(1, a * 1.25) };
	if ((role === 'line' || role === 'shape') && gold) return { rgb: LEAF, a };
	// a veil of white over the night is a veil of ink over the paper, and needs a little more of it
	const veil = a < 0.2 && L > 0.6 && C < 0.03;
	if (veil && (role === 'wash' || role === 'shape')) return { rgb: SHADE, a: a * 1.8 };
	return { rgb: dayTwin(c), a: Math.min(1, veil ? a * 1.35 : a) };
}

/** The day twin of a colour as written; anything that is no colour comes back unchanged. @param {string} s @param {Role} [role] */
export function dayText(s, role) {
	const c = read(s);
	if (!c) return s;
	const d = dayOf(c.rgb, c.a, role);
	return write(d.rgb, d.a);
}

// ── both at once ───────────────────────────────────────────────────────────

// CSS chooses between the two with a pair of custom properties set in app.css: one of --day and
// --night holds nothing, and the other is not set at all, so that var() falls back to the colour
// written beside it.

/** A colour for CSS that is `night` by night and `day` by day. @param {string} night @param {string} [day] */
export function pair(night, day = dayText(night)) {
	return day === night ? night : `var(--day,${day})var(--night,${night})`;
}

const INKS = /var\(--gold-ink,((?:[^()]|\([^()]*\))*)\)/g;
/**
 * pair() for a colour that a script hands out without knowing what will be drawn with it. Letters need
 * the deep gold; on lines and shapes app.css sets --gold-ink to the lighter gold leaf. @param {string} night
 */
export function pairFor(night) {
	const day = dayText(night);
	const leaf = dayText(night, 'line');
	return day === leaf || day === night ? pair(night, day) : `var(--day,var(--gold-ink,${day}))var(--night,${night})`;
}

/** Undo pair(): the colour for one of the two. @param {string} s @param {boolean} day */
export function pick(s, day) {
	if (!s.includes('var(--')) return s;
	return s.replace(INKS, (_, v) => write(LEAF, read(v)?.a)).replace(/var\(--(day|night),\s*((?:[^()]|\([^()]*\))*)\)/g, (_, k, v) => ((k === 'day') === day ? v : '')).trim();
}
