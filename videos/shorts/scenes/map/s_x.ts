// this map has to cheat
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_map';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('and this is a map') - 0.35, f = words('worlds');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	maps: film(S.maps, { a: 0, b: t0, plan: pl([0, f('you know that from') + 0.9], [w('greenland looks as'), f('greenland looks as')], [w('as big as africa'), f('greenland looks as') + 1.2], [w('the map is cheating') + 0.5, f('but on the globe') - 0.7], [w('but on the globe'), f('but on the globe')], [t0, f('but on the globe') + t0 - w('but on the globe')]), hold: 2, z: 1, x: 480, y: 770, fin: 0 }),
	map: film(S.map, { a: t0, b: P.end, plan: pl([t0, f('and this is a map') - 0.3], [w('all of these tiles'), f('all of these tiles')], [P.end, f('all of these tiles') + P.end - w('all of these tiles')]), to: f("and what's straight in") + 0.2, z: 0.98, x: 540, y: 760, fout: 0.5, extra: mark(1300, 860) })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
