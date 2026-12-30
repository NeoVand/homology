import os
exec(open('kit/lay2a.py').read().split('# --- triangle')[0])
HEAD=open(R+'v1s_torus/s_x.ts').read()
def W(id,nv,t,imp,c,b):
    os.makedirs(R+f'v{nv}s_{id}',exist_ok=True)
    open(R+f'v{nv}s_{id}/s_x.ts','w').write(f"""// {t}
import {{ THREE, type Shot, words, seg, lerp }} from '../v1/eng';
import {{ film, rise, type Plan }} from '../v1/tall';
import {{ cornerMark }} from '../v1/ergo';
{imp}
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'){c};
const pl = (...k: [number, number][]): Plan => ({{ end: 0, parts: k.slice(1).map((q, i) => ({{ at: [k[i][0], q[0]], film: [k[i][1], q[1]] }})) }}) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {{
{b}
}}; void seg; void lerp; void pl; void mark; void THREE; void rise;
""")
os.makedirs(R+'v1s_brouwer',exist_ok=True); os.makedirs(R+'v1s_klein',exist_ok=True); os.makedirs(R+'v1s_crystal',exist_ok=True)
for q in ('zero','tiles','khwarizmi','turns','cancel'): os.makedirs(R+f'v2s_{q}',exist_ok=True)
for q in ('knot','primes'): os.makedirs(R+f'v3s_{q}',exist_ok=True)
cp('v1/s_maps.ts','v1s_brouwer/_maps.ts',("O: C = [960, 500], R = 400","O: C = [480, 590], R = 350"),("lerp(O[0], 700, seg(t, no - 1.0, no + 0.6))","O[0]"),("{ x: 1500, y: 590, w: 460,","{ x: 480, y: 1100, w: 270,"),("O: C = [760, 540], R = 380","O: C = [480, 590], R = 330"),("{ x: 1500, y: 390, w: 450,","{ x: 480, y: 1100, w: 270,"),("clearRect(0, 0, 1920, 1080)","clearRect(0, 0, 1080, 1920)"))
W('brouwer',1,'one point always stays',"import { shots as S } from './_maps';",", t0 = w('take a disk') - 0.4, t1 = w('john nash') - 0.4","""	hook: film(S.brouwer, { a: 0, b: t0, plan: pl([0, 412.6], [t0, 420.2]), z: 1, x: 960, y: 540, fin: 0, text: () => false }),
	brouwer: film(S.brouwer, { a: t0, b: t1, plan: P, z: 1, x: 960, y: 540, ts: 1, text: (src) => (src.includes('f(x)') ? false : undefined) }),
	nash: film(S.nash, { a: t1, b: P.end, plan: P, to: S.nash.b + 4, z: 1, x: 960, y: 540, ts: 1, fout: 0.5, text: (src) => (src.includes('p,q') ? false : undefined), extra: mark() })""")
cp('v1/s_torsion.ts','v1s_klein/_bottle.ts',("-1.75 * mv, -0.04","0 * mv, -0.04"),("G.position.set(-1.75, -0.04, 0)","G.position.set(0, -0.04, 0)"))
W('klein',1,'twice around is nothing',"import { shots as S } from './_bottle';",", t0 = w('this is the klein') - 0.4, t1 = w('with loops it can') - 0.4","""	hook: film(S.klein, { a: 0, b: t0, plan: pl([0, 351.9], [t0, 360.2]), z: 0.95, y: 760, fin: 0, text: () => false }),
	klein: film(S.klein, { a: t0, b: t1, plan: P, z: 0.95, y: 760, text: () => false }),
	clock: film(S.clock, { a: t1, b: P.end, plan: P, to: S.clock.b + 4, z: 0.95, y: 760, fout: 0.5, text: () => false, extra: mark() })""")
