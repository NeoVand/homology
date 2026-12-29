// fewer tiles, more tiles: who is closest to Descartes depends on how closely you look. All numbers and all neighbours are computed (series/ep05/scales.py)
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, Wire, by, line, straight, pebble, GO, VI } from './kit5';
import { Pic, Faces, SC, NS, FACE, plan } from './pic';
const c = words('scale'), cl = words('cloud'), NAME: Record<string, [string, string]> = { descartes: ['René Descartes', '1596 – 1650'], tait: ['Peter Guthrie Tait', '1831 – 1901'], vietoris: ['Leopold Vietoris', '1891 – 2002'] };
const near = NS.map((n: number) => (SC.near as any)[n][0][0] as string), last = (k: string) => k[0].toUpperCase() + k.slice(1);
export const shots: Record<string, Shot> = {
	// the number itself grows with the number of tiles
	tiles: {
		a: c("now i'd like to try") - 0.4, b: c("so let's start with a single") - 0.35,
		async make(s) {
			const no = c('nobody told us'), tw = c('twenty eight by'), fe = c('fewer of them'), lo = c('or a lot more'), fi = c('the number itself'), fo = c('with four times as many'), fs = c('there are four times'), gr = c('so it grows'), no2 = c('and that says nothing'), X = 3.35, H = 1.55, y = 0.35, A = await Pic.make(0, 2 * H), B = await Pic.make(1, 2 * H); s.add(A.m, B.m); A.m.position.set(-X, y, 0); B.m.position.set(X, y, 0);
			const lv = plan([[0, 28], [fe - 0.1, 14], [fe + 0.35, 7], [lo - 0.05, 14], [lo + 0.25, 28], [lo + 0.55, 56], [lo + 0.85, 112], [fi - 0.7, 28], [fo + 0.35, 56], [gr - 0.1, 112]], 0.28), rows = ([[28, fi - 0.1, fi + 0.2], [56, fo + 0.2, fs + 0.9], [112, gr - 0.2, gr + 0.4]] as const).map(([n, t0, t1], i) => s.tex(`\\p{a}{${n < 100 ? '\\phantom{0}' : ''}${n}\\times ${n}${n < 100 ? '\\phantom{0}' : ''}}\\qquad\\p{b}{\\textcolor{${GO}}{${['\\phantom{0}5.00', '11.25', '24.34'][i]}}}`, { x: 960, y: 410 + 100 * i, s: 56, in: [t0, 0.1], parts: { a: [t0, 0.5], b: [t1, 0.6] } }));
			const n0 = s.live((t) => { const [a, b, m] = lv(t), n = m > 0.5 ? b : a; return `${n}\\times ${n}`; }, { x: 960, y: 500, s: 84, in: [tw - 0.2, 0.7], out: [fi - 0.55, 0.35] }), fr = [-1, 1].map((g) => { const h = H / 28, x = g * X + (10 - 13.5) * 2 * h, z = y + (13.5 - 18) * 2 * h, W = new Wire([V(x - h, z - h, 0.03), V(x + h, z - h, 0.03), V(x + h, z + h, 0.03), V(x - h, z + h, 0.03)], [[0, 1], [1, 2], [2, 3], [3, 0]], { width: 2.4, halo: 13, tint: 'gold', order: 6 }); s.add(W.mesh); return W; });
			s.on((t) => { s.orbit(lerp(-5, 5, seg(t, s.a - 2, s.b + 2)), lerp(4, 1, seg(t, s.a, s.b)), 14, [0, 0, 0], [0, 0]); [A, B].forEach((P, i) => P.scale(...lv(t)).at(t, seg(t, s.a + 0.15 * i, s.a + 0.8 + 0.15 * i))); const k = win(t, fo - 0.1, gr - 0.1, 0.4, 0.4); fr.forEach((W) => { W.at(t, 1.2 * k); W.mesh.visible = k > 0.003; }); void no; void n0; void rows; void no2; });
		}
	},
	// one tile each: everybody is a shade of gray, and Tait is closest
	one: {
		a: c("so let's start with a single") - 0.4, b: c("so let's go the other way") - 0.35,
		async make(s) {
			const si = c('a single tile'), sh = c('just one shade'), cd = c('and now the closest one'), pe = c('is peter tait'), ba = c("he's bald and"), av = c('except their average'), lk = c('look too coarsely'), W = await Faces.make(2), A = await Pic.make(0, 3.7, 4), B = await Pic.make(2, 3.7, 4), xx = 2.35, yy = 0.42, iD = W.keys.indexOf('descartes'), iT = W.keys.indexOf('tait'); s.add(W.m, A.m, B.m);
			const D = 0.86, pos = (i: number) => V(((i % 12) - 5.5) * D, (2.5 - Math.floor(i / 12)) * D, 0), lv = plan([[0, 28], [si - 0.15, 14], [si + 0.25, 7], [si + 0.65, 4], [si + 1.05, 2], [si + 1.45, 1]], 0.34), T0 = pe - 0.05, op = ba - 0.75, big = plan([[0, 1], [op, 2], [op + 0.12, 4], [op + 0.24, 7], [op + 0.36, 14], [op + 0.48, 28], [op + 0.6, 56], [op + 0.72, 112], [op + 0.84, 448], [av + 0.0, 112], [av + 0.1, 56], [av + 0.2, 28], [av + 0.3, 14], [av + 0.4, 7], [av + 0.5, 4], [av + 0.6, 2], [av + 0.7, 1]], 0.16);
			const nm = (['descartes', 'tait'] as const).map((k) => [s.word(NAME[k][0], { x: 0, y: 0, s: 48, in: pe + 0.55, out: [av - 0.1, 0.5] }), s.word(NAME[k][1], { x: 0, y: 0, s: 33, c: '#c9a869', in: pe + 0.7, out: [av - 0.1, 0.5] })]), ng = [SC.one.descartes, SC.one.tait].map((v) => s.tex((+v).toFixed(2), { x: 0, y: 0, s: 62, c: GO, in: [av + 0.95, 0.5], out: [lk - 0.35, 0.4] }));
			s.on((t) => {
				s.orbit(lerp(-4, 4, seg(t, s.a - 2, s.b + 2)), lerp(3, 1, seg(t, s.a, s.b)), 14, [0, 0, 0], [0, 0]); const fly = seg(t, T0, T0 + 1.1) * (1 - seg(t, lk - 0.4, lk + 0.7)), wl = seg(t, s.a, s.a + 0.7), ex = lerp(1.06, 2.5, seg(t, si + 0.4, si + 2.2)); W.scale(...lv(t)); W.u.G.value = ex; const dm = seg(t, cd, cd + 0.8) * (1 - seg(t, lk - 0.5, lk + 0.5)), gone = 1 - fly;
				W.keys.forEach((_, i) => { const p = pos(i), own = i === iD || i === iT, d = (i % 12) + Math.floor(i / 12); W.set(i, p.x, p.y, 0, 0.74, own && fly > 0.001 ? 0 : seg(wl, 0.03 * d, 0.03 * d + 0.45) * (own ? 1 : lerp(1, gone, 1)), (i === iD ? seg(t, cd + 0.1, cd + 0.6) : i === iT ? seg(t, pe - 0.55, pe - 0.1) : 0) * 1.3 * (t < lk ? 1 : 0), own ? 0 : 0.8 * dm); }); W.done(t);
				[A, B].forEach((P, i) => { const p = pos(i ? iT : iD).lerp(V(i ? xx : -xx, yy, 0), fly); P.m.position.set(p.x, p.y, 0.02); P.m.scale.setScalar(lerp(0.74 / 3.7, 1, fly)); const [a, b, m] = big(t); P.scale(a, b, m); P.u.G.value = lerp(2.5, 1.06, seg(t, op + 0.1, op + 0.7) * (1 - seg(t, av + 0.1, av + 0.8))); P.u.L.value = 0.5 * (1 - seg(t, op, op + 0.6)) * fly; P.at(t, fly > 0.001 ? 1 : 0); by(s, nm[i][0], V(i ? xx : -xx, yy - 1.85, 0), 0, 52); by(s, nm[i][1], V(i ? xx : -xx, yy - 1.85, 0), 0, 100); by(s, ng[i], V(i ? xx : -xx, yy - 1.85, 0), 0, 62); }); void sh;
			});
		}
	},
	// two hundred thousand tiles: every scratch of the engraving counts, and now it is Vietoris
	fine: {
		a: c("so let's go the other way") - 0.4, b: c('look too closely') - 0.35,
		async make(s) {
			const tk = c('and take two hundred'), so = c('so fine that every'), li = c('single line of'), nw = c("and now it's leopold"), le = c('leopold vietoris'), wa = c("we aren't comparing"), sc = c("we're comparing scratches"), A = await Pic.make(0, 3.9), B = await Pic.make(5, 3.7), xx = 2.35, yy = 0.42; s.add(A.m, B.m);
			const P: [number, number][] = [[0, 28], [tk - 0.5, 56], [tk + 0.2, 112], [tk + 0.9, 224], [tk + 1.6, 448]], lv = plan(P, 0.45); P.forEach(([t0, n], i) => s.tex(`${n}\\times ${n}=${(n * n).toLocaleString('en-US').replace(',', '\\,')}`, { x: 960, y: 960, s: 66, in: [i ? t0 + 0.08 : s.a + 0.3, i ? 0.25 : 0.6], out: [i < 4 ? P[i + 1][0] - 0.08 : nw - 0.45, 0.25] }));
			const nm = (['descartes', 'vietoris'] as const).map((k, i) => [s.word(NAME[k][0], { x: 0, y: 0, s: 48, in: i ? le - 0.1 : nw + 0.3 }), s.word(NAME[k][1], { x: 0, y: 0, s: 33, c: '#c9a869', in: i ? le + 0.1 : nw + 0.5 })]);
			s.on((t) => {
				s.orbit(lerp(-4, 4, seg(t, s.a - 2, s.b + 2)), lerp(3, 1, seg(t, s.a, s.b)), 14, [0, 0, 0], [0, 0]); const x = seg(t, nw - 0.4, nw + 0.7), dive = seg(t, so - 0.2, li + 1.0) * (1 - seg(t, nw - 0.75, nw + 0.25)), sr = seg(t, sc - 1.5, sc + 1.2); A.m.position.set(-xx * x, lerp(0.38, yy, x), 0); A.m.scale.setScalar(lerp(1, 3.7 / 3.9, x)); A.scale(...lv(t)); A.at(t, seg(t, s.a, s.a + 0.7)); const z = Math.exp(Math.log(8.5) * Math.max(dive, sr)); if (sr > 0) A.look(lerp(0.5, 0.26, seg(z, 1, 4)), lerp(0.5, 0.52, seg(z, 1, 4)), z); else A.look(lerp(0.5, 0.605, seg(z, 1, 4)), lerp(0.5, 0.305, seg(z, 1, 4)), z);
				const kb = seg(t, le - 0.35, le + 0.45); B.m.position.set(xx, yy, 0); B.scale(448); B.look(lerp(0.5, 0.50, seg(z, 1, 4)), lerp(0.5, 0.17, seg(z, 1, 4)), sr > 0 ? z : 1); B.at(t, kb); [-xx, xx].forEach((q, i) => { by(s, nm[i][0], V(q, yy - 1.85, 0), 0, 52); by(s, nm[i][1], V(q, yy - 1.85, 0), 0, 100); }); void wa;
			});
		}
	},
	// too close, too far, and in between; and a scale to choose from
	between: {
		a: c('look too closely') - 0.4, b: c("then don't choose") - 0.35,
		async make(s) {
			const nb = c('and nobody looks like'), so = c('somewhere in between'), see = c('the numbers see'), hw = c('so how closely'), kn = c('if you know what'), ch = c('you can choose but'), wh = c("but what if you don't"), F = [0, 1, 2, 3, 4, 5], P = await Promise.all(F.map((i) => Pic.make(i, 2.12))), dx = 2.42, y1 = 1.55, y2 = -0.85, at = F.map((i) => V(((i % 3) - 1) * dx, i < 3 ? y1 : y2, 0)), spot: [number, number][] = [[0.26, 0.52], [0.72, 0.62], [0.42, 0.58], [0.5, 0.16], [0.24, 0.62], [0.52, 0.17]]; P.forEach((p, i) => { s.add(p.m); p.m.position.copy(at[i]); });
			/* the ten scales as a row of numbers; a light stands where we are looking */ const u = 0.93, yb = -2.52, bx = (i: number) => (i - 4.5) * u, lt = pebble(V(), 'gold', 0.085, 8), rail = line(s, straight(V(bx(0), yb), V(bx(9), yb)), 'blue', { width: 1.5, halo: 9, order: 2 }, 80); s.add(lt); const nn = NS.map((n: number, i: number) => s.tex(`${n}`, { x: 0, y: 0, s: 40, in: [hw - 0.25 + 0.07 * i, 0.4] }));
			const gold = [0, 0, 0, 0, 0, 0], w: [number, number][] = [[0, 448], [so, 224], [so + 0.45, 112], [so + 0.9, 56], [so + 1.35, 28], [hw + 0.45, 56], [hw + 0.95, 112], [hw + 1.45, 224], [kn - 0.4, 112], [kn + 0.1, 56], [ch - 0.5, 28], [wh, 14], [wh + 0.45, 7], [wh + 0.85, 4], [wh + 1.2, 2]], lv = plan(w, 0.36), step = (t: number) => { const [a, b, m] = lv(t); return lerp(NS.indexOf(a), NS.indexOf(b), m); };
			s.on((t) => {
				s.orbit(lerp(-4, 4, seg(t, s.a - 2, s.b + 2)), lerp(3, 1, seg(t, s.a, s.b)), 14, [0, 0, 0], [0, 0]); const L = lv(t), z = Math.exp(Math.log(9) * (1 - seg(t, so - 0.7, so + 1.5))), nr = near[NS.indexOf(L[2] > 0.5 ? L[1] : L[0])], on = seg(t, so + 1.3, so + 1.9);
				P.forEach((p, i) => { const q = seg(z, 1, 4); p.look(lerp(0.5, spot[i][0], q), lerp(0.5, spot[i][1], q), z); p.scale(...L); p.at(t, seg(t, s.a + 0.09 * i, s.a + 0.6 + 0.09 * i)); const h = i === 0 ? 0.45 : gold[i]; p.u.L.value = on * h; });
				for (let i = 1; i < 6; i++) { const [a, b, m] = L; gold[i] = 1.15 * ((near[NS.indexOf(a)] === FACE[i] ? 1 - m : 0) + (near[NS.indexOf(b)] === FACE[i] ? m : 0)); } void nr;
				const kr = seg(t, hw - 0.3, hw + 0.5); rail.at(t, 1, 0.8 * kr); lt.position.set(bx(step(t)), yb, 0.02); lt.fade(kr); lt.scale.setScalar(Math.max(1e-3, kr) * (1 + 0.08 * Math.sin(3 * t))); nn.forEach((it: any, i: number) => by(s, it, V(bx(i), yb, 0), 0, 42)); void nb; void see;
			});
		}
	},
	// all scales, one after the other: who stays?
	keep: {
		a: c("then don't choose") - 0.4, b: cl("here's a cloud of points") - 0.35,
		async make(s) {
			const go = c('go through all the scales'), ey = c('and keep an eye'), lk = c('look the neighbors'), lb = c('but leibniz stays'), fr = c('for four scales'), be = c("that's the best idea"), u = 1.0, x = (i: number) => (i - 4.5) * u, yD = 1.72, yN = -0.08, z = 0.88, A = await Promise.all(NS.map((n: number) => Pic.make(0, z))), B = await Promise.all(NS.map((n: number, i: number) => Pic.make(FACE.indexOf(near[i]), z)));
			NS.forEach((n: number, i: number) => { A[i].scale(n); B[i].scale(n); A[i].m.position.set(x(i), yD, 0); B[i].m.position.set(x(i), yN, 0); s.add(A[i].m, B[i].m); const g = [2.5, 1.9, 1.4][i]; if (g) { A[i].u.G.value = g; B[i].u.G.value = g; } });
			const T = (i: number) => go + 0.1 + ((ey + 1.3 - go) * i) / 9, nn = NS.map((n: number, i: number) => s.tex(`${n}`, { x: 0, y: 0, s: 42, in: [s.a + 0.2 * i + 0.15, 0.4] })), nm = NS.map((_: number, i: number) => s.word(last(near[i]), { x: 0, y: 0, s: 33, in: [T(i) + 0.3, 0.4] }));
			/* one bar for every neighbour, exactly as long as it stays */ const R: [number, number][] = []; near.forEach((k: string, i: number) => { if (R.length && near[R[R.length - 1][0]] === k) R[R.length - 1][1] = i; else R.push([i, i]); }); const yb = -1.50, bar = new Wire(R.flatMap(([a, b]) => [V(x(a) - 0.40, yb), V(x(b) + 0.40, yb)]), R.map((_, i) => [2 * i, 2 * i + 1] as [number, number]), { width: 4.6, halo: 15, tint: R.map(([a, b]) => (b - a > 2 ? 'gold' : 'rose')), order: 3 }); s.add(bar.mesh); const four = s.tex('4', { x: 0, y: 0, s: 78, c: GO, in: [fr + 0.1, 0.6] }), iL = R.findIndex(([a, b]) => b - a > 2);
			s.on((t) => {
				s.orbit(lerp(-4, 4, seg(t, s.a - 2, s.b + 2)), lerp(3, 1, seg(t, s.a, s.b)), 14, [0, 0, 0], [0, 0]); const l1 = seg(t, lb, lb + 0.7);
				NS.forEach((_: number, i: number) => { const t0 = s.a + 0.2 * i, k = seg(t, t0, t0 + 0.55), own = i >= R[iL][0] && i <= R[iL][1], bl = 0.55 * Math.exp(-(((t - lk - 0.24 * i) / 0.22) ** 2)); A[i].at(t, k); B[i].at(t, seg(t, T(i) + 0.05, T(i) + 0.6)); A[i].u.L.value = 0; B[i].u.L.value = own ? 0.9 * l1 + bl : bl; const d = own ? 1 : lerp(1, 0.38, l1); B[i].u.k.value *= d; nm[i].o = d; by(s, nn[i], V(x(i), (yD + yN) / 2, 0)); by(s, nm[i], V(x(i), yN - z / 2, 0), 0, 34); });
				R.forEach(([a, b], j) => { bar.p1[j] = clamp((t - T(a) - 0.3) / Math.max(0.4, T(b) - T(a) + 0.4)); bar.k[j] = j === iL ? 1 + 0.35 * l1 : lerp(0.95, 0.5, l1); }); bar.set(); bar.at(t, 1); by(s, four, V((x(R[iL][0]) + x(R[iL][1])) / 2, yb, 0), 0, 62); void be;
			});
		}
	}
};
void VI; void key;
