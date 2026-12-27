// the heart of the film: loops that bound and loops that do not
import { who } from './who';
import { THREE, type Shot, type Stage, words, seg, lin, lerp, key, dim, grow, ease, clamp, TAU } from './eng';
import { glassMesh, setGlassFade } from '$lib/three/materials';
import { ball, ring, knead, Net, Patch, onTorus, onBall, wire, tip, bead, geoOf, offRing, offBall } from './kit';
import { torus } from '$lib/three/surfaces';
const w = words('homology'), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const R = 1.35, r = 0.56, T = onTorus(R, r, 0.014), TP = onTorus(R, r, 0.008);
const still = { wobble: false };

// the seven-point torus: corners 0…6, triangles {i, i+1, i+3} and {i, i+2, i+3}
const LA = [3, -1], LB = [1, 2], toUV = (x: number, y: number) => { const d = LA[0] * LB[1] - LA[1] * LB[0]; return [(x * LB[1] - y * LB[0]) / d, (LA[0] * y - LA[1] * x) / d]; };
type Tri = { v: number[]; uv: number[][] }; export const TRI: Tri[] = [];
for (let i = 0; i < 7; i++) for (const Q of [[[0, 0], [1, 0], [0, 1]], [[1, 0], [1, 1], [0, 1]]]) TRI.push({ v: Q.map(([x, y]) => (((x + i + 3 * y) % 7) + 7) % 7), uv: Q.map(([x, y]) => toUV(x + i, y)) });
export const EDG: { v: number[]; uv: number[][] }[] = []; { const seen = new Set<string>(); for (const t of TRI) for (const [a, b] of [[0, 1], [1, 2], [0, 2]]) { const [p, q] = t.v[a] < t.v[b] ? [a, b] : [b, a], k = `${t.v[p]},${t.v[q]}`; if (!seen.has(k)) { seen.add(k); EDG.push({ v: [t.v[p], t.v[q]], uv: [t.uv[p], t.uv[q]] }); } } EDG.sort((a, b) => a.v[0] - b.v[0] || a.v[1] - b.v[1]); }
const eIdx = (a: number, b: number) => EDG.findIndex((e) => e.v[0] === Math.min(a, b) && e.v[1] === Math.max(a, b));
export const D2: [number, number, number][] = [], D1: [number, number, number][] = []; TRI.forEach((t, j) => { const s = [...t.v].sort((a, b) => a - b); D2.push([eIdx(s[1], s[2]), j, 1], [eIdx(s[0], s[2]), j, -1], [eIdx(s[0], s[1]), j, 1]); }); EDG.forEach((e, j) => D1.push([e.v[1], j, 1], [e.v[0], j, -1]));
{ // the check that makes it a boundary map: D1 D2 = 0, and the ranks 6 and 13
	const M1 = Array.from({ length: 7 }, () => new Array(21).fill(0)), M2 = Array.from({ length: 21 }, () => new Array(14).fill(0)); D1.forEach(([i, j, s]) => (M1[i][j] = s)); D2.forEach(([i, j, s]) => (M2[i][j] = s)); for (const row of M1) for (let j = 0; j < 14; j++) if (row.reduce((q: number, x: number, k: number) => q + x * M2[k][j], 0) !== 0) throw new Error('boundary of boundary');
	const rk = (A: number[][]) => { A = A.map((q) => [...q]); let k = 0; for (let c = 0; c < A[0].length; c++) { const p = A.findIndex((q, i) => i >= k && Math.abs(q[c]) > 1e-9); if (p < 0) continue; [A[k], A[p]] = [A[p], A[k]]; for (let i = k + 1; i < A.length; i++) { const f = A[i][c] / A[k][c]; for (let j = c; j < A[0].length; j++) A[i][j] -= f * A[k][j]; } if (++k === A.length) break; } return k; }; if (rk(M1) !== 6 || rk(M2) !== 13 || EDG.length !== 21) throw new Error('ranks');
}
/** the torus cut open along a small circle, and unbent by the amount q */
export function opened(s: Stage) {
	const NU = 190, NV = 64, P = new Patch(1, 1, 'gold'); void P; const g = geoOf(torus(R, r), NU, NV).clone(), G: any = new THREE.Group(), skin = glassMesh(g, { grid: [32, 12], gridStrength: 0.2, film: 1.15, hue: 0.12 }); G.add(skin); const L = TAU * R, rims = [0, 1].map(() => { const n = new Net(Array.from({ length: 1 }, () => [0, 0, 0, 1, -1e9, 1]), () => {}, 64, { color: 'gold', width: 6 }); G.add(n.lines.obj); return n; });
	let q = -1; const pt = (u: number, v: number, o: THREE.Vector3, e = 0) => { const A = lerp(TAU, 2.1, q), gap = 0.0, x = (u - 0.5) * L * (1 - gap), f = (x * A) / L, rho = L / A, b = TAU * v, z = rho + (r + e) * Math.cos(b); return o.set(-z * Math.sin(f), (r + e) * Math.sin(b), z * Math.cos(f) - rho + R); };
	const N = (NU + 1) * (NV + 1); void N; G.userData = { ...skin.userData, open: (k: number) => { if (k === q) return; q = k; const A = g.attributes.position as THREE.BufferAttribute, U = g.attributes.uv as THREE.BufferAttribute, B = g.attributes.normal as THREE.BufferAttribute, o = V3(), c = V3(); for (let i = 0; i < A.count; i++) { const u = U.getX(i), v = U.getY(i); pt(u, v, o); pt(u, v, c, 1); c.sub(o).normalize(); A.setXYZ(i, o.x, o.y, o.z); B.setXYZ(i, c.x, c.y, c.z); } A.needsUpdate = B.needsUpdate = true; rims.forEach((n, i) => { n.P = (_u, v, w2) => pt(i, v, w2, 0.012); n.at(0); }); }, rims }; s.add(G); return G;
}
export const shots: Record<string, Shot> = {
	loops: {
		a: w('but one number') - 0.6, b: w("and here's a second one") + 0.3,
		make(s) {
			const what = w('what is it that'), dl = w('draw a loop on'), dl2 = w('sphere whatever loop') + 0.1, any = w('whatever loop'), bd = w("it's the boundary"), now = w('now draw this loop'), cut = w('and cut along it'), one = w('stays in one piece'), so = w('so this loop'), an = w('boundary of anything');
			const S = s.add(ball(1.45, still)), G = opened(s), TT = s.add(ring(R, r, { ...still }));
			const col = (a: number, t: number) => { const q = seg(t, any, any + 2.4) , p = 0.6 * (t - any) * q; return 0.27 + 0.05 * Math.sin(2 * a + 0.4) + q * (0.05 * Math.sin(3 * a + p) + 0.035 * Math.sin(2 * a - 1.3 * p) + 0.06 * Math.sin(p * 0.8)); };
			const B = onBall(1.462), sp = new Net([[0, 0, 1, 0, dl + 0.3, 1.7]], () => {}, 200, { color: 'gold', width: 6.5, nrm: offBall }), cap = new Patch(96, 26, 'teal', 0.62); S.add(sp.lines.obj); S.add(cap.mesh);
			const mer = (v: number, o: THREE.Vector3) => T(0.25, v, o), loop = wire(mer, 'gold', 0.03); TT.add(loop); s.cue(dl + 0.3, 'pen', { d: 1.7 }); s.cue(bd, 'fill', { v: 0, d: 1.6 }); s.cue(now + 0.3, 'pen', { d: 1.6 }); s.cue(cut, 'open', { d: 3 }); s.cue(an - 0.4, 'note', { v: -2 }); void dl2; void one; void so;
			s.on((t) => {
				const f = seg(t, dl - 1.3, dl + 0.4), g = seg(t, now - 0.9, now + 0.7); S.position.x = lerp(lerp(-2.15, 0, f), -7, g); S.rotation.set(0.62, 0.1 * (t - s.a) - 0.9, 0); setGlassFade(S, seg(t, s.a + 0.1, s.a + 1.2) * (1 - seg(t, now - 0.3, now + 0.6)));
				sp.P = (u, _v, o) => B(u, col(TAU * u, t), o); sp.at(t); const o1 = 1 - seg(t, now - 0.3, now + 0.5); sp.lines.mat.opacity = o1; const fl = seg(t, bd - 0.2, bd + 1.5); cap.k = clamp(fl * 5) * o1; if (fl > 0 && o1 > 0) cap.put((a, b, o) => B(a, col(TAU * a, t) * b * fl, o));
				const x = lerp(lerp(2.15, 6.5, f), 0, g), spin = lerp(0.12 * (t - s.a), 0, g); const op = seg(t, cut + 0.5, cut + 4.2), cl = op <= 0; TT.position.x = x; TT.rotation.set(0.62, spin, 0); setGlassFade(TT, cl ? seg(t, s.a + 0.4, s.a + 1.5) * Math.max(1 - f, g) : 0); grow(loop, seg(t, now + 0.3, now + 1.9)); if (!cl) loop.visible = false;
				G.visible = !cl; if (!cl) { G.rotation.set(0.62, 0, 0); G.rotation.y = Math.PI + key(t, [[cut + 0.5, 0], [an + 1.5, 0.5]]); G.userData.open(op); G.userData.rims.forEach((n: Net) => (n.lines.mat.opacity = 1)); }
				s.orbit(0, 0, key(t, [[s.a, 12.6], [what + 1, 12.2], [dl + 0.4, 10], [now, 10], [cut, 10.4], [an, 15]]), [0, 0, 0], [0, key(t, [[cut, -10], [an, -60]])]);
			});
		}
	},
	// every loop is so many times a, plus so many times b
	basis: {
		a: w("and here's a second one") - 0.6, b: w("that's the idea of homology") + 0.4,
		make(s) {
			const t2 = w('a second one'), oth = w('every other loop'), sm = w('in a precise sense'), n1 = w('some number of the first'), n2 = w('plus some number');
			const TT = s.add(ring(R, r, { ...still })), a = wire((x, o) => T(0.02, x, o), 'gold', 0.03), b = wire((x, o) => T(x, 0.13, o), 'violet', 0.03), ca = tip((x, o) => T(0.02, x, o), 0.27, 'gold', 0.24), cb = tip((x, o) => T(x, 0.13, o), 0.2, 'violet', 0.24); TT.add(a, b, ca, cb);
			const c1 = wire((x, o) => T(0.35 + 3 * x, 0.3 + 2 * x, o), 'rose', 0.026, { segments: 900 }); TT.add(c1); s.cue(t2 + 0.2, 'pen', { d: 1.8 }); s.cue(oth + 0.3, 'pen', { d: 4.2 }); s.cue(n1, 'note', { v: 0 }); s.cue(n2, 'note', { v: 3 });
			const la = s.tex('\\cyc{a}', { x: 0, y: 0, s: 84, in: s.a + 0.5 }), lb = s.tex('\\chn{b}', { x: 0, y: 0, s: 84, in: t2 + 1.4 }); s.tex('\\hole{c}\\;\\p{s}{\\sim}\\;\\p{a}{2\\cyc{a}}\\p{b}{{}+3\\chn{b}}', { x: 960, y: 985, s: 96, in: sm - 0.4, parts: { s: n1 - 0.4, a: n1, b: n2 } });
			const q = V3(), T0 = onTorus(R, r, 0), O = V3(); // a name stands outside the glass, whichever way the torus has turned
			const out = (x: number, y: number, gap: number): [number, number] => { const c = s.px(O.set(0, 0, 0).applyMatrix4(TT.matrixWorld)), l = Math.hypot(x - c[0], y - c[1]), dx = (x - c[0]) / l, dy = (y - c[1]) / l; let h = 0; for (let i = 0; i < 90; i++) for (let j = 0; j < 30; j++) { T0(i / 90, j / 30, O).applyMatrix4(TT.matrixWorld); const z = s.px(O); h = Math.max(h, (z[0] - c[0]) * dx + (z[1] - c[1]) * dy); } const k = Math.max(l, h + gap); return [c[0] + k * dx, c[1] + k * dy]; };
			s.on((t) => { TT.rotation.set(0.72, 0.09 * (t - s.a) - 0.62, 0); TT.updateMatrixWorld(); s.orbit(0, 0, 10.4, [0, 0, 0], [0, -92]); grow(b, seg(t, t2 + 0.2, t2 + 2)); dim(cb, seg(t, t2 + 1, t2 + 1.6)); grow(c1, lin(t, oth + 0.3, oth + 4.8)); const k = 1 - 0.55 * seg(t, oth, oth + 1.2) * (1 - seg(t, n1 - 0.4, n1 + 0.4)); dim(a, k); if (b.visible) dim(b, k); [[la, 0.02, 0.13, 0.36], [lb, 0.23, 0.985, 0.34]].forEach(([i, u, v, e]: any) => { onTorus(R, r, e)(u, v, q); q.applyMatrix4(TT.matrixWorld); const z = s.px(q), [x, y] = out(z[0], z[1], 58); i.q.x = x; i.q.y = y; }); });
		}
	},
	// two loops are the same when together they bound; one that bounds alone is nothing
	classes: {
		a: w("that's the idea of homology") - 0.5, b: w('to calculate it') + 0.3,
		make(s) {
			const all = w('take all the closed'), tr = w('treat two of them'), bo = w('they bound a region'), lk = w('and look at'), wh = w('which means that'), z = w('counts as zero'), ts = w("that's why on"), no = w('nothing is left'), self = w('all by itself');
			const TT = s.add(ring(R, r, { ...still })), u0 = 0.17, u1 = 0.36, wig = (v: number, k: number) => 0.018 * Math.sin(TAU * v + 2 * k) + 0.012 * Math.sin(2 * TAU * v + k); const A = [u0, u1].map((u, k) => { const g = wire((x, o) => T(u + wig(x, k), x, o), 'gold', 0.028); TT.add(g); return g; }), P = new Patch(28, 72, 'teal', 0.66); TT.add(P.mesh);
			const many = [[0.62, 0], [0.83, 1]].map(([u, k]) => { const g = wire((x, o) => T(u + 1.6 * wig(x, k + 3), x, o), k ? 'rose' : 'violet', 0.022); TT.add(g); return g; }), lon = wire((x, o) => T(x, 0.12 + 0.03 * Math.sin(3 * TAU * x), o), 'violet', 0.022); TT.add(lon);
			const E = onBall(1.462), S = s.add(ball(1.45, still)), LL = [[0, 0.36, 0.3, 0.2], [0.33, 0.55, 0.24, 1.1], [0.7, 0.4, 0.26, 2]].map(([lo, co, rad, ph], i) => { const n = new Net([[0, 0, 1, 0, -1e9, 1]], () => {}, 120, { color: (['gold', 'violet', 'rose'] as const)[i], width: 6, nrm: offBall }); S.add(n.lines.obj); const c = V3(); E(lo, co, c); c.normalize(); const e1 = V3(0, 1, 0).cross(c).normalize(), e2 = c.clone().cross(e1); return { n, at: (k: number) => (n.P = (u: number, _v: number, o: THREE.Vector3) => { const g = rad * Math.PI * k * (1 + 0.16 * Math.sin(3 * TAU * u + ph)), a = TAU * u; o.copy(c).multiplyScalar(Math.cos(g)).addScaledVector(e1, Math.sin(g) * Math.cos(a)).addScaledVector(e2, Math.sin(g) * Math.sin(a)).multiplyScalar(1.462); }) }; });
			// a small loop on the torus that shrinks to a point, with its region
			const sc = (u: number, k: number, b: number, o: THREE.Vector3, L = T) => L(0.225 + 0.085 * k * b * Math.cos(TAU * u) * (1 + 0.1 * Math.sin(3 * TAU * u)), 0.1 + 0.15 * k * b * Math.sin(TAU * u), o), sl = new Net([[0, 0, 1, 0, wh + 0.8, 1.5]], () => {}, 160, { color: 'gold', width: 6, nrm: offRing(R) }), sp = new Patch(72, 12, 'teal', 0.66); TT.add(sl.lines.obj, sp.mesh);
			s.tex("\\cyc{a}\\;\\sim\\;\\cyc{a'}", { x: 960, y: 955, s: 104, in: bo + 0.5, out: wh - 0.2 }); s.tex('\\cyc{c}\\;\\sim\\;0', { x: 960, y: 955, s: 104, in: z - 0.2, out: ts - 0.1 }); s.tex('0', { x: 960, y: 955, s: 120, in: no + 0.2 }); s.cue(all, 'pen', { d: 1.6 }); s.cue(bo - 0.3, 'fill', { v: 1, d: 1.5 }); s.cue(wh + 0.8, 'pen', { d: 1.5 }); s.cue(self, 'fill', { v: 0, d: 1 }); s.cue(z, 'shrink', { d: 1.6 }); LL.forEach((_, i) => s.cue(ts + 1.0 + 0.35 * i, 'shrink', { v: i, d: 1.5 })); void lk;
			s.on((t) => {
				const q = seg(t, tr - 0.2, tr + 1), h = seg(t, ts - 0.4, ts + 1), k0 = seg(t, wh - 0.5, wh + 0.6); [...many, lon].forEach((g, i) => { grow(g, seg(t, all + 0.12 * i, all + 1.6 + 0.12 * i)); if (g.visible) dim(g, 1 - q); }); A.forEach((g, i) => { grow(g, seg(t, all + 0.2 + 0.2 * i, all + 1.8 + 0.2 * i)); if (g.visible) dim(g, 1 - k0); }); const f = seg(t, bo - 0.4, bo + 1.3); P.k = f > 0 ? 1 - k0 : 0; if (f > 0 && k0 < 1) P.put((a, b, o) => TP(lerp(u0 + wig(b, 0), u1 + wig(b, 1), a * f), b, o));
				const sh = 1 - seg(t, z - 0.1, z + 1.6); sl.P = (u, _v, o) => sc(u, Math.max(sh, 1e-3), 1, o); sl.at(t); sl.lines.mat.opacity = t < wh + 0.7 ? 0 : clamp(sh * 4); const e = seg(t, self - 0.2, self + 0.8); sp.k = seg(e, 0.03, 0.2) * clamp(sh * 3); if (e > 0) sp.put((a, b, o) => sc(a, sh, b * e, o, TP));
				TT.position.x = 7 * h; TT.rotation.set(0.72, 0.42 - 0.05 * (t - s.a), 0); setGlassFade(TT, seg(t, s.a, s.a + 0.01) * (1 - h)); S.position.x = -7 * (1 - h); S.rotation.set(0.25, 0.12 * (t - ts), 0); setGlassFade(S, h); LL.forEach(({ n, at }, i) => { at(Math.max(1e-3, 1 - seg(t, ts + 1.0 + 0.35 * i, ts + 2.7 + 0.35 * i))); n.at(t); n.lines.mat.opacity = h * clamp((1 - seg(t, ts + 1.0 + 0.35 * i, ts + 2.7 + 0.35 * i)) * 5); });
				s.orbit(0, 0, 10.4, [0, 0, 0], [0, -70]);
			});
		}
	},
	// the shape becomes two matrices
	matrix: {
		a: w('to calculate it') - 0.6, b: w('in 1925') + 0.3,
		make(s) {
			const c0 = w('we cut the shape'), e2 = w('which edges belong'), c1 = w('which corners belong'), mat = w('the shape becomes'), la = w('becomes linear algebra'), hand = w('you can do it by hand'), comp = w('a computer can'), ten = w('in ten dimensions');
			const G = new THREE.Group(); s.add(G); G.add(ring(R, r, { ...still, grid: [0, 0], gridStrength: 0, tint: 'violet', tintMix: 0.25, film: 1 })); const net = new Net(EDG.map((e, i) => [e.uv[0][0], e.uv[0][1], e.uv[1][0], e.uv[1][1], c0 + 0.045 * i, 0.9]), T, 60, { color: 'teal', width: 4, nrm: offRing(R) }); G.add(net.lines.obj); const pts = [...Array(7)].map((_, i) => { const [u, v] = toUV(i, 0), o = V3(); T(u, v, o); const b = bead(o, 'gold', 0.06); G.add(b); return b; });
			const tp = TRI.map((q) => { const p = new Patch(18, 18, 'violet', 0.62).put((a, b, o) => { const x = a, y = b * (1 - a); TP(q.uv[0][0] * (1 - x - y) + q.uv[1][0] * x + q.uv[2][0] * y, q.uv[0][1] * (1 - x - y) + q.uv[1][1] * x + q.uv[2][1] * y, o); }); G.add(p.mesh); return p; }); const he = new Net(EDG.map((e) => [e.uv[0][0], e.uv[0][1], e.uv[1][0], e.uv[1][1], -1e9, 1]), T, 60, { color: 'rose', width: 8, colors: false, nrm: offRing(R) }); G.add(he.lines.obj);
			// the two tables: a column for every triangle, a row for every edge; then a column for every edge, a row for every corner
			const Z = 27, y0 = 190, X2 = 1010, X1 = 1010, mk = (X: number, Y: number, rows: number, cols: number, id: string) => { const g = s.draw('g', { id }); s.draw('rect', { x: X, y: Y, width: cols * Z, height: rows * Z, rx: 6, fill: 'rgba(150,170,255,.05)', stroke: 'rgba(160,180,255,.28)', 'stroke-width': 1.5 }, g); for (let i = 1; i < cols; i++) s.draw('path', { d: `M${X + i * Z} ${Y}v${rows * Z}`, stroke: 'rgba(160,180,255,.09)' }, g); for (let i = 1; i < rows; i++) s.draw('path', { d: `M${X} ${Y + i * Z}h${cols * Z}`, stroke: 'rgba(160,180,255,.09)' }, g); return g; };
			const g2 = mk(X2, y0, 21, 14, 'm2'), g1 = mk(X1, y0 + 21 * Z + 40, 7, 21, 'm1'), cell = (g: any, X: number, Y: number, [i, j, v]: number[]) => { const e = s.draw('g', { opacity: 0 }, g), x = X + (j + 0.5) * Z, y = Y + (i + 0.5) * Z; s.draw('rect', { x: x - Z / 2 + 3, y: y - Z / 2 + 3, width: Z - 6, height: Z - 6, rx: 5, fill: v > 0 ? '#e8b45c' : '#9585fa' }, e); s.draw('path', { d: v > 0 ? `M${x - 5} ${y}h10M${x} ${y - 5}v10` : `M${x - 5} ${y}h10`, stroke: '#0c1226', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, e); return e; };
			const q2 = D2.map((q) => cell(g2, X2, y0, q)), q1 = D1.map((q) => cell(g1, X1, y0 + 21 * Z + 40, q)); const d2 = (c1 - e2 - 0.3) / 14, d1 = (mat - c1 + 0.6) / 21, t2 = (j: number) => e2 + 0.1 + d2 * j, t1 = (j: number) => c1 + 0.1 + d1 * j; TRI.forEach((_, j) => s.cue(t2(j), 'tick', { v: j, p: 0.4 })); EDG.forEach((_, j) => s.cue(t1(j), 'tick', { v: j % 12, p: 0.4 })); s.cue(c0, 'cut', { v: 2, d: 1.8 });
			const l2 = s.tex('\\partial_2', { x: 0, y: 0, s: 64, in: e2 + 0.1 }), l1 = s.tex('\\partial_1', { x: 0, y: 0, s: 64, in: c1 + 0.1 }); s.tex('\\p{a}{\\underbrace{\\dim\\ker\\partial_1}_{\\textstyle 15}}\\;\\p{b}{-}\\;\\p{b}{\\underbrace{\\rank\\partial_2}_{\\textstyle 13}}\\;\\p{c}{=\\;\\cyc{2}}', { x: 545, y: 560, s: 78, in: la - 1.2, out: comp - 0.2, parts: { a: la - 1.1, b: la - 0.2, c: hand + 1.0 } }); s.cue(la - 1.1, 'note', { v: 0 }); s.cue(la - 0.2, 'note', { v: 2 }); s.cue(hand + 1.0, 'chord'); s.cue(comp + 0.2, 'swell', { d: 4 });
			// what a computer looks at: the same kind of table for a torus of 32 × 32 squares, 3072 edges by 2048 triangles, every entry in its true place
			const cv = document.createElement('canvas'), n = 32; cv.width = 1920; cv.height = 1080; Object.assign(cv.style, { position: 'absolute', inset: '0', width: '1920px', height: '1080px', opacity: '0', visibility: 'visible' }); s.svg.before(cv); const cx = cv.getContext('2d')!, ent: [number, number, number][] = []; let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), ord = (m: number, f: number) => { const K = Array.from({ length: m }, (_, i) => [i + (rnd() < 0.4 ? (rnd() - 0.5) * m : (rnd() + rnd() + rnd() - 1.5) * f * m), i]).sort((a, b) => a[0] - b[0]), o = new Array(m); K.forEach(([, i], k) => (o[i] = k)); return o as number[]; }, oe = ord(3 * n * n, 0.12), of2 = ord(2 * n * n, 0.12); const id = (i: number, j: number) => ((i + n) % n) * n + ((j + n) % n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const f = 2 * id(i, j), h = (a: number, b: number) => 3 * id(a, b), v = (a: number, b: number) => 3 * id(a, b) + 1, d = 3 * id(i, j) + 2; ent.push([h(i, j), f, 1], [v(i, j + 1), f, 1], [d, f, -1], [d, f + 1, 1], [h(i + 1, j), f + 1, -1], [v(i, j), f + 1, -1]); }
			s.on((t) => {
				const mv = seg(t, e2 - 1.2, e2 + 0.2), go = seg(t, mat, mat + 1.8), cz = seg(t, comp - 0.2, comp + 1); G.position.x = -1.95 * mv; G.scale.setScalar(1 - 0.24 * mv); G.rotation.set(0.7, 0.10 * (t - s.a), 0); setGlassFade(G.children[0], 1 - go); net.at(t); net.lines.mat.opacity = 1 - go; pts.forEach((b, i) => dim(b, seg(t, c0 + 0.04 * i, c0 + 0.6 + 0.04 * i) * (1 - go))); tp.forEach((p, j) => { const x = t - t2(j); p.k = (x > 0 ? Math.exp(-Math.pow(x / (1.6 * d2), 2)) : ease(1 + x / 0.12)) * (1 - go); }); EDG.forEach((_, j) => { const on = t > t1(j) && t < t1(j) + d1 * 1.5 && go < 0.5; if (!on) for (let k = 0; k < 26; k++) he.lines.hide(j * 26 + k); else he.E[j][4] = -1e9; }); { const on = he.E.map((_, j) => t > t1(j) && t < t1(j) + d1 * 1.5 && go < 0.5); he.E.forEach((e, j) => (e[4] = on[j] ? -1e9 : 1e9)); he.at(t); }
				q2.forEach((e, k) => e.setAttribute('opacity', seg(t, t2(D2[k][1]), t2(D2[k][1]) + 0.35).toFixed(3))); q1.forEach((e, k) => e.setAttribute('opacity', seg(t, t1(D1[k][1]), t1(D1[k][1]) + 0.35).toFixed(3))); g2.setAttribute('opacity', (seg(t, e2 - 0.6, e2 + 0.3) * (1 - cz)).toFixed(3)); g1.setAttribute('opacity', (seg(t, c1 - 0.7, c1 + 0.2) * (1 - cz)).toFixed(3)); const sx = 150 * go; [g1, g2].forEach((g) => g.setAttribute('transform', `translate(${sx.toFixed(2)},0)`)); l2.q.x = X2 - 70 + sx; l2.q.y = y0 + 10.5 * Z; l1.q.x = X1 - 70 + sx; l1.q.y = y0 + 21 * Z + 40 + 3.5 * Z; l1.o = l2.o = 1 - cz;
				cv.style.opacity = String(cz); if (cz > 0) { cx.clearRect(0, 0, 1920, 1080); const z = Math.exp(key(t, [[comp - 0.2, Math.log(24)], [s.b - 0.3, Math.log(0.52)]])), ox = 960 - z * 1024 * 0.86 , oy = 540 - z * 1536 * 0.5, m = lerp(0, 1, seg(t, comp, s.b)); void m; const z0 = Math.max(2.6, z * 0.82); for (const [a0, b0, v] of ent) { const a = oe[a0], b = of2[b0]; const x = ox + z * b * 1.72, y = oy + z * a; if (x < -20 || x > 1940 || y < -20 || y > 1100) continue; cx.fillStyle = v > 0 ? '#e8b45c' : '#9585fa'; cx.fillRect(x, y, z0, z0); } } void la; void ten;
				s.orbit(0, 0, 10.4, [0, 0, 0], [0, -10]);
			});
		}
	},
	noether: {
		a: w('in 1925') - 0.6, b: w('and the whole idea') + 0.4,
		async make(s) {
			const y = w('in 1925'), em = w('emmy noether'), add = w('loops can be added'), sub = w('and subtracted'), gr = w('they form a group'), sph = w('for the sphere'), z = w('that group is zero'), tor = w('for the torus'), two = w('two copies');
			const yr = s.word('1925', { x: 960, y: 990, s: 60, c: 'var(--dim)', in: y + 0.1, out: add - 0.9, ls: 0.06 }); await who(s, 'noether', { x: 1390, y: 440, w: 500, in: em - 0.4, out: add - 0.9, size: 60 });
			const TT = s.add(ring(R, r, { ...still })), S = s.add(ball(1.2, still)); // walk on the lattice of loops: b, a + b, a + 2b, 2b - a …
			const st: [number, number, number][] = [[1, 0, s.a - 2], [1, 1, add + 0.3], [2, 1, add + 1.5], [1, 1, sub + 0.1], [1, 2, sub + 1.6], [2, 3, gr + 1]]; const L = st.map(([m, n], i) => { const g = wire((x, o) => T(0.05 + n * x, 0.1 + m * x, o), 'gold', 0.028, { segments: 240 * (m + n) }); TT.add(g); s.cue(Math.max(s.a, st[i][2]), 'pen', { d: 1 }); return g; });
			const O = [1330, 500], U = 78, g = s.draw('g', { opacity: 0 }), dots: SVGElement[] = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const d = s.draw('circle', { cx: O[0] + i * U, cy: O[1] - j * U, r: i || j ? 4.5 : 6, fill: 'var(--dim)' }, g); (d as any).ij = [i, j]; dots.push(d); } const arr = s.draw('path', { stroke: 'var(--gold)', 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' }, g), dot = s.draw('circle', { r: 11, fill: 'var(--gold)' }, g), hal = s.draw('circle', { r: 26, fill: 'var(--gold)', opacity: 0.22 }, g);
			const lbl = st.map(([m, n, a], i) => s.tex(`${m === 1 ? '' : m}\\cyc{a}${n ? `+${n === 1 ? '' : n}\\chn{b}` : ''}`, { x: 0, y: 0, s: 62, a: 'l', in: [Math.max(a, add - 0.4) + 0.15, 0.35], out: i < st.length - 1 ? [Math.max(st[i + 1][2], add - 0.4), 0.3] : [sph - 0.5, 0.5] })); st.slice(1).forEach(([m, n, a]) => s.cue(a + 0.3, 'note', { v: m + 2 * n - 2, p: 0.4 }));
			s.tex('H_1(S^2)=0', { x: 520, y: 900, s: 92, in: z - 0.1 }); s.tex('H_1(T^2)=\\Z\\oplus\\Z', { x: 1400, y: 900, s: 92, in: two - 0.3 }); s.cue(z, 'note', { v: -2 }); s.cue(two, 'chord');
			s.on((t) => {
				const p = seg(t, s.a + 0.2, y + 1.6), e = seg(t, sph - 0.8, sph + 0.7); TT.position.x = lerp(0, -1.95, p) + 3.95 * e; TT.scale.setScalar(lerp(lerp(1, 0.88, p), 0.8, e)); TT.rotation.set(0.72, 0.08 * (t - s.a) - 0.3, 0); setGlassFade(TT, seg(t, s.a - 0.2, s.a + 0.9)); S.position.x = lerp(-6.5, -2.0, e); S.scale.setScalar(0.9); S.rotation.set(0.35, 0.1 * (t - sph), 0); setGlassFade(S, e);
				yr.dx = -400 * p; L.forEach((q, i) => { const a = st[i][2], b = i < st.length - 1 ? st[i + 1][2] : 1e9; grow(q, i ? seg(t, a, a + 1) : 1); if (q.visible) dim(q, 1 - seg(t, b, b + 0.5)); }); g.setAttribute('opacity', (seg(t, add - 0.6, add + 0.6) * (1 - 1 * e)).toFixed(3));
				let x = st[0][0], q = st[0][1]; st.slice(1).forEach(([m, n, a], i) => { const f = seg(t, a, a + 0.9); x = lerp(x, m, f); q = lerp(q, n, f); void i; }); const cx = O[0] + x * U, cy = O[1] - q * U; dot.setAttribute('cx', String(cx)); dot.setAttribute('cy', String(cy)); hal.setAttribute('cx', String(cx)); hal.setAttribute('cy', String(cy)); const d = Math.hypot(cx - O[0], cy - O[1]); arr.setAttribute('d', `M${O[0]} ${O[1]}L${O[0] + ((cx - O[0]) * (d - 12)) / d} ${O[1] + ((cy - O[1]) * (d - 12)) / d}`); lbl.forEach((i) => { i.q.x = cx + 34; i.q.y = cy - 34; }); s.orbit(0, 0, 10.6, [0, 0, 0], [0, lerp(20, -40, e)]);
			}); void tor;
		}
	},
	// one line
	line: {
		a: w('and the whole idea') - 0.6, b: w('an old friend', true) + 1.9,
		make(s) {
			const li = w('fits in one line'), cy = w('the cycles'), mo = w('modulo'), bo = w('the boundaries'), sh = w("it's a short line"), ev = w('every symbol'), of = w('an old friend');
			const F = s.tex('\\p{h}{H_n}\\p{x}{(X)}\\;=\\;\\frac{\\p{k}{\\ker\\,\\partial_n}}{\\p{i}{\\im\\,\\partial_{n+1}}}', { x: 790, y: 520, s: 160, in: [li - 0.6, 2], how: 'write', tint: { k: ['var(--gold)', cy - 0.1], i: ['var(--teal)', bo - 0.2], h: ['var(--violet)', ev - 0.2], x: ['var(--blue)', ev + 0.6] } }); s.cue(li - 0.6, 'pen', { d: 2 }); s.cue(cy, 'note', { v: 0 }); s.cue(mo, 'note', { v: 2 }); s.cue(bo, 'note', { v: 4 }); [0, 1, 2, 3].forEach((k) => s.cue(ev + 0.5 * k, 'note', { v: [0, 2, 4, 5][k] })); s.cue(of + 0.6, 'chord');
			s.word('cycles', { x: 1640, y: 432, s: 52, a: 'l', it: true, c: 'var(--gold)', in: cy }); s.word('boundaries', { x: 1640, y: 608, s: 52, a: 'l', it: true, c: 'var(--teal)', in: bo });
			// a loop, and a loop with its inside
			const P = (cx: number, c: number, k: number) => { let d = ''; for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU, q = k * (1 + 0.1 * Math.sin(3 * a + 1) + 0.05 * Math.sin(2 * a)); d += `${i ? 'L' : 'M'}${(cx + 1.25 * q * Math.cos(a)).toFixed(1)} ${(c + q * Math.sin(a)).toFixed(1)}`; } return d + 'Z'; }; const g1 = s.draw('path', { d: P(1555, 438, 40), fill: 'none', stroke: 'var(--gold)', 'stroke-width': 5, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }), g2 = s.draw('path', { d: P(1555, 614, 40), fill: 'var(--teal)', 'fill-opacity': 0, stroke: 'var(--teal)', 'stroke-width': 5, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 });
			s.on((t) => { g1.setAttribute('stroke-dashoffset', (1 - seg(t, cy, cy + 1.3)).toFixed(4)); g2.setAttribute('stroke-dashoffset', (1 - seg(t, bo, bo + 1.1)).toFixed(4)); g2.setAttribute('fill-opacity', (0.35 * seg(t, bo + 0.7, bo + 1.8)).toFixed(3)); F.k = lerp(1, 1.035, lin(t, s.a, s.b)); void sh; s.orbit(0, 0, 10); });
		}
	}
};
void knead; void THREE;
