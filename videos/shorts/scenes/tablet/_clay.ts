// the root of two, first in light, then in clay, and then the long way to Pythagoras
import { THREE, type Shot, words, V, seg, lerp, key, clamp, TAU, chain, bent, Beads, line, straight, who, GO, TE, VI, row, Wire, Panels, by } from '../v5/kit5';
import { tablet, sign, laurel, DIAG } from '../v5/clay';
import { picture } from '../v5/globe';
/** an open hand, engraved like the portraits of this book; 1 = the radius of the tablet, which lies in the middle of its palm and throws its shadow there */
async function openHand() { const H = 6.45, W = (H * 2) / 3, u: any = { T: { value: await picture('/v5/hand.webp') }, k: { value: 0 }, g: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(W, H).translate((0.5 - 0.522) * W, (0.533 - 0.5) * H, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: u, vertexShader: 'varying vec2 q,P; void main(){ q=uv; P=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D T; uniform float k,g; varying vec2 q,P; void main(){ vec4 c=texture2D(T,q); float up=smoothstep(q.y-.12,q.y+.12,g*1.3-.14), r=length((P-vec2(.09,-.13))/1.02), sh=smoothstep(.86,1.42,r); vec3 C=c.rgb*mix(vec3(.50,.47,.50),vec3(.80,.74,.70),smoothstep(3.4,.8,length(P-vec2(-1.4,1.2)))); C*=mix(.16,1.,sh); gl_FragColor=vec4(C,c.a*k*up); }' })); m.renderOrder = -0.5; return { m, at: (g: number, k: number) => { u.g.value = g; u.k.value = k; m.visible = k > 0.003 && g > 0.002; } }; }
const w = words('clay'), PX = 181.5, TX = 2.63, TY = 4.42, LX = 2.63, X = (px: number) => (px - 960) / PX, Y = (px: number) => (540 - px) / PX;
export const shots: Record<string, Shot> = {
	// any triangle with a right angle has a long side now; but it is rarely a whole number
	rare: {
		a: w('so now we can find') - 0.4, b: w('take the simplest square') - 0.35,
		make(s) {
			const f0 = w('but it rarely comes'), G = s.add(new THREE.Group()), u = 0.62, D: [number, number, string][] = [[3, 4, '5'], [2, 3, '3.605\\ldots'], [1, 4, '4.123\\ldots']], T = [s.a, w('of any triangle like') + 0.25, f0 + 0.45];
			const W = new Wire([V(), V(), V()], [[0, 1], [1, 2], [2, 0]], { width: 2.3, halo: 14, tint: ['teal', 'gold', 'violet'], order: 3 }), R = new Wire([V(), V(), V()], [[0, 1], [1, 2]], { width: 1.5, halo: 8, tint: 'ivory', order: 3 }), P = new Panels([[0, 1, 2]], { tint: 'blue', mix: 0.4, op: 0.45, ed: 0.3, order: 1, write: false }); G.add(W.mesh, R.mesh, P.m);
			const at = (t: number, i: 0 | 1) => key(t, [[T[0], D[0][i]], [T[1], D[0][i]], [T[1] + 1.1, D[1][i]], [T[2], D[1][i]], [T[2] + 1.0, D[2][i]]]), v = V();
			const L = [0, 1].map((i) => D.map((d, j) => s.tex(`${d[i]}`, { x: 0, y: 0, s: 60, c: i ? TE : GO, in: [j ? T[j] + 0.55 : s.a + 0.6, 0.35], ...(j < 2 ? { out: [T[j + 1] + 0.05, 0.3] as [number, number] } : {}) })));
			s.tex(`\\begin{aligned}${D.map((d, j) => `\\p{r${j}}{\\sqrt{\\textcolor{${GO}}{${d[0]}}^2+\\textcolor{${TE}}{${d[1]}}^2}}&\\p{r${j}}{{}=\\textcolor{${VI}}{${d[2]}}}`).join('\\\\[.45em]')}\\end{aligned}`, { x: 1370, y: 540, s: 88, parts: Object.fromEntries(D.map((_, j) => [`r${j}`, { in: [j ? T[j] + 0.6 : s.a + 1.0, 0.7] }])) as any });
			s.on((t) => {
				s.orbit(lerp(-8, 6, seg(t, s.a - 2, s.b + 2)), lerp(7, 3, seg(t, s.a, s.b)), 13.4, [0, 0, 0], [-430, 6]); const a = at(t, 0), b = at(t, 1), k = seg(t, s.a, s.a + 0.8), Q = [V(-b / 2 * u, -a / 2 * u), V(b / 2 * u, -a / 2 * u), V(b / 2 * u, a / 2 * u)], r = 0.2; W.set(Q); W.at(t, 1.05 * k); R.set([V(Q[1].x - r, Q[1].y), V(Q[1].x - r, Q[1].y + r), V(Q[1].x, Q[1].y + r)]); R.at(t, 0.9 * k); P.put(Q).fade(0.75 * k); P.u.uTime.value = t; G.updateMatrixWorld(true);
				L[1].forEach((q) => by(s, q, v.copy(Q[0]).lerp(Q[1], 0.5), 0, 48)); L[0].forEach((q) => by(s, q, v.copy(Q[1]).lerp(Q[2], 0.5), 44, 0));
			});
		}
	},
	clay: {
		a: w('take the simplest square') - 0.4, b: words('stairs')('but wait') - 0.35,
		async make(s) {
			const st = w('take the simplest square'), ev = w('one long and one wide'), ho = w('so from corner to corner'), sq = w('one squared plus one squared'), is2 = w('is two so'), ro = w('the root of two and its'), dg = w('and its digits go on'), hi = w('this clay tablet from'), fit = w('it fits in the palm'), ds = w('it shows a square'), di = w('with its two diagonals'), al = w('and along one of them'), N = [w('one twenty four fifty'), w('twenty four fifty'), w('fifty one ten'), w('ten')], six = w('they counted in sixties'), th = w("so that's one plus"), tw = w('plus twenty four sixtieths'), so = w('and so on'), get = w('and you get one point'), ri = w("it's off by less"), hw = w('it was probably a'), pe = w('so the theorem of pythagoras'), th0 = w('more than a thousand years'), py = w('pythagoras was born');
			const T = await tablet(); s.add(T.g);
			/* the square of light has a pose of its own; at the end of its way it is the square on the clay */
			const L = new THREE.Group(), P4 = [V(-0.5, -0.5), V(0.5, -0.5), V(0.5, 0.5), V(-0.5, 0.5)], S = chain(P4, true, { width: 2.1, halo: 14, tint: ['gold', 'teal', 'gold', 'teal'], order: 7, depth: false }), D = chain([P4[0], P4[2]], false, { width: 2.3, halo: 16, tint: 'rose', order: 7.1, depth: false }); L.add(S.mesh, D.mesh); s.add(L);
			const one = [s.tex(`\\textcolor{${GO}}{1}`, { x: 0, y: 0, s: 76, in: ev, out: [hi - 0.35, 0.6] }), s.tex(`\\textcolor{${TE}}{1}`, { x: 0, y: 0, s: 76, in: ev + 0.35, out: [hi - 0.35, 0.6] })], rt = s.tex('\\sqrt2', { x: 0, y: 0, s: 82, c: 'var(--rose)', in: ro + 0.1, out: [hi - 0.35, 0.6] });
			s.tex(`\\p{a}{\\textcolor{${GO}}{1}^2+\\textcolor{${TE}}{1}^2}\\p{b}{{}=2}`, { x: 1437, y: 560, s: 150, parts: { a: sq, b: is2 }, out: [hi - 0.35, 0.6] });
			// the four numbers: the sign, as it stands in the clay, and under it what it says
			const XN = [1052, 1290, 1572, 1822], SG = XN.map((x, i) => { const m = sign(i, 0.78); m.position.set(X(x), Y(165), 0); s.add(m); return m; }); s.tex(row(100, XN.map((x, i) => [x, `\\p{n${i}}{${[1, 24, 51, 10][i]}}`])), { x: (XN[0] + XN[3]) / 2, y: 290, s: 100, c: 'var(--gold)', parts: Object.fromEntries(N.map((t, i) => [`n${i}`, t + 0.05])), out: [pe - 0.1, 0.7] });
			s.tex('\\p{a}{1}\\p{b}{{}+\\frac{24}{60}}\\p{c}{{}+\\frac{51}{60^2}}\\p{d}{{}+\\frac{10}{60^3}}', { x: 1000, y: 484, s: 104, a: 'l', parts: { a: th, b: tw, c: so, d: so + 0.45 }, out: [pe - 0.1, 0.7] });
			const G = '\\p{g}{1.41421}\\,\\textcolor{#8f9bbd}{', two = [s.tex(`\\phantom{\\sqrt2}\\,=\\,${G}296\\ldots}`, { x: 1000, y: 674, s: 100, a: 'l', in: get - 0.15, how: 'write', tint: { g: ['var(--gold)', ri + 0.2] }, out: [pe - 0.1, 0.7] }), s.tex(`\\sqrt2\\,=\\,${G}356\\ldots}`, { x: 1000, y: 794, s: 100, a: 'l', in: ri - 0.1, how: 'write', tint: { g: ['var(--gold)', ri + 0.2] }, out: [pe - 0.1, 0.7] })]; void two;
			// sixty, as on every clock: one light after the other, once round
			const ring = new Beads(60, 0.036, 'gold', 'gold').add(s.scene), cx = X(1437), cy = Y(608), HD = chain([V(cx, cy), V(cx, cy + 0.98)], false, { width: 2.2, halo: 14, tint: 'gold', order: 7, depth: false }), hub = V(cx, cy); s.add(HD.mesh); const HG = new THREE.Group(); HG.position.copy(hub); HD.mesh.position.copy(hub).negate(); HG.add(HD.mesh); s.add(HG);
			// an open hand, drawn once round the tablet
			const HAND = await openHand(); s.add(HAND.m);
			// somebody has marked the homework
			const tick = bent(s, [V(X(1822), Y(-150)), V(X(1852), Y(-110)), V(X(1912), Y(-212))], 'gold', { width: 3.4, halo: 18, order: 7, depth: false });
			// the long way: one light for every hundred years
			const x0 = -1.36, x1 = 1.80, yL = 0.2, way = line(s, straight(V(LX, 3.86), V(LX, 1.94)), null, { width: 1.6, halo: 13, waves: 1.2 }), cent = new Beads(12, 0.05, 'gold', 'gold').add(s.scene), tx = s.word('more than a<br>thousand years', { x: 1700, y: 92, s: 62, it: true, in: th0 + 0.3 }), wh = s.word('around 1700 BC', { x: 0, y: 0, s: 44, c: '#c9a869', in: pe + 1.3 }); void tx;
			const PY = await who(s, 'pythagoras', { x: 1437, y: 428, w: 380, size: 62, in: py - 0.5 }); PY[1].q.y += 78; PY[2].q.y += 100;
			const LA = laurel(1.12), fi = w('he still got his name') + 0.3; s.add(LA.g); const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), rz = new THREE.Quaternion(), p0 = V(TX, TY), v = V(), sc = V(), wp = V(), wq = new THREE.Quaternion(), lit = T.lit;
			s.on((t) => {
				s.orbit(0, 0, 14); const m = seg(t, hi - 0.45, hi + 1.45), lf = seg(t, al - 0.5, al + 1.7), far = seg(t, pe - 0.1, pe + 1.9);
				/* the tablet: first in the middle and close, then on the left, at last small and far away in time */ T.g.position.set(TX, lerp(TY, 5.2, far), 0); const pm = seg(t, fit - 0.75, fit + 0.75) * (1 - seg(t, ds - 1.45, ds + 0.15)), z = lerp(lerp(lerp(lerp(2.28, 2.36, seg(t, hi, al)), 0.98, pm), 1.98, lf), 0.95, far); T.g.position.y -= 0.78 * pm; T.g.scale.setScalar(z); T.g.rotation.set(-0.30 + 0.05 * Math.sin(0.31 * (t - hi)), 0.10 * Math.sin(0.27 * (t - hi)) + 0.1 * lf, 0.015 * Math.sin(0.2 * t));
				const rise = seg(t, hi + 0.35, hi + 3); T.at(t, s.cam, { k: seg(t, hi + 0.85, hi + 2.3), light: rise * (1 - 0.42 * seg(t, al - 0.4, al + 0.6) * (1 - seg(t, get + 0.8, get + 2.2))), el: lerp(0.24, 0.42, rise), az: lerp(2.75, 2.4, rise) });
				/* the square of light on its way */ T.g.matrixWorld.decompose(wp, wq, sc); const side = DIAG * Math.SQRT2 * z; rz.setFromAxisAngle(v.set(0, 0, 1), -Math.PI / 4); q1.copy(wq).multiply(rz); q0.identity(); const lift = v.set(0, 0, 0.318 * z).applyQuaternion(wq).add(wp); L.position.copy(p0).lerp(lift, m); L.position.z += 0.7 * Math.sin(Math.PI * m); L.quaternion.copy(q0).slerp(q1, m); L.scale.setScalar(lerp(3.5, side, m)); L.updateMatrixWorld(true);
				const on = 1 - seg(t, hi + 2.7, hi + 4.1); S.at(t, on * 1.05, seg(t, s.a + 0.35, ev + 0.6)); D.trace(t, seg(t, ho + 0.2, ho + 2.2), on * 1.1);
				const a = s.px(L.localToWorld(v.set(0, -0.5, 0))), b = s.px(L.localToWorld(v.set(-0.5, 0, 0))), c = s.px(L.localToWorld(v.set(0, 0, 0))); one[0].q.x = a[0]; one[0].q.y = a[1] + 62; one[1].q.x = b[0] - 50; one[1].q.y = b[1]; rt.q.x = c[0] - 62; rt.q.y = c[1] - 58;
				/* the hand lies under the tablet and comes and goes with it */ HAND.m.position.copy(T.g.position); HAND.m.position.z = -0.25; HAND.m.scale.setScalar(z * 1.02); HAND.at(seg(t, fit - 0.35, fit + 1.5), 1 - seg(t, ds - 1.35, ds - 0.45));
				/* the clock */ const kc = seg(t, six - 0.1, six + 0.9) * (1 - seg(t, th - 1.15, th - 0.45)), go = clamp((t - six - 0.9) / (th - 1.1 - six - 0.9)), q9 = go * go * (3 - 2 * go); HG.rotation.z = -TAU * q9; HD.at(t, kc * 0.95, 1); HD.mesh.visible = kc > 0.003; for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, big = i % 5 ? 0.62 : 1, on9 = i === 0 ? 1 : clamp((q9 * 60 - i) * 1.2 + 0.6); ring.set(i, wp.set(cx + 1.24 * Math.sin(a), cy + 1.24 * Math.cos(a), 0), kc * big * lerp(0.62, 1.12, on9), lerp(0.35, 1, on9)); }
				/* what glows in the clay */ const glow = (a: number, b = 0.45) => seg(t, a - 0.12, a + b), off = 1 - seg(t, get + 1.2, get + 2.4), q = 1 - seg(t, al - 0.2, al + 0.8); lit[6] = 0.8 * Math.max(seg(t, hi + 2.2, hi + 3.2) * (1 - seg(t, hi + 3.6, hi + 5)), glow(ds + 0.2, 0.8) * q); lit[7] = 0.8 * glow(di, 0.8) * q; N.forEach((n, i) => { const k = [th, tw, so, so + 0.45][i]; lit[i] = glow(n) * (0.62 + 0.38 * Math.max(1 - seg(t, n + 0.9, n + 1.7), seg(t, k - 0.1, k + 0.3) * (1 - seg(t, k + 0.8, k + 1.6)))) * off; SG[i].k(seg(t, n, n + 0.6) * (1 - seg(t, pe - 0.1, pe + 0.6))); });
				tick.at(t, seg(t, hw + 0.7, hw + 1.5), 1.2 * (1 - seg(t, pe - 0.1, pe + 0.6)));
				const e = s.px(V(T.g.position.x, T.g.position.y - 1.27)); wh.q.x = e[0] + 312; wh.q.y = e[1] - 190; LA.g.position.set(X(1437), Y(436), 0); LA.at(t, seg(t, fi - 0.5, fi + 1.7)); const g = seg(t, th0 - 0.7, py + 0.1); way.at(t, g, g > 0.002 ? 1 : 0); way.mesh.visible = g > 0.002; for (let i = 0; i < 12; i++) { const x = (i + 0.0) / 11, k = seg(g, x * 0.98 + 0.004, x * 0.94 + 0.06); cent.set(i, wp.set(LX, lerp(3.86, 1.94, x), 0.01), k * (0.94 + 0.06 * Math.sin(1.7 * t + i)), 1); }
			});
		}
	}
};
void key; void clamp;
