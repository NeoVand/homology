// the language of proofs, on a real one: every loop on a sphere can be pulled together. And the gap in it, which Peano's curve shows
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, ease, bead } from './kit';
import { slide } from './slide';
import { laid, type Emb } from '../v8/lay';
import { surf } from '../v8/surf';
import { who } from '../v1/who';
import { aroundBall, family, strip } from './peano';
import { night } from './night';
const w = words('clearly');
const K = { lang: w('proofs also have a'), ten: w('there are perhaps ten'), fast: w('and you learn them'), real: w("so let's read a real"), thm: w('theorem every loop'), prf: w('proof let gamma'), suf: w('it suffices to find a point that it misses clearly'), cl: w('clearly there is one without'), wl: w("without loss of generality it's the north pole take"), take: w('take it out spread'), spread: w('spread the rest'), pullt: w('and pull the loop together'), slow: w('let gamma be a loop gamma'), name: w('gamma is only its'), let_: w('let means that somebody'), ugly: w('you give me the ugliest'), may: w('and i may not'), suf2: w('it suffices to find a point that it misses that'), trade: w("we're trading our"), fair: w("that it's a fair"), say: w('say the loop misses'), out: w('take the point out'), opens: w('then the sphere opens'), flat: w('spread it out on'), table: w('and on a table'), walks: w('every point of it just'), so: w("so it's a fair trade"), wl2: w("without loss of generality it's the north pole that"), others: w('all the other cases'), diff: w("if it's a different"), turn: w('then turn the sphere'), cl2: w('and clearly there is'), thin: w('a thin line on'), course: w("of course there's a"), watch: w("that's the word to"), means: w('clearly means'), miss: w("here's a step missing"), doit: w('so do it'), isnt: w("it's only that this"), y90: w('in 1890'), peano: w('giuseppe peano'), every: w('that goes through every'), inv: w('he also invented'), ex: w('there exists the e'), e_: w('the e that looks'), grow: w('you can watch it grow'), step: w("at every step it's"), finer: w('and it gets finer'), end: w('and what you get in'), one: w('is still one line'), doesnt: w("but it doesn't miss"), onsph: w('and there are loops like'), wrong: w('so then the theorem'), no: w('no only this proof'), close: w('and you can close it'), cut: w('cut the loop into'), str: w('and then pull every'), after: w('one after the other'), allow: w("you're allowed to do"), then: w('and then the loop is'), hun: w('maybe a hundred'), count: w('but you can count'), never: w("and that's never enough"), now: w("so now there is a point"), books: w("and that's how it stands"), fussy: w('many lines in a proof'), stone: w('exactly that stone') };
const GOLD = '#f3c46c', TEAL = '#5fd6cf', ROSE = '#ff9dbc', IV = '#f6efdd', G = (x: string) => `<span style="color:${GOLD}">${x}</span>`, gam = '<span class="gm">γ</span>';
/** the sphere, opened at its top and bent flat: (p, q) = how far, and in which direction, from its lowest point. c = 1: a sphere; c → 0: a round sheet on the table */
const open = (c: number, sc = 1, y0 = 0): Emb => (p, q, o) => { const b = Math.hypot(p, q), k = Math.max(1e-4, c), r = b < 1e-9 ? 0 : Math.sin(k * b) / k / b, h = (1 - Math.cos(k * b)) / k; return o.set(p * r * sc, y0 + (h - 1) * sc, q * r * sc); };
/** where a direction lies on that map */
const mapOf = (v: THREE.Vector3): [number, number] => { const b = Math.acos(clamp(-v.y, -1, 1)), r = Math.hypot(v.x, v.z) || 1e-9; return [(b * v.x) / r, (b * v.z) / r]; };
/** a loop: lv 0 a plain one, lv 1 the ugliest one that somebody could find; it stays away from the top */
const H: [number, number, number, number][] = [[2, 0.75, 0.4, 1.9], [3, 0.80, 2.1, 0.2], [5, 0.62, 4.0, 2.8], [7, 0.52, 1.1, 5.1], [11, 0.38, 3.3, 0.9], [17, 0.17, 0.5, 2.2]];
const loop = (lv: number, ph = 0) => (s: number): [number, number] => { const a = 2 * Math.PI * s; let p = (1.35 + 0.15 * lv) * Math.cos(a), q = (1.35 + 0.15 * lv) * Math.sin(a); for (const [k, m, f, g] of H) { p += lv * m * Math.cos(k * a + f + ph); q += lv * m * Math.sin(k * a * (k % 2 ? 1 : -1) + g - ph); } const r = Math.hypot(p, q), R = 2.55, z = r > 1e-6 ? (R * Math.tanh(r / R)) / r : 1; return [p * z, q * z]; };
const TAU = Math.PI * 2;
/** the sphere as a printed surface, its hole as wide as wanted */
function sheetOf(g: any, order = 5) { const S = surf(g, 140, 64, 'disk', order, [24, 12]); return { S, at(t: number, c: number, sc: number, y0: number, k: number, hole = 0, rim = 0) { const E = open(c, sc, y0), b = Math.PI - 0.0005 - hole; S.at(t, (u, v, o) => E(b * v * Math.cos(TAU * u), b * v * Math.sin(TAU * u), o), { k, rim }); } }; }
const head = (s: any, x: string, a: number, b?: number, y = 122, sz = 72) => s.word(x, { x: 960, y, s: sz, c: IV, in: [a, 0.6], ...(b ? { out: [b, 0.5] } : {}) });
const css = '<style>.gm{font-family:KaTeX_Math;font-style:italic}</style>';
export const shots: Record<string, Shot> = {
	/* ten phrases that come back again and again */
	phrases: {
		a: K.lang - 0.3, b: K.thm - 0.35,
		make(s) {
			const A = ['Let … be …', 'Suppose …', 'By definition, …', 'It suffices to show …', 'Without loss of generality, …'], B = ['Clearly, …', 'Hence …', 'If and only if …', 'In particular, …', 'This proves the claim.'], it = [...A, ...B].map((x, i) => s.word(x, { x: i < 5 ? 250 : 1180, y: 250 + 145 * (i % 5), s: 70, c: IV, a: 'l', in: [K.lang + 0.5 + 0.33 * ((i % 5) * 2 + Math.floor(i / 5)), 0.6] })), hot = [0, 3, 4, 5], on = hot.map((i) => s.word([...A, ...B][i], { x: i < 5 ? 250 : 1180, y: 250 + 145 * (i % 5), s: 70, c: GOLD, a: 'l' }));
			s.on((t) => { const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), g = seg(t, K.fast + 1.1, K.fast + 2.0); it.forEach((o, i) => { o.o = end * (hot.includes(i) ? 1 - g : lerp(1, 0.45, g)); }); on.forEach((o) => { o.o = end * g; }); }); void K.real;
		}
	},
	/* the theorem and its proof, as they'd stand on a page */
	page: {
		a: K.thm - 0.35, b: K.slow - 0.35,
		make(s) {
			const X = 250, T: [string, number, number][] = [['\\textbf{Theorem.}\\text{ Every loop on a sphere can be pulled together to a single point.}', 236, K.thm - 0.1], ['\\textit{Proof.}\\text{ Let }\\gamma\\text{ be a loop on the sphere.}', 396, K.prf - 0.1], ['\\text{It suffices to find a point that it misses.}', 500, K.suf - 0.1], ['\\text{Clearly, there is one.}', 604, K.cl - 0.1], ['\\text{Without loss of generality, it is the north pole.}', 708, K.wl - 0.1], ['\\text{Take it out, spread the rest out flat, and pull the loop together.}', 812, K.take - 0.1]], L = T.map(([x, y, a], i) => s.tex(x, { x: X, y, s: i ? 54 : 46, c: i ? IV : GOLD, a: 'l', in: [a, 0.7] }));
			s.on((t) => { const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); L.forEach((o) => (o.o = end)); }); void [K.spread, K.pullt];
		}
	},
	/* let: somebody else chooses, and it may be as ugly as they like */
	ugly: {
		a: K.slow - 0.35, b: K.suf2 - 0.3,
		make(s) {
			const B = sheetOf(s), L = laid(s, 'gold', { n: 900, order: 9 }), h = head(s, css + `${G('Let')} ${gam} be a loop on the sphere.`, K.slow - 0.1), nm = s.word(gam, { x: 0, y: 0, s: 110, c: GOLD, in: [K.name - 0.2, 0.5] });
			s.on((t) => { const k = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), lv = 0.05 + 0.95 * seg(t, K.ugly - 0.3, K.ugly + 2.6), ph = 0.10 * Math.sin(0.5 * t); s.orbit(20 + 2.2 * (t - s.a), 16, 9.0, [0, 0, 0], [0, 76]); const E = open(1, 1.24, 0); /* the sphere and its loop stay: the next scene goes on with exactly this picture */ B.at(t, 1, 1.24, 0, k); const f = loop(lv, ph); L.at(t, E, f, { k, w: lerp(0.022, 0.015, lv), u: seg(t, K.slow, K.slow + 1.3) }); const e = s.cam.matrixWorld.elements, p = s.px(E(...f(0.03), new THREE.Vector3())); void e; nm.q.x = 1360; nm.q.y = 640; h.o = nm.o = end; });
			void [K.let_, K.may, ease];
		}
	},
	/* it suffices: an easier goal. Take the point out, and the sphere opens up and lies down on the table */
	unfold: {
		a: K.suf2 - 0.3, b: K.so - 0.3,
		make(s) {
			const g = new THREE.Group(); s.add(g); const B = sheetOf(g), L = laid(g, 'gold', { n: 900, order: 9 }), P = bead(V(), 'rose', 0.085), h = head(s, `${G('It suffices')} to find a point that it misses.`, K.suf2 - 0.1), tr = s.tex('\\text{a point that it misses}\\;\\;\\p{q}{\\overset{\\textstyle ?}{\\Longrightarrow}}\\;\\;\\text{pulled together}', { x: 960, y: 1020, s: 54, c: '#c9d3f2', in: [K.trade - 0.1, 0.6], out: [K.opens - 0.5, 0.5] }), rays = Array.from({ length: 14 }, () => laid(g, 'ivory', { n: 30, order: 8 })); g.add(P); const q = new THREE.Quaternion(), tilt = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0.35).normalize(), 0.95), C: [number, number] = [0.45, -0.25];
			s.on((t) => { const k = 1, en = seg(t, s.a + 0.05, s.a + 1.7), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), op = key(t, [[K.opens - 0.2, 0], [K.flat + 1.1, 1]]), c = lerp(1, 0, op), hole = 0.16 * seg(t, K.out + 0.2, K.out + 1.0) + 0.0, sc = lerp(1.24, 0.72, op), pl = seg(t, K.table + 1.0, K.walks + 2.1); g.quaternion.copy(q.copy(tilt).slerp(new THREE.Quaternion(), Math.max(seg(op, 0, 0.55), 1 - en))); s.orbit(lerp(20 + 2.2 * (t - (K.slow - 0.35)), 14 + 1.2 * (t - s.a), en), lerp(lerp(16, 14, en), 38, op), lerp(9.0, 11.2, op), [0, 0, 0], [0, lerp(76, 70, en) + 105 * Math.sin(Math.PI * clamp(op / 0.9, 0, 1))]); const y0 = lerp(0, 0.55, op), E = open(c, sc, y0); B.at(t, c, sc, y0, k * end, hole, hole > 0.01 ? 1 : 0); const f0 = loop(1, 0.1 * Math.sin(0.5 * Math.min(t, K.opens))), f = (x: number): [number, number] => { const [a, b] = f0(x); return [lerp(a, C[0], pl), lerp(b, C[1], pl)]; }; L.at(t, E, f, { k: k * end, w: lerp(0.015, 0.021, op) });
				rays.forEach((r, i) => { const a = f0(i / 14), e = win(t, K.table + 0.7, K.walks + 1.9, 0.7, 0.5); r.at(t, E, (x) => [lerp(a[0], C[0], x), lerp(a[1], C[1], x)], { k: 0.75 * e * end, w: 0.010, from: pl, run: 0 }); });
				const e = V(0, 1.24, 0), lift = seg(t, K.out + 0.1, K.out + 1.2); P.position.copy(e).multiplyScalar(1 + 0.62 * lift * lift); const pk = seg(t, K.say + 0.9, K.say + 1.4) * (1 - seg(t, K.out + 0.7, K.out + 1.4)) * end; P.scale.setScalar(Math.max(1e-3, pk)); P.visible = pk > 0.01; h.o = tr.o = end; });
			void K.fair;
		}
	},
	/* without loss of generality: whichever point it is, turn the sphere until it's on top */
	turned: {
		a: K.so - 0.3, b: K.cl2 - 0.3,
		make(s) {
			const g = new THREE.Group(); s.add(g); const B = sheetOf(g), L = laid(g, 'gold', { n: 900, order: 9 }), P = bead(V(0, 1.24, 0), 'rose', 0.085), h = head(s, `${G('Without loss of generality,')} it’s the north pole.`, K.wl2 - 0.1); g.add(P); const axis = laid(s, 'blue', { n: 4, order: 3 }); void axis; const Q = [[0.2, 1, 1.9], [1, 0.2, 1.25], [-0.6, -0.9, 1.5]].map(([x, z, a]) => new THREE.Quaternion().setFromAxisAngle(V(x, 0, z).normalize(), a)), I = new THREE.Quaternion(), nx = s.draw('path', { fill: 'none', stroke: '#9db8ff', 'stroke-width': 3, 'stroke-dasharray': '4 12', 'stroke-linecap': 'round' });
			s.on((t) => { const k = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.7, s.b - 0.05); s.orbit(-20 + 1.5 * (t - s.a), 16, 9.0, [0, 0, 0], [0, 80]); const T = [K.wl2 + 1.1, K.others - 0.2, K.others + 1.3, K.diff + 0.4, K.turn - 0.1, K.turn + 1.9]; /* on top; then somewhere else, and back on top, twice */ let q = Q[0].clone().slerp(I, seg(t, T[0], T[1])); if (t > T[1]) q = I.clone().slerp(Q[1], seg(t, T[1] + 0.1, T[2])).slerp(I, 0); if (t > T[2]) q = Q[1].clone().slerp(Q[2], seg(t, T[2] + 0.1, T[3])); if (t > T[4]) q = Q[2].clone().slerp(I, seg(t, T[4], T[5])); g.quaternion.copy(q); /* the sphere stays for the next scene */ B.at(t, 1, 1.24, 0, k); L.at(t, open(1, 1.24, 0), loop(1, 0.1), { k, w: 0.015 }); P.visible = k * end > 0.01; P.scale.setScalar(Math.max(1e-3, k * end * (1 + 0.3 * win(t, T[5] - 0.2, T[5] + 0.5, 0.2, 0.4)))); const a = s.px(V(0, 1.30, 0)), b = s.px(V(0, 1.56, 0)); nx.setAttribute('d', `M ${a[0]} ${a[1] - 16} L ${b[0]} ${b[1]}`); nx.setAttribute('opacity', String(end * seg(t, K.wl2 + 0.5, K.wl2 + 1.2))); h.o = end; });
		}
	},
	/* clearly: here's a step missing */
	clearly: {
		a: K.cl2 - 0.3, b: K.isnt - 0.3,
		make(s) {
			const B = sheetOf(s), L = laid(s, 'gold', { n: 900, order: 9 }), h = head(s, `${G('Clearly,')} there is one.`, K.cl2 - 0.1, K.watch - 0.2), cl = s.word('Clearly', { x: 960, y: 400, s: 200, c: ROSE, it: true, in: [K.watch + 0.1, 0.6] }), m = s.word('“Here’s a step missing, and I think', { x: 960, y: 640, s: 76, c: IV, it: true, in: [K.miss - 0.1, 0.6] }), m2 = s.word('you can fill it in yourself.”', { x: 960, y: 732, s: 76, c: IV, it: true, in: [K.miss + 1.3, 0.6] }), d = s.word('So do it.', { x: 960, y: 880, s: 84, c: GOLD, in: [K.doit - 0.35, 0.4] });
			s.on((t) => { const off = 1 - seg(t, K.watch - 0.5, K.watch + 0.2), k = off, en = seg(t, s.a + 0.05, s.a + 2.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05); s.orbit(lerp(-20 + 1.5 * (t - (K.so - 0.3)), 30 + 4 * (t - s.a), en), 16, 9.0, [0, 0, 0], [0, lerp(80, 76, en)]); B.at(t, 1, 1.24, 0, k); L.at(t, open(1, 1.24, 0), loop(lerp(1, 0.35, en), lerp(0.1, 0.3, en)), { k, w: lerp(0.015, 0.008, en) }); h.o = 1; [cl, m, m2, d].forEach((o) => (o.o = end)); });
			void [K.thin, K.course, K.means];
		}
	},
	/* Peano, 1890: a curve through every point of a square. And the E that looks the other way */
	peano: {
		a: K.isnt - 0.3, b: K.grow - 0.25,
		async make(s) {
			const W = await who(s, 'peano', { x: 430, y: 430, w: 560, in: [K.y90 + 0.6, 1.0], size: 60 }), yr = s.word('1890', { x: 1330, y: 150, s: 88, c: GOLD, in: [K.peano + 0.1, 0.6], out: [K.inv - 0.5, 0.5] }), F = family(5), Q = Array.from({ length: F.N }, () => V()), S = strip(s, F.N, 6, false), o: [number, number] = [0, 0], up = (_: THREE.Vector3, v: THREE.Vector3) => v.set(0, 0, 1), fr = s.draw('rect', { x: 1040, y: 230, width: 580, height: 580, fill: 'none', stroke: '#8fa0d8', 'stroke-width': 2.5, 'stroke-opacity': 0.7 }), E = s.tex('\\exists', { x: 1330, y: 460, s: 330, c: GOLD, in: [K.inv + 0.9, 0.5] }), nt = s.word(`${G('Clearly,')} there is one.`, { x: 960, y: 500, s: 110, c: IV, in: [s.a + 0.1, 0.5], out: [K.y90 - 0.5, 0.5] }), sk = s.draw('line', { x1: 560, x2: 560, y1: 512, y2: 512, stroke: '#ff7fa8', 'stroke-width': 7, 'stroke-linecap': 'round' }), ew = s.word('there exists', { x: 1330, y: 730, s: 76, c: IV, it: true, in: [K.ex + 0.3, 0.5] });
			s.on((t) => { const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), off = 1 - seg(t, K.inv - 0.6, K.inv + 0.1), k = seg(t, K.peano + 0.3, K.peano + 1.1) * off; s.orbit(0, 0, 10, [0, 0, 0]); const U = 540 / (10 * Math.tan((12 * Math.PI) / 180)); for (let i = 0; i < F.N; i++) { F.at(5, i, o); Q[i].set((1040 + 580 * o[0] - 960) / U, (540 - (230 + 580 * (1 - o[1]))) / U, 0); } S.at(Q, up, 0.0125, k, { b: clamp((t - K.every + 0.8) / 2.6) * 1.001 }); fr.setAttribute('opacity', String(k)); const q = seg(t, K.isnt + 1.5, K.isnt + 2.2); sk.setAttribute('x2', String(560 + 800 * q)); sk.setAttribute('opacity', String((q > 0.002 ? 1 : 0) * (1 - seg(t, K.y90 - 0.5, K.y90)))); [...W, yr, E, ew].forEach((x) => (x.o = end)); });
			slide(s, W, K.peano - 0.9, 1.2); void K.e_;
		}
	},
	/* it grows: at every step one line, finer and finer; then the same on a sphere */
	grow: {
		a: K.grow - 0.25, b: K.wrong - 0.3,
		make(s) {
			const F = family(6), Q = Array.from({ length: F.N }, () => V()), S = strip(s, F.N, 7), o: [number, number] = [0, 0], A = V(), BS = sheetOf(s, 4), NI = night(s, 2), W0 = 3.3, UV: [number, number][] = Array.from({ length: F.N }, () => [0, 0]), D = [V(), V(), V(), V()], e1 = 2e-3, cl1 = (x: number) => Math.min(1, Math.max(0, x)), put = (x: number, y: number, f: number, to: THREE.Vector3) => { aroundBall([x, y], to).multiplyScalar(1.25 * f); to.x += (1 - f) * (x - 0.5) * W0; to.y += (1 - f) * (y - 0.5) * W0; return to; }; void NI;
			s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), k = seg(t, s.a, s.a + 0.6) * end, ord = key(t, [[K.grow + 0.5, 1], [K.step + 0.4, 2], [K.finer, 3.0], [K.finer + 1.6, 4.0], [K.end + 0.6, 5], [K.end + 2.2, 6]]), fold = seg(t, K.onsph - 0.6, K.onsph + 2.7); s.orbit(lerp(0, 24, fold) + 6 * seg(t, K.onsph, s.b) , lerp(0, 16, fold), 9.3, [0, 0, 0], [0, 0]); const cur = Math.min(6, ord); /* as many points as the finest of the two needs */ const need = 4 ** Math.min(6, Math.ceil(cur + 1e-6)) + 1, st = (F.N - 1) / (need - 1), L: THREE.Vector3[] = []; for (let j = 0; j < need; j++) { const i = Math.round(j * st); F.at(cur, i, o); UV[j][0] = o[0]; UV[j][1] = o[1]; L.push(Q[j].copy(put(o[0], o[1], fold, A))); } /* the ribbon lies flat on the cloth everywhere: the true normal of the cloth at this moment */ S.at(L, (p, v, i) => { if (fold < 0.001) return v.set(0, 0, 1); const [x, y] = UV[i]; put(cl1(x + e1), y, fold, D[0]).sub(put(cl1(x - e1), y, fold, D[1])); put(x, cl1(y + e1), fold, D[2]).sub(put(x, cl1(y - e1), fold, D[3])); v.crossVectors(D[0], D[2]); return v.lengthSq() > 1e-14 ? v.normalize() : v.copy(p).normalize(); }, lerp(0.060, 0.0115, seg(cur, 1, 5.6)) * lerp(1, 1.1, fold), k, { b: clamp((t - K.grow + 0.1) / 1.2) * 1.001, far: lerp(1, 0.16, seg(fold, 0.05, 0.3)), run: [(t * 0.09) % 1, 0.9 * seg(t, K.one - 0.2, K.one + 0.6)] });
				/* the sphere grows inside the cloth, so that it covers the far side little by little */ BS.at(t, 1, Math.max(0.01, 1.235 * fold * seg(fold, 0.12, 0.6)), 0, k * seg(fold, 0.12, 0.3)); });
			void K.doesnt;
		}
	},
	/* the gap is closed: cut the loop, and pull every piece straight */
	mend: {
		a: K.wrong - 0.3, b: K.books - 0.3,
		make(s) {
			const B = sheetOf(s), M = 16, L = Array.from({ length: M }, (_, i) => laid(s, i % 2 ? 'teal' : 'gold', { n: 80, order: 9 })), N2 = 90, FI = laid(s, 'gold', { n: 1080, order: 9 }), cuts = Array.from({ length: M }, () => { const b = bead(V(), 'ivory' as any, 0.045); s.add(b); return b; }), P = bead(V(), 'rose', 0.085), q = s.word('So the theorem is wrong?', { x: 960, y: 122, s: 76, c: ROSE, it: true, in: [K.wrong, 0.6], out: [K.close - 0.2, 0.5] }), h1 = head(s, 'Cut it into short pieces,', K.cut - 0.1, K.then - 0.3, 92, 64), h2 = head(s, 'and pull every piece straight.', K.str - 0.1, K.then - 0.3, 170, 64), ms = head(s, 'Now there is a point that it misses.', K.now - 0.9, undefined, 122, 72); s.add(P);
			const f = loop(1, 0.1), E = open(1, 1.24, 0), U = (x: number) => { const o = new THREE.Vector3(); open(1, 1, 0)(...f(x), o); return o.normalize(); }, sl = (a: THREE.Vector3, b: THREE.Vector3, x: number) => { const d = Math.acos(clamp(a.dot(b), -1, 1)); return d < 1e-5 ? a.clone() : a.clone().multiplyScalar(Math.sin((1 - x) * d) / Math.sin(d)).addScaledVector(b, Math.sin(x * d) / Math.sin(d)); }, EN = Array.from({ length: M + 1 }, (_, i) => U(((i % M) + 0.705) / M)), FN = Array.from({ length: N2 + 1 }, (_, i) => U((i % N2) / N2)), PV = V(0.55, 0.80, 0.42).normalize();
			s.on((t) => { const k = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.7, s.b - 0.05); s.orbit(18 + 1.6 * (t - s.a), 16, 9.0, [0, 0, 0], [0, 80]); B.at(t, 1, 1.24, 0, k * end); const two = seg(t, K.hun - 0.8, K.hun - 0.25), plain = 1 - seg(t, K.cut - 0.1, K.cut + 0.5); FI.at(t, E, t < K.then ? f : (x) => { const z = x * N2, i = Math.min(N2 - 1, Math.floor(z)); return mapOf(sl(FN[i], FN[i + 1], z - i)); }, { k: k * end * (t < K.then ? plain : t > K.hun - 0.3 ? 1 : 0), w: 0.015, u: t < K.then ? 1 : seg(t, K.hun - 0.25, K.hun + 1.3) });
				L.forEach((l, i) => { const e = seg(t, K.str + 0.3 + 0.27 * i, K.str + 0.95 + 0.27 * i), a = EN[i], b = EN[i + 1]; l.at(t, E, (x) => { const p = f((i + x + 0.705) / M); if (e <= 0) return p; const v = new THREE.Vector3(); open(1, 1, 0)(...p, v); return mapOf(v.normalize().lerp(sl(a, b, x), e).normalize()); }, { k: (1 - plain) * (1 - two) * end, w: 0.017 }); cuts[i].position.copy(a).multiplyScalar(1.25); const ck = seg(t, K.cut + 0.05 * i, K.cut + 0.35 + 0.05 * i) * (1 - two) * end; cuts[i].scale.setScalar(Math.max(1e-3, ck)); cuts[i].visible = ck > 0.01; });
				P.position.copy(PV).multiplyScalar(1.25); const pk = seg(t, K.now + 0.2, K.now + 0.8) * end * (1 + 0.25 * Math.sin(5 * (t - K.now)) * Math.exp(-1.2 * Math.max(0, t - K.now))); P.scale.setScalar(Math.max(1e-3, pk)); P.visible = pk > 0.01; [q, h1, h2, ms].forEach((o) => (o.o = end)); });
			void [K.no, K.after, K.allow, K.count, K.never];
		}
	},
	/* and that's how it stands in the books: one more line, which looks fussy */
	book: {
		a: K.books - 0.3, b: w('exactly that stone', true) + 2.2,
		make(s) {
			const X = 250, T: [string, number, string][] = [['\\textit{Proof.}\\text{ Let }\\gamma\\text{ be a loop on the sphere.}', 250, IV], ['\\text{First we cut }\\gamma\\text{ into finitely many pieces and pull each one straight.}', 372, GOLD], ['\\text{It suffices to find a point that it misses.}', 494, IV], ['\\text{Finitely many straight pieces never fill a sphere, so there is one.}', 616, GOLD], ['\\text{Without loss of generality, it is the north pole.}', 738, IV], ['\\text{Take it out, spread the rest out flat, and pull the loop together.}', 860, IV]], L = T.map(([x, y, c], i) => s.tex(x, { x: X, y, s: 54, c, a: 'l', in: [K.books + (c === GOLD ? 1.2 + 0.4 * (i > 2 ? 1 : 0) : 0), 0.7] }));
			s.on((t) => { const end = 1 - seg(t, s.b - 0.8, s.b - 0.05), g = seg(t, K.fussy, K.fussy + 0.8); L.forEach((o, i) => (o.o = end * (T[i][2] === GOLD ? 1 : lerp(1, 0.5, g)))); }); void [K.stone, TEAL];
		}
	}
};
