// eight hundred years of one sentence: Baghdad, a handwritten et, Leipzig 1489, London 1557, Leiden 1637
import { THREE, type Shot, seg, win, key, lerp, clamp, V, line, who } from './kit';
import { leaf } from './leaf';
import { theorem as _t } from './sheet';
import { table, thing, brassYear, strip, camX, T, X } from './long';
import { Writing } from '../v5/paper';
import { pool } from './hs';
type S = Parameters<Shot['make']>[0]; void _t; const PI = Math.PI;
const OLD: [number, number, number] = [0.98, 0.84, 0.62];
/** the same camera for all five scenes */
const cam = (s: S, t: number, dy = 0) => { const x = camX(t), v = (camX(t + 0.05) - camX(t - 0.05)) / 0.1; s.orbit(clamp(-0.5 * v, -7, 7) + 1.6 * Math.sin(0.21 * t), -6, 12.9, [x, -0.10 + dy, 0], [0, 0]); return x; };
/** the strip travels along from the moment when the sentence is said */
const ks = (t: number) => seg(t, T.sen - 0.2, T.sen + 0.7);
export const shots: Record<string, Shot> = {
	kitab: {
		a: T.a - 0.45, b: T.little - 0.05,
		async make(s) {
			const D = await table(s), A = await leaf('khwarizmi', { w: 1000, h: 1544, width: 2.75, order: 4, tint: OLD }), C = await leaf('k', { w: 960, h: 1520, width: 1.74, order: 5, photo: 'p_khwarizmi' }), O = await thing(s, 'o_oil', 6), Y = await brassYear(s, '820', X[0] - 3.35, 1.98, 2.1), AR = await leaf('arab', { w: 1700, h: 240, width: 6.6, order: 44, paper: false, ink: [0.10, 0.08, 0.13] }), AP = await leaf('blank', { w: 1000, h: 130, width: 7.4, order: 41, tint: [0.97, 0.88, 0.70] }), im = await who(s, 'al-khwarizmi', { x: 0, y: 0, w: 430, in: [T.kh - 0.1, 1.0], size: 50 }), ST = await strip(s); s.add(A.m, C.m); ST.D.g.add(AP.m, AR.m); AP.u.fl.value = 1; const lines = [0, 1, 2, 3, 4].map((i) => 163 + 66.8 * i);
			s.on((t) => {
				const k = seg(t, s.a, s.a + 1.0); cam(s, t); D.at(k); A.m.position.set(0.40, 0.22, 0.01); A.m.rotation.z = -0.02; A.fade(k); A.room(0.60); D.shadow(0.40, 0.22, 1.42, 2.15, -0.02, k); C.m.position.set(-2.42, 0.02, 0.012); C.m.rotation.z = 0.05; C.fade(k); C.room(0.58); D.shadow(-2.42, 0.02, 0.90, 1.40, 0.05, k); O.put(3.42, -1.02, 1.30, -0.10, k); O.u.l.value = 1 + 0.05 * Math.sin(7 * t) * Math.sin(3.1 * t); D.shadow(3.44, -1.04, 0.34, 0.30, 0, 0.7 * k, true); Y.fade(0.95 * k);
				/* the lines of the page: words, and nothing but words */ A.lamps(lines.map((y, i) => ({ r: [150, y - 20, 860, y + 22] as any, k: 0.55 * win(t, T.no + 0.28 * i, T.no + 0.9 + 0.28 * i, 0.3, 0.6) + 0.45 * win(t, T.all + 0.2 * i, T.all + 1.3 + 0.2 * i, 0.3, 0.7) })).concat([{ r: [659, 143, 806, 186] as any, k: 0.95 * win(t, T.num - 0.1, T.then + 0.6, 0.3, 0.6) }]));
				const p = s.px(V(3.45, 0.95, 0)); im.forEach((i, j) => { i.q.x = p[0]; i.q.y = p[1] + [0, 235, 288][j]; i.o = k; });
				/* the sentence, first in its own language, then in ours, on a strip of paper */ const ka = win(t, T.sen - 0.1, T.sq + 0.2, 0.7, 0.8), sk = seg(t, T.sq - 0.35, T.sq + 0.5); AR.m.position.copy(ST.D.P(960, 910)); AR.fade(ka); AP.m.position.copy(ST.D.P(960, 896)); AP.m.scale.y = 0.94; AP.fade(ka); AP.room(0.86); const hot = [0, 1, 2, 3, 4].map((i) => 0.9 * win(t, T.sq + [0.0, 0.75, 1.05, 2.1, 3.0][i], T.sq + [0.7, 1.0, 1.9, 2.8, 4.1][i], 0.2, 0.4)); ST.at(t, sk, { hot });
			});
		}
	},
	/* the little word is written all day long, faster and faster, until a cross is left */
	et: {
		a: T.little - 0.05, b: T.y1489 + 0.35,
		async make(s) {
			const D = await table(s), P = await leaf('blank', { w: 1000, h: 130, width: 1, order: 4, tint: OLD }), F = await thing(s, 'o_feather', 30), I = await thing(s, 'o_ink', 3), W0 = await leaf('widmann', { w: 1000, h: 1633, width: 2.9, order: 4, tint: OLD }), ST = await strip(s); s.add(P.m, W0.m); P.u.fl.value = 1; const xc = X[1] - 5.6, E: [number, [number, number][][]][] = [
				[-2.95, [[[0.04, 0.34], [0.26, 0.40], [0.36, 0.58], [0.22, 0.70], [0.07, 0.52], [0.06, 0.24], [0.22, 0.06], [0.42, 0.14]], [[0.66, 1.02], [0.62, 0.55], [0.62, 0.16], [0.74, 0.04], [0.90, 0.14]], [[0.50, 0.66], [0.70, 0.69], [0.92, 0.68]]]],
				[-1.62, [[[0.04, 0.34], [0.26, 0.42], [0.34, 0.60], [0.20, 0.70], [0.06, 0.50], [0.10, 0.18], [0.30, 0.08], [0.50, 0.34], [0.58, 0.98], [0.54, 0.40], [0.58, 0.10], [0.80, 0.12]], [[0.38, 0.62], [0.84, 0.66]]]],
				[-0.34, [[[0.08, 0.40], [0.30, 0.56], [0.24, 0.72], [0.08, 0.52], [0.20, 0.20], [0.42, 0.46], [0.50, 0.96], [0.46, 0.38], [0.50, 0.08]], [[0.20, 0.58], [0.80, 0.62]]]],
				[0.82, [[[0.16, 0.44], [0.32, 0.62], [0.42, 0.94], [0.42, 0.50], [0.42, 0.06]], [[0.10, 0.52], [0.76, 0.54]]]],
				[1.92, [[[0.42, 0.94], [0.42, 0.50], [0.42, 0.06]], [[0.02, 0.50], [0.42, 0.50], [0.82, 0.50]]]]], z = 1.12;
			const WR = E.map(([x, K]) => { const w = new Writing(K.map((k) => k.map(([a, b]) => V(xc + x + a * z, 0.10 + b * z, 0.012))), 0.021, 8); (w.m.material as THREE.ShaderMaterial).uniforms = w.u; s.add(w.m); return w; }), T0 = [T.et + 0.15, T.day + 0.3, T.day + 1.9, T.fast + 0.6, T.cross + 0.2], DU = [1.7, 1.4, 1.1, 0.8, 0.75];
			s.on((t) => {
				cam(s, t); D.at(1); P.m.scale.set(6.9, 16.2, 1); P.m.position.set(xc - 0.02, 0.62, 0.008); P.m.rotation.z = 0.012; P.fade(1); P.room(0.80); D.shadow(xc - 0.02, 0.62, 3.45, 1.05, 0.012, 1); I.put(xc - 4.25, 0.9, 1.35, 0.1, 1); D.shadow(xc - 4.25, 1.05, 0.42, 0.42, 0, 0.8, true); W0.m.position.set(X[1] + 0.05, 0.16, 0.01); W0.m.rotation.z = 0.02; W0.fade(1); W0.room(0.6); D.shadow(X[1] + 0.05, 0.16, 1.5, 2.4, 0.02, 1);
				/* the quill follows its own writing */ let tip = V(xc - 3.0, 1.8, 0.03), up = 0.0; WR.forEach((w, i) => { const x = clamp((t - T0[i]) / DU[i]), q = w.at(x, 1); if (t > T0[i] - 0.35) { const f = seg(t, T0[i] - 0.35, T0[i]); tip = tip.clone().lerp(q.p, x > 0 ? 1 : f); up = x > 0 && x < 1 ? q.up : 1 - f; } }); const out = seg(t, T0[4] + DU[4] + 0.1, T0[4] + DU[4] + 1.2); const h = 3.3; F.put(tip.x + 0.40 * h + 0.10 * up + 1.8 * out, tip.y + 0.40 * h + 0.16 * up + 1.2 * out, h, 0.0 + 0.03 * Math.sin(9 * t) * (1 - out), seg(t, s.a + 0.3, s.a + 0.9) * (1 - out)); ST.at(t, 1, { hot: [0, Math.max(0.9 * win(t, T.and - 0.35, T.et + 0.8, 0.3, 0.6), 0.9 * win(t, T.cross + 0.3, T.y1489 + 0.6, 0.3, 0.6)), 0, 0, 0] });
			});
		}
	},
	merchants: {
		a: T.y1489 + 0.35, b: T.next + 0.55,
		async make(s) {
			const D = await table(s), W0 = await leaf('widmann', { w: 1000, h: 1633, width: 2.9, order: 4, tint: OLD }), O = await thing(s, 'o_chest', 6), Y = await brassYear(s, '1489', X[1] - 2.95, 1.98, 2.3), ST = await strip(s); s.add(W0.m); const pl = [0, 2, 4, 5, 7, 9, 10, 12], rowY = (i: number) => 222 + 51.6 * i;
			s.on((t) => { cam(s, t); D.at(1); W0.m.position.set(X[1] + 0.05, 0.16, 0.01); W0.m.rotation.z = 0.02; W0.fade(1); W0.room(0.6); D.shadow(X[1] + 0.05, 0.16, 1.5, 2.4, 0.02, 1); O.put(X[1] + 3.35, 0.45, 2.7, -0.08, 1); D.shadow(X[1] + 3.35, 0.45, 1.15, 0.95, -0.08, 0.85); Y.fade(0.95 * seg(t, s.a, s.a + 0.6)); W0.lamps(pl.map((i, j) => ({ r: [330, rowY(i) - 18, 400, rowY(i) + 18] as any, k: 0.95 * seg(t, T.y1489 + 0.9 + 0.12 * j, T.y1489 + 1.3 + 0.12 * j) * (0.72 + 0.28 * win(t, T.chest, T.next, 0.4)), pad: 16 }))); ST.at(t, 1, { hot: [0, 0.8 * win(t, s.a, T.mer + 0.6, 0.3, 0.7), 0, 0, 0] }); });
		}
	},
	parallels: {
		a: T.next + 0.55, b: T.y1637 + 0.45,
		async make(s) {
			const D = await table(s), R = await leaf('recorde', { w: 1000, h: 1503, width: 3.0, order: 4, tint: OLD }), O = await thing(s, 'o_ink', 6), Y = await brassYear(s, '1557', X[2] - 3.3, 1.98, 2.3), im = await who(s, 'recorde', { x: 0, y: 0, w: 470, in: [T.rob - 0.2, 1.0], size: 52 }), ST = await strip(s); s.add(R.m); const PQ = pool(s, 20), ln = [0, 1].map(() => line(s, () => {}, 'gold', { width: 3.4, halo: 20, waves: 1, order: 12, depth: false }, 60));
			s.on((t) => {
				cam(s, t); D.at(1); const z = seg(t, T.y1557 - 0.2, T.y1557 + 1.4) * (1 - seg(t, T.good - 0.3, T.good + 1.0)); R.m.position.set(X[2] + 0.05, lerp(0.20, 1.12, z), 0.01 + 0.4 * z); R.m.scale.setScalar(lerp(1, 2.05, z)); R.m.rotation.z = lerp(0.015, 0, z); R.fade(1); R.room(lerp(0.6, 0.66, z)); D.shadow(X[2] + 0.05, lerp(0.20, 1.0, z), lerp(1.55, 3.15, z), lerp(2.3, 4.7, z), lerp(0.015, 0, z), 1); O.put(X[2] - 3.35, -0.55, 1.9, 0.2, 1 - z); D.shadow(X[2] - 3.35, -0.55, 0.6, 0.6, 0, 0.8 * (1 - z), true); Y.fade(0.95 * (1 - z)); const p = s.px(V(X[2] + 3.45, 0.95, 0)); im.forEach((i, j) => { i.q.x = p[0]; i.q.y = p[1] + [0, 253, 308][j]; i.o = 1 - z; });
				PQ.at(960, 1100, 1600, 330, 0.97 * z);
				/* the words that he was tired of, the two lines, and his reason */ const io = 0.9 * win(t, T.iseq - 0.1, T.y1557 + 0.6, 0.3, 0.6), re = seg(t, T.why - 0.1, T.why + 0.4) * (1 - seg(t, T.good, T.good + 0.8)), re2 = seg(t, T.why + 1.4, T.why + 1.8) * (1 - seg(t, T.good, T.good + 0.8)); R.lamps([{ r: [745, 735, 885, 770], k: io }, { r: [205, 766, 335, 802], k: io }, { r: [277, 830, 388, 862], k: 0.9 * seg(t, T.par, T.par + 0.5) * (1 - seg(t, T.good, T.good + 0.8)), pad: 20 }, { r: [400, 828, 880, 864], k: 0.9 * re }, { r: [205, 862, 300, 896], k: 0.9 * re2 }]);
				R.m.updateMatrixWorld(true); ln.forEach((l, i) => { const y = 841.5 + 9 * i, A = R.m.localToWorld(R.at(277, y, 0.02)), B = R.m.localToWorld(R.at(388, y, 0.02)); l.lay((x, q) => q.copy(A).lerp(B, x)); l.at(t, seg(t, T.par - 0.2 + 0.45 * i, T.par + 0.6 + 0.45 * i), 1.25 * (1 - seg(t, T.good - 0.2, T.good + 0.6))); }); ST.at(t, 1, { hot: [0, 0, 0, Math.max(0.9 * win(t, T.iseq - 0.1, T.par + 0.3, 0.3, 0.4), 0.8 * win(t, T.par + 0.5, T.why + 1.5, 0.3, 0.6)), 0] });
			});
		}
	},
	letters: {
		a: T.y1637 + 0.45, b: T.took - 0.4,
		async make(s) {
			const D = await table(s), R = await leaf('descartes', { w: 1000, h: 1420, width: 2.75, order: 4, tint: OLD }), O = await thing(s, 'o_comp', 6), Y = await brassYear(s, '1637', X[3] - 3.3, 1.98, 2.3), im = await who(s, 'descartes', { x: 0, y: 0, w: 470, in: [T.desc - 0.2, 1.0], size: 52 }), ST = await strip(s), AP = await leaf('blank', { w: 1000, h: 130, width: 7.6, order: 38, tint: [0.97, 0.88, 0.70] }), PQ = pool(s, 20); s.add(R.m); ST.D.g.add(AP.m); AP.u.fl.value = 1; const L = 'abcdefghijklmnopqrstuvwxyz'.split('').map((c) => { const l = s.tex(c, { x: 0, y: 0, s: 56, c: '#1b1722' }); l.el.style.textShadow = 'none'; return l; });
			s.on((t) => {
				cam(s, t); D.at(1); const z = seg(t, T.last - 0.5, T.last + 1.0) * (1 - seg(t, T.now - 0.9, T.now + 0.4)); R.m.position.set(X[3] + 0.05, lerp(0.47, -1.22, z), 0.01 + 0.4 * z); R.m.scale.setScalar(lerp(1, 2.06, z)); R.m.rotation.z = lerp(-0.015, 0, z); R.fade(1); R.room(lerp(0.6, 0.66, z)); D.shadow(X[3] + 0.05, lerp(0.47, -1.1, z), lerp(1.43, 2.9, z), lerp(2.0, 4.1, z), lerp(-0.015, 0, z), 1); O.put(X[3] - 3.35, -0.35, 2.4, 0.25, 1 - z); D.shadow(X[3] - 3.35, -0.35, 0.7, 0.8, 0, 0.7 * (1 - z), true); Y.fade(0.95 * (1 - z)); const p = s.px(V(X[3] + 3.45, 0.95, 0)); im.forEach((i, j) => { i.q.x = p[0]; i.q.y = p[1] + [0, 253, 308][j]; i.o = 1 - z; }); PQ.at(960, 1100, 1700, 470, 0.985 * z); R.u.wy.value.set(0, lerp(1420, 650, seg(z, 0.45, 0.9))); /* nothing looks out between the two strips */
				R.lamps([{ r: [345, 240, 650, 318], k: 0.6 * win(t, T.last, T.xyz + 0.2, 0.4, 0.5) }, { r: [358, 262, 382, 296], k: 0.95 * win(t, T.xyz, T.small + 0.2, 0.3, 0.5), pad: 13 }, { r: [506, 262, 530, 296], k: 0.95 * win(t, T.xyz + 0.2, T.small + 0.2, 0.3, 0.5), pad: 13 }, { r: [384, 246, 402, 272], k: 0.98 * win(t, T.small - 0.1, T.now, 0.4, 0.6), pad: 12 }]);
				/* the whole alphabet on a strip of its own; its last three letters step forward */ const al = seg(t, T.last - 0.1, T.last + 0.7) * (1 - seg(t, T.now - 0.9, T.now - 0.2)), Ya = 738 + 26 * (1 - al); AP.m.position.copy(ST.D.P(960, Ya)); AP.m.scale.set(1, 0.60, 1); AP.fade(al); AP.room(0.86); L.forEach((l, i) => { const h = i > 22 ? seg(t, T.xyz + 0.32 * (i - 23), T.xyz + 0.4 + 0.32 * (i - 23)) : 0; l.q.x = 960 + (i - 12.5) * 47 - 10 + (i > 22 ? h * (13 + 9 * (i - 23)) : 0); l.q.y = Ya; l.k = 1 + 0.32 * h; l.o = al * (i > 22 ? 1 : 1 - 0.55 * seg(t, T.xyz, T.xyz + 0.8)); l.el.style.color = h > 0.02 ? `color-mix(in oklab, #9a3d10 ${(100 * h).toFixed(0)}%, #1b1722)` : '#1b1722'; });
				ST.at(t, 1, { hot: [0.9, 0, 0.9, 0, 0].map((h) => h * win(t, T.now + 0.6, T.took - 0.2, 0.4, 0.4)) });
			});
		}
	}
};
