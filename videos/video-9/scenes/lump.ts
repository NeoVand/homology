// a lumpy body that becomes round, the way heat spreads: the small dents go first, the large ones last
import { THREE } from './kit';
import { surf } from '../v8/surf';
const M: [number, number, number, number, number][] = [[2, 0, 0.30, 0.3, 6], [3, 2, 0.24, 1.1, 12], [4, 3, 0.20, 2.2, 20], [5, 4, 0.13, 0.7, 30], [6, 2, 0.10, 2.9, 42]];
/** the radius in the direction (th: from the pole, ph: around) after the time x */
export const radius = (th: number, ph: number, x: number) => { let r = 1; for (const [l, m, a, p, q] of M) r += a * Math.exp(-q * x) * Math.sin(th) ** m * Math.cos((l - m) * (th - 0.4)) * Math.cos(m * ph + p); return r; };
export function lump(g: { add: (o: any) => any }, order = 6) { const S = surf(g, 180, 110, 'square', order, [24, 12]); return { S, at(t: number, x: number, k: number, R = 1, turn = 0, c = new THREE.Vector3()) { S.at(t, (u, v, o) => { const th = 0.0006 + v * (Math.PI - 0.0012), ph = 2 * Math.PI * u, r = R * radius(th, ph, x); return o.set(c.x + r * Math.sin(th) * Math.cos(ph + turn), c.y + r * Math.cos(th), c.z - r * Math.sin(th) * Math.sin(ph + turn)); }, { k, rims: [0, 0], rim: 0 }); } }; }
