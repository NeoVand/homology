// the whole line, aloud; the words put back; what is left on a sphere and on a torus; and Emmy Noether
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, TAU, line, pebble, who, ring, ball, setGlassFade } from './kit';
import { SRC, NAMES, sign, N } from './house';
import { apart, mixc, perUnit } from './apart';
import { fronted, pool, stand, GO, IV } from './hs';
import { onTour } from './s_40';
import { T, cam, lights } from './tour';
const w = words('read'), PI = Math.PI, TE = '#5fd6cf', R1 = 0.92, R2 = 0.38;
/** the point (u, v) of the ring, a hair above its skin */
export const tor = (u: number, v: number, o: THREE.Vector3, e = 1.02) => o.set((R1 + R2 * e * Math.cos(v)) * Math.cos(u), R2 * e * Math.sin(v), (R1 + R2 * e * Math.cos(v)) * Math.sin(u));
const T0 = T.back2, W = { walks: w('take all the walks'), back: w('that come back to where'), diff: w('and whenever two of them'), edge: w('by the edge of something count'), one: w('count them as one'), sph: w('on a sphere every'), every: w('every one of them is the edge'), none: w("so there's nothing left"), tor: w('on a torus'), two: w('two are left'), long: w('once around the long'), short: w('and once around the short'), num: w('and for a long time'), many: w('how many are left'), emmy: w('it was emmy'), keep: w('keep them'), calc: w('because you can calculate'), line: w("that's why there's a whole"), just: w('and not just a number'), tell: w("and that's how one line"), a: w('can tell a sphere') };
export const shots: Record<string, Shot> = {
	aloud: {
		a: T.you - 0.35, b: T0 - 0.35,
		async make(s) { const G = await onTour(s), say = [T.say, w('n of x') , w('of x is'), T.is - 0.35, w('kernel of boundary'), T.bn, T.md, w('image of boundary'), T.bn1], ends = [0.5, 0.5, 0.6, 0.5, 0.9, 1.0, 0.8, 0.9, 1.4]; s.on((t) => { const l = say.map((a, i) => win(t, a - 0.08, a + ends[i], 0.28, 0.7)), run = say.map((_, i) => win(t, T.you + 1.9 + 0.14 * i, T.you + 2.5 + 0.14 * i, 0.4, 0.8)), all = seg(t, T.bn1 + 1.2, T.bn1 + 2.2); G.at(t, { on: l.map((v, i) => 0.35 * v + (i === 4 || i === 7 ? 0.25 * v : 0)), lit: say.map((a, i) => -0.55 * (1 - seg(t, a - 0.1, a + 0.3)) * seg(t, T.you + 1.2, T.you + 2.4) * (1 - all) + 0.5 * run[i] + l[i]) }); }); }
	},
	wordsback: {
		a: T0 - 0.35, b: W.sph - 0.35,
		async make(s) {
			const F = await fronted(s), P = pool(s), D = stand(s), FY = 330, S0 = 112, A = await apart(s, SRC, NAMES, { x: 960, y: FY, s: S0 }), G = [[4, 5], [6], [7, 8]], col = [GO, TE, '#f28db6'], tx = [['the walks that come back', 'to where they started'], ['count as one', ''], ['whenever they only differ', 'by the edge of something']], at = [W.walks, W.one - 0.1, W.diff], Xw = [480, 960, 1440], it = tx.map((L, i) => L.filter(Boolean).map((x, j) => s.word(x, { x: Xw[i], y: 610 + 62 * j, s: 54, c: i === 1 ? TE : IV, in: [at[i] + (j ? (i ? 1.0 : 1.2) : 0), 0.6] }))), th = G.map((_, i) => line(D.g, () => {}, (['gold', 'teal', 'rose'] as any)[i], { width: 2, halo: 13, waves: 1.6, order: 6, depth: false }, 140));
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), up = seg(t, s.a, s.a + 1.9); /* the camera looks up to the sky again */ cam(s, s.a); { const c0 = [2, 4.8, 14.5, 1.75], z = up; s.orbit(lerp(1.4, -4, seg(t, s.a, s.b + 8)), lerp(c0[1], -14.2, z), 14.5, [0, lerp(1.75, 6.15, z), 0]); } const L = lights(s.a), idx = Array.from({ length: N }, (_, i) => i); F.at(t, { ...L, own: idx.map(() => 1), lit: idx.map(() => 1), signs: up > 0 ? 0 : 1, years: 1 - up, dim: 0.45 * up, on: L.on }); D.at(); P.at(960, 480, 1100, 420, 0.55 * up * end);
				A.P.forEach((p, i) => { const v = s.px(sign(i)), k = (0.385 * perUnit(s, sign(i))) / S0, m = 1 - up; A.go(i, v[0], v[1], k * (i === 1 ? 1 + 0.25 * m : 1), m, false); const g = G.findIndex((q) => q.includes(i)); p.it.o = (up > 0 ? 1 : 0) * end * (g < 0 ? 1 - 0.55 * seg(t, W.walks - 0.2, W.walks + 0.6) : 1 - 0.55 * seg(t, W.walks - 0.2, W.walks + 0.6) * (1 - seg(t, at[g] - 0.2, at[g] + 0.4))); p.it.el.style.color = mixc(GO, g < 0 ? IV : col[g], up); });
				th.forEach((l, i) => { const xs = G[i].map((k) => A.P[k]), x0 = 960 + (Math.min(...xs.map((p) => p.cx - p.w / 2)) + Math.max(...xs.map((p) => p.cx + p.w / 2))) / 2, a = D.P(x0, FY + 74), b = D.P(Xw[i], 566), z = seg(t, at[i] - 0.1, at[i] + 0.8); l.lay((x: number, q: THREE.Vector3) => { const u = x * x * (3 - 2 * x); return q.set(lerp(a.x, b.x, u), lerp(a.y, b.y, x), 0); }); l.at(t, z, 1.1 * z * end); }); it.flat().forEach((i) => (i.o = end));
			});
		}
	},
	left: {
		a: W.sph - 0.35, b: W.num - 0.35,
		async make(s) {
			const F = await fronted(s), P = pool(s), D = stand(s), g = D.g, RS = 1.16, SM = ball(RS) as any, TM = ring(R1, R2) as any, SG = new THREE.Group(), TG = new THREE.Group(); SG.add(SM); TG.add(TM); g.add(SG, TG); const X1 = 575, X2 = 1345, CY = 400;
			const lp = line(SG, () => {}, 'gold', { width: 2.8, halo: 17, waves: 2, order: 8 }, 300), la = line(TG, (x, o) => tor(TAU * x + 1.9, 1.0, o), 'gold', { width: 2.8, halo: 17, waves: 2, order: 8 }, 340), lb = line(TG, (x, o) => tor(1.12, TAU * x + 1.0, o), 'rose', { width: 2.8, halo: 17, waves: 2, order: 8 }, 240), da = pebble(V(), 'gold', 0.075, 9), db = pebble(V(), 'rose', 0.075, 9); TG.add(da, db); const n0 = s.tex('0', { x: X1, y: 760, s: 140, c: TE, in: [W.none + 0.2, 0.6] }), n2 = s.tex('2', { x: X2, y: 760, s: 140, c: TE, in: [W.short + 0.9, 0.6] });
			const ax = new THREE.Vector3(0.36, 0.34, 0.87).normalize(), e1 = new THREE.Vector3(0, 1, 0).addScaledVector(ax, -ax.y).normalize(), e2 = new THREE.Vector3().crossVectors(ax, e1), RR = RS * 1.012;
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 1.0) * end, kt = seg(t, W.tor - 0.5, W.tor + 0.6) * end; s.orbit(lerp(1.4, -4, seg(t, T0 - 0.35, W.sph + 7.65)), -14.2, 14.5, [0, 6.15, 0]); const L = lights(s.a); F.at(t, { ...L, signs: 0, years: 0, dim: 0.45 }); D.at(); P.at(960, 470, 1150, 520, 0.55 * end + 0.0 * k);
				SG.position.copy(D.P(X1, CY)); SG.scale.setScalar(1.18); TG.position.copy(D.P(X2, CY)); TG.scale.setScalar(1.22); SM.rotation.set(0.25, 0.14 * (t - s.a), 0); setGlassFade(SM, k); setGlassFade(TM, kt); TG.visible = kt > 0.003; TG.rotation.set(0.64 + 0.06 * Math.sin(0.5 * t), 0.12 * Math.sin(0.37 * t), 0.08 * Math.sin(0.3 * t));
				const gr = seg(t, s.a + 0.5, s.a + 1.6), th = lerp(1.15 + 0.08 * Math.sin(0.8 * t) * (1 - seg(t, W.every, W.every + 0.5)), 0.02, seg(t, W.every + 0.1, W.none + 0.2)), kl = (1 - seg(t, W.none, W.none + 0.35)) * k; lp.lay((x: number, o: THREE.Vector3) => { const a = TAU * x, q = th * (1 + 0.15 * Math.sin(2 * a + 0.5) * clamp(th) + 0.09 * Math.sin(3 * a) * clamp(th)); return o.set(0, 0, 0).addScaledVector(ax, RR * Math.cos(q)).addScaledVector(e1, RR * Math.sin(q) * Math.cos(a)).addScaledVector(e2, RR * Math.sin(q) * Math.sin(a)); }); lp.at(t, gr, 1.15 * kl);
				const ga = seg(t, W.long - 0.2, W.long + 1.3), gb = seg(t, W.short - 0.1, W.short + 1.1), pre = win(t, W.two - 0.2, W.long, 0.5, 0.3); la.at(t, Math.max(ga, 0), 1.15 * kt); lb.at(t, gb, 1.15 * kt); void pre; tor(TAU * ga + 1.9, 1.0, da.position); tor(1.12, TAU * gb + 1.0, db.position); da.fade(clamp(ga * 6) * kt); db.fade(clamp(gb * 6) * kt); n0.o = end; n2.o = end;
			});
		}
	},
	noether: {
		a: W.num - 0.35, b: words('stuck')('but wait') - 0.4,
		async make(s) {
			const F = await fronted(s), P = pool(s), D = stand(s), g = D.g, TM = ring(R1, R2) as any, TG = new THREE.Group(); TG.add(TM); g.add(TG); const X2 = 1330, CY = 395, im = await who(s, 'noether', { x: 520, y: 340, w: 540, in: [W.emmy - 0.1, 1.0], size: 58, out: W.line - 0.35 }), two = s.tex('2', { x: 520, y: 400, s: 330, c: TE, in: [W.many - 0.3, 0.6], out: [W.emmy - 0.35, 0.5] });
			const both = line(TG, () => {}, 'gold', { width: 2.8, halo: 17, waves: 2, order: 9 }, 900), lp = line(TG, () => {}, 'gold', { width: 2.8, halo: 17, waves: 2, order: 8 }, 400), lb = line(TG, () => {}, 'rose', { width: 2.8, halo: 17, waves: 2, order: 8 }, 300); /* a, b, and what one gets if one does both */ const C0 = W.keep + 0.15, lab = s.tex('\\p{a}{\\textcolor{#f3c46c}{a}}\\p{p}{\\;+\\;}\\p{b}{\\textcolor{#f28db6}{b}}', { x: X2, y: 760, s: 130, parts: { a: [w("don't just count") - 0.1, 0.5], b: [w("don't just count") + 0.5, 0.5], p: [C0 + 0.2, 0.5] }, out: [W.line + 0.1, 0.5] });
			const S0 = 112, A = await apart(s, SRC, NAMES, { x: 960, y: 330, s: S0 }), SM = ball(1.0) as any, SG = new THREE.Group(); SG.add(SM); g.add(SG); const l0 = line(SG, () => {}, 'gold', { width: 2.6, halo: 15, waves: 2, order: 8 }, 260);
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.8, s.b - 0.05), k = seg(t, s.a, s.a + 1.0) * end, fin = seg(t, W.line + 0.2, W.line + 1.6), z = t - s.a; s.orbit(lerp(-2.6, 3, seg(t, s.a, s.b + 1)), -14.2, 14.5, [0, 6.15, 0]); const L = lights(s.a); F.at(t, { ...L, signs: 0, years: 0, dim: 0.45 }); D.at(); P.at(960, 470, 1150, 520, 0.55 * end); void z;
				const sm = seg(t, W.a - 0.6, W.a + 0.5); TG.position.copy(D.P(lerp(X2, 1164, fin), lerp(CY, 638, fin))); TG.scale.setScalar(lerp(1.32, 0.78, fin)); TG.rotation.set(0.64 + 0.06 * Math.sin(0.5 * t), 0.12 * Math.sin(0.37 * t), 0.08 * Math.sin(0.3 * t)); setGlassFade(TM, k); TG.visible = k > 0.003;
				/* both ways become one: once along and once around at the same time */ const jo = seg(t, C0, C0 + 0.5) * (1 - fin), m = seg(t, C0 + 0.5, C0 + 2.4); lp.lay((x: number, o: THREE.Vector3) => tor(TAU * x + 1.12, 1.0, o)); lp.at(t, 1, 1.15 * k * (1 - jo)); lb.lay((x: number, o: THREE.Vector3) => tor(1.12, TAU * x + 1.0, o)); lb.at(t, 1, 1.15 * k * (1 - jo)); both.lay((x: number, o: THREE.Vector3) => tor(1.12 + TAU * lerp(Math.min(1, 2 * x), x, m), 1.0 + TAU * lerp(Math.max(0, 2 * x - 1), x, m), o)); both.at(t, 1, 1.15 * k * jo);
				A.P.forEach((p, i) => { A.home(i); p.it.o = seg(t, W.line + 0.5 + 0.09 * i, W.line + 1.1 + 0.09 * i) * end; p.it.el.style.color = GO; }); SG.position.copy(D.P(772, 638)); SG.scale.setScalar(0.86); const ks = seg(t, W.just + 0.2, W.just + 1.3) * end; setGlassFade(SM, ks); SG.visible = ks > 0.003; SG.rotation.set(0.25, 0.16 * (t - W.just), 0); l0.lay((x: number, o: THREE.Vector3) => { const a = TAU * x, q = 0.75 * (1 - 0.98 * ((Math.max(0, t - W.just - 0.8) / 3.2) % 1)); return o.set(1.012 * Math.sin(q) * Math.cos(a), 1.012 * Math.sin(q) * Math.sin(a), 1.012 * Math.cos(q)); }); { const c = (Math.max(0, t - W.just - 0.8) / 3.2) % 1; l0.at(t, 1, 1.15 * ks * seg(c, 0, 0.15) * (1 - seg(c, 0.86, 0.98))); } l0.mesh.rotation.set(-SG.rotation.x, -SG.rotation.y, 0); void sm; im.forEach((i) => (i.o = end)); two.o = end; lab.o = end;
			});
		}
	}
};
void [key, PI];
