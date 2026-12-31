// a word is what keeps the rules: distance, for a bird, for a taxi, and from a lemma to a llama
import { llama, sheet, arrive } from './anim';
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, TAU, line, straight, bead, who, ground } from './kit';
import { stand } from '../v7/hs';
import { card, go } from './geo';
import { pic } from './pic';
import { City, Taxi, Bird } from '../v5/city';
import { ov, corner, skyline } from '../v5/road';
const w = words('rules'), GO = '#f3c46c', IV = '#f6efdd', TE = '#5fd6cf', RO = '#f28db6', VI = '#b0a3ff';
export const R = { a: w('and ever since'), makes: w("that's how mathematics makes"), dont: w("you don't say what"), rules: w('you say which rules'), easy: w("let's try it with"), what: w("what's a distance"), three: w('three rules between'), zero: w("it's never zero it's"), same: w("it's the same there and back and a"), det: w('and a detour is'), all: w("that's all"), keeps: w('whatever keeps these'), bird: w('the way of a bird'), bk: w('keeps them and the way'), taxi: w('and the way of a taxi'), tk: w('keeps them too'), un: w("and here's one that"), two: w('take two words'), count: w('and count the places'), lem: w('lemma and llama'), lla: w('and llama the second'), sec: w('the second letter'), thi: w('and the third'), so: w('so from a lemma'), its2: w("it's two"), joke: w('is that a joke'), no: w("no that's"), nz: w("it's never zero between"), sb: w("it's the same there and back and if"), via: w('and if you go'), less: w('you never have to'), comp: w('computers use it'), dam: w('to find out how badly'), rew: w('and now comes the reward'), say: w('say two places'), three2: w('three steps away'), far: w('then how far'), six: w('at most six'), bec: w('because you could always'), way: w('by way of yourself'), dt: w("and that's a detour"), dir: w("so the direct way"), look: w("and look at what we've"), only: w('only the rules'), str: w('not a single street'), let_: w('and not a single letter'), pro: w("so we've proved it"), pb: w('for the bird'), pt: w('for the taxi'), pl: w('and for the llama'), once: w('all at once'), next: w('and for every distance'), big: w("that's why nearly"), grp: w('a group is anything'), four: w('four rules'), spc: w('a space is anything'), three3: w('three and in'), y45: w('and in 1945'), eil: w('samuel eilenberg'), ste: w('and norman steenrod'), hom: w('even wrote down'), ask: w('so if a book'), set: w('a space is a set'), t1: w('with this'), t2: w('and this and'), t3: w('and this then'), dq: w("then don't ask"), keep: w('ask what keeps'), brk: w('and what breaks') };
const pop = (b: any, P: THREE.Vector3, k: number) => { b.position.copy(P); b.scale.setScalar(Math.max(1e-3, k)); b.visible = k > 0.01; };
export const shots: Record<string, Shot> = {
	made: {
		a: R.a - 0.4, b: R.what - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, W = ['group', 'field', 'space', 'ring', 'category'], N = [4, 6, 3, 5, 3], X = W.map((_, i) => 960 + (i - 2) * 344), C = W.map((_, i) => card(g, 2, 40 + i)), T = W.map((x, i) => s.word(x, { x: X[i], y: 330, s: 74, it: true, c: IV, in: [R.a - 0.2 + 0.18 * i, 0.6] }));
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), dm = seg(t, R.dont, R.dont + 0.7), ru = R.rules; T.forEach((x, i) => { x.q.y = 330 + 7 * Math.sin(0.8 * t + 1.3 * i); x.o = end * (1 - 0.55 * dm * (1 - seg(t, ru + 0.4, ru + 1.4))); }); C.forEach((c, i) => c.at(t, D.P(X[i], 590 + 7 * Math.sin(0.8 * t + 1.3 * i)), 292 / D.U, 380 / D.U, seg(t, R.makes + 0.2 + 0.16 * i, R.makes + 1.0 + 0.16 * i) * end, 0.75 * win(t, ru + 0.1 + 0.18 * i, ru + 1.2 + 0.18 * i, 0.3, 1.2), N[i], seg(t, R.makes + 0.8 + 0.2 * i, R.makes + 2.2 + 0.2 * i), 1.72)); });
		}
	},
	streets: {
		a: R.what - 0.35, b: R.un - 0.35,
		async make(s) {
			const A = V(0, 0), B = V(4, 0, -3), M = V(1, 0, -4), y = 0.03, C = new City(s, { x: [-19, 22], z: [-28, 10], height: (i, j, r) => 0.10 + 0.20 * r + 0 * i * j, cars: 160, /* the city ends softly before the formulas begin */ far: [2.8, 5.0], mid: V(0.6, 0, -1.6), span: [s.a - 0.5, s.b + 0.5], avoid: () => null }), T = ov(new Taxi(s, 0.27, C.u)), Bd = new Bird(s, 0.40); void skyline;
			const th = (c: any, o = {}) => line(s, () => {}, c, { width: 2.6, halo: 16, waves: 1.4, order: 6, depth: false, ...o }, 120), AB = th('gold'), AM = th('rose'), MB = th('rose'), RT = [th('teal'), th('teal')], pul = bead(V(), 'gold', 0.055, 12), P = [bead(V(), 'gold', 0.075, 10), bead(V(), 'gold', 0.075, 10), bead(V(), 'rose', 0.075, 10)]; s.add(pul, ...P);
			const nm = ['A', 'B', 'C'].map((x, i) => s.word(x, { x: 0, y: 0, s: 62, it: true, c: i === 2 ? RO : IV, in: [[R.what + 0.3, R.what + 0.5, R.det + 0.3][i], 0.6] })), X = 1490, F = [s.tex('d(A,B)\\neq 0', { x: X, y: 330, s: 76, c: IV, in: [R.zero - 0.1, 0.7] }), s.tex('d(A,B)=d(B,A)', { x: X, y: 540, s: 76, c: IV, in: [R.same - 0.1, 0.7] }), s.tex('d(A,B)\\le d(A,C)+d(C,B)', { x: X, y: 750, s: 58, c: IV, in: [R.det + 0.2, 0.7] })]; F.forEach((q) => ground(q, 110, 50, 0.42)); nm.forEach((q) => ground(q, 50, 40));
			const cp = [V(0, y), V(4, y), V(4, y, -3)], v = V(), g5 = card(s, 5, 3), len = [4, 3]; void g5;
			s.on((t) => {
				const up = seg(t, s.a, s.a + 1.2), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), k = up * end, az = key(t, [[s.a - 1, -8], [s.b + 1, 6]]); s.orbit(az, key(t, [[s.a - 1, 58], [R.bird, 60], [R.bird + 1.6, 52], [s.b + 1, 52]]), 12.0, [2.0, 0, -1.9], [-330, 10]); s.cam.near = 0.5; s.cam.far = 200; s.cam.updateProjectionMatrix(); C.at(t, { k, dim: 0.62 - 0.30 * seg(t, R.bird - 0.4, R.bird + 0.8) });
				const L = (l: any, a: THREE.Vector3, b: THREE.Vector3, p: number, e: number) => { l.lay(straight(V(a.x, y, a.z), V(b.x, y, b.z))); l.at(t, p, e); l.mesh && (l.mesh.visible = p > 0.002 && e > 0.003); }, det = win(t, R.det + 0.2, R.bird - 0.2, 0.5, 0.7), bt = seg(t, R.bird - 0.4, R.bird + 0.3), tx = seg(t, R.taxi - 0.1, R.taxi + 0.5);
				[A, B, M].forEach((p, i) => { pop(P[i], V(p.x, y, p.z), i < 2 ? seg(t, R.what + 0.2 + 0.2 * i, R.what + 0.8 + 0.2 * i) * end : det * end); const q = s.px(V(p.x, y, p.z)); nm[i].q.x = q[0] + [-46, 52, -46][i]; nm[i].q.y = q[1] + [34, -30, -34][i]; nm[i].o = end * (i < 2 ? 1 : det > 0.02 ? det : 0); });
				L(AB, A, B, seg(t, R.three + 1.2, R.zero + 0.2), 1.15 * end * (1 - 0.0 * bt)); L(AM, A, M, seg(t, R.det + 0.4, R.det + 1.0), 1.1 * end * det); L(MB, M, B, seg(t, R.det + 0.9, R.det + 1.5), 1.1 * end * det);
				/* there and back */ const z = clamp((t - R.same + 0.1) / 1.0), zz = clamp((t - R.same - 1.0) / 1.0), x = seg(z, 0, 1) - seg(zz, 0, 1); pop(pul, V(4 * x, y, -3 * x), 1.5 * win(t, R.same - 0.2, R.same + 1.9, 0.2, 0.3) * end);
				/* the bird */ const bx = (t - R.bird - 0.1) / 2.3, on = bx > -0.7 && bx < 2.2 ? 1 : 0; Bd.g.position.set(4 * bx, 0.55, -3 * bx); Bd.g.rotation.set(0, Math.atan2(3, 4), 0); Bd.at(2.1 * (t - R.bird), 0.8, on * end * seg(t, R.bird - 0.6, R.bird - 0.1) * (1 - seg(bx, 1.5, 2.1)));
				/* the taxi, along the streets */ const d = 7 * seg(t, R.taxi + 0.3, R.tk + 0.2), a = corner(cp, len, d, 0.2, v); T.g.position.set(v.x, 0, v.z); T.g.rotation.y = a; T.g.scale.setScalar(0.27 * Math.max(1e-3, tx * end)); T.g.visible = tx * end > 0.003; L(RT[0], V(0, 0), V(4, 0), clamp(d / 4), 1.15 * end * tx); L(RT[1], V(4, 0), V(4, 0, -3), clamp((d - 4) / 3), 1.15 * end * tx);
				/* the rules light up, one after the other, for each of the two */ F.forEach((q, i) => { const h = Math.max(win(t, R.keeps + 0.25 * i, R.keeps + 1.0 + 0.25 * i, 0.3, 0.6), win(t, R.bk - 0.1 + 0.18 * i, R.bk + 0.5 + 0.18 * i, 0.2, 0.5), win(t, R.tk - 0.1 + 0.15 * i, R.tk + 0.4 + 0.15 * i, 0.2, 0.4)); q.k = 1 + 0.07 * h; q.o = end * (0.80 + 0.20 * h) ; });
			});
		}
	},
	lemma: {
		a: R.un - 0.35, b: R.comp - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, Wd = ['lemma', 'comma', 'llama'], X = (i: number, c: number) => c + (i - 2) * 182, y0 = [350, 540, 660], C = Wd.map((_, r) => Array.from({ length: 5 }, (_, i) => card(g, 2, 60 + 7 * r + i))), chewing = (t: number) => 0.5 - 0.5 * Math.cos(7.5 * t), Q = Wd.map((x, r) => [...x].map((c, i) => s.word(c, { x: 0, y: 0, s: 132, c: IV, in: [[R.lem - 0.15, R.via + 0.75, R.lla - 0.15][r] + 0.07 * i, 0.5] }))), L = await llama(s, 6), n2 = s.word('2', { x: 1330, y: 505, s: 220, c: RO, in: [R.its2 - 0.1, 0.6] }), th = (c: any, o = {}) => line(g, () => {}, c, { width: 2.6, halo: 15, waves: 1.2, order: 8, depth: false, ...o }, 80), ln = [th('rose'), th('rose')], ar = [th('gold'), th('teal'), th('teal')], AL = 'etaoinshrdlucmfwypvbgk', sp = [0, 2].map((r) => Array.from({ length: 5 }, (_, i) => s.live((t: number) => AL[Math.floor(Math.abs(Math.sin(Math.floor(t * 5.5 + 0.37 * i) * 12.9898 + i * 78.2 + r * 37.7) * 43758.5453) % 1 * 22)], { x: 0, y: 0, s: 132, c: 'rgba(246,239,221,.30)', in: [s.a + 0.35 + 0.08 * i + 0.2 * r, 0.4], out: [(r ? R.lla : R.lem) - 0.3 + 0.07 * i, 0.2] }))), nb = [s.word('2', { x: 0, y: 0, s: 92, c: TE, in: [R.via + 1.7, 0.5] }), s.word('3', { x: 0, y: 0, s: 92, c: TE, in: [R.via + 2.0, 0.5] })], pul = bead(V(), 'gold', 0.07, 12); g.add(pul);
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), v3 = seg(t, R.via - 0.1, R.via + 0.9), cx = lerp(740, 740, v3), Y = [lerp(350, 230, v3), 520, lerp(650, 810, v3)], same = win(t, R.sb - 0.2, R.via - 0.3, 0.3, 0.4);
				C.forEach((c, r) => c.forEach((k, i) => { const on = r === 1 ? v3 : seg(t, s.a + 0.1 + 0.2 * r + 0.06 * i, s.a + 0.8 + 0.2 * r + 0.06 * i), df = i === 1 || i === 2, sc = win(t, R.count + 0.1 + 0.22 * i, R.count + 0.45 + 0.22 * i, 0.15, 0.3), hit = df && r !== 1 ? seg(t, i === 1 ? R.sec : R.thi, (i === 1 ? R.sec : R.thi) + 0.4) * (1 - 0.6 * v3) : 0; k.at(t, D.P(X(i, cx), Y[r]), 158 / D.U, 196 / D.U, on * end, 0.7 * sc + 0.95 * hit, 0); if (r !== 1) { const z = sp[r / 2][i]; z.q.x = X(i, cx); z.q.y = Y[r] - 6; } const q = Q[r][i]; q.q.x = X(i, cx); q.q.y = Y[r] - 6; q.o = end * (r === 1 ? v3 : 1); q.q.c = hit > 0.5 ? RO : IV; }));
				[1, 2].forEach((i, j) => { const a = D.P(X(i, cx), Y[0] + 104), b = D.P(X(i, cx), Y[2] - 104); ln[j].lay(straight(a, b)); ln[j].at(t, seg(t, j ? R.thi : R.sec, (j ? R.thi : R.sec) + 0.4), 1.2 * end * (1 - v3)); });
				/* the llama comes to look, and is a little offended */ /* it walks in from the right, stands, and at the word joke it looks at us */ const ar1 = arrive(t, R.lla + 2.4), tn = seg(t, R.joke - 0.1, R.joke + 0.9) * (1 - seg(t, R.nz + 0.2, R.nz + 1.2)), bl = win(t, R.joke + 1.25, R.joke + 1.5, 0.1, 0.12); L.at({ x: 1640 + 510 * ar1.d, y: 768, w: 510, k: seg(t, R.lla - 1.8, R.lla - 1.7) * (1 - v3) * end, flip: true }, t < R.lla + 2.4 ? ar1.p : { turn: tn, blink: bl, chew: chewing(t) * win(t, R.lla + 2.9, R.joke - 0.5, 0.4, 0.4) + chewing(t) * seg(t, R.nz + 1.4, R.nz + 1.9) }); n2.q.x = 1330; n2.q.y = 485; n2.k = 1 + 0.12 * win(t, R.nz, R.nz + 1.0, 0.3, 0.5); n2.o = end * (1 - v3);
				/* there and back */ const xx = clamp((t - R.sb) / 0.9), yy = clamp((t - R.sb - 1.0) / 0.9), e = seg(xx, 0, 1) - seg(yy, 0, 1); pop(pul, D.P(1180, lerp(Y[0], Y[2], e)), 1.3 * same * end); void ar;
				/* by way of a third word */ const bow = (l: any, ya: number, yb: number, out: number, p: number, kk: number) => { const a = D.P(1190, ya), b = D.P(1190, yb); l.lay((x: number, o: THREE.Vector3) => { o.lerpVectors(a, b, x); o.x += (out / D.U) * Math.sin(Math.PI * x) ** 0.8; return o; }); l.at(t, p, 1.15 * kk * end); }; bow(ar[1], Y[0] + 26, Y[1] - 26, 90, seg(t, R.via + 1.0, R.via + 1.7), 1); bow(ar[2], Y[1] + 26, Y[2] - 26, 90, seg(t, R.via + 1.5, R.via + 2.2), 1); bow(ar[0], Y[0] - 10, Y[2] + 10, 330, seg(t, R.less - 0.4, R.less + 0.6), 1 + 0.3 * win(t, R.less + 0.6, R.less + 1.6, 0.3, 0.6)); nb[0].q.x = nb[1].q.x = 1348; nb[0].q.y = (Y[0] + Y[1]) / 2; nb[1].q.y = (Y[1] + Y[2]) / 2; nb.forEach((q) => (q.o = end));
			});
			const d2 = s.word('2', { x: 1600, y: 520, s: 140, c: GO, in: [R.less + 0.2, 0.5] }); s.on((t) => { d2.o = 1 - seg(t, s.b - 0.6, s.b - 0.05); }); void [VI, TAU];
		}
	},
	bits: {
		a: R.comp - 0.35, b: R.rew - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, N = 9, a = [1, 0, 1, 1, 0, 0, 1, 0, 1], bad = [2, 5, 6], X = (i: number) => 960 + (i - 4) * 172, C = [0, 1].map((r) => Array.from({ length: N }, (_, i) => card(g, 2, r * 20 + i))), Q = [0, 1].map((r) => a.map((x, i) => s.live((t: number) => String(r && bad.includes(i) && t > R.dam + 0.25 + 0.35 * bad.indexOf(i) ? 1 - x : x), { x: X(i), y: r ? 660 : 390, s: 112, c: IV, in: [s.a + 0.15 + 0.05 * i + (r ? 0.7 : 0), 0.5] })));
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); C.forEach((c, r) => c.forEach((k, i) => { const j = bad.indexOf(i), h = j >= 0 ? seg(t, R.dam + 0.2 + 0.35 * j, R.dam + 0.5 + 0.35 * j) : 0; k.at(t, D.P(X(i), r ? 666 : 396), 148 / D.U, 176 / D.U, seg(t, s.a + 0.05 * i + (r ? 0.7 : 0), s.a + 0.6 + 0.05 * i + (r ? 0.7 : 0)) * end, 0.95 * h, 0); (Q[r][i] as any).o = end; (Q[r][i].q as any).c = h > 0.4 ? RO : IV; })); });
		}
	},
	six: {
		a: R.rew - 0.35, b: R.look - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, u = 0.86, th = (c: any, o = {}) => line(g, () => {}, c, { width: 2.8, halo: 16, waves: 1.2, order: 8, depth: false, ...o }, 160), ri = [1, 2, 3].map((i) => th('blue', { width: i === 3 ? 2.0 : 1.2, halo: i === 3 ? 13 : 6, waves: 0.8, order: 3 })), a = th('gold'), b = th('gold'), c = th('rose'), me = bead(V(), 'gold', 0.10, 12), P = [bead(V(), 'teal', 0.09, 12), bead(V(), 'teal', 0.09, 12)], st = Array.from({ length: 4 }, () => bead(V(), 'gold', 0.045, 11)); g.add(me, ...P, ...st);
			const you = s.word('you', { x: 0, y: 0, s: 60, it: true, c: IV, in: [R.say + 1.0, 0.6] }), n = [s.word('3', { x: 0, y: 0, s: 96, c: GO, in: [R.three2 + 0.2, 0.5] }), s.word('3', { x: 0, y: 0, s: 96, c: GO, in: [R.three2 + 0.45, 0.5] })], q = s.word('?', { x: 0, y: 0, s: 110, c: RO, in: [R.far, 0.5], out: [R.six - 0.35, 0.3] }), f = s.tex('\\textcolor{#f28db6}{d}\\,\\le\\,3+3', { x: 1500, y: 470, s: 128, c: IV, in: [R.six + 0.1, 0.7] }), f6 = s.tex('=\\,6', { x: 1500, y: 640, s: 128, c: IV, in: [R.six + 0.6, 0.6] });
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), cx = lerp(960, 640, seg(t, R.far - 0.2, R.six + 0.2)), C = D.P(cx, 540), a0 = 2.35 + 0.10 * Math.sin(0.5 * t), a1 = 0.55 + 0.10 * Math.sin(0.43 * t + 1), A = go(C, a0, 3 * u), B = go(C, a1, 3 * u); ri.forEach((l, i) => { const r = (i + 1) * u; l.lay((x: number, o: THREE.Vector3) => o.set(C.x + r * Math.cos(TAU * x), C.y + r * Math.sin(TAU * x), 0)); l.at(t, 1, (i === 2 ? 0.75 : 0.42) * seg(t, s.a + 0.2 + 0.3 * i, s.a + 1.2 + 0.3 * i) * end); }); pop(me, C, seg(t, s.a + 0.1, s.a + 0.7) * end * 1.0); P.forEach((p, i) => pop(p, i ? B : A, seg(t, R.say + 0.15 + 0.25 * i, R.say + 0.7 + 0.25 * i) * end));
				const wy = win(t, R.bec, R.dir - 0.1, 0.4, 0.6); a.lay(straight(A, C)); b.lay(straight(C, B)); a.at(t, seg(t, R.three2 - 0.3, R.three2 + 0.4), (1.05 + 0.35 * wy) * end); b.at(t, seg(t, R.three2, R.three2 + 0.7), (1.05 + 0.35 * wy) * end); c.lay(straight(A, B)); c.at(t, seg(t, R.far, R.far + 1.1), (1.1 + 0.4 * win(t, R.dir, R.dir + 1.4, 0.3, 0.7)) * end); st.forEach((p, i) => pop(p, go(C, i < 2 ? a0 : a1, ((i % 2) + 1) * u), seg(t, R.three2 + 0.1 * i, R.three2 + 0.4 + 0.1 * i) * end));
				/* one goes from the one place to the other, by way of oneself */ const z = clamp((t - R.bec - 0.3) / (R.way + 0.9 - R.bec - 0.3)), W = z < 0.5 ? A.clone().lerp(C, 2 * z) : C.clone().lerp(B, 2 * z - 1); const wk = win(t, R.bec + 0.1, R.way + 1.3, 0.3, 0.4) * end; if (wk > 0.02) pop(me, W, 1.15); const lab = (x: any, p: THREE.Vector3, dx: number, dy: number) => { const [sx, sy] = [960 + p.x * D.U, 540 - p.y * D.U]; x.q.x = sx + dx; x.q.y = sy + dy; x.o = end; }; lab(you, C, 0, 66); lab(n[0], A.clone().lerp(C, 0.5), -44, 40); lab(n[1], B.clone().lerp(C, 0.5), 44, 40); lab(q, A.clone().lerp(B, 0.5), 0, -66); f.o = f6.o = end;
			});
		}
	},
	everyone: {
		a: R.look - 0.35, b: R.big - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, X = [420, 960, 1500], Cd = X.map((_, i) => card(g, 2, 80 + i)), FT = Array.from({ length: 12 }, (_, i) => card(g, 1, 90 + i)), T = await pic(s, 'taxi', 12), Bd = await sheet(s, 'gull', 12), L = await llama(s, 12), top = card(g, 2, 3), six = [0, 1, 2].map((i) => s.tex('\\le 6', { x: X[i], y: 846, s: 92, c: TE, in: [[R.pb, R.pt, R.pl][i] + 0.1, 0.5] })), rl = ['1', '2', '3'].map((x, i) => s.word(x, { x: 960 + (i - 1) * 190, y: 300, s: 100, c: GO, in: [R.only - 0.1 + 0.12 * i, 0.5] })), th = line(g, () => {}, 'gold', { width: 1, order: 1 }, 10); void th;
			const rc = [0, 1, 2].map((i) => card(g, 2, 70 + i)), qs = [0, 1, 2].map((i) => s.word('?', { x: 0, y: 0, s: 130, c: VI, in: [R.next + 1.1 + 0.3 * i, 0.5] })), qf = [0, 1, 2].map((i) => s.tex('\\le 6', { x: 0, y: 0, s: 63, c: TE, in: [R.next + 1.35 + 0.3 * i, 0.5] }));
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), nx = seg(t, R.next - 0.25, R.next + 0.85); void top;
				rc.forEach((c, i) => { const k = seg(t, s.a + 0.1 + 0.12 * i, s.a + 0.7 + 0.12 * i) * end; c.at(t, D.P(960 + (i - 1) * 190, 306), 160 / D.U, 160 / D.U, k, 0.9 * win(t, R.only, R.pro, 0.4, 0.8), 0); rl[i].o = end; });
