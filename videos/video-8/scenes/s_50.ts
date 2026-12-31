// every and there is: locks and keys, two symbols, loops and caps, and why homology exists
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, TAU, line, straight, bead, ground, ball, ring, setGlassFade, who } from './kit';
import { stand } from '../v7/hs';
import { card } from './geo';
import { pic } from './pic';
import { glyph } from './glyph';
import { patches } from './patch';
const w = words('every'), GO = '#f3c46c', IV = '#f6efdd', TE = '#5fd6cf', RO = '#f28db6', VI = '#b0a3ff';
export const E = { a: w('and there are two more'), s1: w('for every lock'), s1b: w("there's a key that opens it"), ord: w("and now i'll just"), s2: w("there's a key that opens every"), nice: w('the first town'), sec: w('in the second one i'), move: w("i'd move"), what: w('and what has changed'), f1: w('in the first sentence'), show: w('you show me'), look: w('and then i look for the key'), f2: w('in the second one i have'), ch: w('i have to choose'), any: w('and then you can'), imp: w("that's so important"), all: w("it's an a that") - 0.9, A_: w("it's an a that"), hd: w('stands on its head'), ex: w('and for there is'), E_: w("it's an e that"), oth: w('looks the other way'), pea: w('giuseppe peano'), y97: w('in 1897'), a35: w('the a had to'), read: w("so let's read"), sph: w('about the sphere'), q1: w('for every loop there'), q2: w('there is a cap'), q3: w('and the loop is'), draw: w('you draw the'), cap: w('and then i look for the cap'), alw: w('and i always'), rev: w('the other way around'), non: w('it would be nonsense'), onec: w('one cap'), fit: w('and it would have to'), tor: w('and on the torus'), wr: w('that sentence is'), opp: w("but what's the"), nol: w('no loop has'), str: w("that's much too"), sm: w('there are plenty'), opp2: w('the opposite is'), n1: w('there is a loop'), n2: w('that has no cap'), one: w('a single one'), but: w('but listen to'), lo: w('one loop'), evp: w('for every patch'), dont: w("that it doesn't fit"), end_: w('and there are endlessly'), try_: w("you can't just"), rea: w("and that's the reason"), hom: w('homology is a way'), once: w('all of them at once') };
const DX = [148.2, 402.6, 652.2, 904.2, 1155, 1404.6];
const pop = (b: any, P: THREE.Vector3, k: number) => { b.position.copy(P); b.scale.setScalar(Math.max(1e-3, k)); b.visible = k > 0.01; };
const pt = (u: number, v: number, q = 1.03) => V((1 + 0.42 * q * Math.cos(v)) * Math.cos(u), 0.42 * q * Math.sin(v), -(1 + 0.42 * q * Math.cos(v)) * Math.sin(u));
const capMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0.8 }, k: { value: 0 }, f: { value: 0 } }, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float a,k,f; varying vec3 p; void main(){ float q=acos(clamp(p.y,-1.,1.)); if(q>a) discard; float in_=smoothstep(a*(1.-f)-.05,a*(1.-f),q); gl_FragColor=vec4(.96,.56,.72,k*.42*in_*step(.001,f)); }' });
export const shots: Record<string, Shot> = {
	town: {
		a: E.a - 0.4, b: E.what - 0.35,
		async make(s) {
			const B = await pic(s, 'doors', 1, { rim: 0.6 }), K1 = await Promise.all(DX.map(() => pic(s, 'key_one', 12))), KA = await pic(s, 'key_all', 14), D = stand(s), gl = DX.map(() => { const b = bead(V(), 'gold', 0.10, 8); D.g.add(b); return b; }), L1 = s.tex(`\\text{For every lock}\\p{b}{\\text{ there's a key that opens it.}}`, { x: 960, y: 108, s: 74, c: IV, in: [E.s1 - 0.1, 0.6], out: [E.ord + 0.9, 0.6], parts: { b: E.s1b - 0.1 } }), L2 = s.tex(`\\text{There's a key}\\p{b}{\\text{ that opens every lock.}}`, { x: 960, y: 108, s: 74, c: VI, in: [E.s2 - 0.1, 0.6], parts: { b: E.s2 + 0.8 } }); [L1, L2].forEach((q) => ground(q, 170, 90));
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.2), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), z = key(t, [[s.a - 1, 1.32], [s.b + 1, 1.26]]), cy = 632, X = (x: number) => 960 + (x - 768) * z, Y = (y: number) => cy + (y - 512) * z, two = seg(t, E.ord + 0.4, E.ord + 1.2), bad = seg(t, E.sec, E.sec + 1.0); B.at({ x: 960, y: cy, w: 1536 * z, k: up * end, l: lerp(0.92, 0.66, bad) });
				/* the first town: every door has a key of its own; it comes and turns */ K1.forEach((k, i) => { const a = E.s1b - 0.3 + 0.16 * i, u = seg(t, a, a + 0.9), tr = seg(t, a + 0.9, a + 1.4), x = X(DX[i]); k.at({ x, y: lerp(Y(494) + 330, Y(494) + 92, u), w: 178, a: -Math.PI / 2, k: seg(t, a, a + 0.4) * (1 - two) * end, l: 1 }); void tr; });
				/* the second one: a single key, from door to door */ const h0 = E.s2 + 0.5, st = 0.42, /* and in the second town somebody goes from door to door again, and nobody can stop them */ v = clamp((t - h0) / st, 0, 5) - 3.999 * clamp((t - E.sec - 0.3) / (4 * st)), i = Math.min(4, Math.floor(v)), f = v - i, e = f * f * (3 - 2 * f), xx = lerp(X(DX[i]), X(DX[i + 1]), v >= 5 ? 1 : e), back = seg(t, E.move - 0.2, E.move + 0.8), kk = seg(t, E.s2 - 0.1, E.s2 + 0.5) * end; KA.at({ x: xx, y: Y(494) + 118 - 26 * Math.sin(Math.PI * (v >= 5 ? 0 : f)), w: 236, a: -Math.PI / 2, k: kk }); void back;
				gl.forEach((b, j) => { const a1 = E.s1b + 0.6 + 0.16 * j, on1 = seg(t, a1, a1 + 0.4) * (1 - two), on2 = seg(t, h0 + st * j - 0.05, h0 + st * j + 0.25); pop(b, D.P(X(DX[j]), Y(494.8)), Math.max(on1, on2) * end); });
			});
		}
	},
	order: {
		a: E.what - 0.35, b: E.imp - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, Y = [330, 760], lk = await Promise.all(Array.from({ length: 6 }, () => pic(s, 'lock', 6))), k1 = await pic(s, 'key_one', 6), k2 = await pic(s, 'key_all', 6), n = [0, 1].map((i) => s.word(String((i % 2) + 1), { x: 0, y: 0, s: 104, c: GO, in: [E.what + 0.7 + 0.3 * i, 0.5] })), th = (c: any) => line(g, () => {}, c, { width: 2.8, halo: 17, waves: 1.6, order: 3, depth: false }, 60), A = th('gold'), F = Array.from({ length: 5 }, () => th('violet')), c = [card(g, 1, 1), card(g, 1, 2)]; n.forEach((x) => (x.o = 0));
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), hi = [win(t, E.f1 - 0.2, E.f2 - 0.3, 0.4, 0.5), seg(t, E.f2 - 0.2, E.f2 + 0.4)]; c.forEach((q, i) => q.at(t, D.P(960, Y[i] + (i ? 0 : 0)), 1560 / D.U, 380 / D.U, seg(t, s.a + 0.1 + 0.3 * i, s.a + 0.9 + 0.3 * i) * end * lerp(1, 0.55, i ? hi[0] : hi[1]), 0.6 * hi[i], 0));
				/* first the lock, then its key */ const dim = 0.30 * seg(t, s.a + 0.5, s.a + 1.2), a = Math.max(dim, seg(t, E.show, E.show + 0.6)), b = Math.max(dim, seg(t, E.look, E.look + 0.7)), dm = lerp(1, 0.5, hi[1]); lk[0].at({ x: 560, y: Y[0] + 5 * Math.sin(1.2 * t), w: 220 * (0.9 + 0.1 * a), k: a * end * dm }); k1.at({ x: 1250, y: Y[0] + 5 * Math.sin(1.2 * t + 1.5), w: 420, k: b * end * dm, flip: true }); A.lay(straight(D.P(690, Y[0]), D.P(1020, Y[0]))); A.at(t, seg(t, E.look, E.look + 0.7), 1.15 * end * dm);
				/* first the key, then any lock */ const e = Math.max(dim, seg(t, E.ch, E.ch + 0.7)); k2.at({ x: 480, y: Y[1] + 5 * Math.sin(1.2 * t + 3), w: 420, k: e * end }); F.forEach((l, i) => { const x = 960 + 175 * i, y = Y[1] + (i % 2 ? 62 : -62), o = E.any + 0.2 * i, v = Math.max(i ? 0 : dim, seg(t, o, o + 0.6)); lk[i + 1].at({ x, y, w: 150 * (0.9 + 0.1 * v), k: v * end }); const P = D.P(712, Y[1]), Q = D.P(x - 84, y); l.lay((u: number, q: THREE.Vector3) => { const z = u * u * (3 - 2 * u); return q.set(lerp(P.x, Q.x, u), lerp(P.y, Q.y, z), 0); }); l.at(t, i === 0 ? seg(t, o, o + 0.6) : 0, 1.1 * end); }); void n;
			});
		}
	},
	symbols: {
		a: E.imp - 0.35, b: E.read - 0.35,
		async make(s) {
			const D = stand(s), A = await glyph(D.g, '∀', 1.75, GO, 6), Eg = await glyph(D.g, '∃', 1.75, TE, 6), P = await who(s, 'peano', { x: 1450, y: 400, w: 580, in: [E.pea - 0.15, 1.0], size: 58 }), y = [s.word('1897', { x: 0, y: 0, s: 78, it: true, c: TE, in: [E.y97 - 0.1, 0.6] }), s.word('1935', { x: 0, y: 0, s: 78, it: true, c: GO, in: [E.a35 + 0.9, 0.6] })], cap = [s.word('for every', { x: 0, y: 0, s: 84, it: true, c: IV, in: [E.all - 0.1, 0.6] }), s.word('there is', { x: 0, y: 0, s: 84, it: true, c: IV, in: [E.ex + 0.2, 0.6] })];
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), sh = seg(t, E.pea - 0.7, E.pea + 0.6), xa = lerp(620, 330, sh), xe = lerp(1300, 800, sh), yy = 470; A.m.position.copy(D.P(xa, yy)); Eg.m.position.copy(D.P(xe, yy)); A.k(seg(t, s.a + 0.15, s.a + 0.9) * end); Eg.k(seg(t, s.a + 0.4, s.a + 1.15) * end); A.m.rotation.z = Math.PI * (1 - seg(t, E.hd - 0.3, E.hd + 0.8)); Eg.m.rotation.y = Math.PI * (1 - seg(t, E.oth - 0.3, E.oth + 0.8)); [cap[0], y[1]].forEach((q, i) => { q.q.x = xa; q.q.y = 720 + 110 * i; q.o = end; }); [cap[1], y[0]].forEach((q, i) => { q.q.x = xe; q.q.y = 720 + 110 * i; q.o = end; }); P.forEach((i) => (i.o = end));
			});
		}
	},
	caps: {
		a: E.read - 0.35, b: E.tor - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, S = ball(1.0) as any, G = new THREE.Group(); G.add(S); g.add(G); const f = s.tex(`\\p{a}{\\textcolor{${GO}}{\\forall}\\,\\ell}\\quad\\p{b}{\\textcolor{${TE}}{\\exists}\\,c}\\quad\\p{c}{\\partial c=\\ell}`, { x: 1425, y: 540, s: 102, c: IV, in: [E.q1 - 0.15, 0.1], parts: { a: E.q1 - 0.1, b: E.q2 - 0.1, c: E.q3 - 0.1 } }), pos: [number, number, number][] = [[0.9856, 0.0, 0.56], [1.7147, 0.8038, 0.37], [1.6431, -0.8038, 0.37], [2.3775, 0.0, 0.39]], th = () => line(G, () => {}, 'gold', { width: 3.0, halo: 17, waves: 1.0, order: 8 }, 200), L = pos.map(() => th()), C = pos.map(() => { const q = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(1.006, 72, 40, 0, TAU, 0, 1.1), capMat()); m.renderOrder = 6; q.add(m); G.add(q); return { q, u: (m.material as any).uniforms, m }; }), T0 = [E.sph + 0.2, E.draw, E.draw + 0.55, E.draw + 1.1], T1 = [E.q2 - 0.1, E.cap + 0.3, E.cap + 0.75, E.alw + 0.1];
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05); G.position.copy(D.P(520, 540)); G.scale.setScalar(2.15); G.rotation.set(0.15, 0.10 * Math.sin(0.35 * t), 0); setGlassFade(S, up * end); const rv = seg(t, E.rev - 0.1, E.rev + 0.7), one = seg(t, E.onec - 0.2, E.onec + 0.5); pos.forEach(([x, z, a0], i) => { const a = a0 * (1 + 0.05 * Math.sin(1.1 * t + i)); C[i].q.rotation.set(x, 0, z); L[i].lay((u: number, o: THREE.Vector3) => o.set(1.014 * Math.sin(a) * Math.cos(TAU * u), 1.014 * Math.cos(a), 1.014 * Math.sin(a) * Math.sin(TAU * u)).applyEuler(C[i].q.rotation)); L[i].at(t, seg(t, T0[i], T0[i] + 0.8), 1.2 * end * lerp(1, 1, rv)); C[i].u.a.value = a; C[i].u.f.value = seg(t, T1[i], T1[i] + 0.8) * (i ? 1 : 1); C[i].u.k.value = end * (1 - rv) + (i === 0 ? one * end : 0); C[i].m.visible = C[i].u.k.value > 0.003; }); f.o = end * lerp(1, 0.35, rv);
			});
		}
	},
	torus: {
		a: E.tor - 0.35, b: E.but - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, S = ring(1.0, 0.42) as any, G = new THREE.Group(); G.add(S); g.add(G); const P = patches(G), L = line(G, () => {}, 'gold', { width: 3.2, halo: 18, waves: 1.0, order: 8 }, 220), f1 = s.tex(`\\textcolor{${GO}}{\\forall}\\,\\ell\\quad\\textcolor{${TE}}{\\exists}\\,c\\quad\\partial c=\\ell`, { x: 1430, y: 540, s: 102, c: IV, in: [s.a + 0.4, 0.6], out: [E.opp - 0.3, 0.6] }), f2 = s.tex(`\\p{a}{\\textcolor{${TE}}{\\exists}\\,\\ell}\\quad\\p{b}{\\textcolor{${GO}}{\\forall}\\,c}\\quad\\p{c}{\\partial c\\neq\\ell}`, { x: 1430, y: 540, s: 102, c: IV, in: [E.n1 - 0.2, 0.1], parts: { a: E.n1 - 0.1, b: E.n2 - 0.1, c: E.n2 + 0.3 } }), q = s.word('?', { x: 1400, y: 540, s: 240, c: VI, in: [E.opp + 0.2, 0.6], out: [E.nol - 0.4, 0.4] }), f0 = s.tex(`\\textcolor{${GO}}{\\forall}\\,\\ell\\quad\\textcolor{${RO}}{\\nexists}\\,c`, { x: 1430, y: 540, s: 124, c: IV, in: [E.nol, 0.6], out: [E.opp2 - 0.3, 0.5] }), st2 = line(g, () => {}, 'rose', { width: 3.6, halo: 17, waves: 0.5, order: 9, depth: false }, 60), st = line(g, () => {}, 'rose', { width: 3.6, halo: 17, waves: 0.5, order: 9, depth: false }, 60);
			const sm: [number, number, number][] = [[-2.4, 0.9, 0.24], [-0.7, 1.0, 0.20], [0.5, 1.1, 0.26], [1.6, 1.0, 0.22], [2.7, 0.9, 0.25], [-1.65, 0.3, 0.17]];
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05); G.position.copy(D.P(545, 545)); G.scale.setScalar(1.62); G.rotation.set(0.85, 0.12 * Math.sin(0.3 * t), 0); setGlassFade(S, up); /* the torus stays where it is: the next scene takes it over */ L.lay((x: number, o: THREE.Vector3) => o.copy(pt(-1.05, TAU * x))); L.at(t, Math.max(seg(t, E.wr - 0.9, E.wr) * 1), 1.25 * lerp(1, 0.25, win(t, E.nol - 0.2, E.n1 - 0.1, 0.5, 0.5))); st.lay(straight(D.P(1140, 620), D.P(1720, 460))); st.at(t, seg(t, E.wr - 0.05, E.wr + 0.5), 1.15 * (1 - seg(t, E.opp - 0.3, E.opp + 0.3)) * end); st2.lay(straight(D.P(1240, 615), D.P(1620, 465))); st2.at(t, seg(t, E.str + 0.3, E.str + 0.8), 1.15 * (1 - seg(t, E.opp2 - 0.4, E.opp2 + 0.1)) * end); f0.o = end; P.k(end); sm.forEach(([u, v, r], i) => { const o = E.sm - 0.1 + 0.22 * i; P.set(i, u, v, r * (0.6 + 0.4 * seg(t, o, o + 0.6)), seg(t, o, o + 0.5) * (1 - seg(t, E.opp2, E.opp2 + 0.6))); }); f1.o = f2.o = q.o = end; });
		}
	},
	why: {
		a: E.but - 0.35, b: words('down')('so now we have all') - 0.4,
		async make(s) {
			const D = stand(s), g = D.g, S = ring(1.0, 0.42) as any, G = new THREE.Group(); G.add(S); g.add(G); const P = patches(G), L = line(G, () => {}, 'gold', { width: 3.4, halo: 20, waves: 1.0, order: 8 }, 220), h = s.tex('[\\ell]\\neq 0', { x: 960, y: 958, s: 116, c: GO, in: [E.hom + 0.2, 0.8] }), R = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; ground(h, 120, 60);
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), hm = seg(t, E.hom, E.hom + 1.0), z = key(t, [[s.a, 1.62], [s.a + 1.8, 1.72], [E.end_, 1.90], [E.hom + 1, 1.74], [s.b + 1, 1.70]]); const mv = seg(t, s.a, s.a + 1.8); G.position.copy(D.P(lerp(545, 960, mv), lerp(lerp(545, 540, mv), 468, hm))); G.scale.setScalar(z); G.rotation.set(0.85, lerp(0.12 * Math.sin(0.3 * t), 0.30 * Math.sin(0.16 * (t - s.a)), mv), 0); setGlassFade(S, end); L.lay((x: number, o: THREE.Vector3) => o.copy(pt(-1.05, TAU * x))); L.at(t, 1, (1.25 + 0.35 * hm + 0.5 * win(t, E.lo - 0.1, E.lo + 0.8, 0.3, 0.5)) * end); void up;
				/* patch after patch is tried; none has the loop as its edge. Faster and faster, and no end of it */ const n = t < E.evp ? 0 : (t - E.evp) * 1.1 + 0.55 * Math.max(0, t - E.end_) ** 2; P.k(end * (1 - hm)); for (let j = 0; j < 8; j++) { const i = Math.floor((n - j) / 8) * 8 + j, a = n - i; if (n <= 0 || i < 0 || a < 0 || a > 7.4) { P.set(j, 0, 0, 0, 0); continue; } const near = R(i, 1) < 0.5; P.set(j, near ? -1.05 + 1.0 * (R(i, 2) - 0.5) : TAU * R(i, 2), 0.3 + 1.6 * R(i, 3), (0.16 + 0.26 * R(i, 4)) * (0.6 + 0.4 * seg(a, 0, 0.8)), seg(a, 0, 0.5) * (1 - seg(a, 3.0 + 3.2 * seg(t, E.end_, E.end_ + 2), 4.1 + 3.2 * seg(t, E.end_, E.end_ + 2)))); } h.o = end;
			});
		}
	}
};
void [RO, clamp];
