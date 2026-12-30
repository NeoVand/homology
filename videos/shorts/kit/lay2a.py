import re
R='film/v1/src/routes/'
def cp(src,dst,*q):
    s=open(R+src).read(); s=s.replace("from './","from '../"+src.split('/')[0]+"/")
    for a,b in q: assert s.count(a)>=1,(src,a); s=s.replace(a,b)
    open(R+dst,'w').write(s)
def ed(f,*q):
    s=open(R+f).read()
    for a,b in q: assert a in s,(f,a); s=s.replace(a,b)
    open(R+f,'w').write(s)
# --- triangle
cp('v4/s_10.ts','v4s_triangle/_walk.ts',("D.position.set(3.45, 0.25, 0)","D.position.set(-2.15, -2.75, 0)"),("V(3.45, 0.25 - 1.3, 0), 0, 92)","V(0.1, -2.75, 0), 0, 0)"),("V(-3.7, -1.2, 0), V(1.35","V(-3.35, -1.2, 0), V(1.35"),
 ("C = V(3.45, -0.25, 0)","C = V(-1.3, -3.1, 0)"),("V(-3.7 + 0.5 *","V(-3.3 + 0.4 *"),("x: 960, y: 925, s: 84, in: n1","x: 960, y: 925, s: 88, in: n1"))
ed('v4s_triangle/s_x.ts',("'../v4/s_10'","'./_walk'"),("a: 0, b: t1, plan: P, z: 0.6, fin: 0","a: 0, b: t1, plan: P, z: 0.92, x: 720, y: 640, fin: 0"),("a: t1, b: P.end, plan: P, z: 0.6, fout: 0.5, extra: mark()","a: t1, b: P.end, plan: P, to: S.inside.b + 6, z: 0.92, x: 720, y: 640, fout: 0.5, text: (src, q) => { if (src.includes('p{a}')) { q.x = 480; q.y = 1290; } }, extra: mark(1290, 850)"))
# --- pendulum
cp('v4/s_09.ts','v4s_pendulum/_swing.ts',("O = V(-2.55, 0.35, 0), r = 1.62, Q = V(2.65, 0.35, 0), q = 1.62","O = V(0, 1.6, 0), r = 1.42, Q = V(0, -1.42, 0), q = 1.42"),("O.x = lerp(0, -2.55, seg(t, on - 1.4, on + 0.1)); pv","pv"),("O = V(-2.75, 0.6, 0), l = 1.1","O = V(0, 1.62, 0), l = 0.76"),("O.x = lerp(-0.9, -2.75, seg(t, two - 1.3, two + 0.2)); pv","pv"),("C = V(2.45, 0.05, 0)","C = V(0, -1.35, 0)"))
ed('v4s_pendulum/s_x.ts',("'../v4/s_09'","'./_swing'"),("z: 0.6, fin: 0","z: 1, y: 800, fin: 0"),("plan: P, z: 0.8","plan: P, z: 1, y: 800"),("plan: P, z: 0.6, fout","plan: P, to: S.torus.b + 12, z: 1, y: 800, fout"),("extra: mark()","extra: mark(1290, 850)"))
# --- tesseract
cp('v3/s_06.ts','v3s_tesseract/_lights.ts',("[0, 1, 2].forEach((j) => { x +=","[0, 1].forEach((j) => { x +="),("X(b) + (b >> 2 & 1 ? 0.32 : -0.32) * half","X(b)"),("(y0 + j) * gy + (1 - new_)","(y0 + j) * gy - (b >> 2 & 1 ? 1 : -1) * (1.5 + 0.12 * half) * k[2] + (1 - new_)"))
ed('v3s_tesseract/s_x.ts',("'../v3/s_06'","'./_lights'"),("plan: P, z: 0.62","plan: P, z: 0.86, y: 740, text: (_s, q) => { q.y = 1240; }"),("a: 0, b: t0,","a: 0, b: t0, to: S.corners.b + 8,"),("a: t1, b: P.end, plan: P, z: 0.95, fout: 0.5, extra: mark()","a: t1, b: P.end, to: S.corners.b + 20, plan: P, z: 0.95, y: 740, fout: 0.5, text: (_s, q) => { q.x = 480; q.y = 1240; }, extra: (s, F) => { s.tex('2\\\\cdot2\\\\cdot2\\\\cdot2=\\\\p{a}{16}', { x: 960, y: 540, s: 112, in: F(w('it has sixteen') - 0.3), tint: { a: ['var(--gold)', 0] } } as any); mark(1290, 850)(s, F); }"))
# --- torus
cp('v1/s_euler.ts','v1s_torus/_euler.ts',("G.position.x = 2.0 * q; S.position.x = lerp(-5.6, -2.0, q);","G.position.set(-0.75 * q, -1.15 * q, 0); S.position.set(lerp(-5.6, -0.75, q), 0.75, 0);"),("G.scale.setScalar(lerp(1, 0.84, q)); S.scale.setScalar(0.84)","G.scale.setScalar(lerp(1, 0.62, q)); S.scale.setScalar(0.62)"),
 ("s.tex(row(130, [[471, '\\\\p{a}{2}'], [960, '\\\\p{n}{\\\\neq}'], [1449, '\\\\p{a}{0}']]), { x: 960, y: 905, s: 130, in: [mv + 0.8, 0.01], parts: { a: mv + 0.9, n: { in: tw + 0.35, c: 'var(--gold)' } } });","for (const [q, y, a, c] of [['2', 247, mv + 0.9, ''], ['\\\\neq', 479, tw + 0.35, 'var(--gold)'], ['0', 711, mv + 0.9, '']] as any[]) s.tex(q, { x: 1304, y, s: 130, in: a, ...(c ? { c } : {}) });"))