/* the three step closer together and make room for those that nobody has thought of yet */ const z = lerp(1, 0.60, nx), XX = (i: number) => lerp(X[Math.min(i, 2)], 960 + (i - 2.5) * 292, nx), YC = lerp(690, 680, nx), fl = 9 * Math.sin(1.7 * t);
				X.forEach((_, i) => { const a = s.a + 0.5 + 0.25 * i, h = Math.max(seg(t, [R.pb, R.pt, R.pl][i] - 0.1, [R.pb, R.pt, R.pl][i] + 0.4), 0.8 * win(t, [R.str, R.str, R.let_][i] - 0.1, [R.str, R.str, R.let_][i] + 0.9, 0.2, 0.5)), k = seg(t, a, a + 0.7) * end, x = XX(i); Cd[i].at(t, D.P(x, YC), (440 * z) / D.U, (510 * z) / D.U, k, 0.25 + 0.6 * h, 0); six[i].q.x = x; six[i].q.y = YC + 160 * z; six[i].k = lerp(1, 0.68, nx); six[i].o = end; if (!i) Bd.at({ x: x + 6 * z, y: YC + (-70 + fl) * z, w: 470 * z, k }, Math.floor(t * 17) % 8); else if (i === 1) T.at({ x, y: YC - 42 * z + 0.7 * Math.sin(31 * t) * Math.sin(2.3 * t), w: 400 * z, k }); else L.at({ x: x + 3 * z, y: YC + 82 * z, w: 290 * z, k }, { turn: seg(t, R.pl - 0.2, R.pl + 0.8) * (1 - seg(t, R.next - 0.3, R.next + 0.8)), blink: win(t, R.pl + 1.15, R.pl + 1.4, 0.1, 0.12), chew: 0.5 - 0.5 * Math.cos(7.5 * t) }); });
				for (let i = 3; i < 6; i++) { const a = R.next + 0.8 + 0.3 * (i - 3), k = seg(t, a, a + 0.8) * end; FT[i].at(t, D.P(XX(i), YC), (440 * z) / D.U, (510 * z) / D.U, k * (1 - 0.18 * (i - 3)), 0.35, 0); qs[i - 3].q.x = qf[i - 3].q.x = XX(i); qs[i - 3].q.y = YC - 60 * z; qf[i - 3].q.y = YC + 160 * z; qs[i - 3].o = qf[i - 3].o = end; }
			});
		}
	},
	bigwords: {
		a: R.big - 0.35, b: R.y45 - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, X = [600, 1320], C = X.map((_, i) => card(g, 2, 100 + i)), T = ['group', 'space'].map((x, i) => s.word(x, { x: X[i], y: 265, s: 96, it: true, c: IV, in: [s.a + 0.3 + 0.25 * i, 0.7] })), N = [4, 3], Q = N.map((n, c) => Array.from({ length: n }, (_, i) => s.word(String(i + 1), { x: X[c] - 170, y: 0, s: 78, c: GO, in: [[R.four - 0.5, R.three3 - 0.6][c] + 0.13 * i, 0.4] }))), bars = N.map((n, c) => Array.from({ length: n }, (_, i) => card(g, 3, 200 + 10 * c + i)));
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); X.forEach((x, c) => { const on = [R.grp, R.spc][c], h = win(t, on, on + 2.3, 0.4, 0.8), k = seg(t, s.a + 0.2 + 0.25 * c, s.a + 1.0 + 0.25 * c) * end; C[c].at(t, D.P(x, 640), 520 / D.U, 600 / D.U, k, 0.7 * h, 0); T[c].k = 1 + 0.05 * h; T[c].o = end; Q[c].forEach((q, i) => { const y = 640 + (i - (N[c] - 1) / 2) * 134, a = s.a + 0.7 + 0.25 * c + 0.13 * i, a2 = [R.four - 0.5, R.three3 - 0.6][c] + 0.13 * i; q.q.y = y - 4; q.q.x = x - 180; q.o = end; bars[c][i].at(t, D.P(x + 42, y), 340 / D.U, 88 / D.U, seg(t, a, a + 0.5) * end, 0.10 + 0.85 * seg(t, a2, a2 + 0.3) * (1 - 0.6 * seg(t, a2 + 1.4, a2 + 2.2)), 2, 1, 0.32); }); }); });
		}
	},
	e_s: {
		a: R.y45 - 0.35, b: R.ask - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, E = await who(s, 'eilenberg', { x: 380, y: 400, w: 540, in: [R.eil - 0.2, 0.9], size: 56 }), S = await who(s, 'steenrod', { x: 1540, y: 400, w: 540, in: [R.ste - 0.2, 0.9], size: 56 }), C = card(g, 2, 9), h = s.tex('H_n', { x: 960, y: 330, s: 150, c: GO, in: [R.hom + 0.4, 0.7] }), y = s.word('1945', { x: 960, y: 905, s: 78, it: true, c: GO, in: [R.y45 + 0.2, 0.7] });
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); [...E, ...S].forEach((i) => (i.o = end)); C.at(t, D.P(960, 500), 420 / D.U, 620 / D.U, seg(t, s.a + 0.1, s.a + 0.9) * end, 0.5 * seg(t, R.hom, R.hom + 0.7), 7, seg(t, R.hom + 0.2, R.hom + 2.0), 1.95); h.o = y.o = end; });
		}
	},
	gate: {
		a: R.ask - 0.35, b: words('tree')('so now we have') - 0.4,
		async make(s) {
			const D = stand(s), g = D.g, T = s.tex('\\textit{A space is a set with }\\ldots', { x: 960, y: 170, s: 76, c: IV, in: [s.a + 0.25, 0.8] }), on = [R.t1, R.t2, R.t3], C = on.map((_, i) => card(g, 2, 300 + i)), Q = on.map((a, i) => s.word(String(i + 1), { x: 0, y: 0, s: 110, c: GO, in: [a - 0.1, 0.4] })), N = 22, B = Array.from({ length: N }, (_, i) => { const b = bead(V(), (['teal', 'violet', 'gold', 'rose', 'blue'] as any)[i % 5], 0.12, 12); g.add(b); return b; });
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), go2 = R.dq + 0.2; T.o = end; on.forEach((a, i) => { const x = 740 + 220 * i; C[i].at(t, D.P(x, 580), 170 / D.U, 520 / D.U, seg(t, a - 0.2, a + 0.4) * end, 0.35 + 0.5 * win(t, a, a + 0.6, 0.2, 0.5), 0); Q[i].q.x = x; Q[i].q.y = 392; Q[i].o = end; });
				/* everything that comes along has to pass the three rules; most of it does, some of it does not */ B.forEach((b, i) => { const bad = i % 4 === 2, wh = 1 + (i % 3), a = go2 + 0.33 * i, x = (t - a) / 2.6, lane = 540 + 60 * ((i * 2) % 4) - 30, stop = 740 + 220 * (wh - 1) - 84, sx = lerp(300, 1700, x); let px = sx, py = lane, k = win(x, -0.02, 1.0, 0.08, 0.1); if (bad) { const xs = (stop - 300) / 1400; if (x > xs) { const d = x - xs; px = stop - 420 * d; py = lane + 900 * d * d; k = 1 - seg(d, 0.18, 0.42); } } pop(b, D.P(px, py), (x > -0.02 ? k : 0) * end); });
			});
			void [R.brk, R.keep, clamp];
		}
	}
};
