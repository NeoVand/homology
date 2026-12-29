// ways through a city: staircases of whole blocks, a car on them that turns round its corners, and soft clocks
import { THREE, clamp, V } from './kit5';
export const E5 = (t: number, x: number, d: number) => { const z = clamp((t - x) / d); return z * z * z * (z * (6 * z - 15) + 10); };
/** the way of whole blocks that stays as close as it can under the straight line from (0,0) to (4K, 3K): east is +x, north is -z; only its corners */
export function stairway(K: number, y = 0.028) { const P = [V(0, y)]; let x = 0, n = 0, last = ''; while (x < 4 * K || n < 3 * K) { const up = n + 1 <= 0.75 * x + 1e-9 && n < 3 * K, d = up ? 'n' : 'e'; if (up) n++; else x++; if (d === last) P[P.length - 1].set(x, y, -n); else P.push(V(x, y, -n)); last = d; } return P; }
/** the place after the way d along the corners P (their distances in len), every corner rounded with radius r; gives back where the car looks (rotation about y) */
export function corner(P: THREE.Vector3[], len: number[], d: number, r: number, o: THREE.Vector3) {
	const n = len.length, tot = len.reduce((a, b) => a + b, 0); d = clamp(d, 0, tot); const at = (x: number, q: THREE.Vector3) => { let i = 0; while (i < n - 1 && x > len[i]) { x -= len[i]; i++; } return q.copy(P[i]).lerp(P[i + 1], clamp(x / len[i])); }; let c = 0; for (let i = 0; i < n - 1; i++) { c += len[i]; const R = Math.min(r, 0.49 * len[i], 0.49 * len[i + 1]); if (Math.abs(d - c) < R) { const A = at(c - R, V()), B = at(c + R, V()), M = P[i + 1], z = (d - c + R) / (2 * R); o.set(0, 0, 0).addScaledVector(A, (1 - z) ** 2).addScaledVector(M, 2 * z * (1 - z)).addScaledVector(B, z * z); const T = V().addScaledVector(M.clone().sub(A), 1 - z).addScaledVector(B.clone().sub(M), z); return Math.atan2(-T.z, T.x); } }
	at(d, o); const q = at(Math.min(tot, d + 1e-3), V()).sub(at(Math.max(0, d - 1e-3), V())); return Math.atan2(-q.z, q.x);
}
/** the town of the opening: low houses around the route, towers in the north, the east and the west */
export const skyline = (i: number, j: number, r: number) => { if (j >= 0) return 0.09 + 0.09 * r + 0.05 * Math.min(3, j) * r; if (i >= -1 && i <= 5 && j >= -4) return 0.13 + 0.17 * r; const n = Math.exp(-(((i - 1) / 5) ** 2) - ((j + 11.5) / 4) ** 2), e = Math.exp(-(((i - 11) / 3) ** 2) - ((j + 7) / 4) ** 2), q = Math.exp(-(((i + 9) / 3.2) ** 2) - ((j + 9) / 5) ** 2); return 0.17 + 0.26 * r + (n * 2.5 + e * 1.5 + q * 1.3) * (0.25 + 0.75 * r ** 1.6); };
/** an arrow of light painted on the ground: it lies in y = 0, starts at the origin of its group and points along +x; `l` = how long it is just now */
export class Painted {
	g = new THREE.Group(); u: any;
	constructor(s: { add: (o: any) => any }, c: string, public w = 0.045, order = 0.4, over = false) {
		const k = new THREE.Color(c).convertLinearToSRGB(); this.u = { k: { value: 0 }, l: { value: 0 }, w: { value: w }, uTime: { value: 0 }, c: { value: new THREE.Vector3(k.r, k.g, k.b) } }; const pl = new THREE.PlaneGeometry(6, 1.2); pl.translate(2.7, 0, 0); pl.rotateX(-Math.PI / 2);
		const m = new THREE.Mesh(pl, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, depthTest: !over, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 q; void main(){ q=vec2(position.x,-position.z); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float k,l,w,uTime; uniform vec3 c; varying vec2 q; float box(vec2 p,vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); } void main(){ float h=min(5.2*w,l), y=abs(q.y); float a=box(q-vec2((l-h)*.5,0.),vec2(max((l-h)*.5,0.),w*.5)); vec2 e=q-vec2(l-h,0.); float t=max(-e.x,dot(vec2(e.x-h,y),normalize(vec2(2.3*w,h)))); float d=min(a,t), px=max(fwidth(d),1e-5); float in_=smoothstep(.7*px,-.7*px,d), run=.86+.22*sin(q.x*9.-uTime*4.2); float gl=.42*exp(-max(d,0.)/(.9*w))*(1.-in_)+.10*exp(-max(d,0.)/(3.*w)); vec3 col=(c*.92+.10)*in_*run+c*gl; float al=in_*.96; col*=k; gl_FragColor=vec4(col,al*k); }` })); m.frustumCulled = false; m.renderOrder = order; this.g.add(m); s.add(this.g);
	}
	at(t: number, l: number, k: number) { this.u.uTime.value = t; this.u.l.value = Math.max(1e-3, l); this.u.k.value = k * clamp(l / 0.08); this.g.visible = k > 0.003 && l > 0.004; }
}
/** the car is drawn after the lines of light on the street, so that they go in under it instead of running up its trunk */
export const over = <T extends THREE.Object3D>(g: T, by = 7.5): T => { g.traverse((o: any) => { if (!o.isMesh) return; o.renderOrder += by; if (!o.material.transparent) { o.material.transparent = true; o.material.blending = THREE.NoBlending; } }); return g; };
export const ov = <T extends { g: THREE.Object3D }>(t: T): T => { over(t.g); return t; };
