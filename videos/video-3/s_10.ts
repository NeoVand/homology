// what day it is in two to the hundred days
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { who } from '../v1/who';
import { V, week, Dial, Beads, lamp, line, straight, pin } from './kit3';
import { road } from './s_01';
const w = words('hundred');
export const shots: Record<string, Shot> = {
	// 28 · forty trillion years of crossing out
	again: {
		a: w('so back to tuesday') - 0.4, b: w("let's start small") - 0.4,
		make(s) {
			const cr = w('if you crossed out'), yr = w('forty trillion years'), G = new THREE.Group(); s.add(G); const R = road(G);
			s.tex('2^{100}', { x: 960, y: 230, s: 190, c: 'var(--gold)', in: s.a + 0.3 }); s.tex('40\\,000\\,000\\,000\\,000\\text{ years}', { x: 960, y: 455, s: 84, in: yr - 0.1 });
			s.on((t) => { s.orbit(0, 3.2, 14, [0, 0, 0], [0, 265]); const g = seg(t, cr - 0.3, cr + 2.5), go = 1.4 * (t - s.a), F = lerp(6, 62, seg(t, cr - 0.4, s.b + 1.5)); R(go, seg(t, s.a + 0.1, s.a + 1.1), (d) => clamp((F - d) / 3) * g); }); /* gold: the days that are crossed out, the end stays far away */
		}
	},
	// 29 · doubling on the ring of the week
	double: {
		a: w("let's start small") - 0.4, b: w('but wait') - 0.35,
		async make(s) {
			const T = [w('in one day'), w('in two days'), w('in four days'), w('and in eight days'), w('sixteen days'), w('thirty two days'), w('sixty four and')], one = w("so it's one step again"), D = week(s, { R: 2.3 }), N = [1, 2, 4, 8, 16, 32, 64], P = N.map((n) => n % 7), at = T.map((x, i) => (i === 3 ? one - 0.2 : i === 6 ? w("and it's one again") + 0.1 : x + 0.5)), L = new Beads(1, 0.115).add(D.g), F = [[1, 2], [2, 4], [4, 1]].map(([a, b]) => line(D.g, D.chord(a, b, 0.12), 'gold', { width: 1.9, halo: 14, waves: 0.4 })), wk = line(D.g, (x, o) => o.copy(D.pos(8 * x, 0.12, 0.62 - 0.06 * x)), 'violet', { width: 1.5, halo: 11 }, 260);
			const X = [1130, 1760], xs = N.map((_, i) => 1140 + 112 * i); void X; s.word('days', { x: 1025, y: 300, s: 50, c: '#c9a869', in: T[0] - 0.2 }); s.word('steps', { x: 1025, y: 460, s: 50, c: '#c9a869', in: T[0] - 0.2 }); N.forEach((n, i) => { s.tex(`${n}`, { x: xs[i], y: 300, s: 80, in: T[i] - 0.05 }); s.tex(`${P[i]}`, { x: xs[i], y: 460, s: 80, c: 'var(--gold)', in: at[i] }); });
			// Gauss brings his sign: first an equals sign, then the third line under it
			const fw = w("but for the week it's the same"), ga = w('gauss gave that a sign'), eq = w('an equals sign'), th = w('with a third line'), mo = w('modulo seven'); await who(s, 'gauss', { x: 1135, y: 730, w: 310, in: [ga - 0.2, 1.2], size: 42 });
			const C = s.tex('8\\p{e}{\\equiv}1\\p{m}{\\ (\\mathrm{mod}\\ 7)}', { x: 1585, y: 745, s: 88, in: [eq - 0.25, 0.8], parts: { m: { in: mo - 0.15 } } }), E = C.el.querySelector<HTMLElement>('.p-e')!; 
			s.on((t) => { const third = 100 * seg(t, th + 0.15, th + 0.95); E.style.display = 'inline-block'; E.style.clipPath = third > 99.9 ? 'none' : `polygon(-5% -50%, 105% -50%, 105% 61%, ${third}% 61%, ${third}% 150%, -5% 150%)`; s.orbit(0, 66, 16.4, [0, 0, 0], [-470, 0]); const I = D.inner; let v = D.pos(0, 0.12, I), cur = 0; at.forEach((x, i) => { const k = seg(t, x - 0.45, x + 0.15); if (k > 0) { const a = i ? P[i - 1] : 0; if (i === 3) { v = D.pos(0, 0.12, I); } v = a === P[i] ? v : i ? D.pos(a, 0.12, I).lerp(D.pos(P[i], 0.12, I), k) : D.pos(k, 0.12, I); cur = i; } }); L.set(0, v, seg(t, s.a + 0.4, s.a + 0.9), 1); F.forEach((th, i) => th.at(t, seg(t, at[i + 1] - 0.45, at[i + 1] + 0.15), 1.2)); wk.at(t, seg(t, T[3] + 0.4, one - 0.1), 1.1 * Math.max(1 - seg(t, one + 0.4, one + 1.2), win(t, fw, fw + 1.9, 0.5, 0.8)));
				D.place(t, { shown: (k) => seg(t, s.a + 0.03 * k, s.a + 0.7 + 0.03 * k), line: seg(t, s.a, s.a + 0.8), lit: (k) => clamp(1 - D.pos(k, 0.12, I).distanceTo(v) / 0.9) * 0.9 }); void cur; });
		}
	},
	// 30 · nine days are a week and two days, and twice that is two weeks and four days
	but: {
		a: w('but wait') - 0.4, b: w('so the steps go around') - 0.4,
		make(s) {
			const ni = w('take nine days'), wk = w("that's one week and two days"), db = w('double it'), st = w('the weeks stay weeks'), r = 0.78, gx = 0.5, G = [0, 1].map(() => { const g = new THREE.Group(); s.add(g); return g; }), B = G.map((g) => new Beads(9, 0.12, 'gold', 'teal').add(g)), R = G.map((g) => line(g, (x, o) => o.set(r * Math.sin((x / 0.95) * TAU), r * Math.cos((x / 0.95) * TAU), 0), 'teal', { width: 1.6, halo: 12, waves: 1 }, 160)), H = G.map((g) => line(g, () => {}, 'gold', { width: 1.6, halo: 12, waves: 0.4 }));
			s.tex('9=7+\\p{a}{2}', { x: 600, y: 945, s: 92, in: wk + 0.4, out: [db - 0.2, 0.5], tint: { a: ['var(--gold)', 0] } }); s.tex('9\\equiv\\p{a}{2}\\ (\\mathrm{mod}\\ 7)', { x: 1335, y: 945, s: 92, in: wk + 1.1, out: [db - 0.2, 0.5], tint: { a: ['var(--gold)', 0] } }); s.tex('2\\cdot9\\equiv\\p{a}{4}\\ (\\mathrm{mod}\\ 7)', { x: 1335, y: 945, s: 92, in: st - 0.1, tint: { a: ['var(--gold)', 0] } });
			s.tex('2\\cdot9=2\\cdot7+\\p{a}{4}', { x: 600, y: 945, s: 92, in: db + 0.9, tint: { a: ['var(--gold)', 0] } });
			// the question first: two full weeks and two days; the weeks float away, what is left is doubled
			const qt = w('throw the full weeks away'), qd = w('and go on doubling'), qe = w('we can take nine days'), QG = new THREE.Group(); s.add(QG); const QB = new Beads(18, 0.12, 'gold', 'teal').add(QG), QR = [0, 1].map(() => line(QG, (x, o) => o.set(r * Math.sin((x / 0.95) * TAU), r * Math.cos((x / 0.95) * TAU), 0), 'teal', { width: 1.6, halo: 12, waves: 1 }, 160)), QH = [0, 1].map(() => line(QG, straight(V(-0.31, 0, 0), V(0.31, 0, 0)), 'gold', { width: 1.6, halo: 12, waves: 0.4 }));
			s.on((t) => { const end = 1 - seg(t, qe - 0.8, qe - 0.05), v = V(); QG.visible = end > 0; if (!QG.visible) return; const mid = seg(t, qt + 1.1, qd + 0.7), dd = seg(t, qd + 0.5, qd + 1.5); [0, 1].forEach((j) => { const go = seg(t, qt + 0.1 + 0.3 * j, qt + 1.5 + 0.3 * j), o = seg(t, s.a + 0.15 * j, s.a + 0.8 + 0.15 * j) * (1 - go), c = V(j ? -0.62 : -2.55, 1.5 * go, -0.6 * go); QR[j].mesh.position.copy(c); QR[j].at(t, 1, 0.9 * o * end); for (let i = 0; i < 7; i++) { const a = ((i + 0.5) / 7 + 0.05 * (t - s.a)) * TAU; QB.set(7 * j + i, v.set(c.x + r * Math.sin(a), c.y + r * Math.cos(a), c.z), o * end, 0); } });
				const y = 0.42 * dd, X = lerp(1.35, 0, mid), o = seg(t, s.a + 0.3, s.a + 1) * end; [0, 1].forEach((k) => { const ok = k ? o * seg(t, qd + 0.5, qd + 0.7) : o, Y = (k ? -1 : 1) * y + 0.05 * Math.sin(1.4 * (t - s.a)); QH[k].mesh.position.set(X, Y, 0); QH[k].at(t, 1, 0.9 * ok); [0, 1].forEach((i) => QB.set(14 + 2 * k + i, v.set(X + (i ? 0.31 : -0.31), Y, 0), ok, 1)); }); });
			s.on((t) => { s.orbit(-7 + 0.4 * (t - s.a), 10, 14, [0, 0, 0], [0, -70]); const c = seg(t, wk - 0.5, wk + 0.9), d = seg(t, db - 0.1, db + 1.1), v = V(); G.forEach((g, j) => { const o = j ? seg(t, db - 0.1, db + 0.3) : 1; g.position.set(-0.75 + 0.3 * c, (j ? -1 : 1) * 0.98 * d + 0.14 * d, 0); for (let i = 0; i < 9; i++) { const A = V((i - 4) * 0.62 + 0.75, 0, 0), a = ((i + 0.5) / 7 + 0.04 * (t - s.a)) * TAU, W = i < 7 ? V(-0.95 + r * Math.sin(a), r * Math.cos(a), 0) : V(1.1 + 0.62 * (i - 7), 0, 0); v.copy(A).lerp(W, c); v.y += 0.25 * Math.sin(Math.PI * c) * (i % 2 ? 1 : -1); B[j].set(i, v, o * seg(t, ni - 0.8 + 0.07 * i, ni - 0.3 + 0.07 * i), i < 7 ? 0 : clamp(c * 1.2)); } R[j].mesh.position.x = -0.95; R[j].at(t, 1, 0.9 * o * seg(c, 0.7, 1) * (1 + 0.35 * win(t, st, st + 1.6, 0.5, 0.8))); H[j].lay(straight(V(1.1, 0, 0), V(1.72, 0, 0))); H[j].at(t, 1, 0.9 * o * seg(c, 0.8, 1)); }); });
		}
	},
	// 31 · the steps go round on a ring of three
	gears: {
		a: w('so the steps go around') - 0.4, b: w('thursday the same as') - 0.4,
		make(s) {
			const af = w('after three doublings'), hu = w('and a hundred doublings'), le = w('and one is left'), one = w('one doubling'), tw = w('two steps from tuesday'), K = new Dial(s, { n: 3, R: 1.55, r: 0.62, names: ['1', '2', '4'], tex: true, size: 84, hue: () => 0.02 }), D = week(s, { R: 2.0, r: 0.5, size: 45 }), L = new Beads(1, 0.115).add(K.g), M = new Beads(1, 0.115).add(D.g), A = line(K.g, () => {}, 'gold', { width: 2, halo: 14, waves: 0.5 }, 200), H = line(D.g, () => {}, 'gold', { width: 2, halo: 14, waves: 0.5 }, 60), F = line(K.g, (x, o) => o.copy(K.pos((3 * x) / 0.95, 0.1, K.inner)), 'gold', { width: 2, halo: 14, waves: 2 }, 200);
			s.tex('100=3\\cdot33+\\p{b}{1}', { x: 960, y: 955, s: 100, in: w('are thirty three rounds'), tint: { b: ['var(--gold)', le - 0.1] } });
			s.on((t) => { s.orbit(0, 60, 16.6, [0, 0, 0], [0, -75]); K.g.position.x = -2.75; D.g.position.x = 2.6; const pre = key(t, [[s.a + 0.9, 0], [af - 0.1, 3]]), big = hu + 0.2, n = t < big ? pre : 3 + key(t, [[big, 0], [le - 0.3, 96]]), z = seg(t, le, le + 0.7), q = t < le ? n : 99 + z, f = q - Math.floor(q), step = q > 3 && q < 99 ? q : Math.floor(q) + seg(f, 0.15, 0.85), fs = seg(t, big + 0.1, big + 0.7) * (1 - seg(t, le - 0.85, le - 0.35)) /* when it runs too fast for the eye, the light becomes a ring */, KI = K.inner, DI = D.inner, v = K.pos(step, 0.12, KI); L.set(0, v, seg(t, s.a + 0.4, s.a + 0.9) * (1 - fs), 1); F.at(t, 1, 1.2 * fs); A.lay((x, o) => o.copy(K.pos((z > 0 ? 0 : Math.max(0, step - 2.4)) + x * (z > 0 ? step - 99 : Math.min(step, 2.4)), 0.1, KI))); A.at(t, 1, z > 0 ? 1.2 : t < (big + le) / 2 ? 1.2 * clamp(step / 0.05) * (1 - fs) : 0);
				const j = Math.floor(step) % 3, days = [1, 2, 4], a = days[j], b = days[(j + 1) % 3], fr = step - Math.floor(step), e = seg(t, one - 0.4, one + 0.3), p = D.pos(a, 0.12, DI).lerp(D.pos(b, 0.12, DI), fr); const g = seg(t, tw - 0.1, tw + 0.9); if (g > 0) p.copy(D.pos(2 * g, 0.12, DI)); else if (e > 0) p.copy(D.pos(2, 0.12, DI).lerp(D.pos(0, 0.12, DI), e)); H.lay((x, o) => o.copy(D.pos(2 * x, 0.1, DI))); H.at(t, g, 1.2); M.set(0, p, seg(t, s.a + 0.6, s.a + 1.1) * (1 - fs), 1);
				const lit = (d: Dial, x: THREE.Vector3) => (k: number) => (d === K || days.includes(k) ? 0.5 * fs : 0) + (1 - fs) * clamp(1.15 - Math.hypot(d.pos(k, 0, d.inner).x - x.x, d.pos(k, 0, d.inner).z - x.z) / 1.0); const day2 = D.pos(2); K.place(t, { shown: (k) => seg(t, s.a + 0.05 * k, s.a + 0.7 + 0.05 * k), line: seg(t, s.a, s.a + 0.8), lit: lit(K, v) }); D.place(t, { shown: (k) => seg(t, s.a + 0.2 + 0.04 * k, s.a + 0.9 + 0.04 * k), line: seg(t, s.a + 0.2, s.a + 1), lit: lit(D, p) }); void day2; });
		}
	},
	// 32 · Thursday, both times. The sun in the middle goes out
	answer: {
		a: w('thursday the same as') - 0.4, b: words('close')('so we never counted') - 0.4,
		make(s) {
			const su = w('the sun will be long gone'), bu = w("but it'll be a thursday"), D = week(s), S = lamp(0.52, 'gold'); s.add(S); const A = line(D.g, (x, o) => o.copy(D.pos(2 * x, 0.12, 0.7)), 'gold', { width: 2.1, halo: 15, waves: 0.5 }, 60);
			s.tex('2^{100}\\p{h}{{}\\equiv100}\\p{a}{{}\\equiv\\p{g}{2}}\\p{m}{\\ (\\mathrm{mod}\\ 7)}', { x: 960, y: 955, s: 104, in: s.a + 0.3, parts: { h: w('as in a hundred days') - 0.1, a: w('as in a hundred days') + 1.1, m: w('as in a hundred days') + 1.1 }, tint: { g: ['var(--gold)', 0] } });
			s.on((t) => { s.orbit(-2.6 + 0.45 * (t - s.a), 38, 14.4, [0, 0, 0], [0, -88]); const g = seg(t, su - 0.2, su + 1.8); S.position.y = 0.35; S.scale.setScalar(1 + 0.25 * seg(t, su - 0.5, su + 0.5) - 0.45 * seg(t, su + 0.5, su + 1.8) + 0.015 * Math.sin(2 * t)); S.set(seg(t, s.a + 0.1, s.a + 1), 1 - seg(t, su + 0.4, su + 1.7)); void g; A.at(t, seg(t, s.a + 0.3, s.a + 1.2), 1.2); D.place(t, { shown: (k) => seg(t, s.a + 0.03 * k, s.a + 0.6 + 0.03 * k), line: 1, lit: (k) => (k === 2 ? seg(t, s.a + 0.6, s.a + 1.1) * (0.85 + 0.15 * seg(t, bu, bu + 0.5)) : 0) }); });
		}
	}
};
void win; void pin; void lerp;
