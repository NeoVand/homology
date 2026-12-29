// the reason: the taxi knows two directions, and the bird's is neither of them
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, chain, line, pebble, by, ground, straight, Wire, TAU, Thread, toned, GO, TE, VI } from './kit5';
import { City, Bird } from './city';
import { cab } from './taxi';
import { E5, corner, stairway, skyline, Painted, ov } from './road';
const w = words('stairs');
export const shots: Record<string, Shot> = {
	reason: {
		a: w("and that's the reason") - 0.4, b: words('rulers')("so what's the right answer") - 0.35,
		async make(s) {
			const ac = w('across and up it can'), up = w('up it can switch'), sw = w('it can switch'), f4 = w('but four blocks'), ac2 = w('driven across', true), f3 = w('and three blocks up'), up2 = w('to be driven up', true), bc = w("being close to the bird's"), sh = w('to be as short'), go = w('you have to go the way'), nv = w('and the taxi never does'), y = 0.03;
			const P0 = stairway(1, y).reduce((o: THREE.Vector3[], p, i, A) => { if (i) { const q = A[i - 1], n = Math.round(q.distanceTo(p)); for (let j = 1; j <= n; j++) o.push(q.clone().lerp(p, j / n)); } else o.push(p.clone()); return o; }, []), len = Array(7).fill(1);
			const v = V(), q0 = P0.map((p) => p.clone()), ease = (x: number, e = 0.12) => { x = clamp(x); return (x < e ? (x * x) / (2 * e) : x > 1 - e ? 1 - e - ((1 - x) * (1 - x)) / (2 * e) : x - e / 2) / (1 - e); };
			const D = (t: number) => (t < sh - 0.6 ? 7 * ease((t - sw + 0.1) / (f4 - 0.15 - sw + 0.1)) : 2.25 + 0.75 * ease((t - sh + 0.3) / 2.2, 0.3) + 3.3 * ease((t - nv - 0.1) / (s.b - 0.4 - nv - 0.1), 0.2));
			/* two open squares at the two crossings, so that both streets can be seen */ const pos = V(), C = new City(s, { height: (i, j, q) => ((i === 0 && j === 0) || (i === 2 && j === -1) ? 0 : skyline(i, j, q)), cars: 90, span: [s.a - 0.5, s.b + 0.5], avoid: (t) => { corner(P0, len, D(t), 0.2, pos); return [pos.x, pos.z]; } }), T = ov(await cab(s, 0.27)), B = new Bird(s, 0.34); T.u.F.value.set(9, 22); T.u.mid.value.set(2, 0, -1.5);
			/* the way: seven blocks, each of them a piece of its own; across is gold, up is teal, however it lies */ const ix = Array.from({ length: 7 }, (_, i) => [i, i + 1] as [number, number]), WG = new Wire(P0, ix, { width: 2.7, halo: 15, tint: 'gold', order: 4, depth: false }), WT = new Wire(P0, ix, { width: 2.7, halo: 15, tint: 'teal', order: 4.1, depth: false }); s.add(WG.mesh, WT.mesh);
			/* a corner is turned over like a page, from one side of a block to the other: nothing gets longer or shorter */ const FL = [3, 5, 4], flip = (Q: THREE.Vector3[], i: number, a: number) => { const A = Q[i - 1], Z = Q[i + 1], ax = V().copy(Z).sub(A).normalize(), c = V().copy(A).add(Z).multiplyScalar(0.5); Q[i].sub(c).applyAxisAngle(ax, a).add(c); };
			const e0 = pebble(V(0, y), 'gold', 0.055, 9), e1 = pebble(V(4, y, -3), 'teal', 0.055, 9); s.add(e0, e1); const LN = line(s, () => {}, 'violet', { width: 2.3, halo: 15, depth: false, order: 5 }, 40), H = 0.36;
			const A1 = [GO, TE, VI].map((c, i) => new Painted(s, c, 0.05, i === 2 ? 6 : 0.4, i === 2)), A2 = [GO, TE, VI].map((c, i) => new Painted(s, c, 0.05, i === 2 ? 6 : 0.4, i === 2)); A1.forEach((a) => a.g.position.set(0, 0.012, 0)); A1[1].g.rotation.y = Math.PI / 2; const X = V(2, 0.012, -1); A2.forEach((a) => a.g.position.copy(X)); A2[1].g.rotation.y = Math.PI / 2; A2[2].g.rotation.y = Math.atan2(3, 4); A2[2].g.position.y = 0.34; A1[2].g.visible = false;
			const n4 = s.tex('4', { x: 0, y: 0, s: 96, c: GO, in: [ac2 - 0.9, 0.6], out: [sh - 0.4, 0.5] }), n3 = s.tex('3', { x: 0, y: 0, s: 96, c: TE, in: [up2 - 0.5, 0.6], out: [sh - 0.4, 0.5] }); ground(n4); ground(n3);
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.75, s.b - 0.05), hi = E5(t, sw - 0.7, 2.6), lo = E5(t, sh - 1.5, 2.6), z = (K: [number, number][]) => key(t, K);
				const az = lerp(lerp(-38, -7, hi), -33, lo) + 3 * Math.sin(0.12 * (t - s.a)) * (1 - 0.7 * hi * (1 - lo)), el = lerp(lerp(27, 60, hi), 33, lo), di = lerp(lerp(2.75, 10.9, hi), 3.4, lo), fw = seg(t, nv + 0.4, s.b); s.orbit(az, el, di, [lerp(lerp(0.42, 2, hi), 2.42 + 0.55 * fw, lo), lerp(lerp(0.05, 0, hi), 0.06, lo), lerp(lerp(-0.24, -1.62, hi), -1.34 - 0.55 * fw, lo)]); s.cam.near = 0.05; s.cam.updateProjectionMatrix(); void z;
				C.u.mid.value.set(2, 0, -1.5); C.at(t, { k: k * end, dim: 0.28 * hi * (1 - lo) });
				/* the taxi */ const d = D(t), a = corner(P0, len, d, 0.2, v); T.g.position.set(v.x, 0, v.z); T.g.rotation.y = a; T.u.k.value = k * end; const j = seg(t, sh - 1.3, sh - 0.9) * (1 - seg(t, sh - 0.6, sh - 0.3)); T.g.scale.setScalar(0.27 * (1 - 0.999 * j)); T.pose(d / 0.27, 0, 0, (d - D(t - 1 / 60)) / 0.27);
				/* the way it has come; then its corners are turned over, one by one */ q0.forEach((p, i) => p.copy(P0[i])); const ang = FL.map((_, i) => Math.PI * (E5(t, f4 + 0.15 + 0.95 * i, 1.0) - E5(t, bc + 0.05 + 0.5 * (2 - i), 0.75))); FL.forEach((i, n) => { if (ang[n] > 1e-4) flip(q0, i, ang[n]); });
				const kk = (1 - lo) * end; for (let i = 0; i < 7; i++) { const dx = q0[i + 1].x - q0[i].x, dz = q0[i + 1].z - q0[i].z, dy = q0[i + 1].y - q0[i].y, L2 = dx * dx + dz * dz + dy * dy, e = (dx * dx + 0.5 * dy * dy) / L2; WG.k[i] = clamp(1.6 * e - 0.3) * 1.05; WT.k[i] = clamp(1.6 * (1 - e) - 0.3) * 1.05; const r = d < 6.99 && t < sh - 0.6 ? d - 0.1 : 9; WG.p1[i] = WT.p1[i] = clamp(r - i); } WG.set(q0); WT.set(q0); const wk = seg(t, sw - 0.1, sw + 0.3) * kk; WG.at(t, wk); WT.at(t, wk); WG.mesh.visible = WT.mesh.visible = wk > 0.003;
				e0.fade(seg(t, sw + 0.4, sw + 1.2) * kk); const tk = clamp((v.distanceTo(e1.position) - 0.25) / 0.4); e1.fade(seg(t, sw, sw + 0.8) * kk * tk); e1.scale.setScalar(Math.max(1e-3, tk));
				/* where it may go */ const g1 = seg(t, ac - 0.2, ac + 0.7), g2 = seg(t, up - 0.15, up + 0.75), o1 = (1 - hi) * end; A1[0].g.position.x = 0.2; A1[0].at(t, 1.05 * g1, o1); A1[1].g.position.z = -0.04; A1[1].at(t, 1.05 * g2, o1); A1[2].at(t, 0, 0);
				const h1 = seg(t, sh + 0.7, sh + 1.6), h3 = seg(t, go + 0.1, go + 1.3); A2[0].at(t, 0.92 * h1, end * (1 - 0.45 * seg(t, go, go + 0.8) * (1 - seg(t, nv, nv + 0.5)))); A2[1].at(t, 0.92 * h1, end * (1 - 0.45 * seg(t, go, go + 0.8) * (1 - seg(t, nv, nv + 0.5)))); A2[2].at(t, 1.45 * h3, end * (1 - 0.35 * seg(t, nv + 0.3, nv + 1.2)));
				/* the bird: first along its whole line, then once more over the crossing */ const x1 = (t - bc - 0.1) / 2.6, x2 = (t - go - 0.2) / 3.4, one = t < sh - 0.2, x = one ? x1 : 0.05 + 0.75 * x2; const on = one ? (x1 > -0.4 && x1 < 1.35 ? 1 : 0) : x2 > -0.5 && x2 < 1.7 ? 1 : 0; B.g.position.set(4 * x, H + (one ? 0 : 0.16), -3 * x); B.g.rotation.set(0, Math.atan2(3, 4), 0); B.at(2.1 * (t - bc), 0.75, on * end); LN.lay(straight(V(0, H), V(4, H, -3))); LN.at(t, clamp(x1), 1.05 * kk * (t > bc ? 1 : 0)); LN.mesh.visible = t > bc && kk > 0.003;
				by(s, n4, V(2, 0, 0), 0, 74); by(s, n3, V(4, 0, -1.5), 74, 6); n4.o = n3.o = end; void win; void chain; void TAU; void Thread; void toned;
			});
		}
	}
};
