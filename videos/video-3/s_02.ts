// a hundred days wound round a week, and what is left of them
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { Thread } from '../v1/thread';
import { V, week, Dial, Beads, line, pin, straight } from './kit3';
const w = words('ring'), ws = words('star');
export const shots: Record<string, Shot> = {
	// 4 · fourteen rounds and two steps; from above only the two steps count
	wind: {
		a: w('a week is a ring') - 0.45, b: w('and what day was it') - 0.35,
		make(s) {
			const so = w("so let's wind"), q = [w('seven fourteen'), w('fourteen twenty one'), w('twenty one'), w('after fourteen rounds'), w("that's ninety eight"), w('two are left')], th = w("it's a thursday"), st = w('two steps from tuesday'), ab = w('now look at it from above'), re = w('only the two does'), le = w('in letters'), X0 = w('x is n times q'), R = w('and r steps'), fu = w('fewer than');
			const D = week(s), G = D.g, Rr = 2.35, T = new Thread(1500, { width: 1.25, halo: 9, waves: 9 }), B = new Beads(101, 0.062, 'gold', 'teal').add(G), A = line(G, () => {}, 'gold', { width: 2.4, halo: 16, waves: 0.6 }, 60), drop = line(G, () => {}, 'gold', { width: 1.2, halo: 10 }); G.add(T.mesh);
			const num = [7, 14, 21, 98, 100].map((n, i) => s.tex(`${n}`, { x: 420, y: 540, s: 170, c: i === 4 ? 'var(--gold)' : 'var(--ink)', in: [[q[0], q[1], q[2], q[4], q[5]][i] - 0.05, 0.35], out: [[q[1], q[2], q[3] - 0.1, q[5], ab][i] - 0.3, 0.3] }));
			void num; s.tex('\\begin{aligned}\\p{a}{100}&\\p{a}{{}=7\\cdot14+\\p{b}{2}}\\\\[.45em]\\p{c}{x}&\\p{c}{{}=n\\cdot q+\\p{d}{r}}\\\\[.45em]\\p{e}{0}&\\p{e}{{}\\le r<n}\\end{aligned}', { x: 1420, y: 540, s: 96, in: ab + 2.4, parts: { a: ab + 2.4, c: X0 - 0.2, e: fu }, tint: { b: ['var(--gold)', re - 0.1], d: ['var(--gold)', R - 0.1] } }); void le;
			s.on((t) => {
				const n = key(t, [[so + 0.2, 0], [q[0] + 0.3, 7], [q[1] + 0.4, 14], [q[2] + 0.6, 21], [q[4] + 0.2, 98], [q[5] - 0.1, 98], [q[5] + 0.9, 100]]), up = seg(t, ab, ab + 2.6), pitch = 0.27 * (1 - up), y0 = 0.95 * (1 - up) + 0.13, fo = 1 + 0.27 * up, sh = seg(t, ab + 0.8, ab + 2.8);
				s.orbit(0, lerp(lerp(24, 15, seg(t, so, so + 2)), 88, up), lerp(lerp(14, 19.5, seg(t, so, q[4])), 16.8, up), [0, lerp(lerp(0.1, 1.75, seg(t, so, q[4])), 0, up), 0], [-400 * sh, lerp(10, 0, up)]);
				const P = (k: number, o: THREE.Vector3) => { const p = D.pos(k, 0, fo); return o.set(p.x, y0 + (pitch * k) / 7, p.z); }, v = V(); const m = Math.max(n, 0.001); T.lay((x, o) => P(x * 98, o)); T.at(t, clamp(n / 98), lerp(0.95, 0, up));
				for (let i = 0; i <= 100; i++) B.set(i, P(i, v), clamp(n - i + 1) * (i ? 1 : seg(t, so, so + 0.4)) * (i > 98 ? 1 : 1 - up), i > 98 ? 1 : 0, i > 98 ? 1.5 : 1);
				A.lay((x, o) => P(98 + 2 * x, o)); A.at(t, clamp((n - 98) / 2), 1.3 * (n > 98 ? 1 : 0)); const f = seg(t, th - 0.6, th + 0.3); drop.lay((x, o) => { P(100, o); o.y = lerp(o.y, 0.12, x); }); drop.at(t, f, 1.1 * (1 - up)); void m;
				D.place(t, { shown: (k) => seg(t, s.a + 0.05 * k, s.a + 0.8 + 0.05 * k), line: seg(t, s.a, s.a + 1), lit: (k) => (k === 2 ? seg(t, th, th + 0.5) : k === 0 ? 0.9 * seg(t, s.a + 1, s.a + 1.6) * (1 - 0.6 * seg(t, th, th + 0.5)) : 0) }); });
			void st;
		}
	},
	// 5 · ten days ago: two rounds back, four steps forward
	back: {
		a: w('and what day was it') - 0.4, b: w('and the smallest ring') - 0.35,
		make(s) {
			const g2 = w('go back two whole weeks'), f4 = w('so come four days'), sa = w('saturday'), D = week(s), G = D.g, T = line(G, () => {}, 'violet', { width: 1.6, halo: 12, waves: 2 }, 420), F = line(G, (x, o) => o.copy(D.pos(4 * x, 0.12, 0.7)), 'gold', { width: 2, halo: 14, waves: 0.5 }, 120), B4 = new Beads(4, 0.085).add(G), L = new Beads(1, 0.1, 'gold', 'violet').add(G);
			const f14 = w("that's fourteen days four too many"); s.tex('-10', { x: 960, y: 972, s: 104, in: s.a + 1, out: [g2 + 0.1, 0.5] }); s.tex('7\\cdot(-2)=-14', { x: 960, y: 972, s: 104, in: f14 - 0.1, out: [f4 - 0.2, 0.5] }); s.tex('-10=7\\cdot(-2)+\\p{c}{4}', { x: 960, y: 972, s: 104, in: f4 + 0.5, tint: { c: ['var(--gold)', 0] } });
			s.on((t) => { s.orbit(0, 40, 14.8, [0, 0, 0], [0, -100]); const b = seg(t, g2 - 0.1, g2 + 3), P = (k: number, o: THREE.Vector3) => { const p = D.pos(-k, 0, 1.285 + 0.06 * k / 7); return o.set(p.x, 0, p.z); }; T.lay((x, o) => P(14 * x, o)); T.at(t, b, 1.1 * (1 - 0.65 * seg(t, sa, sa + 1)) * (b > 0.001 ? 1 : 0)); const v = V(), fk = [0, 1, 2, 3].reduce((q, i) => q + seg(t, f4 + 0.32 * i, f4 + 0.32 * i + 0.4), 0); F.at(t, fk / 4, 1.2 * (fk > 0 ? 1 : 0)); for (let i = 0; i < 4; i++) B4.set(i, D.pos(i + 1, 0.12, 0.7), clamp((fk - i - 0.8) * 5), 1); if (b < 1 || fk <= 0) P(14 * b, v); else v.copy(D.pos(fk, 0.12, 0.7)); L.set(0, v, seg(t, g2 - 0.5, g2) * (fk > 0 ? seg(fk, 0, 0.3) : 1 - seg(t, f4 - 0.35, f4)), fk > 0 ? 1 : 0);
				D.place(t, { shown: (k) => seg(t, s.a + 0.04 * k, s.a + 0.7 + 0.04 * k), line: seg(t, s.a, s.a + 0.9), lit: (k) => (k === 4 ? seg(t, sa - 0.2, sa + 0.4) : k === 0 ? 0.8 * (1 - seg(t, f4, f4 + 0.8)) : 0) }); });
		}
	},
	// 6 · even and odd: a ring with two places
	parity: {
		a: w('and the smallest ring') - 0.4, b: ws('back to the week') - 0.4,
		make(s) {
			const ev = w('even and odd'), od = w('odd'), sh = w("it's the shortest"), D = new Dial(s, { n: 2, R: 2.5, r: 0.85, names: ['even', 'odd'], size: 74, hue: (k) => (k ? 0.3 : 0.02) }), H = Array.from({ length: 9 }, (_, i) => line(D.g, () => {}, i % 2 ? 'violet' : 'gold', { width: 1.7, halo: 12, waves: 0.4 })), L = new Beads(1, 0.1, 'gold', 'violet').add(D.g), t0 = (i: number) => sh - 0.4 + 0.62 * i;
			const N = Array.from({ length: 10 }, (_, i) => s.tex(`${i}`, { x: 0, y: 0, s: 76, c: i % 2 ? 'var(--violet)' : 'var(--gold)', in: [i ? t0(i - 1) + 0.45 : t0(0) - 0.4, 0.4] })); 
			s.on((t) => { s.orbit(0, 22, 14, [0, 0, 0], [0, 40]); D.g.rotation.y = -Math.PI / 2; const v = V(), f = (i: number) => (x: number, o: THREE.Vector3) => { const a = (i + x) * Math.PI; return o.set(1.05 * Math.sin(a), 0.16 + 0.8 * Math.sin(Math.PI * x), 1.56 * Math.cos(a)); }; f(0)(0, v); H.forEach((h, i) => { const k = seg(t, t0(i), t0(i) + 0.5); h.lay(f(i)); h.at(t, k, 1.15 * (1 - 0.75 * seg(t, t0(i) + 0.8, t0(i) + 1.8))); if (k > 0) f(i)(k, v); }); L.set(0, v, seg(t, t0(0) - 0.6, t0(0) - 0.2), clamp(0.5 + v.z / 3.12));
				const lit = (k: number) => clamp(1 - Math.abs(v.z - (k ? -1.56 : 1.56)) / 1.1) * clamp(1.4 - v.y) * seg(t, t0(0) - 0.6, t0(0) - 0.1); D.place(t, { shown: (k) => seg(t, s.a + 0.3 * k, s.a + 0.9 + 0.3 * k), named: (k) => seg(t, (k ? od : ev) - 0.1, (k ? od : ev) + 0.4), line: seg(t, s.a, s.a + 1), lit }); N.forEach((n, i) => { const k = i % 2, p = s.px(D.g.localToWorld(D.pos(k))); n.q.x = p[0] + 100 * (Math.floor(i / 2) - 2); n.q.y = p[1] + 262; }); });
		}
	}
};
void win; void pin; void straight; void TAU;
