// the same frame twice: once with one empty square in it, once with two. And half of it, as James Garfield drew it
import { THREE, type Shot, words, seg, lerp, key, clamp, V, Wire, Panels, who, by, rnd, GO, TE, VI } from './kit5';
import { Slab, type P2 } from './slab';
import { PROOFS } from './proofs';
const w = words('proof');
const ease2 = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** the four triangles in a frame of side a + b; how far each of the two that move has come: `f` the fourth along its channel, `l` and `d` the third, left and down */
export const four = (a: number, b: number, f = 0, l = 0, d = 0): P2[][] => { const S = a + b, T: P2[][] = [[[0, 0], [a, 0], [0, b]], [[S, 0], [S, a], [a, 0]], [[S, S], [b, S], [S, a]], [[0, S], [0, b], [b, S]]]; T[2] = T[2].map(([x, y]) => [x - b * l, y - a * d]); T[3] = T[3].map(([x, y]) => [x + a * f, y - b * f]); return T; };
const TINT = ['blue', 'blue', 'blue', 'blue'] as const;
/** one frame with its four triangles and the lines around its empty squares */
class Frame {
	g = new THREE.Group(); T: Slab[]; W: Wire; c: Wire; q: Wire; pc: Panels; pa: Panels; pb: Panels;
	constructor(p: { add: (o: any) => any }, public u: number) {
		p.add(this.g); this.T = TINT.map((t) => (void t, new Slab(this.g, 3, { op: 0.94, ed: 0.13, order: 2 }))); const sq = (c: any, o: any = {}) => { const W = new Wire([V(), V(), V(), V()], [[0, 1], [1, 2], [2, 3], [3, 0]], { width: 2, halo: 13, tint: c, order: 5, ...o }); this.g.add(W.mesh); return W; };
		this.W = sq('ivory', { width: 2.2 }); this.c = sq('violet'); this.q = new Wire(Array.from({ length: 7 }, () => V()), [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 6], [6, 2]], { width: 2, halo: 13, tint: ['gold', 'gold', 'gold', 'gold', 'teal', 'teal', 'teal', 'teal'], order: 5 }); this.g.add(this.q.mesh);
		const pn = (t: any) => { const P = new Panels([[0, 1, 2, 3]], { tint: t, mix: 0.4, op: 0.42, ed: 0.3, order: 1, write: false }); this.g.add(P.m); return P; }; this.pc = pn('violet'); this.pa = pn('gold'); this.pb = pn('teal');
	}
	p(x: number, y: number, S: number, z = 0) { return V((x - S / 2) * this.u, (y - S / 2) * this.u, z); }
	/** legs, moves of the triangles, strengths: glass k, frame fr, light of the square c and of the squares a and b */
	set(t: number, a: number, b: number, m: { f?: number; l?: number; d?: number; k?: number; fr?: number; c?: number; ab?: number; pc?: number; pab?: number; each?: (i: number) => number; lift?: (i: number) => number }) {
		const S = a + b, u = this.u, D = four(a, b, m.f, m.l, m.d), h = 0.16; D.forEach((q, i) => { const k = (m.each?.(i) ?? 1) * (m.k ?? 1), z = m.lift?.(i) ?? 0, cx = (q[0][0] + q[1][0] + q[2][0]) / 3, cy = (q[0][1] + q[1][1] + q[2][1]) / 3, e = 0.985; this.T[i].put(q.map(([x, y]) => [(cx + (x - cx) * e - S / 2) * u, (cy + (y - cy) * e - S / 2) * u]) as P2[], z, h).fade(k); this.T[i].p.u.uTime.value = t; });
		const P = (x: number, y: number, z = 0.17) => this.p(x, y, S, z); this.W.set([P(0, 0), P(S, 0), P(S, S), P(0, S)]); this.W.at(t, 0.95 * (m.fr ?? 1)); const C = [P(a, 0), P(S, a), P(b, S), P(0, b)]; this.c.set(C); this.c.at(t, 1.1 * (m.c ?? 0)); this.pc.put([P(a, 0, 0.02), P(S, a, 0.02), P(b, S, 0.02), P(0, b, 0.02)]).fade(m.pc ?? 0);
		const A = [P(0, b), P(a, b), P(a, S), P(0, S)], B = [P(a, a), P(S, a), P(S, S), P(a, S)]; this.q.set([A[0], A[1], A[2], A[3], ...[B[0], B[1], B[2]]].slice(0, 7)); this.pa.put(A).fade(m.pab ?? 0); this.pb.put(B).fade(m.pab ?? 0); this.q.at(t, 1.1 * (m.ab ?? 0)); for (const x of [this.pc, this.pa, this.pb]) x.u.uTime.value = t;
	}
}
export const shots: Record<string, Shot> = {
	frame: {
		a: w('take four copies') - 0.4, b: w('people have found more than') - 0.35,
		make(s) {
			const put = w('and put them in a frame'), corner = w('one in every corner'), em = w("there's some empty space"), sq = w("it's a square"), cs = w('each of its sides is c'), c2 = w('so the empty space is c squared'), sl = w('now slide the triangles'), two = w('there are two empty squares'), a2 = w('this one is a squared'), b2 = w('and that one is b squared'), same = w("it's the same frame"), just = w('so there has to be just'), ask = w('and nobody ever asked'), ch = w('change the triangle');
			const G = new THREE.Group(), u = 0.86; s.add(G); const L = new Frame(G, u), R = new Frame(G, u), v = V();
			const lab = (src: string, c: string, z: number, i: number, o?: number) => s.tex(src, { x: 0, y: 0, s: z, c, in: [i, 0.6], ...(o ? { out: [o, 0.5] as [number, number] } : {}) });
			const la = lab('a', GO, 52, w('a and b are') - 99 > 0 ? 0 : s.a + 1.2, put - 0.4), lb = lab('b', TE, 52, s.a + 1.2, put - 0.4), lc = lab('c', VI, 52, s.a + 1.5, put - 0.4), C1 = lab('c', VI, 58, cs + 0.2, c2 + 0.35), CC = lab('c^2', VI, 96, c2 + 0.5), CC2 = lab('c^2', VI, 96, same + 0.9), AA = lab('a^2', GO, 74, a2 + 0.2), BB = lab('b^2', TE, 96, b2 + 0.2);
			const eq = s.tex(`\\p{l}{\\textcolor{${VI}}{c^2}}\\p{r}{{}=\\textcolor{${GO}}{a^2}+\\textcolor{${TE}}{b^2}}`, { x: 960, y: 985, s: 84, parts: { l: { in: [just + 0.2, 0.7] }, r: { in: [w('empty space as before') - 0.1, 0.9] } } });
			s.on((t) => {
				const spl = seg(t, same - 0.3, same + 1.5), a = key(t, [[ch + 0.2, 1.4], [ch + 1.6, 0.75], [ch + 3.6, 2.05], [ch + 5.4, 1.4]]), S = 3.4, b = S - a, f = ease2((t - sl - 0.7) / 1.7), l = ease2((t - sl - 2.3) / 1.25), d = ease2((t - sl - 3.4) / 1.0), on = seg(t, just, just + 0.8);
				s.orbit(lerp(-13, 13, seg(t, s.a - 5, s.b + 5)), lerp(24, 15, seg(t, put, sl)) - 7 * spl, lerp(14, 10.9, seg(t, put, em)) + 3.1 * spl, [0, 0, 0], [0, lerp(0, -62, spl)]);
				/* the four copies: first one triangle in the middle, then four of them, each flies to its own corner */ const st = (i: number) => seg(t, put - 0.3 + 0.16 * i, put + 1.2 + 0.16 * i); void st;
				R.g.position.x = lerp(0, 2.35, spl); L.g.position.x = lerp(0, -2.35, spl);
				const m = (i: number) => seg(t, put - 0.1 + 0.34 * i, put + 1.35 + 0.34 * i); R.set(t, a, b, { f, l, d, each: (i) => (i ? seg(t, s.a + 0.9 + 0.35 * i, s.a + 1.4 + 0.35 * i) : seg(t, s.a + 0.1, s.a + 0.9)), lift: (i) => 0.02 + 0 * m(i), fr: seg(t, put + 0.2, put + 1.4), c: Math.max(0, seg(t, em + 0.2, sq + 0.6) - seg(t, sl - 0.2, sl + 0.5)), pc: 0.9 * seg(t, em, em + 0.8) * (1 - seg(t, sl - 0.2, sl + 0.5)), ab: seg(t, two - 0.1, two + 0.7), pab: 0.9 * seg(t, two - 0.1, two + 0.8) });
				/* before the frame is there, each copy sits beside the others: a row of four in the middle of the picture */ const row = 1 - seg(t, put - 0.2, put + 1.6), D = four(a, b); if (row > 0) D.forEach((q, i) => { const e = 1 - seg(t, put - 0.2 + 0.2 * i, put + 1.2 + 0.2 * i), cx = (q[0][0] + q[1][0] + q[2][0]) / 3 - S / 2, cy = (q[0][1] + q[1][1] + q[2][1]) / 3 - S / 2, tx = [-3.6, -1.2, 1.2, 3.6][i] - 0, turn = -i * (Math.PI / 2) * e, z = 0.02 + 0.5 * Math.sin(Math.PI * e), X = lerp(cx, tx / 1, e), Y = lerp(cy, 0, e); const Q = q.map(([x, y]) => { const dx = x - S / 2 - cx, dy = y - S / 2 - cy; return [(X + dx * Math.cos(turn) - dy * Math.sin(turn)) * u, (Y + dx * Math.sin(turn) + dy * Math.cos(turn)) * u] as P2; }); R.T[i].put(Q, z, 0.16); });
				L.g.visible = t > same - 0.4; if (L.g.visible) L.set(t, a, b, { k: seg(t, same - 0.1, same + 0.9), fr: seg(t, same - 0.1, same + 0.9), c: seg(t, same + 0.5, same + 1.3), pc: 0.9 * seg(t, same + 0.4, same + 1.2) });
				G.updateMatrixWorld(true); const at = (F: Frame, x: number, y: number) => F.g.localToWorld(v.copy(F.p(x, y, S, 0.02))).clone();
				/* names of the sides of the first triangle, while it still stands alone */ const q0 = (x: number, y: number) => at(R, x, y); const cx = a / 3, cy = b / 3, W0 = (x: number, y: number) => q0(S / 2 - 3.6 + x - cx, S / 2 + y - cy); by(s, la, W0(a / 2, 0), 0, 44); by(s, lb, W0(0, b / 2), -40, 0); by(s, lc, W0(a / 2, b / 2), 30, -30); void on;
				by(s, C1, at(R, (a + S) / 2, a / 2), -46, -40); by(s, CC, at(R, S / 2, S / 2)); CC.o = 1 - seg(t, sl - 0.3, sl + 0.4); by(s, CC2, at(L, S / 2, S / 2)); by(s, AA, at(R, a / 2, b + a / 2)); by(s, BB, at(R, a + b / 2, a + b / 2)); AA.k = clamp(0.5 + 0.36 * a, 0.62, 1.12); BB.k = clamp(0.4 + 0.3 * b, 0.62, 1.12); void eq;
			});
		}
	},
	// a wall of real proofs, one drawing on every card, and then the one that is half of our picture
	wall: {
		a: w('people have found more than') - 0.4, b: w('one of them is by james') - 0.35,
		make(s) {
			const G = new THREE.Group(); s.add(G); const C = 26, N = C * 14, P: THREE.Vector3[] = [], E: [number, number][] = [], K: any[] = [], tint = ['gold', 'teal', 'violet', 'ice', 'ivory'] as const;
			for (let i = 0; i < N; i++) { const c = i % C, r = Math.floor(i / C), a = 0.6 + 0.66 * rnd(i, 1), d = PROOFS[(c * 3 + r * 7 + Math.floor(3 * rnd(r, 5))) % PROOFS.length](a, 1), o = P.length, xs = d.P.map((p) => p[0]), ys = d.P.map((p) => p[1]), sz = 0.7 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2; for (const p of d.P) P.push(V(c - (C - 1) / 2 + (p[0] - mx) * sz, (r - 6.5) * 0.99 + (p[1] - my) * sz)); for (const [q, h, col] of d.E) { E.push([o + q, o + h]); K.push(tint[col]); } }
			const W = new Wire(P, E, { width: 1.2, halo: 8, tint: K, order: 3 }); G.add(W.mesh);
			s.on((t) => { const x = clamp((t - s.a) / (s.b - s.a)), z = x * x * (3 - 2 * x), d = 5.2 * Math.pow(33 / 5.2, z), q = (d - 5.2) / 27.8; W.u.cw.value = lerp(1.25, 0.5, Math.sqrt(q)); W.u.hw.value = lerp(9, 3.2, Math.sqrt(q)); W.at(t, seg(t, s.a, s.a + 0.7) * lerp(1, 0.9, q)); s.orbit(lerp(-20, 0, z), lerp(6, 0, z), d, [lerp(-1.5, 0, Math.sqrt(q)), lerp(0.9, 0, Math.sqrt(q)), 0]); });
		}
	},
	garfield: {
		a: w('one of them is by james') - 0.4, b: words('stairs')('but wait what if the taxi') - 0.35,
		async make(s) {
			const he = w('he only needed half'), pr = w('five years later'), G = new THREE.Group(), u = 0.98; s.add(G); const F = new Frame(G, u), a = 1.4, b = 2.0, S = a + b, X = -2.05;
			// the half that stays: two triangles and half of the empty square; the cut runs from corner to corner of that square
			const H = [new Slab(G, 3, { tint: 'violet', mix: 0.4, op: 0.5, ed: 0.22, order: 1 }), new Slab(G, 3, { tint: 'violet', mix: 0.4, op: 0.5, ed: 0.22, order: 1 })], cut = new Wire([V(), V(), V(), V()], [[0, 1], [1, 2], [2, 3], [3, 0]], { width: 2.4, halo: 15, tint: 'gold', order: 5.2 }); G.add(cut.mesh); void H;
			await who(s, 'garfield', { x: 1390, y: 330, w: 500, size: 54, in: s.a + 0.5 }); const v = V();
			const L = s.tex(`\\tfrac12(\\textcolor{${GO}}{a}+\\textcolor{${TE}}{b})^2=2\\cdot\\tfrac12\\textcolor{${GO}}{a}\\textcolor{${TE}}{b}+\\tfrac12\\textcolor{${VI}}{c}^2`, { x: 1390, y: 850, s: 54, in: [pr + 0.2, 0.9] }), ta = s.tex('a', { x: 0, y: 0, s: 50, c: GO, in: he + 1.2 }), tb = s.tex('b', { x: 0, y: 0, s: 50, c: TE, in: he + 1.2 }), ta2 = s.tex('a', { x: 0, y: 0, s: 50, c: GO, in: he + 1.2 }), tb2 = s.tex('b', { x: 0, y: 0, s: 50, c: TE, in: he + 1.2 }), tc = s.tex('c', { x: 0, y: 0, s: 50, c: VI, in: he + 1.5 }), tc2 = s.tex('c', { x: 0, y: 0, s: 50, c: VI, in: he + 1.5 }); void L;
			s.on((t) => { const k = seg(t, s.a + 0.1, s.a + 1), off = seg(t, he + 0.2, he + 1.7), gone = 1 - seg(t, he + 0.7, he + 1.7), D = four(a, b); s.orbit(lerp(-14, 2, seg(t, s.a - 3, s.b + 4)), lerp(16, 9, seg(t, s.a - 3, s.b + 4)), 14, [0, 0, 0], [0, 0]);
				const P = (x: number, y: number, o = 0): P2 => [(x - S / 2) * u + X - o * 0.9, (y - S / 2) * u + o * 0.6], half = [0, 0, 0, 0]; void half; F.g.visible = true; D.forEach((q, i) => { const m = i === 0 || i === 3 ? off : 0; F.T[i].put(q.map(([x, y]) => P(x, y, m)) as P2[], 0, 0.16).fade(k * (i === 0 || i === 3 ? gone : 1)); F.T[i].p.u.uTime.value = t; });
				H[0].put([P(a, 0), P(S, a), P(b, S)], 0, 0.05).fade(0.9 * k); H[1].put([P(a, 0, off), P(b, S, off), P(0, b, off)], 0, 0.05).fade(0.9 * k * gone); H.forEach((h) => (h.p.u.uTime.value = t)); for (const x of [F.W, F.c, F.q]) x.mesh.visible = false; for (const x of [F.pc, F.pa, F.pb]) x.fade(0);
				const Q = ([P(a, 0), P(S, 0), P(S, S), P(b, S)] as P2[]).map(([x, y]) => V(x, y, 0.17)); cut.set(Q); cut.p1[3] = 1; cut.at(t, 1.15, seg(t, he + 0.1, he + 1.9), 0); const at = (x: number, y: number) => { const p = P(x, y); return v.set(p[0], p[1], 0.1).clone(); };
				by(s, tb, at((a + S) / 2, 0), 0, 46); by(s, ta, at(S, a / 2), 44, 0); by(s, tb2, at(S, a + b / 2), 44, 0); by(s, ta2, at((b + S) / 2, S), 0, -46); by(s, tc, at((a + S) / 2, a / 2), -20, -34); by(s, tc2, at((S + b) / 2, (S + a) / 2), -36, -10); });
		}
	}
};