cp('v1/s_why.ts','v1s_crystal/_steps.ts',("OX = 1130, OY = 880, UX = 195, UY = 205","OX = 170, OY = 1290, UX = 200, UY = 140"),("['\\\\tfrac{e^2}{h}', '2\\\\,\\\\tfrac{e^2}{h}', '3\\\\,\\\\tfrac{e^2}{h}']","['1', '2', '3']"),("X.G.position.set(-1.75 * e, 0, 0)","X.G.position.set(0, 0, 0)"),("X.G.scale.setScalar(lerp(1.22, 1, e))","X.G.scale.setScalar(lerp(1.05, 0.9, e))"),("s.orbit(0, 6, 10.4, [0, 0, 0]); });\n\t\t}\n\t},\n\tchern","s.orbit(0, 6, 10.4, [0, 0, 0], [-480, -80]); });\n\t\t}\n\t},\n\tchern"),
 ("{ x: 1455, y: 645, w: 430,","{ x: 480, y: 1090, w: 280,"),("Y = 700, X0 = 1200","Y = 1130, X0 = 225"),("M.position.x = -1.62; M.scale.setScalar(lerp(0.8, 0.9, e))","M.position.x = 0; M.scale.setScalar(lerp(0.7, 0.8, e))"),("s.orbit(0, 0, 10.4, [0, 0, 0]); });\n\t\t}\n\t},\n\tdata","s.orbit(0, 0, 10.4, [0, 0, 0], [-480, 30]); });\n\t\t}\n\t},\n\tdata"))
W('crystal',1,'a crystal that counts',"import { shots as S } from './_steps';",", t0 = w('cool a very') - 0.4, t1 = w('and put it') - 0.3, t2 = w('they come from') - 0.4","""	hook: film(S.hall, { a: 0, b: t0, plan: pl([0, 575.2], [t0, 581.6]), z: 1, x: 960, y: 540, ts: 1, fin: 0, text: (src) => (/sigma|frac/.test(src) ? false : undefined) }),
	thin: film(S.crystal2, { a: t0, b: t1, plan: P, z: 0.8, y: 700 }),
	hall: film(S.hall, { a: t1, b: t2, plan: P, z: 1, x: 960, y: 540, ts: 1, text: (src) => (/sigma|frac/.test(src) ? false : undefined) }),
	chern: film(S.chern, { a: t2, b: P.end, plan: P, z: 1, x: 960, y: 540, ts: 1, fout: 0.5, text: (src) => (/int|2016/.test(src) ? false : undefined), extra: mark() })""")
cp('v2/s_06.ts','v2s_zero/_line.ts',("N = 5, u = 1.0, top = 1.45, bot = -1.35","N = 4, u = 1.0, top = 3.0, bot = -2.6"))
W('zero',2,'nobody can divide by zero',"import { shots as S } from './_line';",", t0 = w('take the whole') - 0.4","""	hook: film(S.stretch, { a: 0, b: t0, plan: pl([0, 254.6], [t0, 259.4]), z: 0.62, y: 760, fin: 0, ts: 1, text: (src, q) => { if (src.includes('cdot')) return false; } }),
	stretch: film(S.stretch, { a: t0, b: P.end, plan: P, to: S.stretch.b + 6, z: 0.62, y: 760, ts: 1, fout: 0.5, text: (src, q) => { if (src.includes('cdot')) { q.y = 1250; q.x = 480; } }, extra: mark() })""")
W('tiles',2,'the most forgotten tiles',"import { shots as S } from '../v2/s_08';",", t1 = w('now make it a square') - 0.4, t2 = w('and if you forget') - 0.4","""	floor: film(S.floor, { a: 0, b: t1, plan: P, keys: [[0, S.floor.a + 1.0], [w('thirteen is ten') - 0.6, w8('thirteen is ten') - 0.6]], z: 0.93, y: 720, ts: 0.72, fin: 0, text: (src, q) => { if (src.length > 6) { q.x = 480; q.y = 1240; } else q.s! *= 1.5; } }),
	square: film(S.square, { a: t1, b: t2, plan: P, z: 0.95, y: 700, ts: 0.95, text: (src, q) => { if (src.length > 6) { q.x = 480; q.y = 1240; } } }),
	miss: film(S.floor, { a: t2, b: P.end, plan: P, to: S.floor.b + 6, z: 0.93, y: 720, ts: 0.78, fout: 0.5, text: (src, q) => { if (src.length > 6) { q.x = 480; q.y = 1240; } else q.s! *= 1.4; }, extra: mark() })""")
