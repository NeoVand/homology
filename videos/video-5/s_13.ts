// one meter more: a rope around the Earth, a cat, a football
import { THREE, type Shot, type Stage, words, seg, win, lerp, key, clamp, V, chain, line, by, pebble, Wire, Thread, toned, GO, TE, VI, RO, TAU } from './kit5';
import { Earth, Meadow, Cat, Football, picture } from './globe';
import { Rope } from './crane';
const w = words('earth'), GAP = 1.5915, RR = 0.125;
const d0 = w("you wouldn't even") - 1.0, tx = d0 + 1.95, cat0 = w('so a cat could'), foot = w('and if you do'), again = w("it's sixteen centimeters again"), more = w('one meter more around'), always = w('always means the same'), cancel = w('the earth just cancels'), last = words('radian')('now pick up the') - 0.35;
/** where the football lies, and where the camera is on the meadow: the same for both scenes, so one runs on into the other */
const BP = V(12, 0, 10), eye = (s: Stage, t: number) => {
	const dn = clamp((t - tx) / 1.75), q = 1 - (1 - dn) ** 3, go = seg(t, foot - 0.75, foot + 1.15), z = (p: number, r: number, x: number) => p * (r / p) ** x, el = lerp(lerp(89, 7.2, q), 25, go) + 0.35 * Math.sin(0.4 * t) * q * (1 - go), az = lerp(lerp(0, -40, seg(dn, 0.12, 1)) + 0.45 * (t - tx - 1.7) * (t > tx + 1.7 ? 1 : 0) * (1 - go), 13 - 0.5 * (t - foot), go), dist = z(z(64, 11, q), 16.4, go);
	s.orbit(az, el, dist, [lerp(lerp(0, 0.15, q), BP.x + 2.95, go), lerp(lerp(GAP + RR, 1.02, q), 1.15, go), lerp(0, BP.z, go)]);
};
const cloudy = (t: number) => key(t, [[tx, 0.85], [w('all the way around'), 0.8], [cat0 - 0.6, 0.26], [cat0 + 0.9, 0.24], [cat0 + 2.7, 1], [last, 1]]);
const field = (s: Stage) => { const M = new Meadow(s, { n: 50000, box: [-13, 42, -22, 16], low: (x, z) => Math.max(0.55 * Math.exp(-((x + 0.3) ** 2) / 9 - ((z - 1.1) ** 2) / 2.2), 0.5 * Math.exp(-((x - BP.x) ** 2 + (z - BP.z) ** 2) / 7)) }), R = new Rope(s, 900, RR, { order: 0.4, pitch: 6.4 }); R.lay((x, o) => o.set(-26 + 110 * x, GAP + RR, 0), false, V(0, 1, 0)); const T = line(s, (x, o) => o.set(-40 + 200 * x, GAP + RR, 0), 'gold', { width: 2, halo: 15, order: 3, depth: false }, 200); return (t: number, k: number) => { M.at(t, k, seg(t, tx + 0.25, tx + 1.2), cloudy(t)); M.u.ln.value = 0.8 * k * (0.35 + 0.65 * cloudy(t)); R.at(t, 1, 0.10); R.u.k.value = seg(t, tx + 0.1, tx + 0.8); R.m.visible = t > tx + 0.1; T.at(t, 1, t < tx ? 0 : 1 - seg(t, tx + 0.35, tx + 1.3)); return M; }; };
const measure = (s: Stage) => { const x = 4.9, W = chain([V(x, 0, 0), V(x, GAP, 0)], false, { width: 2.1, halo: 13, tint: 'gold', order: 5, depth: false }), K = new Wire([V(x - 0.22, 0), V(x + 0.22, 0), V(x - 0.22, GAP), V(x + 0.22, GAP)], [[0, 1], [2, 3]], { width: 2.1, halo: 13, tint: 'gold', order: 5, depth: false }); s.add(W.mesh); s.add(K.mesh); const m0 = w('sixteen centimeters all'), L = s.tex('16\\,\\mathrm{cm}', { x: 0, y: 0, s: 64, c: GO, a: 'l', in: s.a > tx ? undefined : [Math.max(m0, tx + 1.5), 0.6], out: [foot - 0.9, 0.5] } as any); return (t: number) => { const g = seg(t, tx + 1.15, tx + 1.95), o = 1 - seg(t, foot - 0.9, foot - 0.4); W.p1[0] = Math.max(g, 1e-3); W.set(); W.at(t, g > 0 ? o : 0); K.p0[0] = K.p0[1] = 0; K.k[0] = 1; K.k[1] = seg(g, 0.85, 1); K.set(); K.at(t, seg(g, 0, 0.15) * o); by(s, L, V(x, GAP / 2, 0), 34, 0); }; };
export const shots: Record<string, Shot> = {
	earth: {
		a: w("here's one that") - 0.4, b: cat0 - 0.35,
		async make(s) {
			const a = s.a, put = w('put a rope around'), km = w('forty thousand kilometers of it'), mt = w('now make it one'), lift = w('and lift it up'), how = w('how high does it'), E = new Earth(s, await picture('/v5/earth.webp'), 1.5, await picture('/v5/earth2.webp')), R = 1.5, r = R * 1.006, c = (x: number, o: THREE.Vector3, q = r) => { const z = -2.0 + TAU * x; return o.set(q * Math.sin(z), 0, q * Math.cos(z)); };
			const T = new Thread(260, { width: 2.2, halo: 15, waves: 3 }); toned(T, 'gold'); T.lay((x, o) => c(x, o)); E.tilt.add(T.mesh); const tip = pebble(V(), 'gold', 0.026, 10); E.tilt.add(tip); const n = 36, A = new Wire(Array.from({ length: 2 * n }, () => V()), Array.from({ length: n }, (_, i) => [2 * i, 2 * i + 1] as [number, number]), { width: 1.8, halo: 10, tint: 'gold' }); E.tilt.add(A.mesh);
			const runs = pebble(V(), 'gold', 0.02, 10); E.tilt.add(runs);
			s.tex(`\\p{a}{40\\,000\\,\\mathrm{km}}\\p{b}{\\;+\\;\\textcolor{${GO}}{1\\,\\mathrm{m}}}`, { x: 1492, y: 440, s: 78, parts: { a: [km, 0.8], b: [mt + 0.8, 0.8] }, out: [d0 - 0.5, 0.5] }); s.tex(`h=\\textcolor{${GO}}{\\,?}`, { x: 1492, y: 600, s: 92, in: [how, 0.8], out: [d0 - 0.5, 0.5] });
			const F = field(s), Me = measure(s), v = V();
			s.on((t) => {
				const sp = t < tx, x = clamp((t - d0) / (tx - d0)), dive = x * x * (3 - 2 * x), g = seg(t, a, a + 1.2); E.tilt.visible = E.stars.visible = sp; if (sp) {
					const h = 8.6 * (0.13 / 8.6) ** (x * x * (0.6 + 0.4 * x)); s.orbit(lerp(-5 + 0.35 * (t - a), 0, seg(x, 0, 0.6)), lerp(15, 0, seg(x, 0, 0.7)), h, [lerp(0.96, 0, seg(x, 0, 0.55)), 0, R * seg(x, 0, 0.7)]); E.at(t, 37 + 2.1 * (d0 + 1.2 - t), lerp(-0.2, 0, seg(x, 0, 0.75)), g, seg(x, 0.84, 1));
					const q = seg(t, put - 0.1, km + 0.2); T.at(t, q, 1.05 * seg(t, put - 0.1, put + 0.2)); c(q, tip.position); const tk = seg(t, put - 0.1, put + 0.2) * (1 - seg(t, km, km + 0.4)); tip.scale.setScalar(Math.max(1e-3, tk)); tip.fade(tk);
					// it is lifted everywhere at once, by the same small bit
					const ph = clamp((t - lift - 0.3) / 1.15), ph2 = clamp((t - lift - 1.75) / 1.15), P = ph2 > 0 ? ph2 : ph, e = 1 - (1 - P) ** 2; for (let i = 0; i < n; i++) { c(i / n, A.P[2 * i], r * (1.012 + 0.075 * e)); c(i / n, A.P[2 * i + 1], r * (1.012 + 0.075 * e + 0.05 * Math.sin(Math.PI * P))); } A.set(); A.at(t, 0.95 * Math.sin(Math.PI * P));
					const o = seg(t, how + 1.4, how + 2) * (1 - seg(x, 0, 0.3)); c(((t - how) * 0.16) % 1, runs.position, r); runs.scale.setScalar(Math.max(1e-3, o)); runs.fade(o); void dive;
				} else eye(s, t);
				F(t, sp ? 0 : seg(t, tx - 0.25, tx + 0.2)); if (sp) { /* nothing of the meadow yet */ } Me(t); void v;
			});
		}
	},
	cat: {
		a: cat0 - 0.4, b: last,
		async make(s) {
			const C = new Cat(s, await picture('/v5/cat.webp')), F = field(s), Me = measure(s), B = new Football(s), G = new Rope(s, 420, 0.055, { order: 0.45, pitch: 6.4 }), any = w('anywhere on earth'), v = V(), u = V();
			const M = chain([V(), V(1)], false, { width: 2.1, halo: 13, tint: 'gold', order: 5, depth: false }), K = new Wire([V(), V(), V(), V()], [[0, 1], [2, 3]], { width: 2.1, halo: 13, tint: 'gold', order: 5, depth: false }); s.add(M.mesh); s.add(K.mesh); const L = s.tex('16\\,\\mathrm{cm}', { x: 0, y: 0, s: 58, c: GO, in: [again, 0.7] });
			const X = 1405, two = `2\\pi r`, cut = (q: string) => `\\mathrlap{\\p{${q}}{\\textcolor{${RO}}{\\cancel{\\phantom{${two}}}}}}`; s.tex(`2\\pi(r+\\textcolor{${GO}}{h})=2\\pi r+1\\,\\mathrm{m}`, { x: X, y: 250, s: 76, in: [more - 0.1, 0.9] }); s.tex(`${cut('c')}\\p{r}{${two}}+2\\pi\\textcolor{${GO}}{h}=${cut('c')}\\p{r}{${two}}+1\\,\\mathrm{m}`, { x: X, y: 390, s: 76, in: [always, 0.9], parts: { c: [cancel + 0.35, 0.6] } } as any); s.tex(`\\textcolor{${GO}}{h}=\\frac{1\\,\\mathrm{m}}{2\\pi}\\approx\\textcolor{${GO}}{0.16\\,\\mathrm{m}}`, { x: X, y: 565, s: 88, in: [cancel + 1.25, 0.9] });
			s.on((t) => {
				eye(s, t); const Md = F(t, 1); Me(t); const on = seg(t, foot - 0.75, foot + 1.15);
				// the cat stands across the rope, its back just under it, and faces the camera
				const e = V(s.cam.position.x, 0, s.cam.position.z).normalize(), ry = lerp((-40 * Math.PI) / 180, Math.atan2(e.x, e.z), 1 - on); C.m.rotation.y = on > 0 ? (-37 * Math.PI) / 180 : ry; C.m.position.set(-0.35 * Math.cos(C.m.rotation.y), 0, 0.35 * Math.sin(C.m.rotation.y)); const bl = (x: number) => 1 - win(t, x, x + 0.16, 0.10, 0.15), op = seg(t, cat0 + 0.05, cat0 + 0.45) * bl(cat0 + 1.15) * bl(any + 1.45) * bl(any + 1.9), lx = key(t, [[cat0, 0], [cat0 + 1.5, 0], [cat0 + 1.8, -0.0032], [any + 0.5, -0.0032], [any + 0.8, 0.0028], [foot - 0.4, 0.0028]]); C.at(t, { body: seg(t, cat0 + 0.6, cat0 + 1.3), eyes: seg(t, cat0, cat0 + 0.25), open: op, look: [lx, 0.0006], k: 1 - on * 0 }); C.u.lit.value = lerp(0.03, 1, seg(t, cat0 + 1.1, cat0 + 3.0));
				// the ball, a rope around it, and one meter more
				const r = key(t, [[always - 0.2, 1.1], [always + 0.75, 0.6], [always + 1.95, 1.5], [cancel + 0.3, 1.1]]), g = seg(t, again - 1.5, again - 0.1), R = r + 0.055 + GAP * g, h = r; B.put(BP.x, r, BP.z, 1); B.m.rotation.set(0.35, 0.3 + 0.14 * (t - foot), 0.2); G.lay((x, o) => o.set(BP.x + R * Math.cos(TAU * x), h, BP.z + R * Math.sin(TAU * x)), true, V(0, 1, 0)); G.at(t, 1, 0.12);
				const S = Md.u.sh.value as THREE.Vector4; S.set(BP.x + 0.35 * r, BP.z + 0.1 * r, 1.05 * r, 0.75 * on); if (on < 0.02) S.set(0, 0.1, 2.0, 0.55 * seg(t, cat0 + 1.1, cat0 + 2.7)); Md.u.lp.value.set(BP.x, h, BP.z); Md.u.lk.value = 0.55 * on;
				const f = -((13 - 0.5 * (t - foot)) * Math.PI) / 180 + 0.05 /* to the side, where nothing of the ball stands in front of it */, mk = seg(t, again - 0.1, again + 0.6); u.set(Math.cos(f), 0, Math.sin(f)); const p0 = V(BP.x, h, BP.z).addScaledVector(u, r), p1 = p0.clone().addScaledVector(u, GAP * g * Math.max(mk, 1e-3)); M.set([p0, p1]); M.at(t, mk > 0 ? 1 : 0); const nn = V(0, 0.2, 0); K.P[0].copy(p0).add(nn); K.P[1].copy(p0).sub(nn); K.P[2].copy(p1).add(nn); K.P[3].copy(p1).sub(nn); K.k[1] = seg(mk, 0.85, 1); K.set(); K.at(t, seg(mk, 0, 0.2)); v.copy(p0).lerp(p1, 0.5); by(s, L, v, 0, -44);
			});
		}
	}
};
void [Thread, TE, VI];
