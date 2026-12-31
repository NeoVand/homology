// a hundred candles; a thousand tries and one reason; the four questions
import { THREE, V, words, seg, lin, lerp, clamp, win, key, type Shot, line } from './kit';
import { theorem, find, sign, type Rect } from './sheet';
import { cake, SIX, pairs } from './cake';
import { field } from './field';
import { hold } from './s_32';
import { vista, tableAt } from './places';
import { pool } from './hs';
import { deskTop } from './set';
import { Lights } from './lights';
import HUND from './cake_hundred.json';
const w = words('page');
const group = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '{,}');
export const shots: Record<string, Shot> = {
	hundred: {
		a: w('and with that we know it') - 0.5, b: w("so who's on the stage") - 0.5,
		async make(s) {
			const BG = await vista(s, 'cake_party', -90), HL = await vista(s, 'cake_hall', -89), PL = pool(s, -10), C = await cake({ order: 10, sets: [[HUND[0]]], hundred: HUND, floor: 120, paint: true }), tx = (C.sets[0].own as any), F = field({ order: 8, tex: tx.uT.value, web: tx.uW.value }); s.add(F.g); s.add(C.g);
			const hun = w('with a hundred candles'), mil = w("it's almost four million"), nob = w('and nobody has to pick up'), tho = w('a thousand tries tell you'), tc = w('something about a thousand cakes'), rea = w('a reason tells you'), all = w('about all of them');
			const X = 1500, hh = (t: number) => seg(t, s.a + 0.9, hun + 1.9), n = (t: number) => { /* as many as there are candles */ const x = hh(t); return x >= 1 ? 100 : Math.max(1, Math.round(100 * x)); }, ch = (N: number) => 1 + (N * (N - 1)) / 2 + (N * (N - 1) * (N - 2) * (N - 3)) / 24;
			const A = s.live((t) => `n=${n(t)}`, { x: X, y: 330, s: 96, in: [s.a + 0.5, 0.6], out: [tho - 0.2, 0.6] }), B = s.live((t) => group(ch(n(t))), { x: X, y: 512, s: 132, c: 'var(--gold)', in: [s.a + 0.8, 0.6], out: [tho - 0.2, 0.6] }), P = s.word('pieces', { x: X, y: 632, s: 56, it: true, c: '#c9a869', in: [s.a + 1.1, 0.7], out: [tho - 0.2, 0.6] }), D = s.tex('=\\;1+4{,}950+3{,}921{,}225', { x: X, y: 770, s: 56, c: '#c3cbe6', in: [nob - 0.2, 0.7], out: [tho - 0.2, 0.6] }); void A; void P; void D; void mil;
			/* tealights between the cakes, as far as one can see */ const TL = new Lights(1500, { order: 10, size: 4, halo: 15, far: 22, col: [1, 0.60, 0.22] }), used = new Set<string>(), rq = (i: number, k: number) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); }; s.add(TL.mesh); for (let i = 0; i < 1500; i++) { const j = Math.floor(Math.pow(rq(i, 1), 1.35) * 46), c = Math.floor((rq(i, 2) - 0.5) * 34), id = j + '|' + c; if (used.has(id)) continue; used.add(id); TL.put(i, (c + 0.5) * 5.2 + (j % 2 ? 2.6 : 0) + (rq(i, 3) - 0.5) * 0.9, 0.10, 7.5 - j * 5 + (rq(i, 4) - 0.5) * 0.9, 0, 3.4 + 1.6 * rq(i, 5)); }
			/* the thousand: which of the far cakes are tried, and when */ const T0 = tho + 0.5, T1 = rea - 0.4;
			s.on((t) => {
				const on = seg(t, s.a, s.a + 0.6), end = 1 - seg(t, s.b - 0.5, s.b - 0.02), far = seg(t, tho - 0.3, tho + 2.9), z = seg(t, s.a, tho); s.orbit(lerp(lerp(-14, 4, z), 9, far) - 2 * seg(t, rea, s.b), lerp(lerp(48, 56, z), 7.6, far), lerp(10.7, 25.5, far), [0, lerp(1.22, 1.1, far), lerp(0, -7, far)], [lerp(-290, 0, far), lerp(2, 196, far)]); const hzn = s.px(V(s.cam.position.x * 0, 0, -6000))[1], gone = seg(t, tho - 0.3, tho + 1.0); tableAt(BG, s, t, end * (1 - gone), { x: 960 - 14 * z, y: 548, w: 2120 + 500 * far, l: 0.92, blur: 0.5 }, true, false); if (gone > 0) BG.u.k.value = 1 - gone; PL.at(1500, 540, 560, 600, 0.62 * on * end * (1 - gone)); HL.at(t, end * seg(t, tho + 0.7, tho + 1.7), { px: 0.5, py: 0.618, x: 960, y: hzn + 2, w: 1990, l: lerp(0.62, 1.0, seg(t, rea, all + 0.6)), glow: 1.6 }); for (let i = 0; i < 1500; i++) TL.k[4 * i + 3] = TL.p[3 * i + 1] < 0.05 ? 0 : (0.55 + 0.45 * rq(i, 6)) * (0.85 + 0.15 * Math.sin(t * (2 + 3 * rq(i, 7)) + 40 * rq(i, 8))) * seg(t, tho + 0.6 + 1.6 * rq(i, 9), tho + 1.4 + 1.6 * rq(i, 9)); TL.draw(end);
				const h = hh(t), web = seg(t, s.a + 1.5, hun + 2.1); C.at(t, { k: on * end, cuts: [], can: [0, 0, 0, 0, 0, 0], hundred: h, web, wood: 0.05 * seg(t, tho - 0.3, tho + 0.3) + 0.95 * Math.pow(seg(t, tho, tho + 1.0), 2), room: lerp(1, 0.8, far) });
				B.k = 1 + 0.06 * win(t, hun + 2.0, hun + 2.15, 0.12, 0.5);
				const wave = lerp(-6, 340, Math.pow(lin(t, rea - 0.1, all + 1.2), 2.5)); F.at(t, seg(t, tho - 0.5, tho + 0.6) * end, (x, zz, r) => { const d = Math.hypot(x, zz), a = T0 + (T1 - T0) * r * 3.2, tried = r < 0.31 ? seg(t, a, a + 0.35) : 0; return Math.max(0.85 * tried, seg(wave - d, 0, 14)); });
			}); void SIX; void pairs; void clamp; void key;
		}
	},
	four: {
		a: w("so who's on the stage") - 0.5, b: words('sofar')('and sometimes the reason') - 0.8,
		async make(s) {
			const DK = await deskTop(s, -80, false), PL = pool(s, -20), C = await cake({ order: 10, paint: true, sets: [SIX.slice(0, 1)] }), P = await theorem({ order: 6, bend: 0.05 }), off: [number, number] = [566, 226]; s.add(C.g); s.add(P.g);
			const q = [w("so who's on the stage"), w('what happens when n is small'), w("what's the reason"), w('and what goes wrong')], sum = w('four questions'), min = w("and we've needed several minutes"), ck = w('and a cake');
			const T = ['Who is on the stage?', 'What if <i>n</i> is small?', 'What is the reason?', 'What if the “if” is missing?'], col = ['var(--gold)', 'var(--teal)', '#c2b6ff', 'var(--rose)'], X = 1040, Y = [150, 366, 474, 258], it = T.map((x, i) => s.word(x, { x: X, y: Y[i], s: 60, a: 'l', c: col[i], in: [q[i] - 0.05, 0.6] }));
			/* where on the page each question belongs, and in which colour the light stands there */ const R: Rect[][] = [[find('let')[0]], [sign('n'), sign('c2'), sign('c4')], [sign('proof')], [find('if no three')[0]]], CL: [number, number, number][] = [[1, 0.74, 0.34], [0.30, 0.95, 0.88], [0.66, 0.58, 1.1], [1.05, 0.46, 0.66]], pt: [number, number][] = [[find('join each')[0][2] + 22, (R[0][0][1] + R[0][0][3]) / 2], [sign('c4')[2] + 26, 575], [sign('proof')[2] + 22, 893], [find('one point inside')[0][2] + 22, (R[3][0][1] + R[3][0][3]) / 2]];
			const U = 540 / (14 * Math.tan((12 * Math.PI) / 180)), G = new THREE.Group(); s.add(G); const f = new THREE.Vector3(), at = (x: number, y: number) => V((x - 960) / U, (540 - y) / U, 0), th = T.map((_, i) => line({ add: (o: any) => G.add(o) }, straight0, (['gold', 'teal', 'violet', 'rose'] as const)[i], { width: 2.0, halo: 13, order: 80, depth: false }, 90));
			const mt = s.word('several minutes', { x: X, y: 600, s: 50, a: 'l', it: true, c: '#e9dcc0', in: [min + 0.9, 0.7] });
			/* the desk lies flat under the cake */ const FL = new THREE.Group(); FL.rotation.x = -Math.PI / 2; s.add(FL); const SC = 2.02, ray = new THREE.Raycaster(), pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), under = (x: number, y: number) => { ray.setFromCamera(new THREE.Vector2(x / 960 - 1, 1 - y / 540), s.cam); ray.ray.intersectPlane(pl, hit); return hit.clone(); }; let pc: THREE.Vector3 | null = null, dc: THREE.Vector3 | null = null;
			FL.add(DK.m); DK.m.scale.setScalar(SC);
			s.on((t) => {
				const on = seg(t, s.a, s.a + 0.6), end = 1 - seg(t, s.b - 0.5, s.b - 0.02), k = on * end, az = lerp(-3.5, 3, seg(t, s.a, s.b)); if (!pc) { s.orbit(0, 84.5, 19.4, [0, 1.2, 0], off); pc = under(470, 548); dc = under(960, 540); } s.orbit(0.45 * az, 84.5 - 0.25 * az, 19.4, [0, 1.2, 0], off);
				DK.m.position.set(dc!.x, -dc!.z + 0.5, -0.02); DK.at(k); P.g.position.set(pc.x, 0.02, pc.z); P.g.rotation.set(-Math.PI / 2, 0, 0.018); P.g.scale.setScalar(2.04); P.fade(k); P.room(0.62); DK.shadow((pc.x - dc!.x) / SC, (-pc.z + dc!.z - 0.5) / SC, 1.3 * 2.04 / SC, 1.664 * 2.04 / SC, 0.018, k); PL.at(1440, 330, 640, 420, 0.66 * k);
				P.lamps(R.flatMap((r, i) => r.map((x) => ({ r: x, k: seg(t, q[i] - 0.15, q[i] + 0.35) * (0.85 + 0.15 * Math.sin(1.3 * t + i)), c: CL[i], pad: 14 }))));
				C.at(t, { k, cuts: pairs(6).map(([i, j]) => [i, j, 1, 0.9]), room: lerp(0.62, 1, seg(t, ck - 0.3, ck + 0.5)), gl: [0.30 * win(t, ck - 0.1, ck + 0.4, 0.4, 0.9)] });
				s.cam.getWorldDirection(f); G.quaternion.copy(s.cam.quaternion); G.position.copy(s.cam.position).addScaledVector(f, 14); G.translateX(-off[0] / U); G.translateY(off[1] / U); G.updateMatrixWorld(true);
				th.forEach((h, i) => { const pa = s.px(P.world(pt[i][0], pt[i][1], 0.01)), A = at(pa[0], pa[1]), B = at(X - 26, Y[i] + 4), dx = (B.x - A.x) * 0.5; h.lay((x: number, o: THREE.Vector3) => { const y = 1 - x; o.set(y * y * y * A.x + 3 * y * y * x * (A.x + dx) + 3 * y * x * x * (B.x - dx) + x * x * x * B.x, y * y * (y + 3 * x) * A.y + x * x * (x + 3 * y) * B.y, 0); }); h.at(t, seg(t, q[i] - 0.2, q[i] + 0.55), end); });
				it.forEach((x, i) => { x.o = end; const T1 = sum + 0.05 + 0.42 * [0, 2, 3, 1][i]; x.k = 1 + 0.07 * win(t, T1, T1 + 0.15, 0.15, 0.4); }); mt.o = end;
			});
		}
	}
};
function straight0(x: number, o: THREE.Vector3) { o.set(x, 0, 0); }
