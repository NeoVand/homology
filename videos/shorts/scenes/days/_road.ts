// the question: a hundred days, and then two to the hundred days
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { cornerMark } from '../v1/ergo';
import { Thread } from '../v1/thread';
import { V, week, Beads, line, pin } from '../v3/kit3';
const w = words('open'), wr = words('ring');
export const HUGE = '1\\,267\\,650\\,600\\,228\\,229\\,401\\,496\\,703\\,205\\,376';
/** a road of days that runs to the horizon, each day a bead; `go` moves it towards us */
export function road(g: THREE.Object3D, n = 420) { const B = new Beads(n, 0.055, 'gold', 'blue').add(g), v = V(); return (go: number, k: number, gold: (z: number) => number = () => 0) => { const f = ((go % 1) + 1) % 1; for (let i = 0; i < n; i++) { const d = i - f, z = 5.6 - 0.34 * d; v.set(0.9 * Math.sin(0.09 * (d + Math.floor(go) + f)) * clamp((d + 1) / 40), -1.3, z); B.set(i, v, k * clamp(d / 2.5) * clamp((n - 1 - d) / 120) , gold(d)); } }; }
export const shots: Record<string, Shot> = {
	// 1 · the week as a ring, and a hundred days
	days: {
		a: 0, b: w('and in two to the power') - 0.35,
		make(s) {
			const tu = w('tuesday'), hu = w('in a hundred days'), cal = w('you could take a calendar'), D = week(s), c = s.tex('100', { x: 0, y: 0, s: 150, c: 'var(--gold)', in: hu }), M = cornerMark(s, 1.2) as any; void M;
			s.on((t) => { s.orbit(0, 31, 14, [0, 0.1, 0], [0, 10]); const n = key(t, [[cal + 0.6, 0], [s.b + 1.2, 17]]); D.place(t, { shown: (k) => seg(t, 0.1 + 0.07 * k, 0.9 + 0.07 * k), line: seg(t, 0, 1.2), lit: (k) => { const d = Math.abs(((n - k + 703.5) % 7) - 3.5); return t < cal + 0.6 ? (k ? 0 : seg(t, tu, tu + 0.5)) : clamp(1.15 - 1.5 * d); } }); const p = s.px(V(0, 0.25, 0)); c.q.x = p[0]; c.q.y = p[1]; });
		}
	},
	// 2 · a number with thirty-one digits
	huge: {
		a: w('and in two to the power') - 0.4, b: w('all it takes is one idea') - 0.35,
		make(s) {
			const nu = w("that's a number"), G = new THREE.Group(); s.add(G); const R = road(G);
			s.tex('2^{100}', { x: 960, y: 230, s: 190, c: 'var(--gold)', in: s.a + 0.7 }); s.tex('\\begin{gathered}1\\,267\\,650\\,600\\\\228\\,229\\,401\\,496\\\\703\\,205\\,376\\end{gathered}', { x: 960, y: 440, s: 72, in: [nu - 0.1, 2.4], how: 'write' });
			s.on((t) => { s.orbit(0, 3.2, 14, [0, 0, 0], [0, 265]); R(1.6 * (t - s.a), seg(t, s.a + 0.1, s.a + 1.4), (d) => clamp(1 - Math.abs(d - 9 * (t - s.a - 1)) / 7)); });
		}
	},
	// 3 · the idea: what comes back counts for nothing, what is left over stays
	idea: {
		a: w('all it takes is one idea') - 0.4, b: wr('a week is a ring') - 0.4,
		make(s) {
			const co = w('look for what comes back'), kp = w('and keep only'), D = 2.1, N = 3, end = N + 2 / 7, G = new THREE.Group(); s.add(G); const T = new Thread(700, { width: 1.7, halo: 13, waves: 3 }), A = line(G, () => {}, 'gold', { width: 2.4, halo: 16, waves: 0.6 }, 80), B = new Beads(2, 0.095).add(G), Q = new Beads(1, 0.11).add(G); G.add(T.mesh);
			s.on((t) => { const c = seg(t, co + 0.9, co + 3), h = 0.62 * (1 - c), rise = 1 - c; s.orbit(0, lerp(20, 58, c), 14, [0, 0, 0]); G.rotation.y = 0.05 * (t - s.a); const P = (x: number, o: THREE.Vector3) => o.set(D * Math.sin(x * TAU), h * (x - end / 2) * rise + 0, D * Math.cos(x * TAU)); T.lay((x, o) => P(x * end, o)); const g = seg(t, s.a + 0.2, co + 0.6); T.at(t, g, lerp(1.1, 0.16, seg(t, kp - 0.1, kp + 1)));
				A.lay((x, o) => P(N + (x * 2) / 7, o)); const k = seg(t, kp, kp + 0.9); A.at(t, k, 1.35 * (k > 0 ? 1 : 0)); const v = V(); for (const i of [0, 1]) B.set(i, P(N + (i + 1) / 7, v), seg(t, kp + 0.4 + 0.3 * i, kp + 0.8 + 0.3 * i), 1); Q.set(0, P(g * end, v), 1 - seg(t, kp + 0.4, kp + 0.9), 1); });
		}
	}
};
void win; void pin;
