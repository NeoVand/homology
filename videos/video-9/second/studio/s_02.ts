// Königsberg, 1735: the city, the seven bridges, the riddle, a walk that gets stuck
import { THREE, type Shot, words, seg, win, lerp, clamp } from './kit';
import { city } from './city'; import { lens } from './lens'; import { real } from './real'; import { people } from './people';
import { walk, Trace, spark, glide, dolly } from './walk';
const w = words('bridges'), A0 = w('this is königsberg') - 1.1;
const B = { this_: w('this is königsberg'), river: w('a river runs'), isl: w('there are two islands'), seven: w('seven bridges connect'), banks: w('two banks'), sun: w('and on sundays'), can: w('can you cross every'), begin: w('you can begin wherever'), only: w('only you'), leave: w("you mustn't leave"), go: w("so let's go"), o1: w('over this one and over') , back: w('back here'), across: w('and across'), around: w('around there'), again: w('back again'), stuck: w("and now you're stuck"), still: w("there's still one bridge"), cant: w("you can't get to it"), try_: w('try it again'), same: w("it's the same again") };
const END = w('if you write down every') - 0.9;
/** light of the evening over the model */
export const evening = (s: any, R: ReturnType<typeof real>) => { R.key.intensity = 3.9; R.rim.intensity = 1.1; R.fill.intensity = 0.3; s.scene.environmentIntensity = 0.55; };
export const shots: Record<string, Shot> = {
	konig: { a: A0, b: END, async make(s) {
		const L = lens(s, { glow: 0.55 }), R = real(s), c = await city((o) => s.add(o), '1735'), P = await people(); evening(s, R);
		/* the walkers on Sunday */ const FOLK: [Parameters<typeof P.make>[0], string, string[], number, number][] = [['lena', 'K', ['Honig'], 0.0, 0.035], ['green', 'L', ['Honig'], 0.9, 0.04], ['hood', 'K', ['Honig', 'Holz'], -1.0, 0.03], ['old', 'L', ['Honig'], -0.45, 0.035], ['girl', 'K', ['Honig'], -0.55, -0.02], ['cape', 'L', ['Honig', 'Gruene'], -1.9, 0.045]], T0 = B.sun - 0.9;
		const F = FOLK.map(([who, a, b, off, side]) => { const q = P.make(who, 0.118), W = walk(c, a, b, { side }); s.add(q.g); return { q, W, off }; });
		/* the first walk: six bridges, then no way on */ const X1 = ['Kraemer', 'Gruene', 'Koettel', 'Schmiede', 'Holz', 'Honig'], W1 = walk(c, 'N', X1, { to: 'Honig' }), T1 = new Trace(W1, c, { r: 0.026 }), S1 = spark(0.46); s.add(T1.mesh, S1.o);
		const t1 = [B.o1 - 0.1, B.o1 + 1.65, B.back + 0.2, B.across + 0.1, B.around + 0.2, B.again + 0.15], K1: [number, number][] = [[B.go - 0.3, 0]]; W1.X.forEach((x, i) => { K1.push([t1[i], (x.a + x.b) / 2]); }); K1.push([B.stuck - 0.1, W1.X[5].b + 0.12]); const g1 = glide(K1);
		/* the second one, from the southern bank */ const X2 = ['Gruene', 'Kraemer', 'Schmiede', 'Koettel', 'Hohe', 'Honig'], W2 = walk(c, 'S', X2, { to: 'Honig' }), T2 = new Trace(W2, c, { r: 0.026 }), S2 = spark(0.46); s.add(T2.mesh, S2.o); const g2 = glide([[B.try_ + 1.3, 0], [B.same + 0.3, W2.X[2].a], [END - 1.6, W2.X[5].b + 0.12]]), miss = [c.bridges.findIndex((b) => b.name === 'Hohe'), c.bridges.findIndex((b) => b.name === 'Holz')], rose = new THREE.Color(1, 0.16, 0.30);
		/* seven bridges, one after the other, from the west to the east */ const ORD = ['Gruene', 'Kraemer', 'Koettel', 'Schmiede', 'Honig', 'Holz', 'Hohe'].map((n) => c.bridges.findIndex((b) => b.name === n));
		const cam1 = dolly([[A0, -38, 7, 5.2, 0.9, 0.16, 0.1], [B.this_ + 2.4, -30, 11, 7.5, 0.5, 0.1, 0.1], [B.river + 1.0, -14, 34, 18.5, 0.1, 0, 0.35], [B.sun - 0.8, -6, 46, 21.5, 0, 0, 0.4]]);
		const cam2 = dolly([[T0, -7, 5.5, 2.45, 1.57, 0.14, 0], [B.can + 0.9, 7, 8, 2.15, 1.57, 0.12, 0]]), cam3 = dolly([[B.can + 0.9, 22, 30, 11.5, 1.1, 0, 0.3], [B.begin - 0.6, 6, 50, 23.4, 0.0, 0, 0.45], [B.go, 0, 62, 24.0, -0.1, 0, 0.5], [B.stuck, 0, 64, 23.8, 0, 0, 0.5], [B.still + 1.3, 6, 52, 15.5, 1.3, 0, 1.1], [B.try_ + 0.9, 0, 64, 20, 0, 0, 0.5], [END, 0, 66, 19.5, 0, 0, 0.5]]), C2 = B.can + 0.9;
		const title = s.word('Königsberg, 1735', { x: 960, y: 128, s: 84, in: [B.this_ + 0.5, 1.1], out: [B.isl - 0.2, 0.8] }), q1 = s.word('Every bridge, exactly once?', { x: 960, y: 74, s: 74, in: [B.begin - 1.6, 1], out: [B.still - 0.3, 0.6] }); void title; void q1;
		s.on((t) => {
			const in2 = t >= T0 && t < C2, v = t < T0 ? cam1(t) : in2 ? cam2(t) : cam3(t); const wide = v[2] > 9; s.orbit(...v, [0, wide ? lerp(46, 92, win(t, B.begin - 1.8, B.still + 0.6, 1.4, 1.6)) * seg(v[1], 36, 50) : 0]); L.focus = v[2] - (in2 ? 0.05 : 0); L.blur = in2 ? 30 : lerp(30, 10, seg(v[2], 6, 17)); L.fade = seg(t, A0, A0 + 0.9) * (1 - 0.92 * win(t, T0 - 0.32, T0 + 0.02, 0.3, 0.3)) * (1 - 0.92 * win(t, C2 - 0.32, C2 + 0.02, 0.3, 0.3)) * (1 - seg(t, END - 0.5, END - 0.05));
			R.light(new THREE.Vector3(wide ? 0 : v[3][0], 0, wide ? 0.3 : v[3][2]), wide ? 8 : 3.4);
			/* the people are where they are, all the time; between the two bridges of light they are too small to matter */ F.forEach(({ q, W, off }) => { const d = (t - T0) * 0.155 + off + W.X[0].a - 0.25, on = t > T0 - 0.5 && t < C2 + 0.4; q.g.visible = on; if (on) q.at(W.at(d), W.dir(d), d / 0.118); });
			const a1 = 1 - seg(t, B.try_ + 0.2, B.try_ + 1.1), h1 = g1(t); T1.at(h1, 0, t > B.go - 0.3 ? a1 : 0); S1.o.visible = t > B.go - 0.3 && a1 > 0.01; S1.u.k.value = seg(t, B.go - 0.3, B.go + 0.2) * a1; W1.at(h1, S1.o.position).y += 0.05;
			const on2 = t > B.try_ + 1.2, h2 = g2(t); T2.at(h2, 0, on2 ? 1 : 0); S2.o.visible = on2; S2.u.k.value = seg(t, B.try_ + 1.2, B.try_ + 1.7); W2.at(h2, S2.o.position).y += 0.05;
			for (let i = 0; i < 7; i++) { const k = ORD.indexOf(i), ta = B.seven - 0.1 + k * 0.33; let h = win(t, ta, B.sun - 1.2, 0.35, 0.5) * 1.0; const x1 = W1.X.find((x) => x.i === i), x2 = W2.X.find((x) => x.i === i); if (x1 && t > B.go - 1) h = Math.max(h, clamp((h1 - x1.a) / (x1.b - x1.a)) * a1 * 0.9); if (x2 && on2) h = Math.max(h, clamp((h2 - x2.a) / (x2.b - x2.a)) * 0.9); const m1 = i === miss[0] ? win(t, B.still - 0.1, B.try_ + 0.2, 0.5, 0.8) : 0, m2 = i === miss[1] ? seg(t, END - 1.6, END - 1.1) : 0, m = Math.max(m1, m2); if (m > 0) c.heat(i, m * (1.5 + 0.5 * Math.sin(t * 4.2)), rose); else c.heat(i, h); }
			c.at(t, s, lerp(1, 2.3, seg(v[2], 5, 17)));
		});
	} }
};
