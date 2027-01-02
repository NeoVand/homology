import re
def ed(f,L):
    t=open(f).read()
    for a,b in L:
        n=t.count(a); assert n==1,(f,n,a[:110]); t=t.replace(a,b)
    open(f,'w').write(t)
# the row of falling stones a little smaller (only in this film)
ed('v7/parts.ts',[("o: { order?: number } = {}","o: { order?: number; stones?: number } = {}"),("S.scale.setScalar(0.64);","S.scale.setScalar(o.stones ?? 0.64);")])
ed('v9c/s_01.ts',[("const P = await parts(s); s.on(","const P = await parts(s, { stones: 0.54 }); s.on(")])
# the heap on the left of the page
t=open('v9c/s_03.ts').read(); a="Q.set(j, { x: lerp(xh, xj, v) * SC, y: 0.21 * SC, z: ((q.row - 0.5) + up) * SC, s: SC,"; assert t.count(a)==1; t=t.replace(a,"const f = SC * lerp(1, 0.84, v); Q.set(j, { x: lerp(xh, xj, v) * f, y: 0.21 * f, z: ((q.row - 0.5) + up) * f, s: f,"); open('v9c/s_03.ts','w').write(t)
# town of 1735
ed('v9c/s_04.ts',[("[B.this_ + 2.2, -28, 14, 10, 0.4, 0.1, 0.1]","[B.this_ + 2.2, -29, 13.5, 9.6, 0.4, 0.1, 0.1], [B.river + 0.5, -27, 15, 10.6, 0.4, 0.1, 0.1]"),("in: [B.this_ + 0.4, 1.1], out: [B.river + 1.6, 0.8]","in: [B.this_ + 0.2, 1.0], out: [B.river + 0.5, 0.6]"),
 ("{ x: 1290, y: 520, s: 78, it: true, c: 'var(--gold)', in: [B.what - 0.2, 0.9]","{ x: 1400, y: 985, s: 78, it: true, c: 'var(--gold)', in: [B.what - 0.2, 0.9]"),
 ("s.orbit(...v, [0, lerp(0, 46, seg(v[1], 40, 62))]); L.focus = v[2];","const eu = seg(t, B.eul - 1.2, B.eul + 0.1) * (1 - seg(t, B.dots - 0.9, B.dots + 0.3)); v[2] *= lerp(1, 1.42, eu); s.orbit(...v, [lerp(0, 440, eu), lerp(0, 46, seg(v[1], 40, 62))]); L.focus = v[2];"),("(1 - 0.72 * dark)","(1 - 0.35 * dark)"),("L.blur += 14 * dark;","L.blur += 3 * dark;")])
