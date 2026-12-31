// tea or coffee; a table that is put in order; a page that nobody can ask; two minutes and an hour
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, TAU, line, straight, Wire, by, cornerMark, floor } from '../v7/kit';
import { tray } from '../v7/den';
import { page } from '../v5/paper';
import { theorem, find, sign as sg, type Rect } from '../v7/sheet';
import { GO, IV, pool } from '../v7/hs';
import { backdrop, deskTop } from '../v7/set';
import { watch } from '../v7/watch';
const w = words('open'), PI = Math.PI, TE = '#5fd6cf';
export const shots: Record<string, Shot> = {
	two: {
		a: 0, b: w("and it's not because") - 0.15,
		async make(s) {
			const te = w('tea or') - 0.05, or = w('or coffee') - 0.05, co = w('or coffee', true) - 0.55, hm = w('if you say yes') - 0.1, no = w('nobody brings') - 0.1, pg = w('on a page of mathematics') + 0.2, ye = w('yes is a perfectly') - 0.05, th = w('there or means') - 0.05, one = w('at least one') - 0.1, both = w('and if you\'d like') - 0.1, B = await backdrop(s, 'den'), C = await tray(s); const o = s.word('or', { x: 960, y: 246, s: 170, it: true, c: GO, in: [or, 0.5], out: [s.b - 0.62, 0.45] });
			s.on((t) => {
				s.orbit(key(t, [[-1, -5], [no, 1], [th, -2], [s.b, 2.5]]), key(t, [[-1, 15.5], [no, 14.5], [s.b, 14]]), key(t, [[-1, 9.7], [no, 8.7], [th, 8.9], [s.b, 8.5]]), [0, 0.86, 0], [0, 26]); s.cam.updateMatrixWorld(); B(seg(t, 0, 1.4), 1.0 + 0.0035 * t, -0.010 * Math.sin(0.12 * t));
				/* at home: one says yes, and nobody brings anything: the table is empty. On the page both are there: the first one, the second one, or both */ const gone = win(t, no, pg, 0.55, 0.9), rest = 0.42 * seg(t, ye - 0.3, ye + 0.4) * (1 - seg(t, one, one + 0.3)), a = Math.max(win(t, te - 0.1, or + 0.5, 0.4, 0.5), 0.75 * seg(t, co + 0.3, co + 0.8) * (1 - seg(t, hm + 0.4, no)), rest, win(t, one, one + 0.75, 0.3, 0.4), seg(t, both - 0.1, both + 0.5)), b = Math.max(win(t, co, hm + 0.1, 0.4, 0.5) , rest, win(t, one + 0.95, one + 1.75, 0.3, 0.4), seg(t, both - 0.1, both + 0.5)); C.at(t, seg(t, 0.05, 1.3), a, b, { va: 1 - gone, vb: 1 - seg(t, no + 0.25, no + 0.8) * (1 - seg(t, pg + 0.2, pg + 1.1)) });
				o.k = 1 + 0.14 * win(t, th + 0.6, th + 1.5, 0.35) + 0.06 * win(t, ye, ye + 0.8, 0.3); o.o = 1 - 0.55 * gone;
			});
		}
	},
	/* everything on the table has to be exactly right. And the steam asks, because at a table one can ask */
	tidy: {
		a: w("and it's not because") - 0.25, b: w("on a page there's") - 0.3,
		async make(s) {
			const di = w('are difficult') - 0.2, ta = w('when we talk') - 0.1, gu = w('we guess what') - 0.1, wr = w('and if we guess') - 0.1, Q0a = wr + 0.75, B = await backdrop(s, 'den'), C = await tray(s), W = await import('../v7/den'), YV = 2.26;
			/* two voices go from cup to cup; when a guess was wrong, the steam becomes a question */ const say = [0, 1].map((i) => line(s, () => {}, (['gold', 'rose'] as any)[i], { width: 2.8, halo: 17, waves: 1.2, order: 62, depth: false }, 420)), /* a real letter of the book's typeface, with its dot */ Q = s.word('?', { x: 0, y: 0, s: 210, c: GO, in: [Q0a, 0.7] });
			s.on((t) => {
				const end = 1 - seg(t, s.b - 0.55, s.b - 0.02), low = win(t, di - 0.6, ta - 0.4, 1.0, 1.2); s.orbit(key(t, [[s.a, 2.5], [ta, -2], [s.b + 1, 2]]), lerp(14, 15.5, low), lerp(8.5, 7.3, low), [0, lerp(lerp(0.86, 0.98, seg(t, ta - 0.4, ta + 1.2)), 0.60, low), lerp(0, 0.25, low)], [0, 26]); s.cam.updateMatrixWorld(); B(end, 1.0 + 0.0035 * t, -0.010 * Math.sin(0.12 * t), 1, 0.20 * low); /* the room moves up with the table when the camera dips: the edge of the table never lies over the fire */ const c0 = 1 - seg(t, s.a, s.a + 1.4); C.at(t, end, Math.max(c0, 0.45 + 0.5 * win(t, ta, gu + 0.6, 0.4) + 0.5 * seg(t, Q0a, Q0a + 0.4)), Math.max(c0, 0.45 + 0.5 * win(t, gu + 0.2, wr, 0.4)), { lay: (i) => seg(t, di + 0.18 * i, di + 0.6 + 0.18 * i) });
				[[ta, 0, 1.75], [gu + 0.25, 1, 1.6]].forEach(([T, i, D]) => { const c = lerp(-1.5, 1.5, clamp((t - T) / D)) * (i ? -1 : 1), k = win(t, T + 0.02, T + D - 0.45, 0.3, 0.4); say[i].lay((x: number, q: THREE.Vector3) => { const X = lerp(-1.02, 1.02, x), e = Math.exp(-(((X - c) / 0.42) ** 2)); return q.set(X, YV + 0.24 * e * Math.sin((i ? 23 : 31) * X - (i ? -9 : 9) * t) * (0.65 + 0.35 * Math.sin(7 * X + 2 * t)), 0); }); say[i].at(t, 1, 1.1 * end * k); });
				by(s, Q, V(W.XT, 2.22 + 0.10 * seg(t, Q0a, Q0a + 1.2), 0)); Q.o = end;
			});
		}
	},
	agreed: {
		a: w("on a page there's") - 0.3, b: w('that has a price') - 0.35,
		async make(s) {
			const no = w('to ask so people') - 0.1, ew = w('what every word') - 0.1, si = w('and every symbol') - 0.1, sm = w('down to the smallest') - 0.1, P = await theorem({ order: 4 }), DK = await deskTop(s, -80, false); s.add(P.g); const big = ['theorem', 'points', 'circle', 'join', 'straight line', 'divide the disk', 'pieces', 'proof'].flatMap((x) => find(x)), sn = ['one', 'plus1', 'c2', 'plus2', 'c4'].map((x) => sg(x)), tiny = [['if', 0], ['no', 0], ['in', 0], ['a', 0], ['of', 0], ['and', 0], ['or', -1], ['any', 0]].filter((x) => x[1] !== -1).flatMap(([x, n]) => { try { return find(x as string, n as number); } catch { return []; } });
			s.on((t) => {
				const k = seg(t, s.a, s.a + 1.0) * (1 - seg(t, s.b - 0.6, s.b - 0.05)), z = seg(t, s.a - 0.5, s.b + 0.6); P.fade(k); P.room(lerp(0.34, 0.46, seg(t, no, no + 1.5))); P.g.rotation.set(0, 0, 0.045); P.g.position.set(0, 0, 0); s.orbit(lerp(-5, 5, z), -9, key(t, [[s.a - 1, 9.6], [no, 8.0], [sm, 7.0], [s.b + 1, 5.9]]), [key(t, [[s.a, 0], [s.b + 1, -0.15]]), key(t, [[s.a, 0.05], [sm - 0.4, 0.15], [s.b + 1, 0.62]]), 0], [0, 0]); DK.at(seg(t, s.a, s.a + 0.7) * (1 - seg(t, s.b - 0.6, s.b - 0.05))); DK.shadow(0, 0, 1.36, 1.72, 0.045, k);
				const L = [...big.map((r, i) => ({ r, k: 0.95 * win(t, ew + 0.17 * i, ew + 0.17 * i + 0.65, 0.2, 0.5) })), ...sn.map((r, i) => ({ r, k: 0.95 * win(t, si + 0.17 * i, si + 0.17 * i + 0.8, 0.2, 0.5), c: [0.42, 0.95, 0.92] as [number, number, number] })), ...tiny.map((r, i) => ({ r, k: 1.0 * seg(t, sm + 0.13 * i, sm + 0.3 + 0.13 * i), c: [1, 0.55, 0.68] as [number, number, number], pad: 11 }))]; P.lamps(L.filter((l) => l.k > 0.004).sort((a, b) => b.k - a.k).slice(0, 8));
			});
		}
	},
	hour: {
		a: w('that has a price') - 0.35, b: w("so we'll take three") - 0.35,
		async make(s) {
			const tw = w('you start at twelve') - 0.2, nv = w('a page of a novel') - 0.1, two = w("it's two minutes past") - 0.1, th = w('a page of this') - 0.1, hr = w("it's one o'clock") - 0.35, nb = w('and nobody ever') - 0.1, nm = w("that's normal") - 0.1, wt = w("or what you're") - 0.1, N = await page('novel', 4), P = await theorem({ order: 4 }); s.add(N, P.g); 
			const DK = await deskTop(s, -80, false);
			const c1 = await watch(s, 0.56, -1.30, 0.36, 'teal'), c2 = await watch(s, 0.56, 3.16, 0.36), t1 = s.word('12:02', { x: 0, y: 0, s: 66, c: TE, in: [two, 0.5] }), t2 = s.word('1:00', { x: 0, y: 0, s: 66, c: GO, in: [hr + 0.6, 0.6] }); const LN = Array.from({ length: 19 }, (_, i) => 190 + 43.1 * i), rows: Rect[] = [...find('let n points lie on a circle and join each'), ...find('of them to every other one by a straight line'), ...find('if no three lines meet in one point'), ...find('then they divide the disk into')];
			s.on((t) => {
				const k0 = seg(t, s.a, s.a + 0.7), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), z = seg(t, s.a - 0.6, s.b + 1), u = seg(t, wt - 0.3, wt + 1.3); s.orbit(lerp(-4, 4, z), -5, lerp(11.9, lerp(11.7, 10.4, u), z), [lerp(-0.22, 0.55, u), 0.05, 0], [0, 0]); DK.begin(); DK.at(k0 * end); const kn = seg(t, s.a + 0.1, s.a + 0.9) * end * (1 - 0.80 * u), kt = seg(t, s.a + 0.35, s.a + 1.25) * end; void nb; void nm;
				N.scale.setScalar(0.84); N.position.set(-3.30, 0.0, 0.01); N.rotation.set(0, 0, 0.03); N.fade(kn); DK.shadow(-3.30, 0, 1.14, 1.44, 0.03, kn); const q = clamp((t - nv - 0.3) / (two + 0.9 - nv - 0.3)), li = Math.min(18.999, q * 19), rk = win(t, nv, two + 1.0, 0.4, 0.5); N.read(100, 900, LN[Math.floor(li)] ?? 190, 34, 1.4 * rk); N.u.all.value = 0.35;
				P.g.scale.setScalar(0.84); P.g.position.set(1.10, 0.0, 0.01); P.g.rotation.set(0, 0, -0.025); P.fade(kt); P.room(0.55); DK.shadow(1.10, 0, 1.14, 1.44, -0.025, kt); /* the light goes over the first line, and back, and again */ const s0 = th + 0.2, x = t - s0, seq = [0, 1, 0, 1, 2, 1, 2, 3, 2, 0, 2, 3], st = 0.62, i0 = Math.max(0, Math.floor(x / st)), f = seg(x / st - i0, 0.72, 1), rk2 = seg(t, s0 - 0.3, s0 + 0.3); P.lamps(rows.map((r, i) => ({ r, k: rk2 * (x < 0 ? (i ? 0 : 0.9) : 0.9 * ((seq[i0 % 12] === i ? 1 - f : 0) + (seq[(i0 + 1) % 12] === i ? f : 0))) })));
				c1.at(t, (2 / 60) * seg(t, nv + 0.4, two + 0.9), kn * seg(t, tw - 0.3, tw + 0.5)); c2.at(t, Math.max(seg(t, th + 0.4, hr + 0.9), 0), kt * seg(t, tw - 0.1, tw + 0.7)); by(s, t1, V(-1.30, -1.30, 0)); by(s, t2, V(3.16, -1.30, 0)); t1.o = kn; t2.o = end;
			});
			void [pool, floor, Wire];
		}
	}
};
/** three lumps of sugar that lie about and then put themselves in a row */
