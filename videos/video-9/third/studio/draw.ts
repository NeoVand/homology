// small things drawn in px of the picture, with lines of light: paths that grow, arrows, dots, crosses
import { clamp, type Stage } from './kit';
import { hue } from './graph';
/** an SVG element over the picture, below the lettering */
export function el<K extends keyof SVGElementTagNameMap>(s: Stage, n: K, at: Record<string, string | number> = {}, into?: SVGElement): SVGElementTagNameMap[K] { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const [k, v] of Object.entries(at)) e.setAttribute(k, String(v)); (into ?? s.svg).append(e); return e; }
let uid = 0;
/** a path of light: three soft halos and a core; u = how much of it is there */
export function ray(s: Stage, d: string, c = 'gold', w = 5, into?: SVGElement) {
	const g = el(s, 'g', {}, into), L = [4.6, 3, 1.9, 1].map((f, j) => el(s, 'path', { d, fill: 'none', stroke: hue(c), 'stroke-width': w * f, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: [0.08, 0.14, 0.24, 1][j] }, g)); let len = -1, last = d;
	return { g, set(D: string) { if (D === last) return; last = D; len = -1; for (const p of L) p.setAttribute('d', D); }, color(x: string) { for (const p of L) p.setAttribute('stroke', hue(x)); }, at(u: number, k = 1, from = 0) { const on = k > 0.003 && u > from + 1e-4; g.style.display = on ? '' : 'none'; if (!on) return; g.style.opacity = k.toFixed(3); if (len < 0) len = L[3].getTotalLength(); const a = clamp(from) * len, b = clamp(u) * len; for (const p of L) { if (u >= 1 && from <= 0) p.setAttribute('stroke-dasharray', 'none'); else { p.setAttribute('stroke-dasharray', `0 ${a.toFixed(2)} ${(b - a).toFixed(2)} ${(len + 10).toFixed(2)}`); } } }, point(u: number): [number, number] { const q = L[3].getPointAtLength(clamp(u) * L[3].getTotalLength()); return [q.x, q.y]; } };
}
/** the head of an arrow at (x, y), looking along the angle a */
export function head(s: Stage, c = 'gold', size = 26, into?: SVGElement) { const p = el(s, 'path', { fill: hue(c), d: `M0 0L${-size} ${-size * 0.48}Q${-size * 0.72} 0 ${-size} ${size * 0.48}Z` }, into); return { p, at(x: number, y: number, a: number, k = 1) { p.style.display = k > 0.003 ? '' : 'none'; p.style.opacity = k.toFixed(3); p.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((a * 180) / Math.PI).toFixed(3)})`); } }; }
/** a small ball of light */
export function dot(s: Stage, c = 'gold', r = 13, into?: SVGElement) { const id = 'dt' + uid++, g = el(s, 'g', {}, into), gr = el(s, 'radialGradient', { id }, g); ([[0, 1], [0.3, 0.55], [1, 0]] as [number, number][]).forEach(([o, a]) => el(s, 'stop', { offset: o, 'stop-color': hue(c), 'stop-opacity': a * 0.8 }, gr)); el(s, 'circle', { r: r * 2.9, fill: `url(#${id})` }, g); el(s, 'circle', { r, fill: hue(c) }, g); el(s, 'circle', { r: r * 0.5, fill: '#fff', opacity: 0.75 }, g); return { g, at(x: number, y: number, k = 1, z = 1) { g.style.display = k > 0.003 ? '' : 'none'; g.style.opacity = k.toFixed(3); g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${z.toFixed(3)})`); } }; }
/** a plain shape filled softly */
export function area(s: Stage, d: string, c: string, a = 0.2, into?: SVGElement) { const p = el(s, 'path', { d, fill: hue(c), 'fill-opacity': a }, into); return { p, at(k: number) { p.style.display = k > 0.003 ? '' : 'none'; p.style.opacity = k.toFixed(3); }, set(D: string) { p.setAttribute('d', D); } }; }
/** the angle at P between the directions a and b (radians, y downwards), radius r */
export const pie = (x: number, y: number, r: number, a: number, b: number) => `M${x} ${y}L${x + r * Math.cos(a)} ${y + r * Math.sin(a)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${x + r * Math.cos(b)} ${y + r * Math.sin(b)}Z`;
