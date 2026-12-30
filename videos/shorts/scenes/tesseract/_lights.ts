// lights that are on or off: lists that double, and the shapes of the lists
import { THREE, type Shot, words, seg, lin, win, lerp, key, clamp, TAU } from '../v1/eng';
import { V, lamp, line, straight, pin } from '../v3/kit3';
import { facets } from '../v2/parts';
import type { PaletteName } from '$lib/three/materials';
const w = words('switch'); const C: PaletteName[] = ['gold', 'teal', 'violet', 'rose'], HEX = ['var(--gold)', '#63dcd2', 'var(--violet)', '#ff8fb0'];
export const shots: Record<string, Shot> = {
	// 17 · one light, two, three: the list doubles
	switches: {
		a: w("let's get to the big numbers") - 0.45, b: w('and each list has a shape') - 0.4,
		make(s) {
			const off = w('either off or on'), on = w('or on with'), l2 = w('with two lights'), n4 = w('four different ways'), l3 = w('and with three'), n8 = w('there are eight'), dbl = w('every new light doubles'), can = w('it can be off or on'), mu = w('their numbers multiply'), T = [0, l2 - 0.1, l3 - 0.1], gx = 1.18, gy = 0.86;
			const li = w("here's a light"); const L = Array.from({ length: 8 }, (_, b) => [0, 1, 2].map((j) => { const m = lamp(0.27, C[j]); s.add(m); return { m, on: (b >> j) & 1 }; })); const N = [s.tex('2', { x: 960, y: 890, s: 112, in: on, out: [l2 + 0.1, 0.5] }), s.tex('2\\cdot2=4', { x: 960, y: 890, s: 112, in: n4 - 0.1, out: [l3 + 0.1, 0.5] }), s.tex('\\p{a}{2}\\cdot\\p{b}{2}\\cdot\\p{c}{2}=\\p{d}{8}', { x: 960, y: 890, s: 112, in: n8 - 0.1, tint: { a: [HEX[0], mu - 1.9], b: [HEX[1], mu - 1.4], c: [HEX[2], mu - 0.9], d: ['var(--gold)', mu + 0.5] } })]; void N; void mu;
			s.on((t) => { s.orbit(-6 + 0.5 * (t - s.a), 6, 14, [0, 0, 0], [0, -70]); const k = [1, seg(t, T[1], T[1] + 1.2), seg(t, T[2], T[2] + 1.2)], X = (b: number) => { let x = 0; [0, 1].forEach((j) => { x += (((b >> j) & 1) - 0.5) * (1 << j) * gx * (j ? k[j] : seg(t, off - 0.7, off + 0.3)); }); return x; }, y0 = -(k[1] + k[2]) / 2, half = seg(t, dbl - 0.1, dbl + 0.8);
				L.forEach((P, b) => P.forEach(({ m, on: o }, j) => { const rank = b >> 2 & 1 ? 2 : b >> 1 & 1 ? 1 : 0, own = rank === 0 ? (b ? seg(t, off - 0.6, off + 0.1) : 1) : seg(t, T[rank], T[rank] + 0.35), new_ = j === 0 ? 1 : seg(t, T[j] + 0.55, T[j] + 1.2), first = seg(t, s.a + 0.2, s.a + 1); const fly = rank ? Math.sin(Math.PI * lin(t, T[rank], T[rank] + 1.2)) : 0; /* the copy goes up and over, it never slides through the others */ m.position.set(X(b), (y0 + j) * gy - (b >> 2 & 1 ? 1 : -1) * (1.5 + 0.12 * half) * k[2] + (1 - new_) * 0.4 * (j ? 1 : 0) + fly * (0.75 + 0.55 * rank) * gy - 0.5 * (1 - seg(t, s.a + 0.1, s.a + 1.6)) + 0.16 * win(t, dbl + (b >> 2 & 1 ? 1.35 : 0.55), dbl + (b >> 2 & 1 ? 1.75 : 0.95), 0.45, 0.45), 0.9 * fly); const pulse = j === 2 ? 0.5 + 0.5 * Math.cos(clamp((t - can) / 1.6) * TAU) : 1, one = win(t, li - 0.1, off - 0.45, 0.45, 0.35), lit = b === 0 ? (j === 0 ? one : 0) : j === 0 && b === 1 ? (t < l2 ? Math.max(one, seg(t, on - 0.1, on + 0.25)) : 1) : o; m.set(own * new_ * first, lit * (0.4 + 0.6 * pulse)); })); });
		}
	},
	// 18 · a line, a square, a cube, and the shadow of the next one
	corners: {
		a: w('and each list has a shape') - 0.45, b: w('two times two times two is') - 0.4,
		make(s) {
			const q = [w('the two ends of a line'), w('the corners of a square'), w('the corners of a cube'), w('and sixteen')], sh = w('this is its shadow'), T = [w('has a shape') - 0.35, q[1] - 0.7, q[2] - 0.8, w('but it needs one more') - 0.3], n = 16, G = new THREE.Group(); s.add(G);
			const E: { a: number; d: number; L: ReturnType<typeof line> }[] = []; for (let a = 0; a < n; a++) for (let d = 0; d < 4; d++) if (!((a >> d) & 1)) E.push({ a, d, L: line(G, straight(V(), V(1)), C[d], { width: 1.9, halo: 13, waves: 0.5 }, 16) });
			const K = Array.from({ length: n }, (_, a) => { const m = lamp(0.1, 'ivory'); G.add(m); return m; }), M = Array.from({ length: 8 }, (_, a) => [0, 1, 2].map((j) => { const m = lamp(0.095, C[j]); s.add(m); return { m, on: (a >> j) & 1 }; }));
			s.on((t) => { const g = T.map((x, i) => seg(t, x, x + (i === 3 ? 1.8 : 1.3))), turn = 0.55 * Math.max(0, t - T[3] - 0.8) * seg(t, T[3] + 0.6, T[3] + 2.4), S = 1.32, P = Array.from({ length: n }, (_, a) => { let x = [0, 1, 2, 3].map((d) => (((a >> d) & 1) - 0.5) * 2 * g[d]); const c = Math.cos(turn), z = Math.sin(turn); x = [c * x[0] - z * x[3], x[1], x[2], z * x[0] + c * x[3]]; const f = lerp(1, 3.1 / (3.1 - x[3]), g[3]) * S * (1 - 0.14 * g[3]); return V(x[0] * f, x[1] * f, x[2] * f); });
				s.orbit(lerp(0, 27, g[2]) + 1.2 * (t - s.a) * g[2], lerp(0, 20, g[2]), 14); G.updateMatrixWorld(); const own = (a: number) => { const r = a >> 3 & 1 ? 3 : a >> 2 & 1 ? 2 : a >> 1 & 1 ? 1 : 0; return r === 0 ? seg(t, s.a, s.a + 0.6) : seg(t, T[r], T[r] + 0.3); };
				E.forEach(({ a, d, L }) => { const b = a | (1 << d); L.lay(straight(P[a], P[b])); L.at(t, 1, 1.05 * own(b) * Math.min(1, g[d] * 2)); }); K.forEach((m, a) => { m.position.copy(P[a]); m.set(own(a), 0.8); });
				const tr = 1 - seg(t, T[3] - 0.7, T[3]); M.forEach((R, a) => R.forEach(({ m, on }, j) => { const o = P[a].clone(), r = V(1, 0, 0).applyQuaternion(s.cam.quaternion), u = V(0, 1, 0).applyQuaternion(s.cam.quaternion), out = o.y >= 0.01 ? 1 : -1; m.position.copy(o).addScaledVector(r, (j - 0.5 * seg(t, T[1] + 0.2, T[1] + 0.9) - 0.5 * seg(t, T[2] + 0.2, T[2] + 0.9)) * 0.25).addScaledVector(u, out * 0.36); m.set(own(a) * tr * (j === 0 ? 1 : seg(t, T[j] + 0.5, T[j] + 1.1)), on); })); }); void sh;
		}
	},
	// 19 · three lights next to four lights
	exponents: {
		a: w('two times two times two is') - 0.4, b: w('now stand the cube') - 0.4,
		make(s) {
			const th = w('is two to the third'), t3 = w('three lights next to'), f4 = w('four lights are seven'), sv = w('are seven lights'), p3 = w('so two to the third'), p4 = w('times two to the fourth'), p7 = w('is two to the seventh'), ad = w('and the exponents simply add'), gx = 1.08;
			const L = Array.from({ length: 7 }, (_, i) => { const m = lamp(0.36, i < 3 ? 'gold' : 'teal'); s.add(m); return m; }); s.tex('2\\cdot2\\cdot2\\p{a}{{}=\\p{g}{2^3}}', { x: 960, y: 790, s: 120, in: s.a + 0.6, out: [t3 - 0.4, 0.6], parts: { a: th + 0.2 }, tint: { g: ['var(--gold)', 0] } });
			s.tex('\\p{a}{2^{\\p{x}{3}}}\\p{b}{{}\\cdot2^{\\p{y}{4}}}\\p{c}{{}=2^{3+4}}\\p{d}{{}=2^7}', { x: 960, y: 790, s: 120, in: p3 - 0.1, parts: { a: p3 - 0.1, b: p4 - 0.1, c: p7 - 0.4, d: p7 + 0.5, }, tint: { x: ['var(--gold)', 0], y: ['#63dcd2', 0] } }); void ad;
			s.on((t) => { s.orbit(-5 + 0.4 * (t - s.a), 8, 14, [0, 0, 0], [0, -110]); const a = seg(t, t3 - 0.3, t3 + 0.7), b = seg(t, sv - 0.4, sv + 0.7), n = Math.max(0, (t - s.a - 0.8) / 0.62), bit = (i: number, x: number) => (Math.floor(x) >> i) & 1; L.forEach((m, i) => { const x0 = i < 3 ? (i - 1) * gx : (i - 3) * gx, x = i < 3 ? lerp(x0, x0 - 2.75, a) + 0.6 * b : x0 + 0.5 - 0.6 * b + 0.25; m.position.set(lerp(x, (i - 3) * gx, b), 0, 0); const f = n - Math.floor(n), v = lerp(bit(i, n), bit(i, n + 1), seg(f, 0.7, 1)); m.set(i < 3 ? seg(t, s.a + 0.12 * i, s.a + 0.8 + 0.12 * i) : seg(t, t3 + 0.5 + 0.1 * i, t3 + 1.1 + 0.1 * i), i < 3 ? v : lerp(bit(i - 3, n + 5), bit(i - 3, n + 6), seg(f, 0.7, 1))); }); });
		}
	},
	// 20 · the cube on one corner: one, three, three, one
	levels: {
		a: w('now stand the cube') - 0.4, b: words('ladder')('now take the lights away') - 0.45,
		make(s) {
			const T = [w('none in one way'), w('one light in three'), w('two in three ways'), w('all of them in one')], so = w('one three three one'), eight = w('when we cut a cube'), G = new THREE.Group(), R = new THREE.Group(); G.add(R); s.add(G); const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion().setFromUnitVectors(V(1, 1, 1).normalize(), V(0, 1, 0)), S = 1.42, P = Array.from({ length: 8 }, (_, a) => V(((a & 1) - 0.5) * 2 * S, (((a >> 1) & 1) - 0.5) * 2 * S, (((a >> 2) & 1) - 0.5) * 2 * S)), pop = (a: number) => (a & 1) + ((a >> 1) & 1) + ((a >> 2) & 1);
			const E: ReturnType<typeof line>[] = []; for (let a = 0; a < 8; a++) for (let d = 0; d < 3; d++) if (!((a >> d) & 1)) E.push(line(R, straight(P[a], P[a | (1 << d)]), C[d], { width: 1.9, halo: 13, waves: 0.5 }, 16)); const K = P.map((p) => { const m = lamp(0.13, 'gold'); m.position.copy(p); R.add(m); return m; }), M = P.map((_, a) => [0, 1, 2].map((j) => { const m = lamp(0.1, C[j]); s.add(m); return { m, on: (a >> j) & 1 }; }));
			const F = [1, 2].map((l) => { const Q = P.filter((_, a) => pop(a) === l), f = facets(Q, { ed: 0.12, op: 0.35, tint: l === 1 ? 'teal' : 'violet' }); (f.material as any).depthWrite = false; R.add(f); return f; }), I = ['1', '3', '3', '1'].map((n, i) => s.tex(`\\p{n}{${n}}`, { x: 1440, y: 0, s: 112, in: T[i] - 0.1, tint: { n: ['var(--gold)', so + 0.7 * i - 0.1] } }));
			s.tex('\\p{a}{1}a^3+\\p{b}{3}a^2b+\\p{c}{3}ab^2+\\p{d}{1}b^3', { x: 960, y: 985, s: 78, in: eight - 0.3, parts: { a: { in: eight - 0.3, c: 'var(--gold)' }, b: { in: eight - 0.3, c: 'var(--gold)' }, c: { in: eight - 0.3, c: 'var(--gold)' }, d: { in: eight - 0.3, c: 'var(--gold)' } } }); void so;
			s.on((t) => { s.orbit(0, 9, 17.8, [0, 0, 0], [0, -56]); const u = seg(t, s.a + 0.7, s.a + 2.2); R.quaternion.slerpQuaternions(q0, q1, u); G.rotation.y = lerp(-0.47, 0.42, u) + 0.07 * Math.sin(0.55 * (t - s.a - 2)); G.updateMatrixWorld(true); const o = seg(t, s.a, s.a + 0.6); E.forEach((L) => L.at(t, 1, 1.0 * o)); const lv = T.map((x) => seg(t, x - 0.1, x + 0.5)); K.forEach((m, a) => { const l = pop(a), p = win(t, so + 0.7 * l - 0.1, so + 0.7 * l + 0.3, 0.3, 0.5); m.scale.setScalar(1 + 0.3 * p); m.set(o, lv[l]); }); F.forEach((f, i) => { (f as any).u.k.value = 0.8 * lv[i + 1] + 0.7 * win(t, so + 0.7 * (i + 1) - 0.1, so + 0.7 * (i + 1) + 0.3, 0.3, 0.5); f.visible = lv[i + 1] > 0.003; });
				const r = V(1, 0, 0).applyQuaternion(s.cam.quaternion), up = V(0, 1, 0).applyQuaternion(s.cam.quaternion), v = V(); M.forEach((Q, a) => Q.forEach(({ m, on }, j) => { R.localToWorld(v.copy(P[a])); m.position.copy(v).addScaledVector(r, (j - 1) * 0.26).addScaledVector(up, pop(a) >= 2 ? 0.38 : -0.38); m.set(o, on); })); I.forEach((it, i) => { const h = ((2 * i) / 3 - 1) * S * Math.sqrt(3); it.q.y = s.px(V(0, h, 0))[1]; }); });
		}
	}
};
void win; void key; void pin;
