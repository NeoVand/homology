// down the ladder of powers, and the powers of minus one
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { V, Dial, Beads, line, pin, lamp } from '../v3/kit3';
import { block } from '../v2/parts';
import { helicoid } from '../v2/helicoid';
const w = words('ladder');
export const shots: Record<string, Shot> = {
	// 21 · eight, four, two, one, and further down
	ladder: {
		a: w('now take the lights away') - 0.4, b: w('and what about the powers') - 0.4,
		make(s) {
			const q = [w('eight ways four ways'), w('four ways two'), w('two every step'), w("one there's exactly"), w('one half one quarter'), w('one quarter one eighth'), w('one eighth')], hf = w('every step down is half'), z = w('so two to the zero'), mi = w('a minus in the exponent'), a = 0.76, gx = 1.09, y0 = -1.55, H = [8, 4, 2, 1, 0.5, 0.25, 0.125].map((h) => h * 0.42), T = [s.a + 0.2, q[1] - 0.3, q[2] - 0.3, q[3] - 0.4, q[4] - 0.2, q[5] - 0.2, q[6] - 0.2];
			const B = H.map((h, i) => { const b = block(a, h, a, { r: Math.min(0.05, h * 0.3), hue: 0.03 * i, tint: i === 3 ? 'gold' : undefined, mix: i === 3 ? 0.6 : 0 }); b.position.set((i - 3) * gx, y0 + h / 2, 0); s.add(b); return b; }), A = H.slice(1).map((h, i) => line(s, () => {}, 'gold', { width: 1.6, halo: 12, waves: 0.5 })), top = (i: number) => V((i - 3) * gx, y0 + H[i] + 0.1, 0);
			A.forEach((L, i) => { const p = top(i), r = top(i + 1), m = V((p.x + r.x) / 2 + 0.25, Math.max(p.y, r.y) + 0.32, 0); L.lay((x, o) => { const k = 1 - x; o.set(k * k * p.x + 2 * k * x * m.x + x * x * r.x, k * k * p.y + 2 * k * x * m.y + x * x * r.y, 0); }); });
			const OUT = [w('and with no light at all') + 0.4, T[2] + 0.1, T[1] + 0.1], LP = [0, 1, 2].map((i) => { const m = lamp(0.3, (['gold', 'teal', 'violet'] as const)[i]); s.add(m); return m; }); /* the lights that are taken away */
			const val = ['8', '4', '2', '1', '\\tfrac12', '\\tfrac14', '\\tfrac18'].map((n, i) => s.tex(n, { x: 0, y: 0, s: i > 3 ? 78 : 72, in: T[i] + 0.45 })), pw = ['3', '2', '1', '0', '-1', '-2', '-3'].map((n, i) => s.tex(`2^{${n}}`, { x: 0, y: 0, s: 76, c: i === 3 ? 'var(--gold)' : 'var(--ink)', in: i < 3 ? hf + 0.25 * i : i === 3 ? z - 0.1 : mi + 0.25 * (i - 4) }));
			s.on((t) => { s.orbit(-6 + 0.35 * (t - s.a), 10, 15.2, [0, 0, 0], [0, -52]); B.forEach((b, i) => { const k = seg(t, T[i], T[i] + 0.8); b.fade(k, true); pin(s, val[i], b, V(0, -H[i] / 2, a / 2), 0, 66); pin(s, pw[i], b, V(0, -H[i] / 2, a / 2), 0, 178); }); LP.forEach((m, i) => { const o = seg(t, s.a + 0.3 + 0.15 * i, s.a + 1.1 + 0.15 * i) * (1 - seg(t, OUT[i] - 0.1, OUT[i] + 0.7)), n = Math.max(0, (t - s.a - 1) / 0.62), f = n - Math.floor(n), bit = (x: number) => (Math.floor(x) >> i) & 1; m.position.set(-1.95 + 0.85 * i, 1.75 + 0.5 * seg(t, OUT[i] - 0.1, OUT[i] + 0.7), 0); m.set(o, lerp(bit(n), bit(n + 1), seg(f, 0.7, 1))); }); A.forEach((L, i) => L.at(t, seg(t, T[i + 1] - 0.35, T[i + 1] + 0.35), 1.15)); }); void q;
		}
	},
	// 22 · minus one is half a turn: forward, back, forward, back
	minus: {
		a: w('and what about the powers') - 0.4, b: words('hands')("here's another one") - 0.45,
		make(s) {
			const lt = w('last time minus one'), ev = w('so after an even number'), od = w('and after an odd number'), rg = w("it's the ring with two places"), H = helicoid({ n: 1, u: 1.15, h: 1.12, turns: 4, r: 0.085, width: 1.5 }); s.add(H.g); const T = [0, 1, 2, 3, 4].map((i) => lt + 0.55 * i), Y = (i: number) => H.top - i * 1.12;
			const F = [0, 1, 2, 3, 4].map((i) => s.tex(`(-1)^{${i}}=\\p{a}{${i % 2 ? '-1' : '\\phantom{-}1'}}`, { x: 1330, y: 0, s: 80, in: T[i] + 0.1, out: [rg - 0.5, 0.6], tint: { a: [i % 2 ? 'var(--violet)' : 'var(--gold)', 0] } }));
			const D = new Dial(s, { n: 2, R: 1.75, r: 0.66, names: ['1', '-1'], tex: true, size: 72, hue: (k) => (k ? 0.3 : 0.02) }), L = new Beads(1, 0.1, 'gold', 'violet').add(D.g), arcs = [0, 1].map((i) => line(D.g, () => {}, i ? 'violet' : 'gold', { width: 1.7, halo: 12, waves: 0.5 }));
			s.on((t) => { const m = seg(t, rg - 0.4, rg + 0.7); s.orbit(0, 13, 15.4); H.g.position.x = -2.15; H.g.rotation.y = 0.12 * Math.sin(0.4 * (t - s.a)); const g = lerp(0, 1, seg(t, lt - 0.2, lt + 2.4)); H.at(t, g, seg(t, s.a, s.a + 0.8), 1, 1); F.forEach((it, i) => { const p = s.px(V(0, Y(i), 0)); it.q.y = p[1]; it.q.s = 80 * (1 + 0.0 * i); const hot = i % 2 ? win(t, od, rg - 0.6, 0.4, 0.4) : win(t, ev, od - 0.3, 0.4, 0.4), any = win(t, ev, rg - 0.6, 0.4, 0.4); it.o = 1 - 0.6 * any * (1 - hot); });
				D.g.position.set(2.35, 0, 0); D.g.rotation.set(0.42, -Math.PI / 2, 0); const v = V(), n = Math.max(0, (t - rg - 0.5) / 0.7), f = n - Math.floor(n), k = Math.floor(n) % 2; const P = (x: number, o: THREE.Vector3) => { const a = Math.PI * x; return o.set(0.75 * Math.sin(a), 0.14 + 0.6 * Math.sin(Math.PI * (x % 1)), 1.02 * Math.cos(a)); }; P(k + seg(f, 0, 0.75), v); L.set(0, v, m, clamp(0.5 + v.z / 2.04)); arcs.forEach((A, i) => { A.lay((x, o) => P(i + Math.min(0.9999, x), o)); A.at(t, 1, 0.8 * m * seg(t, rg + 0.5 + 0.7 * i, rg + 1.1 + 0.7 * i)); }); D.place(t, { shown: () => m, line: m, lit: (j) => clamp(1 - Math.abs(v.z - (j ? -1.02 : 1.02)) / 0.8) * m }); });
		}
	}
};
void key; void TAU;
