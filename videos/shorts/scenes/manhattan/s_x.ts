// in Manhattan, circles have corners
import { THREE, type Shot, words, seg, lerp, clamp, TAU } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { V, chain, pebble, Thread, toned } from '../v5/kit5';
import { shots as F5 } from './_five';
import { shots as S3 } from './_trio';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t1 = w('a bird flies') - 0.4, t2 = w('now let them all go') - 0.45, X0 = S3.trio.a;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
export const shots: Record<string, Shot> = {
	/* three circles, drawn one after the other */
	hook: { a: 0, b: t1, make(s) {
		const R = 2.05, ring = new Thread(400, { width: 2.6, halo: 18, waves: 2, depth: false, order: 7 } as any); toned(ring, 'violet' as any); ring.lay((x: number, o: THREE.Vector3) => o.set(R * Math.cos(TAU * x + TAU / 4), R * Math.sin(TAU * x + TAU / 4), 0)); s.add(ring.mesh); const sq = (Q: number[][], c: string) => { const L = chain(Q.map(([a, b]) => V(a * R, b * R)), true, { width: 2.6, halo: 18, tint: c as any, order: 7, depth: false }); s.add(L.mesh); return L; }, D = sq([[0, 1], [1, 0], [0, -1], [-1, 0]], 'gold'), B = sq([[1, 1], [1, -1], [-1, -1], [-1, 1]], 'rose'), O = pebble(V(), 'ivory' as any, 0.1, 9); s.add(O); rise(s, 0, 0.45); const a1 = w('and so is this'), a2 = w('and this one');
		s.on((t) => { s.orbit(0, 0, 24.9, [0, 0, 0], [-60, -190]); O.fade(1); O.scale.setScalar(1 + 0.12 * Math.sin(3 * t)); ring.at(t, lerp(0.35, 1, seg(t, -0.3, 1.3)), 1.1); const d = seg(t, a1 - 0.2, a1 + 1), b = seg(t, a2 - 0.1, a2 + 1.4); for (let i = 0; i < 4; i++) { D.p1[i] = clamp(4 * d - i); B.p1[i] = clamp(4 * b - i); } D.set(); B.set(); D.at(t, 1.1); B.at(t, 1.1); D.mesh.visible = d > 0.002; B.mesh.visible = b > 0.002; });
	} },
	three: film(S3.trio, { a: t1, b: t2, plan: pl([t1, X0], [w('a taxi has to stay') + 0.2, X0 + 4.0], [w('and the king') + 1.6, X0 + 9.1], [t2, X0 + 9.1 + (t2 - w('and the king') - 1.6) * 0.8]), z: 0.98, x: 725, y: 770, text: () => false }),
	five: film(F5.five, { a: t2, b: P.end, plan: P, z: 0.86, y: 780, ts: 1.2, fout: 0.5, extra: (s, F) => cornerMark(s, F(P.end - 2.7), 190, 730, 1270, 2) })
}; void THREE;
