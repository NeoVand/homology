// lines of a program on a pane of dark glass
import { seg, type Stage } from './kit';
import { el } from './draw';
export const KC = { k: '#b0a2ff', n: '#f3c46c', t: '#5fd6cf', d: '#8f9bbd', r: '#f28db6' } as Record<string, string>;
/** §k…§ = key word, §n…§ = name, §t…§ = type or sentence, §d…§ = dim; the rest is ivory */
export const col = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/ /g, '\u00a0').replace(/§(\w)([^§]*)§/g, (_, c, y) => `<span style="color:${KC[c]}">${y}</span>`).replace(/\{\{(\w+)\|([^}]*)\}\}/g, '<span class="p-$1">$2</span>');
export function pane(s: Stage, q: { x: number; y: number; w: number; h: number }) {
	const g = el(s, 'g'), r = el(s, 'rect', { x: q.x, y: q.y, width: q.w, height: q.h, rx: 22, fill: '#070c20', 'fill-opacity': 0.86, stroke: '#8db8ff', 'stroke-opacity': 0.34, 'stroke-width': 2 }, g), M = Array.from({ length: 4 }, () => el(s, 'rect', { rx: 10, fill: '#f3c46c', 'fill-opacity': 0.24, x: 0, y: 0, width: 0, height: 0 }, g)); void r;
	return { g, line(src: string, o: { x?: number; y: number; s?: number; in?: number | [number, number]; out?: number | [number, number]; how?: 'write' | 'fade' }) { const i = s.word(col(src), { x: q.x + (o.x ?? 44), y: q.y + o.y, s: o.s ?? 38, a: 'l', in: o.in, out: o.out, how: o.how ?? 'write' }); i.el.style.fontFamily = 'FilmMono'; i.el.style.fontVariantLigatures = 'none'; i.el.style.textShadow = 'none'; return i; },
		at(k: number) { g.style.opacity = k.toFixed(3); g.style.display = k > 0.003 ? '' : 'none'; }, /** a place that is lit, px on the screen */ mark(i: number, b: [number, number, number, number], k: number, c = '#f3c46c') { const m = M[i]; m.style.opacity = k.toFixed(3); m.setAttribute('fill', c); m.setAttribute('x', b[0].toFixed(1)); m.setAttribute('y', b[1].toFixed(1)); m.setAttribute('width', Math.max(0, b[2] - b[0]).toFixed(1)); m.setAttribute('height', Math.max(0, b[3] - b[1]).toFixed(1)); } };
}
void seg;
