// what stands under the root: one flat square for every direction; and then the same recipe for more numbers than anybody can walk
import { THREE, type Shot, words, seg, lerp, key, clamp, V, Wire, by, line, straight, pebble, block, rnd, GO, TE, VI, RO } from '../v5/kit5';
const w = words('stick'), m = words('more');
export const shots: Record<string, Shot> = {
	// 4 + 9 + 36 = 49: every one of them is a real square of tiles, and all stand with their middle on one line
	under: {
		a: w("and look at what's under") - 0.4, b: m('so what about a point') - 0.35,
		make(s) {
			const q2 = w('two squared plus three'), q3 = w('three squared plus six'), q6 = w('six squared one square'), one = w('one square for every direction'), num = m('one square for every number'), adr = m('in the address');
			const u = 0.34, YY = [0.7, 0.7, 0.7, -2.2], n = [2, 3, 6, 7], tint = ['gold', 'teal', 'rose', 'violet'] as const, col = [GO, TE, RO, VI], gap = 0.52, tot = n.slice(0, 3).reduce((a, b) => a + b * u, 0) + 4 * gap; let x = -tot / 2; const cx = n.map((k) => { const c = x + (k * u) / 2; x += k * u + 2 * gap; return c; }).map((c, i) => (i === 3 ? 0 : c)), px = [0, 1, 2].map((i) => (cx[i] + (n[i] * u) / 2 + cx[i + 1] - (n[i + 1] * u) / 2) / 2).map((c, i) => (i === 2 ? -1.75 : c)), Y0 = -0.62, G = s.add(new THREE.Group()), T0 = [q2, q3, q6, q6 + 1.0];
			const L: any[] = []; n.forEach((k, j) => { for (let r = 0; r < k; r++) for (let c = 0; c < k; c++) { const g = block(0.92 * u, 0.92 * u, 0.06 * u, { tint: tint[j], mix: 0.7, r: 0.02 * u, edge: 0.13 * u, order: 2, glow: 1.1 }); g.position.set(cx[j] + (c - (k - 1) / 2) * u, YY[j] + (r - (k - 1) / 2) * u, 0); G.add(g); L.push({ g, j, d: (c + (k - 1 - r)) / (2 * k) }); } });
			const F = n.map((k, j) => { const a = cx[j] - (k * u) / 2, b = cx[j] + (k * u) / 2, c = YY[j] - (k * u) / 2, d = YY[j] + (k * u) / 2, z = 0.02, W = new Wire([V(a, c, z), V(b, c, z), V(b, d, z), V(a, d, z)], [[0, 1], [1, 2], [2, 3], [3, 0]], { width: 1.9, halo: 12, tint: tint[j], order: 3 }); G.add(W.mesh); return W; });
			/* the signs stand exactly on the line through the middle of all squares */ const sg = ['+', '+', '='].map((c, i) => s.tex(c, { x: 0, y: 0, s: 84, in: T0[i + 1] - 0.05 })), nm = n.map((k, j) => s.tex(`${k * k}`, { x: 0, y: 0, s: 58, c: col[j], in: T0[j] + 0.35 }));
			s.tex(`\\sqrt{\\p{a}{\\textcolor{${GO}}{2^2}}\\p{b}{{}+\\textcolor{${TE}}{3^2}}\\p{c}{{}+\\textcolor{${RO}}{6^2}}}\\p{e}{{}=\\textcolor{${VI}}{7}}`, { x: 960, y: 235, s: 112, in: [s.a + 0.1, 0.9], out: [num - 0.1, 0.6], tint: { a: ['#ffffff', q2, q2 + 1.2], b: ['#ffffff', q3, q3 + 1.0], c: ['#ffffff', q6, q6 + 1.0] } });
			s.tex(`\\sqrt{(\\textcolor{${GO}}{a_1-b_1})^2+(\\textcolor{${TE}}{a_2-b_2})^2+(\\textcolor{${RO}}{a_3-b_3})^2}`, { x: 960, y: 170, s: 76, in: [num + 0.3, 0.9] }); s.tex(`(\\textcolor{${GO}}{a_1},\\textcolor{${TE}}{a_2},\\textcolor{${RO}}{a_3})\\qquad(\\textcolor{${GO}}{b_1},\\textcolor{${TE}}{b_2},\\textcolor{${RO}}{b_3})`, { x: 960, y: 300, s: 60, in: [adr - 0.1, 0.8] });
			s.on((t) => {
				s.orbit(lerp(-7, 6, seg(t, s.a - 2, s.b + 2)), lerp(5, 2, seg(t, s.a, s.b)), 13.8, [0, 0, 0]);
				for (const q of L) { const t0 = T0[q.j] - 0.1 + 0.45 * q.d, k = seg(t, t0, t0 + 0.55), pu = one + 0.15 + 0.32 * q.j; q.g.fade(k); q.g.scale.setScalar(Math.max(1e-3, lerp(0.7, 1, k))); q.g.u.uTime.value = t; q.g.u.lamp.value = 0.10 + 0.55 * (q.j < 3 ? seg(t, pu, pu + 0.25) * (1 - seg(t, pu + 0.4, pu + 1.2)) : 0) + 0.07 * Math.sin(1.4 * t - 5 * q.d - q.j); }
				F.forEach((W, j) => W.at(t, 0.95 * seg(t, T0[j] - 0.3, T0[j] + 0.4))); sg.forEach((q, i) => by(s, q, V(px[i], YY[i + 1], 0))); nm.forEach((q, j) => by(s, q, V(cx[j], YY[j] - (n[j] * u) / 2, 0), 0, 50));
			});
		}
	},
	// more numbers: four, and then 784, one square for each
	many: {
		a: m('so what about a point') - 0.4, b: m('so we turn it around') - 0.35,
		make(s) {
			const four = m('with four numbers'), sev = m('or with seven hundred'), nob = m('nobody can go there'), N = 784, u0 = 0.62, D = Array.from({ length: N }, (_, i) => (i < 4 ? [0.55, 0.8, 1, 0.68][i] : 0.25 + 0.75 * rnd(i, 7) ** 1.4));
			const pos = (i: number, o: THREE.Vector3) => o.set(((i % 28) - 13.5) * 0.143, (13.5 - Math.floor(i / 28)) * 0.143, 0), S = 0.143, G = s.add(new THREE.Group());
			const M = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec2 kz; varying vec2 q,K; void main(){ q=uv; K=kz; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q,K; vec3 film(float t){ return mix(mix(vec3(.30,.86,.82),vec3(.55,.50,1.),smoothstep(.25,.55,t)),mix(vec3(1.,.48,.66),vec3(1.,.80,.42),smoothstep(.80,1.,t)),smoothstep(.55,.80,t)); } void main(){ if(K.x<.004) discard; vec2 d=min(q,1.-q); float e=min(d.x,d.y), rim=exp(-e/.07), hair=exp(-pow(e/.02,2.)); vec3 c=film(K.y); gl_FragColor=vec4(mix(vec3(.05,.07,.18),c,.34+.14*q.y)+c*(rim*.35+hair*.35),K.x*.96); }` }), N), at = new THREE.InstancedBufferAttribute(new Float32Array(2 * N), 2); M.geometry.setAttribute('kz', at); M.frustumCulled = false; M.renderOrder = 2; G.add(M); const Q = new THREE.Matrix4(), a = V(), b = V();
			const cnt = (t: number) => (t < sev ? 4 : lerp(4, N, seg(t, sev + 0.1, sev + 2.6) ** 1.6)); s.live((t) => `${Math.round(cnt(t))}`, { x: 960, y: 1000, s: 72, in: [four + 0.2, 0.5] });
			/* the root grows with its terms: the longer formula comes in exactly over the shorter one, and only then the shorter one leaves */ const T = ['d_1^2+d_2^2+d_3^2', '{}+d_4^2', '{}+\\dots+d_{784}^2'], on = [s.a + 0.2, four + 0.1, sev + 0.4]; on.forEach((t0, i) => s.tex(`\\sqrt{${T.slice(0, i + 1).join('')}}${i < 2 ? `\\phantom{${T.slice(i + 1).join('')}}` : ''}`, { x: 960, y: 104, s: 70, in: [t0, 0.7], out: i < 2 ? [on[i + 1] + 0.75, 0.1] : undefined }));
			s.on((t) => {
				const z = seg(t, sev - 0.1, sev + 1.5); s.orbit(lerp(-6, 6, seg(t, s.a - 2, s.b + 2)), lerp(5, 2, z), 13.8, [0, 0, 0], [0, 32]); const n = cnt(t);
				for (let i = 0; i < N; i++) { const k = i < 3 ? seg(t, s.a, s.a + 0.6) : i === 3 ? seg(t, four - 0.1, four + 0.5) : clamp((n - i) / 22); pos(i, a); if (i < 4) { b.set([-2.6, -0.95, 1.05, 3.0][i], 0, 0); a.lerp(b, 1 - z); } const l = lerp(i < 4 ? 1.9 * D[i] : S * 0.92 * D[i], S * 0.92 * D[i], z); Q.makeScale(Math.max(1e-4, l * lerp(0.6, 1, k)), Math.max(1e-4, l * lerp(0.6, 1, k)), 1); Q.setPosition(a); M.setMatrixAt(i, Q); at.setXY(i, k, D[i] + 0.12 * Math.sin(1.3 * t + 0.35 * ((i % 28) + Math.floor(i / 28)))); } M.instanceMatrix.needsUpdate = at.needsUpdate = true; void nob; void u0;
			});
		}
	},
	// how a distance behaves: the same there and back, and never shorter by way of a third point
	third: {
		a: m('so we turn it around') - 0.4, b: m('and why would anyone') - 0.35,
		make(s) {
			const kp = m('we keep the recipe'), say = m("and we say that's what"), be = m('and it still behaves'), sm = m("it's the same there"), bk = m('and back and if'), via = m('and if you go by way'), nv = m("it's never shorter"), de = m('a detour stays a detour'), A = V(-2.5, -0.15), B = V(2.5, 0.95);
			const D = line(s, straight(A, B), 'violet', { width: 2.6, halo: 16, order: 3 }, 60), Z = line(s, () => {}, 'gold', { width: 2.3, halo: 14, order: 3 }, 60), Y = line(s, () => {}, 'teal', { width: 2.3, halo: 14, order: 3 }, 60), a = pebble(A, 'gold', 0.1, 8), b = pebble(B, 'teal', 0.1, 8), c = pebble(V(), 'rose', 0.085, 8), go = pebble(V(), 'ivory', 0.055, 8); s.add(a, b, c, go);
			/* below: the short way and the detour, both laid out straight, from the same mark */ const x0 = -2.95, y1 = -2.0, y2 = -2.36, R = [line(s, () => {}, 'violet', { width: 2.8, halo: 13, order: 3 }, 40), line(s, () => {}, 'gold', { width: 2.8, halo: 13, order: 3 }, 40), line(s, () => {}, 'teal', { width: 2.8, halo: 13, order: 3 }, 40)], tk = Array.from({ length: 1 }, () => line(s, straight(V(x0, y1 + 0.16), V(x0, y2 - 0.16)), 'ivory', { width: 1.2, halo: 7 }, 20)), v = V();
			s.tex(`\\sqrt{(\\textcolor{${GO}}{a_1-b_1})^2+(\\textcolor{${TE}}{a_2-b_2})^2+\\dots+(\\textcolor{${VI}}{a_{784}-b_{784}})^2}`, { x: 960, y: 130, s: 66, in: [kp + 0.1, 0.9] }); const la = s.tex('a', { x: 0, y: 0, s: 56, c: GO, in: s.a + 0.7 }), lb = s.tex('b', { x: 0, y: 0, s: 56, c: TE, in: s.a + 0.9 }), lc = s.tex('c', { x: 0, y: 0, s: 56, c: RO, in: via + 0.7 });
			const third = (t: number, o: THREE.Vector3) => { const k = key(t, [[via, 0], [via + 1.6, 1], [nv - 0.4, 1], [nv + 1.6, 0.12], [de, 0.12], [de + 1.7, 0.9]]), x = key(t, [[via, 0.52], [nv - 0.4, 0.42], [de, 0.66], [s.b + 1, 0.45]]); return o.copy(A).lerp(B, x).add(V(0.25 * k, -1.75 * k)); };
			s.on((t) => {
				s.orbit(key(t, [[s.a - 2, -8], [via + 1.6, 0], [s.b + 2, 0]]), key(t, [[s.a, 5], [via + 1.6, 0], [s.b + 2, 0]]), 13.8, [0, 0, 0]); const k = seg(t, s.a, s.a + 0.7), kc = seg(t, via + 0.4, via + 1.0); a.fade(k); b.fade(seg(t, s.a + 0.2, s.a + 0.9)); a.scale.setScalar(1 + 0.08 * Math.sin(2 * t)); b.scale.setScalar(1 + 0.08 * Math.sin(2 * t + 2)); D.at(t, seg(t, say - 0.1, say + 1.3), 1.1 * k); D.mesh.visible = t > say - 0.1;
				const x = key(t, [[sm, 0], [sm + 0.95, 1], [bk + 0.05, 1], [bk + 1.0, 0]]), g = seg(t, sm - 0.2, sm + 0.1) * (1 - seg(t, bk + 0.95, bk + 1.25)); go.position.copy(A).lerp(B, x); go.fade(g); go.scale.setScalar(Math.max(1e-3, g));
				third(t, v); c.position.copy(v); c.fade(kc); c.scale.setScalar(Math.max(1e-3, kc) * (1 + 0.08 * Math.sin(2 * t + 1))); const w1 = seg(t, via + 0.6, via + 1.5), w2 = seg(t, via + 1.2, via + 2.1); Z.lay(straight(A, v)); Z.at(t, w1, 1.1); Z.mesh.visible = w1 > 0; Y.lay(straight(v, B)); Y.at(t, w2, 1.1); Y.mesh.visible = w2 > 0;
				const d = A.distanceTo(B), p = A.distanceTo(v), q = v.distanceTo(B), kb = seg(t, via + 1.8, via + 2.6); R[0].lay(straight(V(x0, y1), V(x0 + d, y1))); R[1].lay(straight(V(x0, y2), V(x0 + p, y2))); R[2].lay(straight(V(x0 + p, y2), V(x0 + p + q, y2))); R.forEach((r) => { r.at(t, kb, 1.05); r.mesh.visible = kb > 0; }); tk[0].at(t, 1, 0.8 * kb); by(s, la, A, -56, 4); by(s, lb, B, 56, -4); by(s, lc, v, 6, 58); void be;
			});
		}
	}
};