ed('v2s_tiles/s_x.ts',("w = words('x')","w = words('x'), w8 = words('bracket')"))
cp('v2/s_10.ts','v2s_khwarizmi/_book.ts',("{ x: 560, y: 455, w: 620,","{ x: 960, y: 235, w: 440,"),("X = 1330, C = city()","X = 960, C = city()"),("'algebra', 268,","'algebra', 720,"),("kh = w('the word algorithm')","kh = w('the word algorithm') + 1e6"),("C.G.position.set(2.05 * m, -0.12 - 0.02 * m - 0.5 * off, 0)","C.G.position.set(0, -0.12 - 1.75 * m - 0.5 * off, 0)"))
W('khwarizmi',2,'he solved equations with tiles',"import { shots as S } from './_book';\nimport { block, V } from '../v2/parts';",", t0 = w('in the early ninth') - 0.4, t1 = w(\"we're looking for\") - 0.4, t2 = w('he solved it with') - 0.4, t3 = w(\"that's where he\") - 0.4","""	hook: film(S.khwarizmi, { a: 0, b: t0, plan: pl([0, 560.5], [t0, 565.2]), z: 1, y: 760, fin: 0, ts: 1, text: (src) => (src.includes('<i>') || src === 'algebra' ? false : undefined) }),
	man: film(S.khwarizmi, { a: t0, b: t1, plan: P, z: 1, y: 760, ts: 1 }),
	/* the riddle, as things: a square, ten strips of its side, and thirty-nine tiles */
	riddle: { a: t1, b: t2, make(s) {
		const sq = w('its square and'), tn = w('and ten times'), mk = w('make thirty nine'), U = 0.42, x = 3 * U, Q = block(x, x, 0.2, { tint: 'violet' }), S10 = Array.from({ length: 10 }, () => block(U * 0.86, x, 0.2, { tint: 'teal' })); s.add(Q); S10.forEach((b) => s.add(b)); Q.position.set(0, 2.0, 0); S10.forEach((b, i) => b.position.set((i - 4.5) * U, 0.05, 0)); rise(s, 0.3, 0.3); void V;
		s.tex('\\\\p{a}{\\\\chn{x\\\\cdot x}}\\\\p{b}{{}+\\\\bdy{10\\\\cdot x}}\\\\p{c}{{}=\\\\cyc{39}}', { x: 480, y: 1130, s: 118, in: sq - 0.1, parts: { a: sq, b: tn, c: mk } }); const q = s.tex('x', { x: 480, y: 610, s: 110, in: t1 + 0.4, out: sq - 0.3 }); void q;
		s.on((t) => { s.orbit(-8 + 0.9 * (t - t1), 6, 14, [0, 0, 0], [-60, -190]); Q.fade(seg(t, sq - 0.1, sq + 0.7), true); S10.forEach((b, i) => b.fade(seg(t, tn + 0.08 * i, tn + 0.5 + 0.08 * i), true)); }); } },
	strips: film(S.strips, { a: t2, b: t3, plan: P, z: 0.9, y: 720, ts: 0.9, text: (src, q) => { if (/=/.test(src)) { q.x = 480; q.y = 1235; } } }),
	second: film(S.second, { a: t3, b: P.end, plan: P, z: 0.56, x: 480, y: 640, ts: 0.95, fout: 0.5, text: (src, q) => { if (src.includes('(-13)^2')) return false; if (src.includes('64')) { q.x = 480; q.y = 330; } }, extra: (s, F) => { s.tex('x=3', { x: 960 - 200 / 0.56, y: 540 + 480 / 0.56, s: 100, in: F(t3) } as any); s.tex('x=-13', { x: 960 + 190 / 0.56, y: 540 + 480 / 0.56, s: 100, c: 'var(--violet)', in: F(w('x is minus thirteen')) } as any); mark()(s, F); } })""")
