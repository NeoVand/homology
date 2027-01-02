// the opening: Riemann's guess, a landscape of the zeta function in which every zero touches the ground on one line
import { THREE, type Shot, words, seg, win, lerp, key, clamp, lin } from './kit';
import { land } from './land'; import { lights } from './lights'; import { who } from '../v1/who'; import { cornerMark } from '../v1/ergo';
import { canyon } from '../v9b/canyon'; import { lens } from '../v9b/lens'; import { real } from '../v9b/real'; import { dolly } from '../v9b/walk';
import { Earth, picture } from '../v5/globe'; import { parts } from '../v7/parts';
const w = words('file');
const B = { rie: w('bernhard riemann'), one: w('one would like'), but: w('but after a few'), that: w('that guess is'), fn: w("it's about a function"), zer: w('endlessly many zeros'), easy: w('easy to find'), all: w('and all the others'), line: w('on one single straight line'), more: w('for more than a hundred'), then: w('and then on the') };
export const Z_END = B.then - 0.5;
const C = { lev: w('a mathematician called'), sev: w('seventeen million lines long'), nob: w('nobody can read'), lean: w('but it was written in lean'), step: w('a computer can check every'), world: w('so people all over') - 0.55, all: w('all over the world'), one: w('and one day later'), stat: w('the statement is the right one'), title: w('but if you ask them why') - 0.45, why: w("why it's true"), so: w('so is that a proof'), what: w('and what is a proof'), three: w('this is the last of our') - 0.5, when: w("and when it's over") }, G0 = words('ground')('last time we built') - 0.6, SH = '0 0 34px rgba(5,8,20,1),0 0 14px rgba(5,8,20,.9)';
const CITY: [number, number][] = [[-71.1, 42.4], [-80.5, 43.5], [-0.2, 51.5], [2.3, 48.9], [7.1, 50.7], [-122.2, 37.8], [-87.6, 41.8], [8.5, 47.4], [13.4, 52.5], [114.2, 22.3], [139.7, 35.7], [-74.7, 40.3], [-46.6, -23.5], [77.6, 13.0], [151.2, -33.9], [28.9, 41.0], [-3.2, 55.9], [18.1, 59.3], [116.4, 39.9], [-99.1, 19.4], [103.8, 1.3], [37.6, 55.8], [51.4, 35.7], [-79.4, 43.7], [-117.2, 32.9], [4.9, 52.4], [21.0, 52.2], [-58.4, -34.6], [127.0, 37.5], [18.4, -33.9], [-118.2, 34.1], [-123.1, 49.3], [-95.4, 29.8], [-84.4, 33.7], [34.8, 32.1], [72.9, 19.1]];
export const shots: Record<string, Shot> = {
	zeros: { a: 0, b: Z_END, async make(s) {
		const L = await land((s as any).scene, 1), Z = lights((s as any).scene, 44, 6, false), p = new THREE.Vector3(); cornerMark(s);
		await who(s, 'riemann', { x: 470, y: 400, w: 600, in: [B.rie - 0.5, 1.3], out: B.that - 0.1, size: 54 });
		s.word('“One would like to have<br>a strict proof of this.”', { x: 1310, y: 420, s: 76, it: true, c: 'var(--gold)', in: [B.one - 0.1, 1.2], out: [B.that - 0.1, 0.8] }).el.style.textAlign = 'center';
		s.word('1859', { x: 1310, y: 590, s: 48, c: 'var(--dim)', in: [B.one + 1.2, 0.8], out: [B.that - 0.1, 0.8] });
		s.word('The Riemann<br>hypothesis', { x: 130, y: 250, s: 92, a: 'l', in: [B.that + 1.3, 1.0] });
		s.tex('\\zeta(s)=0', { x: 130, y: 440, s: 84, a: 'l', c: 'var(--gold)', in: [B.zer - 0.1, 0.9] });
		s.tex('s=-2,\\,-4,\\,-6,\\,\\dots', { x: 130, y: 580, s: 62, a: 'l', c: 'var(--dim)', in: [B.easy - 0.5, 0.8] });
		s.tex('\\p{a}{s=\\tfrac12+i\\,t}', { x: 130, y: 700, s: 76, a: 'l', c: 'var(--gold)', in: [B.line + 0.4, 0.9] });
		s.on((t) => {
			const dark = win(t, B.rie - 0.9, B.that - 0.1, 1.4, 1.6), q = key(t, [[0, 0], [B.rie + 3, 5.5], [B.that, 11], [B.line, 17.0], [Z_END + 1, 27]]);
			const el = key(t, [[0, 14], [B.that, 17], [B.zer, 31], [Z_END, 29]]), d = key(t, [[0, 9.5], [B.that, 11], [B.zer, 15], [Z_END, 17]]), az = key(t, [[0, -26], [B.that, -16], [B.all, 12], [Z_END, 5]]);
			s.orbit(az, el, d, [lerp(0.1, 0.25, seg(t, B.that, B.all)), 0.55, 1.5 - q * 1.15], [lerp(0, 300, seg(t, B.that - 0.6, B.fn)), 70]); L.u.t.value = t; L.show(seg(t, 0.0, 1.6)); L.u.l.value = lerp(1, 0.30, dark); L.u.far.value = lerp(24, 36, seg(t, B.that, B.line));
			/* the light runs along the line; whatever it passes stays lit */ const to = key(t, [[B.zer - 1.0, 10], [B.all, 22], [B.line + 0.4, 46], [B.more + 2, 128]]), on = seg(t, B.line - 0.5, B.line + 0.9);
			L.line(on, t < B.line - 0.5 ? 0 : lerp(10, 128, seg(t, B.line - 0.5, B.line + 3.6)));
			L.zeros.forEach((z, i) => { L.pos(0.5, z, p); const a = B.zer - 0.2 + 0.20 * i, k = seg(t, a, a + 0.6); const D = p.distanceTo(s.cam.position); Z.set(i, p, clamp(1500 / D, 44, 190) * (1 + 0.9 * (1 - seg(t, a + 0.2, a + 1.2)) * k), k * (1 - 0.45 * seg(D, 18, 40)), 'gold'); }); Z.done(s.r); void to; void lin;
		});
	} },
	/* the file: a canyon whose walls are its lines */
	file: { a: Z_END, b: C.world, async make(s) {
		const L = lens(s, { glow: 0.55, focus: 14, blur: 8, vignette: 0.30 }), R = real(s), c = await canyon((o) => s.add(o), s); R.key.intensity = 1.6; R.rim.intensity = 1.4; R.fill.intensity = 0.2; s.scene.environmentIntensity = 0.35;
		const T = (x: string, o: any) => { const i = s.word(x, o); i.el.style.textShadow = SH; return i; }; T('20 November 2026', { x: 960, y: 430, s: 120, c: '#ffe2ae', in: [B.then + 0.3, 1.1], out: [C.sev - 1.3, 0.8] }); T('Levent Alpöge, with the help of an AI', { x: 960, y: 560, s: 60, in: [C.lev, 1.0], out: [C.sev - 1.3, 0.8] });
		T('17 000 000 lines', { x: 960, y: 480, s: 140, c: '#ffe2ae', in: [C.sev - 0.5, 1.0], out: [C.nob + 2.2, 0.8] });
		T('Lean', { x: 960, y: 440, s: 130, c: '#ffe2ae', in: [C.lean - 0.1, 0.9], out: [C.world - 1.0, 0.6] }); T('a computer can check every single step', { x: 960, y: 570, s: 62, it: true, in: [C.lean + 0.9, 0.9], out: [C.world - 1.0, 0.6] });
		const cam = dolly([[Z_END, 0, 0, 1, 0, 11.5, 6], [C.sev, 0, 0, 1, 0, 7.0, -14], [C.lean, 0, 0, 1, 0, 4.6, -36], [C.world + 0.5, 0, 0, 1, 0, 3.0, -56]]);
		s.on((t) => { const v = cam(t)[3], k = s.cam; k.position.set(0.5 * Math.sin(t * 0.21), v[1], v[2]); k.up.set(0.03 * Math.sin(t * 0.17), 1, 0); k.lookAt(0.2 * Math.sin(t * 0.3), v[1] - lerp(3.0, 0.6, seg(t, Z_END, C.lean)), v[2] - 20); k.clearViewOffset(); k.updateMatrixWorld(); L.focus = 18; L.fade = seg(t, Z_END, Z_END + 0.9) * (1 - seg(t, C.world - 0.5, C.world - 0.05)); R.light(new THREE.Vector3(0, 0.5, -64), 6); c.at(t, s, lerp(8, 60, seg(t, C.lean - 1, C.world))); });
	} },
	/* people all over the world let their own machines check it */
	world: { a: C.world, b: C.title, async make(s) {
		const R = 2.5, E = new Earth(s, await picture('/v5/earth.webp'), R), Q = lights(E.g, CITY.length, 12, true), p = new THREE.Vector3();
		const q = s.word('“We hereby certify that<br>both the statement and the proof<br>of the Riemann Hypothesis<br>are correct.”', { x: 1385, y: 430, s: 70, it: true, c: 'var(--gold)', in: [C.stat - 0.9, 1.3], out: [C.title - 0.8, 0.6] }); q.el.style.textAlign = 'center'; q.el.style.lineHeight = '1.28';
		s.word('Lean FRO and Mathlib Initiative', { x: 1385, y: 660, s: 50, in: [C.stat + 1.2, 0.9], out: [C.title - 0.8, 0.6] }); s.word('21 November 2026', { x: 1385, y: 724, s: 44, c: 'var(--dim)', in: [C.stat + 1.6, 0.9], out: [C.title - 0.8, 0.6] });
		s.on((t) => { const k = seg(t, s.a, s.a + 0.9) * (1 - seg(t, s.b - 0.6, s.b - 0.05)), m = seg(t, C.one - 0.6, C.one + 1.6); s.orbit(0, 14, lerp(14.6, 16.4, m), [0, 0, 0], [lerp(0, -470, m), 0]); E.at(t, key(t, [[s.a - 1, -10], [C.stat, -60], [s.b + 1, -85]]), 0.12, k); E.g.updateMatrixWorld(true);
			CITY.forEach(([lo, la], i) => { const a = (lo * Math.PI) / 180, b = (la * Math.PI) / 180, ta = C.world + 0.9 + 0.15 * i; p.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(R * 1.004); const g = seg(t, ta, ta + 0.5); Q.set(i, p, 66 + 80 * g * (1 - seg(t, ta + 0.3, ta + 1.3)), g * k, i % 3 === 1 ? 'teal' : 'gold'); }); Q.done(s.r); });
	} },
	/* the question */
	title: { a: C.title, b: C.three, async make(s) {
		const L = await land((s as any).scene, 1), Z = lights((s as any).scene, 44, 6, false), p = new THREE.Vector3();
		s.word('Why is it true?', { x: 960, y: 200, s: 96, it: true, in: [C.why - 0.1, 0.9], out: [C.so - 0.3, 0.6] });
		s.word('What Is a Proof?', { x: 960, y: 185, s: 168, w: 600, c: 'var(--gold)', in: [C.what - 0.1, 1.1], out: [C.three - 0.55, 0.45] }); s.word('Is that a proof?', { x: 960, y: 200, s: 104, in: [C.so - 0.05, 0.8], out: [C.what - 0.55, 0.45] });
		s.word('How to Read Mathematics &nbsp;·&nbsp; Part 3', { x: 960, y: 318, s: 62, in: [C.what + 0.7, 1], out: [C.three - 0.55, 0.45] });
		s.on((t) => { const k = seg(t, s.a, s.a + 1.0) * (1 - seg(t, s.b - 0.6, s.b - 0.05)), x = (t - s.a) / (s.b - s.a); s.orbit(lerp(-9, 7, x), 12.5, 15, [0.1, 0.4, -6 - 7 * x], [0, 395]); L.show(k); L.u.t.value = t; L.u.far.value = 34; L.line(k, 200); L.zeros.forEach((z, i) => { L.pos(0.5, z, p); const D = p.distanceTo(s.cam.position); Z.set(i, p, clamp(1500 / D, 40, 170), k * (1 - 0.5 * seg(D, 18, 40)), 'gold'); }); Z.done(s.r); });
	} },
	/* the last of three parts */
	three: { a: C.three, b: G0, async make(s) {
		const P = await parts(s, { stones: 0.54 }); s.on((t) => { s.orbit(0, 0, 14); const k = seg(t, s.a, s.a + 0.9) * (1 - seg(t, s.b - 0.6, s.b - 0.05)); P.at(t, [0.45 * k, 0.45 * k, k], [1, 1, 1, 1], [0, 0, 1], t - C.when); });
	} }
};
