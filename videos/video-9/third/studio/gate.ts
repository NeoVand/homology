// the gate of light of film 1: what goes in on the left comes out on the right as something else. Nothing of the one is seen beyond the light, nothing of the other before it
import { clamp, type Stage } from './kit';
import { el } from './draw';
let uid = 0;
export function gate(s: Stage, x = 960, y0 = 330, y1 = 860) { const id = 'gt' + uid++, g = el(s, 'g'), gr = el(s, 'linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, g); ([[0, 0], [0.25, 1], [0.75, 1], [1, 0]] as [number, number][]).forEach(([o, a]) => el(s, 'stop', { offset: o, 'stop-color': '#f3c46c', 'stop-opacity': a }, gr)); ([[26, 0.06], [12, 0.13], [3, 1]] as [number, number][]).forEach(([w, a]) => el(s, 'rect', { x: x - w / 2, y: y0, width: w, height: y1 - y0, fill: `url(#${id})`, opacity: a }, g));
	return { g, at(k: number) { g.style.opacity = k.toFixed(3); g.style.display = k > 0.003 ? '' : 'none'; }, /** the two texts share one moving middle p */ pass(a: any, b: any, p: number, k: number) { for (const [i, side] of [[a, 0], [b, 1]] as const) { i.q.x = p; i.travels = true; const w = i.el.offsetWidth, L = p - w / 2, cut = x - L; i.o = k * (side ? (p + w / 2 > x ? 1 : 0) : p - w / 2 < x ? 1 : 0); i.el.style.clipPath = side ? (cut > 0 ? `inset(-40px -40px -40px ${Math.min(w + 40, cut + 2).toFixed(1)}px)` : 'none') : cut < w ? `inset(-40px ${Math.max(0, w - clamp(cut - 2, 0, w)).toFixed(1)}px -40px -40px)` : 'none'; } } };
}
/** the smallest prime that divides 1 + the product of the list */
export const newPrime = (L: number[]) => { const n = L.reduce((a, b) => a * b, 1) + 1; let d = 2; while (n % d) d++; return d; };
