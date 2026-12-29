// the taxi turns more and more often: the same two corners, in a city whose blocks get smaller and smaller. Its way hugs the bird's line, and the counter says seven every time
import { THREE, type Shot, words, seg, win, lerp, clamp, V, chain, line, pebble, by, ground, straight, Thread, toned, TAU, GO, TE, VI } from './kit5';
import { City, Taxi } from './city';
import { E5, corner, stairway, ov } from './road';
import { Route } from './s_04';
const w = words('stairs');
export const shots: Record<string, Shot> = {
	turns: {
		a: w('but wait') - 0.4, b: w("let's add up what") - 0.35,
		make(s) {
			const so = w("there's something about"), lt = w('let it turn more often'), mo = w('the more often it turns'), cl = w("the closer it gets to the bird's"), en = w("in the end i can't"), sh = w("so shouldn't its seven"), fi = w('slowly turn into five', true), y = 0.028;
			const C = new City(s, { x: [-26, 58], z: [-37, 13], height: (_i, _j, r) => 0.11 + 0.20 * r, cars: 420, span: [s.a - 0.5, s.b + 0.5], avoid: () => null }), T = ov(new Taxi(s, 0.27, C.u));
			/* every way: its corners, in blocks of its own city, and when it is driven */ const W = [{ K: 1, P: [V(0, y), V(4, y), V(4, y, -3)], a: so - 1.0, b: so + 2.7 }, { K: 1, P: stairway(1), a: lt - 0.1, b: mo + 0.1 }, { K: 2, P: stairway(2), a: mo + 0.75, b: cl + 0.85 }, { K: 4, P: stairway(4), a: cl + 1.75, b: en - 0.15 }, { K: 8, P: stairway(8), a: en + 0.60, b: en + 1.30 }].map((q) => { const L = chain(q.P, false, { width: 2.4, halo: 14, tint: q.P.slice(1).map((p, i) => (Math.abs(p.z - q.P[i].z) > 1e-6 ? 'teal' : 'gold')) as any, order: 4, depth: false }), G = new THREE.Group(), len = q.P.slice(1).map((p, i) => p.distanceTo(q.P[i])); G.add(L.mesh); s.add(G); return { ...q, L, G, len, n: len.reduce((x, z) => x + z, 0) }; });
			/* one pull-back after the other: on the screen the two corners stay where they are, and the city under them gets finer */ const LV = (t: number) => E5(t, mo - 0.35, 1.15) + E5(t, cl + 0.80, 1.0) + E5(t, en - 0.25, 0.9);
			const ends = [V(0, 0), V(4, 0, -3)].map((q, i) => { const R = new Thread(80, { width: 1.7, halo: 13, waves: 2, depth: false }); toned(R, (i ? 'teal' : 'gold') as any); s.add(R.mesh); const b = pebble(V(), (i ? 'teal' : 'gold') as any, 0.055, 9); s.add(b); return { q, R, b }; });
			const B = line(s, () => {}, 'violet', { width: 2.4, halo: 15, depth: false, order: 6 }, 40), lamp = pebble(V(), 'ivory' as any, 0.05, 9); s.add(lamp); /* finer than any city: the steps go on halving until nobody can see them */ const R = new Route(s); R.g.rotation.x = -Math.PI / 2;
			const v = V(), prog = (t: number, q: (typeof W)[0]) => { const x = clamp((t - q.a) / (q.b - q.a)), e = 0.08; return q.n * ((x < e ? (x * x) / (2 * e) : x > 1 - e ? 1 - e - ((1 - x) * (1 - x)) / (2 * e) : x - e / 2) / (1 - e)); };
			/* the counter: blocks of the first city. It starts again with every way */ const od = s.live((t) => { let i = 0; W.forEach((q, k) => { if (t >= q.a - 0.25) i = k; }); return `${Math.floor(prog(t, W[i]) / W[i].K + 0.02)}`; }, { x: 1610, y: 540, s: 190, c: GO, in: [s.a + 0.5, 0.6], out: [sh + 0.2, 0.5] }), q75 = s.tex(`\\textcolor{${GO}}{7}\\p{a}{{}\\to\\textcolor{${VI}}{5}}\\p{q}{\\,?}`, { x: 1500, y: 540, s: 150, in: [sh + 0.75, 0.6], parts: { a: fi - 0.75, q: fi - 0.15 } }); ground(od, 90, 46); ground(q75, 110, 60); void TE; void by; void win;
			s.on((t) => {
				const L = LV(t), S = 2 ** L, k = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.75, s.b - 0.05), side = E5(t, sh - 0.4, 1.5), fin = seg(t, en + 1.2, en + 2.7); s.orbit(0, lerp(83, 87, seg(t, s.a, mo)), 12.4 * S, [2 * S, 0, -1.5 * S], [-250 * side, 0]); s.cam.near = 1; s.cam.far = 400; s.cam.updateProjectionMatrix();
				C.u.F.value.set(Math.min(9 * S, 24), Math.min(22 * S, 40)); C.u.mid.value.set(2 * S, 0, -1.5 * S); C.at(t, { k: k * end * (1 - 0.86 * fin), dim: 0.22 }); R.g.position.set(2 * S, y, -1.5 * S); R.g.visible = t > en + 1.3; R.g.scale.setScalar(S); R.at(t, 5 + 3 * E5(t, en + 1.45, 1.5), 1, { k: seg(t, en + 1.35, en + 1.65) * end, g: 7, vk: 0 });
				let cur = 0; W.forEach((q, i) => { if (t >= q.a - 0.05) cur = i; }); W.forEach((q, i) => { const d = prog(t, q), nx = W[i + 1], off = nx ? 1 - seg(t, nx.K > q.K ? nx.a - 0.55 : nx.a - 0.35, nx.K > q.K ? nx.a - 0.05 : nx.a + 0.1) : 1 - seg(t, en + 1.35, en + 1.65); let r = d - (i < 4 && d < q.n - 0.01 ? 0.1 * clamp(q.n - d) : 0); q.len.forEach((l, j) => { q.L.p1[j] = clamp(r / l); r -= l; }); q.L.set(); q.G.scale.set(S / q.K, 1, S / q.K); q.L.at(t, 1.12 * (t >= q.a ? 1 : 0) * off * end); q.L.mesh.visible = t >= q.a && off > 0.003; });
				/* the taxi */ const q = W[cur], d = prog(t, q), a = corner(q.P, q.len, d, 0.2, v), on = seg(t, q.a - 0.3, q.a) * (cur < 4 ? 1 : 0) * (1 - (W[cur + 1] && W[cur + 1].K > q.K ? seg(t, W[cur + 1].a - 0.95, W[cur + 1].a - 0.6) : W[cur + 1] ? seg(t, W[cur + 1].a - 0.6, W[cur + 1].a - 0.31) : 1)); T.g.position.set(v.x, 0, v.z); T.g.rotation.y = a; T.g.scale.setScalar(0.27 * Math.max(1e-3, on)); T.g.visible = on > 0.003; lamp.position.set(v.x, y, v.z); const lk = cur === 4 && t > q.a && t < q.b + 0.3 ? 1 - seg(t, q.b, q.b + 0.3) : 0; lamp.fade(lk); lamp.scale.setScalar(Math.max(1e-3, lk * S));
				ends.forEach(({ q: p, R, b }, i) => { const r = 0.2 * S; R.lay((x, o) => o.set(p.x * S + r * Math.cos(x * TAU), y, p.z * S + r * Math.sin(x * TAU))); R.at(t, 1, 0.95 * k * end); const m = i ? 1 - seg(clamp(1 - (4 * S - v.x + 3 * S + v.z) / (1.2 * q.K)), 0, 1) * on : 1; b.position.set(p.x * S, y, p.z * S); b.fade(m * k * end); b.scale.setScalar(Math.max(1e-3, m * S)); });
				/* the bird's line */ const bk = seg(t, cl + 0.1, cl + 1.3); B.lay(straight(V(0, y), V(4 * S, y, -3 * S))); B.at(t, bk, 1.05 * end); B.mesh.visible = bk > 0.003; od.o = q75.o = end; void v;
			});
		}
	}
};