ed('v1s_torus/s_x.ts',("'../v1/s_euler'","'./_euler'"),("a: t2, b: t3, plan: P, z: 1","a: t2, b: t3, plan: P, z: 1, ts: 0.98"),("z: 0.9, fout: 0.5, extra: mark()","z: 0.9, y: 640, to: E.toruscut.b + 4, fout: 0.5, extra: mark(1240, 800)"))
# --- scissors
cp('v3/s_05.ts','v3s_scissors/_cut.ts',("G.rotation.y = 0.05 *","G.rotation.y = Math.PI / 2 + 0.05 *"),("{ x: 560, y: 455, w: 620,","{ x: 960, y: 300, w: 470,"),("X0 = 0.15, Y = [1.35, 0.25, -0.85]","X0 = -2.16, Y = [-1.35, -2.15, -2.95]"),("so = w('something that stays the same'), fin","so = w('something that stays the same') + 30, fin"),
 ("\\\\gcd(48,18)\\\\p{a}{{}=\\\\gcd(30,18)}\\\\p{b}{{}=\\\\gcd(12,18)}\\\\p{c}{{}=\\\\gcd(12,6)}\\\\p{d}{{}=\\\\gcd(6,6)}\\\\p{e}{{}=6}","\\\\begin{aligned}\\\\gcd(48,18)&\\\\p{a}{{}=\\\\gcd(30,18)}\\\\\\\\&\\\\p{b}{{}=\\\\gcd(12,18)}\\\\\\\\&\\\\p{c}{{}=\\\\gcd(12,6)}\\\\\\\\&\\\\p{d}{{}=\\\\gcd(6,6)}\\\\p{e}{{}=6}\\\\end{aligned}"))
ed('v3s_scissors/s_x.ts',("'../v3/s_05'","'./_cut'"),("[t0, 232]), z: 0.62","[t0, 232]), z: 0.78, y: 780, text: () => false"),("both: film(S.both, { a: t0, b: t1, plan: P, z: 0.62","both: film(S.both, { a: t0, b: t1, plan: P, z: 0.54, x: 530, text: (_s, q) => { if (q.c) q.y = 1130; }"),("euclid: film(S.euclid, { a: t1, b: t2, plan: P, z: 0.62","euclid: film(S.euclid, { a: t1, b: t2, plan: P, z: 1, y: 720"),("sheet: film(S.sheet, { a: t2, b: t3, plan: P, z: 0.62","sheet: film(S.sheet, { a: t2, b: t3, plan: P, z: 0.78, y: 740, text: (src, q) => { if (src.includes('gcd')) q.y = 1290; }"),("plan: P, z: 0.62, fout: 0.5, extra: mark()","plan: P, z: 0.6, x: 540, y: 600, fout: 0.5, ts: 1.15, text: (src, q) => { if (src.includes('gcd')) { q.x = 480; q.y = 1080; } }, extra: mark(1290, 850)"))
