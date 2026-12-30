// the proof: the knife of light gives one new piece for the cut and one for every crossing; pairs and groups of four; and what happens without the if
import { THREE, V, words, seg, lerp, clamp, win, key, by, type Shot, chain } from './kit';
import { theorem, find, sign, type Rect } from './sheet';
import { Lights, TEAL, GOLD } from './lights';
import { cake, along, SIX, pairs, onRim, spot, crossings, meet, R0, YT } from './cake';
import { stuff, put, lathe, soft, metal } from '../v4/river';
import { vista, tableAt } from './places';
import { pool } from './hs';
const w = words('page'), U = 540 / (14 * Math.tan((12 * Math.PI) / 180));
/** the page stands in front of the camera, whatever the camera does: its middle in px of the picture */
export const hold = (s: any, P: any, off: [number, number]) => { (P.m.material as THREE.ShaderMaterial).depthTest = false; const f = new THREE.Vector3(); return (x: number, y: number, sc: number, ry = 0.14, rx = 0) => { s.cam.updateMatrixWorld(true); s.cam.getWorldDirection(f); P.g.quaternion.copy(s.cam.quaternion); P.g.position.copy(s.cam.position).addScaledVector(f, 14); P.g.translateX((x - 960 - off[0]) / U); P.g.translateY((540 - y + off[1]) / U); P.g.rotateY(ry); P.g.rotateX(rx); P.g.scale.setScalar(sc); P.g.updateMatrixWorld(true); }; };
const IF = 'if no three lines meet in one point inside the circle';
export const shots: Record<string, Shot> = {
	knife: {
		a: w('good but why') - 0.5, b: w('and how many are there') - 0.5,
		async make(s) {
			const BG = await vista(s, 'cake_party'), PL = pool(s, -10), S0 = pairs(5), C = await cake({ order: 10, paint: true, sets: [{ D: SIX, S: S0 }, { D: SIX, S: [...S0, [4, 5]] }] }), P = await theorem({ order: 70 }), off: [number, number] = [0, 0], place = hold(s, P, off); s.add(C.g); s.add(P.g);
			const a = onRim(SIX[5]), b = onRim(SIX[4]), xs = S0.filter(([i, j]) => i !== 4 && j !== 4).map(([i, j]) => { const p = meet(a, b, onRim(SIX[i]), onRim(SIX[j])); return { p, x: Math.hypot(p[0] - a[0], p[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]), ok: Math.hypot(...p) < 0.999 }; }).filter((q) => q.ok).sort((p, q) => p.x - q.x), X = xs.map((q) => q.x), H = along(C.sets[1].P, a, b, X);
			const what = w("that's what the proof is for"), l1 = w('every cut adds one piece'), l2 = w('every crossing adds one more'), pla = w('it plainly appears'), go = w('so we take the knife'), st = w('it starts at a candle'), run = w('whenever it runs into'), div = w('it has just divided'), arr = w('and when it arrives'), last = w('it has divided one more'), tru = w("so it's true"), one = w('one new piece for the cut'), eve = w('and one for every crossing');
			const T = [div - 0.35, div + 2.55, arr + 0.95, arr + 1.55, last - 0.15] /* when the knife stands at a crossing, and at the edge */, K: [number, number][] = [[st + 0.1, 0], [run - 0.1, X[0] * 0.55], [T[0], X[0]], [div + 1.9, X[0] + 0.012], [T[1], X[1]], [T[2], X[2]], [T[3], X[3]], [T[4], 1]];
			const ps: [number, number][] = [...xs.map((q) => q.p as [number, number]), [b[0] * 0.985, b[1] * 0.985]], lab = ps.map((_, i) => s.tex('+1', { x: 0, y: 0, s: 60, c: i === 4 ? 'var(--gold)' : 'var(--teal)', in: [T[i] + (i === 0 ? 0.35 : 0.05), 0.35] })), D = new Lights(5, { order: 58, size: 9, halo: 7, depth: false }); s.add(D.mesh);
			const r1 = find('every line adds one piece'), r2 = find('and every crossing adds one more'), all: Rect = [r1[0][0], r1[0][1], r2[0][2], r2[1][3]];
			s.on((t) => {
				const on = seg(t, s.a, s.a + 0.6), end = 1 - seg(t, s.b - 0.5, s.b - 0.02), mv = seg(t, go - 0.5, go + 1.5); off[0] = lerp(452, 268, mv); off[1] = lerp(20, -28, mv); tableAt(BG, s, t, 1, { x: 960 + lerp(20, -30, seg(t, s.a, s.b)), w: lerp(2060, 2260, mv), l: 0.92, blur: 0.5 }); PL.at(lerp(530, 312, mv), 540, lerp(560, 430, mv), 720, 0.60 * on * end);
				s.orbit(lerp(-6, 9, seg(t, s.a, s.b)), lerp(40, 53, mv), lerp(11.7, 9.05, mv), [0, lerp(1.22, 1.27, mv), 0], off);
				P.fade(on * end); place(lerp(530, 312, mv), lerp(540, 540, mv), lerp(1.32, 0.86, mv), lerp(0.16, 0.22, mv), 0.012 * Math.sin(0.5 * t)); P.room(lerp(0.74, 0.58, mv));
				const k1 = seg(t, l1 - 0.1, l1 + 0.35) * (1 - seg(t, l2 - 0.3, l2 + 0.1)) + seg(t, one - 0.1, one + 0.3) * (1 - seg(t, eve - 0.2, eve + 0.2)), k2 = seg(t, l2 - 0.1, l2 + 0.35) * (1 - seg(t, pla - 0.3, pla + 0.1)) + seg(t, eve - 0.1, eve + 0.3), k0 = 0.55 * seg(t, pla - 0.1, pla + 0.4) * (1 - seg(t, one - 0.5, one));
				P.lamps([{ r: sign('proof'), k: seg(t, what, what + 0.4) * (1 - seg(t, l1 - 0.2, l1 + 0.2)) }, { r: r1[0], k: k1 }, { r: r2[0], k: k2 }, { r: r2[1], k: k2 }, { r: all, k: k0, pad: 22 }]);
				const x = key(t, K), kn = seg(t, st - 0.35, st + 0.35) * (1 - seg(t, T[4] + 0.05, T[4] + 0.6)), M = C.sets[1].P.length, gl = new Array(M).fill(0), up = new Array(M).fill(0);
				H.forEach(([p, q], i) => { const z = T[i], h = i === 0 ? 2.3 : i === 4 ? 1.1 : 0.45, v = win(t, z, z + h, 0.3, 0.6), tr = win(t, tru + 0.25 + 0.09 * i, tru + 0.6 + 0.09 * i, 0.25, 0.5); gl[p] += 1.0 * v + 0.6 * tr; gl[q] -= 0.95 * v + 0.6 * tr; up[p] += 0.085 * v; up[q] += 0.03 * v; });
				C.at(t, { k: on * end, set: t < st + 0.2 ? 0 : 1, cuts: [...S0.map(([i, j]) => [i, j, 1, 0.75] as [number, number, number, number]), [5, 4, x, 1.15]], gl: t < st + 0.2 ? [] : gl, up: t < st + 0.2 ? [] : up, knife: { a, b, x, k: kn }, room: lerp(0.45, 1, mv) });
				lab.forEach((l, i) => { const v = spot(ps[i][0], ps[i][1], 0.02), z = T[i] + (i === 0 ? 0.35 : 0.05); by(s, l, v, i === 4 ? -78 : 50, lerp(-24, i === 4 ? -44 : -56, seg(t, z, z + 0.6))); l.o = end; l.k = 1 + (i === 4 ? 0.35 * win(t, one + 0.3, one + 0.7, 0.2, 0.5) : 0.35 * win(t, eve + 0.35 + 0.13 * i, eve + 0.55 + 0.13 * i, 0.18, 0.4)); D.put(i, v.x, v.y, v.z, i === 4 ? 0 : seg(t, T[i], T[i] + 0.25), 9, TEAL); }); D.draw(end);
			});
		}
	},
	pairs: {
		a: w('and how many are there') - 0.5, b: w("but we've read right over") - 0.5,
		async make(s) {
			const BG = await vista(s, 'cake_party'), PL = pool(s, -10), C = await cake({ order: 10, paint: true, sets: [SIX.slice(0, 1)] }), X = crossings(SIX), PR = pairs(6); s.add(C.g);
			const two = w('every cut belongs to two'), sh = w("that's like everybody shaking"), fo = w('and every crossing belongs to four'), any = w('take any four candles'), exa = w("there's exactly one crossing"), cp = w('so we count the pairs'), cg = w('and we count the groups'), whole = w("and that's the whole proof"), sq = w("and there's the little square");
			const dt = (fo - 0.25 - sh) / 15, dg = (whole - 0.35 - cg) / 15, n2 = (t: number) => clamp(Math.floor((t - sh) / dt) + 1, 0, 15), n4 = (t: number) => clamp(Math.floor((t - cg) / dg) + 1, 0, 15);
			/* four groups, slowly; then all fifteen */ const G4 = [X.findIndex((x) => x.q.join() === '0,1,2,3'), X.findIndex((x) => x.q.join() === '1,2,4,5'), X.findIndex((x) => x.q.join() === '0,3,4,5'), X.findIndex((x) => x.q.join() === '0,1,3,5')], TG = [fo + 0.35, any + 0.35, any + 1.65, exa + 0.55], TE = [any + 0.05, any + 1.45, exa + 0.35, cp - 0.1];
			const XR = 1470, f1 = s.live((t) => `\\textcolor{#f3c46c}{\\binom{6}{2}}\\;=\\;${n2(t)}`, { x: XR, y: 276, s: 92, in: [sh - 0.1, 0.6] }), f2 = s.live((t) => `\\textcolor{#5fd6cf}{\\binom{6}{4}}\\;=\\;${n4(t)}`, { x: XR, y: 560, s: 92, in: [cg - 0.1, 0.6] }), D = new Lights(15, { order: 58, size: 7.5, halo: 6, depth: false, col: TEAL }), E = new Lights(6, { order: 59, size: 11, halo: 8, depth: false }); s.add(D.mesh, E.mesh); void f1; void f2;
			const u = 54, G = new THREE.Group(), Q = chain([V(-u / U, -u / U), V(u / U, -u / U), V(u / U, u / U), V(-u / U, u / U)], true, { width: 2.6, halo: 16, order: 80, depth: false, tint: 'gold' }); G.add(Q.mesh); s.add(G); const f = new THREE.Vector3();
			s.on((t) => {
				const on = seg(t, s.a, s.a + 0.6), end = 1 - seg(t, s.b - 0.5, s.b - 0.02), off: [number, number] = [-300, -8], z = seg(t, s.a, s.b); s.orbit(lerp(4, -9, z), lerp(60, 66, seg(t, s.a, sh)), 10.45, [0, 1.27, 0], off); tableAt(BG, s, t, 1, { x: 960 + lerp(-20, 24, z), y: 552, w: 2200, l: 0.90, blur: 0.7 }); PL.at(1500, 520, 560, 640, 0.62 * on * end);
				const ip = clamp((t - sh) / dt, 0, 14.999), cur = Math.floor(ip), run = t > sh && t < fo - 0.1, g4 = TG.findIndex((T, i) => t >= T - 0.1 && t < TE[i] + 0.3), gk = g4 >= 0 ? win(t, TG[g4], TE[g4] - 0.3, 0.3, 0.3) : 0, gq = g4 >= 0 ? X[G4[g4]] : null, ig = clamp((t - cg) / dg, 0, 14.999), all4 = t > cg && t < whole;
				const cuts = PR.map(([i, j], n) => { let v = 0.30; if (t < sh) v = lerp(0.30, 1, n === 9 ? seg(t, two - 0.1, two + 0.5) : 0); else if (run) { const T = sh + n * dt; v = 0.12 + 1.0 * win(t, T, T + dt * 0.7, 0.07, 0.5) + 0.42 * seg(t, T, T + 0.2); } else if (gq || t < cp - 0.1) { v = 0.20; if (gq) { if (gq.c.some((q) => q[0] === i && q[1] === j)) v = lerp(0.20, 1.1, gk); else if (gq.q.includes(i) && gq.q.includes(j)) v = lerp(0.20, 0.50, gk); } } else { v = lerp(0.25, 0.95, seg(t, cp - 0.1, cp + 0.4)); if (t > cg - 0.2) { v = lerp(0.95, 0.35, seg(t, cg - 0.2, cg + 0.1)); const x = X[Math.floor(ig)]; if (all4 && x.c.some((q) => q[0] === i && q[1] === j)) v = 1.05; v = lerp(v, 0.95, seg(t, whole - 0.1, whole + 0.5)); } } return [i, j, 1, v] as [number, number, number, number]; });
				C.at(t, { k: on * end, cuts, room: 0.9 });
				/* who takes part: the lights at the feet of the candles */ SIX.forEach((d, i) => { const [a, b] = onRim(d), p = spot(a * 0.985, b * 0.985, 0.03); let v = 0, c = GOLD; if (t < sh) v = PR[9].includes(i) ? seg(t, two + 0.2, two + 0.6) * (1 - seg(t, sh - 0.3, sh)) : 0; else if (run) v = PR[cur].includes(i) ? 1 : 0; else if (gq) { v = gq.q.includes(i) ? gk : 0; c = TEAL; } else if (all4) { v = X[Math.floor(ig)].q.includes(i) ? 1 : 0; c = TEAL; } E.put(i, p.x, p.y, p.z, v, 11, c); }); E.draw(on * end);
				X.forEach((x, i) => { const p = spot(x.p[0], x.p[1], 0.004), T = cg + i * dg; let v = 0, z2 = 7.5; if (gq === x) { v = seg(t, TG[g4] + 0.3, TG[g4] + 0.6) * gk; z2 = 11; } if (t > cg) { v = Math.max(v, seg(t, T, T + 0.12)); z2 = 7.5 + 4 * (1 - seg(t, T + 0.05, T + 0.45)); } D.put(i, p.x, p.y, p.z, v, z2); }); D.draw(on * end);
				s.cam.getWorldDirection(f); G.quaternion.copy(s.cam.quaternion); G.position.copy(s.cam.position).addScaledVector(f, 14); G.translateX((XR - 960 - off[0]) / U); G.translateY((540 - 832 + off[1]) / U); G.scale.setScalar(1 + 0.03 * Math.sin(1.6 * (t - sq))); G.updateMatrixWorld(true); Q.trace(t, seg(t, sq - 0.1, sq + 0.9), end); f1.k = 1 + 0.08 * win(t, cp + 0.2, cp + 0.6, 0.2, 0.5); f1.o = f2.o = end; f2.k = 1 + 0.08 * win(t, whole - 0.2, whole + 0.2, 0.2, 0.5);
			});
		}
	},
	thirty: {
		a: w("but we've read right over") - 0.5, b: w('and with that we know it') - 0.5,
		async make(s) {
			const BG = await vista(s, 'cake_party'), PL = pool(s, -10), C = await cake({ order: 10, paint: true, sets: [SIX.slice(0, 1)] }), P = await theorem({ order: 70 }), off: [number, number] = [0, 0], place = hold(s, P, off), L = C.lone(), L2 = C.lone(), R = C.R; s.add(C.g); s.add(P.g);
			const says = w('it says if no three'), what = w('so what happens if they do'), puts = w('put the six candles'), dist = w('same distance'), wat = w('and watch the small'), shr = w('it shrinks'), gone = w("and it's gone"), th = w('thirty pieces that'), sm = w("that wasn't small print"), pc = w('that was a piece of cake');
			const EV = [98.7, -81.3, 38.7, -141.3, 158.7, -21.3], tri = (D: number[]) => { const p = D.map(onRim); return [meet(p[0], p[1], p[2], p[3]), meet(p[2], p[3], p[4], p[5]), meet(p[4], p[5], p[0], p[1])] as [[number, number], [number, number], [number, number]]; };
			/* a small empty plate on the table */ const PX = 3.10, PZ = 0.62, gl = stuff(R, `float nv=abs(dot(n,eye())),f=pow(1.-nv,2.4); vec3 s=lit(vec3(.010,.016,.040),n,120.,1.5,vec3(1.,.90,.75),1.,0.); vec3 r2=reflect(-eye(),n); s+=vec3(.16,.22,.44)*smoothstep(.15,1.,dot(r2,normalize(vec3(-.35,.80,-.50))))+vec3(1.,.55,.20)*exp(-pow(length(r2.xz-vec2(-.55,-.35))/.30,2.))*.30; c=tone((film(.55+.35*n.y+.22*n.x)*vec3(.40,.55,1.)*f*.75+s)*1.1); al=mix(.55,.97,f);`), pl = put(C.g, lathe(soft([[0, 0.012], [0.46, 0.012], [0.66, 0.050], [0.72, 0.082], [0.712, 0.090], [0.64, 0.066], [0.46, 0.034], [0, 0.034]], 0.012, 6), 140), gl, 15), rim = put(C.g, new THREE.TorusGeometry(0.716, 0.0075, 12, 160).rotateX(Math.PI / 2), metal(R, [0.46, 0.30, 0.115], 44, 1.35), 16); pl.position.set(PX, 0, PZ); rim.position.set(PX, 0.086, PZ); 
			const N = s.live((t) => (t < gone + 0.25 ? '31' : '30'), { x: 1610, y: 300, s: 210, c: 'var(--gold)', in: [puts - 0.4, 0.7] }), lb = s.word('pieces', { x: 1610, y: 430, s: 56, it: true, c: '#c9a869', in: [puts - 0.2, 0.7] }), SP = new Lights(1, { order: 60, size: 10, halo: 9, depth: false }); s.add(SP.mesh); void lb; void what; void sm; void th;
			s.on((t) => {
				const on = seg(t, s.a, s.a + 0.6), end = 1 - seg(t, s.b - 0.5, s.b - 0.02), mv = seg(t, what - 0.2, what + 1.6), zo = seg(t, dist - 0.8, wat + 0.9) * (1 - seg(t, gone + 0.4, pc - 0.1)); off[0] = lerp(452, -290, mv); off[1] = lerp(20, 8, mv);
				s.orbit(lerp(6, -5, seg(t, s.a, s.b)), lerp(42, 60, mv), lerp(11.7, 10.3, mv) - 1.45 * zo, [0, lerp(1.22, 1.12, mv) + 0.30 * zo, lerp(0, 0.12, mv) - 0.1 * zo], off); tableAt(BG, s, t, 1, { x: 960 + lerp(18, -22, seg(t, s.a, s.b)), y: 540 + 10 * mv, w: lerp(2060, 2200, mv) + 240 * zo, l: 0.92, blur: 0.5 }); PL.at(lerp(530, 1560, mv), lerp(540, 380, mv), lerp(560, 480, mv), lerp(720, 520, mv), 0.60 * on * end);
				P.fade(on * (1 - seg(t, what - 0.1, what + 1.3))); place(lerp(530, -330, seg(t, what - 0.1, what + 1.6)), 540, 1.32, 0.16, 0.012 * Math.sin(0.5 * t)); P.room(0.72); P.lamps(find(IF).map((r) => ({ r, k: seg(t, says - 0.1, says + 0.4) })));
				const m = key(t, [[puts + 0.2, 0], [dist, 0.20], [wat + 1.3, 0.30], [shr - 0.1, 0.42], [gone + 0.05, 1]]), D = SIX.map((d, i) => lerp(d, EV[i], m)), Z = tri(D), up = 0.44 * seg(t, wat - 0.1, wat + 1.0) * (1 - seg(t, gone - 0.6, gone + 0.1)), cut = seg(t, wat - 0.2, wat), glo = seg(t, puts - 0.1, puts + 0.7) * (1 - cut);
				C.at(t, { k: on * end, deg: D, cuts: pairs(6).map(([i, j]) => [i, j, 1, 0.9]), plate: [PX, PZ, 0.72, 1], tri: Z, tg: cut > 0 ? -1 : glo * (0.82 + 0.18 * Math.sin(3 * t)), room: lerp(0.45, 1, mv) });
				L.q.visible = false; if (cut > 0 && m < 0.999) { L.set(Z, up, 1.7); } const c0: [number, number] = [(Z[0][0] + Z[1][0] + Z[2][0]) / 3, (Z[0][1] + Z[1][1] + Z[2][1]) / 3], v = spot(c0[0], c0[1], 0.02 + up); SP.put(0, v.x, v.y, v.z, win(t, gone - 0.15, gone + 0.1, 0.25, 0.8), 10 + 8 * seg(t, gone - 0.1, gone + 0.6)).draw(end);
				N.o = lb.o = end; N.k = 1 + 0.14 * win(t, gone + 0.2, gone + 0.35, 0.12, 0.5);
				/* the piece that was not small print */ const ar = seg(t, pc - 0.55, pc + 0.35); L2.q.visible = false; if (ar > 0.002) { L2.set(tri(SIX), 0, 0.4); const k = 2.3 * ar; L2.q.scale.setScalar(k); const q = tri(SIX), cx = ((q[0][0] + q[1][0] + q[2][0]) / 3) * R0, cz = (-(q[0][1] + q[1][1] + q[2][1]) / 3) * R0; L2.q.position.set(PX - cx * k, 0.036 - 0.95 * k + 0.9 * (1 - seg(t, pc - 0.55, pc + 0.5)), PZ - cz * k); }
			}); void YT; void clamp;
		}
	}
};
