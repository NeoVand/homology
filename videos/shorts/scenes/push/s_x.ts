// a number that cannot be pushed
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_push';
import { shots as C } from './_cross';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w("someone who's sitting") - 0.4, t1 = w('so take the path') - 0.4, t2 = w('you can pull the path') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.push, { a: 0, b: t0, plan: pl([0, 908.6], [t0, 911.7]), z: 0.84, y: 620, fin: 0, ts: 0.95 }),
	lamp: film(S.lamp, { a: t0, b: t1, plan: { ...P, parts: P.parts.filter((p) => p.film && p.film[0] > 884) }, keys: [[t0, 863.4], [w('they do know how') + 1.6, 871.4]], z: 0.84, y: 620, ts: 0.95 }),
	push: film(S.push, { a: t1, b: t2, plan: { ...P, parts: P.parts.filter((p) => p.film && p.film[0] > 903) }, keys: [[w('but a whole number') + 1.5, 925.6]], to: S.push.b - 0.8, z: 0.84, y: 620, ts: 0.95 }),
	cross: film(C.cross, { a: t2, b: P.end, plan: P, to: C.cross.b - 0.8, z: 0.8, y: 610, ts: 0.95, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
