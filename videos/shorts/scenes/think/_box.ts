// a letter is a box that nobody has looked into
import { type Shot, words, turnsOf, seg, win, lerp, key, row } from '../v1/eng';
import { V, box, bean, toned, pin } from '../v2/parts';
import { Thread } from '../v1/thread';
const w = words('letter');
export const shots: Record<string, Shot> = {
	// 16 · think of a number
	think: {
		a: w('now think of a number') - 0.6, b: w('but it works for everyone') - 0.35,
		make(s) {
			const T = [turnsOf('letter')[1].a, w('double the result'), turnsOf('letter')[3].a, w('halve what you have'), w('and take away the number'), w("you've got one")], B = s.add(box(1.9)), X = [588, 774, 960, 1146, 1332];
			s.tex(row(92, [[X[0], '\\p{a}{+3}'], [X[1], '\\p{b}{\\cdot\\,2}'], [X[2], '\\p{c}{-4}'], [X[3], '\\p{d}{\\div 2}'], [X[4], '\\p{e}{-\\;?}']]), { x: (X[0] + X[4]) / 2, y: 900, s: 92, in: s.a + 0.2, parts: { a: T[0], b: T[1], c: T[2], d: T[3], e: T[4] } });
			const one = s.tex('1', { x: 960, y: 640, s: 300, c: 'var(--gold)', in: T[5] - 0.1 });
			s.on((t) => { s.orbit(0, 13, 13, [0, 0, 0], [0, -110]); const o = seg(t, s.a + 0.1, s.a + 1.1) * (1 - seg(t, T[5] - 0.6, T[5] - 0.1)); B.fade(o); B.rotation.y = -0.6 + 0.12 * (t - s.a); B.position.y = 0.04 * Math.sin(0.9 * t); one.q.y = 640 + 7 * Math.sin(0.9 * t); });
		}
	},
	// 17 · whatever goes in, one comes out
	everyone: {
		a: w('but it works for everyone') - 0.55, b: w('put your number in a box') - 0.2,
		make(s) {
			const all = w('but it works for everyone'), sev = w('for seven'), hf = w('for minus a half'), th = w('for a number with a thousand'), S = ['12', '-3', '1000', '7', '-\\tfrac12', '\\sqrt2', '\\tfrac{22}{7}', '-86', '100\\cdots07'], A = S.map((q, i) => ({ y: (4 - i) * 0.80, i, it: s.tex(q, { x: 0, y: 0, s: 56, a: 'r', in: [i === 3 ? sev : i === 4 ? hf : i === 8 ? th : all + 0.12 * i, 0.7] }) })), one = s.tex('1', { x: 1452, y: 540, s: 230, c: 'var(--gold)', in: all + 1.6 });
			const TT = A.map(({ y, i }) => { const h = new Thread(120, { width: 1.5, halo: 12, waves: 0.8, phase: 0.31 * i, hue: 0.11 * i }); h.lay((x, o) => { const e = x * x * (3 - 2 * x); o.set(lerp(-1.5, 2.2, x), y * (1 - e) + 0.02 * y * e, 0); }); s.add(h.mesh); return h; }); void one;
			s.on((t) => { s.orbit(0, 0, 14); A.forEach(({ y, i, it }) => { const p = s.px(V(-1.72, y, 0)); it.q.x = p[0]; it.q.y = p[1]; const t0 = (i === 3 ? sev : i === 4 ? hf : i === 8 ? th : all + 0.12 * i) + 0.4; TT[i].at(t, seg(t, t0, t0 + 1.5), 1.25); }); });
		}
	},
	// 18 · the box and the pebbles do the same steps, and the lid stays on
	boxes: {
		a: w('put your number in a box') - 0.4, b: w("that's all a letter is") - 0.2,
		make(s) {
			const lid = w('and close the lid'), ad = w('add three and'), db = w('double it'), sb = w('take away four two boxes'), hv = w('halve it'), tk = w('and now take away the box'), B = [box(1.35), box(1.35, { order: 2.2 })], P = Array.from({ length: 6 }, () => bean(0.19)), y1 = 1.02; B.forEach((b) => s.add(b)); P.forEach((p) => { s.add(p); });
			const back = w('we never opened the lid'), NN = ['7', '-3', '\\tfrac12'], F = NN.map((q, i) => s.tex(q, { x: 0, y: 0, s: 96, c: 'var(--gold)', in: [back + 0.7 + 0.85 * i, 0.3], ...(i < 2 ? { out: [back + 1.25 + 0.85 * i, 0.25] } : {}) /* the last one goes with the scene */ })), px = (k: number) => 0.62 + 0.86 * k;
			s.on((t) => { s.orbit(0, 9, 13, [0, 0, 0]); const two = seg(t, db + 0.1, db + 1.1), hh = seg(t, hv + 0.1, hv + 1.1), sp = two * (1 - hh), go = seg(t, tk + 0.2, tk + 3.0), on = seg(t, lid + 0.1, lid + 0.9), ctr = key(t, [[ad - 0.1, 0], [ad + 1, -1.7], [sb, -1.7], [sb + 1.2, -0.9]]);
				const bk = seg(t, back - 0.2, back + 1); B[0].fade(Math.max(1 - seg(go, 0.4, 1), bk)); const dn = seg(two, 0.42, 1) * (1 - seg(hh, 0, 0.5)) /* the second one comes from below, once there is room for it */; B[1].fade(dn); B[0].position.set(bk > 0 ? -1.5 + 0.5 * (bk - 1) : ctr - 2.2 * go, sp * y1, 0); F.forEach((f) => pin(s, f, B[0], B[0].front.clone())); B[1].position.set(ctr, -y1 - 0.42 * (1 - dn), 0); B[0].open(0.7 * (1 - on)); B.forEach((b) => (b.rotation.y = -0.42 + 0.05 * Math.sin(0.5 * t)));
				P.forEach((p, i) => { const k = i % 3, r = i < 3 ? 1 : -1, born = seg(t, ad + 0.3 + 0.18 * k, ad + 0.9 + 0.18 * k), gone = k > 0 ? seg(t, sb + 0.2 + 0.12 * k, sb + 1 + 0.12 * k) : 0, o = (r > 0 ? born : dn) * (1 - gone); p.position.set(lerp(ctr + 0.75 + px(k), 0, k === 0 && r > 0 ? go : 0) + (k === 0 && r > 0 ? 1.35 * bk : 0), (r > 0 ? sp * y1 : -y1 - 0.42 * (1 - dn)) - 0.12 * (1 - go) + 1.4 * gone, 0.1); p.fade(o); if (!i) { const al = seg(t, tk + 1.8, tk + 3.6) * (1 - seg(t, back - 0.4, back + 0.9)); p.scale.setScalar(1 + al * (0.5 + 0.07 * Math.sin(2.4 * t))); p.position.y += 0.1 * al * Math.sin(1.7 * (t - tk - 1.8)); } /* the one that is left: it grows a little, and breathes */ }); });
		}
	},
	// 19 · call it n
	name: {
		a: w("that's all a letter is") - 0.4, b: w('infinitely many checks', true) + 2.6,
		make(s) {
			const c = w('call it n'), f = w('and a few short lines'), B = s.add(box(2.3)), n = s.tex('n', { x: 0, y: 0, s: 170, c: 'var(--gold)', in: [c + 0.3, 1] }), T = [0, 1, 2, 3, 4, 5].map((i) => f + 0.1 + 0.5 * i), ops = ['', '+3', '\\cdot\\,2', '-4', '\\div2', '-n'], L = ['n', 'n+3', '2n+6', '2n+2', 'n+1', '1'];
			s.tex(`\\begin{array}{rl}${L.map((l, i) => `\\p{o${i}}{${ops[i] || '{}'}}\\hspace{.7em}&\\p{l${i}}{${l}}`).join('\\\\[.18em]')}\\end{array}`, { x: 1370, y: 540, s: 86, in: f - 0.2, parts: Object.fromEntries(L.flatMap((_, i) => [[`l${i}`, i === 5 ? { in: T[i] + 0.25, c: 'var(--gold)' } : T[i] + 0.2], ...(ops[i] ? [[`o${i}`, { in: T[i], c: 'var(--dim)' }]] : [])])) as any });
			s.on((t) => { const m = seg(t, c + 0.6, f); s.orbit(0, 11, 13, [0, 0, 0]); B.fade(seg(t, s.a, s.a + 0.9)); B.position.set(0 * m, 0.03 * Math.sin(0.9 * t), 0); B.rotation.y = -0.2 * m - 0.42 * (1 - m) + 0.03 * Math.sin(0.5 * t); pin(s, n, B, B.front.clone()); });
		}
	}
};
void win; void toned;
