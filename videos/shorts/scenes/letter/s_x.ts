// what is inside a letter
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_fill';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('somebody walks') - 0.4, t1 = w('when a computer') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
const edge = (_s: string, q: any) => { if (q.x > 930) q.x = 900; };
export const shots: Record<string, Shot> = {
	hook: film(S.letter, { a: 0, b: t0, plan: pl([0, 1033.5], [t0, 1037.4]), z: 1, y: 760, fin: 0, text: edge }),
	fields: film(S.fields, { a: t0, b: t1, plan: P, keys: [[t0, S.fields.a + 0.6], [w("out here it's zero") - 0.3, 992.8]], z: 0.53, y: 740, ts: 0.9 }),
	letter: film(S.letter, { a: t1, b: P.end, plan: P, to: S.letter.b - 0.8, z: 1, y: 760, fout: 0.5, text: edge, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
