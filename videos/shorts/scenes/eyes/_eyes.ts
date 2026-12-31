// where people look when they read a proof
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, line, pebble } from '../v7/kit';
import { backdrop, deskTop } from '../v7/set';
import { watch } from '../v7/watch';
import { theorem, find, sign as sg, type Rect } from '../v7/sheet';
const w = words('gaps'), PI = Math.PI;
export const shots: Record<string, Shot> = {
	eyes: {
		a: w('you can even see') - 0.35, b: w('so the people who') - 0.35,
		async make(s) {
			const two = w('two researchers') - 0.1, ex = w("you'd expect that") - 0.1, st = w('go straight down') - 0.1, bu = w('but their eyes') - 0.1, bk = w('back to the line') - 0.1, fw = w('and forward again') - 0.1, how = w('how did we get') - 0.1, B = await backdrop(s, 'eye', -50), DK = await deskTop(s, -80, false), P = await theorem({ order: 4 }); s.add(P.g); P.overprint(40); const c = (r: Rect, u = 0.5): [number, number] => [lerp(r[0], r[2], u), (r[1] + r[3]) / 2], L = [find('let n points lie on a circle and join each'), find('of them to every other one by a straight line'), find('if no three lines meet in one point inside'), find('the circle then they divide the disk into', 0)].map((x) => x[0]), pr = [find('every line adds one piece and every crossing')[0], find('adds one more any two points give one line')[0], find('and any four points give one crossing')[0]], fo = sg('sum');
			/* the way one would expect: line after line, straight down */ /* just below the letters, never through them */ const bl = (r: Rect, u: number): [number, number] => [lerp(r[0], r[2], u), r[3] + 9], down: [number, number][] = [...L.flatMap((r) => [bl(r, 0.02), bl(r, 0.98)]), bl(fo, 0.02), bl(fo, 0.98), ...pr.flatMap((r) => [bl(r, 0.02), bl(r, 0.98)])] as [number, number][];
			/* the way that was recorded: short jumps, and back again and again */ const J: [number, number][] = [c(L[0], 0.15), c(L[0], 0.62), c(L[1], 0.30), c(L[0], 0.75), c(L[1], 0.80), c(L[2], 0.22), c(L[2], 0.70), c(L[1], 0.86), c(L[2], 0.62), c(L[3], 0.55), c(fo, 0.12), c(fo, 0.50), c(L[2], 0.14), c(fo, 0.92), c(pr[0], 0.16), c(pr[0], 0.52), c(fo, 0.46), c(pr[0], 0.86), c(pr[1], 0.22), c(fo, 0.88), c(pr[1], 0.70), c(pr[2], 0.35), c(L[2], 0.40), c(pr[2], 0.80)];
			const a = line(s, () => {}, 'teal', { width: 2.4, halo: 13, waves: 2, order: 12, depth: false }, 700), eye = pebble(V(), 'gold', 0.055, 16), hops = J.slice(1).map(() => line(s, () => {}, 'gold', { width: 2.3, halo: 13, waves: 1, order: 13, depth: false }, 40)), fix = J.map(() => { const p = pebble(V(), 'gold', 0.034, 14); s.add(p); return p; }); s.add(eye); const p0 = V(), T0 = bu - 0.1, dt = (s.b - 1.0 - T0) / (J.length - 1), W = (q: [number, number], h = 0.03) => P.world(q[0], q[1], h);
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), z = seg(t, s.a - 1, s.b + 1), ke = seg(t, s.a, s.a + 0.7) * (1 - seg(t, two - 0.35, two + 0.35)), kd = seg(t, two - 0.35, two + 0.35) * end; B(seg(t, s.a, s.a + 0.7) * (1 - seg(t, two - 0.3, two + 0.45)), 1.06 + 0.02 * (t - s.a), 0.006 * Math.sin(0.7 * t)); void ke; s.orbit(lerp(-6, 6, z), -7, lerp(10.0, 9.5, z), [0, 0.02, 0], [0, 0]); DK.at(kd); P.g.scale.setScalar(1.12); P.g.position.set(0, 0, 0.01); P.g.rotation.z = -0.02; P.fade(kd); P.room(0.50); DK.shadow(0, 0, 1.52, 1.90, -0.02, kd); P.g.updateMatrixWorld(true);
				/* first the straight way */ const ga = seg(t, st - 0.6, bu - 0.1), ka = seg(t, ex, ex + 0.5) * (1 - seg(t, bu, bu + 0.7)) * end, D = down.map((q) => W(q)); a.lay((x: number, q: THREE.Vector3) => { const y = Math.min(x * (D.length - 1), D.length - 1 - 1e-6), i = Math.floor(y); return q.copy(D[i]).lerp(D[i + 1], y - i); }); a.at(t, lerp(0, 1, clamp((t - st + 0.6) / (bu - st + 0.4))), 1.0 * ka); void ga;
				/* then the real one */ const x = clamp((t - T0) / dt, 0, J.length - 1), i0 = Math.min(J.length - 2, Math.floor(x)), f = seg(x - i0, 0.45, 1), kj = seg(t, T0, T0 + 0.5) * end; J.forEach((q, i) => { const on = seg(x, i - 0.05, i + 0.25) * kj, old = clamp(1 - 0.045 * (x - i), 0.35, 1); fix[i].position.copy(W(q)); fix[i].fade(on * old); fix[i].scale.setScalar(Math.max(1e-3, on)); if (i < hops.length) { const A = W(q), E = W(J[i + 1]), up = J[i + 1][1] < q[1] - 20, g = seg(x - i, 0.45, 1); hops[i].lay((u: number, o: THREE.Vector3) => o.copy(A).lerp(E, u).add(V((up ? 0.22 : -0.06) * Math.sin(PI * u), 0.10 * Math.sin(PI * u) * (Math.abs(E.y - A.y) < 0.1 ? 1 : 0), 0.06 * Math.sin(PI * u)))); hops[i].at(t, g, (up ? 1.2 : 0.55) * old * kj); } });
				p0.copy(W(J[i0], 0.05)).lerp(W(J[i0 + 1], 0.05), f); const upn = J[i0 + 1][1] < J[i0][1] - 20; p0.x += (upn ? 0.22 : -0.06) * Math.sin(PI * f); eye.position.copy(p0); const sx = clamp((t - st + 0.6) / (bu - st + 0.4)), first = seg(t, ex, ex + 0.4) * (1 - seg(t, bu - 0.3, bu)); if (first > 0.01) { const y = Math.min(sx * (D.length - 1), D.length - 1 - 1e-6), i = Math.floor(y); eye.position.copy(D[i]).lerp(D[i + 1], y - i); } eye.fade(Math.max(first, kj) * end);
				const ln = [...L, fo, ...pr], cur = J[Math.min(J.length - 1, Math.round(x))]; P.lamps(ln.map((r) => ({ r, k: 0.42 * kj * Math.exp(-(((c(r)[1] - lerp(J[i0][1], J[i0 + 1][1], f)) / 34) ** 2)) }))); void [cur, bk, fw, how, win, key];
			});
		}
	},
	notslow: {
		a: w('so the people who') - 0.35, b: words('jobs')('but what are they looking') - 0.4,
		async make(s) {
			const go = w('they go back') - 0.1, hr = w('if a page takes') - 0.1, ns = w("you're not slow") - 0.1, th = w("that's how much") - 0.1, DK = await deskTop(s, -80, false), P = await theorem({ order: 4 }), WT = await watch(s, 0.66, 0.35, -1.72); s.add(P.g); const rows = [...find('let n points lie on a circle and join each'), ...find('of them to every other one by a straight line'), ...find('if no three lines meet in one point inside'), ...find('the circle then they divide the disk into'), sg('sum'), ...find('every line adds one piece and every crossing'), ...find('adds one more any two points give one line'), ...find('and any four points give one crossing')];
			s.on((t) => {
				const k = seg(t, s.a, s.a + 0.7) * (1 - seg(t, s.b - 0.7, s.b - 0.05)), z = seg(t, s.a - 1, s.b + 1); s.orbit(lerp(5, -5, z), -6, lerp(10.2, 9.7, z), [0.35, 0, 0], [0, 0]); DK.at(k); P.g.position.set(0.35, 1.45, 0.01); P.g.rotation.z = 0.025; P.g.scale.setScalar(1.0); P.fade(k); P.room(lerp(0.50, 0.62, seg(t, th, th + 1))); DK.shadow(-1.05, 0, 1.52, 1.90, 0.025, k); WT.at(t, seg(t, hr - 0.6, ns + 0.4), k);
				/* the light goes down the page, and twice back up; then the whole page shines */ const y = key(t, [[s.a, 0], [go - 0.3, 3.2], [go + 0.7, 1.2], [go + 1.7, 5.0], [hr + 0.2, 2.6], [th, 7.4]]); P.lamps(rows.map((r, i) => ({ r, k: Math.max(0.85 * Math.exp(-(((i - y) / 0.55) ** 2)) * (1 - seg(t, th, th + 0.6)), 0.62 * seg(t, th + 0.12 * i, th + 0.7 + 0.12 * i)) }))); void ns;
			});
		}
	}
};
