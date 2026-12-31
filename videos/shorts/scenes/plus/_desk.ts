import { WIN } from '../v1/tall';
// eight hundred years of one sentence: Baghdad, a handwritten et, Leipzig 1489, London 1557, Leiden 1637
import { THREE, type Shot, seg, win, key, lerp, clamp, V, line, who, chain } from '../v7/kit';
import { leaf } from '../v7/leaf';
import { theorem as _t } from '../v7/sheet';
import { table, thing, brassYear, strip, camX, T, X, XE, XT, REST, etWriting } from '../v7/long';
import { pool } from '../v7/hs';
type S = Parameters<Shot['make']>[0]; void _t; const PI = Math.PI;
const mx = (x: number) => WIN.X + (x - 960) * WIN.z, my = (y: number) => WIN.Y + (y - 540) * WIN.z;
const OLD: [number, number, number] = [0.98, 0.84, 0.62];
/** the same camera for all five scenes */
const cam = (s: S, t: number, dy = 0) => { const x = camX(t), v = (camX(t + 0.05) - camX(t - 0.05)) / 0.1; s.orbit(clamp(-0.5 * v, -7, 7) + 1.6 * Math.sin(0.21 * t), -6, 12.9, [x, -0.10 + dy, 0], [0, 0]); return x; };
/** the strip travels along from the moment when the sentence is said */
const ks = (t: number) => seg(t, T.sen - 0.2, T.sen + 0.7);
export const shots: Record<string, Shot> = {
	kitab: {
		a: T.a - 0.45, b: T.little + 0.05,
		async make(s) {
			const D = await table(s), A = await leaf('khwarizmi', { w: 1000, h: 1544, width: 2.60, order: 4, tint: OLD }), C = await leaf('k', { w: 960, h: 1520, width: 1.74, order: 5, photo: 'p_khwarizmi' }), O = await thing(s, 'o_oil', 6), Y = await brassYear(s, '820', X[0] - 3.35, 1.98, 2.1), AR = await leaf('arab', { w: 1700, h: 240, width: 5.3, order: 44, paper: false, ink: [0.10, 0.08, 0.13] }), AP = await leaf('blank', { w: 1000, h: 130, width: 5.9, order: 39, tint: [0.97, 0.88, 0.70] }), im = await who(s, 'al-khwarizmi', { x: 0, y: 0, w: 430, in: [T.kh - 0.1, 1.0], size: 50 }), ST = await strip(s), N = await REST.et(s, D); s.add(A.m, C.m); ST.D.g.add(AP.m, AR.m); AP.u.fl.value = 1; const lines = [0, 1, 2, 3, 4].map((i) => 163 + 66.8 * i);
			s.on((t) => {
				const k = seg(t, s.a, s.a + 1.0); cam(s, t); D.at(k); N(t, k); A.m.position.set(X[0] + 0.40, 0.38, 0.01); A.m.rotation.z = -0.02; A.fade(k); A.room(0.60); D.shadow(X[0] + 0.40, 0.38, 1.33, 2.04, -0.02, k); C.m.position.set(X[0] - 2.42, 0.02, 0.012); C.m.rotation.z = 0.05; C.fade(k); C.room(0.58); D.shadow(X[0] - 2.42, 0.02, 0.90, 1.40, 0.05, k); O.put(X[0] + 3.42, -1.02, 1.30, -0.10, k); O.u.l.value = 1 + 0.05 * Math.sin(7 * t) * Math.sin(3.1 * t); D.shadow(X[0] + 3.44, -1.04, 0.34, 0.30, 0, 0.7 * k, true); Y.fade(0.95 * k);
				/* the lines of the page: words, and nothing but words */ A.lamps(lines.map((y, i) => ({ r: [150, y - 20, 860, y + 22] as any, k: 0.55 * win(t, T.no + 0.28 * i, T.no + 0.9 + 0.28 * i, 0.3, 0.6) + 0.45 * win(t, T.all + 0.2 * i, T.all + 1.3 + 0.2 * i, 0.3, 0.7) })).concat([{ r: [659, 143, 806, 186] as any, k: 0.95 * win(t, T.num - 0.1, T.then + 0.6, 0.3, 0.6) }]));
				const p = s.px(V(X[0] + 3.45, 0.95, 0)); im.forEach((i, j) => { i.q.x = p[0]; i.q.y = p[1] + [0, 235, 288][j]; i.o = k; });
				/* the sentence, first in its own language, then in ours, on a strip of paper */ const ka = win(t, T.sen - 0.1, T.sq + 0.2, 0.7, 0.8), sk = seg(t, T.sq - 0.35, T.sq + 0.5); AR.m.position.copy(ST.D.P(960, 941)); AR.fade(ka * (1 - seg(t, T.sq - 0.62, T.sq - 0.22))); AP.m.position.copy(ST.D.P(960, 930)); AP.m.scale.y = 0.90; AP.fade(seg(t, T.sen - 0.1, T.sen + 0.6) * (1 - seg(t, T.sq + 0.55, T.sq + 0.9))); AP.room(0.86); const hot = [0, 1, 2, 3, 4].map((i) => 0.9 * win(t, T.sq + [0.0, 0.75, 1.05, 2.1, 3.0][i], T.sq + [0.7, 1.0, 1.9, 2.8, 4.1][i], 0.2, 0.4)); const S0 = ST.at(t, sk, { hot, ink: seg(t, T.sq - 0.22, T.sq + 0.2) }); AP.m.scale.x = lerp(1, (S0.w + 88) / 181.5 / 5.9, seg(t, T.sq - 0.5, T.sq + 0.3)); /* the paper grows to the length of the English sentence */
			});
		}
	},
	/* the little word is written all day long, faster and faster, until a cross is left */
	et: {
		a: T.little - 0.05, b: T.y1489 + 0.45,
		async make(s) {
			const D = await table(s), N = [await REST.baghdad(s, D), await REST.leipzig(s, D)], F = await thing(s, 'o_feather', 30), I = await thing(s, 'o_ink', 3), P = await leaf('blank', { w: 1000, h: 130, width: 1, order: 4, tint: OLD }), WR = etWriting(s), ST = await strip(s), xc = XE, { T0, DU } = WR; s.add(P.m); P.u.fl.value = 1;
			s.on((t) => {
				cam(s, t); D.at(1); N.forEach((n) => n(t, 1)); P.m.scale.set(6.9, 16.2, 1); P.m.position.set(xc - 0.02, 0.62, 0.008); P.m.rotation.z = 0.012; P.fade(1); P.room(0.80); D.shadow(xc - 0.02, 0.62, 3.45, 1.05, 0.012, 1); I.put(xc - 4.25, 0.9, 1.35, 0.1, 1); D.shadow(xc - 4.25, 1.05, 0.42, 0.42, 0, 0.8, true);
				/* the quill follows its own writing */ const { tip, up } = WR.at(t); const out = seg(t, T0[4] + DU[4] + 0.1, T0[4] + DU[4] + 1.2); const h = 3.3; const fa = 0.03 * Math.sin(9 * t) * (1 - out), ox = 0.4851 * h, oy = 0.4940 * h; /* the picture turns about the tip of the quill, which is exactly where the ink comes out */ F.put(tip.x + ox * Math.cos(fa) - oy * Math.sin(fa) + 0.10 * up + 1.8 * out, tip.y + ox * Math.sin(fa) + oy * Math.cos(fa) + 0.16 * up + 1.2 * out, h, fa, seg(t, s.a + 0.3, s.a + 0.9) * (1 - out)); ST.at(t, 1, { hot: [0, Math.max(0.9 * win(t, T.and - 0.35, T.et + 0.8, 0.3, 0.6), 0.9 * win(t, T.cross + 0.3, T.mer + 0.6, 0.3, 0.7)), 0, 0, 0] });
			});
		}
	},
	merchants: {
		a: T.y1489 + 0.35, b: T.next + 0.65,
		async make(s) {
			const D = await table(s), W0 = await leaf('widmann', { w: 1000, h: 1633, width: 2.5, order: 4, tint: OLD }), O = await thing(s, 'o_chest', 6), Y = await brassYear(s, '1489', X[1] - 2.95, 1.98, 2.3), ST = await strip(s), N = [await REST.et(s, D), await REST.london(s, D)]; s.add(W0.m); const pl = [0, 2, 4, 5, 7, 9, 10, 12], rowY = (i: number) => 222 + 51.6 * i;
			s.on((t) => { cam(s, t); D.at(1); N.forEach((n) => n(t, 1)); W0.m.position.set(X[1] + 0.05, 0.36, 0.01); W0.m.rotation.z = 0.02; W0.fade(1); W0.room(0.6); D.shadow(X[1] + 0.05, 0.36, 1.28, 2.07, 0.02, 1); O.put(X[1] + 3.35, 0.45, 2.7, -0.08, 1); D.shadow(X[1] + 3.35, 0.45, 1.15, 0.95, -0.08, 0.85); Y.fade(0.95); W0.lamps(pl.map((i, j) => ({ r: [330, rowY(i) - 18, 400, rowY(i) + 18] as any, k: 0.95 * seg(t, T.y1489 + 0.9 + 0.12 * j, T.y1489 + 1.3 + 0.12 * j) * (0.72 + 0.28 * win(t, T.chest, T.next, 0.4)), pad: 16 }))); ST.at(t, 1, { hot: [0, 0.9 * win(t, T.cross + 0.3, T.mer + 0.6, 0.3, 0.7), 0, 0, 0] }); });
		}
	},
	parallels: {
		a: T.next + 0.55, b: T.miss + 0.35,
		async make(s) {
			const D = await table(s), R = await REST.london(s, D), ST = await strip(s), N = [await REST.leipzig(s, D), await REST.thing(s, D)], PQ = pool(s, 20), Y0 = 738, Y1 = 1328, CW = 6.5, C = await leaf('recorde', { w: 1000, h: 1503, y0: Y0, y1: Y1, width: CW, order: 30, tint: OLD }); s.add(C.m); C.u.tp.value = 767; C.u.wy.value.set(0, 1305); /* only whole lines */
			/* the first equals sign, and those in the lines below: where they stand on the page. A line is drawn around each; nothing lies on the signs themselves */ const EQ = [[278, 387, 847], [508, 598, 957], [512, 599, 1021], [448, 520, 1085], [455, 530, 1151], [502, 574, 1216], [433, 507, 1278]], rd = (x0: number, x1: number, y: number, h: number) => { const P: THREE.Vector3[] = [], q = h; for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 24; P.push(V(x1 + q * Math.cos(a), y + q * Math.sin(a))); } for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 + (Math.PI * i) / 24; P.push(V(x0 + q * Math.cos(a), y + q * Math.sin(a))); } return P; }, rg = EQ.map(([a, b, y]) => { const c = chain(rd(a + 6, b - 6, y, 12).map((p) => C.at(p.x, p.y, 0.012)), true, { width: 2.0, halo: 7, tint: 'rose' as any, order: 34, depth: false }); C.m.add(c.mesh); return c; });
			s.on((t) => {
				cam(s, t); D.at(1); const z = seg(t, T.y1557 - 0.2, T.y1557 + 1.3) * (1 - seg(t, s.b - 1.5, s.b - 0.35)); R(t, 1, 1 - seg(z, 0, 0.4)); N.forEach((n) => n(t, 1)); PQ.at(960, 500, 2600, 2000, 0.93 * z);
				/* this part of the page comes up, larger */ const s0 = 2.7 / CW, cy = 0.36 - (((Y0 + Y1) / 2 - 751.5) * 2.7) / 1000; C.m.visible = z > 0.003; C.fade(seg(z, 0.0, 0.35)); C.room(0.70); C.m.scale.setScalar(lerp(s0, 1, z)); C.m.position.set(lerp(X[2] + 0.05, camX(t), z), lerp(cy, 0.62, z), 0.02 + 0.10 * z); C.m.rotation.z = lerp(0.015, 0, z);
				const re = seg(t, T.why - 0.1, T.why + 0.4), re2 = seg(t, T.why + 1.4, T.why + 1.8), of = 1 - seg(t, T.his - 0.4, T.his + 0.5); C.lamps([{ r: [402, 832, 866, 862], k: 0.62 * re * of, pad: 10 }, { r: [206, 865, 306, 895], k: 0.62 * re2 * of, pad: 10 }]);
				rg.forEach((c, i) => { const a = i ? T.his + 1.75 + 0.42 * (i - 1) : T.par - 0.15, g = seg(t, a, a + 0.7) * seg(z, 0.8, 1), pul = i ? win(t, T.below, T.shrunk + 0.4, 0.3, 0.6) : win(t, T.his, T.his + 1.4, 0.3, 0.5); c.mesh.visible = g > 0.003; c.trace(t, g, (0.72 + 0.28 * pul) * seg(z, 0.8, 1)); });
				ST.at(t, 1, { hot: [0, 0, 0, Math.max(0.9 * win(t, T.iseq - 0.1, T.par + 0.3, 0.3, 0.4), 0.8 * win(t, T.par + 0.5, T.why + 1.5, 0.3, 0.6), win(t, T.shrunk - 0.2, T.miss, 0.3, 0.5)), 0] });
			});
		}
	},
	/* a number that nobody knew was called the thing, in every language */
	thething: {
		a: T.miss + 0.25, b: T.then2 + 0.65,
		async make(s) {
			const D = await table(s), P = await leaf('thing', { w: 1500, h: 400, width: 5.4, order: 4, tint: OLD }), ST = await strip(s), N = [await REST.london(s, D), await REST.tours(s, D)]; s.add(P.m); const C4 = [[168, 124, 317, 293], [528, 124, 637, 293], [839, 124, 993, 293], [1202, 124, 1340, 293]];
			s.on((t) => { cam(s, t); D.at(1); N[0](t, 1, 1 - seg(t, T.miss + 0.7, T.miss + 1.6)); N[1](t, seg(t, T.then2 + 0.1, T.then2 + 0.6)); P.m.position.set(XT, 0.55, 0.01); P.m.rotation.z = -0.012; P.fade(1); P.room(0.78); D.shadow(XT, 0.55, 2.7, 0.74, -0.012, 1); P.lamps(C4.map((r, i) => ({ r: r as any, k: 0.75 * win(t, T.thing - 0.6 + 0.5 * i, T.thing + 0.3 + 0.5 * i, 0.3, 0.8), pad: 26 }))); ST.at(t, 1, { hot: [0.9, 0, 0.9, 0, 0].map((h) => h * win(t, T.thing - 0.2, T.then2, 0.4, 0.5)) }); });
		}
	},
	/* letters for numbers: Viète */
	viete: {
		a: T.then2 + 0.55, b: T.y1637 + 0.55,
		async make(s) {
			const D = await table(s), P = await leaf('viete', { w: 1000, h: 900, width: 3.5, order: 4, tint: OLD }), O = await thing(s, 'o_lock', 6), Y = await brassYear(s, '1591', X[3] - 3.4, 1.98, 2.3), im = await who(s, 'viete', { x: 0, y: 0, w: 470, in: [-9, 0.1], size: 52 }), ST = await strip(s), N = [await REST.thing(s, D), await REST.leiden(s, D)]; s.add(P.m); const LT: [number, number, number, number][] = [[127, 375, 165, 413], [355, 376, 388, 413], [488, 375, 527, 413], [740, 376, 778, 413]];
			s.on((t) => { cam(s, t); D.at(1); N[0](t, 1 - seg(t, T.then2 + 1.1, T.then2 + 1.9)); N[1](t, 1); P.m.position.set(X[3] - 0.05, 0.42, 0.01); P.m.rotation.z = 0.012; P.fade(1); P.room(0.68); D.shadow(X[3] - 0.05, 0.42, 1.77, 1.6, 0.012, 1); O.put(X[3] - 3.4, -0.35, 1.5, 0.12, 1); D.shadow(X[3] - 3.4, -0.4, 0.45, 0.55, 0.12, 0.7); Y.fade(0.95); const p = s.px(V(X[3] + 3.45, 0.95, 0)); im.forEach((i, j) => { i.q.x = p[0]; i.q.y = p[1] + [0, 253, 308][j] * WIN.f; }); P.lamps(LT.map((r, i) => ({ r, k: 0.9 * seg(t, T.let + 0.3 * i, T.let + 0.45 + 0.3 * i) * (0.75 + 0.25 * Math.sin(2.2 * t + i)), pad: 11 }))); ST.at(t, 1); });
		}
	},
	letters: {
		a: T.y1637 + 0.45, b: T.took - 0.3,
		async make(s) {
			const D = await table(s), R = await REST.leiden(s, D), N = await REST.tours(s, D), im = await who(s, 'descartes', { x: 0, y: 0, w: 470, in: [T.desc - 0.2, 1.0], size: 52 }), ST = await strip(s), AP = await leaf('blank', { w: 1000, h: 130, width: 7.4, order: 38, tint: [0.97, 0.88, 0.70] }), PQ = pool(s, 20), Y0 = 140, Y1 = 622, CW = 6.0, C = await leaf('descartes', { w: 1000, h: 1420, y0: Y0, y1: Y1, width: CW, order: 30, tint: OLD }), lb = [s.word('given', { x: 0, y: 0, s: 50, it: true, c: '#8db8ff', in: [T.given - 0.5, 0.6] }), s.word('wanted', { x: 0, y: 0, s: 50, it: true, c: '#f3c46c', in: [T.find + 0.1, 0.6] })]; s.add(C.m); ST.D.g.add(AP.m); AP.u.fl.value = 1; const L = 'abcdefghijklmnopqrstuvwxyz'.split('').map((c) => { const l = s.tex(c, { x: 0, y: 0, s: 54, c: '#1b1722' }); l.el.style.textShadow = 'none'; return l; });
			s.on((t) => {
				cam(s, t); D.at(1); R(t, 1); N(t, 1); const z = seg(t, T.firstl - 0.6, T.firstl + 0.8) * (1 - seg(t, T.now - 0.2, T.now + 1.0)); const p = s.px(V(X[4] + 3.45, 0.95, 0)); im.forEach((i, j) => { i.q.x = p[0]; i.q.y = p[1] + [0, 253, 308][j] * WIN.f; i.o = 1 - seg(z, 0, 0.6); }); PQ.at(960, 500, 2600, 2000, 0.95 * z);
				const s0 = 2.75 / CW, cy = 0.47 - (((Y0 + Y1) / 2 - 710) * 2.75) / 1000; C.fade(seg(z, 0, 0.35)); C.room(0.70); C.m.scale.setScalar(lerp(s0, 1, z)); C.m.position.set(lerp(X[4] + 0.05, camX(t), z), lerp(cy, 1.03, z), 0.02 + 0.10 * z); C.m.rotation.z = lerp(-0.015, 0, z);
				const ab = win(t, T.ab - 0.05, T.last + 0.2, 0.3, 0.5), xz = win(t, T.xyz - 0.05, T.today + 0.6, 0.3, 0.5), B: [number, number, number] = [0.45, 0.68, 1]; C.lamps([{ r: [478, 268, 504, 296], k: ab, pad: 11, c: B }, { r: [599, 257, 642, 296], k: ab, pad: 11, c: B }, { r: [359, 268, 382, 296], k: Math.max(xz, 0.8 * win(t, T.small - 0.1, T.now, 0.4, 0.6)), pad: 11 }, { r: [507, 268, 530, 296], k: xz, pad: 11 }, { r: [385, 246, 402, 272], k: win(t, T.small - 0.1, T.now, 0.4, 0.6), pad: 11 }, { r: [556, 414, 846, 452], k: 0.7 * win(t, T.given - 0.6, T.last, 0.4, 0.6), pad: 10, c: B }, { r: [464, 518, 896, 556], k: 0.7 * win(t, T.find - 0.2, T.today + 0.6, 0.4, 0.6), pad: 10 }, { r: [106, 568, 246, 606], k: 0.7 * win(t, T.find + 0.1, T.today + 0.6, 0.4, 0.6), pad: 10 }]);
				/* the whole alphabet on a strip of its own: the first letters step forward, then the last ones */ const al = seg(t, T.firstl + 0.2, T.firstl + 1.0) * (1 - seg(t, T.now - 0.4, T.now + 0.3)), Ya = 700 + 20 * (1 - al); AP.m.position.copy(ST.D.P(960, Ya)); AP.m.scale.set(1, 0.60, 1); AP.fade(al); AP.room(0.86); const hs = L.map((_, i) => (i < 2 ? seg(t, T.ab + 0.45 * i - 0.1, T.ab + 0.3 + 0.45 * i) : i > 22 ? seg(t, T.xyz + 0.5 * (i - 23) - 0.1, T.xyz + 0.3 + 0.5 * (i - 23)) : 0)); L.forEach((l, i) => { const h = hs[i]; l.q.x = 960 + (i - 12.5) * 46 + (i > 22 ? h * 7 * (i - 22) : i < 2 ? -h * 9 * (2 - i) : 0) - (i > 22 ? 6 : i < 2 ? -6 : 0); l.q.y = my(Ya); l.q.x = mx(l.q.x); l.k = 1 + 0.30 * h; l.o = al * (i > 22 || i < 2 ? 1 : 1 - 0.55 * seg(t, T.ab, T.ab + 0.8)); l.el.style.color = h > 0.02 ? `color-mix(in oklab, ${i < 2 ? '#1c4fae' : '#9a3d10'} ${(100 * h).toFixed(0)}%, #1b1722)` : '#1b1722'; }); lb[0].q.x = mx(960 - 12 * 46); lb[1].q.x = mx(960 + 11.5 * 46); lb.forEach((x) => { x.q.y = my(Ya + 82); x.o = al; });
				ST.at(t, 1, { hot: [0.9, 0, 0.9, 0, 0].map((h) => h * win(t, T.now + 0.9, T.took - 0.6, 0.4, 0.4)) });
			});
		}
	}
};
void [line, key];
