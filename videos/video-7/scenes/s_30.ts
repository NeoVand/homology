// "So let's do it once, with a whole page": the page, the word let, and the stage on which the points come in
import { THREE, V, words, seg, lin, lerp, clamp, type Shot, Wire, line, TAU } from './kit';
import { theorem, find, sign } from './sheet';
import { theater } from './theater';
import { Lights } from './lights';
import { SIX, pairs, onRim } from './cake';
import { deskTop } from './set';
import { pool } from './hs';
import { vista } from './places';
const w = words('page');
/** the circle on the stage: its middle and its radius in px; the cake scene begins with exactly the same circle */
export const RING = { x: 1250, y: 538, r: 250 };
export const shots: Record<string, Shot> = {
	sheet: {
		a: w("so let's do it once") - 0.4, b: w('that sounds rather dry') - 0.05,
		async make(s) {
			const U = 540 / (14 * Math.tan((12 * Math.PI) / 180)), P = await theorem({ order: 30 }), S = theater({ w: 6.24, h: 4.76, order: 2 }), DK = await deskTop(s, -80, false), TH0 = await vista(s, 'cake_theater', 18), PL = pool(s, 19); s.add(P.g); s.add(S.g);
			/* the opening of the painted stage, as parts of the painting; its middle stands where our circle will be */ const OPN = { x0: 0.2435, x1: 0.7559, y0: 0.2026, y1: 0.7832 }, TW = 2100, OY = 492;
			const t1 = w('one theorem'), t2 = w('one proof'), t3 = w('it begins with the word'), t4 = w('let'), t5 = w("and that's like the program"), t6 = w("it tells you who's going"), t7 = w("here it's n points on a circle"), t8 = w('and a straight line from each'), t9 = w('every other one'), OP = t5 + 1.05, ST = (t: number) => seg(t, t5 + 0.0, t5 + 0.95);
			const cx = (RING.x - 960) / U, cy = (540 - RING.y) / U, r = RING.r / U, L = new Lights(6, { order: 24, size: 9, halo: 7, depth: false }), Q = SIX.map((d) => { const [x, y] = onRim(d); return V(cx + r * x, cy + r * y, 0); });
			const C = line(s, (x, o) => o.set(cx + r * Math.cos(TAU * x + 2), cy + r * Math.sin(TAU * x + 2), 0), 'gold', { width: 1.5, halo: 12, order: 21, depth: false }, 240), W = new Wire(Q, pairs(6), { width: 1.3, halo: 10, order: 22, depth: false, tint: 'gold' }); s.add(W.mesh, L.mesh);
			const TH = [...find('let n points lie on a circle and join each of them to every other one by a straight line if no three lines meet in one point inside the circle then they divide the disk into')], PR = find('every line adds one piece and every crossing adds one more any two points give one line and any four points give one crossing');
			/* who stands where in the row: from left to right as on the circle, so that nobody has to cross anybody's way */ const SLOT = Q.map((q) => Q.filter((p) => p.x < q.x).length);
			s.on((t) => {
				const on = seg(t, s.a, s.a + 1.1), z = seg(t, t3 - 0.3, t4 + 0.25) * (1 - seg(t, t5 - 0.15, t5 + 0.95)), side = seg(t, t5 - 0.15, t5 + 1.05), go = 1 - seg(t, s.b - 0.9, s.b - 0.05), br = Math.sin(0.5 * t);
				const de = 1 - seg(t, t5 + 0.9, t5 + 1.1); s.orbit(lerp(-2.6, 1.6, seg(t, s.a, t5)) * (1 - side), -5 * (1 - side) * (1 - 0.6 * z), lerp(lerp(14, 13, seg(t, s.a, t3)), 4.8, z) * (1 - side) + 14 * side, [-0.64 * z, 1.22 * z, 0], [0, 0]);
				/* the page: first in the middle, then so close that one word fills the picture, then it stands beside the stage like a program */
				const sc = lerp(1.34, 0.90, side), x = lerp(0.10, -3.44, side), y = lerp(0, 0.10, side); P.g.position.set(x, y + 0.02 * br * side, lerp(0.012, 1.0, side)); P.g.scale.setScalar(sc); P.g.rotation.set(0.012 * br * side, 0.20 * side, 0.022 * (1 - side)); DK.at(on * de); DK.shadow(x, y, 1.74, 2.23, 0.022, on * (1 - side)); P.fade(on * go); P.room(lerp(lerp(0.30, 0.64, on), 0.62, side));
				const a = seg(t, t1 - 0.1, t1 + 0.4) * (1 - seg(t, t2 - 0.25, t2 + 0.25)), b = seg(t, t2 - 0.1, t2 + 0.4) * (1 - seg(t, t3 - 0.6, t3 - 0.1)), l = seg(t, t4 - 0.15, t4 + 0.3) * (1 - seg(t, t7 - 0.4, t7 + 0.1)), c1 = seg(t, t7, t7 + 0.4) * (1 - seg(t, t8 - 0.2, t8 + 0.3)), c2 = seg(t, t8, t8 + 0.4);
				const pts = find('n points lie on a circle')[0]; pts[0] = sign('n')[0];
				P.lamps([{ r: sign('theorem'), k: a }, { r: [TH[0][0], TH[0][1], 890, 640], k: 0.42 * a, pad: 30 }, { r: sign('proof'), k: b }, { r: [PR[0][0], PR[0][1], 886, PR[2][3]], k: 0.42 * b, pad: 30 }, { r: find('let')[0], k: l }, { r: pts, k: c1 }, { r: find('join each')[0], k: c2 }, { r: find('of them to every other one by a straight line')[0], k: c2 }].concat(t < t1 ? [{ r: [112, lerp(130, 1090, lin(t, s.a + 0.9, t1 + 0.1)) - 14, 888, lerp(130, 1090, lin(t, s.a + 0.9, t1 + 0.1)) + 14] as [number, number, number, number], k: 0.34 * seg(t, s.a + 0.8, s.a + 1.4) * (1 - seg(t, t1 - 0.4, t1)), pad: 34 }] : []).slice(-8));
				const op = seg(t, OP, OP + 2.0), op2 = seg(t, OP + 0.2, OP + 2.5); /* the stage is seen as from the last place of the camera, also while the camera is still on its way there */ s.cam.updateMatrixWorld(true); S.g.position.set(cx, (540 - OY) / U, -14.25).applyMatrix4(s.cam.matrixWorld); S.g.quaternion.copy(s.cam.quaternion); TH0.at(t, ST(t) * go, { px: 0.5 * (OPN.x0 + OPN.x1), py: 0.5 * (OPN.y0 + OPN.y1), x: RING.x, y: OY, w: TW, l: 0.92 - 0.18 * seg(t, t6, t7 + 1) }); PL.at(300, 540, 420, 640, 0.62 * ST(t) * go); S.at(t, { k: ST(t) * go, open: op, open2: op2, spot: seg(t, OP + 1.0, OP + 2.6), foot: 1 - 0.45 * seg(t, t7, t7 + 1.5) });
				/* the points come in from both sides, in a row over the floor, and take their places on the circle */
				Q.forEach((q, i) => { const slot = SLOT[i], T = t6 + 0.15 + 0.22 * (slot < 3 ? 2 - slot : slot - 3) + (slot < 3 ? 0 : 0.08), sd = slot < 3 ? -1 : 1, e = lin(t, T, T + 1.5), en = e * e * (3 - 2 * e), m = seg(t, t7 - 0.45 + 0.06 * i, t7 + 0.95 + 0.06 * i), rx = cx + (slot - 2.5) * 0.48, ry = cy - 1.50, hop = 0.10 * Math.abs(Math.sin(e * 9.4)) * (1 - e), x0 = lerp(cx + sd * 2.2, rx, en), y0 = ry + hop, bow = Math.sin(Math.PI * m) * 0.25; L.put(i, lerp(x0, q.x, m) + bow * (q.x > cx ? 1 : -1) * 0.4, lerp(y0, q.y, m) + 0.015 * Math.sin(1.9 * t + i * 2) * (1 - m), 0.02, seg(t, T, T + 0.5), 9 + 2.5 * Math.sin(Math.PI * clamp((t - t7 - 0.9 - 0.06 * i) / 0.5))); }); L.draw(1);
				C.at(t, seg(t, t7 + 0.55, t7 + 1.9), 1); W.at(t, 1, clamp((t - t8 - 0.1) / (t9 - t8 + 0.55)), 0.55);
			});
		}
	}
};
