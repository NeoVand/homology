// multiplying does something to the whole line at once
import { THREE, type Shot, words, seg, win, lerp, key, clamp, type Item } from '../v1/eng';
import { V, stone, toned, NumberLine, Walk, pin, pebble } from '../v2/parts';
import { Thread } from '../v1/thread';
import { helicoid } from '../v2/helicoid';
const w = words('turn');
export const shots: Record<string, Shot> = {
	// 13 · times two, times a half, times zero: every number sends a thread down to its multiple
	stretch: {
		a: w('now for multiplication') - 0.6, b: w('but what about minus one') - 0.1,
		make(s) {
			const two = w('by two', false), half = w('by a half'), zero = w('and multiply by zero'), pt = w('lands on a single point'), N = 5, u = 1.0, top = 1.45, bot = -1.35, F: { n: number; a: any; b: any; th: Thread; A: Item; B: Item[] }[] = [], L1 = new Thread(120, { width: 1.1, halo: 9 }), L2 = new Thread(120, { width: 1.1, halo: 9 }); s.add(L1.mesh); s.add(L2.mesh); L1.mesh.renderOrder = L2.mesh.renderOrder = 1.5; /* the stones lie on their line */ L1.lay((x, o) => o.set(lerp(-9, 9, x), top, 0)); L2.lay((x, o) => o.set(lerp(-9, 9, x), bot, 0));
			const K = [[two + 0.3, 1], [two + 2.2, 2], [half - 0.2, 2], [half + 1.8, 0.5], [zero + 0.9, 0.5], [pt + 0.9, 0]] as [number, number][]; for (let n = -N; n <= N; n++) { const o = n < 0 ? { hue: 0.3 } : n ? { hue: 0.02 } : { hue: 0.16 }, th = toned(new Thread(60, { width: 1.3, halo: 10, phase: 0.1 * n }), n < 0 ? 'violet' : n ? 'gold' : 'ivory'); s.add(th.mesh); F.push({ n, a: s.add(stone(0.24, o)), b: s.add(stone(0.24, o)), th, A: s.tex(`${n}`, { x: 0, y: 0, s: 50, c: n < 0 ? 'var(--violet)' : 'var(--ink)' }), B: ['x', '2', 'h', '0'].map((q) => (q === '0' && n ? null! : s.tex(q === 'x' ? `${n}` : q === '2' ? `${2 * n}` : q === 'h' ? (n % 2 ? `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{2}` : `${n / 2}`) : '0', { x: 0, y: 0, s: q === 'h' ? 40 : 50, c: n < 0 ? 'var(--violet)' : 'var(--ink)' }))) }); }
			s.tex('\\cdot\\,2', { x: 960, y: 940, s: 120, c: 'var(--gold)', in: two - 0.1, out: half - 0.5 }); s.tex('\\cdot\\,\\tfrac12', { x: 960, y: 940, s: 120, c: 'var(--gold)', in: half - 0.1, out: zero - 0.3 }); s.tex('\\cdot\\,0', { x: 960, y: 940, s: 120, c: 'var(--gold)', in: zero + 0.6 });
			s.on((t) => { s.orbit(0, 10, 15.4, [0, 0, 0], [0, -75]); const k = key(t, K), go = seg(t, two - 0.4, two + 0.5), st = [1 - seg(t, two + 0.2, two + 0.7), win(t, two + 1.9, half - 0.5, 0.5, 0.4), win(t, half + 1.5, zero + 0.6, 0.5, 0.4), seg(t, pt + 0.8, pt + 1.4)]; L1.at(t, 1, 0.75); L2.at(t, 1, 0.75);
				for (const q of F) { const x = k * q.n * u; q.a.position.set(q.n * u, top, 0); q.b.position.set(x, bot, 0); q.a.set(1); q.b.scale.setScalar(q.n ? clamp(2.05 * k, 0.001, 1) : 1); q.b.set(q.n === 0 || k > 0.03 ? go : 0); q.th.lay((c, o) => o.set(lerp(q.n * u, x, c), lerp(top - 0.04, bot + 0.06, c), 0)); q.th.at(t, go, 0.85); pin(s, q.A, q.a, V(), 0, -52); q.B.forEach((b, i) => { if (!b) return; pin(s, b, q.b, V(), 0, i === 2 ? 64 : 56); { const e = clamp((Math.min(b.q.x, 1920 - b.q.x) - 26) / 70); b.o = go * st[i] * e; } }); } });
		}
	},
	// 14 · times minus one: the line turns around, and the threads wind into a band. Twice, and everything is back
	half: {
		a: w('but what about minus one') - 0.4, b: w("if you'd rather trust") - 0.3,
		make(s) {
			const one = w('one goes to'), three = w('and minus three goes to'), rule = w("and there's the rule"), twice = w('because if you turn around twice'), eq = w('times minus one is one'), N = 4, u = 0.86, h = 2.5, H = helicoid({ n: N, u, h, turns: 1, r: 0.062, width: 1.35 }), D = helicoid({ n: N, u, h: 1.72, turns: 2, r: 0.055, width: 1.25 }); s.add(H.g); s.add(D.g); void three;
			const names = (n: number) => ({ s: 50, c: n < 0 ? 'var(--violet)' : 'var(--ink)', x: 0, y: 0 }), A = Array.from({ length: 2 * N + 1 }, (_, i) => i - N), Lab = [0, 1].map((k) => A.map((n) => s.tex(`${k ? -n : n}`, names(k ? -n : n)))), Lad = [0, 1, 2].map((k) => A.map((n) => s.tex(`${k === 1 ? -n : n}`, { ...names(k === 1 ? -n : n), s: 42 })));
			s.tex('\\cdot\\,(-1)', { x: 960, y: 955, s: 116, c: 'var(--gold)', in: s.a + 0.7, out: twice - 0.5 }); s.tex('(-1)\\cdot(-1)=1', { x: 960, y: 985, s: 112, in: eq - 0.6 });
			const v = V(); s.on((t) => { const a = seg(t, one - 0.2, one + 3.2), dbl = seg(t, twice - 0.4, twice + 0.6); s.orbit(0, 13, 15.4, [0, 0, 0], [0, -62 - 26 * dbl]); H.g.rotation.y = 0.16 * Math.sin(0.35 * (t - s.a)); H.at(t, a, seg(t, s.a + 0.1, s.a + 1) * (1 - dbl)); const b = seg(t, twice + 0.2, twice + 3.4); D.g.rotation.y = 0.16 * Math.sin(0.35 * (t - s.a)); D.at(t, b, dbl, 1, seg(t, eq - 1.3, eq - 0.5));
				Lab.forEach((R, k) => R.forEach((i, j) => { H.g.updateMatrixWorld(); H.P(A[j], k ? -h / 2 : h / 2, k ? a * Math.PI : 0, v); const p = s.px(H.g.localToWorld(v.clone())); i.q.x = p[0]; i.q.y = p[1] + (k ? 80 : -46); i.o = (1 - dbl) * (k ? seg(a, 0.92, 1) : seg(t, s.a + 0.3, s.a + 1)); }));
				Lad.forEach((R, k) => R.forEach((i, j) => { D.g.updateMatrixWorld(); D.P(A[j], D.top - k * 1.72, k * b * Math.PI, v); const p = s.px(D.g.localToWorld(v.clone())); i.q.x = p[0]; i.q.y = p[1] + (k === 2 ? 112 : -42); i.o = k === 1 ? 0 : dbl * (k ? seg(b, 0.92, 1) : 1); })); });
		}
	},
	// 15 · or read the list
	pattern: {
		a: w("if you'd rather trust") - 0.4, b: w('leaves it no choice', true) + 2.2,
		make(s) {
			const r = [w('two times minus four'), w('one times minus four'), w('zero times minus four'), w('the pattern leaves') - 0.9], nx = w('what comes next'), u = 0.355, Y = 0.1, L = new NumberLine(s, { from: -9, to: 5, u, every: 4, size: 54, r: 0.3 * u, front: 0.8 }), st = [-8, -4, 0, 4];
			s.tex(`\\begin{aligned}\\p{a}{2\\cdot(-4)}&\\p{a}{{}=}\\p{a}{-8}\\\\[.1em]\\p{b}{1\\cdot(-4)}&\\p{b}{{}=}\\p{b}{-4}\\\\[.1em]\\p{c}{0\\cdot(-4)}&\\p{c}{{}=}\\p{c}{\\phantom{-}0}\\\\[.1em]\\p{d}{(-1)\\cdot(-4)}&\\p{d}{{}=}\\p{e}{\\phantom{-}4}\\end{aligned}`, { x: 960, y: 350, s: 84, in: s.a + 0.2, parts: { a: r[0], b: r[1], c: r[2], d: nx, e: { in: r[3], c: 'var(--gold)' } } });
			const ar = st.slice(1).map((b, i) => { const th = toned(new Thread(80, { width: 1.8, halo: 12, waves: 0.6 }), i === 2 ? 'gold' : 'teal'); th.lay((x, o) => o.set(lerp(st[i], b, x) * u, Y + 0.62 * Math.sin(Math.PI * x), 0.02)); s.add(th.mesh); return th; }), P = pebble(V(), 'gold', 0.085, 7), P2 = pebble(V(), 'teal', 0.075, 7.1), ea = w('every answer'); s.add(P, P2); /* it comes along the line, and later a second light goes over the hops once more, four and four */
			s.on((t) => { s.orbit(0, 14, 15, [-2 * u, 0, 0], [0, 330]); let x = st[0], y = 0; ar.forEach((th, i) => { const g = seg(t, r[i + 1] + 0.2, r[i + 1] + 1.1); th.at(t, g, 1.2); if (g > 0) { x = lerp(st[i], st[i + 1], g); y = 0.62 * Math.sin(Math.PI * g); } }); const c0 = seg(t, s.a + 0.7, r[0] - 0.1); if (t < r[1]) x = lerp(3, st[0], c0); P.position.set(x * u, Y + y, 0.03); const k = seg(t, s.a + 0.2, s.a + 0.8); { const a = seg(t, ea + 0.1, ea + 1.3), b = seg(t, ea + 1.5, ea + 2.7), z = lerp(st[0], st[1], a) + 4 * b, h = 0.62 * (Math.sin(Math.PI * a) + Math.sin(Math.PI * b)); P2.position.set(z * u, Y + h, 0.05); const q = seg(t, ea - 0.3, ea) * (1 - seg(t, ea + 2.8, ea + 3.2)); P2.fade(q); P2.scale.setScalar(Math.max(1e-3, q)); P2.visible = q > 0.003; } P.fade(k); L.place(t, { lit: (n) => k * Math.max(0, 1 - 2 * Math.abs(n - x)) * (1 - Math.min(1, 1.4 * y)) }); });
		}
	}
};
void THREE; void clamp; void Walk;