# squares: the others go before the camera comes close
ed('v9c/s_06.ts',[("gone = r > 0 ? one : 0;","gone = r > 0 ? seg(t, B.one2 - 0.5, B.one2 + 0.2) : 0;"),("[B.one2 - 0.6, 10.4], [B.st, 1.8]","[B.one2, 10.4], [B.st + 0.1, 1.8]")])
# the step
t=open('v9c/s_07.ts').read(); i=t.index("\t\tconst W = [['so', B.so]"); j=t.index("\t\tconst X = 520, a = s.tex('A'")
t=t[:i]+'''		/* three pages, and on each of them the little word that goes from one line to the next */ const g = el(s, 'g'), PX = [110, 690, 1270], TX: [string, string, number][] = [['$m+n=2\\\\,(a+b+1)$', '{{w|So}} $m+n$ is even.', B.so], ['Four degrees are odd.', '{{w|Hence}} there’s no walk.', B.hen], ['$P(1)$, and $P(n)\\\\Rightarrow P(n+1)$', '{{w|Therefore}} $\\\\forall n\\\\,P(n)$.', B.the]], PG = PX.map((x) => paper(s, { x, y: 300, w: 540, h: 400 })), LN = TX.map(([p, q], i) => [PG[i].line(p, { x: 270, y: 110, a: 'c', s: 44, in: [s.a + 0.3 + 0.2 * i, 0.6], out: [B.rule - 0.1, 0.5], how: 'fade' }), PG[i].line(q, { x: 270, y: 290, a: 'c', s: 44, in: [s.a + 0.45 + 0.2 * i, 0.6], out: [B.rule - 0.1, 0.5], how: 'fade' })]), arrows = PX.map((x) => ray(s, `M${x + 270} 448L${x + 270} 535`, '#8a5d14', 6, g)), tips = PX.map(() => head(s, '#8a5d14', 26, g));
'''+t[j:]
t=t.replace("arrows.forEach((r, i) => r.at(seg(t, B.what + 0.2 + 0.5 * i, B.what + 1.0 + 0.5 * i), 1 - seg(t, B.rule - 0.1, B.rule + 0.5)));","const pk = 1 - seg(t, B.rule - 0.1, B.rule + 0.5); PG.forEach((p, i) => p.at(seg(t, s.a + 0.05 + 0.2 * i, s.a + 0.7 + 0.2 * i) * pk, [marker(t, box(LN[i][1], 'w'), TX[i][2] - 0.1, B.rule, undefined, 0.4)])); arrows.forEach((r, i) => { const u = seg(t, B.what + 0.2 + 0.3 * i, B.what + 0.9 + 0.3 * i); r.at(u, pk); tips[i].at(PX[i] + 270, lerp(448, 548, u), Math.PI / 2, pk * seg(u, 0.05, 0.3)); });").replace("[...W, a, ab, b,","[a, ab, b,")
for a,b in [("looks: w('it looks too simple')","looks: w('but in 1895'), sen: w(\"you've got a sentence\")"),("300, B.A + 0.3]","300, B.sen - 0.1]"),("in: [B.car - 0.4, 1.1], size: 56","in: [s.a + 0.4, 1.0], size: 56"),("rest: P2 = [1120, 880]","rest: P2 = [1010, 905]"),("s.word('The Tortoise accepts:', { x: 1440, y: 190, s: 48, a: 'l'","s.word('The Tortoise<br>accepts:', { x: 1590, y: 170, s: 52, a: 'l'"),("{ x: 1500, y: 290 + 90 * i, s: 62","{ x: 1590, y: 300 + 90 * i, s: 62"),("{ x: 1500, y: 620, s: 72, a: 'l'","{ x: 1590, y: 620, s: 72, a: 'l'"),("l === 0 ? seg(t, B.ax - 0.3 + 0.12 * i, B.ax + 0.3 + 0.12 * i)","l === 0 ? seg(t, s.a + 0.4 + 0.3 * i, s.a + 1.0 + 0.3 * i)"),("import { paper } from './page';","import { paper, marker, box } from './page';")]:
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
open('v9c/s_07.ts','w').write(t)
# lists go in, primes come out: one after the other, nothing is ever cut by the light or by the edge
ed('v9c/s_08.ts',[("I.forEach(([a, b], i) => G.pass(a, b, 760 + 250 * (t - s.a) - 640 * i, k * (Math.abs(760 + 250 * (t - s.a) - 640 * i - 960) < 1300 ? 1 : 0)));","I.forEach(([a, b], i) => { const u = t - s.a - 0.35 - 2.5 * i, go = seg(u, 1.25, 1.75), out = seg(u, 1.65, 2.2); a.travels = b.travels = true; a.q.x = lerp(470, 600, clamp(u / 1.5)) + 250 * go * go; a.k = lerp(1, 0.5, go); a.o = k * seg(u, 0, 0.4) * (1 - seg(go, 0.45, 1)); b.q.x = lerp(1050, 1300, out) + 60 * clamp((u - 2.0) / 2); b.k = lerp(0.5, 1, out); b.o = k * out * (1 - seg(u, 3.75, 4.15)); });")])
# Gödel: the city and the quiet young man at once, his name when it's said
t=open('v9c/s_10.ts').read()
for a,b in [("day: w('and one day earlier')","day: w('and one day earlier'), quiet: w('a quiet young man')"),("in: [B.god - 0.6, 1.1], size: 54 })","in: [B.quiet - 0.3, 1.1], size: 54 })"),("in: [B.god + 0.3, 0.9] }), X = 1290","in: [s.a + 0.6, 0.9] }), X = 1290"),("\t\ts.on((t) => { s.orbit(0, 0, 14); const end = 1 - seg(t, s.b - 0.5, s.b - 0.05); [...P, t0, F, l","\t\tP[1].q.in = [B.god + 0.1, 0.8]; P[2].q.in = [B.god + 0.5, 0.8]; s.on((t) => { s.orbit(0, 0, 14); const end = 1 - seg(t, s.b - 0.5, s.b - 0.05); [...P, t0, F, l")]:
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
open('v9c/s_10.ts','w').write(t)
ed('v9c/s_11.ts',[("dr = (i: number) => seg(t, B.gr - 0.3 + 0.035 * i, B.gr + 0.4 + 0.035 * i)","dr = (i: number) => seg(t, s.a + 0.4 + 0.07 * i, s.a + 1.1 + 0.07 * i)")])
ed('v9c/s_12.ts',[("in: [B.best + 1.2, 0.8], out: [B.owe - 0.3, 0.6]","in: [B.best + 1.2, 0.8], out: [B.owe + 1.1, 0.6]"),("in: [B.best + 3.0, 0.8], out: [B.owe - 0.3, 0.6] })","in: [B.best + 3.0, 0.8], out: [B.owe + 1.1, 0.6] }), q2 = s.word('The best proofs say', { x: 960, y: 270, s: 70, in: [s.a + 0.4, 0.8], out: [B.owe + 1.1, 0.6] })"),("[F, ...F2, q0, q1, y, ...n]","[F, ...F2, q0, q1, q2, y, ...n]")])
# today, how to
ed('v9c/s_14.ts',[("in: [B.kal + 0.9, 1.0], out: [B.since + 1.6, 0.7]","in: [B.kal + 0.3, 1.0], out: [B.since + 0.1, 0.6]"),("[B.kal + 2.4, -26, 14, 10.5, 0.4, 0.1, 0.1]","[B.since - 0.2, -27, 13, 9.8, 0.4, 0.1, 0.1]"),("const Y = [200, 430, 830],","const ti = s.word('How to read a proof', { x: 960, y: 105, s: 92, c: 'var(--gold)', in: [s.a + 0.35, 1.0] }), Y = [265, 440, 850],"),("{ x: 1630, y: 200, s: 60","{ x: 1630, y: 265, s: 60"),("{ x: 320, y: 930, s: 56","{ x: 320, y: 950, s: 56"),("yb = 700, yt = 520","yb = 705, yt = 530"),("M${X[1] + 62}","M${X[1] + 62}") if 0 else ("`M${X[1] + 30} 580L${X[1] + 94} 580`","`M${X[1] + 30} 588L${X[1] + 94} 588`"),("[...N, ...T, F, l3, ...nm]","[ti, ...N, ...T, F, l3, ...nm]"),("in: [C.word + 0.9, 1.0]","in: [C.word + 0.2, 1.0]")])
