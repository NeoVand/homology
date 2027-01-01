// great circles on a ball, exactly as one sees them: only the part on our side, and it ends where the ball ends. So nothing stands off the outline and nothing is cut in half
import { THREE } from './kit';
/** n: the axis of the circle; c: where the camera is, both as the ball sees it (its radius is 1) */
export function great(n: THREE.Vector3, c: THREE.Vector3, r = 0.993): (x: number, o: THREE.Vector3) => THREE.Vector3 {
	const u = new THREE.Vector3(0, 1, 0).cross(n); if (u.length() < 0.01) u.set(1, 0, 0); u.normalize(); const v = n.clone().cross(u).normalize(), a = u.dot(c), b = v.dot(c), M = Math.hypot(a, b), d = M > 1.0001 ? Math.acos(1 / M) : 0.001, f = Math.atan2(b, a);
	return (x, o) => { const q = f + d * (2 * x - 1); return o.copy(u).multiplyScalar(r * Math.cos(q)).addScaledVector(v, r * Math.sin(q)); };
}
const W = new THREE.Vector3();
/** the camera as a ball of radius R in this group sees it */
export const eyeOf = (g: THREE.Object3D, cam: THREE.Camera, R = 1) => { g.updateWorldMatrix(true, false); return g.worldToLocal(W.copy(cam.position)).clone().divideScalar(R); };
/** the small circle round the tube of a torus (radii 1 and r) at the angle u, again only the part one sees; eye as the torus sees it */
export function meridian(u: number, e: THREE.Vector3, r = 0.42, q = 0.994): (x: number, o: THREE.Vector3) => THREE.Vector3 {
	const c = new THREE.Vector3(Math.cos(u), 0, -Math.sin(u)), A = e.dot(c) - 1, B = e.y, M = Math.hypot(A, B), f = Math.atan2(B, A), d = M > r ? Math.acos(r / M) : 0.001;
	return (x, o) => { const v = f + d * (1 - 2 * x), k = 1 + r * q * Math.cos(v); return o.set(c.x * k, r * q * Math.sin(v), c.z * k); };
}
