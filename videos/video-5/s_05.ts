// the root of two, first in light, then in clay, and then the long way to Pythagoras
import { THREE, type Shot, words, V, seg, lerp, key, clamp, TAU, chain, bent, Beads, line, straight, who, GO, TE, row } from './kit5';
import { tablet, sign, palm, laurel, DIAG } from './clay';
const w = words('tablet'), PX = 181.5, X = (px: number) => (px - 960) / PX, Y = (px: number) => (540 - px) / PX;
export const shots: Record<string, Shot> = {
	clay: {
		a: w('now take the simplest') - 0.4, b: words('dist')('back to our question') - 0.35,
		async make(s) {
			const ev = w('every side is one'), ho = w('how long is the way'), sq = w('one squared plus one'), is2 = w('is two so'), ro = w("so it's the root"), hi = w('and here it is'), fit = w('it fits in the palm'), ds = w("there's a square with"), di = w('with both of its'), al = w('and along one of them'), N = [w('one twenty four fifty'), w('twenty four fifty'), w('fifty one ten'), w('ten')], six = w('they counted in sixties'), th = w("so that's one plus"), tw = w('plus twenty four sixtieths'), so = w('and so on'), get = w('you get one point'), ri = w('every one of those digits'), hw = w("and it was probably"), pe = w('so people knew'), th0 = w('more than a thousand years'), py = w('pythagoras was born');
			const T = await tablet(); s.add(T.g);
			/* the square of light has a pose of its own; at the end of its way it is the square on the clay */
			const L = new THREE.Group(), P4 = [V(-0.5, -0.5), V(0.5, -0.5), V(0.5, 0.5), V(-0.5, 0.5)], S = chain(P4, true, { width: 2.1, halo: 14, tint: ['gold', 'teal', 'gold', 'teal'], order: 7, depth: false }), D = chain([P4[0], P4[2]], false, { width: 2.3, halo: 16, tint: 'rose', order: 7.1, depth: false }); L.add(S.mesh, D.mesh); s.add(L);
			const one = [s.tex(`\\textcolor{${GO}}{1}`, { x: 0, y: 0, s: 76, in: ev, out: [hi - 0.35, 0.6] }), s.tex(`\\textcolor{${TE}}{1}`, { x: 0, y: 0, s: 76, in: ev + 0.35, out: [hi - 0.35, 0.6] })], rt = s.tex('\\sqrt2', { x: 0, y: 0, s: 82, c: 'var(--rose)', in: ro + 0.1, out: [hi - 0.35, 0.6] });
			s.tex(`\\p{a}{\\textcolor{${GO}}{1}^2+\\textcolor{${TE}}{1}^2}\\p{b}{{}=2}`, { x: 1370, y: 540, s: 112, parts: { a: sq, b: is2 }, out: [hi - 0.35, 0.6] });
			// the four numbers: the sign, as it stands in the clay, and under it what it says
			const XN = [1130, 1330, 1550, 1745], SG = XN.map((x, i) => { const m = sign(i, 0.62); m.position.set(X(x), Y(218), 0); s.add(m); return m; }); s.tex(row(74, XN.map((x, i) => [x, `\\p{n${i}}{${[1, 24, 51, 10][i]}}`])), { x: (XN[0] + XN[3]) / 2, y: 352, s: 74, c: 'var(--gold)', parts: Object.fromEntries(N.map((t, i) => [`n${i}`, t + 0.05])), out: [pe - 0.1, 0.7] });
			s.tex('\\p{a}{1}\\p{b}{{}+\\frac{24}{60}}\\p{c}{{}+\\frac{51}{60^2}}\\p{d}{{}+\\frac{10}{60^3}}', { x: 1105, y: 540, s: 74, a: 'l', parts: { a: th, b: tw, c: so, d: so + 0.45 }, out: [pe - 0.1, 0.7] });
			const G = '\\p{g}{1.41421}\\,\\textcolor{#8f9bbd}{', two = [s.tex(`\\phantom{\\sqrt2}\\,=\\,${G}296\\ldots}`, { x: 1042, y: 716, s: 74, a: 'l', in: get - 0.15, how: 'write', tint: { g: ['var(--gold)', ri + 0.2] }, out: [pe - 0.1, 0.7] }), s.tex(`\\sqrt2\\,=\\,${G}356\\ldots}`, { x: 1042, y: 836, s: 74, a: 'l', in: ri - 0.1, how: 'write', tint: { g: ['var(--gold)', ri + 0.2] }, out: [pe - 0.1, 0.7] })]; void two;
			// sixty, as on every clock: one light after the other, once round
			const ring = new Beads(60, 0.036, 'gold', 'gold').add(s.scene), cx = X(1437), cy = Y(672), HD = chain([V(cx, cy), V(cx, cy + 0.98)], false, { width: 2.2, halo: 14, tint: 'gold', order: 7, depth: false }), hub = V(cx, cy); s.add(HD.mesh); const HG = new THREE.Group(); HG.position.copy(hub); HD.mesh.position.copy(hub).negate(); HG.add(HD.mesh); s.add(HG);
			// an open hand, drawn once round the tablet
			const HAND = new THREE.Group(), hand = line(HAND, palm(), null, { width: 1.9, halo: 10, waves: 1.6 }, 1100); s.add(HAND);
			// somebody has marked the homework
			const tick = bent(s, [V(X(1742), Y(785)), V(X(1772), Y(822)), V(X(1836), Y(722))], 'gold', { width: 3.4, halo: 18, order: 7, depth: false });
			// the long way: one light for every hundred years
			const x0 = -1.36, x1 = 1.98, yL = 0.2, way = line(s, straight(V(x0, yL), V(x1, yL)), null, { width: 1.6, halo: 13, waves: 1.2 }), cent = new Beads(12, 0.05, 'gold', 'gold').add(s.scene), tx = s.word('more than a thousand years', { x: 1016, y: 412, s: 54, it: true, in: th0 + 0.3 }), wh = s.word('around 1700 BC', { x: 0, y: 0, s: 46, c: '#c9a869', in: pe + 1.3 }); void tx;
			await who(s, 'pythagoras', { x: 1590, y: 470, w: 430, size: 56, in: py - 0.5 });
			const LA = laurel(1.26), fi = w("he just wasn't first"); s.add(LA.g); const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), rz = new THREE.Quaternion(), p0 = V(-1.76, 0.02), v = V(), sc = V(), wp = V(), wq = new THREE.Quaternion(), lit = T.lit;
			s.on((t) => {
				s.orbit(0, 0, 14); const m = seg(t, hi - 0.15, hi + 2.5), lf = seg(t, al - 0.5, al + 1.7), far = seg(t, pe - 0.1, pe + 1.9);
				/* the tablet: first in the middle and close, then on the left, at last small and far away in time */ T.g.position.set(lerp(lerp(0, -1.98, lf), -3.12, far), lerp(lerp(-0.02, 0, lf), 0.2, far), 0); const pm = seg(t, fit - 0.75, fit + 0.75) * (1 - seg(t, ds - 1.45, ds + 0.15)), z = lerp(lerp(lerp(lerp(2.28, 2.36, seg(t, hi, al)), 0.98, pm), 2.3, lf), 0.95, far); T.g.position.y -= 0.78 * pm; T.g.scale.setScalar(z); T.g.rotation.set(-0.30 + 0.05 * Math.sin(0.31 * (t - hi)), 0.10 * Math.sin(0.27 * (t - hi)) + 0.1 * lf, 0.015 * Math.sin(0.2 * t));
				const rise = seg(t, hi + 0.35, hi + 3); T.at(t, s.cam, { k: seg(t, hi + 0.2, hi + 1.7), light: rise * (1 - 0.42 * seg(t, al - 0.4, al + 0.6) * (1 - seg(t, get + 0.8, get + 2.2))), el: lerp(0.24, 0.42, rise), az: lerp(2.75, 2.4, rise) });
				/* the square of light on its way */ T.g.matrixWorld.decompose(wp, wq, sc); const side = DIAG * Math.SQRT2 * z; rz.setFromAxisAngle(v.set(0, 0, 1), -Math.PI / 4); q1.copy(wq).multiply(rz); q0.identity(); const lift = v.set(0, 0, 0.318 * z).applyQuaternion(wq).add(wp); L.position.copy(p0).lerp(lift, m); L.position.z += 0.7 * Math.sin(Math.PI * m); L.quaternion.copy(q0).slerp(q1, m); L.scale.setScalar(lerp(3.1, side, m)); L.updateMatrixWorld(true);
				const on = 1 - seg(t, hi + 2.7, hi + 4.1); S.at(t, on * 1.05, seg(t, s.a + 0.35, ev + 0.6)); D.trace(t, seg(t, ho + 0.2, ho + 2.2), on * 1.1);
				const a = s.px(L.localToWorld(v.set(0, -0.5, 0))), b = s.px(L.localToWorld(v.set(-0.5, 0, 0))), c = s.px(L.localToWorld(v.set(0, 0, 0))); one[0].q.x = a[0]; one[0].q.y = a[1] + 62; one[1].q.x = b[0] - 50; one[1].q.y = b[1]; rt.q.x = c[0] - 62; rt.q.y = c[1] - 58;
				/* the hand lies under the tablet and comes and goes with it */ HAND.position.copy(T.g.position); HAND.quaternion.copy(T.g.quaternion); HAND.scale.setScalar(z); hand.at(t, seg(t, fit - 0.1, fit + 2.0), 1.15 * (1 - seg(t, ds - 1.0, ds - 0.1)));
				/* the clock */ const kc = seg(t, six - 0.1, six + 0.9) * (1 - seg(t, th - 1.15, th - 0.45)), go = clamp((t - six - 0.9) / (th - 1.1 - six - 0.9)), q9 = go * go * (3 - 2 * go); HG.rotation.z = -TAU * q9; HD.at(t, kc * 0.95, 1); HD.mesh.visible = kc > 0.003; for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, big = i % 5 ? 0.62 : 1, on9 = i === 0 ? 1 : clamp((q9 * 60 - i) * 1.2 + 0.6); ring.set(i, wp.set(cx + 1.24 * Math.sin(a), cy + 1.24 * Math.cos(a), 0), kc * big * lerp(0.62, 1.12, on9), lerp(0.35, 1, on9)); }
				/* what glows in the clay */ const glow = (a: number, b = 0.45) => seg(t, a - 0.12, a + b), off = 1 - seg(t, get + 1.2, get + 2.4), q = 1 - seg(t, al - 0.2, al + 0.8); lit[6] = 0.8 * Math.max(seg(t, hi + 2.2, hi + 3.2) * (1 - seg(t, hi + 3.6, hi + 5)), glow(ds + 0.2, 0.8) * q); lit[7] = 0.8 * glow(di, 0.8) * q; N.forEach((n, i) => { const k = [th, tw, so, so + 0.45][i]; lit[i] = glow(n) * (0.62 + 0.38 * Math.max(1 - seg(t, n + 0.9, n + 1.7), seg(t, k - 0.1, k + 0.3) * (1 - seg(t, k + 0.8, k + 1.6)))) * off; SG[i].k(seg(t, n, n + 0.6) * (1 - seg(t, pe - 0.1, pe + 0.6))); });
				tick.at(t, seg(t, hw + 0.7, hw + 1.5), 1.2 * (1 - seg(t, pe - 0.1, pe + 0.6)));
				const e = s.px(V(T.g.position.x, T.g.position.y - 1.27)); wh.q.x = e[0]; wh.q.y = e[1] + 74; LA.g.position.copy(T.g.position); LA.at(t, seg(t, fi - 0.5, fi + 1.7)); const g = seg(t, th0 - 0.7, py + 0.1); way.at(t, g, g > 0.002 ? 1 : 0); way.mesh.visible = g > 0.002; for (let i = 0; i < 12; i++) { const x = (i + 0.0) / 11, k = seg(g, x * 0.98 + 0.004, x * 0.94 + 0.06); cent.set(i, wp.set(lerp(x0, x1, x), yL, 0.01), k * (0.94 + 0.06 * Math.sin(1.7 * t + i)), 1); }
			});
		}
	}
};
void key; void clamp;
