// the man on the omnibus, his sentence of 1900, the closed space, the room that is its own neighbour, the thread that is caught, the surface with handles, and ninety-nine years
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, ease } from './kit';
import { slide } from './slide';
import { poinc, ahead, spin, type Frame } from './poinc';
import { room, doorman, F, SC, A0, TWIST, BACK, FRONT, NW } from './room';
import { HUE, PAIR } from './poinc';
import { who } from '../v1/who';
import { tube } from './tube';
import { handles, TOP, RL } from './handles';
import { surf } from '../v8/surf';
import { bubble } from '../v8/bubble';
import { lump } from './lump';
import { bead, ring, setGlassFade } from './kit';
import { pic } from '../v8/pic';
import { inside, star, chain, turn, step as step8 } from '../v8/inside';
import { laid, great2 } from '../v8/lay';
const w = words('error');
const R = { man: w('the man on the omnibus'), y00: w('and in the year 1900'), wrote: w('he wrote this'), q1: w('in order to avoid'), q2: w('i confine myself'), q3: w('the proof of which'), other: w('in other words'), clearly: w('clearly and'), thm: w('and this was the'), good: w('homology is good enough to'), skin: w("he didn't mean the"), sister: w('but its big sister'), whole: w("that's a whole space"), ahead: w('if you fly straight'), behind: w('you come back from'), like: w('in a space like that homology finds nothing every'), nothing: w('homology finds nothing every'), edge: w('every loop is the edge'), so: w('so if homology finds'), other2: w('in some other closed'), same: w('then that has to'), four: w('and four years later'), found: w('he had found a space'), noth: w('nothing at all'), diff: w("it's a different one"), build: w('you can build it'), twelve: w('it has twelve walls'), penta: w('is a pentagon'), looks: w('every wall looks at'), match: w("they don't quite match"), turned: w('one is turned a little'), tenth: w('by a tenth of'), door: w('every wall is a door'), goes: w('whoever goes out'), comes: w('comes back in through'), that: w('turned by that little'), plan: w("that's the whole building"), one: w("so it's one room"), noend: w('and it never ends'), outs: w('and it has no outside'), lets: w("let's go in"), see: w('what you see through'), behind1: w('and behind that one'), again: w('the same room again if'), h120: w('a hundred and twenty'), all: w('and all of them are'), a03: w('in 2003 some astronomers'), live: w('if we live in'), sofar: w('so far nobody'), nice: w("but it's a nice"), fly: w('so now fly out'), thread: w('and take a thread'), back: w("and you're back"), loop: w("and you've got a loop"), pull: w('can you pull it'), no: w("no it's caught"), caught: w("it's caught"), never: w('and nothing like that'), why: w('so why does homology'), asks: w('because homology only'), itis: w('and it is not of'), cap: w('not of a cap'), surf: w('but of a surface'), hand: w('with handles on'), enough: w("that's good enough"), mist: w("so homology didn't"), can: w('it can prove'), cant: w("it just can't"), wasnt: w('the mistake was in'), q: w('and then he asked'), every: w('if every loop can'), sph: w('is it the sphere then'), ended: w('and he ended the paper'), far: w('however this question'), c99: w('it carried them'), y02: w('in 2002 and 2003'), per: w('grigori perelman'), net: w('on the internet'), years: w('and for years people'), line: w('line by line'), fill: w('and filled in'), holds: w('and it holds'), yes: w('the answer is yes'), mil: w('they wanted to give'), took: w("he didn't take it") };
/** the middle of things in the world of the glass room, as a frame in the curved room */
const M0 = new THREE.Matrix4().extractRotation(F);
export const inRoom = (p: THREE.Vector3): Frame => { /* a point p of the picture (units of SC) lies at the distance atan|p|/SC in the same direction */ const d = p.clone().applyMatrix4(M0), L = d.length(), a = Math.atan(L / SC); if (L < 1e-9) return F.clone(); const n = d.divideScalar(L); /* carry the axes of the middle there along the straightest way: left and right half turns */ const c = Math.cos(a / 2), s = Math.sin(a / 2), q = new THREE.Quaternion(n.x * s, n.y * s, n.z * s, c), Lm = lq(q), Rm = rq(q); return Lm.multiply(Rm).multiply(F); };
const lq = ({ x, y, z, w }: THREE.Quaternion) => new THREE.Matrix4().set(w, -z, y, x, z, w, -x, y, -y, x, w, z, -x, -y, -z, w), rq = ({ x, y, z, w }: THREE.Quaternion) => new THREE.Matrix4().set(w, z, -y, x, -z, w, x, y, y, -x, w, z, -x, -y, -z, w);
/** where the domino floats, and how it is turned, at the time t */
export const DOM = V(0.52, -0.40, -1.02), DT = (t: number): [number, number, number] => [0.45 + 0.10 * Math.sin(0.5 * t), 0.35 + 0.16 * (t - 1290), 0.30 + 0.08 * Math.sin(0.37 * t)];
/** out through FRONT, in again through BACK */
const through = (p: THREE.Vector3, o: THREE.Vector3) => o.copy(p).applyAxisAngle(V(0, 0, 1), TWIST).add(V(0, 0, -2 * A0));
export const shots: Record<string, Shot> = {
	/* the man on the omnibus wrote, in 1900 */
	omni: {
		a: R.man - 0.3, b: R.thm - 0.25,
		async make(s) {
			const P = await pic(s, 'omnibus', 2, { dir: 'v9', rim: 0.6 }), W = await who(s, 'poincare', { x: 420, y: 430, w: 560, in: [R.y00 - 0.5, 1.0], size: 60 }), X = 800, y0 = 250, L = ['“In order to avoid making this work', 'too prolonged, I confine myself to', 'stating the following theorem,', 'the proof of which will require', 'further developments.”'].map((x, i) => s.word(x, { x: X, y: y0 + 96 + 88 * i, s: 64, c: '#f6efdd', it: true, a: 'l', in: [[R.q1 - 0.1, 0.6], [R.q1 + 2.1, 0.6], [R.q2 + 1.5, 0.6], [R.q3 - 0.1, 0.6], [R.q3 + 1.5, 0.6]][i] as [number, number] })), yr = s.word('1900', { x: X, y: y0 - 26, s: 88, c: '#f3c46c', a: 'l', in: [R.wrote - 0.3, 0.7] }), cl = s.word('Clearly.', { x: X, y: y0 + 96 + 88 * 5 + 60, s: 96, c: '#ff9dbc', it: true, a: 'l', in: [R.other + 0.9, 0.3] });
			s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), z = key(t, [[s.a - 1, 1.25], [R.y00 + 1, 1.75]]), out = 1 - seg(t, R.y00 - 1.1, R.y00 - 0.1); P.at({ x: Math.max(1920 - 960 * z, 960 - (1600 - 960) * z), y: Math.min(540 * z, Math.max(1080 - 540 * z, 540 - (600 - 540) * z)), w: 1920 * z, k: up * out }); [...W, ...L, yr, cl].forEach((o) => (o.o = end)); });
			slide(s, W, R.wrote - 1.4);
		}
	},
	/* not the skin of a ball, but its big sister: a whole space, closed in itself */
	sister: {
		a: R.thm - 0.25, b: R.like + 0.1,
		async make(s) {
			const th = s.word('Homology is good enough to recognize a sphere.', { x: 960, y: 136, s: 72, c: '#f6efdd', in: [R.good - 0.1, 0.8], out: [R.sister - 0.5, 0.6] }), B = bubble(s, 8, [0.45, 0.62, 1]), I = inside(s, 2), ST = star('ball'); await I.own('/v8/ownhead.webp'); const Ls = Array.from({ length: 5 }, () => laid(s as any, 'blue', { n: 220, order: 9 }));
			s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.02), go = seg(t, R.sister + 0.2, R.whole + 0.5), z = -key(t, [[R.sister, 0], [R.whole + 1.0, 0.5], [R.behind + 0.7, 2 * Math.PI - 0.1], [s.b + 1, 2 * Math.PI + 0.2]]), hk = seg(t, R.behind - 0.5, R.behind + 0.9);
				s.orbit(20 + 3 * (t - s.a), 18, lerp(9.5, 3.2, go), [0, 0, 0], [0, 76 * (1 - go)]); const k = up * (1 - seg(t, R.whole - 0.4, R.whole + 0.4)); B.at(0, 0, 0, 1.25, k, 0.25); Ls.forEach((l, i) => { const n = V(Math.cos((i * Math.PI) / 5), 0.25 * Math.sin(i * 2.2), Math.sin((i * Math.PI) / 5)).normalize(), [e, c] = great2(n, 1.25); l.at(t, e, c, { k: 0.5 * k, w: 0.008, hid: 0.35 }); });
				const wob = 0.8 * (1 - seg(t, R.ahead, R.behind)), e = 1 - seg(t, R.whole, R.whole + 2.4), LB = Math.atan(Math.tan(Math.PI / 4) * Math.SQRT2), q45 = new THREE.Matrix4().makeRotationZ(Math.PI / 4), c = chain(step8('ball', 2, z), q45, step8('ball', 0, LB * e), q45.clone().invert(), turn(0.085 * e + 0.17 * wob * (1 - e) * Math.sin(0.31 * t), 0.065 * e + 0.26 * wob * (1 - e) * Math.sin(0.23 * t + 0.6)), step8('ball', 2, 1.35 * e)); I.at(t, 'ball', seg(t, R.whole - 0.4, R.whole + 0.5) * end, c, { lamp: chain(c, step8('ball', 2, -0.6)), cen: ST, fog: 4.4, r: 0.019, fov: 78, eight: 0.95 - 0.33 * hk, own: [2 * Math.PI - 0.45, 0.78, 0.17 + 0.012 * Math.sin(0.7 * t), hk] }); });
			void [R.skin];
		}
	},
	/* in such a space every loop is the edge of something. And if another closed space is like that too? Then it must be the same one, he wrote */
	like: {
		a: R.like - 0.05, b: R.build + 0.1,
		async make(s) {
			const B1 = bubble(s, 6, [0.45, 0.62, 1]), B2 = bubble(s, 26, [0.95, 0.62, 0.40]), F1 = surf(s, 120, 24, 'disk', 8, [24, 5]), T1 = tube(s, 260, '#ff7fa8', { order: 10, closed: true }), F2 = surf(s, 120, 24, 'disk', 28, [24, 5]), T2 = tube(s, 260, '#ff7fa8', { order: 30, closed: true }), g3 = new THREE.Group(), lb = (x: number, T0: number) => [s.word('homology finds', { x, y: 822, s: 50, c: '#aab6dd', in: [T0, 0.6] }), s.word('nothing', { x, y: 896, s: 74, c: '#f6efdd', in: [T0 + 0.3, 0.6] })], n1 = lb(960, R.nothing + 0.2), n2 = lb(1442, R.so + 2.0), eq = s.tex('=', { x: 960, y: 470, s: 150, c: '#f3c46c', in: [R.same - 0.1, 0.5], out: [R.found - 0.2, 0.3] }), ne = s.tex('\\neq', { x: 960, y: 470, s: 150, c: '#ff9dbc', in: [R.diff + 0.05, 0.4] }), y0 = s.word('1900', { x: 960, y: 330, s: 64, c: '#c9a869', in: [R.same + 0.3, 0.5], out: [R.four - 0.1, 0.4] }), y4 = s.word('1904', { x: 960, y: 330, s: 64, c: '#c9a869', in: [R.four + 0.3, 0.5] }); s.add(g3); const G = room(g3, 40);
			s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 1.1, s.b - 0.45), m = seg(t, R.so - 0.5, R.so + 0.9), /* first the old thing goes, then the new one comes */ og = seg(t, R.found + 0.1, R.found + 0.75), nw = seg(t, R.found + 0.8, R.found + 1.6), k = up * end; s.orbit(0, 10, 14, [0, 0.1, 0], [0, -40]);
				const x1 = -2.62 * m, r1 = lerp(1.46, 1.28, m); B1.at(x1, 0.1, 0, r1, k, 0.1); const loop = (cx: number, r: number, ph: number, q: number) => (x: number, o: THREE.Vector3, v = 1) => { const h = 2 * Math.PI * x, a = r * q * v * (1 + 0.13 * Math.sin(3 * h + 0.5 * t + ph)); return o.set(cx + a * Math.cos(h), 0.1 + 0.34 * a * Math.sin(h) + r * 0.16 * Math.sin(2 * h + ph + 0.4 * t) * v * v, a * Math.sin(h) * 0.9); };
				const f = seg(t, R.edge + 0.4, R.edge + 1.5), l1 = loop(x1, r1, 0, 0.62); T1.at(l1, { r: 0.036, k: k * seg(t, R.nothing + 1.0, R.edge + 0.2) }); F1.at(t, (u, v, o) => l1(u, o, Math.max(1e-3, v * f)), { k: k * f, rim: 0 });
				const k2 = k * m * (1 - og), f2 = seg(t, R.other2 - 0.2, R.other2 + 1.2), l2 = loop(2.62, 1.28, 2.0, 0.62); B2.at(2.62, 0.1, 0, 1.28, k2, 0.1); T2.at(l2, { r: 0.036, k: k2 * seg(t, R.so + 0.6, R.so + 1.4) }); F2.at(t, (u, v, o) => l2(u, o, Math.max(1e-3, v * f2)), { k: k2 * f2, rim: 0 });
				g3.position.set(2.62, 0.1, 0); g3.scale.setScalar(0.64); g3.rotation.set(0.24, -0.5 + 0.1 * (t - R.found), 0); /* the room stays: the next scene takes it into the middle */ G.at(up * nw); n1.forEach((o) => { o.q.x = lerp(960, 478, m); }); [...n1, ...n2, eq, ne, y0, y4].forEach((o) => (o.o = end)); });
			void [R.noth];
		}
	},
	room: {
		a: R.build - 0.4, b: R.fly - 0.15,
		async make(s) {
			const G = room(s, 5), D = doorman(s, 11, 2), I = poinc(s, 1), D2 = D.P[1]; D.P.forEach((o) => o.q.scale.setScalar(0.75)); const IN = R.lets + 1.5;
			s.on((t) => {
				const up = 1, en = seg(t, s.a + 0.52, s.a + 2.35), end = 1 - seg(t, s.b - 0.8, s.b - 0.05), ins = seg(t, IN, IN + 0.25), d = key(t, [[s.a - 1, 16], [R.twelve, 12.4], [R.match, 11.4], [R.door, 12.6], [R.outs, 11.5], [R.lets - 0.3, 9], [IN - 0.1, 0.0001]]), fl = seg(t, R.outs, IN - 0.5), az = key(t, [[s.a - 1, -52], [R.twelve, -34], [R.looks + 0.4, 30], [R.match, 24], [R.door, 44], [R.comes + 1, 52], [R.outs - 0.4, 30], [R.lets + 0.2, 0]]), el = key(t, [[s.a - 1, 20], [R.looks, 15], [R.door, 13], [R.outs - 0.4, 10], [R.lets + 0.2, 0]]);
				const out = t < IN + 0.3; if (out) { s.cam.fov = lerp(24, 64, fl); s.cam.near = 0.02; s.cam.updateProjectionMatrix(); s.orbit(az, el, Math.max(1e-4, (d * Math.tan(Math.PI / 15)) / Math.tan((s.cam.fov * Math.PI) / 360)), [0, 0, 0], [0, -40 * (1 - en)]); { /* it begins exactly where the scene before has left the room, and comes into the middle */ const r0 = G.root; if (en < 1) { const E0 = (10 * Math.PI) / 180, c0 = new THREE.PerspectiveCamera(); c0.position.set(0, 0.1 + 14 * Math.sin(E0), 14 * Math.cos(E0)); c0.lookAt(0, 0.1, 0); c0.updateMatrixWorld(true); s.cam.updateMatrixWorld(true); const M = s.cam.matrixWorld.clone().multiply(c0.matrixWorld.clone().invert()).multiply(new THREE.Matrix4().compose(V(2.62, 0.1, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.24, -0.5 + 0.1 * (t - R.found), 0)), V(0.64, 0.64, 0.64))), pp = V(0, 0, 0), qq = new THREE.Quaternion(), ss = V(1, 1, 1); M.decompose(pp, qq, ss); r0.position.copy(pp.multiplyScalar(1 - en)); r0.quaternion.copy(qq.slerp(new THREE.Quaternion(), en)); r0.scale.copy(ss.lerp(V(1, 1, 1), en)); } else { r0.position.set(0, 0, 0); r0.quaternion.identity(); r0.scale.set(1, 1, 1); } } if (d < 1e-3) { s.cam.position.set(0, 0, 0); s.cam.quaternion.identity(); s.cam.updateMatrixWorld(); } }
				/* the walls: one light after the other; then the two that look at each other; then all pairs */ const lit = NW.map((n, i) => { const j = i < PAIR[i] ? i : PAIR[i], one = seg(t, R.twelve + 0.1 + 0.145 * i, R.twelve + 0.5 + 0.145 * i) * (1 + 1.1 * win(t, R.twelve + 0.1 + 0.145 * i, R.twelve + 0.6 + 0.145 * i, 0.3, 0.8)), two = win(t, R.looks - 0.2, R.plan + 0.1, 0.8, 0.8), me = i === BACK || i === FRONT; void n; let x = lerp(lerp(1, 0.34, en), 1, one); x = lerp(x, me ? 1.55 : 0.28, two); return x + 1.1 * win(t, R.plan + 0.15 + 0.2 * [0, 1, 2, 3, 4, 5].indexOf(j % 6), R.plan + 0.5 + 0.2 * (j % 6), 0.3, 0.7); });
				const go = seg(t, R.looks + 1.0, R.match + 0.5), tw = seg(t, R.turned + 0.5, R.tenth + 1.25), ck = win(t, R.looks + 0.75, R.door - 0.2, 0.3, 0.7);
				G.at(out ? up * end : 0, { lit, solid: seg(t, IN - 1.5, IN - 0.55), copy: [ck, go, tw] });
				/* the domino floats; then it goes out through the door in front, and comes in again through the one across from it */ const P = V(DOM.x, DOM.y, DOM.z), a = DT(t), g1 = seg(t, R.door + 0.5, R.goes + 0.2), g2 = clamp((t - R.goes - 0.1) / (R.that + 0.9 - R.goes)), g = ease(g2), out1 = V(0.25, 0.10, 0.5), E = new THREE.Euler(...a, 'YXZ'); D.P.forEach((o) => { o.pl.set(0, 0, 0, 1); }); D.k.value = (out ? up : 0) * end * seg(t, R.penta, R.penta + 0.8) * 1; D2.q.visible = false; const q = D.P[0].q;
				if (g1 > 0 && t < R.that + 1.3) { const p = P.clone().lerp(out1, g1), z = p.z + g * 2 * A0, flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 1.0, 0.1)); const Q0 = new THREE.Quaternion().setFromEuler(E).slerp(flat, g1); const back = g > 0.999 ? 1 : 0; void back; p.z = z; q.position.copy(p); q.quaternion.copy(Q0); D.P[0].pl.set(0, 0, -1, A0); const o = new THREE.Vector3(); through(p, o); D2.q.position.copy(o); D2.q.quaternion.setFromAxisAngle(V(0, 0, 1), TWIST).multiply(Q0); D2.pl.set(0, 0, 1, A0); D2.q.visible = g > 0; if (g >= 0.5 && p.z > A0 + 0.7) q.position.z = 99; }
				else { const bk = seg(t, R.that + 1.3, R.plan + 1.6), o = new THREE.Vector3(); if (t > R.that) { const p = out1.clone(); p.z += 2 * A0; through(p, o); const Q1 = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), TWIST).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 1.0, 0.1))); q.position.copy(o.lerp(P, bk)); q.quaternion.copy(Q1.slerp(new THREE.Quaternion().setFromEuler(E), bk)); } else { q.position.copy(P); q.quaternion.setFromEuler(E); } }
				for (const [i, T0] of [[FRONT, R.goes + 1.0], [BACK, R.goes + 1.0]] as [number, number][]) { const u = G.panes[i].u; u.spot.value.set(0.2, 0.1, i === FRONT ? A0 : -A0, Math.max(0, 1.1 * (t - T0))); u.rip.value = 0.8 * win(t, T0, T0 + 1.6, 0.1, 0.8); }
				/* inside */ if (!out || ins > 0) { const z = key(t, [[R.again - 0.5, 0], [R.h120, 0.10], [R.all + 1, 0.55], [R.a03, 2.35], [R.sofar, 3.75], [s.b + 1, 4.75]]), ga = seg(t, R.live - 0.9, R.live + 1.6), sw = seg(t, R.h120 - 1, R.all + 2), C = spin(ahead(F, 2, -z), 0.10 * sw * Math.sin(0.34 * (t - R.h120)), 0.20 * sw * Math.sin(0.26 * (t - R.h120)), 0); I.at(up * end * ins, C, { dom: inRoom(DOM).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...a, 'YXZ'))), fov: lerp(64, 76, sw), open: key(t, [[R.see + 0.1, 0], [R.see + 1.4, 1], [R.behind1 - 0.2, 1], [R.behind1 + 1.0, 2], [R.again + 0.3, 2], [R.again + 1.0, 3], [R.h120 + 1.0, 20]]), rest: 1 - seg(t, R.again + 0.4, R.h120 + 0.3), door: BACK, domK: t < R.live + 0.05 ? 1 : 0, domS: 0.75 * (1 - seg(t, R.live - 0.9, R.live)), gal: seg(t, R.live - 0.1, R.live + 1.5), wire: 1 - 0.93 * ga, t, fog: lerp(1.9, 2.6, ga) }); } else I.at(0, F);
			});
			void [HUE, R.noend];
		}
	},
	/* out through one door with a thread, and home again: a loop. It can be pulled tight, but not together. In the sphere the same thread shrinks to a point */
	thread: {
		a: R.fly - 0.15, b: R.why - 0.2,
		async make(s) {
			const G = room(s, 5), D = doorman(s, 11, 2), T1 = tube(s, 150, '#ff7fa8', { order: 10 }), T2 = tube(s, 150, '#ff7fa8', { order: 10 }), B = bubble(s, 20, [0.45, 0.62, 1]), T3 = tube(s, 200, '#ff7fa8', { order: 21, closed: true }), dot = bead(V(), 'rose', 0.07); D.P.forEach((o) => o.q.scale.setScalar(0.62)); s.add(dot); const a = new THREE.Vector3(), b = new THREE.Vector3();
			/* the way as one line: s from 0 to 1/2 goes from the middle to the door BACK's partner in front, from 1/2 to 1 comes in again at the back. amp: how loose it hangs */
			const Zx = (x: number, amp: number, t: number, o: THREE.Vector3) => { /* x from -1 (the door at the back) to 1 (the door in front); at both doors it's the same point, turned by the tenth of a turn */ const e = (1 - x * x), y0 = V(0.34, 0.16, 0).multiplyScalar(amp), q = TWIST * (x - 1) / 2; o.copy(y0).applyAxisAngle(V(0, 0, 1), q); o.x += amp * e * (0.62 * Math.sin(3.1 * x + 0.35 * t) + 0.30 * Math.sin(6.7 * x - 0.5 * t)); o.y += amp * e * (-0.52 * Math.cos(2.4 * x + 0.3) + 0.34 * Math.sin(5.1 * x + 0.4 * t)); o.z = A0 * x; return o; };
			const go0 = R.fly + 0.3, go1 = R.back + 0.5;
			s.on((t) => {
				const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), /* first the camera makes room, then the sphere comes */ sh = seg(t, R.never - 0.85, R.never + 0.35), bo = seg(t, R.never - 0.02, R.never + 0.7); s.cam.fov = 24; s.cam.updateProjectionMatrix(); s.orbit(key(t, [[s.a - 1, 50], [R.loop, 60], [s.b + 1, 68]]), 13, lerp(11.6, 13.2, sh), [0, 0, 0], [-330 * sh, 0]); const k = up * end;
				const lit = NW.map((_, i) => (i === BACK || i === FRONT ? 1.4 : 0.40)); G.at(k, { lit });
				/* how far the thread has gone: from the middle out through the front door, in again at the back, home */ const g = ease(clamp((t - go0) / (go1 - go0))) * 2, tight = seg(t, R.pull - 0.1, R.no + 0.2), amp = (1 - tight) + 0.10 * win(t, R.no, R.caught + 1.0, 0.1, 0.9) * Math.sin(15 * (t - R.no)) * Math.exp(-1.6 * Math.max(0, t - R.no)), r = lerp(0.040, 0.034, tight);
				T1.at((x, o) => Zx(x, amp, t, o), { a: 0, b: 1, r, k: 0 }); const P1 = Math.min(1, g), P2 = Math.max(0, g - 1); T1.at((x, o) => Zx(x * P1, amp, t, o), { r, k: k * (P1 > 0.002 ? 1 : 0), run: [((t * 0.35) % 1), 0.0] }); T2.at((x, o) => Zx(-1 + x * P2, amp, t, o), { r, k: k * (P2 > 0.002 ? 1 : 0) });
				/* the domino pulls it */ const h = g <= 1 ? g : g - 2, lead = 0.24, hx = h + lead, dq = D.P[0], e2 = D.P[1]; D.k.value = k * (1 - seg(t, R.loop - 0.2, R.loop + 0.6)); dq.q.visible = e2.q.visible = D.k.value > 0.003; const lay = (q: THREE.Group, x: number) => { Zx(x, amp, t, a); Zx(x + 0.03, amp, t, b); q.position.copy(a); q.quaternion.setFromUnitVectors(V(1, 0, 0), b.sub(a).normalize()); q.rotateX(0.7 * Math.sin(0.9 * t)); };
				if (g >= 2 - lead * 0.5) { const z = Math.min(hx, 0 + lead); lay(dq.q, z); dq.pl.set(0, 0, 0, 1); e2.q.visible = false; } else { lay(dq.q, hx); dq.pl.set(0, 0, -1, A0); dq.q.visible = dq.q.visible && hx < 1.35; /* the part that is through already */ lay(e2.q, hx - 2); e2.pl.set(0, 0, 1, A0); e2.q.visible = e2.q.visible && hx > 0.6; if (hx < 0) { dq.pl.set(0, 0, 1, A0); e2.q.visible = false; } }
				for (const i of [FRONT, BACK]) { const u = G.panes[i].u, Td = go0 + 0.5 * (go1 - go0) - 0.25; Zx(i === FRONT ? 1 : -1, amp, t, a); u.spot.value.set(a.x, a.y, a.z, Math.max(0, 1.1 * (t - Td))); u.rip.value = 0.8 * win(t, Td, Td + 1.6, 0.1, 0.8); }
				dot.position.copy(Zx(0, amp, t, a)); dot.visible = k > 0.5 && t > go0 - 0.2;
				/* in the sphere */ const ex = s.cam.matrixWorld.elements, X = V(ex[0], ex[1], ex[2]), Y = V(ex[4], ex[5], ex[6]), Z = V(ex[8], ex[9], ex[10]), c = X.clone().multiplyScalar(3.95); B.at(c.x, c.y, c.z, 1.55, k * bo, 0.1); const sq = 1 - seg(t, R.never + 0.9, s.b - 0.9); T3.at((x, o) => { const h = 2 * Math.PI * x, q = sq * (1 + 0.16 * Math.sin(3 * h + 0.6 * t) + 0.08 * Math.sin(5 * h)); o.copy(c).addScaledVector(X, 1.0 * q * Math.cos(h)).addScaledVector(Y, 0.92 * q * Math.sin(h) + 0.05).addScaledVector(Z, 0.5 * q * Math.sin(2 * h)); }, { r: 0.038, k: k * bo });
			});
			void [R.thread, R.itis, HUE, D];
		}
	},
	/* the loop is an edge: not of a cap, but of a surface with handles */
	handles: {
		a: R.why - 0.2, b: R.mist - 0.25,
		async make(s) {
			const g = new THREE.Group(); s.add(g); const H = handles(g, 8), C = surf(g, 120, 30, 'disk', 6, [24, 6]), T = tube(g, 260, '#ff7fa8', { order: 12, closed: true }), lab = s.word('the edge of something', { x: 960, y: 128, s: 72, c: '#ff9dbc', it: true, in: [R.asks + 1.0, 0.8] });
			s.on((t) => {
				const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), /* a flat disk first, then it rises: so it never hides the far side of the loop at once */ cap = win(t, R.itis + 0.3, R.surf - 0.1, 0.3, 0.2), dome = win(t, R.itis + 0.45, R.surf - 0.6, 0.9, 0.5), gr = key(t, [[R.surf + 0.1, 0], [R.hand + 1.6, 1]]), m = seg(t, R.surf - 0.4, R.hand + 1); s.orbit(-16 + 2.6 * (t - s.a), lerp(30, 24, m), lerp(9.6, 11.6, m), [0, lerp(1.35, 0.62, m), 0], [0, 40]);
				const wob = 1 - seg(t, R.asks - 0.6, R.asks + 1.0), ring = (x: number, o: THREE.Vector3) => { const h = 2 * Math.PI * x, q = RL * (1 + wob * (0.22 * Math.sin(3 * h + 0.5 * t) + 0.10 * Math.sin(5 * h - 0.4 * t))); return o.set(q * Math.cos(h), TOP + wob * 0.28 * Math.sin(2 * h + 0.3 * t), q * Math.sin(h)); }; T.at(ring, { r: 0.036, k: up * end, run: [(t * 0.16) % 1, 0.35] });
				C.at(t, (u, v, o) => { const h = 2 * Math.PI * u, a = (v * Math.PI) / 2; return o.set(RL * Math.sin(a) * Math.cos(h), TOP + 0.62 * dome * Math.cos(a), RL * Math.sin(a) * Math.sin(h)); }, { k: cap * end, rim: 0 }); H.at(up * end, gr); lab.o = end;
			});
			void [R.enough, R.cap];
		}
	},
	/* homology can tell two spaces apart; it can't say that they're the same */
	apart: {
		a: R.mist - 0.25, b: R.q - 0.2,
		async make(s) {
			const B1 = bubble(s, 6, [0.45, 0.62, 1]), g2 = new THREE.Group(), g3 = new THREE.Group(); s.add(g2, g3); const DO = ring(1.0, 0.42, { film: 1.15 }); g2.add(DO); setGlassFade(DO as any, 0); const G = room(g3, 30), LW = tube(g2, 200, '#f3c46c', { order: 40, closed: true }), LR = tube(g2, 200, '#5fd6cf', { order: 40, closed: true }); const cap = (x: number, h: string, v: string, T0: number, out?: [number, number]) => [s.word('homology finds', { x, y: 772, s: 50, c: '#aab6dd', in: [T0, 0.6], out }), s.word(v, { x, y: 846, s: 74, c: h, in: [T0 + 0.25, 0.6], out })], OUT: [number, number] = [R.cant - 0.25, 0.4], a1 = cap(478, '#f6efdd', 'nothing', R.can - 0.9), a2 = cap(1442, '#f6efdd', 'two loops', R.can - 0.6, OUT), a3 = cap(1442, '#f6efdd', 'nothing', R.cant + 0.1), d1 = s.word('different', { x: 960, y: 470, s: 84, c: '#f3c46c', it: true, in: [R.can + 0.6, 0.5], out: OUT }), d2 = s.word('the same?', { x: 960, y: 470, s: 84, c: '#ff9dbc', it: true, in: [R.cant + 0.4, 0.4] });
			s.on((t) => {
				const up = seg(t, s.a, s.a + 0.9), sw = seg(t, R.cant - 0.6, R.cant - 0.1), sw2 = seg(t, R.cant - 0.05, R.cant + 0.6), fin = seg(t, R.wasnt - 0.15, R.wasnt + 0.5), k = up * (1 - fin); s.orbit(0, 12, 14, [0, 0.1, 0], [0, -70]); B1.at(-2.62, 0.35, 0, 1.15, k, 0.1); const mv = new THREE.Matrix4(); void mv;
				g2.position.set(2.62, 0.30, 0); g2.scale.setScalar(0.92); g2.rotation.set(0.55, 0.25 * (t - s.a) * 0.6, 0); setGlassFade(DO as any, k * (1 - sw)); g2.visible = sw < 0.997; const lk = seg(t, R.can + 0.1, R.can + 0.8) * k * (1 - sw); LW.at((x, o) => { const h = 2 * Math.PI * x; o.set(1.44 * Math.cos(h), 0, 1.44 * Math.sin(h)); }, { r: 0.026, k: lk }); LR.at((x, o) => { const h = 2 * Math.PI * x; o.set(0, 0.45 * Math.sin(h), 1.0 + 0.45 * Math.cos(h)); }, { r: 0.026, k: lk });
				g3.position.set(2.62, 0.32, 0); g3.scale.setScalar(0.60); g3.rotation.set(0.24, -0.5 + 0.10 * (t - R.cant), 0); G.at(k * sw2); [...a1, ...a2, ...a3, d1, d2].forEach((o) => (o.o = 1 - fin)); paper(t);
			});
			/* the page of 1900: a theorem, and where the proof should stand there is only his own excuse */ const X0 = 560, th = [s.word('Theorem.', { x: X0, y: 420, s: 66, c: '#f3c46c', a: 'l' }), s.word('If homology finds nothing in a closed space,', { x: X0, y: 512, s: 54, c: '#f6efdd', a: 'l' }), s.word('then it is the sphere.', { x: X0, y: 586, s: 54, c: '#f6efdd', a: 'l' }), s.word('Proof.', { x: X0, y: 716, s: 66, c: '#f3c46c', a: 'l' })], yr = s.word('1900', { x: 960, y: 290, s: 60, c: '#c9a869' }), fr = s.word('“… will require further developments.”', { x: X0 + 178, y: 716, s: 54, c: '#ff9dbc', it: true, a: 'l' });
			const paper = (t: number) => { const a = seg(t, R.wasnt + 0.3, R.wasnt + 0.9), e = 1 - seg(t, s.b - 0.6, s.b - 0.05); [...th, yr].forEach((o) => (o.o = a * e)); fr.o = seg(t, R.wasnt + 0.9, R.wasnt + 1.5) * e; };
		}
	},
	/* the better question, and the last sentence of the paper */
	ask: {
		a: R.q - 0.2, b: R.c99 - 0.25,
		async make(s) {
			const W = await who(s, 'poincare', { x: 420, y: 430, w: 560, in: [R.q - 0.1, 1.0], size: 60 }), X = 800, yr = s.word('1904', { x: X, y: 226, s: 88, c: '#f3c46c', a: 'l', in: [R.every - 0.6, 0.6] }), A = ['If every loop can be', 'pulled together to a point,', 'is it the sphere, then?'].map((x, i) => s.word(x, { x: X, y: 352 + 92 * i, s: 76, c: '#f6efdd', a: 'l', in: [[R.every - 0.1, 0.6], [R.every + 1.3, 0.6], [R.sph - 0.1, 0.6]][i] as [number, number] })), Q = ['“However, this question would', 'carry us too far away.”'].map((x, i) => s.word(x, { x: X, y: 716 + 88 * i, s: 68, c: '#ff9dbc', it: true, a: 'l', in: [[R.far - 0.1, 0.6], [R.far + 1.4, 0.6]][i] as [number, number] }));
			s.on((t) => { const end = 1 - seg(t, s.b - 0.7, s.b - 0.05); [...W, yr, ...A, ...Q].forEach((o) => (o.o = end)); }); slide(s, W, R.every - 1.7); void R.ended;
		}
	},
	/* ninety-nine years: one small light for each; three papers; line by line; and somebody who didn't want the million */
	years: {
		a: R.c99 - 0.25, b: R.mil,
		async make(s) {
			const N = 100, X0 = 230, X1 = 1690, Y = 236, L = Array.from({ length: N }, (_, i) => s.draw('circle', { cx: X0 + ((X1 - X0) * i) / (N - 1), cy: Y, r: 4, fill: '#f3c46c' })), a = s.word('1904', { x: X0, y: Y - 58, s: 58, c: '#c9a869', in: [s.a + 0.2, 0.5] }), z = s.word('2003', { x: X1, y: Y - 58, s: 58, c: '#f3c46c', in: [R.c99 + 2.7, 0.5] }), nn = s.word('99 years', { x: 960, y: Y - 92, s: 92, c: '#f6efdd', in: [R.c99 + 1.3, 0.6] });
			const nm = s.word('Grigori Perelman', { x: 170, y: 384, s: 78, c: '#f6efdd', a: 'l', in: [R.per - 0.1, 0.6] }), P = [['November 2002', 'The entropy formula for the Ricci flow', 'and its geometric applications'], ['March 2003', 'Ricci flow with surgery on three-manifolds', ''], ['July 2003', 'Finite extinction time for the solutions', 'to the Ricci flow on certain three-manifolds']].flatMap(([d, q, r], i) => { const y = [500, 680, 815][i], T = R.per + 1.0 + 0.75 * i; return [s.word(d, { x: 170, y, s: 42, c: '#f3c46c', a: 'l', in: [T, 0.5] }), s.word(q, { x: 170, y: y + 52, s: 46, c: '#dfe6ff', it: true, a: 'l', in: [T + 0.1, 0.5] }), ...(r ? [s.word(r, { x: 170, y: y + 100, s: 46, c: '#dfe6ff', it: true, a: 'l', in: [T + 0.1, 0.5] })] : [])]; }), yes = s.word('Yes.', { x: 1440, y: 968, s: 110, c: '#f3c46c', it: true, in: [R.yes + 0.75, 0.4] }), B = lump(s, 6);
			s.on((t) => { const end = 1 - seg(t, s.b - 0.45, s.b - 0.03), run = clamp((t - R.c99 - 0.1) / 2.9), dimL = 1 - 0.55 * seg(t, R.y02 + 1, R.y02 + 2), yo = 290 * (1 - seg(t, R.per - 1.5, R.per - 0.2)); /* the line stands in the middle until the name comes */ a.q.y = z.q.y = Y - 58 + yo; nn.q.y = Y - 92 + yo; L.forEach((c) => c.setAttribute('cy', String(Y + yo))); L.forEach((c, i) => c.setAttribute('opacity', String(end * dimL * (0.12 + 0.88 * clamp(run * N - i))))); [a, z, nn].forEach((o) => (o.o = end * dimL)); [nm, yes, ...P].forEach((o) => (o.o = end));
				s.orbit(0, 14, 12, [0, 0, 0], [480, 86]); B.at(t, lerp(0, 0.75, clamp((t - R.years + 0.4) / (R.holds + 0.8 - R.years)) ** 2.3), seg(t, R.net - 0.6, R.net + 0.6) * end, 1.16, 0.22 * (t - R.net)); });
			void [R.net, R.line, R.holds];
		}
	},
	took: {
		a: R.mil - 0.12, b: w("he didn't take it", true) + 2.0,
		async make(s) {
			const P = await pic(s, 'forest', 2, { dir: 'v9', rim: 0.7 }); s.on((t) => { const z = key(t, [[s.a - 1, 1.02], [s.b + 1, 1.12]]); P.at({ x: 960, y: 540 + 12 * (z - 1), w: 1920 * z, k: seg(t, s.a, s.a + 1.0) * (1 - seg(t, s.b - 0.9, s.b - 0.05)) }); }); void R.took;
		}
	}
};
