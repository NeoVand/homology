// steps that cancel: two triangles, many triangles, and a surface with no rim
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { V, NumberLine, Walk, facets, dart, curls, toned, pebble, arch, onGlass } from './parts';
import { Thread } from '../v1/thread';
import { ring, Net, offRing, onTorus } from '../v1/kit';
import type { PaletteName } from '$lib/three/materials';
const w = words('cancel'), Z = V(0, 0, 1);
const line = (a: THREE.Vector3, b: THREE.Vector3) => (x: number, o: THREE.Vector3) => o.copy(a).lerp(b, x);
export const shots: Record<string, Shot> = {
	// 9 · one step forward, one step back
	back: {
		a: w("there's one more thing") - 0.6, b: w('then look at') - 0.1,
		make(s) {
			const f = w('take one step forward'), b = w('and one step back'), c = w('the two steps cancel'), L = new NumberLine(s, { from: -3, to: 4, u: 1.9, size: 66, r: 0.42, front: 1.15 }), Y = 0.12, F = toned(new Thread(80, { width: 1.8, halo: 13 }), 'gold'), B = toned(new Thread(80, { width: 1.8, halo: 13 }), 'teal'), P = pebble(V(), 'gold', 0.1, 7); s.add(F.mesh); s.add(B.mesh); s.add(P);
			const da = s.add(dart(V(), V(1, 0, 0), Z, 'gold', 0.24)), db = s.add(dart(V(), V(-1, 0, 0), Z, 'teal', 0.24)); s.tex('\\p{a}{\\cyc{1}}\\p{b}{{}-\\bdy{1}}\\p{c}{{}=0}', { x: 960, y: 900, s: 132, in: f - 0.1, parts: { a: f + 0.4, b: b + 0.4, c: c } });
			s.on((t) => { s.orbit(-8, 17, 13, [0.95, 0.2, 0], [0, -60]); const x = seg(t, f + 0.1, f + 1.1), y = seg(t, b + 0.1, b + 1.1), m = 1 - seg(t, c + 0.1, c + 1.4), h = 1.05 * m; F.lay(arch(0, 1.9, h, Y, 0.02)); B.lay(arch(1.9, 0, h * 0.52, Y, 0.02)); F.at(t, x, 1.2 * Math.sqrt(m)); B.at(t, y, 1.2 * Math.sqrt(m)); const v = P.position; arch(0, 1.9, h, Y, 0.02)(x, v); if (y > 0) arch(1.9, 0, h * 0.52, Y, 0.02)(y, v);
				da.position.set(0.95, Y + h, 0.03); db.position.set(0.95, Y + h * 0.52, 0.03); (da.material as any).opacity = seg(x, 0.6, 1) * m; (db.material as any).opacity = seg(y, 0.6, 1) * m; L.place(t, { lit: (n) => (n === 0 ? Math.max(1 - 3 * x, seg(y, 0.8, 1)) : n === 1 ? win(x, 0.8, 2) * (1 - seg(y, 0, 0.3)) : 0) }); });
		}
	},
	// 10 · two triangles: the shared edge is walked twice, once in each direction
	two: {
		a: w('then look at') - 0.5, b: w('now take many') + 0.1,
		make(s) {
			const r1 = w('walk around the first'), r2 = w('and around the second'), sh = w('the edge they share'), can = w('so it cancels'), left = w("and what's left"), k = 1.75, A = V(-k * 0.5, 0, 0), h = (k * Math.sqrt(3)) / 2, T1 = [V(0, k / 2, 0), V(-h, 0, 0), V(0, -k / 2, 0)], T2 = [V(0, -k / 2, 0), V(h, 0, 0), V(0, k / 2, 0)], G = new THREE.Group(); void A; s.add(G); G.scale.setScalar(1.45);
			const M1 = facets(T1, { ed: 0.11 }), M2 = facets(T2, { ed: 0.11 }); G.add(M1, M2);
			// the two walks, drawn just inside the edges; each edge knows where it lies and when it is walked
			const E = [T1, T2].flatMap((T, j) => { const c = T[0].clone().add(T[1]).add(T[2]).multiplyScalar(1 / 3), q = T.map((p) => p.clone().lerp(c, 0.155)); return [0, 1, 2].map((i) => ({ a: q[i], b: q[(i + 1) % 3], A: T[i], B: T[(i + 1) % 3], j, i, shared: i === 2, col: (j ? 'teal' : 'gold') as PaletteName })); }), t0 = (e: { j: number; i: number }) => (e.j ? r2 : r1) + 0.2 + 0.42 * e.i;
			const TH = E.map((e) => { const th = toned(new Thread(60, { width: 1.8, halo: 12, waves: 0.7, phase: e.i * 0.2 }), e.col); th.lay(line(e.a, e.b)); G.add(onGlass(th.mesh)); const d = onGlass(dart(V(), e.b.clone().sub(e.a), Z, e.col, 0.15)); G.add(d); return { e, th, d }; }), rim = [T1[0], T1[1], T1[2], T2[1]], R = rim.map((p, i) => { const q = rim[(i + 1) % 4], th = toned(new Thread(60, { width: 2.2, halo: 15, waves: 0.6, phase: 0.25 * i }), 'gold'); th.lay(line(p, q)); G.add(onGlass(th.mesh)); const d = onGlass(dart(p.clone().lerp(q, 0.54), q.clone().sub(p), Z, 'gold', 0.18)); G.add(d); return { th, d }; });
			s.on((t) => { s.orbit(0, 0, 13); G.rotation.set(-0.12 + 0.05 * Math.sin(0.4 * t), 0.2 * Math.sin(0.33 * (t - s.a)) - 0.1, 0); const b = seg(t, left + 0.2, left + 1.3), hi = win(t, sh, can + 0.6, 0.5, 0.6); M1.u.k.value = seg(t, s.a + 0.1, s.a + 1); M2.u.k.value = seg(t, s.a + 0.3, s.a + 1.2);
				TH.forEach(({ e, th, d }) => { const g = seg(t, t0(e), t0(e) + 0.42), o = e.shared ? 1 - seg(t, can + 0.1, can + 1.1) : 1 - b, q = e.shared ? 1 + 0.35 * hi : 1 - 0.45 * hi; th.at(t, g, 1.05 * o * q); d.position.copy(e.a).lerp(e.b, 0.54); d.position.z = 0.01; (d.material as any).opacity = seg(g, 0.6, 1) * o * q; });
				R.forEach(({ th, d }, i) => { const g = seg(t, left + 0.1 + 0.16 * i, left + 0.6 + 0.16 * i); th.at(t, g, 1.25); (d.material as any).opacity = seg(g, 0.6, 1); }); });
		}
	},
	// 11 · many triangles: inside, everything cancels, and only the rim remains
	many: {
		a: w('now take many') - 0.4, b: w('and what if they close up') + 0.4,
		make(s) {
			const on = w('on the inside'), rm = w('and only the rim'), N = 4, k = 0.78, p = (i: number, j: number) => V((i + j / 2) * k, (j * k * Math.sqrt(3)) / 2, 0), P: THREE.Vector3[] = [], inside = (i: number, j: number) => Math.max(Math.abs(i), Math.abs(j), Math.abs(i + j)) <= N, cn: THREE.Vector3[] = [], G = new THREE.Group(); s.add(G);
			for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (const T of [[[i, j], [i + 1, j], [i, j + 1]], [[i + 1, j], [i + 1, j + 1], [i, j + 1]]]) if (T.every(([a, b]) => inside(a, b))) { const q = T.map(([a, b]) => p(a, b)); P.push(...q); cn.push(q[0].clone().add(q[1]).add(q[2]).multiplyScalar(1 / 3)); }
			const M = facets(P, { ed: 0.055, gap: 0.02 }), order = cn.map((c) => c).sort((a, b) => a.length() - b.length()), C = curls(order.map((c) => ({ c: c.clone().setZ(0.01), x: V(1, 0, 0), y: V(0, 1, 0), r: 0.135 * k * 1.25 })), 'gold', 0.1); G.add(M, onGlass(C));
			const hex = Array.from({ length: 6 }, (_, i) => V(N * k * Math.cos((i * TAU) / 6), N * k * Math.sin((i * TAU) / 6), 0)), R = toned(new Thread(360, { width: 2.4, halo: 16, waves: 2 }), 'gold'); R.lay((x, o) => { const u = (x % 1) * 6, i = Math.min(5, Math.floor(u)); o.copy(hex[i]).lerp(hex[(i + 1) % 6], u - i); }); G.add(onGlass(R.mesh)); const D = hex.map((a, i) => { const b = hex[(i + 1) % 6], d = onGlass(dart(a.clone().lerp(b, 0.52), b.clone().sub(a), Z, 'gold', 0.24)); G.add(d); return d; });
			s.on((t) => { s.orbit(0, 0, 16.4); G.rotation.set(-0.62, 0, 0.12 + 0.05 * (t - s.a)); M.u.k.value = seg(t, s.a + 0.1, s.a + 1.2); C.u.g.value = lerp(0, 1.02, seg(t, s.a + 0.5, on)); const out = seg(t, on + 0.2, rm + 0.4); C.u.k.value = 1 - 0.86 * out; const g = seg(t, rm - 0.2, rm + 1.5); R.at(t, g, 1.3); D.forEach((d, i) => ((d.material as any).opacity = seg(g, (i + 0.5) / 6, (i + 1) / 6))); });
		}
	},
	// 12 · closed up into a torus: no rim, and nothing left
	closed: {
		a: w('and what if they close up') - 0.4, b: w('at what remains', true) + 2.2,
		make(s) {
			const no = w("then there's no rim"), all = w('every single step'), no2 = w('and nothing is left'), R = 1.5, r = 0.66, nu = 20, nv = 10, X = s.add(ring(R, r, { grid: [0, 0], gridStrength: 0, wobble: false, brightness: 0.92 })), G = new THREE.Group(); s.add(G); void no;
			const f = onTorus(R, r, 0), E: number[][] = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i / nu, b = j / nv, c = 1 / nu, d = 1 / nv; E.push([a, b, a + c, b, 0, 0.1], [a, b, a, b + d, 0, 0.1], [a, b, a + c, b + d, 0, 0.1]); }
			const net = new Net(E, f, 5, { width: 2, opacity: 0.5, color: 'teal', nrm: offRing(R) }); G.add(net.lines.obj); const L: { c: THREE.Vector3; x: THREE.Vector3; y: THREE.Vector3; r: number }[] = [], du = V(), dv = V(), n = V();
			for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const [a, b] of [[2 / 3, 1 / 3], [1 / 3, 2 / 3]]) { const u = (i + a) / nu, v = (j + b) / nv, c = onTorus(R, r, 0.012)(u, v, V()); f(u + 1e-3, v, du); f(u - 1e-3, v, dv); const x = du.clone().sub(dv).normalize(); f(u, v + 1e-3, du); f(u, v - 1e-3, dv); const y = du.clone().sub(dv).normalize(); n.copy(x).cross(y); const out = n.dot(V(c.x - (R * c.x) / Math.hypot(c.x, c.z), c.y, c.z - (R * c.z) / Math.hypot(c.x, c.z))) > 0; const q = R + r * Math.cos(TAU * v); L.push({ c, x: out ? x : x.clone().negate(), y, r: 0.066 * Math.sqrt(q / R) }); }
			const C = curls(L.sort((a, b) => a.c.x - b.c.x), 'gold', 0.12); G.add(C); const K = new THREE.Group(); K.add(X, G); s.add(K);
			s.on((t) => { s.orbit(0, 0, 11.6); K.rotation.set(0.62, 0.1 * (t - s.a), 0.12); net.at(10); C.u.g.value = lerp(0, 1.02, seg(t, s.a + 0.6, s.a + 2.6)); C.u.k.value = 1 - seg(t, all + 0.2, no2 + 0.6); net.lines.mat.opacity = lerp(0.5, 0.16, seg(t, all + 0.2, no2 + 0.8)); X.userData.materials[0].uniforms.uBrightness.value = lerp(0.8, 1.02, seg(t, all + 0.4, no2 + 1)); });
		}
	}
};
void key; void clamp; void Walk;
