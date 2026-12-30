// why it is called sine: a button; a bow that lies on the circle; three letters without vowels; the fold of a robe; and the cosine is the sine of the rest
import { THREE, type Shot, words, seg, win, lerp, clamp, V, TAU, line, straight, Wire, pebble, by, who, Sector, GO, TE, VI } from '../v6/kit';
import { picture } from '../v5/globe';
import { bow, bowShape, arrow, robe, calculator } from '../v5/stage';
import { arcOf } from '../v6/s_02';
const w = words('sine'), PI = Math.PI;
export const shots: Record<string, Shot> = {
	button: {
		a: w('but why is it called') - 0.4, b: w('in india') - 0.35,
		async make(s) {
			const na = w('that word has nothing') - 0.1, ca = w('and it got onto every') - 0.1, mi = w('by mistake') - 0.1, C = await calculator(); s.add(C.g); const sine = s.tex('\\sin', { x: 0, y: 0, s: 66, c: 'var(--ink)', in: [s.a + 1.3, 0.5] }), qm = s.tex('?', { x: 0, y: 0, s: 72, c: GO, in: [s.a + 2.0, 0.5] });
			s.on((t) => { const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 0.9) * end, z = seg(t, s.a - 1, s.b + 1); s.orbit(lerp(-17, 9, z), lerp(9, 5, z), lerp(13.8, 12.4, z), [0, lerp(0, 0.10, z), 0]); C.fade(k); const pr = win(t, s.a + 1.0, s.a + 1.55, 0.18, 0.3) + win(t, ca + 0.4, ca + 0.95, 0.18, 0.3); C.keys.sin.K.position.z = 0.2 - 0.085 * clamp(pr); C.keys.sin.m.u.l.value = 0.14 * k + 0.35 * clamp(pr) + 0.18 * win(t, mi, mi + 1.2, 0.4); by(s, sine, V(-0.35, 1.72, 0.25)); by(s, qm, V(0.62, 1.72, 0.25)); sine.o = end; qm.o = end; void na; });
		}
	},
	bow: {
		a: w('in india') - 0.4, b: w('so the most famous') - 0.35,
		async make(s) {
			const f = new FontFace('Amiri', "url('/v5/amiri.woff2') format('woff2')"); await f.load(); document.fonts.add(f);
			const ci = s.a + 0.15, bo = w('and they saw a bow') - 0.2, wd = w('this piece of the rim') - 0.1, st = w('and this straight line') - 0.1, ha = w('and half of the string') - 0.1, up = w('how far up you are') - 0.1, nu = w("so that's our number") - 0.1, jy = w('they simply called it') - 0.1, bs = w('the bowstring') - 0.1, ar = w('when the scholars in') - 0.1, dn = w('they wrote the word down') - 0.1, vo = w('and without the vowels') - 0.1, la = w('somebody translated') - 0.1, sw = w('saw the same letters') - 0.1, fo = w('the fold of a robe') - 0.2, sn = w("that's sinus") + 0.15;
			const G = s.add(new THREE.Group()), A = 1.72, PH = 0.92, Rr = A / PH, l = Rr * Math.sin(PH), B = bow(), ar_ = arrow(1.75), circ = line(G, (x: number, v: THREE.Vector3) => v.set(Rr * Math.cos(TAU * x) - Rr, Rr * Math.sin(TAU * x), 0), 'violet', { width: 1.8, halo: 12, waves: 2 }, 260), arc = line(G, (x: number, v: THREE.Vector3) => { const a = lerp(-PH, PH, x); return v.set(Rr * Math.cos(a) - Rr, Rr * Math.sin(a), 0); }, 'gold', { width: 3.0, halo: 18, cut: 0, depth: false, order: 5.5 }, 120), str = new Wire([V(), V(), V()], [[0, 1], [1, 2]], { width: 2.2, halo: 12, tint: 'ivory', order: 3.5 }), half = line(G, () => {}, 'teal', { width: 3.4, halo: 19 }, 30), rad = line(G, () => {}, 'ivory' as any, { width: 1.5, halo: 9, order: 3.2 }, 10), base = line(G, () => {}, 'ivory' as any, { width: 1.2, halo: 8, order: 3.1 }, 10), me = pebble(V(), 'gold', 0.075, 6), hub = pebble(V(-Rr, 0, 0), 'ivory' as any, 0.05, 6); G.add(B, ar_.g, str.mesh, me, hub); half.mesh.renderOrder = 4;
			const H = robe(await picture('/v5/robe.webp')), hem = line(s, H.hem, 'gold', { width: 2.8, halo: 17 }, 300); s.add(H); const X = 1490, ls = s.tex('\\sin', { x: 0, y: 0, s: 66, c: TE, in: [nu, 0.6], out: [bs - 0.5, 0.4] });
			const jya = s.word('jyā', { x: 704, y: 1040, s: 108, it: true, c: GO, in: [jy + 0.2, 0.7] }), j2 = s.word('a bowstring', { x: 704, y: 1160, s: 42, c: '#b9c0dd', in: [bs, 0.6] }), arb = s.word('جيب', { x: 1204, y: 1030, s: 132, c: TE, in: [dn, 0.8] }), a2 = s.word('j · y · b', { x: 1204, y: 1160, s: 42, c: '#b9c0dd', in: [vo, 0.6] }), si = s.word('sinus', { x: 960, y: 1284, s: 108, it: true, c: VI, in: [sn, 0.7] }), s2 = s.word('a fold', { x: 960, y: 1374, s: 42, c: '#b9c0dd', in: [sn + 0.7, 0.6] }); arb.el.style.fontFamily = 'Amiri'; arb.el.dir = 'rtl';
			const ary = await who(s, 'aryabhata', { x: 960, y: 1130, w: 290, size: 50, in: s.a + 0.5 });
			s.on((t) => {
				const aw = 1 - seg(t, jy - 0.7, jy + 0.1); for (const q of ary as any[]) q.o = aw;
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), off = 1 - seg(t, la + 0.2, la + 1.1), dr = seg(t, bs + 0.1, bs + 1.3) * (1 - seg(t, ar + 0.6, ar + 0.85)), p = 0.95 * dr, S = bowShape(A, l, p), cl = seg(t, la + 1.12, la + 2.2) * end, sc = t < la + 1.11 ? 0 : 1, wood = seg(t, wd + 0.5, wd + 1.7);
				if (sc < 0.5) s.orbit(lerp(-8, 6, seg(t, s.a - 1, la + 2)), 5, lerp(12.6, 11.6, seg(t, s.a, wd)), [0, 0, 0], [0, 0]); else s.orbit(lerp(-9, 5, seg(t, la, s.b)), lerp(5, 1, seg(t, la + 1, s.b)), lerp(13.6, 12.9, seg(t, la, s.b)), [0, 0, 0], [0, 0]);
				G.position.x = lerp(1.55, 0.35, seg(t, jy, bs + 0.9)); G.visible = off > 0.003; B.bend(S.s, S.R); B.fade(wood * off); const gone = seg(t, bs, bs + 0.6), cg = seg(t, ci, ci + 1.4); circ.mesh.visible = cg > 0.003 && gone < 0.997; circ.at(t, cg, 0.95 * off * (1 - 0.45 * wood) * (1 - gone)); const ag = seg(t, bo, bo + 1.1), ak = (1 - wood) * off; arc.mesh.visible = ag > 0.003 && ak > 0.003; arc.at(t, ag, 1.25 * ak);
				const sg = seg(t, st, st + 1.0); str.set([V(S.tip[0], S.tip[1], 0), V(S.nock, 0, 0), V(S.tip[0], -S.tip[1], 0)]); str.p1[0] = clamp(2 * sg); str.p1[1] = clamp(2 * sg - 1); str.k[0] = str.k[1] = off; str.set(); str.at(t, sg > 0 ? 1 : 0); const hg = seg(t, ha, ha + 0.8), hk = (1 - seg(t, bs - 0.2, bs + 0.4)) * off; half.lay(straight(V(S.tip[0], 0, 0.02), V(S.tip[0], S.tip[1], 0.02))); half.mesh.visible = hg > 0.003 && hk > 0.003; half.at(t, hg, 1.35 * hk * (1 + 0.3 * win(t, up, nu + 0.6, 0.4)));
				/* where you stand on the pond: the same point, the same height */ const ug = seg(t, up - 0.6, up + 0.2), tip = V(S.tip[0], S.tip[1], 0.03); rad.lay(straight(V(-Rr, 0, 0.01), tip)); base.lay(straight(V(-Rr, 0, 0.01), V(0, 0, 0.01))); for (const [q, z] of [[rad, 1], [base, 0.7]] as const) { q.mesh.visible = ug > 0.003 && hk > 0.003; q.at(t, ug, z * hk); } me.position.copy(tip); me.fade(ug * hk); hub.fade(ug * hk); by(s, ls, V(S.tip[0] + G.position.x, 0.34 * S.tip[1], 0), -62, 0);
				const ak2 = seg(t, bs + 0.1, bs + 0.9) * off; const fly = t > ar + 0.7 ? 14 * (t - ar - 0.7) : 0; ar_.g.position.set(S.nock + fly, 0, 0); ar_.fade(ak2 * (1 - seg(fly, 4, 8))); H.u.k.value = cl; H.visible = cl > 0.003; H.u.ph.value = 1.15 * (t - la); hem.lay(H.hem); const h2 = seg(t, fo - 0.2, sn + 0.3); hem.mesh.visible = h2 > 0.003; hem.at(t, h2, 1.3 * clamp(h2 * 9) * end); for (const x of [jya, j2, arb, a2, si, s2]) x.o = end; arb.k = 1 + 0.10 * win(t, sw, sw + 1.2, 0.35);
			});
		}
	},
	typo: {
		a: w('so the most famous') - 0.4, b: w('and the cosine is only') - 0.35,
		async make(s) {
			const ty = w('is a typo') - 0.1, ni = w('almost nine hundred') - 0.1, C = await calculator(); s.add(C.g); const sine = s.tex('\\sin 30^\\circ', { x: 0, y: 0, s: 62, c: 'var(--ink)', in: [s.a + 1.6, 0.5] }), res = s.tex('0.5', { x: 0, y: 0, s: 62, c: GO, in: [ty + 0.1, 0.4] });
			s.on((t) => { const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 0.9) * end; s.orbit(lerp(13, 3, seg(t, s.a, s.b + 2)), lerp(8, 5, seg(t, s.a, s.b + 2)), lerp(12.6, 13.4, seg(t, s.a, s.b)), [0, 0, 0]); C.fade(k); const pr = win(t, ty - 0.25, ty + 0.35, 0.18, 0.3); C.keys.sin.K.position.z = 0.2 - 0.085 * pr; C.keys.sin.m.u.l.value = 0.35 * pr + 0.14 * k; by(s, sine, V(-0.55, 1.72, 0.25)); by(s, res, V(0.85, 1.72, 0.25)); sine.o = end; res.o = end; void ni; });
		}
	},
	rest: {
		a: w('and the cosine is only') - 0.4, b: words('time')('now back to the one') - 0.35,
		make(s) {
			const sr = w('sine of the rest') - 0.1, wk = w("if you've walked a third") - 0.1, si = w('then a sixth of pi') - 0.1, tp = w('to the top') - 0.1, sm = w('and the sine of') - 0.1, co = w('is your cosine') - 0.1, C = V(-3.65, -1.55, 0), R = 3.35, A = PI / 3, P = V(C.x + R * Math.cos(A), C.y + R * Math.sin(A), 0), X = 1390;
			const q = line(s, arcOf(C, R, 0, PI / 2), 'blue', { width: 2.0, halo: 13, waves: 2, order: 4 }, 200), ax = [V(1, 0, 0), V(0, 1, 0)].map((d) => line(s, straight(C, C.clone().addScaledVector(d, R * 1.07)), 'blue', { width: 1.2, halo: 8, order: 3 }, 12)), wa = line(s, () => {}, 'gold', { width: 3.2, halo: 19, order: 6, cut: 0 }, 120), re = line(s, () => {}, 'violet', { width: 3.2, halo: 19, order: 6, cut: 0 }, 80), rad = line(s, () => {}, 'ivory' as any, { width: 1.7, halo: 11, order: 5 }, 10), cs = line(s, () => {}, 'violet', { width: 3.4, halo: 19, order: 6 }, 10), sn = line(s, () => {}, 'teal', { width: 2.6, halo: 15, order: 5.5 }, 10), me = pebble(V(), 'gold', 0.085, 9), top = pebble(V(C.x, C.y + R, 0), 'violet', 0.075, 9), Sg = new Sector(0.92, { tint: 'gold', side: 0.6, arc: 1.8, halo: 10, order: 4.5, ring: null }), Sv = new Sector(1.12, { tint: 'violet', side: 0.6, arc: 1.8, halo: 10, order: 4.6, ring: null }); s.add(me, top, Sg.m, Sv.m);
			const l1 = s.tex('\\tfrac{\\pi}{3}', { x: 0, y: 0, s: 70, c: GO, in: [wk + 0.9, 0.5] }), l2 = s.tex('\\tfrac{\\pi}{6}', { x: 0, y: 0, s: 70, c: VI, in: [si + 0.6, 0.5] }), f1 = s.tex(`\\p{a}{\\cos\\tfrac{\\pi}{3}}\\p{b}{\\;=\\;\\textcolor{${VI}}{\\sin\\tfrac{\\pi}{6}}}`, { x: X, y: 470, s: 104, in: [sm, 0.7], parts: { a: [co, 0.6], b: [sm, 0.6] } } as any), h1 = s.word('co-sine', { x: X, y: 250, s: 84, it: true, c: VI, in: [s.a + 0.5, 0.7] }), h2 = s.word('the sine of the rest', { x: X, y: 334, s: 46, in: [sr, 0.7] });
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.75, s.b - 0.05), k = seg(t, s.a, s.a + 0.8) * end; s.orbit(lerp(-3, 3, seg(t, s.a - 1, s.b + 1)), 0, 14, [0, 0, 0]); q.at(t, seg(t, s.a, s.a + 1.2), k); ax.forEach((l) => l.at(t, seg(t, s.a, s.a + 1.0), 0.8 * k)); const g = seg(t, wk, wk + 1.5), a = A * g; wa.lay(arcOf(C, R, 0, Math.max(a, 1e-3))); wa.mesh.visible = g > 0.003; wa.at(t, 1, 1.15 * k); me.position.set(C.x + R * Math.cos(a), C.y + R * Math.sin(a), 0.02); me.fade(seg(t, wk - 0.3, wk) * k); rad.lay(straight(C, me.position)); rad.mesh.visible = g > 0.003; rad.at(t, 1, 0.95 * k); Sg.m.position.copy(C); Sg.set(t, 0, Math.max(a, 1e-3), g * k, { ar: 1 });
				const h = seg(t, si, tp + 0.6); re.lay(arcOf(C, R, A, lerp(A, PI / 2, Math.max(h, 1e-3)))); re.mesh.visible = h > 0.003; re.at(t, 1, 1.2 * k); Sv.m.position.copy(C); Sv.set(t, A, lerp(A, PI / 2, Math.max(h, 1e-3)), seg(h, 0, 0.2) * k, { ar: 1 }); top.fade(seg(t, tp, tp + 0.5) * k); const m = seg(t, sm, sm + 1.0); cs.lay(straight(V(C.x, P.y, 0.02), P)); cs.mesh.visible = m > 0.003; cs.at(t, m, 1.3 * k); const n = seg(t, co, co + 0.9); sn.lay(straight(V(C.x, C.y, 0.02), V(P.x, C.y, 0.02))); sn.mesh.visible = n > 0.003; sn.at(t, n, 1.1 * k);
				by(s, l1, V(C.x + 1.32 * Math.cos(A / 2), C.y + 1.32 * Math.sin(A / 2), 0)); by(s, l2, V(C.x + 1.52 * Math.cos((A + PI / 2) / 2), C.y + 1.52 * Math.sin((A + PI / 2) / 2), 0)); for (const x of [l1, l2, f1, h1, h2]) x.o = end;
			});
		}
	}
};
void [win, TE];
