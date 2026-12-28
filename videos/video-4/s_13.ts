// what stays the same for everyone, and the way to the next video
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { cornerMark } from '../v1/ergo';
import { Cloud, Lines, ring, onTorus } from '../v1/kit';
import { V, veil, bent, unseen, by, line, straight, pebble, Panels, Board, liveAddr, addr, rnd, GO, TE, VI } from './kit4';
import { sheet, lamp } from '../v3/kit3';
import { onSolid, wide, paint, N } from './s_01';
import { who } from '../v1/who';
import { color } from '$lib/three/materials';
const w = words('close');
export const shots: Record<string, Shot> = {
	start: {
		a: w('so how do you tell someone') - 0.4, b: w('homology is made exactly') - 0.4,
		make(s) {
			const ag = w('you agree on a start'), fe = w('and then it only takes'), bu = w('but the start was our choice'), el = w('someone else gets other numbers'), sa = w('and some numbers come out the same'), be = w('because they belong'), G = new THREE.Group(); s.add(G); const C = unseen(new Cloud(N, 0.075)), { P, D } = onSolid(1.7), A = Array.from({ length: N }, (_, i) => wide(i)), v = V(), g = pebble(V(), 'gold', 0.085, 8); paint(C); G.add(C.obj, g); const M = new Panels(D.F, { op: 0.9, front: true, order: 1 }).put(D.P.map((p) => p.clone().multiplyScalar(0.985))); G.add(M.m);
			const cross = (c: any[]) => { const g = new THREE.Group(); s.add(g); const L = [V(1), V(0, 1), V(0, 0, 1)].map((d, i) => line(g, straight(d.clone().multiplyScalar(-2.5), d.clone().multiplyScalar(2.5)), c[i], { width: 1.3, halo: 10, waves: 0.7, soft: 0.055 }, 40)); return { g, L }; }, X = cross(['gold', 'teal', 'violet']), Y = cross(['rose', 'rose', 'rose']), a: number[] = [0, 0, 0], b: number[] = [0, 0, 0], M4 = new THREE.Matrix4(), q = V();
			const l1 = s.live(() => liveAddr(a), { x: 0, y: 0, s: 64, in: fe, out: [sa - 0.2, 0.7] }), l2 = s.live(() => `\\textcolor{#f28db6}{${liveAddr(b).replace(/\\textcolor\{#[0-9a-f]+\}/g, '')}}`, { x: 0, y: 0, s: 64, in: el - 0.1, out: [sa - 0.2, 0.7] }); s.tex(`720^\\circ`, { x: 960, y: 955, s: 120, c: 'var(--gold)', in: sa + 0.3 }); void be;
			s.on((t) => { s.orbit(-4 + 0.4 * (t - s.a), 7, 14, [0, -0.12, 0]); const f = seg(t, s.a, s.a + 1); G.rotation.y = 0.4 + 0.07 * (t - s.a); G.updateMatrixWorld(true); const go = seg(t, sa - 0.4, sa + 1.2); for (let i = 0; i < N; i++) { const m = seg(t, s.a + 0.6 + 1.2 * rnd(i, 12), ag + 0.8 + 1.2 * rnd(i, 12)); v.copy(A[i]); if (i) { v.x += 0.1 * Math.sin(0.35 * t + 6 * rnd(i, 13)); v.y += 0.08 * Math.sin(0.3 * t + 6 * rnd(i, 14)); } v.lerp(P[i], m); C.p[3 * i] = v.x; C.p[3 * i + 1] = v.y; C.p[3 * i + 2] = v.z; if (!i) g.position.copy(v); } C.done(); C.k = f; g.fade(f); M.fade(go);
				X.L.forEach((l, i) => l.at(t, seg(t, ag + 0.12 * i, ag + 1.2 + 0.12 * i), 0.95 * (1 - go))); Y.g.position.set(-0.75, -0.45, -0.45); Y.g.rotation.set(0.35, 0.5 + 0.1 * Math.sin(0.5 * (t - bu)), 0.42 + 0.12 * (t - bu)); Y.L.forEach((l, i) => l.at(t, seg(t, bu + 0.12 * i, bu + 1.2 + 0.12 * i), 0.95 * (1 - go))); Y.g.updateMatrixWorld(true); G.localToWorld(q.copy(g.position)); a[0] = q.x; a[1] = q.y; a[2] = q.z; by(s, l1, q, 250, -52); q.applyMatrix4(M4.copy(Y.g.matrixWorld).invert()); b[0] = q.x; b[1] = q.y; b[2] = q.z; by(s, l2, G.localToWorld(g.position.clone()), 250, -140); }); veil(s, s.scene, (t) => seg(t, sa - 0.4, sa + 1.2));
		}
	},
	// two people cut the same shape in two different ways
	cut: {
		a: w('homology is made exactly') - 0.4, b: w('everything from today') - 0.4,
		make(s) {
			const cu = w('we cut a shape'), an = w('any way we like'), ca = w('and we calculate'), ot = w('and whoever cuts it'), sm = w('gets the same answer'), R = 1.42, r = 0.62, Q = onTorus(R, r, 0.002), N3 = onTorus(0, 1), K = [[7, 4, 0], [14, 8, 0.32]].map(([n, m, j], q) => { const G = new THREE.Group(); G.position.set(q ? 2.5 : -2.5, 0.85, 0); s.add(G); G.add(ring(R, r, { grid: [0, 0], gridStrength: 0, wobble: false })); const at = (i: number, k: number) => { const a = ((i % n) + n) % n, b = ((k % m) + m) % m; return [(i + j * (rnd(a * 31 + b, 1) - 0.5) + (j ? 0 : 0)) / n, (k + j * (rnd(a * 31 + b, 2) - 0.5) + (q ? 0 : 0.5 * i * 0)) / m]; }, E: number[][] = []; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { E.push([...at(i, k), ...at(i + 1, k)], [...at(i, k), ...at(i, k + 1)], [...at(i, k), ...at(i + 1, k + 1)]); } const z = q ? 16 : 26, L = new Lines(E.length * z, { width: q ? 2.4 : 3, colors: true, order: 4, facing: true }); G.add(L.obj); const c = q ? color('teal') : color('gold'), A = V(), B = V(); return { G, L, E, z, c, n, m, lay(k: (e: number) => number) { E.forEach((e, i) => { const g = k(i); for (let y = 0; y < z; y++) { const o = i * z + y, f0 = y / z, f1 = Math.min(g, (y + 1) / z); if (f1 <= f0) { L.hide(o); continue; } /* a line lies on the glass and goes out where the glass turns away */ N3(lerp(e[0], e[2], f0), lerp(e[1], e[3], f0), A); N3(lerp(e[0], e[2], f1), lerp(e[1], e[3], f1), B); L.face(o, A, B); Q(lerp(e[0], e[2], f0), lerp(e[1], e[3], f0), A); Q(lerp(e[0], e[2], f1), lerp(e[1], e[3], f1), B); L.set(o, A, B); L.paint(o, c, 0.9); } }); } }; });
			K.forEach((k, q) => { const v = k.n * k.m, z = q ? ot + 0.4 : ca; s.tex(`${v}-${3 * v}+${2 * v}\\p{a}{{}=\\textcolor{${GO}}{0}}`, { x: q ? 1414 : 506, y: 775, s: 76, in: z, parts: { a: q ? sm : z + 0.5 } }); s.tex('H_1\\cong\\textcolor{' + GO + '}{\\mathbb Z^2}', { x: q ? 1414 : 506, y: 900, s: 84, in: q ? sm + 0.3 : ca + 0.95 }); }); void an;
			s.on((t) => { s.orbit(0, 38, 14, [0, 0, 0]); K.forEach((k, q) => { k.G.rotation.y = (q ? -1 : 1) * 0.1 * (t - s.a) + q; k.G.rotation.x = 0.09 * Math.sin(1.3 * (t - s.a) + 2.4 * q); k.G.rotation.z = 0.05 * Math.sin(1.1 * (t - s.a) + 1 + 2 * q); k.G.scale.setScalar(lerp(0.6, 1, seg(t, s.a, s.a + 1))); setGlass(k.G, seg(t, s.a + 0.1, s.a + 0.9)); const a = q ? an - 0.2 : cu, M = k.E.length; k.lay((i) => seg(t, a + (1.6 * i) / M, a + 0.5 + (1.6 * i) / M)); }); });
		}
	},
	book: {
		a: w('everything from today') - 0.4, b: w('next time one point') - 0.35,
		async make(s) {
			const T = ['cloud', 'morph', 'cones', 'torus', 'corner', 'round'], L = new THREE.TextureLoader(), C = await Promise.all(T.map(async (n) => { const x = await L.loadAsync(`/v4/${n}.jpg`); x.colorSpace = THREE.NoColorSpace; x.anisotropy = 8; return sheet(x, 3.05); })); C.forEach((m) => s.add(m)); /* the card one could drag, slice or walk around leans towards us at its word */ const at = [0, 0, w('and slice and walk') + 0.15, w('for you to drag') + 0.25, 0, w('and walk around') + 0.1]; s.on((t) => { s.orbit(-6 + 0.8 * (t - s.a), 3, 14.2); C.forEach((m, i) => { const l = at[i] ? win(t, at[i], at[i] + 0.9, 0.7, 1.1) : 0; m.renderOrder = 1 + l; m.rotation.y = 0.05 * Math.sin(0.7 * t + 1.3 * i); m.position.set(((i % 3) - 1) * 3.32, (i < 3 ? 1.0 : -1.0) + 0.03 * Math.sin(0.9 * t + 2 * i), 0.9 * l); m.k(seg(t, s.a + 0.12 * i, s.a + 0.12 * i + 0.9)); }); });
		}
	},
	far: {
		a: w('next time one point') - 0.4, b: w("he's usually right", true) + 5.4,
		async make(s) {
			const th = w('and one is there'), co = w('and all you know is'), ho = w('how far apart'), py = w("we'll ask pythagoras"), ri = w("he's usually right"), u = 0.86, o0 = s.b - 1.2; await who(s, 'pythagoras', { x: 1560, y: 350, w: 380, size: 46, in: py - 0.1, out: s.b - 1.2 }); const B = new Board(s, { X: [0, 5], Y: [0, 4], u, size: 36 }), P = (x: number, y: number) => B.P(x, y), FR = B.front(), a = lamp(0.17, 'gold'), b = lamp(0.17, 'teal'); FR.add(a, b); a.position.copy(P(1, 1)); b.position.copy(P(5, 4)); const D = line(FR, straight(P(1.12, 1.09), P(4.88, 3.91)), null, { width: 2.4, halo: 16, waves: 1.4 }, 60), F = (x: number, y: number) => B.P(x, y, 0), e1 = bent(FR, [F(1, 1), F(5, 1), F(5, 4)], 'violet', { width: 1.8, halo: 12, waves: 0.8 }), c = 0.42, sq = bent(FR, [F(5 - c, 1), F(5 - c, 1 + c), F(5, 1 + c)], 'gold', { width: 2.0, halo: 12, waves: 0.4 }), dot = pebble(F(5 - c / 2, 1 + c / 2), 'gold', 0.045, 7); FR.add(dot);
			const l1 = s.tex(addr(1, 1), { x: 0, y: 0, s: 66, in: co - 0.2 }), l2 = s.tex(addr(5, 4), { x: 0, y: 0, s: 66, in: co + 0.1 }), qn = s.tex('?', { x: 0, y: 0, s: 96, c: 'var(--gold)', in: ho }); cornerMark(s, s.b - 5.4);
			s.on((t) => { s.orbit(-3 + 0.15 * (t - s.a), 60, 14.2, [2.15 - 0.0, 0, -1.72], [-300, 10]); const go = 1 - seg(t, o0, s.b - 0.1); B.place(t, { k: seg(t, s.a, s.a + 0.9) * go }); a.set(seg(t, s.a + 0.3, s.a + 0.9) * go, 1); b.set(seg(t, th - 0.1, th + 0.5) * go, 1); D.at(t, seg(t, ho - 0.2, ho + 1.1), 1.25 * go); e1.at(t, seg(t, ri - 0.5, ri + 0.7), 1.15 * go); sq.at(t, seg(t, ri + 0.5, ri + 1.2), 1.3 * go); dot.fade(seg(t, ri + 1, ri + 1.5) * go); by(s, l1, B.g.localToWorld(P(1, 1)), -34, 76); by(s, l2, B.g.localToWorld(P(5, 4)), 0, -74); by(s, qn, B.g.localToWorld(P(3, 2.5)), -46, -50); for (const l of [l1, l2, qn]) l.o = go; });
		}
	}
};
import { setGlassFade } from '$lib/three/materials';
const setGlass = (g: THREE.Object3D, k: number) => g.children.forEach((c) => { if ((c as any).isGroup || (c as any).isMesh) { try { setGlassFade(c as any, k); } catch { /* not glass */ } } });
void win; void key; void clamp; void TAU; void TE; void VI;
