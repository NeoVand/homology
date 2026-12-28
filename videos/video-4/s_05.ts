// a pile of pictures is a cloud of points: how far apart two of them are, the shadows of a cloud, the widest one, and who is close to whom
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { who } from '../v1/who';
import { V, by, line, straight, pebble, Beads, Thread, toned, rnd } from './kit4';
import { Tiles, gallery, gray, shine, GAL, type Key } from './tiles';
import { color } from '$lib/three/materials';
const w = words('cloud'), wk = words('walk');
const K = GAL.keys as string[], iD = K.indexOf('descartes');
export const shots: Record<string, Shot> = {
	// everybody becomes a point; then two pictures are compared, tile by tile
	compare: {
		a: w('now do that with every portrait') - 0.4, b: w('but nobody can look') - 0.35,
		async make(s) {
			const pt = w('seventy two points'), hf = w('how far apart'), tl = w('tile by tile'), mo = w('the more the tiles'), gr = w('the greater'), Q = await gallery(); s.add(Q.m); const B = new Beads(72, 0.05, 'gold', 'gold').add(s.scene), v = V(), g0 = (i: number) => V(((i % 12) - 5.5) * 0.86, (2.5 - Math.floor(i / 12)) * 0.93, 0);
			const N = 28, S = 0.108, X = [-3.45, 0, 3.45], Y = 0.42, G = [0, 1, 2].map((i) => { const T = new Tiles(S, 784, i === 2 ? 'rose' : 'gold'); T.m.position.set(X[i], Y, 0); s.add(T.m); return T; }), A = gray('descartes'), P = gray('leibniz'), E = gray('eilenberg'), sw = mo - 0.1;
			const nm = (n: string, d: string, x: number, a: number, b?: number) => [s.word(n, { x: 0, y: 0, s: 46, in: a, out: b === undefined ? undefined : [b, 0.5] }), s.word(d, { x: 0, y: 0, s: 31, c: '#c9a869', in: a + 0.1, out: b === undefined ? undefined : [b, 0.5] })].map((it, i) => ({ it, x, i })), L = [...nm('René Descartes', '1596 – 1650', 0, hf + 0.5), ...nm('Gottfried Wilhelm Leibniz', '1646 – 1716', 1, hf + 0.8, sw + 0.1), ...nm('Samuel Eilenberg', '1913 – 1998', 1, sw + 0.8)];
			const d1 = s.tex('5.9', { x: 0, y: 0, s: 84, c: 'var(--rose)', in: tl + 1.2, out: [sw + 0.1, 0.5] }), d2 = s.tex('10.1', { x: 0, y: 0, s: 84, c: 'var(--rose)', in: gr - 0.3 });
			s.on((t) => { s.orbit(2.5 * Math.sin(0.22 * (t - s.a)), 2, 14, [0, 0, 0]); for (let i = 0; i < 72; i++) { const o = seg(t, s.a + 0.1 + 0.045 * (i % 12) + 0.05 * Math.floor(i / 12), s.a + 0.8 + 0.045 * (i % 12) + 0.05 * Math.floor(i / 12)), m = seg(t, pt - 0.2 + 0.6 * rnd(i), pt + 0.7 + 0.6 * rnd(i)), out = 1 - seg(t, hf - 0.5, hf + 0.2); v.copy(g0(i)); Q.set(i, v, lerp(0.86, 0.08, m), o * (1 - seg(m, 0.6, 1)) * out); B.set(i, v, seg(m, 0.45, 1) * out, 1, 1); } Q.done();
				/* the scan: the same tile on the left and in the middle, and how much they differ, on the right */ const scan = clamp((t - tl + 1.6) / 3) * 29, scan2 = clamp((t - sw - 0.4) / 2) * 29, ch = (r: number) => seg(t, sw + 0.02 * r, sw + 0.6 + 0.02 * r); for (let i = 0; i < 784; i++) { const x = i % N, y = Math.floor(i / N), k = (j: number) => seg(t, hf + 0.1 + 0.25 * j + 0.018 * (x + y), hf + 0.7 + 0.25 * j + 0.018 * (x + y)), q = ch(y), mid = lerp(P[i], E[i], q), hot = Math.max(1 - Math.abs(scan - 0.5 - x), 0, 1 - Math.abs(scan2 - 0.5 - x)) * 0.5, z = 0.04 + 0.05 * hot; v.set((x - 13.5) * S, (13.5 - y) * S, z / 2); G[0].set(i, v, 1, z, clamp(shine(A[i]) + hot * 0.6), k(0)); G[1].set(i, v, 1, z, clamp(shine(mid) + hot * 0.6), k(1)); const d = Math.abs(A[i] - lerp(P[i], E[i], scan2 > x + 0.5 ? 1 : 0)), on = clamp(scan - x), dn = scan2 > 0 ? (scan2 > x + 0.5 ? clamp(scan2 - x - 0.5) : 1) : 1; G[2].set(i, v, 1, 0.04 + 0.5 * d * on * dn, clamp(d * 1.25 * on * dn + hot * 0.25), k(2)); } G.forEach((T) => T.done());
				for (const { it, x, i } of L) by(s, it, V(X[x], Y - 1.95 - 0.33 * i, 0)); by(s, d1, V(X[2], Y - 2.1, 0)); by(s, d2, V(X[2], Y - 2.1, 0)); });
		}
	},
	// what a shadow is: one cloud, and its shadow on the floor, narrow and wide
	shadow: {
		a: w('but nobody can look') - 0.4, b: w('in this one everybody') - 0.35,
		make(s) {
			const sh = w('all we ever get'), ma = w('and a cloud has many'), n = 620, P = Array.from({ length: n }, (_, i) => { const a = TAU * rnd(i, 1), b = TAU * rnd(i, 2), r = 0.42 * Math.sqrt(rnd(i, 3)); return V((1.25 + r * Math.cos(b)) * Math.cos(a), r * Math.sin(b), (1.25 + r * Math.cos(b)) * Math.sin(a)); }), G = new THREE.Group(); s.add(G); const B = new Beads(n, 0.03, 'gold', 'teal').add(G), y0 = -1.75;
			// the floor with a soft light on it, and one dark-blue point of shadow for every point of the cloud
			const F = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q=(uv-.5)*vec2(16.,10.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying vec2 q; void main(){ float r=length(q/vec2(1.,.9)); vec3 c=vec3(.36,.42,.86)*.62*exp(-r*r/4.2); gl_FragColor=vec4(c,k*exp(-r*r/7.)); }' })); F.rotation.x = -Math.PI / 2; F.position.y = y0; F.renderOrder = 1; s.add(F);
			const D = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying vec2 q; void main(){ float r=length(q); gl_FragColor=vec4(.02,.03,.085,k*.62*(1.-smoothstep(.15,1.,r))); }' }), n); D.frustumCulled = false; D.renderOrder = 1.2; s.add(D); const M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), v = V(), z = V(0.068, 0.068, 0.068);
			const ring = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * TAU; return line(s, straight(V(0.0 + 1.9 * Math.cos(a), 3.2, 1.9 * Math.sin(a)), V(2.1 * Math.cos(a), y0, 2.1 * Math.sin(a))), 'blue', { width: 0.7, halo: 6, soft: 0.3 }, 12); });
			s.on((t) => { s.orbit(-12 + 1.4 * (t - s.a), 22, 14, [0, -0.15, 0]); const k = seg(t, s.a + 0.1, s.a + 1.2), f = seg(t, sh - 0.4, sh + 0.8); /* first the ring stands upright, so its shadow is a narrow bar; then it turns */ G.rotation.set(0, 0, 0); G.rotation.z = Math.PI / 2 - 1.75 * seg(t, ma - 0.5, s.b + 0.6) + 0.05 * Math.sin(0.9 * t); G.rotation.y = 0.25 * Math.sin(0.4 * (t - s.a)); G.position.y = 0.85 + 0.04 * Math.sin(1.1 * t); G.updateMatrixWorld(); (F.material as any).uniforms.k.value = f; (D.material as any).uniforms.k.value = f; ring.forEach((l) => l.at(t, 1, 0.22 * f)); P.forEach((p, i) => { B.set(i, p, k * seg(t, s.a + 0.6 * rnd(i, 5), s.a + 0.7 + 0.6 * rnd(i, 5)), rnd(i, 6), 0.7 + 0.6 * rnd(i, 7)); v.copy(p); G.localToWorld(v); v.y = y0 + 0.002; M.compose(v, q, z); D.setMatrixAt(i, M); }); D.instanceMatrix.needsUpdate = true; });
		}
	},
	// the real thing: 72 portraits in 784 dimensions, first a poor shadow, then the widest one
	map: {
		a: w('in this one everybody') - 0.4, b: w('and in all seven hundred') - 0.35,
		async make(s) {
			const so = w('so we turn the cloud'), wi = w('until the shadow'), th = w('there now look'), le = w('on the left'), ri = w('and on the right'), bald = w('there are bald heads'), no = w('nobody told the computer'), it = w('it only had'), di = w('in which these pictures'), Q = await gallery(), G = new THREE.Group(); G.add(Q.m); s.add(G); const N = GAL.N as number[][], X = GAL.X as number[][], M = GAL.map as number[][], sc = 1.75, v = V(), a = V(), b = V();
			// the direction in which the pictures differ the most, as a picture: it slides from one end to the other
			const T = new Tiles(0.054, 784), H = new THREE.Group(); H.add(T.m); s.add(H); const mean = GAL.mean as number[], v1 = GAL.v1 as number[], s1 = GAL.s1, ax = line(s, () => {}, null, { width: 1.5, halo: 11, soft: 0.06 }, 40); const Y1 = -4.05;
			s.on((t) => { const turn = seg(t, so - 0.1, wi + 2.6), th0 = turn * (Math.PI / 2), ap = seg(t, wi + 1.4, th + 0.1), full = seg(t, no - 0.4, no + 1.4), zL = win(t, le - 0.5, ri - 0.2, 1.4, 1.4), zR = win(t, ri - 0.4, no - 0.2, 1.4, 1.6); s.orbit(1.8 * Math.sin(0.2 * (t - s.a)), 1.5, lerp(lerp(14, 17.5, turn), 12, Math.max(zL, zR)) + 3.6 * full, [lerp(0, -3.0, zL) + lerp(0, 2.2, zR), -0.7 * full, 0]);
				for (let i = 0; i < 72; i++) { a.set(sc * (N[i][0] * Math.cos(th0) + X[i][0] * Math.sin(th0)), sc * 0.82 * (N[i][1] * Math.cos(th0) + X[i][1] * Math.sin(th0)), 0.12 * X[i][2]); b.set(M[i][0], M[i][1], 0.12 * X[i][2]); v.copy(a).lerp(b, ap); v.y += 0.025 * Math.sin(0.8 * t + 2 * i); const x = M[i][0] / 6, dl = zL * (1 - seg(-x, -0.12, 0.32)) + zR * (1 - seg(x, -0.12, 0.32)); Q.set(i, v, lerp(0.72, 0.86, ap), seg(t, s.a + 0.1 + 0.5 * rnd(i), s.a + 0.8 + 0.5 * rnd(i)) * (1 - 0.72 * dl), 0); } Q.done(s.cam);
				const k = seg(t, it - 0.3, it + 0.6), p = key(t, [[it, 0.02], [di - 0.6, 0.02], [di + 2.2, 0.98], [s.b + 1, 1]]); H.visible = k > 0.003; ax.lay(straight(V(-5.4, Y1, 0), V(5.4, Y1, 0))); ax.at(t, seg(t, it - 0.4, it + 0.8), 0.9 * k); H.position.set(lerp(-5.1, 5.1, p), Y1, 0.06); if (k > 0) { const c = lerp(-2.1, 2.1, p) * s1; for (let i = 0; i < 784; i++) { const g = clamp(mean[i] + c * v1[i]); v.set(((i % 28) - 13.5) * 0.054, (13.5 - Math.floor(i / 28)) * 0.054, 0.02); T.set(i, v, 1, 0.03, shine(g), k); } T.done(); } void th; void bald; });
		}
	},
	// the closest of all
	near: {
		a: w('and in all seven hundred') - 0.4, b: w('so a pile of pictures') - 0.35,
		async make(s) {
			const le = w('is leibniz'), cl = w('the one closest'); await who(s, 'descartes', { x: 520, y: 470, w: 520, in: [s.a + 0.35, 1.1], size: 52 }); await who(s, 'leibniz', { x: 1400, y: 470, w: 520, in: [le - 0.3, 1.1], size: 52 }); const link = line(s, () => {}, 'gold', { width: 2, halo: 14, waves: 1 }, 60), e1 = pebble(V(), 'gold', 0.08, 7), e2 = pebble(V(), 'gold', 0.08, 7); s.add(e1); s.add(e2); const d = s.tex('5.9', { x: 960, y: 392, s: 76, c: 'var(--rose)', in: le + 0.7 });
			const D = new Tiles(0.022, 784, 'rose'); void D; s.on((t) => { s.orbit(0, 0, 14, [0, 0, 0]); const A = V(-1.36, 0.45, 0), Z = V(1.28, 0.45, 0), k = seg(t, cl, le + 0.5); link.lay((x, o) => { o.copy(A).lerp(Z, x); o.y += 0.16 * Math.sin(Math.PI * x) + 0.012 * Math.sin(1.4 * t + 5 * x) * Math.sin(Math.PI * x); }); link.at(t, k, 1.2); e1.position.copy(A); e2.position.copy(Z); e1.fade(seg(t, cl - 0.5, cl + 0.2)); e2.fade(seg(t, le + 0.2, le + 0.8)); void d; });
		}
	},
	// a cloud has a shape
	shape: {
		a: w('so a pile of pictures') - 0.4, b: wk('how do you calculate with addresses') - 0.4,
		async make(s) {
			const cl = w('is a cloud of points'), ha = w('and a cloud has a shape'), la = w("later on we'll learn"), Q = await gallery(), G = new THREE.Group(); s.add(G); G.add(Q.m); const X = (GAL.X as number[][]).map((p) => V(p[0] * 0.98, p[1] * 0.78, p[2] * 0.82)), B = new Beads(72, 0.062, 'gold', 'gold').add(G), D: { i: number; j: number; d: number }[] = []; for (let i = 0; i < 72; i++) for (let j = 0; j < i; j++) D.push({ i, j, d: X[i].distanceTo(X[j]) }); D.sort((a, b) => a.d - b.d); const near = D.slice(0, 124).map((e) => ({ ...e, L: line(G, straight(X[e.i], X[e.j]), 'teal', { width: 1.1, halo: 8, waves: 0.4 }, 8) })), v = V();
			// triangles whose three sides are there: they fill with light
			const has = new Set(near.map((e) => `${e.i},${e.j}`)), ix = new Map(near.map((e, k) => [`${e.i},${e.j}`, k])), tri: number[][] = []; for (let a = 0; a < 72; a++) for (let b = 0; b < a; b++) if (has.has(`${a},${b}`)) for (let c = 0; c < b; c++) if (has.has(`${a},${c}`) && has.has(`${b},${c}`)) tri.push([a, b, c, Math.max(ix.get(`${a},${b}`)!, ix.get(`${a},${c}`)!, ix.get(`${b},${c}`)!)]); const g = new THREE.BufferGeometry(), pos: number[] = [], tm: number[] = []; for (const [a, b, c, k] of tri) for (const q of [a, b, c]) { pos.push(X[q].x, X[q].y, X[q].z); tm.push(k / 124); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(tm, 1)); const u = { p: { value: 0 }, c: { value: color('violet').convertLinearToSRGB() }, a: { value: 1 } }, fill = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'attribute float k; varying float K; void main(){ K=k; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float p,a; uniform vec3 c; varying float K; void main(){ gl_FragColor=vec4(c*.075*a*smoothstep(K,K+.12,p),1.); }' })); fill.frustumCulled = false; fill.renderOrder = 3; G.add(fill);
			s.on((t) => { s.orbit(0, 7, 14, [0, 0, 0]); G.rotation.y = -0.5 + 0.11 * (t - s.a); const m0 = seg(t, cl - 0.2, cl + 1.3), pr = seg(t, ha - 0.1, la + 2.6); for (let i = 0; i < 72; i++) { const m = seg(t, cl - 0.2 + 0.6 * rnd(i), cl + 0.8 + 0.6 * rnd(i)); v.copy(X[i]); Q.set(i, v, lerp(0.92, 0.06, m), seg(t, s.a + 0.1 + 0.5 * rnd(i, 2), s.a + 0.8 + 0.5 * rnd(i, 2)) * (1 - seg(m, 0.62, 1))); B.set(i, v, seg(m, 0.5, 1), 1, i === iD ? 1.5 : 1); } Q.done(s.cam); near.forEach((e, k) => { const q = seg(pr * 1.12, (k / 124), (k / 124) + 0.12); e.L.at(t, q, 0.6 * q); }); u.p.value = pr * 1.15; void m0; });
		}
	}
};
void key; void Thread; void toned; void ({} as Key);
