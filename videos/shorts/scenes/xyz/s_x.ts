// why is it always x
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from '../v7s_plus/_desk';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('for all this time') - 0.4, t1 = w('then at the end') - 0.4, t2 = w('and in 1637') - 0.4, f = words('words');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: { a: 0, b: t0, make(s) { let N = 0; const now = () => N, at = s.at.bind(s); s.at = (t: number) => { N = t; at(t); }; const pen = { tex: s.tex.bind(s), word: s.word.bind(s) } as any; s.on((t) => s.orbit(0, 0, 14)); say(s, now, pen, 'x', { x: 480, y: 700, s: 620, c: 'var(--gold)', at: (i: any, t: number) => { i.k = 1 + 0.03 * Math.sin(1.6 * t); } }, -9); rise(s, 0, 0.3); } },
	thing: film(S.thething, { a: t0, b: t1, plan: P, z: 0.86, x: 540, y: 740 }),
	viete: film(S.viete, { a: t1, b: t2, plan: P, fit: true, z: 0.55, x: 530, y: 740, extra: (s, _F, now, pen) => { const a = w('fran ois'); void a; } }),
	letters: film(S.letters, { a: t2, b: P.end, plan: P, fit: true, hold: 0, to: f('for how often something') - 0.2, z: (t) => lerp(0.55, 0.8, seg(t, f('the first letters of the') - 0.6, f('the first letters of the') + 0.8)), x: (t) => lerp(530, 510, seg(t, f('the first letters of the') - 0.6, f('the first letters of the') + 0.8)), y: 740, ts: 0.76, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
