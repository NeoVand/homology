// a formula is set whole, by LaTeX, and only then taken apart: every piece is the whole line with everything else invisible. So at home all pieces lie exactly where they belong, to a hair.
import type { Stage, Item } from '../v1/eng';
import { THREE } from './kit';
export interface Piece { it: Item; /** the middle of the piece, measured from the middle of the whole line, px at size s */ cx: number; cy: number; w: number; h: number; name: string }
/** the fonts have to be there before anything is measured */
export const katexReady = () => Promise.all(['40px KaTeX_Main', 'italic 40px KaTeX_Math', '40px KaTeX_AMS', '40px KaTeX_Size1', '40px KaTeX_Size2', '40px KaTeX_Size3'].map((f) => document.fonts.load(f)));
export async function apart(s: Stage, src: string, names: string[], q: { x: number; y: number; s: number; c?: string }) {
	await katexReady(); const P: Piece[] = names.map((n) => { const it = s.tex(src, { x: q.x, y: q.y, s: q.s, c: q.c }), e = it.el; e.style.visibility = 'visible'; const all = e.getBoundingClientRect(), mine = e.querySelector<HTMLElement>('.p-' + n); if (!mine) throw new Error('no piece ' + n); const kids = [...mine.querySelectorAll<HTMLElement>('.mord,.mop,.mrel,.mopen,.mclose,.mbin')].filter((k) => !k.querySelector('.mord,.mop')), B = (kids.length ? kids : [mine]).map((k) => k.getBoundingClientRect()), x0 = Math.min(...B.map((r) => r.left)), x1 = Math.max(...B.map((r) => r.right)), r = mine.getBoundingClientRect(); e.style.visibility = 'hidden';
		e.querySelectorAll<HTMLElement>('.katex-html').forEach((k) => (k.style.visibility = 'hidden')); mine.style.visibility = 'visible'; mine.querySelectorAll<HTMLElement>('*').forEach((k) => (k.style.visibility = 'inherit')); return { it, cx: (x0 + x1) / 2 - (all.left + all.right) / 2, cy: (r.top + r.bottom) / 2 - (all.top + all.bottom) / 2, w: x1 - x0, h: r.height, name: n }; });
	return { P, /** a piece at home (place of the whole line x, y, its size k) */ home(i: number, x = q.x, y = q.y, k = 1) { const p = P[i].it; p.q.x = x; p.q.y = y; p.k = k; }, /** a piece somewhere: its own middle (on the line's own height) at x, y */ put(i: number, x: number, y: number, k = 1, own = false) { const p = P[i]; p.it.q.x = x - k * p.cx; p.it.q.y = y - (own ? k * p.cy : 0); p.it.k = k; }, /** between home and there, m = 0…1 */ go(i: number, x: number, y: number, k: number, m: number, own = false) { const p = P[i], X = x - k * p.cx, Y = y - (own ? k * p.cy : 0); p.it.q.x = q.x + (X - q.x) * m; p.it.q.y = q.y + (Y - q.y) * m; p.it.k = 1 + (k - 1) * m; } };
}
const cA = new THREE.Color(), cB = new THREE.Color();
/** a colour between two others */
export const mixc = (a: string, b: string, x: number) => '#' + cA.set(a).lerp(cB.set(b), Math.min(1, Math.max(0, x))).getHexString();
/** px of the picture for one unit of length at the place v */
const v1 = new THREE.Vector3(), up = new THREE.Vector3(); export const perUnit = (s: Stage, v: THREE.Vector3) => { v1.copy(v).applyMatrix4(s.cam.matrixWorldInverse); void up; return 540 / (-v1.z * Math.tan((12 * Math.PI) / 180)); };
