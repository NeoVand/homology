// the line that the whole course is heading for, and the house at night whose windows are its signs
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, ring, ball, setGlassFade } from './kit';
import { house, haste, SRC, NAMES, YEAR, X, sign, plate, N, DOOR } from './house';
import { apart, mixc, perUnit } from './apart';
import { stand } from './hs';
const w = words('open'), DIM = '#7f8cb8', IV = '#f6efdd', GO = '#f3c46c';
export const shots: Record<string, Shot> = {
	line: {
		a: w("and we'll start with") - 0.4, b: words('words')('we begin in baghdad') - 0.45,
		async make(s) {
			const H = await house({ order: -60 }); s.add(H.g); const T0 = w("and we'll start with the") + 0.25, one = w('the one that the whole') - 0.1, ph = w("it isn't longer") - 0.1, al = w('try to say it') - 0.1, hs = w('think of it as a house') - 0.2, wn = w('behind every window') - 0.2, dk = w('and nearly all of them') - 0.1, yr = w('people have been building') - 0.1, rd = w('from the first symbol') - 0.1, who = w('and you\'ll know who') - 0.1, six = w('and a six that has') + 0.05, fall = w('fallen over') - 0.25;
			const FX = 960, FY = 372, S0 = 112, A = await apart(s, SRC, NAMES, { x: FX, y: FY, s: S0 }), tel = s.tex('{+}1\\qquad 617\\qquad 555\\qquad 0142', { x: FX, y: 560, s: 112, c: '#93a0cc', in: [ph + 0.6, 0.8], out: [al + 0.3, 0.7] }), yrs = YEAR.map((y) => s.word(y, { x: 0, y: 0, s: 56, c: GO })), sx = s.tex('6', { x: 0, y: 0, s: S0, c: IV });
			/* when each sign is said by the one who tries */ const say = [w('h and something small') - 0.05, w('something small') - 0.05, w('of x equals') - 0.05, w('equals and there') - 0.05, w('after that') + 0.9, six], end6 = hs + 0.2, on = new Array(N).fill(0), sg = new Array(N).fill(0), pt = plate(0), d6 = A.P[5];
			/* what the line is good for one day: telling these two apart. They come back at the end in the same places */ const D = stand(s), SM = ball(1.0) as any, TM = ring(0.80, 0.33) as any, SG = new THREE.Group(), TG = new THREE.Group(); SG.add(SM); TG.add(TM); D.g.add(SG, TG);
			const inner = sx.el.firstElementChild as HTMLElement; inner.style.transformOrigin = '50% 78%'; inner.style.display = 'inline-block';
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.8, s.b - 0.05), hk = seg(t, s.a, s.a + 1.2) * end, go = (i: number) => seg(t, hs + 0.5 + 0.10 * i, hs + 2.7 + 0.10 * i), z = seg(t, hs, s.b + 2);
				const pth = (t: number) => [key(t, [[s.a - 1, 3], [hs, -9], [hs + 3, -13], [yr + 0.3, -14], [yr + 5.4, 12], [rd - 0.4, 2], [s.b + 1, -3]]), key(t, [[s.a - 1, -13], [hs - 0.2, -11.5], [hs + 2.7, 4.2], [yr + 0.3, 6], [yr + 5, 6], [rd - 0.2, 4.5], [s.b + 1, 5]]), key(t, [[hs, 14.4], [dk - 0.3, 13.4], [yr + 0.5, 6.0], [yr + 5.0, 6.0], [rd - 0.2, 15.4], [s.b + 1, 14.6]]), key(t, [[hs, 0], [hs + 2.7, -0.6], [dk - 0.3, -0.7], [yr + 0.4, -3.0], [yr + 5.2, 3.1], [rd - 0.2, 0]]), key(t, [[s.a - 1, 5.6], [hs - 0.2, 5.2], [hs + 2.7, 1.72], [dk, 1.70], [yr + 0.4, 1.02], [yr + 5.2, 1.02], [rd - 0.2, 1.72]])], P5 = pth(t); s.orbit(P5[0], P5[1], P5[2], [P5[3], P5[4], 0], [0, 0]);
				for (let i = 0; i < N; i++) { const run = win(t, rd + 0.24 * i, rd + 0.24 * i + 0.75, 0.35, 0.9), yl = win(t, yr + 0.5 + 0.16 * i, s.b + 9, 0.5); on[i] = 0.92 * run + (i === 2 ? 0.75 * win(t, wn + 0.3, dk + 1.2, 0.9, 1.4) : 0); sg[i] = 0.9 * run + 0.35 * go(i); void yl; }
				H.at(t, { k: hk, on, sign: sg, lamps: 0.42 * seg(t, hs, hs + 2), dim: 0.50 * (1 - seg(t, hs + 0.2, hs + 2.6)), mo: haste(pth, t) }); { D.at(); const up = seg(t, one, one + 1.6), dn = seg(t, ph - 0.3, ph + 0.7); ([[SG, SM, 772, 0.86], [TG, TM, 1164, 0.80]] as const).forEach(([G, M, x, z0], i) => { const kk = seg(t, one + 0.25 * i, one + 1.1 + 0.25 * i) * (1 - dn) * end; G.position.copy(D.P(x, lerp(760, 638, up) + 60 * dn + 6 * Math.sin(0.9 * t + 2 * i))); G.scale.setScalar(z0); setGlassFade(M, kk); G.visible = kk > 0.003; }); SG.rotation.set(0.25, 0.3 * (t - one), 0); TG.rotation.set(0.64 + 0.10 * Math.sin(0.6 * t), 0.35 * Math.sin(0.5 * t), 0.10 * Math.sin(0.4 * t)); }
				A.P.forEach((p, i) => {
					const v = sign(i), q = s.px(v), k = (0.385 * perUnit(s, v)) / S0, m = go(i), wr = seg(t, T0 + 0.17 * i, T0 + 0.7 + 0.17 * i), lit = i < say.length ? win(t, say[i], i < 4 ? say[4] - 0.5 : end6 - 0.2, 0.3, 0.6) : 0, run = win(t, rd + 0.24 * i, rd + 0.24 * i + 0.9, 0.3, 0.9), pul = win(t, al + 0.6, al + 1.4, 0.7, 0.8); A.go(i, q[0], q[1], k * (i === 1 ? 1.25 : 1), m, i === 1);
					p.it.q.y -= 34 * Math.sin(Math.PI * m) * (1 - 0.1 * i); p.it.o = wr * end * (1 - 0.30 * win(t, say[0] - 0.4, end6 - 0.3, 0.5, 0.6) * (1 - lit)); if (i === 5) p.it.o *= 1 - win(t, six - 0.05, fall + 0.62, 0.25, 0.12); p.it.el.style.color = mixc(mixc(IV, DIM, 0.55 * m * (1 - run)), GO, Math.max(lit, run, 0.35 * pul));
					const y = yrs[i], c = s.px(pt.copy(plate(i))), yk = seg(t, yr + 0.5 + 0.42 * i, yr + 1.2 + 0.42 * i) * end; y.q.x = c[0]; y.q.y = c[1]; y.k = (0.118 * perUnit(s, pt)) / 56; y.o = yk * (0.72 + 0.28 * win(t, who, s.b + 9, 0.5));
				});
				/* a six stands in the place of the round d, loses its balance and lies there as a round d */
				{ const e = seg(t, six - 0.05, six + 0.3) * (1 - seg(t, fall + 0.55, fall + 0.72)) * end, f = clamp((t - fall) / 0.62), tip = f < 1 ? f * f : 1, wob = 5.5 * Math.sin(7 * (t - six)) * seg(t, six + 0.2, six + 0.6) * (1 - seg(t, fall - 0.1, fall + 0.15)), sc = lerp(1, -1, seg(t, fall + 0.12, fall + 0.62)); const lefty = FX + d6.cx - d6.w * 0.5 + S0 * 0.27; sx.q.x = lefty; sx.q.y = FY - S0 * 0.015; sx.o = e; sx.el.style.color = GO; inner.style.transform = `rotate(${(wob - 16 * Math.sin(Math.PI * tip)).toFixed(2)}deg) scaleX(${(Math.abs(sc) < 0.06 ? 0.06 * Math.sign(sc || 1) : sc).toFixed(3)})`; }
				tel.o = end;
			});
			void [X, DOOR, V];
		}
	}
};
