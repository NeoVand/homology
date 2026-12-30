// The short "seven or five": two lines that look the same, the taxi that turns more and more, its pieces, and the reason. One tall page, 1080 × 1920.
import { THREE, type Shot, words, seg, win, lerp, clamp, V, chain, line, pebble, by, ground, straight, Thread, toned, Wire, cornerMark, TAU, GO, TE, VI } from '../v5/kit5';
import { City, Taxi, Bird } from '../v5/city';
import { cab } from '../v5/taxi';
import { E5, corner, stairway, skyline, Painted, ov } from '../v5/road';
import { Route } from '../v5/s_04';
const w = words('x'), S0 = 1.12, END = w('single moment', true) + 3.5;
/** the middle of the picture lies a little to the left and above: YouTube's buttons are at the right and at the bottom */
const CX = 480, CY = 770, OFF: [number, number] = [CX - 540, CY - 960], D0 = 28.1, K = 4.48 / 4; /* blocks of the city are smaller than those of the drawing by S0 */
const T1 = w('the taxi drives') - 0.42, T2 = w("let's add up") - 0.30, T3 = w("being close to the bird's") - 0.45, TE_ = w('single moment', true) + 0.25;
const pair = (R: Route, t: number, S: number, o: Record<string, number>) => { /* the two lines, side by side, and the picture stays centred on both */ R.at(t, 8, S, { g: 7, vk: 1, vg: 1, ...o }); };
const GAP = 1.15;
export const shots: Record<string, Shot> = {
	hook: {
		a: 0, b: T1 + 0.02,
		make(s) {
			const R = new Route(s), five = w('five blocks long'), sev = w('one is seven') + 0.38, zo = w('how can that be') - 0.25, zd = T1 - 0.45 - zo;
			const n5 = s.tex('5', { x: 0, y: 0, s: 150, c: VI, in: [five - 0.05, 0.5], out: [zo - 0.1, 0.45] }), n7 = s.tex('7', { x: 0, y: 0, s: 150, c: GO, in: [sev - 0.05, 0.5], out: [zo - 0.1, 0.45] }), v = V();
			const L = chain([V(-2 * S0, -1.5 * S0), V(2 * S0, -1.5 * S0), V(2 * S0, 1.5 * S0)], false, { width: 1.5, halo: 11, tint: ['gold', 'teal'], order: 5, depth: false }); s.add(L.mesh);
			s.on((t) => {
				const z = E5(t, zo, zd), S = S0 * 2 ** (8 * z), c = (1 - 2 ** (-8 * z)) / (1 - 2 ** -8), of = GAP * 2 ** (8 * z), col = seg(t, five - 0.1, five + 0.5);
				/* the pair is centred at first; then we go to the middle of the lower line */ const m = 0.5 * GAP * (1 - E5(t, zo - 0.2, 1.5)); s.orbit(0, 0, D0, [-0.6 * m, 0.8 * m, 0], OFF); R.g.position.set(-c * 2 * S0, -c * 1.5 * S0, 0);
				const lk = seg(t, T1 - 0.45, T1 - 0.05); const run = 8.4 * clamp((t - 0.15) / 2.6) - 0.6; pair(R, t, S, { off: of, iv: 1 - col, tk: 1 - lk, vk: 1 - seg(z, 0.03, 0.4) , run: t > sev - 0.2 ? 9.5 * clamp((t - sev + 0.1) / 1.5) - 0.5 : run, rv: t > five - 0.2 ? 9 * clamp((t - five + 0.1) / 1.7) - 0.5 : run }); L.at(t, lk); L.mesh.visible = lk > 0.003;
				by(s, n5, v.set(-0.6 * of, 0.8 * of, 0), -62, -84); by(s, n7, v.set(0, 0, 0), 62, 92);
			});
		}
	},
	city: {
		a: T1 - 0.02, b: T2 + 0.02,
		make(s) {
			const lt = w('let it turn more often'), mo = w('the more often it turns'), cl = w('the closer it gets to the'), en = w("in the end i can't"), sh = w("so shouldn't its seven"), fi = w('slowly turn into five', true), dr = w('drives seven blocks', true), bi = w('the bird flies five'), fv = w('bird flies five', true), bu = w('but wait let it'), y = 0.028;
			const C = new City(s, { x: [-26, 58], z: [-62, 38], height: (_i, _j, r) => 0.11 + 0.20 * r, cars: 420, span: [s.a - 0.5, s.b + 0.5], avoid: () => null }), T = ov(new Taxi(s, 0.35, C.u)), BD = new Bird(s, 0.5);
			const W = [{ K: 1, P: [V(0, y), V(4, y), V(4, y, -3)], a: T1 + 0.3, b: dr + 0.75 }, { K: 1, P: stairway(1), a: lt - 0.35, b: mo - 0.35 }, { K: 2, P: stairway(2), a: mo + 0.35, b: cl + 0.35 }, { K: 4, P: stairway(4), a: cl + 1.25, b: en - 0.15 }, { K: 8, P: stairway(8), a: en + 0.60, b: en + 1.30 }].map((q) => { const L = chain(q.P, false, { width: 2.2, halo: 14, tint: q.P.slice(1).map((p, i) => (Math.abs(p.z - q.P[i].z) > 1e-6 ? 'teal' : 'gold')) as any, order: 4, depth: false }), G = new THREE.Group(), len = q.P.slice(1).map((p, i) => p.distanceTo(q.P[i])); G.add(L.mesh); s.add(G); return { ...q, L, G, len, n: len.reduce((x, z) => x + z, 0) }; });
			const L0 = chain([V(0, 0), V(4, 0), V(4, 0, -3)], false, { width: 1.5, halo: 11, tint: ['gold', 'teal'], order: 3.9, depth: false }); s.add(L0.mesh);
			const LV = (t: number) => E5(t, mo - 0.45, 0.85) + E5(t, cl + 0.30, 1.0) + E5(t, en - 0.25, 0.9);
			const ends = [V(0, 0), V(4, 0, -3)].map((q, i) => { const R = new Thread(80, { width: 1.5, halo: 12, waves: 2, depth: false }); toned(R, (i ? 'teal' : 'gold') as any); s.add(R.mesh); const b = pebble(V(), (i ? 'teal' : 'gold') as any, 0.055, 9); s.add(b); return { q, R, b }; });
			const B = line(s, () => {}, 'violet', { width: 2.2, halo: 15, depth: false, order: 6 }, 40), lamp = pebble(V(), 'ivory' as any, 0.05, 9); s.add(lamp); const R = new Route(s); R.g.rotation.x = -Math.PI / 2;
			const v = V(), prog = (t: number, q: (typeof W)[0]) => { const x = clamp((t - q.a) / (q.b - q.a)), e = 0.12; return q.n * ((x < e ? (x * x) / (2 * e) : x > 1 - e ? 1 - e - ((1 - x) * (1 - x)) / (2 * e) : x - e / 2) / (1 - e)); };
			const N = { x: CX, y: 1250, s: 200 }, od = s.live((t) => { let i = 0; W.forEach((q, k) => { if (t >= q.a - 0.25) i = k; }); return `${Math.floor(prog(t, W[i]) / W[i].K + 0.02)}`; }, { ...N, c: GO, in: [s.a + 0.5, 0.5], out: [sh + 0.75, 0.3] }), n5 = s.tex('5', { ...N, x: CX + 170, c: VI, in: [fv - 0.35, 0.5], out: [bu - 0.1, 0.5] }), q75 = s.tex(`\\textcolor{${GO}}{7}\\p{a}{{}\\to\\textcolor{${VI}}{5}}\\p{q}{\\,?}`, { x: CX, y: 1250, s: 200, in: [sh + 0.45, 0.3], parts: { a: fi - 0.85, q: fi - 0.25 } }); for (const q of [od, n5]) ground(q, 90, 46);
			const f0 = bi - 0.1, f1 = fv + 0.45, H = 0.36;
			s.on((t) => {
				const L = LV(t), S = 2 ** L, k = seg(t, s.a, s.a + 0.7), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), fin = seg(t, en - 0.1, en + 1.3), tilt = win(t, s.a, bu - 0.6, 2.0, 1.8), el = lerp(lerp(89.95, 86, seg(t, bu, mo)), 74, tilt); s.orbit(0, el, 25.09 * S, [2 * S, 0, -1.5 * S], OFF); s.cam.near = 1; s.cam.far = 500; s.cam.updateProjectionMatrix();
				C.u.F.value.set(Math.min(11 * S, 34), Math.min(24 * S, 58)); C.u.mid.value.set(2 * S, 0, -1.5 * S); C.at(t, { k: k * end * (1 - fin), dim: 0.12 }); R.g.position.set(2 * S, y, -1.5 * S); R.g.visible = t > en + 1.3; R.g.scale.setScalar(S); R.at(t, 5 + 3 * E5(t, en + 1.45, 1.5), 1, { k: seg(t, en + 1.35, en + 1.65) * end, g: 7, vk: 0 });
				const l0 = 1 - seg(t, W[0].a - 0.1, W[0].a + 1.0); L0.at(t, l0); L0.mesh.visible = l0 > 0.003;
				let cur = 0; W.forEach((q, i) => { if (t >= q.a - 0.05) cur = i; }); W.forEach((q, i) => { const d = prog(t, q), nx = W[i + 1], off = i === 0 ? 1 - seg(t, bu - 0.2, bu + 0.4) : nx ? 1 - seg(t, nx.a - 0.55, nx.a - 0.05) : 1 - seg(t, en + 1.35, en + 1.65); let r = d - (i < 4 && d < q.n - 0.01 ? 0.1 * clamp(q.n - d) : 0); q.len.forEach((l, j) => { q.L.p1[j] = clamp(r / l); r -= l; }); q.L.set(); q.G.scale.set(S / q.K, 1, S / q.K); q.L.at(t, 1.12 * (t >= q.a ? 1 : 0) * off * end); q.L.mesh.visible = t >= q.a && off > 0.003; });
				const q = W[cur], d = prog(t, q), a = corner(q.P, q.len, d, 0.2, v), nx = W[cur + 1], on = seg(t, q.a - 0.3, q.a) * (cur < 4 ? 1 : 0) * (cur === 0 ? 1 - seg(t, bu - 0.2, bu + 0.3) : nx ? seg(nx.a - t, 0.6, 0.95) : 1); T.g.position.set(v.x, 0, v.z); T.g.rotation.y = a; T.g.scale.setScalar(0.35 * Math.max(1e-3, on)); T.g.visible = on > 0.003; lamp.position.set(v.x, y, v.z); const lk = cur === 4 && t > q.a && t < q.b + 0.3 ? 1 - seg(t, q.b, q.b + 0.3) : 0; lamp.fade(lk); lamp.scale.setScalar(Math.max(1e-3, lk * S));
				ends.forEach(({ q: p, R, b }, i) => { const r = 0.2 * S; R.lay((x, o) => o.set(p.x * S + r * Math.cos(x * TAU), y, p.z * S + r * Math.sin(x * TAU))); R.at(t, 1, 0.95 * k * end); const m = i ? 1 - seg(clamp(1 - (4 * S - v.x + 3 * S + v.z) / (1.2 * q.K)), 0, 1) * on : 1 - on * clamp(1 - Math.hypot(v.x, v.z) / 0.5); b.position.set(p.x * S, y + 0.5 * clamp(S - 1), p.z * S); b.fade(m * k * end); b.scale.setScalar(Math.max(1e-3, m * S)); });
				/* the bird: once over the first way; its line comes back when it is spoken of */ const x = (t - f0) / (f1 - f0), one = t < lt; if (one) { BD.g.position.set(4 * x, H, -3 * x); BD.g.rotation.set(0, Math.atan2(3, 4), 0); } BD.at(2.1 * (t - f0), 0.8, one && x > -0.6 && x < 1.8 ? 1 : 0);
				const b1 = 1 - seg(t, bu - 0.2, bu + 0.4), bk = one ? clamp(x) : seg(t, cl + 0.1, cl + 1.3); B.lay(straight(V(0, y), V(4 * S, y, -3 * S))); B.at(t, bk, 1.05 * end * (one ? b1 : 1)); B.mesh.visible = bk > 0.003 && (!one || b1 > 0.003); od.q.x = CX - 170 * win(t, s.a - 1, bu + 0.1, 0.1, 0.5); od.o = q75.o = n5.o = end; q75.dx = 268 * (1 - E5(t, fi - 1.25, 0.75));
			});
		}
	},
	pieces: {
		a: T2 - 0.02, b: T3 + 0.02,
		make(s) {
			const ac = w('take all the pieces that go across'), dr = w('and let them drop'), ex4 = w('they make exactly four'), ups = w('and all the pieces that go up'), ex3 = w('make exactly three'), cut = w('you can cut them'), sum = w("and their sum doesn't"), G0 = 0.34, v = V(); void ac;
			const R = new Route(s), e0 = pebble(V(-2 * S0, -1.5 * S0), 'gold', 0.085, 8), e1 = pebble(V(2 * S0, 1.5 * S0), 'teal', 0.085, 8); s.add(e0, e1);
			const l4 = s.tex('4', { x: 0, y: 0, s: 100, c: GO, in: [ex4 + 0.6, 0.6] }), l3 = s.tex('3', { x: 0, y: 0, s: 100, c: TE, in: [ex3 + 0.3, 0.6] }), F = s.tex(`\\textcolor{${GO}}{4}+\\textcolor{${TE}}{3}=7`, { x: CX, y: 1330, s: 132, in: [sum - 0.1, 0.7] });
			const n8 = 8, gA = Array.from({ length: n8 }, (_, i) => [V(-2 + i / 2, -1.5 + (3 * i) / 8), V(-1.5 + i / 2, -1.5 + (3 * i) / 8)]), gU = Array.from({ length: n8 }, (_, i) => [V(-1.5 + i / 2, -1.5 + (3 * i) / 8), V(-1.5 + i / 2, -1.5 + (3 * (i + 1)) / 8)]), PC = [...gA, ...gU].flat(), W = new Wire(PC, Array.from({ length: 16 }, (_, i) => [2 * i, 2 * i + 1] as [number, number]), { width: 2.4, halo: 14, tint: Array.from({ length: 16 }, (_, i) => (i < 8 ? 'gold' : 'teal')) as any, order: 5, depth: false }), Q = PC.map(() => V()); s.add(W.mesh);
			/* a light walks along what has been laid side by side */ const g4 = w('the taxi has to get'), wa = pebble(V(), 'gold', 0.07, 8), wb = pebble(V(), 'teal', 0.07, 8); s.add(wa, wb); const TK: { x: number; ax: number; l: number }[] = []; for (const ax of [0, 1]) for (let i = 0; i <= 64; i++) TK.push({ x: i / 64, ax, l: i % 8 === 0 ? 0 : i % 4 === 0 ? 1 : i % 2 === 0 ? 2 : 3 }); const M = new Wire(TK.flatMap(() => [V(), V()]), TK.map((_, i) => [2 * i, 2 * i + 1] as [number, number]), { width: 1.0, halo: 4, tint: TK.map((q) => (q.ax ? 'teal' : 'gold')) as any, order: 5.1, depth: false }); s.add(M.mesh);
			s.on((t) => {
				const L = 3 + 3 * E5(t, cut + 0.1, 3.0), z = seg(t, s.a, s.a + 0.6), end = 1 - seg(t, s.b - 0.55, s.b - 0.05), side = E5(t, ups - 0.8, 1.6), dn = E5(t, dr - 0.3, 1.5); s.orbit(lerp(-2.5, 2.5, lerp(0, 1, (t - s.a) / (s.b - s.a))), 0, D0, [0, 0, 0], [OFF[0] - 28 * side, OFF[1] - 40 * dn]);
				const fall = seg(t, dr - 0.2, dr + 0.5); R.at(t, L, S0, { k: z * end, g: 7, gd: 1, vk: 1 - 0.6 * fall, vg: 1, tk: 1 - 0.6 * fall }); [e0, e1].forEach((e) => { e.fade(z * end); });
				for (let i = 0; i < 16; i++) { const A = i < 8, j = i % 8, t0 = A ? dr - 0.1 + 0.16 * j : ups + 0.25 + 0.13 * j, x = clamp((t - t0) / 1.25), e = x * x * (3 - 2 * x); for (const k of [2 * i, 2 * i + 1]) { Q[k].copy(PC[k]); if (A) Q[k].y = lerp(PC[k].y, -1.5 - G0, e); else Q[k].x = lerp(PC[k].x, 2 + G0, e); Q[k].multiplyScalar(S0); } W.k[i] = seg(t, t0 - 0.35, t0); } W.set(Q); W.at(t, end); W.mesh.visible = t > dr - 0.6;
				M.set(TK.flatMap((q) => { const yy = -1.5 - G0, h = 0.055; return q.ax ? [V((2 + G0 - h) * S0, (-1.5 + 3 * q.x) * S0), V((2 + G0 + h) * S0, (-1.5 + 3 * q.x) * S0)] : [V((-2 + 4 * q.x) * S0, (yy - h) * S0), V((-2 + 4 * q.x) * S0, (yy + h) * S0)]; })); TK.forEach((q, i) => (M.k[i] = (q.l === 0 ? (q.ax ? seg(t, ex3 - 0.4 + q.x * 0.4, ex3 + 0.1 + q.x * 0.4) : seg(t, ex4 - 0.7 + 0.6 * q.x, ex4 - 0.2 + 0.6 * q.x)) : seg(L, 2.3 + q.l, 2.95 + q.l) * seg(t, cut, cut + 0.1)) * 0.9)); M.set(); M.at(t, end);
				{ const xa = E5(t, g4, 2.4), xb = E5(t, ex3 + 0.35, 1.7); wa.position.set((-2 + 4 * xa) * S0, (-1.5 - G0) * S0, 0); wb.position.set((2 + G0) * S0, (-1.5 + 3 * xb) * S0, 0); const ka = win(t, g4 - 0.3, g4 + 2.5, 0.4, 0.4), kb = win(t, ex3 + 0.05, ex3 + 2.1, 0.4, 0.4); [[wa, ka], [wb, kb]].forEach(([p, k]: any) => { p.fade(k); p.scale.setScalar(Math.max(1e-3, k)); p.visible = k > 0.003; }); }
				by(s, l4, v.set(0, (-1.5 - G0) * S0, 0), 0, 82); by(s, l3, v.set((2 + G0) * S0, 0, 0), 50, 0); l4.o = l3.o = F.o = end;
			});
		}
	},
	reason: {
		a: T3 - 0.02, b: END,
		async make(s) {
			const bc = w("being close to the bird's"), sh = w('to be as short'), go = w('you have to go the way'), nv = w('and the taxi never does'), y = 0.03;
			const P0 = stairway(1, y), len = P0.slice(1).map((p, i) => p.distanceTo(P0[i])), v = V(), ez = (x: number, e = 0.12) => { x = clamp(x); return (x < e ? (x * x) / (2 * e) : x > 1 - e ? 1 - e - ((1 - x) * (1 - x)) / (2 * e) : x - e / 2) / (1 - e); };
			const D = (t: number) => (t < sh - 0.6 ? 7 : 2.25 + 0.75 * ez((t - sh + 0.3) / 2.2, 0.3) + 3.3 * ez((t - nv - 0.1) / (TE_ + 0.5 - nv), 0.2)), pos = V();
			const C = new City(s, { x: [-15, 19], z: [-25, 12], height: (i, j, q) => ((i === 0 && j === 0) || (i === 2 && j === -1) ? 0 : skyline(i, j, q)), cars: 90, span: [s.a - 0.5, s.b + 0.5], avoid: (t) => { corner(P0, len, D(t), 0.2, pos); return [pos.x, pos.z]; } }), T = ov(await cab(s, 0.27)), B = new Bird(s, 0.34); T.u.F.value.set(9, 22); T.u.mid.value.set(2, 0, -1.5);
			const LL = chain(P0, false, { width: 2.4, halo: 15, tint: P0.slice(1).map((p, i) => (Math.abs(p.z - P0[i].z) > 1e-6 ? 'teal' : 'gold')) as any, order: 4, depth: false }); s.add(LL.mesh);
			const e0 = pebble(V(0, y), 'gold', 0.055, 9), e1 = pebble(V(4, y, -3), 'teal', 0.055, 9); s.add(e0, e1); const LN = line(s, () => {}, 'violet', { width: 2.2, halo: 15, depth: false, order: 5 }, 40), H = 0.36, X = V(2, 0.012, -1), A2 = [GO, TE, VI].map((c, i) => new Painted(s, c, 0.05, i === 2 ? 6 : 0.4, i === 2)); A2.forEach((a) => a.g.position.copy(X)); A2[1].g.rotation.y = Math.PI / 2; A2[2].g.rotation.y = Math.atan2(3, 4); A2[2].g.position.y = 0.34;
			/* and the two lines from the beginning */ const R = new Route(s), G = new THREE.Group(); s.add(G); G.add(R.g); cornerMark(s, TE_ + 0.55, 190, 730, 1270, 2);
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.7), end = 1 - seg(t, TE_, TE_ + 0.6), lo = E5(t, sh - 1.5, 2.6), city = t < TE_ + 0.62, fw = seg(t, nv + 0.4, TE_ + 0.6);
				if (city) { s.orbit(lerp(-7, -33, lo) + 1.5 * Math.sin(0.3 * (t - s.a)), lerp(66, 40, lo), lerp(22.5, 7.0, lo), [lerp(2, 2.30 + 0.3 * fw, lo), 0, lerp(-1.5, -1.25 - 0.35 * fw, lo)], [OFF[0], lerp(OFF[1], -120, lo)]); s.cam.near = 0.05; }
				else { const m = 0.5 * GAP; s.orbit(0, 0, D0, [-0.6 * m, 0.8 * m, 0], OFF); s.cam.near = 0.05; } s.cam.updateProjectionMatrix();
				C.u.mid.value.set(2, 0, -1.5); C.at(t, { k: k * end, dim: 0.2 * (1 - lo) });
				const d = D(t), a = corner(P0, len, d, 0.2, v); T.g.position.set(v.x, 0, v.z); T.g.rotation.y = a; T.u.k.value = k * end; const j = seg(t, sh - 1.3, sh - 0.9) * (1 - seg(t, sh - 0.6, sh - 0.3)); T.g.scale.setScalar(0.27 * (1 - 0.999 * j)); T.g.visible = city; T.pose(d / 0.27, 0, 0, (d - D(t - 1 / 60)) / 0.27);
				const kk = (1 - lo) * k * end; LL.at(t, 1.05 * kk); LL.mesh.visible = kk > 0.003 && city; e0.fade(kk); e1.fade(kk * 0); 
				const h1 = seg(t, sh + 0.5, sh + 1.4), h3 = seg(t, go + 0.1, go + 1.3), low = 1 - 0.45 * seg(t, go, go + 0.8) * (1 - seg(t, nv, nv + 0.5)); A2[0].at(t, 0.92 * h1, end * low); A2[1].at(t, 0.92 * h1, end * low); A2[2].at(t, 1.45 * h3, end * (1 - 0.35 * seg(t, nv + 0.3, nv + 1.2)));
				const x1 = (t - bc + 0.15) / 2.3, x2 = (t - go - 0.2) / 3.4, one = t < sh - 0.2, x = one ? x1 : 0.05 + 0.75 * x2, on = one ? (x1 > -0.4 && x1 < 1.35 ? 1 : 0) : x2 > -0.5 && x2 < 1.7 ? 1 : 0; B.g.position.set(4 * x, H + (one ? 0 : 0.16), -3 * x); B.g.rotation.set(0, Math.atan2(3, 4), 0); B.at(2.1 * (t - bc), 0.75, on * end * k); LN.lay(straight(V(0, H), V(4, H, -3))); LN.at(t, clamp(x1), 1.05 * kk * (x1 > 0 ? 1 : 0)); LN.mesh.visible = x1 > 0 && kk > 0.003;
				const rk = seg(t, TE_ + 0.66, TE_ + 1.3); R.g.visible = rk > 0.003; pair(R, t, S0, { off: GAP, iv: 1, k: rk }); void win; void ground; void GO;
			});
		}
	}
};
export { K };
