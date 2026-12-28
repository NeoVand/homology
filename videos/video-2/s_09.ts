// an equation is a balance
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { V, box, bean, block, pin, toned } from './parts';
import { Thread } from '../v1/thread';
const w = words('balance');
export const shots: Record<string, Shot> = {
	// 25 · three boxes and two pebbles weigh as much as one box and eight pebbles
	balance: {
		a: w('a letter can also') - 0.6, b: w('is eleven too', true) + 2.4,
		make(s) {
			const L0 = w('three boxes'), R0 = w('one box and eight'), t2 = w('take two pebbles from'), t1 = w('take one box from'), now = w('now two boxes'), one = w('so one box holds'), chk = w('three times three plus two'), X = 3.0, H = 1.55, G = new THREE.Group(); s.add(G);
			const post = block(0.16, 3.7, 0.16, { r: 0.07 }), foot = block(1.9, 0.16, 0.8, { r: 0.07 }), beam = block(2 * X + 0.3, 0.1, 0.12, { tint: 'gold', r: 0.045, mix: 0.9 }), hub = block(0.42, 0.42, 0.3, { round: true, tint: 'gold', r: 0.05 }); post.position.set(0, -0.35, -0.25); foot.position.set(0, -2.2, -0.25); s.add(post); s.add(foot); beam.position.y = 0; hub.position.set(0, H, 0.05); s.add(hub);
			const B = new THREE.Group(); B.add(beam); B.position.y = H; s.add(B); type It = { o: any; side: number; p: THREE.Vector3; kind: 'b' | 'p'; go: number | null; n?: any; born: number };
			const pans = [-1, 1].map((q) => { const P = new THREE.Group(), pl = block(3.1, 3.1, 0.13, { round: true, r: 0.05, op: 0.8 }); pl.rotation.x = -Math.PI / 2; P.add(pl); s.add(P); const th = [0, 1, 2].map((k) => { const h = toned(new Thread(40, { width: 1.1, halo: 8 }), 'gold'); s.add(h.mesh); h.mesh.renderOrder = 2.2; /* after the pan and before the boxes, so that a fading box never cuts them */ return { h, a: [0, Math.PI, -Math.PI / 2][k] }; /* one on either side and one at the back: none of them hangs in front of what lies on the pan */ }); return { q, P, th }; }), I: It[] = [];
			const bx = (side: number, x: number, z: number, go: number | null, born: number) => { const o = box(0.56, { order: 2.4 + 0.02 * z }); s.add(o); I.push({ o, side, p: V(x, 0.37, z), kind: 'b', go, n: s.tex('x', { x: 0, y: 0, s: 44, c: 'var(--gold)' }), born }); }, pb = (side: number, x: number, z: number, go: number | null, born: number) => { const o = bean(0.125, 'gold', 2.4 + 0.02 * z); s.add(o); I.push({ o, side, p: V(x, 0.21, z), kind: 'p', go, born }); };
			[-0.76, 0, 0.76].forEach((x, i) => bx(-1, x, -0.3, i === 2 ? t1 + 0.6 : i === 1 ? one + 0.1 : null, L0 + 0.2 * i)); [-0.2, 0.2].forEach((x, i) => pb(-1, x, 0.72, t2 + 0.6, L0 + 1 + 0.1 * i)); bx(1, -0.6, -0.2, t1 + 0.6, R0); for (let i = 0; i < 8; i++) pb(1, 0.02 + 0.31 * (i % 4), i < 4 ? 0.0 : 0.42, i > 5 ? t2 + 0.6 : i > 2 ? one + 0.1 : null, R0 + 0.5 + 0.08 * i);
			const F = (q: string, a: number, b?: number) => s.tex(q, { x: 960, y: 975, s: 112, in: a, out: b }); F('3x+2\\;=\\;x+8', w('how many pebbles') - 0.3, t2 - 0.2); F('3x\\;=\\;x+6', t2 + 0.7, t1 - 0.3); F('2x\\;=\\;6', t1 + 0.7, one - 0.4); F('x\\;=\\;3', one + 0.1, chk - 0.5); s.tex('3\\cdot3+2=11=3+8', { x: 960, y: 975, s: 112, in: chk });
			s.on((t) => { s.orbit(0.8 * Math.sin(0.35 * t), 11, 14.6, [0, 0, 0], [0, -48]); const a = 0.0025 * Math.sin(0.8 * t); B.rotation.z = a; const v = V();
				pans.forEach(({ q, P, th }) => { const ex = q * X * Math.cos(a), ey = H + q * X * Math.sin(a); P.position.set(ex, ey - 2.5, 0); th.forEach(({ h, a: b }) => { v.set(ex + 1.47 * Math.cos(b), ey - 2.44, 1.47 * Math.sin(b)); const z = v.clone(); h.lay((x, o) => o.set(lerp(ex, z.x, x), lerp(ey, z.y, x), lerp(0, z.z, x))); h.at(t, 1, 0.8); }); });
				I.forEach((i) => { const P = pans[i.side < 0 ? 0 : 1].P.position, g0 = i.go === null ? 0 : seg(t, i.go, i.go + 1.4), bk = i.go === null ? 0 : seg(t, chk - 0.2, chk + 0.9), g = g0 * (1 - bk), o = seg(t, i.born, i.born + 0.7) * (bk > 0 ? bk : 1 - seg(g, 0.55, 1)); i.o.position.set(P.x + i.p.x + (bk > 0 ? 0 : i.side * 0.5 * g), P.y + i.p.y + 0.9 * (1 - seg(t, i.born, i.born + 0.8)) + (bk > 0 ? 0.5 * (1 - bk) : 1.6 * g), i.p.z); i.o.fade(o); if (i.n) { i.o.rotation.y = -0.28; i.n.o = o; pin(s, i.n, i.o, i.o.front.clone(), 0, -2); } }); });
		}
	}
};
