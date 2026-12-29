// the distance between two people, and what a cloud of points becomes when its disks grow
import { THREE, type Shot, words, seg, lerp, key, clamp, V, Wire, by, line, straight, Beads, rnd } from './kit5';
import { Tiles, gray, shine } from '../v4/tiles';
import { color } from '$lib/three/materials';
import MELT from './melt.json';
import RING from './ring.json';
const w = words('cloud');
/** rectangles of rose glass that may change their two sides one by one */
class Rects {
	m: THREE.InstancedMesh; private a: THREE.InstancedBufferAttribute; private M = new THREE.Matrix4();
	constructor(public n: number, c: any = 'rose') { const g = new THREE.PlaneGeometry(1, 1); this.a = new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4); g.setAttribute('bk', this.a); this.m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: color(c).convertLinearToSRGB() } }, vertexShader: 'attribute vec4 bk; varying vec4 B; varying vec2 q; void main(){ B=bk; q=uv; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; varying vec4 B; varying vec2 q; void main(){ if(B.y<.004) discard; vec2 d=min(q,1.-q)*B.zw; float e=min(d.x,d.y), rim=exp(-e/.007); vec3 C=mix(vec3(.05,.045,.12),c,.16+.72*B.x)*(.82+.25*q.y)+c*rim*(.25+.35*B.x); gl_FragColor=vec4(C,B.y); }' }), n); this.m.frustumCulled = false; this.m.renderOrder = 3; }
	set(i: number, x: number, y: number, a: number, b: number, l: number, k: number) { this.M.makeScale(Math.max(1e-4, a), Math.max(1e-4, b), 1); this.M.setPosition(x, y, 0.02); this.m.setMatrixAt(i, this.M); this.a.setXYZW(i, l, k, a, b); }
	done() { this.m.instanceMatrix.needsUpdate = this.a.needsUpdate = true; }
}
export const shots: Record<string, Shot> = {
	pair: {
		a: w("and we've already used it") - 0.4, b: w("and once there's a distance") - 0.35,
		make(s) {
			const la = w('last time descartes'), le = w('and leibniz were'), su = w('subtract them'), sq = w('square every difference'), ad = w('add them all up'), ro = w('and take the root'), fi = w('five point nine'), di = w("that's the distance between"), S = 0.09, X = 3.62, A = gray('descartes'), L = gray('leibniz'), D = A.map((a, i) => Math.abs(a - L[i])), G = new THREE.Group(); s.add(G);
			const mk = (c: any) => { const T = new Tiles(S, 784, c); G.add(T.m); return T; }, Ta = mk('gold'), Tl = mk('teal'), Ca = mk('gold'), Cl = mk('teal'), R = new Rects(784); G.add(R.m); const gx = (i: number) => ((i % 28) - 13.5) * S, gy = (i: number) => (13.5 - Math.floor(i / 28)) * S, p = V();
			const F = new Wire([V(), V(), V(), V()], [[0, 1], [1, 2], [2, 3], [3, 0]], { width: 2.4, halo: 15, tint: 'rose', order: 5 }), K = line(G, () => {}, 'gold', { width: 2.4, halo: 15 }, 60); G.add(F.mesh); const Y0 = 0.42;
			const names = [s.word('René Descartes', { x: 0, y: 0, s: 44, in: la + 0.2 }), s.word('Gottfried Wilhelm Leibniz', { x: 0, y: 0, s: 44, in: le + 0.1 })], dates = [s.word('1596 – 1650', { x: 0, y: 0, s: 30, c: '#c9a869', in: la + 0.4 }), s.word('1646 – 1716', { x: 0, y: 0, s: 30, c: '#c9a869', in: le + 0.3 })];
			s.tex('d_1^2+d_2^2+\\dots+d_{784}^2', { x: 960, y: 930, s: 70, in: [ad + 0.1, 0.9], out: [ro - 0.1, 0.4] }); s.tex('\\sqrt{d_1^2+d_2^2+\\dots+d_{784}^2}\\p{e}{{}=5.9}', { x: 960, y: 930, s: 70, in: [ro + 0.25, 0.7], parts: { e: [fi - 0.1, 0.6] } }); const l59 = s.tex('5.9', { x: 0, y: 0, s: 60, in: [fi, 0.6] });
			/* a light runs through both pictures and counts the tiles */ const n0 = w('two points in a space'), n1 = su - 0.9, nn = (t: number) => clamp((t - n0 - 0.2) / (n1 - n0 - 0.4)); s.live((t) => String(Math.max(1, Math.round(784 * nn(t)))), { x: 960, y: 500, s: 104, in: [n0 + 0.1, 0.5], out: [su - 0.35, 0.45] });
			s.on((t) => {
				s.orbit(lerp(-7, 6, seg(t, s.a - 3, s.b + 3)), lerp(6, 1, seg(t, s.a - 3, s.b)), 14.6, [0, 0, 0], [0, 0]); const Z = lerp(1, 3.3, seg(t, ad, ro + 0.2)), side = MELT.side * S * Z, gone = 1 - seg(t, di - 0.5, di + 0.3);
				for (let i = 0; i < 784; i++) {
					const c = i % 28, r = Math.floor(i / 28), da = s.a + 0.15 + 0.038 * (c + r) + 0.3 * rnd(i), dl = la - 0.5 + 0.034 * (27 - c + r) + 0.3 * rnd(i, 1), ka = seg(t, da, da + 0.6), kl = seg(t, dl, dl + 0.6), gl = 1 + 0.05 * Math.sin(1.7 * t - 0.25 * (c + r)) + 0.85 * Math.exp(-(((i - 784 * nn(t)) / 20) ** 2)) * seg(t, n0, n0 + 0.3) * (1 - seg(t, n1 - 0.1, n1 + 0.4));
					Ta.set(i, p.set(-X + gx(i), Y0 + gy(i), 0), 1, 0.05, shine(A[i]) * gl, ka); Tl.set(i, p.set(X + gx(i), Y0 + gy(i), 0), 1, 0.05, shine(L[i]) * gl, kl);
					const go = su + 0.1 + 0.05 * r + 0.012 * c, m = seg(t, go, go + 1.0), on = (t > go ? 1 : 0) * (1 - seg(t, go + 0.95, go + 1.15)), z = 0.12 + 0.5 * Math.sin(Math.PI * m); Ca.set(i, p.set(lerp(-X, 0, m) + gx(i), Y0 + gy(i), z), 1, 0.05, shine(A[i]), on * clamp(m * 30)); Cl.set(i, p.set(lerp(X, 0, m) + gx(i), Y0 + gy(i), z), 1, 0.05, shine(L[i]), on * clamp(m * 30));
					/* the difference; then a square whose side is the difference; then all squares melt into one */ const kd = seg(t, go + 0.85, go + 1.1), b = seg(t, sq + 0.008 * i / 8, sq + 0.7 + 0.008 * i / 8), f0 = ad + 0.1 + 0.55 * rnd(i, 3), f = seg(t, f0, f0 + 1.25), M = MELT.r[i], a = lerp(0.93 * S, Math.max(D[i], 0) * S, b), zz = lerp(1, Z, f); R.set(i, lerp(gx(i), (M[0] + M[2] / 2) * S * Z, f), Y0 + lerp(gy(i), (M[1] + M[3] / 2) * S * Z, f), lerp(a * zz, M[2] * S * Z, f), lerp(a * zz, M[3] * S * Z, f), lerp(shine(D[i]), 0.62, b), kd * gone * (b > 0.98 && D[i] < 0.004 ? 0 : 1));
				}
				for (const T of [Ta, Tl, Ca, Cl]) T.done(); R.done(); Ca.m.visible = Cl.m.visible = t > su && t < su + 3.6;
				const h = side / 2, sr = seg(t, ro - 0.1, ro + 0.8), st = seg(t, di - 0.1, di + 1.1); F.set([V(-h, Y0 - h, 0.03), V(h, Y0 - h, 0.03), V(h, Y0 + h, 0.03), V(-h, Y0 + h, 0.03)]); F.at(t, 1.1 * sr * gone);
				/* the lower side of the square is the distance: it leaves the square and stretches from one to the other */ const x1 = lerp(h, X - 14 * S - 0.27, st), y1 = lerp(Y0 - h, Y0, st); K.lay(straight(V(-x1, y1, 0.05), V(x1, y1, 0.05))); K.at(t, seg(t, ro + 0.5, ro + 1.3), 1.25 * seg(t, ro + 0.5, ro + 0.7)); K.mesh.renderOrder = 6;
				by(s, l59, V(0, lerp(Y0 - h, Y0, st), 0), 0, lerp(46, -48, st)); [-X, X].forEach((x, i) => { by(s, names[i], V(x, Y0 - 14 * S, 0), 0, 52); by(s, dates[i], V(x, Y0 - 14 * S, 0), 0, 98); });
			});
		}
	},
	grow: {
		a: w("and once there's a distance") - 0.4, b: w('in 2022 researchers') - 0.35,
		make(s) {
			const gr = w('let a little disk'), tw = w('and whenever two of them'), pc = w('first there are only pieces'), jo = w('then they join'), ri = w("and now there's a ring"), kg = w('the disks keep growing'), lo = w('it takes a long time'), re = w('what stays for a long time'), no = w('what comes and goes'), ph = w("that's called persistent"), P = RING.P, n = P.length, u = 0.62, G = new THREE.Group(); s.add(G); G.position.set(-2.55, 0.1, 0); const at = (i: number, z = 0) => V(P[i][0] * u, P[i][1] * u, z);
			const main = RING.h1[0], R = (t: number) => key(t, [[gr + 0.2, 0], [gr + 1.9, 0.24], [tw - 0.2, 0.27], [pc - 0.2, 0.42], [jo - 0.3, 0.52], [ri - 0.1, main[0] + 0.02], [kg - 0.1, main[0] + 0.07], [lo, 1.36], [lo + 2.9, main[1] + 0.03], [re - 0.1, main[1] + 0.08], [ph - 0.6, main[1] + 0.08], [ph + 1.4, 1.06]]);
			// all disks at once, as one piece of light with one common edge
			const U: any = { r: { value: 0 }, k: { value: 1 }, uTime: { value: 0 }, p: { value: P.map(([x, y]) => new THREE.Vector2(x, y)) } }, q = new THREE.Mesh(new THREE.PlaneGeometry(9.4 * u, 9.4 * u), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'varying vec2 q; void main(){ q=(uv-.5)*9.4; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float r,k,uTime; uniform vec2 p[${n}]; varying vec2 q; void main(){ if(r<.004) discard; float m=1e9,arc=0.,w=fwidth(q.x)*1.2; for(int i=0;i<${n};i++){ float d=length(q-p[i])-r; m=min(m,d); arc+=exp(-pow(d/(1.1*w),2.)); } float in_=1.-smoothstep(-w,w,m), ed=exp(-pow(m/(1.5*w),2.)), gl=exp(-abs(m)/.10); float s=.5+.5*sin(q.x*1.5+q.y*1.1-uTime*.7); vec3 a=vec3(.10,.55,.72), b=vec3(.30,.34,.95); vec3 c=mix(a,b,s); vec3 C=c*in_*(.17+.20*exp(m/.35)) + mix(vec3(.45,.95,1.),vec3(.7,.7,1.),s)*(ed*.85+.16*gl) + c*arc*.10*in_; gl_FragColor=vec4(C*k,1.); }` })); q.renderOrder = 1.5; G.add(q);
			const E: [number, number][] = [], el: number[] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) / 2; if (d < 0.93) { E.push([i, j]); el.push(d); } } const W = new Wire(P.map((_, i) => at(i, 0.02)), E, { width: 1.5, halo: 10, tint: 'ivory', order: 3 }); G.add(W.mesh); const B = new Beads(n, 0.062, 'gold', 'gold').add(G);
			// the ring itself: once around, through the points
			const RT = line(G, (x, o) => { const f = x * 64, m = Math.floor(f), g = (z: number) => { const a = (2 * Math.PI * z) / 64; return V(1.92 * 1.1 * u * Math.cos(a), 1.92 * u * Math.sin(a), 0.04); }; o.copy(g(m)).lerp(g(m + 1), f - m); }, 'gold', { width: 2.8, halo: 18, waves: 1 }, 200);
			// the bars: how long each piece, and each ring, stays
			const H = [...RING.h0.map((x: any) => ({ a: 0, b: x[0], c: 'ice' as const, m: 0 })), ...[...RING.h1.slice(1)].sort((x, y) => x[0] - y[0]).map((x) => ({ a: x[0], b: x[1], c: 'rose' as const, m: 0 })), { a: main[0], b: main[1], c: 'gold' as const, m: 1 }], x0 = 0.75, sx = 2.32, y0 = 2.3, dy = 0.168, bar = new Wire(H.flatMap((h, i) => { const y = y0 - dy * i - (i >= RING.h0.length ? 0.14 : 0) - (h.m ? 0.10 : 0); return [V(x0 + sx * h.a, y), V(x0 + sx * h.b, y)]; }), H.map((_, i) => [2 * i, 2 * i + 1] as [number, number]), { width: 3.4, halo: 11, tint: H.map((h) => h.c), order: 3 }); s.add(bar.mesh); const yb = y0 - dy * H.length - 0.42, ax = line(s, straight(V(x0 - 0.05, yb), V(x0 + sx * 1.86, yb)), 'blue', { width: 1.4, halo: 9, soft: 0.03 }, 40), cur = line(s, () => {}, 'ivory', { width: 1.3, halo: 9, soft: 0.06 }, 40), rt = s.tex('r', { x: 0, y: 0, s: 46, in: gr + 0.5 });
			s.on((t) => {
				const r = R(t), sh = seg(t, gr - 0.5, gr + 1); s.orbit(lerp(-8, 6, seg(t, s.a - 3, s.b + 3)), lerp(8, 1, seg(t, s.a - 3, s.b)), 14.4, [0, 0, 0], [0, 0]); G.position.x = lerp(0, -2.5, sh); U.r.value = r; U.uTime.value = t; U.k.value = 0.95;
				for (let i = 0; i < n; i++) { const c = s.a + 0.2 + 1.2 * rnd(i, 2), k = seg(t, c, c + 0.6); B.set(i, at(i, 0.05), k, 0, 1 + 0.13 * Math.sin(2 * t + 2 * i)); } W.k.forEach((_, i) => (W.k[i] = r > el[i] ? clamp((r - el[i]) / 0.03) * clamp(1 - (r - 1.0) / 0.5) : 0)); W.set(); W.at(t, 0.8 * (1 - 0.6 * seg(t, ri, ri + 1)));
				const alive = clamp((r - main[0]) / 0.04) * (1 - clamp((r - main[1] + 0.05) / 0.05)); RT.at(t, 1, 1.15 * alive * seg(t, ri - 0.1, ri + 0.6));
				H.forEach((h, i) => { bar.p1[i] = clamp((r - h.a) / (h.b - h.a)); }); if (t > ph - 0.7) H.forEach((_, i) => (bar.p1[i] = 1)); const l1 = seg(t, re, re + 0.6), l2 = seg(t, no, no + 0.6) * (1 - seg(t, ph - 0.2, ph + 0.4)); H.forEach((h, i) => (bar.k[i] = h.m ? 1 + 0.5 * l1 : lerp(lerp(1, 0.35, l1), 0.95, l2) * (1 - 0.65 * seg(t, ph, ph + 0.8)))); bar.set(); bar.at(t, 0.95 * sh); ax.at(t, 1, 0.8 * sh); cur.lay(straight(V(x0 + sx * r, yb), V(x0 + sx * r, y0 + 0.2))); cur.at(t, 1, 0.75 * sh); by(s, rt, V(x0 + sx * r, yb), 0, 34);
			});
		}
	}
};
