// from a lemma to a llama
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_lemma';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('take two words') - 0.35, t1 = w("and that's how a") - 0.35, f = words('rules');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.lemma, { a: 0, b: t0, plan: pl([0, f('and llama this letter') + 0.45], [t0, f('this letter and this') - 0.15]), z: 1, x: 480, y: 770, fin: 0 }),
	lemma: film(S.lemma, { a: t0, b: t1, plan: P, z: 1, x: 480, y: 770, hold: 3 }),
	spell: { a: t1, b: P.end, make(s) { let N = 0; const now = () => N, at = s.at.bind(s); s.at = (t: number) => { N = t; at(t); }; const pen = { tex: s.tex.bind(s), word: s.word.bind(s) } as any; s.on(() => s.orbit(0, 0, 14)); const a = w('which word you meant') - 0.2, b = w('it looks for') - 0.2, c = w('closest one') - 0.05; say(s, now, pen, 'lemna', { x: 480, y: 420, s: 190, w: 1 }, t1 + 0.2); say(s, now, pen, '<svg width="430" height="30" style="display:block;visibility:visible"><path d="M5 15 ' + Array.from({ length: 21 }, (_, i) => `q10 ${i % 2 ? 18 : -18} 20 0`).join(' ') + '" fill="none" stroke="#f28db6" stroke-width="6" style="visibility:visible"/></svg>', { x: 480, y: 540, s: 30, w: 1 }, t1 + 0.9); [['lemma', 1], ['comma', 3], ['llama', 3]].forEach(([x, n], i) => { const y = 760 + 170 * i, k = (o: any, t: number) => { const u = seg(t, c, c + 0.5); if (i) o.o *= 1 - 0.62 * u; else { o.k = 1 + 0.08 * u; o.el.style.color = u > 0.4 ? '#f3c46c' : '#f6efdd'; } }; say(s, now, pen, x as string, { x: 330, y, s: 120, w: 1, at: k }, a + 0.25 * i); say(s, now, pen, String(n), { x: 700, y, s: 120, at: k }, b + 0.2 * i); }); mark()(s, null, now); rise(s, 0.3, 0.5); } }
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
