// the two short words, and the slanted line
import { THREE, type Shot, seg, win, lerp, clamp, V, TAU, line, straight, bead, who, row } from './kit';
import { X } from './house';
import { GO, IV } from './hs';
import { mixc } from './apart';
import { onTour } from './s_40';
import { T } from './tour';
import { pillow } from './slab7';
import { TRI } from './s_41';
const PI = Math.PI, TE = '#5fd6cf', RO = '#f28db6';
export const shots: Record<string, Shot> = {
	short: {
		a: T.short - 0.35, b: T.ker - 0.2,
		async make(s) { const G = await onTour(s); s.on((t) => { const a = seg(t, T.short + 0.1, T.short + 0.9), y = win(t, T.short + 1.0, s.b, 0.5); G.at(t, { own: [0, 0, 0, 0, 1, 0, 0, 1, 0], lit: [0, 0, 0, 0, 0.9 * a, 0.7 * win(t, T.both, s.b + 1, 0.4), 0, 0.9 * a, 0.7 * win(t, T.both, s.b + 1, 0.4)], on: [0, 0, 0, 0, 0.13 * a, 0, 0, 0.13 * a, 0], yl: [0, 0, 0, 0, y, 0, 0, y, 0] }); }); }
	},
	kernel: {
		a: T.ker - 0.2, b: T.im - 0.35,
		async make(s) {
			const G = await onTour(s), g = G.D.g, CX = 1370, CY = 440, o9 = { width: 3, halo: 18, waves: 1.5, order: 9, depth: false }, kn = s.word('<span class="p-k">ker</span><span class="p-r">nel</span>', { x: CX, y: 850, s: 104, parts: { r: [T.ker + 0.8, 0.6], k: [T.ker + 0.2, 0.6] } }), zero = s.tex('0', { x: CX, y: CY, s: 210, c: GO, in: [T.noth, 0.5] }), es = s.word('two ends', { x: CX, y: 720, s: 54, it: true, c: RO, in: [T.two, 0.5], out: [T.ends - 0.3, 0.4] });
			(kn.el.querySelector('.p-k') as HTMLElement).style.color = GO; const R = 1.25, c0 = G.D.P(CX, CY); /* a walk whose two ends move towards each other until it is closed */ const walk = line(g, () => {}, 'gold', o9, 420), A = bead(V(), 'rose', 0.105, 10), B = bead(V(), 'rose', 0.105, 10), me = bead(V(), 'gold', 0.10, 11); g.add(A, B, me);
			/* what one tries out: walks of all kinds. One of them comes back to its start */ const TR = [0, 1, 2].map((i) => { const l = line(g, () => {}, 'gold', o9, 300), a = bead(V(), 'rose', 0.08, 9), b = bead(V(), 'rose', 0.08, 9); g.add(a, b); return { l, a, b, c: G.D.P(950 + 385 * i, CY), closed: i === 1 }; }), tw = (i: number, x: number, q: THREE.Vector3) => { const c = TR[i].c; if (TR[i].closed) { const a = TAU * x, r = 0.62 * (1 + 0.14 * Math.sin(2 * a + 1) + 0.1 * Math.sin(3 * a)); return q.set(c.x + 1.1 * r * Math.cos(a), c.y + r * Math.sin(a), 0); } const u = x - 0.5; return i ? q.set(c.x + 1.35 * u, c.y + 0.62 * Math.sin(5.2 * u) - 0.2 * Math.sin(9 * u), 0) : q.set(c.x + 1.35 * u, c.y + 0.55 * Math.cos(4.4 * u) - 0.1, 0); };
			const sh = (a: number, r = R) => { const q = r * (1 + 0.13 * Math.sin(2 * a + 0.7) + 0.09 * Math.sin(3 * a + 1.9)); return V(c0.x + 1.12 * q * Math.cos(a), c0.y + 0.86 * q * Math.sin(a), 0); };
			s.on((t) => {
				const o = seg(t, s.a + 0.4, s.a + 1.4) * (1 - seg(t, s.b - 0.7, s.b - 0.05)); G.at(t, { hush: o }); G.P.at(CX, 540, 780, 680, 0.90 * o); kn.o = zero.o = es.o = o; kn.k = 1 + 0.06 * win(t, T.sow + 1.2, s.b, 0.5);
				TR.forEach(({ l, a, b, closed }, i) => { const z = seg(t, T.tryy + 0.35 * i, T.tryy + 1.1 + 0.35 * i) * (1 - seg(t, T.pw - 0.6, T.pw - 0.05)) * o, kp = seg(t, T.keep, T.keep + 0.7), v = z * (closed ? 1 : 1 - 0.80 * kp); l.lay((x: number, q: THREE.Vector3) => tw(i, x, q)); l.at(t, seg(t, T.tryy + 0.35 * i, T.tryy + 1.3 + 0.35 * i), 1.2 * v); const e = closed ? 0 : v * seg(t, T.tryy + 0.9 + 0.35 * i, T.tryy + 1.4 + 0.35 * i); tw(i, 0, a.position); tw(i, 1, b.position); for (const p of [a, b]) { p.fade(e); p.scale.setScalar(Math.max(1e-3, closed ? 0 : 1)); } });
				/* a walk: as long as it is open it has two ends */ const TA = T.pw - 0.1, ks = seg(t, TA, TA + 0.6) * o, cl = seg(t, T.but + 0.1, T.ends - 0.35), gap = lerp(1.5, 0, cl), a0 = -0.6 + gap / 2, a1 = -0.6 + TAU - gap / 2; walk.lay((x: number, q: THREE.Vector3) => q.copy(sh(lerp(a0, a1, x)))); walk.at(t, seg(t, TA, TA + 1.3), 1.2 * ks); const gone = seg(t, T.ends - 0.35, T.ends + 0.3), ek = ks * (1 - gone); A.position.copy(sh(a0)); B.position.copy(sh(a1)); const pop = 1 + 0.45 * win(t, T.two, T.two + 0.5, 0.25, 0.6); for (const e of [A, B]) { e.fade(ek * seg(t, TA + 0.9, TA + 1.4)); e.scale.setScalar(Math.max(1e-3, pop * seg(t, TA + 0.9, TA + 1.4) * (1 - gone))); } const mk = ks * seg(t, T.sow - 0.1, T.sow + 0.5); me.position.copy(sh(-0.6 + 1.3 * (t - T.sow))); me.fade(mk); me.scale.setScalar(Math.max(1e-3, mk)); zero.k = 0.97 + 0.03 * Math.sin(1.6 * t);
			});
			void [straight, IV, PI];
		}
	},
	image: {
		a: T.im - 0.35, b: T.sl - 0.35,
		async make(s) {
			const G = await onTour(s), g = G.D.g, CX = 560, im = s.word('<span class="p-k">im</span><span class="p-r">age</span>', { x: CX, y: 850, s: 104, parts: { r: [T.im + 0.75, 0.6], k: [T.im + 0.15, 0.6] } }), l1 = s.tex('\\text{walk: }\\;n=1', { x: 330, y: 170, s: 66, c: GO, in: [T.dim1 + 0.9, 0.5] }), l2 = s.tex('\\text{patch: }\\;n+1=2', { x: 850, y: 170, s: 66, c: TE, in: [T.dim1 - 0.05, 0.5] }); (im.el.querySelector('.p-k') as HTMLElement).style.color = GO;
			/* patches go in at the window, and the walks around them come out; every side is a line of its own, so that every corner is exact */ const C1 = Array.from({ length: 96 }, (_, i) => [Math.sin((TAU * i) / 96), Math.cos((TAU * i) / 96)]), C3 = [[-0.95, -0.7], [0.95, -0.7], [0, 0.98]], C4 = [[-0.82, -0.82], [0.82, -0.82], [0.82, 0.82], [-0.82, 0.82]], o9 = { width: 3, halo: 18, waves: 1, order: 9, depth: false }, at = [[265, 440, 0.80], [595, 456, 0.76], [895, 440, 0.76]], ci = line(g, () => {}, 'gold', { ...o9, waves: 1.5 }, 240), ed = [C3, C4].map((Q) => Q.map(() => line(g, () => {}, 'gold', o9, 24)));
			const fl = [C1, C3, C4].map((Q, i) => { const S = new THREE.Shape(); Q.forEach(([a, b], k) => (k ? S.lineTo(a, b) : S.moveTo(a, b))); S.closePath(); const u = { k: { value: 0 }, t: { value: 0 }, p: { value: i * 2 } }, m = new THREE.Mesh(new THREE.ShapeGeometry(S), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k,t,p; varying vec2 q; void main(){ float w=.5+.5*sin(2.6*q.x+1.7*q.y+p-t*.9); vec3 c=mix(vec3(.37,.84,.81),vec3(.55,.50,1.),w); gl_FragColor=vec4(c*(.62+.25*length(q)),.62*k); }' })); m.renderOrder = 8; g.add(m); return { m, u }; });
			s.on((t) => { const o = seg(t, s.a + 0.4, s.a + 1.4) * (1 - seg(t, s.b - 0.6, s.b - 0.05)); G.at(t, { hush: o, lit: [0, 0, 0, 0, 0, 0, 0, 0, 0] }); G.P.at(CX, 540, 760, 680, 0.90 * o); im.o = l1.o = l2.o = o; const w = s.px(V(X(7), 1.0, -0.2)), W = G.D.P(w[0], w[1]);
				[0, 1, 2].forEach((i) => {
					/* first pass: everything that ever comes out. Then the patches show themselves, go in, and their edges come out again */ const o1 = T.out - 0.2 + 0.28 * i, i1 = T.patch - 0.35 + 0.18 * i, go = T.anyp + 0.15 + 0.2 * i, o2 = T.wa - 0.35 + 0.22 * i, H = (z: number) => W.clone().lerp(G.D.P(at[i][0], at[i][1] + 6 * Math.sin(1.1 * t + 2 * i)), z).add(V(0, 0.4 * Math.sin(PI * z), 0)), z = t < o2 ? seg(t, o1, o1 + 1.2) : seg(t, o2, o2 + 1.2), show = t < o2 ? 1 - seg(t, i1 - 0.1, i1 + 0.4) : 1, c = H(z), r = at[i][2] * lerp(0.12, 1, z), ro = 0.10 * Math.sin(0.7 * t + i) + (1 - z) * 1.2, br = 1.2 * clamp(4 * z) * o * show, F = (a: number, b: number) => V(c.x + r * (a * Math.cos(ro) - b * Math.sin(ro)), c.y + r * (a * Math.sin(ro) + b * Math.cos(ro)), 0);
					if (!i) { ci.lay((x: number, q: THREE.Vector3) => q.copy(F(Math.sin(TAU * x * 0.99999), Math.cos(TAU * x * 0.99999)))); ci.at(t, 1, br); } else { const Q = i === 1 ? C3 : C4; ed[i - 1].forEach((l, j) => { const A = Q[j], B = Q[(j + 1) % Q.length]; l.lay(straight(F(A[0], A[1]), F(B[0], B[1]))); l.at(t, 1, br); }); }
					/* the patch: it stands there, goes in; and at the end it fills its own edge once more, one dimension more than a walk */ const inn = seg(t, go, go + 1.0), last = t > T.dim1 - 0.4, pk = last ? seg(t, T.dim1 - 0.3 + 0.12 * i, T.dim1 + 0.5 + 0.12 * i) : seg(t, i1, i1 + 0.6) * (1 - seg(t, go + 0.72, go + 1.0)), pc = last ? c : H(1 - inn), pr = last ? r : at[i][2] * lerp(1, 0.12, inn); fl[i].m.position.copy(pc); fl[i].m.scale.setScalar(pr); fl[i].m.rotation.z = last ? ro : 0.10 * Math.sin(0.7 * t + i) + 1.2 * inn; fl[i].u.k.value = pk * o; fl[i].u.t.value = t; fl[i].m.visible = pk * o > 0.003;
				}); });
		}
	},
	modulo: {
		a: T.sl - 0.35, b: T.slow - 0.35,
		async make(s) {
			const G = await onTour(s), g = G.D.g, CX = 1390, D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], md = s.word('modulo', { x: CX, y: 812, s: 108, c: GO, in: [T.mod - 0.1, 0.6] }), im = await who(s, 'gauss', { x: CX, y: 330, w: 420, in: [T.gauss - 0.1, 0.8], size: 50, out: T.days - 0.55 }), CY = 440, R = 1.16, c = G.D.P(CX, CY);
			const beads = D.map((_, i) => { const p = bead(V(c.x + R * Math.sin((TAU * i) / 7), c.y + R * Math.cos((TAU * i) / 7), 0), 'blue', 0.075, 9); g.add(p); return p; }), nm = D.map((d, i) => s.word(d, { x: CX + 181.5 * 1.54 * Math.sin((TAU * i) / 7), y: CY - 181.5 * 1.40 * Math.cos((TAU * i) / 7), s: 46, c: '#c3cbe8' })), rg = line(g, (x, q) => q.set(c.x + R * Math.sin(TAU * x), c.y + R * Math.cos(TAU * x), 0), 'blue', { width: 1.6, halo: 10, waves: 2, order: 8, depth: false }, 260), go = line(g, (x, q) => { const a = TAU * x; const z = R * (1 - 0.11 * Math.sin(PI * x)) - 0.13; return q.set(c.x + z * Math.sin(a), c.y + z * Math.cos(a), 0); }, 'gold', { width: 2.6, halo: 15, waves: 2, order: 10, depth: false }, 260), day = bead(V(), 'gold', 0.11, 11); day.children[0].renderOrder = 26; day.children[1].renderOrder = 27; g.add(day);
			/* the edge of a patch: it is there, and then it does not matter */ const c1 = c, pe = line(g, (x, q) => q.set(c1.x + 0.95 * Math.sin(TAU * x * 0.99999), c1.y + 0.95 * Math.cos(TAU * x * 0.99999), 0), 'rose', { width: 3.2, halo: 18, waves: 1.5, order: 10, depth: false }, 260), pf = new THREE.Mesh(new THREE.CircleGeometry(0.95, 120), new THREE.MeshBasicMaterial({ color: 0x4fb8b2, transparent: true, depthTest: false, depthWrite: false, opacity: 0 })); pf.position.copy(c1); pf.renderOrder = 8; g.add(pf);
			s.on((t) => {
				const o = seg(t, s.a + 0.4, s.a + 1.4) * (1 - seg(t, s.b - 0.6, s.b - 0.05)); G.at(t, { yl: [0, 0, 0, 0, 0, 0, win(t, T.gauss + 0.6, T.days, 0.4)], hush: o }); G.P.at(CX, 540, 780, 700, 0.90 * o); md.o = o; im.forEach((i) => (i.o = o));
				const k = seg(t, T.days - 0.3, T.days + 0.6) * (1 - seg(t, T.here - 0.7, T.here - 0.1)) * o, tr = seg(t, T.sev + 0.2, T.weeks - 0.2), ang = (TAU * 2) / 7; rg.at(t, seg(t, T.days - 0.3, T.days + 0.8), 0.8 * k); beads.forEach((b, i) => { const z = seg(t, T.days - 0.2 + 0.08 * i, T.days + 0.3 + 0.08 * i) * k; b.fade(z); b.scale.setScalar(Math.max(1e-3, z)); nm[i].o = z; nm[i].el.style.color = mixc('#c3cbe8', GO, i === 2 ? seg(t, T.sev, T.sev + 0.5) : 0); nm[i].k = i === 2 ? 1 + 0.15 * seg(t, T.sev, T.sev + 0.5) : 1; });
				/* seven days further it is the same day again */ go.mesh.rotation.z = 0; const zr = (x: number) => { const a = ang + TAU * x, z = R - 0.0 - 0.24 * Math.sin(PI * Math.min(1, Math.max(0, x))) ** 0.8; return V(c.x + z * Math.sin(a), c.y + z * Math.cos(a), 0); }; go.lay((x: number, q: THREE.Vector3) => q.copy(zr(x * Math.max(tr, 1e-3) * 0.9999))); go.at(t, tr > 0.004 ? 1 : 0, 1.15 * k); day.position.copy(zr(tr)); const dk = k * seg(t, T.sev - 0.2, T.sev + 0.3); day.fade(dk); day.scale.setScalar(Math.max(1e-3, dk));
				const e1 = seg(t, T.here - 0.2, T.here + 0.7) * o, e0 = 1 - 0.86 * seg(t, T.here + 1.6, s.b - 0.3); pe.at(t, seg(t, T.here - 0.1, T.here + 1.0), 1.2 * e1 * e0); (pf.material as THREE.MeshBasicMaterial).opacity = 0.42 * e1; pf.visible = e1 > 0.003;
			});
		}
	}
};
void [pillow, TRI, row, TE, RO];
