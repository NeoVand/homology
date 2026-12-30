// the door, the boundary and the two short words
import { THREE, type Shot, seg, win, lerp, clamp, V, TAU, line, straight, pebble, who, chain, setGlassFade } from './kit';
import { X } from './house';
import { mixc } from './apart';
import { GO, IV, sign } from './hs';
import { onTour, wave } from './s_40';
import { T } from './tour';
import { pillow } from './slab7';
const TE = '#5fd6cf', PI = Math.PI;
/** the three corners of the triangle that is used everywhere here */
export const TRI = [V(-0.98, -0.62, 0), V(1.02, -0.70, 0), V(0.12, 0.98, 0)];
export const shots: Record<string, Shot> = {
	door: {
		a: T.door - 0.25, b: T.six - 0.35,
		async make(s) {
			const G = await onTour(s), CX = 1395, im = await who(s, 'recorde', { x: CX, y: 410, w: 470, in: [T.who - 0.1, 1.0], size: 54, out: T.left - 0.25 }), df = s.word('a definition', { x: 960, y: 92, s: 84, c: GO, it: true, in: [T.def - 0.1, 0.7] });
			s.on((t) => { const o = seg(t, T.who - 0.2, T.who + 0.8) * (1 - seg(t, T.left - 0.4, T.left + 0.5)), L = win(t, T.left, T.right - 0.1, 0.5, 0.6), R = win(t, T.right, T.def - 0.2, 0.5, 0.7), all = win(t, T.def - 0.1, s.b, 0.6), idx = [0, 1, 2, 3, 4, 5, 6, 7, 8]; G.at(t, { on: idx.map((i) => (i > 3 ? 0.55 * R + 0.40 * all : 0)), lit: idx.map((i) => (i > 3 ? 0.95 * R + 0.8 * all : i === 3 ? seg(t, T.door, T.door + 0.6) : -0.55 * R)) }); G.P.at(CX, 540, 680, 680, 0.90 * o); df.o = 1 - seg(t, s.b - 0.6, s.b - 0.05); void L; im.forEach((i) => (i.o = 1)); });
		}
	},
	boundary: {
		a: T.six - 0.35, b: T.short - 0.35,
		async make(s) {
			const G = await onTour(s), g = G.D.g, CX = 1370, S = 1.24, fr = s.tex('\\dfrac{\\p{d}{\\partial}\\p{z}{z}}{\\p{y}{\\partial x}}', { x: CX, y: 500, s: 170, parts: { z: { in: T.paris + 0.1, out: [T.borrow - 0.2, 0.6] }, y: { in: T.paris + 0.1, out: [T.borrow - 0.2, 0.6] } } }), six = s.tex('\\partial', { x: CX, y: 500, s: 330, c: GO, in: [T.six + 1.0, 0.7], out: [T.paris - 0.4, 0.5] }), bd = s.word('boundary', { x: CX, y: 812, s: 104, c: GO, in: [T.bound + 1.0, 0.7] });
			(fr.el.querySelector('.p-d') as HTMLElement).style.color = GO; fr.el.querySelectorAll<HTMLElement>('.frac-line').forEach((e) => { e.style.transition = 'none'; }); const bar = fr.el.querySelector<HTMLElement>('.frac-line')!;
			const tri = pillow(TRI, 0.20, 4), tg = new THREE.Group(); tg.add(tri.g); g.add(tg); const ed = [0, 1, 2].map((i) => line(g, () => {}, 'gold', { width: 3.4, halo: 20, waves: 1, order: 9, depth: false }, 30)), ar = [0, 1, 2].map(() => { const c = chain([V(), V(0, 1), V(1)], false, { width: 3.2, halo: 15, tint: 'gold' as any, order: 9, depth: false }); g.add(c.mesh); return c; }), dot = pebble(V(), 'gold', 0.09, 9); g.add(dot);
			const home = G.D.P(CX, 452);
			s.on((t) => {
				G.at(t, { yl: [0, 0, 0, 0, 0, win(t, T.paris, s.b, 0.5)] }); const o = seg(t, s.a + 0.8, s.a + 1.8) * (1 - seg(t, s.b - 0.7, s.b - 0.05)); G.P.at(CX, 540, 780, 680, 0.90 * o); for (const i of [fr, six, bd]) i.o = o; bar.style.opacity = (seg(t, T.paris + 0.1, T.paris + 0.8) * (1 - seg(t, T.borrow - 0.2, T.borrow + 0.4))).toFixed(3);
				/* the round d leaves the fraction and flies to its window */ const f = seg(t, T.borrow, T.borrow + 1.2), d = fr.el.querySelector<HTMLElement>('.p-d')!, a = s.px(sign(5)); d.style.display = 'inline-block'; d.style.transform = `translate(${((a[0] - CX - 6) * f).toFixed(1)}px,${((a[1] - 500 + 96) * f - 60 * Math.sin(PI * f)).toFixed(1)}px) scale(${lerp(1, 0.94, f).toFixed(3)})`; d.style.opacity = (seg(t, T.paris + 0.1, T.paris + 0.8) * (1 - seg(t, T.borrow + 0.95, T.borrow + 1.25))).toFixed(3); dot.fade(0);
				/* a triangle goes in at the window … */ const w = s.px(V(X(5), 1.0, -0.2)), inn = seg(t, T.tri - 0.1, T.tri + 1.0), W = G.D.P(w[0], w[1]), come = seg(t, T.rule - 0.2, T.rule + 0.8), p = home.clone().lerp(W, inn); p.y += 0.55 * Math.sin(PI * inn); tg.position.copy(p); const sc = S * lerp(0.7, 1, come) * lerp(1, 0.16, inn); tg.scale.setScalar(Math.max(1e-3, sc)); tg.rotation.set(-0.12 + 0.06 * Math.sin(0.8 * t), 0.35 * Math.sin(0.6 * (t - T.rule)) * (1 - inn), 0.05 * Math.sin(0.5 * t)); const tk = come * o * (1 - seg(t, T.tri + 0.75, T.tri + 1.05)); tri.fade(tk); tg.visible = tk > 0.003; const eg = win(t, T.edge - 0.15, T.tri - 0.1, 0.4, 0.5); tri.rim(eg, t);
				/* … and its three sides come out */ TRI.forEach((A, i) => { const B = TRI[(i + 1) % 3], z = seg(t, T.three - 0.35 + 0.16 * i, T.three + 0.75 + 0.16 * i), P = (v: THREE.Vector3) => { const q = home.clone().addScaledVector(v, S); return W.clone().addScaledVector(v, 0.16 * S).lerp(q, z).add(V(0, 0.5 * Math.sin(PI * z), 0)); }, a0 = P(A), b0 = P(B); ed[i].lay(straight(a0, b0)); ed[i].at(t, z > 0.003 ? 1 : 0, 1.25 * clamp(3 * z) * o); const m = a0.clone().lerp(b0, 0.56), dir = b0.clone().sub(a0).normalize(), nn = V(-dir.y, dir.x, 0), h = 0.17; ar[i].set([m.clone().addScaledVector(dir, -h).addScaledVector(nn, h * 0.62), m, m.clone().addScaledVector(dir, -h).addScaledVector(nn, -h * 0.62)]); const ak = seg(t, T.three + 0.9 + 0.12 * i, T.three + 1.4 + 0.12 * i) * o; ar[i].mesh.visible = ak > 0.003; ar[i].at(t, 1.3 * ak); });
			});
		}
	}
};
void [mixc, IV, TE, win, TAU, wave];
