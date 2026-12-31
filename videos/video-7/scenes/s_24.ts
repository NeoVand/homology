// three kinds of sentences, three questions; one page on which all three stand; and the small square at the end
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, on, chain } from './kit';
import { place, bigLantern, lampAt, GOLD, TEAL, VIOL } from './jobs';
import { pool } from './hs';
import { deskTop } from './set';
import { theorem } from './sheet';
import PL_ from './jobs_places.json';
const w = words('jobs'), C3 = ['#f3c46c', '#5fd6cf', '#b0a2ff'], LP = [118, 90, 62].map((d) => on((d * Math.PI) / 180, 3.36, 0)), LH = 1.12;
type R4 = [number, number, number, number]; const at = (n: string): R4 => { const q = (PL_ as any[]).find((p) => p.n === n); return [q.x0, q.y0, q.x1, q.y1]; };
export const shots: Record<string, Shot> = {
	three: {
		a: w("there's much more to say") - 0.35, b: w("in a book there's usually") + 0.30,
		async make(s) {
			const TP = w('and the third part is') - 0.1, T0 = [w('with a definition look') - 0.05, w('with a theorem') - 0.05, w('and with a proof') - 0.05], Q = [w('look for an example') - 0.05, w("ask what's needed") - 0.05, w('look for the reason') - 0.05], PL = await place({ bench: false, tree: false, boat: false, bare: [0, 1, 2, 3, 4], turn: 52 }), { P, R } = PL; s.add(P.g); const cols = [GOLD, TEAL, VIOL], L = await Promise.all(cols.map((c, i) => bigLantern(P, 12 + 0.1 * i, LH, c))), D = pool(s, 48);
			const hd = ['Definition', 'Theorem', 'Proof'].map((x, i) => s.word(x, { x: 0, y: 118, s: 70, c: C3[i], w: 640, in: [T0[i], 0.5] })), qu = ['an example?', 'what’s needed?<br>what do I get?', 'the reason?'].map((x, i) => s.word(`<span style="display:inline-block;text-align:center;line-height:1.12">${x}</span>`, { x: 0, y: 0, s: 60, it: true, in: [Q[i], 0.5] }));
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.8) * (1 - seg(t, s.b - 0.5, s.b - 0.03)), z = seg(t, s.a - 1, s.b + 1); s.orbit(lerp(-5, 4, z), lerp(5.5, 4.4, z), lerp(7.6, 7.1, z), [0, 0.90, -2.9], [0, 0]); PL.at(t, { k, back: 0.30, dim: 0.0, moon: [-0.35, 0.83, -0.43] }); PL.uB.value = 0.72; D.at(960, 160, 1250, 250, 0.55 * k); s.cam.updateMatrixWorld();
				LP.forEach((p, i) => { const pre = i === 2 ? win(t, s.a + 0.7, TP + 3.4, 0.7, 0.8) : 0, o = Math.max(0.9 * pre, seg(t, T0[i] - 0.1, T0[i] + 0.5)), last = i === 2 ? 1 : 1 - 0.42 * seg(t, T0[i + 1] - 0.1, T0[i + 1] + 0.7), v = o * last * (1 + 0.12 * win(t, Q[i], Q[i] + 0.8, 0.3, 0.6)); L[i].at(p, v, (lerp(-5, 4, z) * Math.PI) / 180); lampAt(R, i, L[i].light(p), cols[i], 1.05 * v * k, 0.85); const x = s.px(p.clone().add(V(0, 1, 0)))[0]; hd[i].q.x = x; qu[i].q.x = x; qu[i].q.y = i === 1 ? 246 : 212; hd[i].o = k * (0.55 + 0.45 * last); qu[i].o = k * (0.55 + 0.45 * last); });
			});
		}
	},
	square: {
		a: w("in a book there's usually") + 0.25, b: words('page')("so let's do it once") - 0.35,
		async make(s) {
			const tp = w('a word at the top') + 0.35, en = w('and at the end of a proof') - 0.1, sq = w('a small square') - 0.1, br = w('that you can breathe') - 0.1, P = await theorem({ order: 4, text: 'jobs' }), DK = await deskTop(s, -80, false); s.add(P.g); const H = ['definition', 'theorem', 'proof'].map(at), q = at('qed'), cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2, h = (q[2] - q[0]) / 2, body: R4[] = [[104, 200, 800, 445], [104, 595, 800, 770], [104, 930, 850, 1158]], cl: [number, number, number][] = [[1, 0.78, 0.40], [0.40, 0.94, 0.90], [0.66, 0.62, 1]], sqr = chain([V(), V(1), V(1, 1), V(0, 1)], true, { width: 3.2, halo: 20, tint: 'violet' as any, order: 9, depth: false }); s.add(sqr.mesh);
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.8) * (1 - seg(t, s.b - 0.6, s.b - 0.05)), z = seg(t, s.a - 0.6, s.b + 0.8), go = seg(t, en, sq + 0.7), breath = 0.5 - 0.5 * Math.cos((2 * Math.PI * Math.max(0, t - sq - 0.3)) / 3.6), bk = seg(t, sq - 0.1, sq + 0.6); P.g.rotation.set(0, 0, 0.03); P.g.position.set(0, 0, 0); const e = P.world(cx, cy, 0.01); s.orbit(lerp(-4, 4, z), -8, key(t, [[s.a - 1, 9.4], [en, 8.5], [sq + 0.9, 4.6], [s.b + 1, 4.42]]), [lerp(0, e.x - 0.42, go), lerp(0.02, e.y - 0.135, go), 0], [0, 0]); DK.at(k); DK.shadow(0, 0, 1.36, 1.72, 0.03, k); P.fade(k); P.room(lerp(0.62, 0.50 + 0.10 * breath, bk));
				const l = H.map((_, i) => seg(t, tp - 0.75 + 0.55 * i, tp - 0.35 + 0.55 * i)); P.lamps([...H.map((r, i) => ({ r, k: 0.95 * l[i] * (1 - 0.65 * go * (i < 2 ? 1 : 0.4)), c: cl[i], pad: 20 })), ...body.map((r, i) => ({ r, k: 0.24 * l[i] * (1 - go), c: cl[i], pad: 34 })), { r: q, k: bk * (0.55 + 0.45 * breath), c: cl[2], pad: 26 + 26 * breath }]);
				/* the square breathes */ const r = h * (1.12 + 0.95 * breath) , c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => P.world(cx + a * r, cy + b * r, 0.012)); sqr.set(c); const sk = bk * k * (1.15 - 0.35 * breath); sqr.mesh.visible = sk > 0.003; sqr.at(t, sk); void br; void clamp; void win; void THREE;
			});
		}
	}
};
