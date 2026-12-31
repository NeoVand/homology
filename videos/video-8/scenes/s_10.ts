// Euclid's five sentences, and the fifth one that nobody liked
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, TAU, line, straight, bead, who } from './kit';
import { stand } from '../v7/hs';
import { wedge, go, card } from './geo';
import { pic } from './pic';
import { handwriting } from './geo';
const w = words('ground'), GO = '#f3c46c', IV = '#f6efdd';
export const G = { a: w('the most famous ground'), eu: w('euclid wrote a book'), five: w('he put down five'), p1: w('from any point to'), p1b: w('you can draw a straight'), p2: w('you can make a straight'), p3: w('around any point'), p3b: w('you can draw a circle'), large: w('as large as you'), p4: w('and all right angles'), four: w('four short sentences'), sign: w("and you'd sign every"), fifth: w('and then comes the fifth'), p5: w('if a line crosses'), ang: w('and the two angles inside'), less: w('are together less than'), meet: w('then these two lines meet'), long: w('if you only make'), hang: w('hang on'), every: w("that's what everybody"), simp: w('you can say it more'), l1: w("here's a line"), pt: w("and here's a point"), one: w("then there's exactly one"), turn: w('turn it only a little'), far: w('and somewhere far out'), how: w('but how would you know'), look: w('nobody has ever been'), two: w('so for two thousand'), other: w('out of the other four'), kh: w('omar khayyam worked'), hu: w('in hungary'), fb: w('farkas bolyai worked'), gave: w('he gave up'), son: w('and then he heard'), wrote: w('so he wrote him'), let1: w('i have traversed'), let2: w('which extinguished all'), let3: w('of my life'), let4: w('i entreat you'), let5: w('leave the science'), sons: w('and the son did'), on: w('he went on'), jb: w('but janos bolyai'), cross: w('what if you cross out'), down: w('and write down another'), more: w("there's more than one"), keep: w('and then you simply'), y1823: w('and in 1823'), new_: w('i have created a new'), few: w('and a few lines'), russ: w('and far away in russia'), lob: w('nikolai lobachevsky found'), neither: w('and neither of them') };
/** where the five drawings stand (px) */ const XX = [288, 624, 960, 1296, 1632];
export const shots: Record<string, Shot> = {
	five: {
		a: G.a - 0.5, b: G.fifth - 0.1,
		async make(s) {
			const D = stand(s), g = D.g, im = await who(s, 'euclid', { x: 960, y: 390, w: 620, in: [G.eu - 0.2, 1.1], out: G.p1 - 1.15, size: 60 }), n = [0, 1, 2, 3, 4].map((i) => s.word(String(i + 1), { x: XX[i], y: 262, s: 118, c: GO, in: [G.five + 0.55 + 0.13 * i, 0.6] })), ls = (o = {}) => line(g, () => {}, 'gold', { width: 2.4, halo: 15, waves: 1.3, order: 6, depth: false, ...o }, 120), L1 = ls(), L2a = ls(), C3 = ls(), L4 = [ls(), ls()], CD = XX.map((_, i) => card(g, 1, i)), bd = Array.from({ length: 3 }, () => { const b = bead(V(), 'gold', 0.05, 4); g.add(b); return b; }), W4 = [0, 1, 2, 3].map(() => wedge(g, 'gold', 3)), R = 104, y = 520;
			const pop = (b: any, P: THREE.Vector3, k: number) => { b.position.copy(P); b.scale.setScalar(Math.max(1e-3, k)); b.visible = k > 0.01; };
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), cur = [G.p1, G.p2, G.p3, G.p4, 1e9], nx = [G.p2, G.p3, G.p4, G.four, 1e9], sg = win(t, G.sign - 0.1, G.sign + 1.4, 0.3, 0.8); /* the fifth card grows and grows */ const gw = seg(t, G.fifth - 1.3, G.fifth - 0.15); n.forEach((x, i) => { const on = win(t, cur[i] - 0.1, nx[i] - 0.2, 0.4, 0.6), sig = i < 4 ? win(t, G.sign + 0.22 * i, G.sign + 0.5 + 0.22 * i, 0.25, 1.2) : 0, H0 = 640, H1 = 860, hh = i < 4 ? H0 : lerp(H0, H1, gw), top = 180; CD[i].at(t, D.P(XX[i], top + hh / 2 + 26 * (1 - seg(t, G.five + 0.35 + 0.13 * i, G.five + 1.05 + 0.13 * i))), 292 / D.U, hh / D.U, seg(t, G.five + 0.35 + 0.13 * i, G.five + 1.05 + 0.13 * i) * end, Math.max(0.85 * on, 0.7 * sig, i === 4 ? gw : 0), i < 4 ? [1, 1, 1, 1][i] : 9, i < 4 ? seg(t, cur[i], cur[i] + 1.3) : gw, i < 4 ? 0.42 : 1.72); x.k = 1 + 0.14 * on + (i < 4 ? 0.10 * win(t, G.sign + 0.22 * i, G.sign + 0.35 + 0.22 * i, 0.2, 0.4) : 0); x.o = (0.55 + 0.45 * Math.max(on, sg * (i < 4 ? 1 : 0), i === 4 ? seg(t, G.fifth - 1.0, G.fifth - 0.4) : 0)) * end; }); void im;
				/* 1: two points, and the line between them */ const A = D.P(XX[0] - R, y + 46), B = D.P(XX[0] + R, y - 46); pop(bd[0], A, seg(t, G.p1, G.p1 + 0.5) * end); pop(bd[1], B, seg(t, G.p1 + 0.6, G.p1 + 1.1) * end); L1.lay(straight(A, B)); L1.at(t, seg(t, G.p1b, G.p1b + 1.2), 1.15 * end);
				/* 2: the line grows at both ends */ const e2 = seg(t, G.p2 + 0.9, G.p2 + 2.2), r0 = 46, rr = lerp(r0, 132, e2), a2 = 0.33; L2a.lay(straight(D.P(XX[1] - rr * Math.cos(a2), y + rr * Math.sin(a2)), D.P(XX[1] + rr * Math.cos(a2), y - rr * Math.sin(a2)))); L2a.at(t, seg(t, G.p2 - 0.1, G.p2 + 0.5), 1.15 * end);
				/* 3: a point and circles around it, as large as one likes */ const c = D.P(XX[2], y), r3 = (key(t, [[G.p3b, 58], [G.large - 0.1, 62], [G.large + 0.7, 112], [G.large + 1.3, 78], [G.large + 2.0, 118]])) / D.U; pop(bd[2], c, seg(t, G.p3 + 0.2, G.p3 + 0.7) * end); C3.lay((x: number, o: THREE.Vector3) => o.set(c.x + r3 * Math.cos(TAU * x + 1.57), c.y + r3 * Math.sin(TAU * x + 1.57), 0)); C3.at(t, seg(t, G.p3b, G.p3b + 1.1), 1.15 * end);
				/* 4: two lines, four equal angles */ const c4 = D.P(XX[3], y), a4 = 0.30, Q = 116 / D.U; L4.forEach((l, i) => { const a = a4 + (i * TAU) / 4; l.lay(straight(go(c4, a, -Q), go(c4, a, Q))); l.at(t, seg(t, G.p4 - 0.1 + 0.25 * i, G.p4 + 0.7 + 0.25 * i), 1.15 * end); }); W4.forEach((q, i) => q.at(c4, 0.36, a4 + (i * TAU) / 4, a4 + ((i + 1) * TAU) / 4, seg(t, G.p4 + 0.7 + 0.16 * i, G.p4 + 1.15 + 0.16 * i) * end));
				/* 5: still empty */
			});
			void [clamp, IV];
		}
	},
	fifth: {
		a: G.fifth - 0.1, b: G.simp - 0.3,
		async make(s) {
			const D = stand(s), g = D.g, five = s.word('5', { x: 960, y: 300, s: 200, c: GO, in: [G.fifth + 0.35, 0.8], out: [G.p5 - 0.1, 0.7] }), ls = (c: any = 'gold', o = {}) => line(g, () => {}, c, { width: 2.8, halo: 17, waves: 1.0, order: 6, depth: false, ...o }, 160), T0 = ls('blue'), A = ls(), B = ls(), W1 = wedge(g, 'rose', 3), W2 = wedge(g, 'rose', 3), b1 = bead(V(), 'gold', 0.05, 4), b2 = bead(V(), 'gold', 0.05, 4), bm = bead(V(), 'gold', 0.08, 7), q = s.word('?', { x: 960, y: 560, s: 330, c: '#f28db6', in: [G.hang + 0.95, 0.8] }); g.add(b1, b2, bm);
			/* a crossing line, and two lines that lean towards each other a little: they meet far on the right */ const aA = -0.052, aB = 0.083, yA = 1.05, yB = -1.15, X0 = 0, tilt = 0.20, xm = (yA - yB) / (Math.tan(aB) - Math.tan(aA));
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), pan = seg(t, G.meet - 0.2, G.long + 0.8), hd = seg(t, G.hang - 0.1, G.hang + 0.9), dx = lerp(1.9, xm - 2.2, pan), k = end * (1 - 0.78 * hd), mv = (P: THREE.Vector3) => V(P.x - dx, P.y - 0.05, 0), PA = V(X0 + tilt * yA, yA), PB = V(X0 + tilt * yB, yB);
				const ext = lerp(4.6, xm + 1.8, seg(t, G.meet - 0.3, G.long + 0.7)), back = -5.0; T0.lay(straight(mv(V(tilt * -3.0, -3.0)), mv(V(tilt * 3.0, 3.0)))); T0.at(t, seg(t, G.p5 + 0.1, G.p5 + 1.0), 1.1 * k); const E = (P: THREE.Vector3, a: number, x: number) => V(P.x + x, P.y + x * Math.tan(a)); A.lay(straight(mv(E(PA, aA, back)), mv(E(PA, aA, ext)))); B.lay(straight(mv(E(PB, aB, back)), mv(E(PB, aB, ext)))); A.at(t, seg(t, G.p5 + 0.8, G.p5 + 2.0), 1.15 * k); B.at(t, seg(t, G.p5 + 0.95, G.p5 + 2.15), 1.15 * k);
				const up = Math.atan2(1, tilt), ka = seg(t, G.ang - 0.05, G.ang + 0.5), kb = seg(t, G.ang + 0.25, G.ang + 0.8), pu = 1 + 0.10 * win(t, G.less, G.less + 1.2, 0.3, 0.6); W1.at(mv(PA), 0.86 * pu, up - Math.PI, aA, ka * k); W2.at(mv(PB), 0.86 * pu, aB, up, kb * k);
				[b1, b2].forEach((b: any, i) => { b.position.copy(mv(i ? PB : PA)); const z = seg(t, G.p5 + 1.6, G.p5 + 2.1) * k; b.scale.setScalar(Math.max(1e-3, z)); b.visible = z > 0.01; }); const M = E(PA, aA, xm - (PA.x - 0) * 1), mm = V(0, 0); { const m = (PA.y - PB.y - Math.tan(aA) * PA.x + Math.tan(aB) * PB.x) / (Math.tan(aB) - Math.tan(aA)); mm.set(m, PA.y + (m - PA.x) * Math.tan(aA), 0); } void M; const z = seg(t, G.long + 0.55, G.long + 1.05) * k; bm.position.copy(mv(mm)); bm.scale.setScalar(Math.max(1e-3, z)); (bm as any).visible = z > 0.01; q.k = 1 + 0.02 * Math.sin(1.1 * t); void five;
			});
		}
	},
	/* a line, a point beside it, and exactly one line through the point that never meets it */
	playfair: {
		a: G.simp - 0.3, b: G.two - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, ls = (c: any, o = {}) => line(g, () => {}, c, { width: 2.8, halo: 17, waves: 1.0, order: 6, depth: false, ...o }, 200), A = ls('gold'), B = ls('teal'), P = bead(V(), 'gold', 0.07, 8), M = bead(V(), 'rose', 0.09, 8), pl = s.word('P', { x: 0, y: 0, s: 60, it: true, c: IV, in: [G.pt + 0.3, 0.6] }); g.add(P, M);
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), th = key(t, [[G.turn - 0.05, 0], [G.turn + 0.9, -0.085], [G.how - 0.1, -0.085], [G.how + 1.3, -0.0125], [G.look + 1.9, -0.0062]]), z = key(t, [[G.turn + 0.5, 1], [G.far + 1.0, 0.36], [G.how + 0.1, 0.33], [G.look + 1.4, 0.055]]), px = lerp(0, -4.5, seg(t, G.turn + 0.5, G.far + 1.0)), py = 0.95, ly = -1.05, H = 9 / z, Q = V(px, py * z, 0), m = th < -1e-4 ? (py - ly) / Math.tan(-th) : 1e5;
				A.lay(straight(V(-9, ly * z), V(9, ly * z))); A.at(t, seg(t, G.l1 - 0.1, G.l1 + 1.0), 1.15 * end); P.position.copy(Q); const kp = seg(t, G.pt + 0.2, G.pt + 0.8) * end; P.scale.setScalar(Math.max(1e-3, kp)); (P as any).visible = kp > 0.01; B.lay(straight(V(Q.x - H * z, Q.y - H * z * Math.tan(th)), V(Q.x + 2 * H * z, Q.y + 2 * H * z * Math.tan(th)))); B.at(t, seg(t, G.one + 0.5, G.one + 1.7), 1.15 * end); const mx = Q.x + m * z, km = seg(t, G.far - 0.1, G.far + 0.5) * (mx < 7.6 ? 1 : 0) * end; M.position.set(mx, ly * z, 0); M.scale.setScalar(Math.max(1e-3, km)); (M as any).visible = km > 0.01; const [sx, sy] = [960 + Q.x * D.U, 540 - Q.y * D.U]; pl.q.x = sx - 6; pl.q.y = sy - 62; pl.o = end * (1 - seg(t, G.look + 0.2, G.look + 1.2)); void H;
			});
		}
	},
	khayyam: {
		a: G.two - 0.35, b: G.wrote - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, K = await who(s, 'khayyam', { x: 520, y: 380, w: 560, in: [G.kh - 0.15, 1.0], out: G.hu - 0.45, size: 60 }), F = await who(s, 'farkas-bolyai', { x: 520, y: 380, w: 560, in: [G.hu + 0.55, 1.0], size: 60 }), ls = (c: any, o = {}) => line(g, () => {}, c, { width: 2.6, halo: 16, waves: 1.0, order: 6, depth: false, ...o }, 80), n = [1, 2, 3, 4, 5].map((i) => s.word(String(i), { x: 960 + (i - 3) * 200, y: 380, s: 150, c: i === 5 ? '#f28db6' : GO, in: [s.a + 0.2 + 0.08 * i, 0.6], out: [G.kh - 0.75, 0.5] })), Q = [0, 1, 2, 3].map((i) => ls(i === 3 ? 'rose' : 'gold')), W = [wedge(g, 'gold', 3), wedge(g, 'gold', 3), wedge(g, 'rose', 3), wedge(g, 'rose', 3)], qq = [0, 1].map((i) => s.word('?', { x: 0, y: 0, s: 92, c: '#f28db6', in: [G.kh + 2.0 + 0.2 * i, 0.6] })), ar = [0, 1, 2, 3].map(() => ls('blue', { width: 1.8, halo: 11 }));
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); void [K, F];
				/* from the four, a thread each looks for the fifth, and turns away again */ ar.forEach((l, i) => { const x0 = 960 + (i - 2) * 200, A = D.P(x0, 478), B = D.P(1360, 478), u = seg(t, G.two + 1.4 + 0.12 * i, G.other + 0.5 + 0.12 * i), dep = 130 + 60 * (3 - i); l.lay((x: number, o: THREE.Vector3) => { const y = x * 0.86; o.lerpVectors(A, B, y); o.y -= (dep / D.U) * Math.sin(Math.PI * y) * 0.9; return o; }); l.at(t, u, 0.95 * (1 - seg(t, G.kh - 0.9, G.kh - 0.3))); }); n.forEach((x) => (x.k = 1));
				/* Khayyam's figure: two right angles at the bottom, two equal sides. And the angles at the top? */ const k = seg(t, G.kh + 0.5, G.kh + 0.8) * end, wob = 0.055 * Math.sin(1.5 * (t - G.kh)) * seg(t, G.kh + 2.0, G.kh + 3.0), P = [D.P(1130, 760), D.P(1650, 760), D.P(1650, 380), D.P(1130, 380)], sag = wob * 2.2; [[3, 0], [0, 1], [1, 2]].forEach(([a, b], i) => { Q[i].lay(straight(P[a], P[b])); Q[i].at(t, seg(t, G.kh + 0.5 + 0.35 * i, G.kh + 1.2 + 0.35 * i), 1.15 * k); }); Q[3].lay((x: number, o: THREE.Vector3) => { o.lerpVectors(P[3], P[2], x); o.y += sag * 4 * x * (1 - x) * 0.6; return o; }); Q[3].at(t, seg(t, G.kh + 1.6, G.kh + 2.3), 1.15 * k); const da = Math.atan(sag * 4 * 0.6 / ((520) / D.U)); W[0].at(P[0], 0.5, 0, Math.PI / 2, seg(t, G.kh + 1.1, G.kh + 1.6) * k); W[1].at(P[1], 0.5, Math.PI / 2, Math.PI, seg(t, G.kh + 1.3, G.kh + 1.8) * k); W[2].at(P[3], 0.5, -Math.PI / 2, da, seg(t, G.kh + 2.0, G.kh + 2.5) * k); W[3].at(P[2], 0.5, Math.PI - da, 1.5 * Math.PI, seg(t, G.kh + 2.2, G.kh + 2.7) * k); qq.forEach((x, i) => { x.q.x = i ? 1650 - 150 : 1130 + 150; x.q.y = 380 + 122; x.o = end; });
			});
		}
	},
	letter: {
		a: G.wrote - 0.35, b: G.jb - 0.3,
		async make(s) {
			const B = await pic(s, 'desk_night', 2, { rim: 0.9 }), C: [number, number][] = [[480, 220], [1037, 220], [1118, 782], [404, 780]], Z = 60, H = await handwriting(s, [{ text: 'I have traversed', y: 190, size: Z, x: 120, t: [G.let1, G.let1 + 1.0] }, { text: 'this bottomless night,', y: 285, size: Z, x: 120, t: [G.let1 + 1.0, G.let2 - 0.35] }, { text: 'which extinguished all', y: 380, size: Z, x: 120, t: [G.let2, G.let2 + 1.25] }, { text: 'light and joy of my life.', y: 475, size: Z, x: 120, t: [G.let2 + 1.25, G.let3 + 0.65] }, { text: 'I entreat you, leave', y: 620, size: Z, x: 120, t: [G.let4, G.let5 + 0.3] }, { text: 'the science of parallels', y: 715, size: Z, x: 120, t: [G.let5 + 0.3, G.let5 + 1.45] }, { text: 'alone.', y: 810, size: Z, x: 120, t: [G.let5 + 1.45, G.let5 + 2.0] }], 4), F = await who(s, 'farkas-bolyai', { x: 0, y: 0, w: 10, in: [1e9, 1] }), J = await who(s, 'janos-bolyai', { x: 1500, y: 400, w: 560, in: [G.sons - 0.25, 1.0], size: 60 });
			s.on((t) => {
				const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), mv = seg(t, G.sons - 0.7, G.sons + 0.6), z = key(t, [[s.a - 1, 1.30], [G.let1, 1.44], [G.let5 + 1.5, 1.56], [s.b + 1, 1.56]]), w0 = 1536 * z, cx = lerp(960 + (768 - 762) * z, 960 - 330, mv) , cy = 540 + (512 - 480) * z - 10; const fl = 0.985 + 0.015 * Math.sin(9 * t) * Math.sin(5.3 * t), dk = lerp(1, 0.42, mv);
				B.at({ x: cx, y: cy, w: w0, k: up * end, l: fl * dk, spot: [cx - 30 * z, cy - 20, 640 * z, 0.55] }); H.at(t, C.map(([x, y]) => [cx + (x - 768) * z, cy + (y - 512) * z] as [number, number]), up * end * lerp(1, 0.55, mv)); J.forEach((i) => { i.o = end; }); void F;
			});
		}
	},
	/* the fifth sentence is crossed out, and another one takes its place */
	another: {
		a: G.jb - 0.3, b: G.y1823 - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, ls = (c: any, o = {}) => line(g, () => {}, c, { width: 2.8, halo: 17, waves: 1.0, order: 6, depth: false, ...o }, 200), A = ls('gold'), B = ls('teal'), X = [ls('rose', { width: 3.4, order: 9 }), ls('rose', { width: 3.4, order: 9 })], N = 9, M = Array.from({ length: N }, () => ls('teal', { width: 2.2 })), P = bead(V(), 'gold', 0.08, 10); g.add(P); const n5 = s.word('5', { x: 960, y: 220, s: 150, c: GO, in: [s.a + 0.2, 0.7], out: [G.down + 0.1, 0.6] }), nn = s.tex('5^{\\ast}', { x: 978, y: 214, s: 150, c: '#5fd6cf', in: [G.down + 0.75, 0.7] });
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), Q = V(0, 0.55), ly = -1.7, k = seg(t, s.a, s.a + 0.8) * end; A.lay(straight(V(-9, ly), V(9, ly))); A.at(t, seg(t, s.a, s.a + 1.0), 1.15 * end); P.position.copy(Q); P.scale.setScalar(Math.max(1e-3, k)); (P as any).visible = k > 0.01; const gone = seg(t, G.down, G.down + 0.7); B.lay(straight(V(-9, Q.y), V(9, Q.y))); B.at(t, seg(t, s.a + 0.3, s.a + 1.3), 1.15 * end * lerp(1, 1, gone));
				/* two strokes through the number five */ const c = D.P(960, 212), r = 86 / D.U; [[-1, 1, 1, -1], [-1, -1, 1, 1]].forEach(([a, b, d, e], i) => { X[i].lay(straight(V(c.x + a * r, c.y + b * r), V(c.x + d * r, c.y + e * r))); X[i].at(t, seg(t, G.cross + 0.55 + 0.25 * i, G.cross + 0.95 + 0.25 * i), 1.2 * end * (1 - gone)); });
				/* more than one line, and none of them comes down to the first: beyond the picture they bend away */ M.forEach((l, i) => { const j = i - (N - 1) / 2, a = 0.055 * j, on = seg(t, G.more + 0.6 + 0.16 * Math.abs(j), G.more + 1.5 + 0.16 * Math.abs(j)); if (!j) { l.at(t, 0, 0); return; } l.lay((x: number, o: THREE.Vector3) => { const y = (2 * x - 1) * 9; /* the ends that would come down flatten out above the first line */ const d = y * Math.tan(a), f = d < 0 ? -1.55 * Math.tanh(-d / 1.55) : 1.55 * Math.tanh(d / 1.55); return o.set(y, Q.y + f, 0); }); l.at(t, on, 0.95 * end * on); }); nn.k = 1; void n5;
			});
		}
	},
	twoworlds: {
		a: G.y1823 - 0.35, b: words('worlds')('and you can look at') - 0.4,
		async make(s) {
			const J = await who(s, 'janos-bolyai', { x: 560, y: 400, w: 600, in: [s.a + 0.1, 1.0], size: 60 }), L = await who(s, 'lobachevsky', { x: 1360, y: 400, w: 600, in: [G.lob - 0.2, 1.0], size: 60 }), D = stand(s), g = D.g, y = [s.word('1823', { x: 560, y: 900, s: 76, it: true, c: GO, in: [G.y1823 + 0.3, 0.7] }), s.word('1829', { x: 1360, y: 900, s: 76, it: true, c: GO, in: [G.lob + 0.9, 0.7] })], th = line(g, () => {}, 'gold', { width: 2.4, halo: 15, waves: 1.6, order: 6, depth: false }, 120);
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); [...J, ...L].forEach((i) => (i.o = end)); y.forEach((x) => (x.o = end)); const u = seg(t, G.neither - 0.3, G.neither + 0.9), br = seg(t, G.neither + 1.0, G.neither + 1.7); th.lay(straight(D.P(870, 420), D.P(1050, 420))); th.at(t, u * (1 - br), 0.0 * end); });
		}
	}
};
void [TAU, clamp, IV];
