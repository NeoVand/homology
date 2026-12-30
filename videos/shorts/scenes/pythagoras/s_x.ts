// watch the empty space
import { type Shot, words, lerp, seg } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_frame';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), f = words('proof'), t1 = w('take any triangle') - 0.45;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const z = (t: number) => lerp(lerp(lerp(1.7, 0.56, seg(t, f('and make four copies') - 0.4, f('put them into a square') - 0.9)), 1.12, seg(t, f('put them into a square') + 0.4, f('in the middle some space'))), 0.84, seg(t, f('so a squared and b squared') - 0.3, f('so a squared and b squared') + 1.5));
export const shots: Record<string, Shot> = {
	hook: film(S.frame, { a: 0, b: t1, plan: pl([0, f('now we slide the triangles') - 0.3], [t1 - 0.6, f('has turned into two squares') + 0.8], [t1, f('has turned into two squares') + 1.4]), z: 1.12, y: 760, fin: 0, text: () => false }),
	frame: film(S.frame, { a: t1, b: P.end, plan: P, z, y: (t) => 770 - 25 * seg(t, f('so a squared and b squared') - 0.3, f('so a squared and b squared') + 1.5), ts: 1.25, fout: 0.5, text: (src, q) => { if (src.includes('p{l}')) { q.x = 480; q.y = 1330; q.s = 116; } }, extra: (s, F) => cornerMark(s, F(P.end - 2.6), 150, 790, 1395, 2) })
};
