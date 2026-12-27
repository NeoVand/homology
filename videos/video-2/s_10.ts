// al-Khwarizmi's riddle, solved with tiles
import { THREE, type Shot, words, seg, win, lerp, key, row } from '../v1/eng';
import { V, block, pin, NumberLine, pane, toned, arch, dart } from './parts';
import { Thread } from '../v1/thread';
import { who } from '../v1/who';
import type { PaletteName } from '$lib/three/materials';
const w = words('baghdad'), U = 0.44; // one unit of the drawing: the tiles are true to scale, x is three
export const shots: Record<string, Shot> = {
	// 26 · the book from Baghdad, and the two words it gave us
	khwarizmi: {
		a: w('and that brings us') - 0.6, b: w("there isn't a single") - 0.2,
		async make(s) {
			const n = w('muhammad ibn musa'), al = w('al jabr'), ag = w('algebra comes'), kh = w('the word algorithm'), hi = w('comes from his'); void hi; await who(s, 'al-khwarizmi', { x: 560, y: 455, w: 620, in: [n - 0.5, 1.6], size: 60 }); const X = 1330;
			const pair = (a: string, b: string, y: number, t0: number, t1: number) => { s.word(`<i>${a}</i>`, { x: X, y, s: 92, c: 'var(--ink)', in: [t0, 0.9] }); s.word(b, { x: X, y: y + 222, s: 92, c: 'var(--gold)', in: [t1, 0.9] }); const th = toned(new Thread(50, { width: 1.5, halo: 10, waves: 0.6 }), 'gold'); s.add(th.mesh); const d = s.add(dart(V(), V(0, -1, 0), V(0, 0, 1), 'gold', 0.18)); return (t: number) => { const p = (py: number) => V(((X - 960) / 1080) * 2 * 14 * Math.tan(Math.PI / 15), ((540 - py) / 1080) * 2 * 14 * Math.tan(Math.PI / 15), 0), A = p(y + 72), Z = p(y + 140); th.lay((x, o) => o.copy(A).lerp(Z, x)); const g = seg(t, t1 - 0.6, t1 + 0.1); th.at(t, g, 1.2); d.position.copy(Z).y -= 0.03; (d.material as any).opacity = seg(g, 0.6, 1); }; };
			const f = [pair('al-jabr', 'algebra', 268, al - 0.1, ag - 0.1), pair('al-Khwarizmi', 'algorithm', 680, kh - 0.3, kh + 0.6)]; s.on((t) => { s.orbit(0, 0, 14); f.forEach((q) => q(t)); });
		}
	},
	// 27 · a sentence, and the same thing in our letters
	sentence: {
		a: w("there isn't a single") - 0.4, b: w('he solved it with tiles') - 0.2,
		make(s) {
			const q = [w('one square and'), w('and ten roots'), w('amount to thirty nine')], f = [w('x squared plus'), w('plus ten x'), w('plus ten x is', true) + 0.1], Y = 380, wd = (h: string, c: string, x: number, a: number) => s.word(`<i>${h}</i>`, { x, y: Y, s: 74, c, a: 'l', in: [a, 0.9] });
			const A = [wd('One square,', 'var(--violet)', 0, q[0]), wd('and ten roots of the same,', 'var(--teal)', 0, q[1]), wd('amount to thirty-nine.', 'var(--gold)', 0, q[2])]; let laid = false; const M = [0, 0, 0];
			const F = s.tex('\\p{a}{\\chn{x^2}}\\p{b}{\\;\\;+\\;\\;\\bdy{10x}}\\p{c}{\\;\\;=\\;\\;\\cyc{39}}', { x: 960, y: 690, s: 150, in: f[0] - 0.1, parts: { a: f[0], b: f[1], c: f[2] } }); void F;
			s.on((t) => { s.orbit(0, 0, 14); if (!laid) { laid = true; const W = A.map((i) => i.el.offsetWidth), g = 14, T = W.reduce((a, b) => a + b, 0) + 2 * g; let x = 960 - T / 2; A.forEach((i, k) => { M[k] = x; x += W[k] + g; }); } A.forEach((i, k) => (i.q.x = M[k])); void t; });
		}
	},
	// 28 · x squared, and ten x cut into two strips; one corner is missing; filled in, it is eight by eight
	strips: {
		a: w('he solved it with tiles') - 0.4, b: w("that's where he stopped") - 0.2,
		make(s) {
			const sq = w("here's a square"), cu = w('cut the ten x'), ly = w('and lay them along'), mi = w('only a corner'), fi = w("so let's fill"), pl = w('thirty nine plus twenty five'), wh = w("now it's a whole"), si = w('so its side'), ex = w('then x plus five'), x3 = w('and x is three'), ck = w('nine plus thirty'), x = 3 * U, f = 5 * U, th = 0.26, g = 0.07, G = new THREE.Group(); s.add(G);
			const Q = block(x, x, th, { tint: 'violet' }), S = [0, 1].map(() => block(f, x, th, { tint: 'teal' })), K = block(f, f, th, { tint: 'gold' }); G.add(Q, ...S, K); const T: any[] = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const k = i < 3 ? (j < 3 ? 0 : 1) : j < 3 ? 1 : 2, b = block(U * 0.93, U * 0.93, 0.12, { tint: (['violet', 'teal', 'gold'] as PaletteName[])[k], r: 0.02 }); G.add(b); T.push({ b, i, j }); }
			const O = V(-(x + f + g) / 2, (x + f + g) / 2, 0), at = (px: number, py: number) => V(O.x + px, O.y - py, 0), home = { q: at(x / 2, x / 2), s0: at(x + g + f / 2, x / 2), s1: at(x / 2, x + g + f / 2), k: at(x + g + f / 2, x + g + f / 2) };
			const lab = (q: string, t0: number | [number, number], out?: number, sz = 72, c = 'var(--ink)') => s.tex(q, { x: 0, y: 0, s: sz, c, in: t0, out }), lq = lab('x^2', sq + 0.6, wh + 0.2), l0 = lab('5x', ly + 0.9, wh + 0.2), l1 = lab('5x', ly + 1.1, wh + 0.2), lk = lab('25', fi + 1.4, wh + 0.2), whole = lab('10x', cu - 1.1, cu + 0.2);
			const ax = lab('x', sq + 0.8, undefined, 72, 'var(--dim)'), ay = lab('x', sq + 0.8, undefined, 72, 'var(--dim)'), bx = lab('5', ly + 1.4, undefined, 72, 'var(--dim)'), by = lab('5', ly + 1.4, undefined, 72, 'var(--dim)');
			const P = { y: 985, x: 960, s: 108 }; s.tex('\\chn{x^2}+\\bdy{10x}=39', { ...P, in: s.a + 0.4, out: fi + 0.9 }); s.tex('\\chn{x^2}+\\bdy{10x}+\\cyc{25}=39+\\cyc{25}', { ...P, in: fi + 1.5, out: wh - 0.2 }); void pl; s.tex('(x+5)^2=64', { ...P, in: wh + 0.5, out: si - 0.2 }); s.tex('x+5=8', { ...P, in: si + 0.4, out: x3 - 0.4 }); s.tex('x=3', { ...P, in: x3 + 0.1, out: ck - 0.4 }); s.tex('\\chn{9}+\\bdy{30}=39', { ...P, in: ck }); void ex;
			s.on((t) => { s.orbit(0, 0, 13.6, [0, 0, 0], [0, -72]); G.rotation.set(-0.2, -0.2 + 0.05 * Math.sin(0.25 * t), 0); const c = seg(t, cu, cu + 0.9), fl = seg(t, fi + 0.2, fi + 1.5), wh1 = seg(t, wh, wh + 1.3);
				Q.position.copy(home.q); Q.fade((1 - wh1) * seg(t, sq - 0.2, sq + 0.7)); const st = [V(-f / 2 - 0.08 * c, -1.15, 0), V(f / 2 + 0.08 * c, -1.15, 0)], lr = seg(t, ly - 0.1, ly + 1.2), ll = seg(t, ly + 0.5, ly + 1.8); S[0].position.lerpVectors(st[1], home.s0, lr); S[1].position.lerpVectors(st[0], home.s1, ll); S[1].rotation.z = (Math.PI / 2) * ll; S.forEach((b, i) => { b.position.z = 0.5 * Math.sin(Math.PI * (i ? ll : lr)); b.fade((1 - wh1) * seg(t, cu - 1.4, cu - 0.5)); }); K.position.copy(home.k); K.position.z = 1.8 * (1 - fl); K.fade((1 - wh1) * seg(fl, 0, 0.6));
				T.forEach(({ b, i, j }) => { b.position.set(O.x + g / 2 + (i + 0.5) * U, O.y - g / 2 - (j + 0.5) * U, 0); b.fade(seg(wh1, 0.05 * ((i + j) / 14) * 6, 0.6 + 0.4 * ((i + j) / 14))); });
				const F = V(0, 0, th / 2); pin(s, lq, Q, F); pin(s, l0, S[0], F); pin(s, l1, S[1], F); pin(s, lk, K, F); whole.o = 1; pin(s, whole, G, V(0, -1.15, th / 2)); const e = 0.32; pin(s, ax, G, at(x / 2, -e)); pin(s, ay, G, at(-e, x / 2)); pin(s, bx, G, at(x + g + f / 2, -e)); pin(s, by, G, at(-e, x + g + f / 2)); });
		}
	},
	// 29 · the second answer, on the other side of the mirror
	second: {
		a: w("that's where he stopped") - 0.4, b: w('on the other side of zero', true) + 2.6,
		make(s) {
			const mi = w('but we have a mirror'), e8 = w('eight times eight'), m8 = w('but minus eight'), so = w('so x plus five'), m13 = w('x is minus thirteen'), s169 = w('its square is a hundred'), m130 = w('ten times minus thirteen'), l39 = w("and what's left is"), u = 0.44, Y = 0.1, L = new NumberLine(s, { from: -14, to: 9, u, size: 56, r: 0.32 * u, front: 0.8, names: [-13, -8, 0, 3, 8] }), P = pane(1.9, 1.9); s.add(P); P.rotation.y = Math.PI / 2; P.position.set(0, 0.9, 0); const sy = -2.5 * u;
			const big = toned(new Thread(140, { width: 1.8, halo: 13 }), 'violet'), a1 = toned(new Thread(80, { width: 1.8, halo: 13 }), 'gold'), a2 = toned(new Thread(80, { width: 1.8, halo: 13 }), 'gold'); big.lay(arch(8 * u, -8 * u, 2.25, Y, 0.02)); a1.lay(arch(8 * u, 3 * u, 0.5, Y, 0.02)); a2.lay(arch(-8 * u, -13 * u, 0.5, Y, 0.02)); s.add(big.mesh); s.add(a1.mesh); s.add(a2.mesh);
			s.tex('\\p{a}{8\\cdot8=64}\\p{b}{\\;=(-8)\\cdot(-8)}', { x: 960, y: 140, s: 92, in: e8, parts: { a: e8, b: { in: m8 + 0.3, c: 'var(--violet)' } } }); const lb = [s.tex('-5', { x: 0, y: 0, s: 46, c: 'var(--gold)', in: so + 0.6 }), s.tex('-5', { x: 0, y: 0, s: 46, c: 'var(--gold)', in: so + 1.2 })];
			s.tex('\\p{a}{(-13)^2}\\p{b}{{}+10\\cdot(-13)}\\p{c}{{}={}}\\p{d}{169}\\p{e}{{}-130}\\p{f}{{}=\\cyc{39}}', { x: 960, y: 960, s: 96, in: s169 - 0.1, parts: { a: s169, b: m130, c: m130 + 0.8, d: m130 + 0.9, e: m130 + 1.2, f: l39 } });
			s.on((t) => { P.u.uTime.value = t; P.u.k.value = seg(t, mi, mi + 1.2); s.orbit(-9, 13, 15.2, [sy, 0.2, 0], [0, 130]); big.at(t, seg(t, m8 - 0.1, m8 + 1.3), 1.1); a1.at(t, seg(t, so + 0.2, so + 1), 1.2); a2.at(t, seg(t, so + 0.9, so + 1.9), 1.2); const v = V(); [5.5, -10.5].forEach((n, i) => { const p = s.px(v.set(n * u, Y + 0.5, 0.02)); lb[i].q.x = p[0]; lb[i].q.y = p[1] - 32; });
				L.place(t, { named: (n) => (n === -8 ? seg(t, m8 + 0.4, m8 + 1.3) : n === -13 ? seg(t, m13 - 0.3, m13 + 0.6) : 1), lit: (n) => (n === 8 ? win(t, e8, so + 1, 0.5, 0.6) * 0.8 : n === -8 ? win(t, m8 + 1, so + 2, 0.5, 0.6) * 0.8 : n === 3 ? 1 - seg(t, e8 - 0.3, e8 + 0.3) + seg(t, so + 0.9, so + 1.4) : n === -13 ? seg(t, so + 1.7, so + 2.3) : 0) }); });
		}
	}
};
void key; void row; void lerp;
