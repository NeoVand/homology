export * from '../v5/kit5';
export { Bag, ruler, brush } from '../v5/bag';
export { packed } from '../v11/packed';
export { night, floor } from './night';
export { pond, on, W, R1, R2, HU, MOON } from './pond';
import { THREE } from '../v5/kit5';
/** one unit is this many px of the picture, at 14 units from the camera */
export const U = 540 / (14 * Math.tan((12 * Math.PI) / 180));
/** a flat sheet that stands still in front of the camera, whatever the camera does: P(x, y) is the place of a point of the picture (px) on it */
export function sheet(s: { add: (o: any) => any; cam: THREE.PerspectiveCamera }) {
	const g = new THREE.Group(), f = new THREE.Vector3(); s.add(g); let ox = 0, oy = 0;
	return { g, P: (x: number, y: number, o = new THREE.Vector3()) => o.set((x - 960) / U, (540 - y) / U, 0), /** after s.orbit; off = the shift that was given to it */ at(off: [number, number] = [0, 0]) { [ox, oy] = off; s.cam.updateMatrixWorld(true); s.cam.getWorldDirection(f); g.quaternion.copy(s.cam.quaternion); g.position.copy(s.cam.position).addScaledVector(f, 14); g.translateX(-ox / U); g.translateY(oy / U); g.updateMatrixWorld(true); } };
}
/** a curve of constant length that is unrolled: q = 0 a circle of radius r that stands on (x0, y0), q = 1 a straight line to the right. u from 0 to 1 along it; it is laid out from the point that touches the ground */
export const unroll = (r: number, q: number, x0: number, y0: number) => (u: number, o: THREE.Vector3) => { const L = 2 * Math.PI * r, k = (1 - q) / r, a = u * L * k; return Math.abs(k) < 1e-4 ? o.set(x0 + u * L, y0 + 0.5 * k * (u * L) ** 2, 0) : o.set(x0 + Math.sin(a) / k, y0 + (1 - Math.cos(a)) / k, 0); };
/** where a walker is after the way x, when he walks with the speed v and comes to rest within the last `soft` seconds before T. Gives [way still to go, how much he walks 0…1] */
export const arrive = (t: number, T: number, v: number, soft = 0.8): [number, number] => { const d = T - t; if (d <= 0) return [0, 0]; return d < soft ? [(v * d * d) / (2 * soft), d / soft] : [v * (d - soft / 2), 1]; };
