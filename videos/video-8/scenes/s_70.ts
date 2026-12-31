// who is talking; the lines between the lights; and three people on a train
import { llama, sheet, arrive } from './anim';
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, line, straight, ground, cornerMark } from './kit';
import { stand } from '../v7/hs';
import { card } from './geo';
import { pic } from './pic';
import { figPar, figLemma, figTri, figQuad } from './fig';
import { family } from './family';
import { parts } from '../v7/parts';
const w = words('end'), GO = '#f3c46c', IV = '#f6efdd', TE = '#5fd6cf';
export const Z = { a: w('so when you open'), ax: w('an axiom tells'), de: w('a definition gives'), le: w('a lemma is a'), th: w('a theorem is the'), co: w('a corollary is'), if_: w("and when there's"), way: w('look at which'), what: w("what we haven't"), ln: w('lines between those'), how: w('how does one'), can: w('how can a few'), pr: w("that's what a proof"), p3: w("and that's the third"), more: w('and one more thing'), prac: w('to practice on'), three: w('three people are'), out: w('and out of the'), see: w('they see a black'), look: w('look says the'), s1: w('one the llamas here') + 0.5, s2: w('no says the'), s2b: w('some of the llamas'), th3: w('and the third one'), s3: w('there is at least one'), s3b: w('and at least one side'), right: w('they were right') };
export const shots: Record<string, Shot> = {
	whois: {
		a: Z.a - 0.4, b: Z.what - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, N = ['axiom', 'definition', 'lemma', 'theorem', 'corollary'], X = N.map((_, i) => 960 + (i - 2) * 362), T0 = [Z.ax, Z.de, Z.le, Z.th, Z.co], c = N.map((_, i) => card(g, 2, 90 + i)), h = N.map((x, i) => s.word(x, { x: X[i], y: 262, s: 66, it: true, c: GO, in: [s.a + 0.3 + 0.12 * i, 0.6] })), f = [null, figPar(g), figLemma(g), figTri(g), figQuad(g)] as any[], n5 = [1, 2, 3, 4, 5].map((i) => s.word(String(i), { x: 0, y: 0, s: 66, c: IV, in: [s.a + 0.5, 0.6] })), sm = n5.map((_, i) => card(g, 3, 100 + i)), if_ = s.word('if', { x: 700, y: 905, s: 110, it: true, c: IV, in: [Z.if_ + 0.2, 0.6] }), tn = s.word('then', { x: 1240, y: 905, s: 110, it: true, c: IV, in: [Z.if_ + 0.5, 0.6] }), ar = line(g, () => {}, 'gold', { width: 3, halo: 17, waves: 1.6, order: 6, depth: false }, 60), hd = line(g, () => {}, 'gold', { width: 3, halo: 13, waves: 0.4, order: 6, depth: false }, 40);
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); X.forEach((x, i) => { const hi = win(t, T0[i] - 0.1, (T0[i + 1] ?? Z.if_) - 0.2, 0.3, 0.5), k = seg(t, s.a + 0.1 + 0.12 * i, s.a + 0.8 + 0.12 * i) * end, l = lerp(0.62, 1, Math.max(hi, seg(t, s.a, s.a + 0.1) * (1 - seg(t, Z.ax - 0.3, Z.ax + 0.2)))), y = 540 - 14 * hi; c[i].at(t, D.P(x, y), 326 / D.U, 400 / D.U, k, 0.15 + 0.75 * hi, 0); h[i].k = 1 + 0.08 * hi; h[i].o = end * l; if (i) f[i].at(t, D.P(x - (i === 3 ? 4 : 0), y), 0.62, k * l); else n5.forEach((q, j) => { const a = j < 3 ? [x - 92 + 92 * j, y - 60] : [x - 46 + 92 * (j - 3), y + 50]; q.q.x = a[0]; q.q.y = a[1] - 3; q.o = end * l; sm[j].at(t, D.P(a[0], a[1]), 78 / D.U, 92 / D.U, k * l, 0.4, 0); }); });
				const A = D.P(790, 905), B = D.P(1110, 905), p = seg(t, Z.way - 0.1, Z.way + 0.9); ar.lay(straight(A, B)); ar.at(t, p, 1.2 * end); hd.lay((x: number, o: THREE.Vector3) => { const y = Math.abs(2 * x - 1), sg = x < 0.5 ? 1 : -1; return o.set(B.x - 0.2 * y, B.y + sg * 0.13 * y, 0); }); hd.at(t, 1, 1.2 * end * seg(p, 0.94, 1)); if_.o = tn.o = end;
			});
		}
	},
	lines: {
		a: Z.what - 0.35, b: Z.pr - 0.35,
		async make(s) { const D = stand(s), F = await family(s, D); s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), k = seg(t, s.a, s.a + 0.9) * end, ln = seg(t, Z.ln - 0.3, Z.ln + 0.7), cy = ((t - Z.how) * 0.9) % 4; F.at(t, { k, ax: () => 1, axl: () => 0.3, D: 1, L: 1, T: 1, C: 1, lines: ln * (1.6 + 0.5 * Math.sin(2 * t)), cards: 1 - 0.62 * ln }); void cy; }); }
	},
	parts3: {
		a: Z.pr - 0.35, b: Z.more - 0.35,
		async make(s) { const P = await parts(s); s.on((t) => { s.orbit(0, 0, 14); const k = seg(t, s.a, s.a + 0.9) * (1 - seg(t, s.b - 0.6, s.b - 0.05)); P.at(t, [k, k, k], [1, 1, 1, 1], [0, 1 - seg(t, Z.p3 - 0.2, Z.p3 + 0.3), seg(t, Z.p3 - 0.2, Z.p3 + 0.3)], -1); }); }
	},
	train: {
		a: Z.more - 0.35, b: Z.s3b + 2.55,
		async make(s) {
			const M = await pic(s, 'meadow', 1), L = await sheet(s, 'graze', 2), T = await pic(s, 'train', 4, { rim: 0.5 }), D = stand(s), q = [s.tex('\\forall', { x: 960, y: 330, s: 200, c: GO, in: [Z.s1 - 0.1, 0.6], out: [Z.s2 - 0.1, 0.4] }), s.tex('\\exists', { x: 960, y: 330, s: 200, c: TE, in: [Z.s2b - 0.1, 0.6], out: [Z.th3 + 0.4, 0.5] }), s.tex('\\exists', { x: 890, y: 330, s: 200, c: TE, in: [Z.s3 - 0.1, 0.6] }), s.tex('\\exists', { x: 1030, y: 330, s: 200, c: GO, in: [Z.s3b - 0.1, 0.6] })]; q.forEach((x) => (x.keep = true));
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.2), end = 1 - seg(t, s.b - 0.55, s.b - 0.05), z = key(t, [[s.a - 1, 1.27], [Z.see, 1.36], [s.b + 1, 1.62]]), jog = 0.9 * Math.sin(5.1 * t) * Math.sin(1.7 * t), cx = 960, cy = 540 + (512 - 455) * z * seg(z, 1.27, 1.62) * 0.9 + 10 + jog, wx = (x: number) => cx + (x - 768) * z, wy = (y: number) => cy + (y - 512) * z, clip: [number, number, number, number] = [wx(322), wy(140), wx(1212), wy(655)]; T.at({ x: cx, y: cy, w: 1536 * z, k: up * end, l: 0.96 });
				/* outside: the mountains move slowly, the llama faster */ const go = t - Z.see, zz = z / 1.36; M.at({ x: 960 + 170 - 11 * (t - s.a) * zz, y: wy(330), w: 1750 * zz, k: up * end, clip, soft: 1 }); /* it grazes; when somebody sees it, it looks up at the train, eats on, and looks up once more */ const lw = 410 * zz, lx = 960 + (330 - 33 * go) * zz, hs = 0.99 * lw, dn = clamp(1 - seg(t, Z.see - 0.1, Z.see + 1.7) + seg(t, Z.s2 + 0.6, Z.s2 + 2.4) - seg(t, Z.s3 - 1.0, Z.s3 + 0.8)), fr = dn * (42 + 2 * Math.sin(5.5 * t)) + (1 - dn) * (1 + Math.sin(0.9 * t)); L.at({ x: lx - 0.047 * lw, y: wy(452) + 161 * zz - 0.4167 * hs, w: lw, k: up * end * seg(t, Z.out - 2.2, Z.out - 1.9), clip, l: 0.74, grass: 20 * zz }, Math.min(44, Math.max(0, fr)), wy(452) + 161 * zz); q.forEach((x) => { x.q.y = wy(258); x.o = end; });
			});
			void [clamp, line, ground];
		}
	},
	other: {
		a: Z.s3b + 2.55, b: Z.right + 6.2,
		async make(s) {
			const M = await pic(s, 'meadow', 1, { rim: 0.6 }), T = [await pic(s, 'train_far', 2), await pic(s, 'train_far', 2)], L = await llama(s, 5); cornerMark(s, Z.right + 0.9);
			s.on((t) => { s.orbit(0, 0, 14); const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 1.3, s.b - 0.05), k = up * end, z = lerp(1, 1.05, (t - s.a) / (s.b - s.a)); M.at({ x: 960, y: 540, w: 2060 * z, k, flip: true, l: 0.95 }); const v = (t - s.a) * 95; T.forEach((q, i) => q.at({ x: 960 + (i ? 1140 : 0) + 240 - v, y: 520, w: 1142, k, l: 0.9 })); L.at({ x: 905, y: 720 + 302 * z, w: 672 * z, k, l: 1.02, grass: 34 * z }, { turn: seg(t, Z.right - 0.35, Z.right + 0.85), blink: win(t, Z.right + 1.7, Z.right + 1.95, 0.1, 0.14) + win(t, Z.right + 4.0, Z.right + 4.25, 0.1, 0.14), chew: 0.5 - 0.5 * Math.cos(7.5 * t) }); });
			void IV;
		}
	}
};
