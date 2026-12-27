// the loop that bounds when it is taken twice, and the way round that comes back reversed
import { THREE, type Shot, words, seg, lin, lerp, key, dim, grow, clamp, TAU } from './eng';
import { glassMesh, setGlassFade } from '$lib/three/materials';
import { Net, Patch, bottle, geoOf, wire } from './kit';
const w = words('torsion'), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), K = bottle(0.98);
/** a point of the bottle; past the end of u the way round is reversed: (u + 1, v) = (u, 1/2 - v) */
const at = (u: number, v: number, o: THREE.Vector3) => { const n = Math.floor(u); u -= n; if (n & 1) v = 0.5 - v; K(u, ((v % 1) + 1) % 1, o); return o; };
const U0 = 0.32;
const skin = () => glassMesh(geoOf(K, 300, 100), { film: 1.15, grid: [36, 12], gridStrength: 0.2, hue: 0.06 });
export const shots: Record<string, Shot> = {
	klein: {
		a: w('sometimes the algebra') - 0.6, b: w('with loops it can') + 0.3,
		make(s) {
			const lo = w("there's a loop on it"), isnt = w("that isn't the boundary"), tw = w('that same loop twice'), now = w('and now it is'), so = w('so twice the loop'), bu = w('but the loop itself'), can = w("that can't happen");
			const G = s.add(new THREE.Group()), B = skin(); G.add(B); const c = wire((x, o) => at(U0, x, o), 'rose', 0.026, { flow: 0.42 }), c2 = wire((x, o) => at(U0 + 0.016, x, o), 'rose', 0.024, { flow: 0.42 }); G.add(c, c2); for (const l of [c, c2]) l.traverse((q: any) => { if (q.material) q.material.transparent = true; }); // drawn after the patch, so that nothing ever covers them
			const P = new Patch(150, 64, 'teal', 0.62); G.add(P.mesh); const fr = new Net([[0, 0, 0, 1, -1e9, 1]], () => {}, 90, { color: 'gold', width: 5.5 }); G.add(fr.lines.obj);
			s.cue(lo + 0.2, 'pen', { d: 1.6 }); s.cue(tw - 0.2, 'pen', { d: 1.4 }); s.cue(now + 0.4, 'fill', { v: 0, d: 5 }); s.cue(so + 0.6, 'note', { v: 2 }); s.cue(bu + 0.4, 'note', { v: -1 });
			s.tex('2\\,\\hole{c}\\;\\sim\\;0', { x: 1330, y: 440, s: 116, in: so + 0.4 }); s.tex('\\hole{c}\\;\\not\\sim\\;0', { x: 1330, y: 610, s: 116, in: bu + 0.3 }); void isnt; void can;
			const ord = s.tex('2\\,x=0\\;\\Longrightarrow\\;x=0', { x: 1330, y: 850, s: 58, c: 'var(--dim)', in: can + 0.3 }); void ord;
			s.on((t) => { const mv = seg(t, tw - 1.2, tw + 1.6); G.position.set(-1.75 * mv, -0.04, 0); G.scale.setScalar(0.92); G.rotation.set(0.12, key(t, [[s.a, -1.1], [lo, -0.55], [tw, -0.3], [s.b, 0.42]]), 0); setGlassFade(B, seg(t, s.a - 0.2, s.a + 1)); grow(c, seg(t, lo + 0.2, lo + 1.9)); grow(c2, seg(t, tw - 0.2, tw + 1.2));
				const q = key(t, [[now + 0.4, 0], [now + 5.6, 1]]); P.k = q > 0 ? 0.95 : 0; if (q > 0) P.put((a, b, o) => at(U0 + 0.012 + (0.988 * a) * q, b, o)); fr.P = (_u, v, o) => at(U0 + 0.012 + 0.988 * q, v, o); fr.at(t); fr.lines.mat.opacity = q > 0 && q < 1 ? clamp(q * 20) * clamp((1 - q) * 12) : 0;
				s.orbit(0, 0, 10.6, [0, 0.05, 0]); });
		}
	},
	clock: {
		a: w('with loops it can') - 0.5, b: w('which way is clockwise', true) + 2.2,
		make(s) {
			const alg = w('the algebra finds it'), su = w('on this surface'), cw = w('which way is clockwise'), no = w('nobody can say');
			const G = s.add(new THREE.Group()), B = skin(); G.add(B); s.tex('H_1(K)=\\Z\\oplus\\hole{\\Z/2}', { x: 1390, y: 540, s: 100, in: [alg + 0.2, 1.4], how: 'write' }); s.cue(alg + 0.4, 'note', { v: 0 }); s.cue(alg + 1.2, 'note', { v: 3 }); s.cue(su, 'glide', { d: 6 }); s.cue(cw + 0.9, 'note', { v: -3 });
			// a little circle with a sense of turning, carried once along the bottle
			const V = 0.25, A = 0.13, du = V3(), dv = V3(), p = V3(), e = 1e-3, circ = (u: number, rad: number, x: number, o: THREE.Vector3) => { at(u + e, V, du); at(u - e, V, p); du.sub(p).divideScalar(2 * e); at(u, V + e, dv); at(u, V - e, p); dv.sub(p).divideScalar(2 * e); rad *= Math.min(1, (0.8 * dv.length()) / TAU / 0.27); return at(u + (rad / du.length()) * Math.cos(TAU * x), V + (rad / dv.length()) * Math.sin(TAU * x), o); };
			const mk = (c: any, op: number) => { const n = new Net([[0, 0, 1, 0, -1e9, 1]], () => {}, 56, { color: c, width: 6.5, opacity: op }), tips = [0, 1].map(() => new Net([[0, 0, 1, 0, -1e9, 1], [0, 1, 1, 1, -1e9, 1]], () => {}, 1, { color: c, width: 6.5, opacity: op })); [n, ...tips].forEach((q) => { G.add(q.lines.obj); q.lines.obj.renderOrder = 9; }); return { set: (u: number, rad: number, ph: number, o: number) => { n.P = (x, _y, q) => circ(u, rad, x, q); n.at(0); n.lines.mat.opacity = op * o; tips.forEach((T, i) => { const x0 = ph + i / 2; T.P = (x, y, q) => circ(u, rad * (x ? (y ? 1.3 : 0.7) : 1), x0 - (x ? 0.07 : 0), q); T.at(0); T.lines.mat.opacity = op * o; }); } }; };
			const home = mk('violet', 0.95), walk = mk('gold', 1);
			s.on((t) => { G.position.set(-1.75, -0.04, 0); G.scale.setScalar(0.92); G.rotation.set(0.12, key(t, [[s.a, 0.42], [su, 0.3], [s.b, -0.25]]), 0); const q = key(t, [[su - 0.2, 0], [cw + 1.0, 1]]), sp = 0.12 * (t - s.a), o = seg(t, su - 1.4, su - 0.5); home.set(A, 0.27, sp, o * (0.35 + 0.65 * seg(t, cw + 0.8, cw + 1.6))); walk.set(A + q, 0.27 + 0.10 * seg(t, cw + 0.6, cw + 1.6), sp, o); s.orbit(0, 0, 10.6, [0, 0.05, 0]); }); void no;
		}
	}
};
void lin; void lerp; void dim;