cp('v2/s_03.ts','v2s_turns/_turns.ts',("q.g.position.set(x, j ? -1.32 : 1.32, 0)","q.g.position.set(j ? 1.32 : -1.32, -0.74 * x, 0)"),("o.set(x - 0.42 + 0.78 * k, y, 0)","o.set(j ? 1.32 : -1.32, -0.74 * x + 0.24 - 0.4 * k, 0)"),("dart(V(x + 0.42, y, 0), V(1, 0, 0)","dart(V(j ? 1.32 : -1.32, -0.74 * x - 0.2, 0), V(0, -1, 0)"),("ne.q.x = s.px(V(X[2], 0, 0))[0]","[ne.q.x, ne.q.y] = s.px(V(0, -0.74 * X[2], 0))"))
W('turns',2,'the order of two turns',"import { shots as S } from './_turns';",", t0 = w('with steps on') - 0.4, t1 = w('take a block') - 0.4","""	hook: film(S.tip, { a: 0, b: t0, plan: pl([0, 137.3], [t0, 142]), z: 0.88, y: 740, fin: 0 }),
	order: film(S.order, { a: t0, b: t1, plan: P, keys: [[t0, S.order.a + 3.2]], z: 0.5, y: 700, ts: 1, text: (src, q) => { if (src.includes('cyc')) { q.x = 480; q.y = 1080; } } }),
	tip: film(S.tip, { a: t1, b: P.end, plan: P, to: S.tip.b + 6, z: 0.88, y: 740, fout: 0.5, extra: mark() })""")
W('cancel',2,'everything inside cancels',"import { shots as S } from '../v2/s_05';",", t0 = w('look at two') - 0.4, t1 = w('now take many') - 0.4, t2 = w('and what if they') - 0.4","""	hook: film(S.many, { a: 0, b: t0, plan: pl([0, 212.8], [t0, 217.6]), z: 0.9, y: 760, fin: 0 }),
	two: film(S.two, { a: t0, b: t1, plan: P, z: 1, y: 760 }),
	many: film(S.many, { a: t1, b: t2, plan: P, z: 0.9, y: 760 }),
	closed: film(S.closed, { a: t2, b: P.end, plan: P, z: 0.95, y: 760, fout: 0.5, extra: mark() })""")
cp('v3/s_05.ts','v3s_knot/_knot.ts',("[0, 0, 0], [-250, 0]","[0, 0, 0], [0, 0]"))
W('knot',3,'a knot made of two numbers',"import { shots as S } from './_knot';",", t0 = w('wind a thread') - 0.4","""	hook: film(S.knots, { a: 0, b: t0, plan: pl([0, 279], [t0, 280.7]), z: 0.95, y: 760, fin: 0, text: () => false }),
	knots: film(S.knots, { a: t0, b: P.end, plan: P, to: S.knots.b + 5, z: 0.95, y: 760, fout: 0.5, text: () => false, extra: mark() })""")
cp('v3/s_03.ts','v3s_primes/_steps.ts',("D.g.position.x = -2.55 * m","D.g.position.z = -2.75 * m"),("K.g.position.x = 2.75","K.g.position.z = 2.75"))
W('primes',3,'seven never leaves out a day',"import { shots as S } from './_steps';",", t0 = w('walk around it') - 0.4, t1 = w('then try a clock') - 0.4","""	hook: film(S.star, { a: 0, b: t0, plan: pl([0, 111.6], [t0, 120.4]), z: 0.95, y: 740, fin: 0, ts: 1 }),
	star: film(S.star, { a: t0, b: t1, plan: P, z: 0.95, y: 740, ts: 1 }),
	clock: film(S.clock, { a: t1, b: P.end, plan: P, z: (t) => lerp(0.9, 0.7, seg(t, tse - 1.1, tse + 0.2)), y: (t) => lerp(740, 720, seg(t, tse - 1.1, tse + 0.2)), ts: 0.92, fout: 0.5, extra: mark() })""")
ed('v3s_primes/s_x.ts',("w = words('x')","w = words('x'), tse = words('star')('but nothing goes into seven')"))
