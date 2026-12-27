// "Let's begin with two shapes": sphere and torus, the many ways to bend one, and the algebra that stays
import { who } from './who';
import { THREE, type Shot, words, seg, ease, win, lerp, key, clamp, dim, grow, TAU, row } from './eng';
import { glassMesh, setGlassFade, glowTube } from '$lib/three/materials';
import { sphere, SurfaceCurve } from '$lib/three/surfaces';
import { genusMesh, ball, ring, knead, geoOf, bottle } from './kit';
const w = words('idea');
const S0 = () => ball(), T0 = () => ring(), G = { film: 1.15, gridStrength: 0.2, wobble: true };

export const shots: Record<string, Shot> = {
	// 1 · two shapes that bend, and will not turn into each other; then the endless ways to bend one of them
	two: {
		a: w("let's begin") - 0.6, b: w("that's the difficulty") + 0.4,
		make(s) {
			const t0 = s.a, tS = w('this is a sphere') + 0.55, tT = w('this is a torus') + 0.55, bend = w('you can bend them'), str = w('stretch them'), q = w('could you ever'), fan = w('there are infinitely'), hun = w('you could try'), miss = w('maybe you just');
			const A = s.add(S0()), B = s.add(T0()); A.rotation.x = 0.35; B.rotation.x = 0.62;
			s.cue(tS - 0.2, 'appear', { v: 0, p: -0.4 }); s.cue(tT - 0.2, 'appear', { v: 2, p: 0.4 }); s.cue(bend, 'knead', { d: q - bend + 3 });
			// the crowd: small spheres, each bent its own way
			const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(1, 0, 0), N = 13, M = 7, crowd: any[] = []; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { if (i === 6 && j === 3) continue; const g: any = glassMesh(geoOf(sphere(1.12), 72, 44), { ...G, grid: [16, 8], hue: 0.02 }); g.position.set((i - 6 + (j % 2 ? 0 : 0.5)) * 3.75, (3 - j) * 3.3, 0); g.userData.ph = (i * 7.31 + j * 13.7) % 40; g.userData.d = Math.hypot(i - 6, j - 3); s.add(g); crowd.push(g); }
			for (let k = 0; k < 9; k++) s.cue(fan + 0.5 + k * 0.42, 'bead', { v: k, p: ((k % 3) - 1) * 0.5 });
			const mark = s.tex('\\p{q}{\\overset{?}{\\longrightarrow}}', { x: 960, y: 520, s: 92, in: [q + 0.2, 1], out: [fan - 0.3, 0.8], c: 'var(--gold)' });
			s.on((t) => {
				const amp = 0.30 * seg(t, bend, bend + 2.2) + 0.26 * seg(t, str, str + 2) * (1 - 0.35 * seg(t, q, q + 2)), go = seg(t, fan - 0.6, fan + 2.2), far = seg(t, fan + 0.4, miss + 4);
				setGlassFade(A, seg(t, t0 + 0.2, t0 + 1.6)); setGlassFade(B, seg(t, tT - 0.4, tT + 0.7) * (1 - seg(t, fan - 0.6, fan + 0.9)));
				const apart = seg(t, bend, bend + 2.4); A.position.x = lerp(-2.05 - 0.3 * apart, 0, Math.max(1 - seg(t, tT - 1.4, tT + 0.6), go)); B.position.x = lerp(3.4, 2.05 + 0.5 * apart, seg(t, tT - 1.2, tT + 1)) + 2.5 * go;
				A.rotation.y = 0.14 * (t - t0); B.rotation.y = 0.16 * (t - t0); knead(A, amp, 0.42 * (t - t0)); knead(B, amp * 0.92, 0.42 * (t - t0) + 9);
				A.scale.set(1 + 0.1 * amp * Math.sin(0.9 * t), 1 - 0.12 * amp * Math.sin(0.9 * t), 1);
				s.orbit(0, 6 * go * (1 - 0.5 * far), key(t, [[fan - 0.6, 12.6], [fan + 2.4, 21], [miss + 5, 50]]), [0, 0, 0]);
				s.cam.updateMatrixWorld();
				for (const g of crowd) { const [cx, cy] = s.px(g.position), r = Math.abs(s.px(e1.copy(g.position).add(e2))[0] - cx) * 1.62, a = seg(t, fan + 0.9 + 0.26 * g.userData.d, fan + 2.1 + 0.26 * g.userData.d) * ease(clamp((Math.min(cx - r, 1920 - cx - r, cy - r, 1080 - cy - r) - 6) / (0.35 * r))); /* only shapes that are whole in the frame */ setGlassFade(g, a); if (a > 0) { g.rotation.set(0.35, 0.14 * (t - t0) + g.userData.ph, 0); knead(g, 0.55, 0.42 * (t - t0) + g.userData.ph * 3.1); } }
				void mark;
			});
		}
	},
	// 2 · a piece of algebra beside the shape: the shape bends, the algebra does not
	attach: {
		a: w("that's the difficulty") - 0.5, b: w('so if the algebra') + 0.5,
		async make(s) {
			const y1 = w('in 1895'), po = w('henri poincare'), at = w('attach a piece'), n = w('a number'), g = w('or a group'), v = w('or a vector space'), calc = w('something you can calculate'), ch = w("something that can't change"), def = w('no matter how the shape');
			const T = s.add(T0()); T.rotation.x = 0.62; s.cue(at, 'thread', { v: 0, d: 1.4 }); [n, g, v].forEach((x, k) => s.cue(x + 0.1, 'note', { v: k * 2, p: 0.4 })); s.cue(ch, 'knead', { d: 7 }); s.cue(y1, 'note', { v: -2 });
			const yr = s.word('1895', { x: 960, y: 886, s: 60, c: 'var(--dim)', in: y1 + 0.1, out: at - 1.2, ls: 0.06 }); await who(s, 'poincare', { x: 1390, y: 440, w: 500, in: po - 0.4, out: at - 1.2, size: 60 });
			const X = 1372, Y = 520; // one line of LaTeX: the arrow, and on its right the four things one after the other in the same place
			s.tex(row(132, [[1052, '\\p{m}{\\longmapsto}'], [X, '\\p{n}{0}'], [X, '\\p{g}{\\Z\\oplus\\Z}'], [X, '\\p{v}{\\R^2}'], [X, '\\p{a}{\\Z\\oplus\\Z}']]), { x: (1052 + X) / 2, y: Y, s: 132, in: [at, 0.01], parts: { m: { in: [at + 0.1, 1.2], write: true, c: 'var(--gold)' }, n: { in: n + 0.1, out: [g - 0.15, 0.6] }, g: { in: g + 0.25, out: [v - 0.1, 0.6] }, v: { in: v + 0.3, out: [calc - 0.2, 0.8] }, a: [calc + 0.3, 1] }, tint: { a: ['var(--gold)', ch] } });
			s.on((t) => {
				const mv = seg(t, y1 - 1.0, y1 + 1.6), amp = 0.16 + 0.30 * seg(t, def - 0.6, def + 1.4); T.position.x = -2.12 * mv; T.rotation.y = 0.16 * (t - s.a) + 2.4; yr.dx = -424 * mv; knead(T, amp, 0.55 * (t - s.a) + 20); T.scale.setScalar(lerp(1, 0.9, mv) * (1 + 0.04 * Math.sin(0.5 * (t - s.a))));
				s.orbit(0, 0, key(t, [[s.a, 13], [s.b, 11.8]]), [0, 0, 0], [0, -30 + 10 * mv]);
			});
		}
	},
	// 3 · different algebra, different shapes
	differ: {
		a: w('so if the algebra') - 0.5, b: w('and that is a proof') + 0.3,
		make(s) {
			const A = s.add(S0()), B = s.add(T0()), x = w('comes out different'), y = w('the shapes have'), z = w('and you never had'); A.rotation.x = 0.35; B.rotation.x = 0.62;
			s.cue(x, 'note', { v: 3 }); s.cue(y, 'note', { v: 0 });
			s.tex(row(104, [[512, '\\p{a}{0}'], [960, '\\p{n}{\\neq}'], [1408, '\\p{b}{\\Z\\oplus\\Z}']]), { x: 960, y: 800, s: 104, in: [s.a + 0.5, 0.01], parts: { a: s.a + 0.6, b: s.a + 0.9, n: { in: x + 0.1, c: 'var(--gold)' } } }); s.tex('\\neq', { x: 960, y: 420, s: 104, c: 'var(--gold)', in: y + 0.2 });
			s.draw('path', { d: 'M512 652 V724 M1408 652 V724', stroke: 'var(--dim)', 'stroke-width': 2.5, 'stroke-linecap': 'round', id: 'l' }); void z;
			s.on((t) => { (s.svg as any).style.opacity = seg(t, s.a + 0.5, s.a + 1.4); [A, B].forEach((g, k) => { g.position.x = k ? 2.3 : -2.3; g.scale.setScalar(0.92); g.rotation.y = 0.15 * (t - s.a) + k; knead(g, 0.34, 0.45 * (t - s.a) + 7 * k); }); s.orbit(0, 0, 13, [0, 0, 0], [0, -120]); });
		}
	},
	// 4 · shape goes in, algebra comes out
	machine: {
		a: w('and that is a proof') - 0.6, b: w('most powerful ideas', true) + 4.55,
		make(s) {
			const go = w('shape goes in'), out = w('goes in algebra');
			// a stream of shapes crosses a line of light; what comes out is their homology, H0, H1, H2
			const L: [any, string][] = [[S0(), '\\Z,\\;0,\\;\\Z'], [T0(), '\\Z,\\;\\Z^2,\\;\\Z'], [genusMesh(2, 0.62), '\\Z,\\;\\Z^4,\\;\\Z'], [glassMesh(geoOf(bottle(0.66), 260, 90), { film: 1.15, grid: [32, 12], gridStrength: 0.2 }), '\\Z,\\;\\Z\\oplus\\Z/2,\\;0']]; // the last one is the Klein bottle: it has the pause after the sentence to itself
			const gap = 2.75, v = 1.28, X0 = 0.0, HALF = [225, 305, 190, 225]; const I = L.map(([g, q], k) => { s.add(g); const i = s.tex(`\\htmlClass{x}{${q}}`, { x: 0, y: 540, s: 74, in: -1e6 }); s.cue(go + 0.3 + (k * gap) / v, 'pass', { v: k * 2, p: 0 }); // the shape goes into the line and the algebra comes out of it: nothing of a shape is drawn to the right of the line, and the formula appears whole when its shape is gone
				g.traverse((o: any) => { if (!o.isMesh) return; const b = o.onBeforeRender, c = o.onAfterRender; o.onBeforeRender = function (...a: any[]) { b?.apply(this, a); const x = s.r.getContext(); x.enable(x.SCISSOR_TEST); x.scissor(0, 0, Math.round(960 * devicePixelRatio), Math.round(1080 * devicePixelRatio)); }; o.onAfterRender = function (...a: any[]) { c?.apply(this, a); const x = s.r.getContext(); x.disable(x.SCISSOR_TEST); }; });
				return [g, i, i.el.querySelector<HTMLElement>('.katex-display')!] as const; });
			const line = s.draw('rect', { x: 959, y: 120, width: 2.4, height: 840, fill: 'url(#beam)' }), gr = s.draw('linearGradient', { id: 'beam', x1: 0, y1: 0, x2: 0, y2: 1 }); [[0, 0], [0.3, 1], [0.7, 1], [1, 0]].forEach(([o, a]) => s.draw('stop', { offset: o, 'stop-color': 'var(--gold)', 'stop-opacity': a }, gr));
			s.on((t) => {
				(line as any).style.opacity = seg(t, s.a + 0.3, s.a + 1.4); s.orbit(0, 0, 12, [0, 0, 0]); const ppu = 1080 / (2 * 12 * Math.tan((12 * Math.PI) / 180));
				I.forEach(([g, i, h], k) => { const x = X0 + v * (t - go - 0.3) - k * gap, p0 = 960 + x * ppu, px = k === 3 && p0 > 1180 ? 1180 + 160 * (1 - Math.exp((1180 - p0) / 160)) : p0 /* the last answer comes to rest */, w2 = h.offsetWidth / 2, edge = ease(clamp((px - HALF[k] - 12) / 200)); // a shape is seen only once all of it is inside the picture
					 g.position.set(x, 0, 0); g.rotation.set(0.5, 0.3 * (t - s.a) + k * 1.7, 0); if (k === 3) g.rotation.set(0.1, 0.5 * Math.sin(0.4 * t) + 0.4, 0); setGlassFade(g, edge); g.visible = x < 1.6; if (g.userData.materials[0].uniforms.uWobble) knead(g, 0.2, 0.4 * t + k * 5); g.scale.setScalar(0.86); i.q.x = px; i.o = ease(clamp((px - w2 - 966) / 120)) * ease(clamp((1860 - w2 - px) / 200)); }); void out;
			});
		}
	}
};
void win; void dim; void grow; void glowTube; void SurfaceCurve; void TAU; void THREE;
