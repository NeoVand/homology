// you get stuck, and so does everybody: two windows with a weak light, and the dark mansion of Andrew Wiles
import { type Shot, words, seg, win, key, lerp, clamp, V, who } from '../v7/kit';
import { haste, N, X, sign } from '../v7/house';
import { apart, perUnit } from '../v7/apart';
import { fronted, pool, GO } from '../v7/hs';
import { lights, WEAK } from '../v7/tour';
import { enfilade, ROOMS, RL, spot } from '../v7/enfilade';
const w = words('stuck'), w2 = words('read'), t0 = w2('and if you put the words');
export const shots: Record<string, Shot> = {
	weak: {
		a: w('but wait') - 0.4, b: w('and that happens to') - 0.35,
		async make(s) {
			const F = await fronted(s), al = w("no and that's") - 0.1, lk = w('but look at the') - 0.1, ca = w('when we came') - 0.1, dk = w('nearly everything') - 0.1, nw = w('now there are two') - 0.1, ke = w('kernel and image') - 0.1, im = w('image and you know') - 0.05, sw = w('and you know where') - 0.1, rd = w("that's what reading") - 0.1, st = w('you still get stuck') - 0.1, sm = w("it's in a smaller") - 0.1, idx = Array.from({ length: N }, (_, i) => i), L0 = lights(t0), /* the short words on the wall become whole words */ WD = await Promise.all([[4, 'ker', 'nel', ke], [7, 'im', 'age', im]].map(async ([i, x, y, a]) => ({ i: i as number, a: a as number, W: await apart(s, `\\p{a}{\\mathrm{${x}}}\\p{b}{\\mathrm{${y}}}`, ['a', 'b'], { x: 0, y: 0, s: 170 }) })));
			s.on((t) => {
				const k = seg(t, s.a, s.a + 1.1) * (1 - seg(t, s.b - 0.75, s.b - 0.05)), past = win(t, ca + 0.2, nw - 0.4, 0.8, 1.2), foc = seg(t, nw + 0.2, nw + 1.6); void dk;
				const cm = (x: number) => [key(x, [[s.a - 1, 0], [lk, 3], [nw, 4], [rd, 0], [s.b + 1, -5]]), key(x, [[s.a - 1, 4.8], [nw + 0.2, 4.6], [ke, 3], [s.b + 1, 3.2]]), key(x, [[s.a - 1, 15.6], [lk, 14.2], [nw + 0.2, 14.4], [ke + 0.3, 8.7], [rd, 8.6], [s.b + 1, 9.1]]), key(x, [[s.a, -0.2], [nw + 0.2, 0], [ke + 0.3, (X(4) + X(7)) / 2], [s.b + 1, (X(4) + X(7)) / 2]]), key(x, [[s.a, 1.75], [nw + 0.2, 1.72], [ke + 0.3, 1.26], [s.b + 1, 1.3]])], c = cm(t); s.orbit(c[0], c[1], c[2], [c[3], c[4], 0], [0, 0]);
				/* all is dark once more, as it was when we came; then only two windows stay weak */ /* and at the switch the two weak lamps grow bright for a while */ const lp = win(t, sw + 0.7, st + 0.2, 1.1, 1.8), on = idx.map((i) => (i === 4 || i === 7 ? WEAK * (1 + 0.22 * Math.sin(2.1 * t + i)) + 0.46 * lp : L0.on[i]) * (1 - 0.97 * past) + (i === 2 ? 0.0 : 0)), nm = (i: number) => (i === 4 ? seg(t, ke, ke + 0.5) : i === 7 ? seg(t, im, im + 0.5) : 0), sk = win(t, st, sm + 0.2, 0.5, 0.8); void sk;
				F.at(t, { mo: haste(cm, t), k, on, own: idx.map(() => 1), lit: idx.map((i) => (i === 4 || i === 7 ? 0.35 * (1 - foc) + nm(i) : (1 - past) * (1 - 0.45 * foc))), sign: on.map((v, i) => 0.5 * v + (i === 4 || i === 7 ? 0.5 * nm(i) : 0)), lamps: 0.82 - 0.4 * past, door: 1 - seg(t, ca + 0.1, ca + 1.0) * (1 - seg(t, nw - 0.3, nw + 0.8)), dim: 0.30 * foc, yl: idx.map((i) => nm(i)) });
				WD.forEach(({ i, a, W }) => { const g = seg(t, a + 0.15, a + 1.0), P = F.A.P[i], c = s.px(sign(i)), kk = ((0.385 * perUnit(s, sign(i))) / 170) * lerp(1, 0.87, g), [A, B] = W.P; [0, 1].forEach((j) => W.home(j, c[0] - kk * A.cx * (1 - g), c[1] + kk * (P.cy - A.cy), kk)); const on2 = t >= a; A.it.o = on2 ? P.it.o : 0; B.it.o = P.it.o * seg(g, 0.35, 1); if (on2) P.it.o = 0; A.it.el.style.color = B.it.el.style.color = P.it.el.style.color; });
			});
			void [al, sw, GO];
		}
	},
	mansion: {
		a: w('the one who finally') - 0.4, b: w('when he was through') - 0.35,
		async make(s) {
			const E = await enfilade(ROOMS); s.add(E.g); const lib = w('in a library'), aw = w('andrew wiles'), he = w('and he said'), dm = w('through a dark mansion'), st = w('you stumble'), mo = w('for months'), sw = w('until you find'), cl = w('light switch', true) - 0.15, go = w('and then you go on') - 0.1, dk = w("and it's dark again") - 0.1, im = await who(s, 'wiles', { x: 960, y: 680, w: 400, in: [aw - 0.15, 1.0], size: 60, out: he + 0.7 }), P = pool(s, 0);
			const [A, B, C] = E.rooms, T1: [number, number, number][] = [[dm - 0.4, 0.22, 0.42], [st + 0.1, 0.12, 0.66], [st + 1.0, 0.33, 0.30], [st + 1.9, 0.30, 0.74], [mo + 0.1, 0.80, 0.70], [mo + 0.9, 0.86, 0.34], [sw + 0.5, 0.70, 0.46], [cl - 0.35, 0.638, 0.560]], T2: [number, number, number][] = [[go + 1.2, 0.46, 0.60], [dk + 0.2, 0.22, 0.56], [dk + 1.0, 0.30, 0.34], [s.b + 0.4, 0.66, 0.40]], tx = (Q: [number, number, number][], i: number) => Q.map((q) => [q[0], q[i]] as [number, number]);
			s.on((t) => {
				const k = seg(t, s.a, s.a + 1.0) * (1 - seg(t, s.b - 0.75, s.b - 0.05)); E.fade(k); /* the way: it stands in the library; then through the door into the next room */ const z = key(t, [[s.a - 1, 0.22], [he, -0.25], [cl, -0.9], [go, -1.3], [dk + 0.5, -RL - 0.5], [s.b + 1, -RL - 1.3]]), y = 0.02 * Math.sin(5.2 * t) * win(t, go, dk + 0.4, 0.6, 0.6), x = 0.10 * Math.sin(0.5 * (t - s.a)) * (1 - win(t, go - 0.4, dk + 0.4, 0.6, 0.6)); s.cam.clearViewOffset(); s.cam.position.set(x, y + 0.0, z); s.cam.lookAt(x * 0.6, 0.0, z - 6); s.cam.updateMatrixWorld();
				const off = seg(t, dm - 1.4, dm - 1.1), li = seg(t, cl, cl + 0.12) * (0.82 + 0.18 * seg(t, cl + 0.15, cl + 0.6)); A.u.on.value = (1 - off) * (t < dm ? 1 : 0) + li; A.u.amb.value = 0.11; const torch = (Q: [number, number, number][], u: any, o: number) => u.to.value.set(key(t, tx(Q, 1)) + 0.006 * Math.sin(3.1 * t), key(t, tx(Q, 2)) + 0.008 * Math.sin(2.3 * t + 1), 0.17, o); torch(T1, A.u, seg(t, dm - 0.6, dm + 0.2) * (1 - seg(t, cl + 0.1, cl + 0.5))); A.u.gl.value.set(0.155, 0.36, 0.045, 0.9 * win(t, lib - 0.3, he + 0.4, 0.5, 0.5));
				B.u.on.value = 0; B.u.amb.value = 0.11 * seg(t, go, dk); torch(T2, B.u, seg(t, go + 1.0, dk + 0.1)); C.u.on.value = 0; C.u.amb.value = 0; C.u.to.value.w = 0; im.forEach((i) => (i.o = k)); { const p = seg(t, aw - 0.6, aw + 0.4) * (1 - seg(t, he + 0.7, he + 1.6)); P.at(1420, 520, 640, 640, 0); if (t < dm) A.u.on.value *= 1 - 0.25 * p; }
			});
			void [V, clamp, lerp, spot];
		}
	}
};
