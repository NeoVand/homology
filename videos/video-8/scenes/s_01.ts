// a child asks why, until the grandfather does not know any more; then the same game with a sentence of mathematics, down a staircase of reasons; three ways it can end; and the ground
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, ring, ball, setGlassFade, cornerMark } from './kit';
import { pic } from './pic';
import { reel } from './reel';
import { sunball } from './sunball';
import { onStairs, steps, RUN, RISE } from './steps';
import { ground } from './stairs';
import { qmark, hops } from './qm';
import { slab } from './slab';
import { stars } from './stars';
import { Endless } from '../v1/endless';
const w = words('why');
const T = { dirty: w('and why is the car dirty'), y: w('because yesterday'), rain: w('and why does it rain'), sun: w('because the sun lifts'), does: w('and why does the sun'), child: w("if it's a child"), eve: w('this can go on'), un: w('until one of the'), idk: w("i don't know"), math: w('mathematicians play'), sent: w("here's a sentence"), bend: w('however you bend'), never: w('it never turns'), why: w('why you get a reason'), rs: w('you get a reason'), too: w('reason is a sentence too'), le: w('and it leans on another'), nx: w('and that one leans'), far: w('so how far down'), three: w('there are only three'), down: w('it goes down and down'), bot: w("and there's nothing at the bottom"), round: w('or it goes around'), foot: w("or there's a ground"), few: w('a few sentences that carry'), lean: w("and that don't lean"), ax0: w("and that's how mathematics does"), picks: w('it picks a few'), care: w('and it picks them with'), wr: w('and then it writes them'), see: w('so that everybody'), like: w('a sentence like that'), ax: w('is called an axiom') + 0.55, sec: w('this is the second') };
/** the window of the room, in units of the 1920 picture: left, top, right, bottom */
const WIN = [483, 81, 1128, 600], SEQ = [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 13].filter((i) => i < 13);
export const shots: Record<string, Shot> = {
	child: {
		a: 0, b: T.math - 0.2,
		async make(s) {
			const VW = [await pic(s, 'view_car4', 2), await pic(s, 'view_rain4', 3), await pic(s, 'view_sea4', 4)], SUN = await sunball(s, 5), R = await pic(s, 'room_a', 20, { rim: 0.92 }), G = await reel(s, 'shrug', 7, 2, 21), C = await reel(s, 'turnkid', 7, 2, 21), K = cornerMark(s, 0.8), IN = [-9, T.y - 0.15, T.sun + 0.35], SU = T.does + 0.1;
			s.on((t) => {
				/* the camera goes to the window with the child, and comes back when the grown-up has to answer */
				const z = key(t, [[-1, 1.05], [T.dirty, 1.14], [T.sun, 1.40], [T.does + 1.2, 1.46], [T.un - 0.9, 1.01], [s.b + 1, 1.05]]), px = key(t, [[-1, 20], [T.sun, 190], [T.does + 1.2, 215], [T.un - 0.9, 0], [s.b + 1, -20]]), py = key(t, [[-1, 8], [T.sun, 205], [T.does + 1.2, 225], [T.un - 0.9, 0], [s.b + 1, 0]]), W0 = 1920 * z, cx = 960 + px, cy = 540 + py, up = seg(t, 0.05, 1.3), end = 1 - seg(t, s.b - 0.6, s.b - 0.05);
				const q = (x: number, y: number): [number, number] => [cx + (x - 960) * z, cy + (y - 540) * z], [x0, y0] = q(WIN[0] - 3, WIN[1] - 3), [x1, y1] = q(WIN[2] + 3, WIN[3] + 3), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, vw = (y1 - y0) * 1.5 * 1.1, off = seg(t, SU, SU + 1.3);
				VW.forEach((p, i) => { const kk = i ? seg(t, IN[i], IN[i] + 1.0) : 1, zz = 1 + 0.05 * clamp((t - (i ? IN[i] : 0)) / 9); p.at({ x: mx - 0.05 * vw + 10 * Math.sin(0.12 * t), y: my + (i === 2 ? 0.55 * vw * off : 0), w: vw * zz, k: kk * up * end * (i < 2 ? (t > IN[i + 1] + 1.0 ? 0 : 1) : 1 - seg(off, 0.3, 0.95)), l: 0.95, clip: [x0, y0, x1, y1] }); });
				SUN.at(t, mx, lerp(y1 + 150 * z, my + 4, off), 0.315 * (y1 - y0), up * end * seg(off, 0, 0.25), { clip: [x0, y0, x1, y1] });
				const tile = (o: any, a: [number, number, number, number], i: number, k: number) => { const A = q(a[0], a[1]), B = q(a[2], a[3]); o.at({ x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2, w: B[0] - A[0], k: k * up * end, rim: 0.92 }, i); };
				R.at({ x: cx, y: cy, w: W0, k: up * end }); const a = t - T.idk + 0.42, gi = a < 0 ? 0 : SEQ[Math.min(SEQ.length - 1, Math.floor(a / 0.072))], ki = clamp((t - T.un - 0.1) / 0.075, 0, 12); tile(G, [1440, 304, 1920, 944], gi, a > 0 ? 1 : 0); tile(C, [208, 288, 496, 840], Math.floor(ki), ki > 0 ? 1 : 0);
			});
			void [K, win, T.child, T.eve, T.rain];
		}
	},
	/* the question mark drops its pearl, and the pearl goes down from reason to reason */
	descend: {
		a: T.math - 0.25, b: T.three - 0.3,
		async make(s) {
			const ST = await steps(s, ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12'], { land: 4.2 }), Q = qmark(ST.F.root, 30), S = ball(1.0) as any, TT = ring(0.80, 0.34) as any, SG = new THREE.Group(), TG = new THREE.Group(); SG.add(onStairs(S)); TG.add(onStairs(TT)); ST.F.root.add(SG, TG); s.add(new THREE.Group());
			const QL = [T.math + 0.95, T.sent + 0.05], L = [T.why + 0.02, T.rs + 0.55, T.le + 0.95, T.nx + 0.95, T.far + 0.55, T.far + 1.25, T.far + 1.95, T.far + 2.65];
			s.on((t) => {
				const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), x = ST.smooth(t, [T.why, ...L.slice(1)], 0, 1.1), f = Math.max(0, x);
				s.orbit(key(t, [[s.a - 1, 50], [T.why, 55], [T.nx, 60], [s.b + 1, 64]]), key(t, [[s.a - 1, 20], [T.why, 24], [T.far, 27], [s.b + 1, 37]]), key(t, [[s.a - 1, 16.2], [T.why, 15.2], [T.le, 13.8], [T.far, 14.6], [s.b + 1, 20]]), [lerp(-0.3, 1.1, seg(t, T.why - 0.5, T.le)) + f * RUN, lerp(0.35, -0.75, seg(t, T.why - 0.5, T.le)) - f * RISE, lerp(0.3, 0.35, seg(t, T.why, T.le))], [0, 0]);
				/* it bends and stretches the ball, and the ball stays a ball */ const b = seg(t, T.bend, T.bend + 0.7) * (1 - seg(t, T.never + 1.4, T.never + 2.4)), q = Math.sin(2.1 * (t - T.bend)), p = Math.sin(1.45 * (t - T.bend) + 1), on = seg(t, T.sent - 0.2, T.sent + 0.9) * up * end, on2 = seg(t, T.never + 0.1, T.never + 1.2) * up * end; SG.position.set(-1.35, 1.0 + 0.03 * Math.sin(t), 0.95); SG.scale.set(0.96 + 0.20 * b * p, 0.96 - 0.30 * b * q, 0.96 + 0.34 * b * q); SG.rotation.set(0.25, 0.25 * t, 0.35 * b * p); setGlassFade(S, on); TG.position.set(-1.35, 1.06 + 0.03 * Math.sin(t + 2), -2.2); TG.rotation.set(0.78 + 0.07 * Math.sin(0.6 * t), 0.95 + 0.10 * Math.sin(0.45 * t), 0, 'YXZ'); setGlassFade(TT, on2);
				/* the question mark hops onto the landing; then its pearl jumps off */ const h = hops(t, QL, 0.7), z = lerp(lerp(3.9, 2.0, 0), 0, 0); void z; const lx = h.i < 0 ? -2.6 : h.i === 0 ? lerp(-1.2, 0.72, h.x) : 0.72, hk = seg(t, QL[0] - 0.7, QL[0] - 0.35) * up * end, gone = seg(t, T.why - 0.35, T.why + 0.25); Q.at(t, V(h.i < 0 ? lerp(-3.4, -1.2, h.x) : lx, 1.15 * h.y * (h.i < 1 ? 1 : 0), ST.Z), 0.86, hk * (1 - seg(t, T.why + 0.15, T.why + 0.8)), { sq: h.sq, tl: 0.12 * Math.sin(2.4 * (t - T.sent)), lift: 0.9 * gone, ry: 0.85 }); (Q.root.children[1] as any).visible = t < T.why - 0.55;
				ST.at(t, up * end, { L, f0: 0, bk: t < T.why - 0.55 ? 0 : 1, lit: (i) => (i === 0 ? 0.25 + 0.75 * seg(t, T.bend + 0.1, T.bend + 1.2) * (1 - 0.6 * seg(t, T.rs + 0.5, T.rs + 1.1)) : seg(t, (L[i] ?? 1e9) - 0.1, (L[i] ?? 1e9) + 0.35) * (1 - 0.6 * seg(t, (L[i + 1] ?? 1e9) - 0.1, (L[i + 1] ?? 1e9) + 0.5)) + 0.16), on: (i) => (i === 0 ? seg(t, T.bend - 0.1, T.bend + 1.3) : 1), there: (i) => (i === 0 ? 1 : seg(t, T.why - 0.2 + 0.12 * i, T.why + 0.9 + 0.12 * i)) });
				ST.F.u.uF.value.set(-9, -8, f + lerp(1.6, 5, seg(t, T.why - 0.4, T.far + 1)), f + lerp(4.2, 11, seg(t, T.why - 0.4, T.far + 1)));
			});
			void [T.too];
		}
	},
	/* down and down: because, why, because, why */
	endless: {
		a: T.three - 0.3, b: T.round - 0.3,
		async make(s) {
			const N = 46, ST = await steps(s, ['bec', 'why'], { n: N }), L = Array.from({ length: 16 }, (_, i) => s.a - 0.4 + i * 0.74);
			s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), f = 3 + ST.smooth(t, L, 0, 1.0); s.orbit(key(t, [[s.a - 1, 50], [T.bot, 62], [s.b + 1, 70]]), key(t, [[s.a - 1, 28], [T.down, 33], [T.bot + 1, 50], [s.b + 1, 56]]), key(t, [[s.a - 1, 14.5], [T.down, 16], [s.b + 1, 23]]), [f * RUN + lerp(1.4, 2.9, seg(t, T.down, T.bot + 1.5)), -f * RISE - lerp(0.9, 2.0, seg(t, T.down, T.bot + 1.5)), 0.2]); ST.at(t, up * end, { L, f0: 3, lit: (i) => 0.2 + 0.8 * Math.exp(-((i - f) ** 2) * 1.6) }); ST.F.u.uF.value.set(f - 6.5, f - 3.0, f + lerp(4, 9, seg(t, T.down, T.bot)), f + lerp(10, 22, seg(t, T.down, T.bot + 1))); });
		}
	},
	round: {
		a: T.round - 0.3, b: T.foot - 0.3,
		async make(s) { const X = new Endless(); s.add(X.root); X.camera(s.cam, 3.55, 0, -0.10); s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05); X.at(t, 3 + (t - s.a) * 2.9, up * end, 1); }); }
	},
	/* the last steps, and the floor that carries them all */
	floor: {
		a: T.foot - 0.3, b: T.ax0 - 0.25,
		async make(s) {
			const nm = ['s9', 's10', 's11', 's12'], ST = await steps(s, nm, { floor: true }), G = ground(s, ST.F.y0 - 0.002, 26), L = [s.a - 0.5, T.foot + 0.25, T.foot + 0.95, T.foot + 1.65].map((x) => x + 0.1); L.push(T.few - 0.25);
			s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), f = ST.smooth(t, L, 0, 1.0), on = T.few - 0.25, r = 17 * seg(t, on - 0.05, on + 4.2), wv = seg(t, on - 0.05, on + 0.12) * (1 - seg(t, on + 0.9, on + 3.8)); s.orbit(key(t, [[s.a - 1, 48], [on, 54], [s.b + 1, 62]]), key(t, [[s.a - 1, 28], [on, 21], [s.b + 1, 15]]), key(t, [[s.a - 1, 14.5], [on, 17], [s.b + 1, 20.5]]), [f * RUN + lerp(0.8, 1.2, seg(t, on, s.b)), -f * RISE - lerp(0.4, -1.1, seg(t, on - 1, s.b)), 0]); ST.at(t, up * end, { L, f0: 0, lit: (i) => 0.24 + 0.76 * Math.exp(-((i - f) ** 2) * 1.8) * (1 - seg(t, on, on + 1)) + 0.5 * seg(t, on + 0.5 + 0.25 * (3 - i), on + 1.3 + 0.25 * (3 - i)) }); G.at(up * end, r, wv, 1.1 * seg(t, on, on + 0.9), 4.5 * RUN, ST.Z); });
			void T.lean;
		}
	},
	/* a few sentences, picked with care and written down for everybody to see */
	axiom: {
		a: T.ax0 - 0.25, b: T.sec - 0.35,
		async make(s) {
			const SK = stars(s), F = ['add1', 'add2', 'add3', 'add4'], A = await Promise.all(F.map((f, i) => slab(s, f, 10 + i))), X = [330, 750, 1170, 1590], FL = 940, rise = (i: number) => s.a + 0.35 + 0.42 * i, cut = [0, 1, 2, 3].map((i) => T.picks - 0.3 + 0.62 * i), ww = s.word('axiom', { x: 960, y: 168, s: 168, c: '#f3c46c', in: [T.ax - 0.15, 0.9], ls: 0.02 });
			s.on((t) => { s.orbit(0, 0, 14); const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05); SK(0.7 * up * end, t); A.forEach((o, i) => { const e = seg(t, rise(i), rise(i) + 1.5), sw = (t - T.care - 0.25 * i) / 1.5, s2 = (t - T.see - 0.15 * i) / 1.3; o.at(t, { x: X[i], y: FL + 640 * (1 - e), h: 620, floor: FL, mir: 0.34, k: up * end, l: 1.15, on: [0, 1, 2].map((j) => clamp((t - cut[i] - 0.28 * j) / 0.5)), /* it is written down: now the lines shine */ gold: 0.72 + 0.45 * seg(t, T.wr + 0.35 * i, T.wr + 0.9 + 0.35 * i) + 0.20 * seg(t, T.ax - 0.2, T.ax + 0.6), sweep: sw > 0 && sw < 1 ? sw : s2 > 0 && s2 < 1 ? s2 : -1 }); }); ww.o = end; ww.k = 1 + 0.012 * Math.sin(1.1 * t); });
			void T.like;
		}
	}
};
