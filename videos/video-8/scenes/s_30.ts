// a house is built on the ground: a word, a helper, a goal, a present; and a stone is pulled out
import { llama } from './anim';
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, TAU, line, straight, bead, ball, setGlassFade } from './kit';
import { stand } from '../v7/hs';
import { tip } from './geo';
import { pic } from './pic';
import { house, SPOT, type HouseAt } from './house';
import { corner3, onBall, inDisk } from './corner';
import { disk3 } from './disk3';
import { hyp, through, type C2 } from './disk';
import { figLemma, figTri, figQuad } from './fig';
import { leader } from './leader';
import { qmark, hops } from './qm';
import { Earth, picture } from '../v5/globe';
const w = words('house'), GO = '#f3c46c', IV = '#f6efdd', TE = '#5fd6cf', RO = '#f28db6';
const N = { a: w('so now we have'), build: w("let's build a house"), who: w("and see who's who"), pl: w("we'll take euclid's"), five: w('with all five'), first: w('and first of all'), def: w('two lines in a plane'), isdef: w("that's a definition"), noth: w("there's nothing to prove"), name: w('it gives a name'), some: w("but there's something to try"), take: w('take a few of its'), slip: w('and see what slips'), leave: w('if we leave out'), then: w('then these two are'), one: w('one runs over'), other: w('and the other one runs'), nev: w('they never meet and'), nob: w('and nobody would'), those: w("so that's what those"), know: w("and then we'd like"), ang: w('what do the three angles'), help: w('we need a little helper'), two: w('here are two parallel'), cr: w('and one that crosses'), eq: w('then these two angles'), exc: w("by itself that isn't"), lem: w('is called a lemma'), notl: w('not a llama'), greek: w("it's greek and"), tk: w('something that you take'), prov: w('you prove it once'), pock: w('you put it in your pocket'), out: w('and you take it out'), now: w('and we need it right now'), tri: w("here's a triangle any"), any: w('any triangle through'), draw: w('we draw the line'), t1: w('this angle down here'), t1b: w('is equal to that one up'), l1: w("that's our lemma and"), t2: w('and this one is equal'), l2: w("that's our lemma again"), side: w('and now all three'), str: w('they make a straight'), half: w("that's half a turn a hundred"), deg: w("that's half a turn a hundred") + 1.15, aft: w("and that's what we were after"), thm: w('is called a theorem'), lap: w('and now something falls'), cut: w('cut any shape'), into: w('into two triangles'), tw: w("that's twice half"), four: w('so its four angles'), cost: w('it cost us'), cor: w("that's called a corollary"), rome: w('in rome that was'), so: w('so the helper'), goal: w('the goal and the present'), pres: w('the present at the end'), log: w("for logic there's"), true_: w("they're all true"), proof: w('and they all have'), wrd: w('the word on top'), fam: w('and sometimes the helper'), snake: w('the snake lemma'), mov: w('in the movies'), film: w('a film from 1980'), last: w('to the last'), what: w('but what really counts'), stands: w("it's what stands on what"), on: w("so here's our house"), lights: w('with all its lights'), away: w('and now we pull out'), only: w('only the fifth'), ld: w('the lemma goes dark'), td: w('and the theorem because'), cd: w('and the corollary because'), like: w("and it's really like that"), pole: w('start at the north'), eqt: w('and go down to'), quar: w('a quarter of the way'), up: w('and back up'), three: w('three right angles'), much: w("that's much too much"), dsk: w("and in bolyai's world"), lit: w("it's always too little"), tells: w('so if somebody tells'), good: w("there's a very good"), ans: w('where') };
const pop = (b: any, P: THREE.Vector3, k: number) => { b.position.copy(P); b.scale.setScalar(Math.max(1e-3, k)); b.visible = k > 0.01; };
const smooth = (x: number) => x * x * (3 - 2 * x);
/** the brass plate with the definition; the words in the middle can go and come back */
async function plateOf(s: any, order: number) { const B = await pic(s, 'plate', order), q = s.word('<div style="text-align:center;line-height:1.16">Two lines <span class="q-pl">in a plane</span> are<br>parallel if they never meet.</div>', { x: 960, y: 200, s: 78, c: '#3a2408', w: 560, in: [-9, 0.1] }); q.el.style.textShadow = '0 1.5px 0 rgba(255,236,184,.62)'; const e = q.el.querySelector('.q-pl') as HTMLElement; e.style.textShadow = '0 1.5px 0 rgba(255,236,184,.62)'; return { at(x: number, y: number, W: number, k: number, pl = 1, hot = 0) { B.at({ x, y, w: W, k }); q.q.x = x; q.q.y = y - 3; q.k = W / 1180; q.o = k; e.style.opacity = String(pl); e.style.color = hot > 0.5 ? '#a01c3c' : '#3a2408'; } }; }
/** the little house at the right that grows along */
const SIDE: HouseAt = { x: 1500, y: 556, w: 1330, cut: true };
export const shots: Record<string, Shot> = {
	build: {
		a: N.a - 0.4, b: N.def - 0.3,
		async make(s) {
			const H = await house(s, 2), nm = ['I', 'II', 'III', 'IV', 'V'].map((x, i) => s.word(x, { x: 0, y: 0, s: 64, c: GO, in: [N.five - 0.1 + 0.16 * i, 0.5] })), D = stand(s), Q = qmark(D.g, 30);
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.1), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), gh = win(t, N.build, N.first + 0.2, 0.9, 0.9) * 0.28, z = key(t, [[s.a - 1, 1.10], [s.b + 1, 1.0]]), h = { x: 960, y: 548 - 40 * (z - 1), w: 1936 * z }; H.at(t, { ...h, k: up * end, ax: 1, st: [0, 1, 2, 3, 4].map((i) => 0.25 + 0.75 * seg(t, N.five - 0.2 + 0.16 * i, N.five + 0.3 + 0.16 * i)), built: [gh, gh, gh] }); nm.forEach((o, i) => { const p = H.spot(h, SPOT.stone(i)); o.q.x = p[0]; o.q.y = p[1]; o.k = z; o.o = end; }); const hp = hops(t, [N.first + 0.5, N.first + 1.15], 0.55), x = hp.i < 0 ? lerp(620, 880, hp.x) : hp.i === 0 ? lerp(880, 960, hp.x) : 960; Q.at(t, D.P(x, 822 - 150 * hp.y), 1.5, seg(t, N.first, N.first + 0.25) * end, { sq: hp.sq, tl: 0.06, ry: 0.2 }); });
			void [N.who, clamp, IV];
		}
	},
	/* a definition: a brass plate at the door. Nothing to prove, nothing to believe */
	define: {
		a: N.def - 0.45, b: N.one - 0.3,
		async make(s) {
			const D = stand(s), P = await plateOf(s, 20), H = await house(s, 2), M = await pic(s, 'plate', 6), h = s.word('definition', { x: 330, y: 560, s: 88, c: GO, in: [N.isdef - 0.1, 0.6], out: [N.some - 0.4, 0.5] }), th = (c: any, o = {}) => line(s, () => {}, c, { width: 3.0, halo: 17, waves: 1.0, order: 8, depth: false, ...o }, 160), A = th('gold'), B = th('teal'), run = [bead(V(), 'gold', 0.085, 12), bead(V(), 'teal', 0.085, 12)], fr = [0, 1, 2, 3].map(() => th('blue', { width: 1.5, halo: 8, order: 4 })); s.add(...run);
			s.on((t) => {
				s.orbit(key(t, [[s.a - 1, -20], [N.then, -12], [s.b + 1, 4]]), key(t, [[N.def, 38], [N.then, 26], [s.b + 1, 18]]), 25.5, [0, -0.6, 0], [-385, 218]); D.at(); const up = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), pk = seg(t, N.def - 0.1, N.def + 0.9) * (1 - 0.95 * seg(t, N.leave + 0.5, N.leave + 1.5)) * end, tw = seg(t, N.then - 0.1, N.then + 1.5);
				H.at(t, { ...SIDE, k: up * end, ax: 0.7, built: [0.25, 0.10, 0.05] }); const pd = H.spot(SIDE, SPOT.pillarL), kd = seg(t, N.isdef - 0.1, N.isdef + 0.6) * end; M.at({ x: pd[0], y: pd[1], w: 76 * (1 + 0.8 * win(t, N.isdef - 0.1, N.isdef + 1.2, 0.3, 0.6)), k: kd, l: 1.1 });
				const ga = seg(t, N.leave + 0.35, N.leave + 1.0); P.at(575, 250, 1010, seg(t, N.def - 0.4, N.def + 0.5) * end, 1 - 0.88 * ga, win(t, N.take + 0.2, N.leave + 0.5, 0.3, 0.2)); h.o = end;
				/* the plane: a rim of light; in it two lines, and two lights that run side by side for ever */ const E = [V(-4.6, -1, 2.3), V(4.6, -1, 2.3), V(4.6, -1, -2.3), V(-4.6, -1, -2.3)]; fr.forEach((l, i) => { l.lay(straight(E[i], E[(i + 1) % 4])); l.at(t, 1, 0.85 * pk); }); const ex = lerp(4.6, 5.0, tw); A.lay(straight(V(-ex, -1, 0.9), V(ex, -1, 0.9))); A.at(t, seg(t, N.def + 0.3, N.def + 1.3), 1.15 * end); const a = 1.15 * tw, y = -1 + 1.25 * tw; B.lay(straight(V(-ex * Math.cos(a), y, -0.9 + 0.9 * tw - ex * Math.sin(a) * 0.9), V(ex * Math.cos(a), y, -0.9 + 0.9 * tw + ex * Math.sin(a) * 0.9))); B.at(t, seg(t, N.def + 0.5, N.def + 1.5), 1.15 * end); run.forEach((b, i) => { const u = ((t - N.def - 1.6) / 3.4) % 1, x = lerp(-4.55, 4.55, u); pop(b, V(x, -1, i ? -0.9 : 0.9), t > N.def + 1.6 ? win(u, 0, 1, 0.08, 0.08) * (1 - seg(t, N.leave - 0.4, N.leave + 0.1)) * end : 0); });
			});
			void [N.noth, N.name, N.slip];
		}
	},
	bridge: {
		a: N.one - 0.35, b: N.know - 0.3,
		async make(s) {
			const D = stand(s), P = await plateOf(s, 20), B = await pic(s, 'bridge4', 1, { rim: 0.8 }), th = (c: any) => line(s, () => {}, c, { width: 3.2, halo: 20, waves: 1.0, order: 8, depth: false }, 160), A = th('teal'), C = th('gold'), dots = Array.from({ length: 4 }, () => bead(V(), 'ivory' as any, 0.06, 12)); s.add(...dots);
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), z = key(t, [[s.a - 1, 1.36], [s.b + 1, 1.26]]), cy = 540 + 4 * z, X = (x: number) => 960 + (x - 768) * z, Y = (y: number) => cy + (y - 512) * z; B.at({ x: 960, y: cy, w: 1536 * z, k: up * end, l: lerp(0.92, 0.62, seg(t, N.nob, N.nob + 0.8)) }); const y0 = Y(352), x1 = X(764);
				A.lay(straight(D.P(-20, y0), D.P(1940, y0))); A.at(t, seg(t, N.one + 0.1, N.one + 1.5), 1.2 * end); C.lay(straight(D.P(x1, Y(724)), D.P(x1, 1100))); C.at(t, seg(t, N.other + 0.1, N.other + 1.3), 1.2 * end);
				dots.forEach((d, i) => { const over = i < 2, x = (t - (over ? N.one + 1.0 : N.other + 1.0)) / 3.2 + 0.5 * (i % 2), u = x - Math.floor(x), on = x > 0 ? up : 0; if (over) pop(d, D.P(lerp(-40, 1960, u), y0), on * end); else { const p = u ** 2.4; pop(d, D.P(x1, lerp(Y(724), 1120, p)), on * end * lerp(0.2, 1.4, p)); } });
				const k = seg(t, N.nob + 0.2, N.nob + 1.1), bk = seg(t, N.those - 0.1, N.those + 0.6); P.at(960, 160 - 34 * (1 - k), 630, k * end, lerp(0.12, 1, bk), win(t, N.those, N.those + 1.6, 0.2, 0.4));
			});
			void N.nev;
		}
	},
	/* a question, and a little helper: the arch */
	helper: {
		a: N.know - 0.35, b: N.notl - 0.3,
		async make(s) {
			const D = stand(s), H = await house(s, 2), M = await pic(s, 'plate', 6), T = figTri(D.g), L = figLemma(D.g), h = s.word('lemma', { x: 590, y: 170, s: 100, c: GO, in: [N.lem, 0.6] }), Q = qmark(D.g, 30);
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), k1 = 1 - seg(t, N.two - 0.75, N.two - 0.05), k2 = seg(t, N.two - 0.3, N.two), ar = seg(t, N.lem - 0.2, N.lem + 1.3); H.at(t, { ...SIDE, k: up * end, ax: 0.8, lem: ar, built: [lerp(0.25, 1, ar), 0.10, 0.05] }); const pd = H.spot(SIDE, SPOT.pillarL); M.at({ x: pd[0], y: pd[1], w: 76, k: up * end, l: 1.05 });
				T.at(t, D.P(575, 590), 2.0, k1, { u: seg(t, s.a + 0.4, N.ang), p: 0, a: seg(t, N.ang + 0.2, N.ang + 0.6), b: seg(t, N.ang + 0.45, N.ang + 0.85), c: seg(t, N.ang + 0.7, N.ang + 1.1), ua: 0, ub: 0 }); { const hp = hops(t, [N.ang + 1.0, N.ang + 1.6], 0.5), x = 648; Q.at(t, D.P(x, 742 - 50 * hp.y), 0.60, seg(t, N.ang + 0.55, N.ang + 0.8) * k1 * end, { sq: hp.sq, ry: 0.2 }); }
				L.at(t, D.P(590, 590), 2.35, k2 * end, seg(t, N.two - 0.1, N.two + 1.2), seg(t, N.cr, N.cr + 0.9), seg(t, N.eq, N.eq + 0.5), Math.max(0.0001 * seg(t, N.eq + 0.7, N.eq + 0.8), seg(t, N.eq + 0.8, N.eq + 2.4) - seg(t, N.exc + 0.3, N.exc + 1.7) + seg(t, N.exc + 2.3, N.exc + 3.8))); h.o = end; });
			void N.help;
		}
	},
	pocket: {
		a: N.notl - 0.35, b: N.now - 0.3,
		async make(s) {
			const D = stand(s), Pk = await pic(s, 'pocket4', 1, { rim: 0.6 }), Pf = await pic(s, 'pocket4', 30, { rim: 0.6 }), Ll = await llama(s, 12), L = figLemma(D.g); L.g.traverse((o: any) => { if (o.isMesh) o.renderOrder += 12; });
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), ll = win(t, s.a + 0.05, N.greek - 0.25, 0.4, 0.5), k = seg(t, N.greek + 0.3, N.greek + 1.1) * end, z = key(t, [[N.greek - 1, 1.42], [s.b + 1, 1.5]]), /* a little to the right, so that the buttons are out of the picture instead of cut in half */ cx = 960 + 68 + (768 - 746) * z, cy = 600 + (512 - 500) * z, Y = (y: number) => cy + (y - 512) * z, A = { x: cx, y: cy, w: 1536 * z, l: 0.95 }; Ll.at({ x: 960, y: 1000, w: 900, k: ll }, { turn: seg(t, s.a + 0.1, s.a + 0.9), blink: win(t, N.notl + 0.85, N.notl + 1.05, 0.1, 0.12) }); Pk.at({ ...A, k }); const edge = Y(519); Pf.at({ ...A, k, clip: [-10, edge, 1930, 1090], soft: 2.5 });
				/* once proved, in it goes; and out again, whenever one needs it */ const put = seg(t, N.pock + 0.1, N.pock + 1.5), out = seg(t, N.out + 0.4, N.out + 1.8), dn = put - 0.96 * out, ck = seg(t, N.tk - 0.2, N.tk + 0.5) * end, y = lerp(270, edge + 215, dn); L.at(t, D.P(1020, y), 1.12, ck, 1, 1, seg(t, N.prov, N.prov + 0.4), seg(t, N.prov + 0.3, N.prov + 1.2), 1.18);
			});
		}
	},
	/* the goal: the hall with its dome */
	theorem: {
		a: N.now - 0.35, b: N.lap - 0.3,
		async make(s) {
			const D = stand(s), H = await house(s, 2), M = await pic(s, 'plate', 6), T = figTri(D.g), h = s.word('theorem', { x: 590, y: 150, s: 100, c: GO, in: [N.thm, 0.6] }), n = s.tex('180^\\circ', { x: 590, y: 950, s: 130, c: IV, in: [N.deg - 0.1, 0.7] }), TH = [0, 1].map(() => line(D.g, () => {}, 'gold', { width: 2.4, halo: 14, waves: 1.0, order: 12, depth: false }, 80)), rn = [0, 1].map(() => { const b = bead(V(), 'gold', 0.07, 13); D.g.add(b); return b; });
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), one = seg(t, N.str - 0.2, N.str + 0.6), hl = seg(t, N.thm - 0.2, N.thm + 1.3), h1 = win(t, N.l1 - 0.1, N.l1 + 1.0, 0.25, 0.6), h2 = win(t, N.l2 - 0.1, N.l2 + 1.0, 0.25, 0.6); H.at(t, { ...SIDE, k: up * end, ax: 0.8, lem: 0.62 + 0.38 * Math.max(h1, h2, hl), thm: hl, l: 1 + 0.10 * Math.max(h1, h2), built: [1, lerp(0.10, 1, hl), 0.05] }); const pd = H.spot(SIDE, SPOT.pillarL); M.at({ x: pd[0], y: pd[1], w: 76, k: up * end, l: 1.05 }); const P0 = D.P(575, 590); T.at(t, P0, 2.15, end, { u: seg(t, N.tri - 0.8, N.any + 0.1), p: seg(t, N.draw - 0.1, N.draw + 1.2), a: seg(t, N.t1 - 0.05, N.t1 + 0.4), b: seg(t, N.t2 - 0.05, N.t2 + 0.4), c: seg(t, N.side - 0.05, N.side + 0.4), ua: seg(t, N.t1b - 0.1, N.t1b + 1.3), ub: seg(t, N.t2 + 0.8, N.t2 + 2.2), one });
				/* the lemma is used: from the arch a light runs over to the angle */ const A0 = H.spot(SIDE, [0.46, 0.60]); [[N.l1, T.A], [N.l2, T.B]].forEach(([T0, q]: any, i) => { const a = D.P(A0[0], A0[1]), b = V(P0.x + 2.15 * T.C.x + (i ? 0.45 : -0.45), P0.y + 2.15 * T.C.y + 0.30), f = (x: number, o: THREE.Vector3) => o.set(lerp(a.x, b.x, x), lerp(a.y, b.y, smooth(x)) + 0.35 * Math.sin(Math.PI * x), 0), u = seg(t, T0 - 0.25, T0 + 0.45), ou = 1 - seg(t, T0 + 1.0, T0 + 1.6); void q; TH[i].lay(f); TH[i].at(t, u, 1.1 * ou * end * (u > 0 ? 1 : 0)); const v = V(); f(u, v); pop(rn[i], v, (u > 0.01 ? 1 : 0) * ou * end); }); h.o = n.o = end;
			});
			void [N.half, N.aft];
		}
	},
	/* and a present: the garland and the lantern */
	corollary: {
		a: N.lap - 0.35, b: N.so - 0.3,
		async make(s) {
			const D = stand(s), H = await house(s, 2), M = await pic(s, 'plate', 6), Q = figQuad(D.g), h = s.word('corollary', { x: 590, y: 130, s: 100, c: GO, in: [N.cor, 0.6] }), n = [0, 1].map((i) => s.tex('180^\\circ', { x: 0, y: 0, s: 78, c: IV, in: [N.tw + 0.1 + 0.3 * i, 0.5], out: [N.four - 0.2, 0.4] })), f = s.tex('360^\\circ', { x: 700, y: 905, s: 104, c: IV, in: [N.four + 1.9, 0.6] });
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), co = seg(t, N.cor - 0.2, N.rome + 1.2); H.at(t, { ...SIDE, k: up * end, ax: 0.8, lem: 1, thm: 1, cor: co, built: [1, 1, lerp(0.05, 1, co)] }); const pd = H.spot(SIDE, SPOT.pillarL); M.at({ x: pd[0], y: pd[1], w: 76, k: up * end, l: 1.05 }); const S = 1.75, P = D.P(470, 480), O = V((430 - 470) / D.U / S, (480 - 885) / D.U / S, 0), ff = seg(t, N.four - 0.1, N.four + 2.3); Q.at(t, P, S, end, { u: seg(t, s.a + 0.2, N.cut + 0.6), v: seg(t, N.into - 0.3, N.into + 0.6), w: seg(t, N.four - 0.6, N.four), f: ff, O, R: 0.40 }); const at = (x: number, y: number) => [470 + x * S * D.U, 480 - y * S * D.U]; [[-0.30, -0.24], [0.48, 0.16]].forEach(([x, y], i) => { [n[i].q.x, n[i].q.y] = at(x, y); n[i].o = end; }); h.o = f.o = end;
			});
			void N.cost;
		}
	},
	/* helper, goal, present: for logic no difference, they are all true. And one helper has become a film star */
	names: {
		a: N.so - 0.35, b: w("there's one from homology") - 0.25,
		async make(s) {
			const D = stand(s), H = await house(s, 2), M = await pic(s, 'plate', 6), L: [string, number, readonly number[], [number, number], 'l' | 'r'][] = [['the helper', N.so + 0.2, [0.572, 0.60], [1400, 650], 'l'], ['the goal', N.goal, [0.402, 0.40], [530, 470], 'r'], ['the present', N.pres, [0.610, 0.238], [1400, 250], 'l']], it = L.map(([x, a, , p, d]) => s.word(x, { x: p[0], y: p[1], s: 82, a: d, c: IV, in: [a - 0.1, 0.5], out: [N.fam - 0.5, 0.5] })), ln = L.map(() => line(D.g, () => {}, 'gold', { width: 1.7, halo: 9, waves: 0.8, order: 9, depth: false }, 40));
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), go = seg(t, N.fam + 0.2, s.b + 0.2), z = lerp(1.0, 2.9, go * go), h = { x: 960, y: 544 + (0.5 - lerp(0.5, 0.68, go)) * 1936 * z * 0.5625, w: 1936 * z }, pu = (a: number, b: number) => 0.55 + 0.45 * win(t, a - 0.1, b, 0.3, 0.7), all = seg(t, N.log, N.true_), g1 = Math.max(pu(N.so + 0.2, N.goal), all), g2 = Math.max(pu(N.goal, N.pres), all), g3 = Math.max(pu(N.pres, N.pres + 1.4), all), dk = 1 - 0.8 * go; H.at(t, { ...h, k: up * end, ax: 1 * dk, lem: Math.max(g1, go), thm: g2 * dk, cor: g3 * dk, l: 1 + 0.06 * win(t, N.true_, N.wrd, 0.4, 0.8) }); const pd = H.spot(h, SPOT.pillarL); M.at({ x: pd[0], y: pd[1], w: 92 * z, k: up * end * (1 - go), l: 1.05 });
				L.forEach(([, a, p, q, d], i) => { const e = H.spot(h, p), x0 = q[0] + (d === 'l' ? -22 : 22), y0 = q[1] + 6, ou = 1 - seg(t, N.fam - 0.5, N.fam); ln[i].lay((x: number, o: THREE.Vector3) => o.copy(D.P(lerp(x0, e[0], x), lerp(y0, e[1], smooth(x))))); ln[i].at(t, seg(t, a, a + 0.6), 0.95 * end * ou * seg(t, a, a + 0.2)); it[i].o = end; it[i].k = 1 + 0.05 * win(t, N.wrd, N.wrd + 2, 0.4, 0.6); }); });
			void N.proof;
		}
	},
	snake: {
		a: w("there's one from homology") - 0.35, b: N.what - 0.3,
		async make(s) {
			const D = stand(s), g = D.g, Ci = await pic(s, 'cinema4', 1, { rim: 0.5 }), th = (c: any, o = {}) => line(g, () => {}, c, { width: 2.0, halo: 11, waves: 1.0, order: 6, depth: false, ...o }, 60), R0 = [0.12, 0.373, 0.627, 0.88], C0 = [0.17, 0.39, 0.61, 0.83], nm = [['\\ker a', '\\ker b', '\\ker c', ''], ['A', 'B', 'C', '0'], ['0', "A'", "B'", "C'"], ['', '\\operatorname{coker}a', '\\operatorname{coker}b', '\\operatorname{coker}c']];
			/* where things stand on the screen, across and down, from 0 to 1 */ const X = [0.22, 0.45, 0.68, 0.88], X2 = [0.02, 0.22, 0.45, 0.68], pos = (r: number, c: number): [number, number] => [r < 2 ? X[c] : X2[c] + 0.0, R0[r]]; void C0; const nodes = nm.flatMap((row, r) => row.map((x, c) => ({ x, r, c })).filter((q) => q.x)), t0 = N.film, dur = N.last + 0.6 - t0;
			/* the arrows in the order in which one follows them */ type A4 = [[number, number], [number, number]]; const AR: A4[] = [[[1, 0], [1, 1]], [[1, 1], [1, 2]], [[1, 2], [1, 3]], [[2, 0], [2, 1]], [[2, 1], [2, 2]], [[2, 2], [2, 3]], [[1, 0], [2, 1]], [[1, 1], [2, 2]], [[1, 2], [2, 3]], [[0, 0], [1, 0]], [[0, 1], [1, 1]], [[0, 2], [1, 2]], [[2, 1], [3, 1]], [[2, 2], [3, 2]], [[2, 3], [3, 3]], [[0, 0], [0, 1]], [[0, 1], [0, 2]], [[3, 1], [3, 2]], [[3, 2], [3, 3]]], when = (i: number) => t0 + (dur - 2.6) * (i / AR.length), T = nodes.map((q) => s.tex(q.x, { x: 0, y: 0, s: q.r % 3 ? 62 : 50, c: IV, in: [t0 - 0.3 + 0.05 * (4 * q.r + q.c), 0.5] })), L = AR.map(() => th('blue')), H = AR.map(() => th('blue')), LD = leader(s, 3), sn = line(g, () => {}, 'gold', { width: 3.6, halo: 22, waves: 2.2, order: 10, depth: false }, 260), hd = bead(V(), 'gold', 0.085, 14); g.add(hd);
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.2), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), z = key(t, [[s.a - 1, 1.27], [N.film, 1.72], [s.b + 1, 1.9]]), cy = 540 + (512 - 436) * z, SX = (u: number) => 960 + (371 + 793 * (0.07 + 0.86 * u) - 768) * z, SY = (v: number) => cy + (229 + 415 * v - 512) * z; Ci.at({ x: 960, y: cy, w: 1536 * z, k: up * end, foot: 0.96, l: lerp(0.95, 0.6, seg(t, N.mov, N.film + 0.6)) }); const zz = z / 1.9; LD.at(t, [SX(-0.0814), SY(0), SX(1.0814), SY(1)], win(t, N.snake - 0.4, N.film - 0.3, 0.5, 0.25) * end, (N.film - 0.3 - t) / ((N.film - 0.1 - N.snake) / 4) );
				nodes.forEach((q, i) => { const [u, v] = pos(q.r, q.c); T[i].q.x = SX(u); T[i].q.y = SY(v); T[i].k = zz; T[i].o = end; }); AR.forEach(([a, b], i) => { const [u0, v0] = pos(...a), [u1, v1] = pos(...b), P = [SX(u0), SY(v0)], Q = [SX(u1), SY(v1)], dx = Q[0] - P[0], dy = Q[1] - P[1], l = Math.hypot(dx, dy), hor = Math.abs(dy) < 2, wd = (r: number, x: string) => (r % 3 ? (x.length > 1 ? 40 : 34) : r ? 98 : 66) * zz, n0 = nm[a[0]][a[1]], n1 = nm[b[0]][b[1]], g0 = hor ? wd(a[0], n0) : 42 * zz, g1 = (hor ? wd(b[0], n1) : 44 * zz) + 4, A = D.P(P[0] + (dx / l) * g0, P[1] + (dy / l) * g0), B = D.P(Q[0] - (dx / l) * g1, Q[1] - (dy / l) * g1), p = seg(t, when(i), when(i) + 0.5), an = Math.atan2(B.y - A.y, B.x - A.x), hs = 0.105 * zz; L[i].lay(straight(A, B)); L[i].at(t, p, 1.0 * end); H[i].lay((x: number, o: THREE.Vector3) => { const y = hs * Math.cos(0.5) * tip(x), z = hs * Math.sin(0.5) * (1 - 2 * x); return o.set(B.x - y * Math.cos(an) + z * Math.sin(an), B.y - y * Math.sin(an) - z * Math.cos(an), 0); }); H[i].at(t, 1, p > 0.96 ? 1.0 * end : 0); });
				/* the snake: from the kernel of c, through the middle, round to the cokernel of a */ const pt = (u: number, v: number) => D.P(SX(u), SY(v)), K = [pt(0.76, R0[0]), pt(0.86, R0[0] + 0.005), pt(0.985, R0[0] + 0.05), pt(0.985, 0.33), pt(0.93, 0.5), pt(0.5, 0.5), pt(0.02, 0.5), pt(-0.04, 0.66), pt(-0.04, 0.83), pt(0.03, R0[3]), pt(0.085, R0[3])], cr = new THREE.CatmullRomCurve3(K, false, 'centripetal'), ps = seg(t, N.last - 2.1, N.last + 0.5); sn.lay((x: number, o: THREE.Vector3) => cr.getPointAt(clamp(x), o)); sn.at(t, ps, 1.25 * end); if (ps > 0.01) pop(hd, cr.getPointAt(clamp(ps)), end); else hd.visible = false;
			});
		}
	},
	/* all its lights on; and out comes one stone */
	lights: {
		a: N.what - 0.35, b: N.like - 0.3,
		async make(s) {
			const H = await house(s, 2), SB = await pic(s, 'house_on', 3), M = await pic(s, 'plate', 6), nm = ['I', 'II', 'III', 'IV', 'V'].map((x) => s.word(x, { x: 0, y: 0, s: 64, c: GO, in: [s.a + 0.3, 0.6] }));
			s.on((t) => {
				s.orbit(0, 0, 14); const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), pull = seg(t, N.away + 0.5, N.only + 0.5), out = pull > 0 ? 1 : 0, l1 = 1 - seg(t, N.ld + 0.35, N.ld + 1.0), l2 = 1 - seg(t, N.td + 0.1, N.td + 0.8), l3 = 1 - seg(t, N.cd + 0.1, N.cd + 0.8), fk = (l: number, T: number) => (l > 0.001 && l < 0.999 ? l * (0.88 + 0.12 * Math.sin(13 * (t - T))) : l), on = lerp(0.72, 1, seg(t, N.on - 0.2, N.lights + 0.6)), sh = 3.5 * Math.exp(-3 * Math.max(0, t - N.only - 0.5)) * Math.sin(12 * Math.max(0, t - N.only - 0.5)) * (t > N.only + 0.3 ? 1 : 0), h = { x: 960 + sh, y: 544, w: 1936 }; H.at(t, { ...h, k: up * end, ax: 1, lem: on * fk(l1, N.ld), thm: on * fk(l2, N.td), cor: on * fk(l3, N.cd), gap: out, st: [1, 1, 1, 1, 1].map((x, i) => x * seg(t, N.stands + 0.15 * i, N.stands + 0.5 + 0.15 * i) * 0.9 + 0.1) });
				/* the fifth stone: the same piece of the picture, further to the right */ const dx = 340 * pull, x0 = h.x + (0.6158 - 0.5) * 1936, x1 = h.x + (0.6905 - 0.5) * 1936, y0 = h.y + (0.8345 - 0.5) * 1089, y1 = h.y + (0.9425 - 0.5) * 1089; SB.at({ x: h.x + dx, y: h.y, w: 1936, k: out * up * end, l: 1.25, clip: [x0 + dx, y0, x1 + dx, y1] }); nm.forEach((o, i) => { const p = H.spot(h, SPOT.stone(i)); o.q.x = p[0] + (i === 4 ? dx : 0); o.q.y = p[1]; o.o = end; }); const pd = H.spot(h, SPOT.pillarL); M.at({ x: pd[0], y: pd[1], w: 92, k: up * end, l: lerp(0.55, 1.05, l1) });
			});
			void [clamp, IV];
		}
	},
	octant: {
		a: N.like - 0.35, b: N.tells - 0.3,
		async make(s) {
			const D = stand(s), g = D.g, ER = new Earth(s, await picture('/v5/earth.webp'), 1), SG = ER.tilt, th = (h: any, c: any, o = {}) => line(h, () => {}, c, { width: 3.2, halo: 17, waves: 0, order: 8, ...o }, 200), E = [th(SG, 'gold'), th(SG, 'gold'), th(SG, 'gold')], r = 1.012, a0 = 0.18, a1 = a0 + Math.PI / 2, p = (la: number, lo: number, q = r) => V(q * Math.cos(la) * Math.sin(lo), q * Math.sin(la), q * Math.cos(la) * Math.cos(lo)), run = bead(V(), 'gold', 0.034, 14), W = [0, 1, 2].map(() => corner3(SG, 'rose', 6, true)); SG.add(run); const pg = new THREE.SphereGeometry(1.006, 60, 40, 0, Math.PI / 2, 0, Math.PI / 2), pm = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: new THREE.Color('#f3c46c'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); pm.renderOrder = 5; SG.add(pm); { const q = pg.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const la = Math.asin(clamp(v.y / 1.006, -1, 1)), ph = Math.atan2(v.z, -v.x); q.setXYZ(i, ...(p(la, a0 + ph, 1.006).toArray() as [number, number, number])); } }
			const K = disk3(g, 2), z3: C2[] = [0, 1, 2].map((i) => [0.80 * Math.cos(Math.PI / 2 + (i * TAU) / 3), 0.80 * Math.sin(Math.PI / 2 + (i * TAU) / 3)]), H = [0, 1, 2].map(() => th(g, 'gold', { depth: false })), WH = [0, 1, 2].map(() => corner3(g, 'rose', 7));
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), mv = seg(t, N.dsk - 0.7, N.dsk + 0.6); SG.position.copy(D.P(lerp(960, 510, mv), 540)); SG.scale.setScalar(lerp(2.35, 1.95, mv)); SG.rotation.set(0.42, -0.90 + 0.10 * Math.sin(0.35 * (t - N.pole)), 0); ER.at(t, (-a0 * 180) / Math.PI, 0, up * end); ER.stars.visible = false; const T = [seg(t, N.eqt - 0.1, N.eqt + 1.2), seg(t, N.quar - 0.1, N.quar + 1.2), seg(t, N.up - 0.1, N.up + 1.0)], F = [(x: number) => p((Math.PI / 2) * (1 - x), a0), (x: number) => p(0, lerp(a0, a1, x)), (x: number) => p((Math.PI / 2) * x, a1)]; E.forEach((l, i) => { l.lay((x: number, o: THREE.Vector3) => o.copy(F[i](x))); l.at(t, T[i], 1.25 * end); }); const i = T[2] > 0 ? 2 : T[1] > 0 ? 1 : 0; pop(run, F[i](T[i]).multiplyScalar(1.006), seg(t, N.pole, N.pole + 0.4) * (1 - seg(t, N.three - 0.2, N.three + 0.2)) * end); (pm.material as any).opacity = 0.13 * seg(t, N.three - 0.2, N.three + 0.6) * end;
				/* the three right angles lie on the ball, exactly between its sides */ const A = p(Math.PI / 2, a0, 1), B = p(0, a0, 1), C0 = p(0, a1, 1); ([[A, B, C0], [B, C0, A], [C0, A, B]] as THREE.Vector3[][]).forEach(([c, e1, e2], j) => W[j].at(onBall(c, e1, e2, 0.26, 1.009), seg(t, N.three + 0.15 * j, N.three + 0.5 + 0.15 * j) * end));
				const kd = seg(t, N.dsk - 0.4, N.dsk + 0.5) * end, C = D.P(1400, 540), R = 2.05, q = (z: C2) => V(C.x + R * z[0], C.y + R * z[1], 0); K.at(t, C, R, kd, { a: 0.1, dim: 0.5 }); H.forEach((l, j) => { const A1 = z3[j], B1 = z3[(j + 1) % 3], a = through(A1, B1), d = (() => { const n = (A1[0] - B1[0]) ** 2 + (A1[1] - B1[1]) ** 2, m = (1 - A1[0] * B1[0] - A1[1] * B1[1]) ** 2 + (A1[0] * B1[1] - A1[1] * B1[0]) ** 2; return 2 * Math.atanh(Math.sqrt(n / m)); })(); l.lay(hyp(q, A1, a, 0, d)); l.at(t, seg(t, N.dsk + 0.1 + 0.2 * j, N.dsk + 0.8 + 0.2 * j), 1.2 * kd); const b2 = through(A1, z3[(j + 2) % 3]); let lo = a, wd = b2 - a; while (wd > Math.PI) wd -= TAU; while (wd < -Math.PI) wd += TAU; if (wd < 0) { lo = b2; wd = -wd; } WH[j].at(inDisk(A1, lo, wd, 1.15, q), seg(t, N.lit - 0.2, N.lit + 0.4) * kd); });
			});
			void N.much;
		}
	},
	/* where? */
	where: {
		a: N.tells - 0.35, b: words('if')('and that means that') - 0.35,
		async make(s) {
			const D = stand(s), g = D.g, X = [380, 960, 1540], n = ['<180^\\circ', '180^\\circ', '>180^\\circ'].map((x, i) => s.tex(x, { x: X[i], y: 780, s: 104, c: [TE, GO, RO][i], in: [i === 1 ? s.a + 1.2 : N.ans + 0.1 + 0.2 * i, 0.6] })), ww = s.word('Where?', { x: 960, y: 945, s: 120, c: IV, in: [N.ans - 0.05, 0.4] }), T = figTri(g), K = disk3(g, 2), S = ball(1.0) as any, SG = new THREE.Group(), th = (h: any, o = {}) => line(h, () => {}, 'gold', { width: 2.6, halo: 15, waves: 0, order: 8, ...o }, 160), E = [th(SG), th(SG), th(SG)], H = [0, 1, 2].map(() => th(g, { depth: false })), z3: C2[] = [0, 1, 2].map((i) => [0.78 * Math.cos(Math.PI / 2 + (i * TAU) / 3), 0.78 * Math.sin(Math.PI / 2 + (i * TAU) / 3)]), p = (la: number, lo: number) => V(1.012 * Math.cos(la) * Math.sin(lo), 1.012 * Math.sin(la), 1.012 * Math.cos(la) * Math.cos(lo)); SG.add(S); g.add(SG);
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), k = seg(t, s.a + 0.1, s.a + 1.0) * end, o = seg(t, N.ans - 0.3, N.ans + 0.5) * end, R = 1.42, C = D.P(X[0], 410), q = (z: C2) => V(C.x + R * z[0], C.y + R * z[1], 0); T.at(t, D.P(X[1] - 8, 420), 1.14, k, { p: seg(t, s.a + 1.6, s.a + 2.4), ua: seg(t, s.a + 2.2, s.a + 3.4), ub: seg(t, s.a + 2.5, s.a + 3.7) }); K.at(t, C, R, o, { a: 0.1 + 0.02 * t, dim: 0.45 }); H.forEach((l, j) => { const A = z3[j], B = z3[(j + 1) % 3], m = (1 - A[0] * B[0] - A[1] * B[1]) ** 2 + (A[0] * B[1] - A[1] * B[0]) ** 2, d = 2 * Math.atanh(Math.sqrt(((A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2) / m)); l.lay(hyp(q, A, through(A, B), 0, d)); l.at(t, 1, 1.2 * o); }); SG.position.copy(D.P(X[2], 410)); SG.scale.setScalar(R); SG.rotation.set(0.42, -0.96 + 0.10 * Math.sin(0.5 * t), 0); setGlassFade(S, o); const a0 = 0.18, a1 = a0 + Math.PI / 2, F = [(x: number) => p((Math.PI / 2) * (1 - x), a0), (x: number) => p(0, lerp(a0, a1, x)), (x: number) => p((Math.PI / 2) * x, a1)]; E.forEach((l, i) => { l.lay((x: number, v: THREE.Vector3) => v.copy(F[i](x))); l.at(t, 1, 1.25 * o); }); n.forEach((x) => (x.o = end)); ww.o = end; ww.k = 1 + 0.06 * Math.exp(-3 * Math.max(0, t - N.ans)) * Math.sin(12 * (t - N.ans)); });
			void N.good;
		}
	}
};
