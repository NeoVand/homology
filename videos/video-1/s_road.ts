import { Thread } from './thread';
// the road through the book, four ideas to hold on to, and the way out
import { THREE, W, H, type Shot, words, seg, lin, lerp, key, win, dim, grow, clamp, ease, TAU, row } from './eng';
import { glassMesh, setGlassFade, color } from '$lib/three/materials';
import { ring, ball, onTorus, wire, tip, Net, Sculpt, Cloud, Rope, genusMesh, knead, card, show } from './kit';
import { opened } from './s_homology';
import { Climb } from './climb';
import { atlasUrl } from './kit';
const w = words('road'), c_ = words('close'), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const STOPS = [V3(0, 0, 0), V3(13, 2.5, -9), V3(25.5, -1.5, -20), V3(39, 2, -28), V3(51.5, -1.5, -39), V3(65, 1.5, -48)];
const PICS = [[2, 20, 12, 3, 21, 14], [63, 75, 57, 30, 89, 46], [128, 103, 142, 126, 118, 98], [155, 170, 186, 163, 212, 166], [249, 275, 302, 266, 282, 250], [330, 310, 329, 293, 304, 288]];

/** through the points [t, value]: eased from one to the next, or (even) at a nearly even pace */
const drift = (t: number, K: [number, number][], even = false) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const x = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), e = x * x * (3 - 2 * x); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (even ? 0.6 * x + 0.4 * e : e); } return K[K.length - 1][1]; };
export const shots: Record<string, Shot> = {
	// up the mountain of the book's front page: six parts, a light on the trail for every chapter
	road: {
		a: w("so here's the road") - 0.6, b: w("it's a long road") + 0.4,
		async make(s) {
			const T = [w('we begin with the language') - 0.2, w('then the foundations') - 0.1, w('then we get to spaces') - 0.2, w('then homology') - 0.3, w('then cohomology') - 0.2, w('and finally') + 0.1], X = new Climb(s), F = X.first, n = X.n; await Promise.all([0, 1, 2].map((c) => { const m = new Image(); m.src = atlasUrl(c); return m.decode(); }));
			['The language', 'Foundations', 'Spaces', 'Homology', 'Cohomology', 'The bigger picture'].forEach((x, i) => s.word(x, { x: 170, y: 300, s: 92, a: 'l', in: [T[i] + 0.45, 1.0], out: [(i < 5 ? T[i + 1] : s.b - 1.6) - 0.5, 0.7] })); T.forEach((t, i) => { s.cue(t, 'note', { v: i }); if (i) s.cue(t - 0.7, 'glide', { d: 1.8 }); });
			// the book's own figures, six for every part, in the order in which they are spoken of
			const cw = 214, gap = 22, end = (i: number) => (i < 5 ? T[i + 1] : s.b - 1.6) - 0.6; PICS.forEach((r, i) => r.forEach((k, j) => { const c = Math.floor(k / 112), m = k % 112, step = Math.min(0.62, (end(i) - T[i] - 2.4) / 6), it = s.word(`<div style="width:${cw}px;height:${(cw * 9) / 16}px;border-radius:11px;box-shadow:inset 0 0 0 1.5px rgba(150,170,255,.26);background:url(${atlasUrl(c)}) ${(-(m % 7) * cw * 1.04 - cw * 0.02).toFixed(2)}px ${(-Math.floor(m / 7) * cw * 0.585 - cw * 0.01125).toFixed(2)}px/${(cw * 7 * 1.04).toFixed(2)}px ${(cw * 16 * 0.585).toFixed(2)}px"></div>`, { x: 170 + cw / 2 + (j % 3) * (cw + gap), y: 452 + Math.floor(j / 3) * ((cw * 9) / 16 + gap), s: 10, in: [T[i] + 0.95 + step * j, 0.9], out: [end(i), 0.7] }); it.el.style.lineHeight = '0'; }));
			const KS: [number, number][] = [[s.a - 1, -0.0]], KU: [number, number][] = [[T[0] - 1.2, 0]]; T.forEach((t, i) => { KS.push([t - (i ? 1.0 : 0.9), i ? i + 0.04 : 0.03], [t + 1.6, i + 1]); const a = F[i], b = a + (i < 5 ? F[i + 1] : n) - a - 1; KU.push([t + 0.5, i ? KU[KU.length - 1][1] : X.station(0) - 0.02], [end(i) - 0.4, X.station(b)]); }); KS.push([s.b - 3.2, 6.05], [s.b + 0.6, 7]); KU.push([s.b - 0.3, 1]);
			const veil = s.draw('defs'), gr = s.draw('linearGradient', { id: 'words', x1: 0, x2: 1, y1: 0, y2: 0 }, veil); [[0, 0.72], [0.55, 0.55], [1, 0]].forEach(([o, a]) => s.draw('stop', { offset: o, 'stop-color': '#0a1020', 'stop-opacity': a }, gr)); const sh = s.draw('rect', { x: 0, y: 0, width: 1180, height: H, fill: 'url(#words)' });
			s.on((t) => { const x = drift(t, KS), u = drift(t, KU, true); X.view(s, t, x, u, (k) => { const d = seg(u, X.station(k) - 0.012, X.station(k) + 0.006); return d; }); sh.setAttribute('opacity', (seg(t, T[0] - 0.6, T[0] + 0.8) * (1 - seg(t, s.b - 2.6, s.b - 0.8))).toFixed(3)); });
		}
	},
	// four ideas to hold on to
	ideas: {
		a: w("it's a long road") - 0.5, b: w('a little more like your own', true) + 2.3,
		make(s) {
			const T = [w('treating different things'), w('asking what a map'), w('writing shapes as sums'), w('and turning arrows')], z = w('sends to zero'), re = w('and what it reaches'), ag = w('they come back again'), X = [285, 735, 1185, 1635], Y = 455, gs = X.map(() => s.draw('g'));
			s.tex(row(88, [[X[0], '\\p{x}{X/{\\sim}}'], [X[1], '\\p{k}{\\cyc{\\ker f}}\\p{i}{,\\;\\bdy{\\im f}}'], [X[2], '\\p{a}{\\cyc{a}}\\p{b}{+\\bdy{b}}\\p{c}{+\\chn{c}}'], [X[3], '\\p{s}{f_*\\;\\leftrightarrow\\;f^*}']]), { x: (X[0] + X[3]) / 2, y: 790, s: 88, in: [T[0] + 0.5, 0.01], parts: { x: T[0] + 0.6, k: z - 0.1, i: re, a: T[2] + 0.7, b: T[2] + 1.2, c: T[2] + 1.7, s: T[3] + 0.5 } });
			const rd = s.draw('path', { d: `M-10 640C200 625 180 655 ${X[0]} 640S${X[1] - 180} 625 ${X[1]} 640S${X[2] - 180} 655 ${X[2]} 640S${X[3] - 180} 625 ${X[3]} 640S1800 650 1930 632`, fill: 'none', stroke: 'var(--gold)', 'stroke-width': 3, opacity: 0.55, pathLength: 1, 'stroke-dasharray': '1 2' }), kn = X.map((x) => s.draw('circle', { cx: x, cy: 640, r: 10, fill: 'var(--gold)', opacity: 0 }));
			const run = [0.11, 0.075, 0.04].map((l, i) => { const e = s.draw('path', { d: rd.getAttribute('d'), fill: 'none', stroke: 'var(--gold)', 'stroke-width': 3.5 + 1.5 * i, 'stroke-linecap': 'round', opacity: 0, pathLength: 1, 'stroke-dasharray': `${l} 3` }); kn[0].before(e); return { e, l }; }); /* a soft light that keeps travelling along the road, so the picture never stands still */
			T.forEach((t, i) => s.cue(t, 'note', { v: i, p: -0.6 + 0.4 * i })); [0, 1, 2, 3].forEach((i) => s.cue(ag + 0.55 * i, 'note', { v: i + 1, p: -0.6 + 0.4 * i }));
			// 1: the two ends of a segment become one point, and the segment a circle
			const seg1 = s.draw('path', { fill: 'none', stroke: 'var(--violet)', 'stroke-width': 7, 'stroke-linecap': 'round' }, gs[0]), e1 = [0, 1].map(() => s.draw('circle', { r: 13, fill: 'var(--gold)' }, gs[0]));
			// 2: an arrow between two sets; what goes to zero, and what is reached
			const el = (cx: number, r: number, c: string, f = 0) => s.draw('ellipse', { cx, cy: Y, rx: r * 0.62, ry: r, fill: c, 'fill-opacity': f, stroke: c, 'stroke-width': 4 }, gs[1]); el(X[1] - 105, 135, 'var(--blue)'); el(X[1] + 105, 135, 'var(--blue)'); const ke = el(X[1] - 105, 62, 'var(--gold)', 0.3), im = el(X[1] + 105, 88, 'var(--teal)', 0.3); const fan = [-1, 1].map((k) => s.draw('path', { d: `M${X[1] - 105} ${Y + k * 62}L${X[1] + 105} ${Y}`, stroke: 'var(--gold)', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, gs[1])), fan2 = [-1, 1].map((k) => s.draw('path', { d: `M${X[1] - 105} ${Y + k * 135}L${X[1] + 105} ${Y + k * 88}`, stroke: 'var(--teal)', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, gs[1])), zr = s.draw('circle', { cx: X[1] + 105, cy: Y, r: 10, fill: 'var(--gold)' }, gs[1]);
			// 3: a triangle as the sum of its edges
			const P = [0, 1, 2].map((k) => [X[2] + 140 * Math.sin((k * TAU) / 3 - TAU / 6 + Math.PI), Y + 24 + 140 * Math.cos((k * TAU) / 3 - TAU / 6 + Math.PI) * -1]), ed = [0, 1, 2].map((k) => { const a = P[k], b = P[(k + 1) % 3], c = ['var(--gold)', 'var(--teal)', 'var(--violet)'][k]; return { l: s.draw('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, stroke: c, 'stroke-width': 7, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 2' }, gs[2]), h: s.draw('path', { d: 'M-13 -15L15 0L-13 15Z', fill: c, transform: `translate(${lerp(a[0], b[0], 0.55)},${lerp(a[1], b[1], 0.55)}) rotate(${(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI})` }, gs[2]) }; }); P.forEach((p) => s.draw('circle', { cx: p[0], cy: p[1], r: 10, fill: 'var(--ink)' }, gs[2]));
			// 4: the same two places, the arrow the other way
			[-1, 1].forEach((k) => s.draw('circle', { cx: X[3] + 150 * k, cy: Y, r: 26, fill: 'none', stroke: 'var(--blue)', 'stroke-width': 5 }, gs[3])); const ar = s.draw('g', {}, gs[3]); s.draw('path', { d: 'M-92 0H72', stroke: 'var(--rose)', 'stroke-width': 7, 'stroke-linecap': 'round' }, ar); s.draw('path', { d: 'M96 0L62 -19L70 0L62 19Z', fill: 'var(--rose)', stroke: 'var(--rose)', 'stroke-width': 3, 'stroke-linejoin': 'round' }, ar);
			s.on((t) => { const lt = (t - s.a - 1.9) / 8.4, x = ((((lt % 1) + 1) % 1) * 1.3) - 0.12; run.forEach(({ e, l }, i) => { e.setAttribute('stroke-dashoffset', (l / 2 - x).toFixed(5)); e.setAttribute('opacity', lt > 0 ? [0.22, 0.36, 0.9][i] : 0); }); rd.setAttribute('stroke-dashoffset', (1 - key(t, [[s.a + 0.2, 0], [T[0] - 0.3, 1]])).toFixed(4)); kn.forEach((c, i) => { c.setAttribute('opacity', (0.35 * seg(t, s.a + 0.8 + 0.6 * i, s.a + 1.6 + 0.6 * i) + 0.65 * seg(t, T[i] - 0.2, T[i] + 0.5)).toFixed(3)); c.setAttribute('r', (10 + 5 * win(t, ag + 0.55 * i, ag + 0.55 * i + 0.5, 0.4, 0.8)).toFixed(1)); }); gs.forEach((g, i) => { const gl = win(t, ag + 0.55 * i, ag + 0.55 * i + 0.5, 0.4, 0.8); g.setAttribute('opacity', seg(t, T[i] - 0.2, T[i] + 0.7).toFixed(3)); const k = 1 + 0.07 * gl; const fl = 9 * Math.sin(0.85 * (t - T[i]) - 0.2) * seg(t, T[i], T[i] + 2); g.setAttribute('transform', `translate(${X[i]},${(Y + fl).toFixed(2)}) scale(${k.toFixed(4)}) translate(${-X[i]},${-Y})`); });
				const c = key(t, [[T[0] + 0.5, 0], [T[0] + 2.6, 1]]), L = 380, th = Math.max(1e-4, c * TAU), R = L / th; let d = ''; for (let k = 0; k <= 90; k++) { const a = (k / 90 - 0.5) * th, x = R * Math.sin(a), y = R * Math.cos(a) - R; const cy = lerp(0, -R, c) * 0 + (c > 0 ? y : 0), sh = c * (L / TAU); d += `${k ? 'L' : 'M'}${(X[0] + x).toFixed(1)} ${(Y - cy - sh).toFixed(1)}`; if (k === 0 || k === 90) { const e = e1[k ? 1 : 0]; e.setAttribute('cx', (X[0] + x).toFixed(1)); e.setAttribute('cy', (Y - cy - sh).toFixed(1)); } } seg1.setAttribute('d', d);
				const kz = seg(t, z - 0.2, z + 0.7), ki = seg(t, re - 0.1, re + 0.8); [ke, zr, ...fan].forEach((e) => e.setAttribute('opacity', kz.toFixed(3))); [im, ...fan2].forEach((e) => e.setAttribute('opacity', ki.toFixed(3))); ed.forEach(({ l, h }, k) => { const g = seg(t, T[2] + 0.4 + 0.5 * k, T[2] + 1.1 + 0.5 * k); l.setAttribute('stroke-dashoffset', (1 - g).toFixed(4)); h.setAttribute('opacity', seg(g, 0.5, 0.9).toFixed(3)); }); const tr = key(t, [[T[3] + 0.5, 0], [T[3] + 1.7, 180]]); ar.setAttribute('transform', `translate(${X[3]},${Y}) rotate(${(-tr).toFixed(2)})`); s.orbit(0, 0, 10); });
		}
	},
	// slowly: stop, go back, try again
	slowly: {
		a: c_('this subject has') - 0.6, b: c_("everything you've") + 0.3,
		make(s) {
			const go = c_('so go slowly'), st = c_('stop go back'), bk = c_('go back try'), tr = c_('try things out'), how = c_("that's how it's done"); const M = s.add(ring(1.45, 0.6, { wobble: true })), f = (x: number, o: THREE.Vector3) => onTorus(1.45, 0.6, 0.014)(0.62 + 2 * x, 0.1 + 3 * x, o), L = wire(f, 'gold', 0.026, { segments: 1100 }), H1 = new THREE.Group(), hd = new Cloud(1, 0.42, 0.34); hd.color(0, color('gold')); H1.add(hd.obj); M.add(L, H1); s.cue(go - 1.6, 'pen', { d: 3.2 }); s.cue(bk, 'glide', { d: 1 }); s.cue(tr + 0.2, 'pen', { d: 4 }); s.cue(how + 0.2, 'chord'); const p = V3();
			s.on((t) => { const x = key(t, [[s.a + 4.2, 0], [go, 0.24], [st - 0.1, 0.45], [bk + 0.05, 0.455], [bk + 0.9, 0.33], [tr + 0.1, 0.34], [how - 0.2, 0.93], [how + 0.8, 1]]); grow(L, x); L.visible = x > 0.002; f(x, p); hd.p.set([p.x, p.y, p.z]); hd.s[0] = 1 + 0.12 * Math.sin(3 * t); hd.k = seg(t, s.a + 3.6, s.a + 4.4) * (1 - seg(t, how + 0.6, how + 1.5)); hd.done(); M.rotation.set(0.74, 0.085 * (t - s.a) - 0.4, 0); setGlassFade(M, seg(t, s.a, s.a + 1.6)); s.orbit(0, 0, key(t, [[s.a, 12], [s.b, 9.6]]), [0, 0, 0]); });
		}
	},
	// turn it, stretch it, take it apart
	book: {
		a: c_("everything you've") - 0.5, b: c_('in the next video') + 0.3,
		async make(s) {
			const fr = c_('from a free book'), tu = c_('that you can turn'), sr = c_('and stretch'), ta = c_('and take apart'), li = c_('the link is'); const R = 1.35, r = 0.56, M = s.add(ring(R, r, { wobble: false })), O = opened(s);
			const PK = [128, 163, 302, 57, 293, 2, 89, 282], C = await Promise.all(PK.map((n) => card(n, 1.7))); C.forEach((m, i) => { const l = i < 4 ? -1 : 1, j = i % 4; m.position.set(l * 4.42, 1.72 - 1.33 * j, -0.9); s.add(m); });
			s.word('neovand.github.io/homology', { x: 960, y: 930, s: 76, c: 'var(--gold)', in: [li - 0.9, 1.1] }); s.cue(tu, 'glide', { d: 1 }); s.cue(sr, 'knead', { d: 1.2 }); s.cue(ta, 'open', { d: 1.8 }); s.cue(li, 'chord');
			s.on((t) => { const op = key(t, [[ta - 0.1, 0], [ta + 1.3, 0.62], [li + 0.4, 0.62], [li + 1.9, 0]]), cl = op <= 0.0001, sx = key(t, [[sr - 0.2, 0], [sr + 0.55, 1], [ta + 0.2, 0]]), spin = key(t, [[s.a, -0.6], [tu - 0.3, 0], [tu + 1.4, TAU]]), lo = key(t, [[tu - 0.4, 0], [tu + 0.6, 1]]) * 0.0; void lo; const sc = V3(1 + 0.42 * sx, 1 - 0.2 * sx, 1 - 0.12 * sx); M.visible = cl; M.rotation.set(0.72, spin, 0); M.scale.copy(V3(1, 1, 1)); const g = M.parent!; void g; M.scale.set(1, 1, 1); if (cl) { M.matrixAutoUpdate = false; const m = new THREE.Matrix4().makeScale(sc.x, sc.y, sc.z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.72, spin, 0))); M.matrix.copy(m).multiplyScalar(1); M.matrixWorldNeedsUpdate = true; setGlassFade(M, seg(t, s.a - 0.1, s.a + 1)); }
				O.visible = !cl; if (!cl) { O.matrixAutoUpdate = false; O.matrix.copy(new THREE.Matrix4().makeScale(sc.x, sc.y, sc.z).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.72, Math.PI, 0)))); O.matrixWorldNeedsUpdate = true; O.userData.open(op); O.userData.rims.forEach((n: Net) => (n.lines.mat.opacity = seg(op, 0, 0.12))); }
				C.forEach((m, i) => { const o = seg(t, fr - 0.3 + 0.09 * i, fr + 0.9 + 0.09 * i); show(m, o * 0.95, 0.6); m.position.y += 0; }); s.orbit(1.2 * Math.sin(0.3 * (t - s.a)), 0, 14, [0, 0, 0], [0, -46]); });
		}
	},
	// the next one begins with numbers
	numbers: {
		a: c_('in the next video') - 0.5, b: 753.633,
		make(s) {
			const nx = c_('with numbers'), be = c_('we start at the very'), see = c_('see you there'); const X0 = 330, D = 210, Y = 560, g = s.draw('g'), ln = s.draw('path', { d: `M${X0 - 90} ${Y}H${X0 + 6 * D + 90}`, stroke: 'var(--blue)', 'stroke-width': 4, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 2' }, g); const tk = [0, 1, 2, 3, 4, 5, 6].map((k) => { const t = be + 0.2 + 0.2 * k; s.cue(t, 'step', { v: k, p: -0.6 + 0.2 * k }); return { t, e: s.draw('path', { d: `M${X0 + k * D} ${Y - 20}v40`, stroke: 'var(--blue)', 'stroke-width': 4, 'stroke-linecap': 'round' }, g), i: s.tex(String(k), { x: X0 + k * D, y: Y + 92, s: 92, in: [t, 0.6], out: [see - 0.5, 0.8] }) }; }); const hal = s.draw('circle', { cy: Y, r: 40, fill: 'var(--gold)', opacity: 0.25 }, g), dot = s.draw('circle', { cy: Y, r: 15, fill: 'var(--gold)' }, g); void nx;
			s.word('Homology and cohomology', { x: 960, y: 505, s: 100, w: 600, in: [see + 0.4, 1.1], out: [752.5, 1.0] }); s.word('from scratch', { x: 960, y: 610, s: 58, it: true, c: 'var(--gold)', in: [see + 0.85, 1.1], out: [752.5, 1.0] }); s.word('neovand.github.io/homology', { x: 960, y: 760, s: 44, c: 'var(--dim)', in: [see + 1.25, 1.1], out: [752.5, 1.0] }); s.cue(see + 0.3, 'end');
			s.on((t) => { ln.setAttribute('stroke-dashoffset', (1 - seg(t, s.a + 0.3, s.a + 1.9)).toFixed(4)); tk.forEach(({ t: u, e }) => e.setAttribute('opacity', seg(t, u - 0.2, u + 0.3).toFixed(3))); const x = key(t, [[be + 0.1, 0], [be + 1.8, 6], [see - 0.2, 6.02]]); for (const c of [dot, hal]) { c.setAttribute('cx', (X0 + D * x).toFixed(1)); c.setAttribute('opacity', (seg(t, be - 0.4, be + 0.2) * (c === hal ? 0.25 : 1)).toFixed(3)); } g.setAttribute('opacity', (1 - seg(t, see - 0.5, see + 0.3)).toFixed(3)); s.orbit(0, 0, 10); });
		}
	}
};
void lin; void win; void dim; void H; void ball; void tip;
