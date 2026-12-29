// four across and three up: a square for every side, and the tiles of the two small ones fill the big one
import { THREE, type Shot, words, seg, lerp, key, clamp, V, pebble, block, Wire, Panels, who, by, GO, TE, VI } from './kit5';
const w = words('squares');
export const shots: Record<string, Shot> = {
	pour: {
		a: w('four across and three up') - 0.4, b: words('proof')('take four copies') - 0.35,
		async make(s) {
			const four = w('four across'), three = w('and three up'), tri = w("that's a triangle"), ra = w('with a right angle'), give = w('now give each'), nine = w('the small one has nine'), six = w('the middle one has sixteen'), po = w('now pour them both'), tw = w('twenty five tiles'), sq = w('so the big square'), lo = w('and the long side is five'), bird = w("that's the way the bird goes"), th = w('the theorem of pythagoras'), A2 = w('a squared plus'), B2 = w('b squared equals'), C2 = w('equals c squared'), why = w('but why should it be true');
			const u = 0.44, G = new THREE.Group(); s.add(G); const F = (x: number, y: number, z = 0) => V((x - 2) * u, (y - 1.5) * u, z);
			// the corners of the figure for legs b (across) and a (up): the triangle, and the outer corners of its three squares, pulled out as far as q
			const corners = (b: number, a: number, q: number[]) => { const c = Math.hypot(a, b); return [F(0, 0), F(b, 0), F(b, a), F(b, -b * q[0]), F(0, -b * q[0]), F(b + a * q[1], a), F(b + a * q[1], 0), F(-a * q[2], b * q[2]), F(b - a * q[2], a + b * q[2])].map((p) => (void c, p)); };
			const E: [number, number][] = [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 0], [2, 5], [5, 6], [6, 1], [0, 7], [7, 8], [8, 2]], W = new Wire(corners(4, 3, [0, 0, 0]), E, { width: 2.1, halo: 13, tint: ['teal', 'gold', 'violet', 'teal', 'teal', 'teal', 'gold', 'gold', 'gold', 'violet', 'violet', 'violet'], order: 1.5 }); G.add(W.mesh);
			const ang = new Wire([F(3.6, 0), F(3.6, 0.4), F(4, 0.4)], [[0, 1], [1, 2]], { width: 1.5, halo: 8, tint: 'ivory' }); G.add(ang.mesh);
			// the tiles: sixteen and nine, and where each of them ends up
			const al = Math.atan2(3, 4), big = (i: number, j: number) => { const x = i + 0.5, y = j + 0.5; return F((4 * x - 3 * y) / 5, (3 * x + 4 * y) / 5); };
			const L = [...Array.from({ length: 16 }, (_, k) => ({ p: F((k % 4) + 0.5, -0.5 - Math.floor(k / 4)), q: V(), t: 'teal' as const, i: k % 4, j: Math.floor(k / 4), m: 1 })), ...Array.from({ length: 9 }, (_, k) => ({ p: F(4.5 + (k % 3), 2.5 - Math.floor(k / 3)), q: V(), t: 'gold' as const, i: k % 3, j: Math.floor(k / 3), m: 0 }))].map((x) => { const g = block(0.9 * u, 0.9 * u, 0.2 * u, { tint: x.t, mix: x.m ? 0.6 : 0.86, r: 0.05 * u, edge: 0.13 * u, order: 2, glow: x.m ? 1 : 1.5 }); G.add(g); return { ...x, g }; });
			// all tiles flow at once, and each has the place that makes the whole way shortest: then no way crosses another. On the way they are a little smaller, so no tile ever touches another one (checked: series/ep05/pour.py)
			const MAP = [21, 22, 17, 12, 20, 16, 7, 3, 15, 11, 6, 2, 10, 5, 0, 1, 23, 24, 19, 18, 14, 9, 13, 8, 4], D = 3.7; L.forEach((x: any, i) => { x.q = big(MAP[i] % 5, Math.floor(MAP[i] / 5)); /* start times worked out (pour2.py) so that no two tiles ever come closer in flight than they lie at rest */ x.go = po - 0.25 + [0.18, 0.19, 0.27, 0.29, 0.22, 0.34, 0.31, 0.49, 0.4, 0.36, 0.37, 0.48, 0.51, 0.54, 0.58, 0.66, 0.18, 0.2, 0.32, 0.4, 0.36, 0.53, 0.49, 0.49, 0.6][i]; });
			// without tiles: three panes of glass, for a triangle of any shape
			const pane = (['teal', 'gold', 'violet'] as const).map((t) => { const p = new Panels([[0, 1, 2, 3]], { tint: t, mix: t === 'gold' ? 0.8 : 0.4, op: 0.6, ed: 0.2, order: 1.2, write: false }); G.add(p.m); return p; });
			// what is written
			const lab = (src: string, c: string, size: number, i: number, o?: number) => s.tex(src, { x: 0, y: 0, s: size, c, in: [i, 0.6], out: [o ?? why - 0.1, 0.6] }), l4 = lab('4', TE, 56, four + 0.5), l3 = lab('3', GO, 56, three + 0.6), l5 = lab('5', VI, 56, lo + 0.5), n9 = lab('9', GO, 62, nine + 0.3), n16 = lab('16', TE, 62, six + 0.3), n25 = lab('25', VI, 62, tw - 0.1);
			const f1 = s.tex(`\\begin{aligned}\\p{a}{\\textcolor{${GO}}{a^2}}\\p{b}{{}+\\textcolor{${TE}}{b^2}}&\\p{c}{{}=\\textcolor{${VI}}{c^2}}\\\\[.25em]\\p{n}{\\textcolor{${GO}}{9}+\\textcolor{${TE}}{16}}&\\p{r}{{}=\\textcolor{${VI}}{25}}\\end{aligned}`, { x: 1420, y: 815, s: 92, parts: { n: { in: [po + 0.1, 0.8], out: [why - 0.1, 0.6] }, r: { in: [tw - 0.1, 0.7], out: [why - 0.1, 0.6] }, a: A2, b: w('plus b squared'), c: C2 } }); void B2;
			const sqs = [['a^2', GO], ['b^2', TE], ['c^2', VI]].map(([x, c], i) => s.tex(x, { x: 0, y: 0, s: 68, c, in: [why + 0.5 + 0.25 * i, 0.7] }));
			await who(s, 'pythagoras', { x: 1420, y: 265, w: 430, size: 50, in: th - 0.1 });
			const light = pebble(V(), 'violet', 0.055, 8); G.add(light); const v = V();
			s.on((t) => {
				s.orbit(lerp(-15, 11, seg(t, s.a - 4, s.b + 4)), lerp(7, 17, seg(t, po - 3, tw)) - 9 * seg(t, tw, why), lerp(8.6, 14, seg(t, give - 1.1, give + 1.3)), [0, 0, 0], [lerp(0, -320, seg(t, po - 2.6, po + 0.1)), -4]);
				const m = why + 0.7, a = key(t, [[m, 3], [m + 1.9, 2], [m + 4.2, 4.1], [m + 6.4, 3.5]]), b = 7 - a, q = [0, 1, 2].map((i) => seg(t, give + 0.1 + 0.35 * i, give + 1.6 + 0.35 * i)), P = corners(b, a, q);
				W.p1[0] = seg(t, four - 0.1, four + 0.9); W.p1[1] = seg(t, three, three + 0.9); W.p1[2] = seg(t, tri + 0.1, tri + 1.1); for (let i = 3; i < 12; i++) W.k[i] = seg(q[Math.floor(i / 3) - 1], 0.01, 0.12); W.set(P); W.at(t, 1.05); const an = (n: THREE.Vector3[]) => n; ang.set(an([F(b - 0.4, 0), F(b - 0.4, 0.4), F(b, 0.4)])); ang.at(t, 0.9 * seg(t, ra, ra + 0.6));
				for (const x of L as any[]) { const c = give + 1.2 + (x.m ? 0 : 0.35) + 0.09 * (x.i + 1.5 * x.j), k = seg(t, c, c + 0.6) * (1 - seg(t, why - 0.2, why + 0.6)), z = clamp((t - x.go) / D), e = z * z * z * (z * (6 * z - 15) + 10), pu = (x.m ? six : nine) + 0.35 + 0.085 * (x.i + x.j * (x.m ? 4 : 3)) * (x.m ? 0.75 : 1), glow = seg(t, pu, pu + 0.18) * (1 - seg(t, pu + 0.25, pu + 0.8)); x.g.position.copy(x.p).lerp(x.q, e); x.g.position.z = 0.3 * Math.sin(Math.PI * e); x.g.rotation.set(0, 0, al * e); x.g.scale.setScalar(Math.max(1e-3, lerp(0.55, 1, seg(t, c, c + 0.6)) * (1 - 0.47 * Math.sin(Math.PI * e) ** 0.7))); x.g.fade(k); x.g.u.lamp.value = (x.m ? 0 : 0.2) + (x.m ? 0.3 : 0.5) * glow + (x.m ? 0.12 : 0.2) * Math.max(0, Math.sin(1.1 * t - 0.7 * (x.i + x.j) - x.m)) ** 6; }
				const k2 = seg(t, why - 0.1, why + 0.8); pane[0].put([P[0], P[4], P[3], P[1]]).fade(0.85 * k2); pane[1].put([P[1], P[6], P[5], P[2]]).fade(0.85 * k2); pane[2].put([P[2], P[8], P[7], P[0]]).fade(0.85 * k2); pane.forEach((p) => (p.u.uTime.value = t));
				const left = t > tw - 0.6; by(s, l4, left ? F(2, -0.55) : F(2.45, 0.47)); by(s, l3, left ? F(4.52, 1.5) : F(3.55, 1.35)); by(s, l5, F(2.62, 1.12)); by(s, n16, F(0, -2), -70, 0); by(s, n9, F(7, 1.5), 52, 0); by(s, n25, F(-3, 4), -20, -74);
				[[1, 5], [0, 3], [0, 8]].forEach(([i, j], q) => by(s, sqs[q], v.copy(P[i]).lerp(P[j], 0.5))); const g = clamp((t - bird) / 1.7), e = g * g * (3 - 2 * g); light.position.copy(v.copy(P[0]).lerp(P[2], e)); light.position.z = 0.03; const z = seg(t, bird - 0.2, bird + 0.2) * (1 - seg(t, bird + 1.55, bird + 1.95)); light.fade(z); light.scale.setScalar(Math.max(1e-3, z));
				const fly = 1 - seg(t, po + 0.1, po + 0.6) * (1 - seg(t, tw - 0.5, tw)); l3.o = l4.o = fly;
				f1.dy = -170 * (1 - seg(t, th - 0.9, th + 0.5));
			});
		}
	}
};
