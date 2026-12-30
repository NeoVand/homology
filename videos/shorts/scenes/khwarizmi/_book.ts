// al-Khwarizmi's riddle, solved with tiles
import { THREE, type Shot, words, seg, win, lerp, key, row } from '../v1/eng';
import { V, block, pin, NumberLine, pane, toned, arch, dart } from '../v2/parts';
import { Thread } from '../v1/thread';
import { who } from '../v1/who';
import { city } from '../v2/city';
import type { PaletteName } from '$lib/three/materials';
const w = words('baghdad'), U = 0.44; // one unit of the drawing: the tiles are true to scale, x is three
export const shots: Record<string, Shot> = {
	// 26 · the book from Baghdad, and the two words it gave us
	khwarizmi: {
		a: w('and that brings us') - 0.6, b: w("there isn't a single") - 0.2,
		async make(s) {
			const n = w('muhammad ibn musa'), al = w('al jabr'), ag = w('algebra comes'), kh = w('the word algorithm') + 1e6, hi = w('comes from his'); void hi; await who(s, 'al-khwarizmi', { x: 960, y: 235, w: 440, in: [n - 0.05, 1.4], size: 60 }); const X = 960, C = city(), go = [n - 1.1, n + 0.9]; s.add(C.G);
			const pair = (a: string, b: string, y: number, t0: number, t1: number) => { s.word(`<i>${a}</i>`, { x: X, y, s: 92, c: 'var(--ink)', in: [t0, 0.9] }); s.word(b, { x: X, y: y + 222, s: 92, c: 'var(--gold)', in: [t1, 0.9] }); const th = toned(new Thread(50, { width: 1.5, halo: 10, waves: 0.6 }), 'gold'); s.add(th.mesh); const d = s.add(dart(V(), V(0, -1, 0), V(0, 0, 1), 'gold', 0.18)); return (t: number) => { const p = (py: number) => V(((X - 960) / 1080) * 2 * 14 * Math.tan(Math.PI / 15), ((540 - py) / 1080) * 2 * 14 * Math.tan(Math.PI / 15), 0), A = p(y + 72), Z = p(y + 140); th.lay((x, o) => o.copy(A).lerp(Z, x)); const g = seg(t, t1 - 0.6, t1 + 0.1); th.at(t, g, 1.2); d.position.copy(Z).y -= 0.03; (d.material as any).opacity = seg(g, 0.6, 1); }; };
			const f = [pair('al-jabr', 'algebra', 720, al - 0.1, ag - 0.1), pair('al-Khwarizmi', 'algorithm', 680, kh - 0.3, kh + 0.6)]; s.on((t) => { s.orbit(0, 0, 14); f.forEach((q) => q(t)); const m = seg(t, go[0], go[1]), off = seg(t, al - 1.7, al - 0.5), k = 0.86 * (1 - 0.4 * m); C.G.scale.setScalar(k); C.G.position.set(0, -0.12 - 1.75 * m - 0.5 * off, 0); C.G.rotation.set(0.68 - 0.06 * m, 0.05 * (t - s.a) - 0.1, 0); C.run(t, seg(t, s.a + 0.1, s.a + 1.9), seg(t, s.a + 1.2, s.a + 4.4), 1 - off, 1 - seg(t, go[0] - 0.7, n + 0.05)); });
		}
	},
	// 27 · a sentence, and the same thing in our letters
	sentence: {
		a: w("there isn't a single") - 0.4, b: w('he solved it with tiles') - 0.2,
		async make(s) {
			const F0 = new FontFace('Amiri', 'url(/v2/amiri.woff2)'); await F0.load(); document.fonts.add(F0);
			const q = [w('one square and'), w('and ten roots'), w('amount to thirty nine')], f = [w('x squared plus'), w('plus ten x'), w('plus ten x is', true) + 0.1], wt = w('everything is written out'), C = ['violet', 'teal', 'gold'] as PaletteName[], Y = [270, 545, 830];
			// the sentence as it stands in his book, from right to left: a square, and ten of its roots, equals thirty-nine dirhams
			const P = [['مال'], ['وعشرة', 'أجذاره'], ['يعدل', 'تسعة', 'وثلاثين', 'درهماً']], t0 = s.a + 0.5, n = P.flat().length; let k = 0;
			const ar = s.word(`<span dir="rtl" lang="ar" style="font-family:Amiri;line-height:1.5">${P.map((g, i) => `<span class="p-g${i}">${g.map((x) => `<span class="p-w${k++}">${x}</span>`).join(' ')}</span>`).join(' ')}</span>`, { x: 960, y: Y[0], s: 106, c: 'var(--ink)', in: s.a, parts: Object.fromEntries(Array.from({ length: n }, (_, i) => ['w' + i, [t0 + (i * (wt + 1.0 - t0)) / n, 0.9] as [number, number]])), tint: Object.fromEntries(q.map((t, i) => ['g' + i, [`var(--${C[i]})`, t - 0.1] as [string, number]])) });
			const en = s.word(['One square,', 'and ten roots of the same,', 'amount to thirty-nine.'].map((x, i) => `<i class="p-e${i}" style="color:var(--${C[i]})">${x}</i>`).join(' '), { x: 960, y: Y[1], s: 74, in: q[0] - 0.1, parts: Object.fromEntries(q.map((t, i) => ['e' + i, [t, 0.9] as [number, number]])) });
			const fo = s.tex('\\p{a}{\\chn{x^2}}\\p{b}{\\;\\;+\\;\\;\\bdy{10x}}\\p{c}{\\;\\;=\\;\\;\\cyc{39}}', { x: 960, y: Y[2], s: 150, in: f[0] - 0.1, parts: { a: f[0], b: f[1], c: f[2] } });
			// a thread from every part to the same part in the next language
			const at = (x: number, y: number) => V(((x - 960) / 1080) * 2 * 14 * Math.tan(Math.PI / 15), ((540 - y) / 1080) * 2 * 14 * Math.tan(Math.PI / 15), 0), mk = () => C.map((c, i) => { const T = toned(new Thread(100, { width: 1.5, halo: 11, waves: 0.8, phase: 0.21 * i }), c); s.add(T.mesh); return T; }), A = mk(), B = mk(), mid = (i: any, e: HTMLElement) => { const r = e.getBoundingClientRect(), z = i.el.getBoundingClientRect(); return i.q.x - z.width / 2 + r.left - z.left + r.width / 2; }; let laid = false;
			const lay = () => { laid = true; const a = [0, 1, 2].map((i) => mid(ar, ar.el.querySelector('.p-g' + i)!)), b = [0, 1, 2].map((i) => mid(en, en.el.querySelector('.p-e' + i)!)), c = [fo.el.querySelector<HTMLElement>('.p-a')!, ...[...fo.el.querySelectorAll<HTMLElement>('.p-b,.p-c')]].map((e) => mid(fo, e)), S = (T: Thread, x0: number, y0: number, x1: number, y1: number) => T.lay((x, o) => { const e = x * x * (3 - 2 * x); o.copy(at(x0 + (x1 - x0) * e, y0 + (y1 - y0) * x)); }); A.forEach((T, i) => S(T, a[i], Y[0] + 92, b[i], Y[1] - 50)); B.forEach((T, i) => S(T, b[i], Y[1] + 48, c[i] + (i ? 62 : 0), Y[2] - 88)); };
			const sq = w('its square and ten'), tn = w('and ten times the number'), th = w('make thirty nine');
			s.on((t) => { s.orbit(0, 0, 14); if (!laid && t >= s.a) lay(); const g = [win(t, sq, sq + 1.2, 0.3, 0.6), win(t, tn, tn + 1.6, 0.3, 0.6), win(t, th, th + 1.4, 0.3, 0.6)]; A.forEach((T, i) => T.at(t, seg(t, q[i] - 0.25, q[i] + 0.75), 1 + 0.6 * g[i])); B.forEach((T, i) => T.at(t, seg(t, f[i] - 0.35, f[i] + 0.55), 1 + 0.9 * g[i])); });
		}
	},
	// 28 · x squared, and ten x cut into two strips; one corner is missing; filled in, it is eight by eight
	strips: {
		a: w('he solved it with tiles') - 0.4, b: w("that's where he stopped") - 0.2,
		make(s) {
			const sq = w("here's a square"), cu = w('cut the ten x'), ly = w('and lay them along'), mi = w('only a corner'), fi = w("so let's fill"), pl = w('thirty nine plus twenty five'), wh = w("now it's a whole"), si = w('so its side'), ex = w('then x plus five'), x3 = w('and x is three'), ck = w('nine plus thirty'), x = 3 * U, f = 5 * U, th = 0.26, g = 0.07, G = new THREE.Group(); s.add(G);
			const Q = block(x, x, th, { tint: 'violet' }), S = [0, 1].map(() => block(f, x, th, { tint: 'teal' })), K = block(f, f, th, { tint: 'gold' }); S.forEach((b) => (b.u.dk.value = 1)); G.add(Q, ...S, K); const T: any[] = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const k = i < 3 ? (j < 3 ? 0 : 1) : j < 3 ? 1 : 2, b = block(U * 0.93, U * 0.93, 0.12, { tint: (['violet', 'teal', 'gold'] as PaletteName[])[k], r: 0.02, order: 2.05 }); G.add(b); T.push({ b, i, j }); }
			const O = V(-(x + f + g) / 2, (x + f + g) / 2, 0), at = (px: number, py: number) => V(O.x + px, O.y - py, 0), home = { q: at(x / 2, x / 2), s0: at(x + g + f / 2, x / 2), s1: at(x / 2, x + g + f / 2), k: at(x + g + f / 2, x + g + f / 2) };
			const lab = (q: string, t0: number | [number, number], out?: number, sz = 72, c = 'var(--ink)') => s.tex(q, { x: 0, y: 0, s: sz, c, in: t0, out }), lq = lab('x^2', sq + 0.5, wh + 0.2), l0 = lab('5x', ly + 0.9, wh + 0.2), l1 = lab('5x', ly + 1.1, wh + 0.2), lk = lab('25', fi + 1.4, wh + 0.2), whole = lab('10x', cu - 1.1, [cu - 0.35, 0.35]), W1 = block(2 * f, x, th, { tint: 'teal', order: 1.9 }); G.add(W1);
			const ax = lab('x', sq + 0.8, undefined, 72, 'var(--dim)'), ay = lab('x', sq + 0.8, undefined, 72, 'var(--dim)'), bx = lab('5', ly + 1.4, undefined, 72, 'var(--dim)'), by = lab('5', ly + 1.4, undefined, 72, 'var(--dim)');
			const P = { y: 985, x: 960, s: 108 }; s.tex('\\chn{x^2}+\\bdy{10x}=39', { ...P, in: s.a + 0.2, out: fi + 0.9 }); s.tex('\\chn{x^2}+\\bdy{10x}+\\cyc{25}=39+\\cyc{25}', { ...P, in: fi + 1.5, out: wh - 0.2 }); void pl; s.tex('(x+5)^2=64', { ...P, in: wh + 0.5, out: si - 0.2 }); s.tex('x+5=8', { ...P, in: si + 0.4, out: x3 - 0.4 }); s.tex('x=3', { ...P, in: x3 + 0.1, out: ck - 0.4 }); s.tex('\\chn{9}+\\bdy{30}=39', { ...P, in: ck }); void ex;
			s.on((t) => { s.orbit(0, 0, 13.6, [0, 0, 0], [0, -72]); G.rotation.set(-0.2, -0.2 + 0.05 * Math.sin(0.25 * t), 0); const c = seg(t, cu + 0.16, cu + 1.0), fl = seg(t, fi + 0.2, fi + 1.5), wh1 = seg(t, wh, wh + 1.3);
				Q.position.copy(home.q); Q.fade((1 - wh1) * seg(t, s.a + 0.25, s.a + 1.15)); const st = [V(-f / 2 - 0.08 * c, -1.15, 0), V(f / 2 + 0.08 * c, -1.15, 0)], lr = seg(t, ly - 0.1, ly + 1.2), ll = seg(t, ly + 0.5, ly + 1.8); S[0].position.lerpVectors(st[1], home.s0, lr); S[1].position.lerpVectors(st[0], home.s1, ll); S[1].rotation.z = (Math.PI / 2) * ll; S.forEach((b, i) => { b.position.z = 0.5 * Math.sin(Math.PI * (i ? ll : lr)); b.fade((1 - wh1) * seg(t, cu - 0.2, cu + 0.15)); }); W1.position.set(0, -1.15, 0); W1.fade(t < cu + 0.16 ? seg(t, cu - 1.4, cu - 0.5) : 0, t < cu - 0.2); /* the two halves come up over the whole strip, and with them the cut */ K.position.copy(home.k); K.position.z = 1.8 * (1 - fl); K.fade((1 - wh1) * seg(fl, 0, 0.6));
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
