// what remains, and the door to the next video
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { cornerMark } from '../v1/ergo';
import { ring, onTorus } from '../v1/kit';
import { V, Beads, line, straight, sheet } from './kit3';
import { Thread } from '../v1/thread';
const w = words('close');
export const shots: Record<string, Shot> = {
	// 33 · the whole coil is gone, two days are left
	remains: {
		a: w('so we never counted') - 0.4, b: w("we'll say it about loops") - 0.7,
		make(s) {
			const fu = w('a full round counts'), re = w('is what remains'), G = new THREE.Group(); s.add(G); const N = 14, R = 1.75, T = new Thread(1500, { width: 1.4, halo: 11, waves: 7 }), A = line(G, () => {}, 'gold', { width: 2.4, halo: 16, waves: 0.6 }, 80), B = new Beads(3, 0.115).add(G); G.add(T.mesh);
			s.on((t) => { s.orbit(0, lerp(16, 34, seg(t, fu, re)), 14, [0, 0, 0]); G.rotation.y = 0.12 * (t - s.a); const u = seg(t, fu - 0.2, re + 0.2), left = N * (1 - u), h = 0.225, P = (x: number, o: THREE.Vector3) => o.set(R * Math.sin(x * TAU), h * (x - left) + (h * left) / 2, R * Math.cos(x * TAU)); T.lay((x, o) => P(x * left, o)); T.at(t, 1, 1.1 * seg(t, s.a, s.a + 0.9) * (1 - seg(u, 0.93, 1))); A.lay((x, o) => P(left + (2 * x) / 7, o)); A.at(t, 1, 1.35 * seg(t, s.a + 0.2, s.a + 1)); const v = V(); for (let i = 0; i < 3; i++) B.set(i, P(left + i / 7, v), seg(t, s.a + 0.3 + 0.2 * i, s.a + 0.9 + 0.2 * i), 1, i ? 1 : 0.8); });
		}
	},
	// 34 · on a torus: the loop that is the edge of something goes, the other one stays
	loops: {
		a: w("we'll say it about loops") - 0.6, b: w('everything from today') - 0.4,
		make(s) {
			const ed = w("a loop that's the edge"), no = w('counts as nothing and what'), re = w('and what remains is homology'), R = 1.7, r = 0.74, G = new THREE.Group(); s.add(G); G.add(ring(R, r, { grid: [28, 12], gridStrength: 0.14, wobble: false })); const Q = onTorus(R, r, 0.02);
			const c = [0.17, 0.16], rad = [0.062, 0.125], small = (k: number) => (x: number, o: THREE.Vector3) => { const a = (x / 0.95) * TAU; return Q(c[0] + k * rad[0] * Math.cos(a), c[1] + k * rad[1] * Math.sin(a), o); }, S = line(G, small(1), 'teal', { width: 2.4, halo: 15, waves: 0.8 }, 200), F = line(G, (x, o) => Q(0.36, x / 0.95, o), 'gold', { width: 2.6, halo: 17, waves: 0.8 }, 240);
			// the piece of the surface it is the edge of
			const g = new THREE.BufferGeometry(), m = 64, n = 14, pos = new Float32Array(3 * (m + 1) * (n + 1)), I: number[] = [], U: number[] = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { U.push(j / n, 0); if (i < m && j < n) { const q = j * (m + 1) + i; I.push(q, q + 1, q + m + 2, q, q + m + 2, q + m + 1); } } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const u = { k: { value: 0 } }, D = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying float q; void main(){ q=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying float q; void main(){ gl_FragColor=vec4(vec3(.36,.86,.80),k*(.30+.40*q*q)); }' })); D.renderOrder = 4; D.frustumCulled = false; G.add(D); const Q2 = onTorus(R, r, 0.014), v = V();
			s.on((t) => { s.orbit(0, 38, 14, [0, 0, 0]); G.rotation.y = 0.35 - 0.045 * (t - s.a); const k = 1 - seg(t, no - 0.1, no + 1.5), f = seg(t, ed + 0.9, ed + 2); S.lay(small(Math.max(0.001, k))); S.at(t, seg(t, s.a + 0.6, s.a + 1.9), 1.25 * seg(k, 0, 0.15)); F.at(t, seg(t, s.a + 1.2, s.a + 2.6), 1.2 + 0.35 * seg(t, re, re + 0.8)); let i = 0; for (let j = 0; j <= n; j++) for (let l = 0; l <= m; l++) { const a = (l / m) * TAU, q = (j / n) * k; Q2(c[0] + q * rad[0] * Math.cos(a), c[1] + q * rad[1] * Math.sin(a), v); pos[i++] = v.x; pos[i++] = v.y; pos[i++] = v.z; } g.attributes.position.needsUpdate = true; u.k.value = 0.9 * f * seg(k, 0, 0.15); D.visible = u.k.value > 0.003; });
		}
	},
	// 35 · the pictures of the day, in the book
	book: {
		a: w('everything from today') - 0.4, b: w('next time a smaller') - 0.35,
		async make(s) {
			const N = ['tower', 'star', 'sheet', 'knots', 'levels', 'stairs'], L = new THREE.TextureLoader(), C = await Promise.all(N.map(async (n) => { const T = await L.loadAsync(`/v3/${n}.jpg`); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 8; T.generateMipmaps = true; return sheet(T, 3.05); })); C.forEach((m) => s.add(m));
			s.on((t) => { s.orbit(-6 + 0.8 * (t - s.a), 3, 14.2); C.forEach((m, i) => { m.position.set(((i % 3) - 1) * 3.32, i < 3 ? 1.0 : -1.0, 0); m.k(seg(t, s.a + 0.12 * i, s.a + 0.12 * i + 0.9)); }); });
		}
	},
	// 36 · where is a point? Two numbers, and three if it can fly
	point: {
		a: w('next time a smaller') - 0.4, b: w('or with three if it can fly', true) + 5.4,
		make(s) {
			const tw = w('with two numbers'), th = w('or with three if'), n = 4, u = 0.82, G = new THREE.Group(); s.add(G); const g = Array.from({ length: 2 * (2 * n + 1) }, (_, i) => { const k = (i >> 1) - n, f = i % 2 ? straight(V(k * u, 0, -n * u - 0.3), V(k * u, 0, n * u + 0.3)) : straight(V(-n * u - 0.3, 0, k * u), V(n * u + 0.3, 0, k * u)); return line(G, f, 'blue', { width: k ? 0.7 : 1.3, halo: k ? 5 : 9, waves: 0.5 }, 30); }), P = new Beads(2, 0.13, 'gold', 'teal').add(G), X = line(G, () => {}, 'gold', { width: 2.1, halo: 14, waves: 0.4 }, 30), Y = line(G, () => {}, 'teal', { width: 2.1, halo: 14, waves: 0.4 }, 30), Z = line(G, () => {}, 'violet', { width: 2.1, halo: 14, waves: 0.4 }, 30), l2 = s.tex('(\\p{a}{3},\\,\\p{b}{2})', { x: 0, y: 0, s: 84, in: tw - 0.1, out: [th + 0.2, 0.35], parts: { a: { in: tw - 0.1, c: 'var(--gold)' }, b: { in: tw + 0.2, c: '#63dcd2' } } }), l3 = s.tex('(\\p{a}{3},\\,\\p{b}{2},\\,\\p{c}{2})', { x: 0, y: 0, s: 84, in: th + 0.55, parts: { a: { in: th + 0.55, c: 'var(--gold)' }, b: { in: th + 0.55, c: '#63dcd2' }, c: { in: th + 0.55, c: '#a99bff' } } });
			cornerMark(s, s.b - 5.4); s.on((t) => { s.orbit(24 + 0.7 * (t - s.a), 27, 14.6, [0, 0.35, 0]); const go = 1 - seg(t, s.b - 1.2, s.b - 0.1); g.forEach((L, i) => L.at(t, 1, (i >> 1 === n ? 0.7 : 0.42) * seg(t, s.a + 0.03 * i, s.a + 0.8 + 0.03 * i) * go)); const a = seg(t, tw - 0.1, tw + 0.5), b = seg(t, tw + 0.3, tw + 1), h = 2 * u * seg(t, th + 0.2, th + 1.4), wob = 0.05 * Math.sin(1.7 * (t - th)) * seg(t, th + 1.2, th + 2), Q = V(3 * u, h + wob, -2 * u), F = V(3 * u, 0, -2 * u);
				X.lay(straight(V(), V(3 * u, 0, 0))); X.at(t, a, 1.2 * go); Y.lay(straight(V(3 * u, 0, 0), F)); Y.at(t, b, 1.2 * go); Z.lay(straight(F, Q)); Z.at(t, 1, 1.2 * clamp(h * 4) * go); P.set(0, Q, seg(t, s.a + 0.7, s.a + 1.3) * go, 1); P.set(1, F, clamp(h * 2) * 0.8 * go, 0, 0.55); for (const l of [l2, l3]) { const p = s.px(Q); l.q.x = p[0]; l.q.y = p[1] - 84; l.o = go; } });
		}
	}
};
void win; void key;
