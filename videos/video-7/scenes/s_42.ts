// the two short words, and the slanted line
import { THREE, type Shot, seg, win, lerp, clamp, V, TAU, line, straight, pebble, who, row } from './kit';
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
		async make(s) { const G = await onTour(s); s.on((t) => { const a = seg(t, T.short + 0.1, T.short + 0.9), y = win(t, T.short + 1.0, s.b, 0.5); G.at(t, { own: [0, 0, 0, 0, 1, 0, 0, 1, 0], lit: [0, 0, 0, 0, 0.9 * a, 0, 0, 0.9 * a, 0], on: [0, 0, 0, 0, 0.13 * a, 0, 0, 0.13 * a, 0], yl: [0, 0, 0, 0, y, 0, 0, y, 0] }); }); }
	},
	kernel: {
		a: T.ker - 0.2, b: T.im - 0.35,
		async make(s) {
			const G = await onTour(s), g = G.D.g, CX = 1370, CY = 440, o9 = { width: 3, halo: 18, waves: 1.5, order: 9, depth: false }, kn = s.word('<span class="p-k">ker</span><span class="p-r">nel</span>', { x: CX, y: 812, s: 108, parts: { r: [T.ker + 0.8, 0.6], k: [T.ker + 0.2, 0.6] } }), zero = s.tex('0', { x: CX, y: CY, s: 300, c: GO });
			(kn.el.querySelector('.p-k') as HTMLElement).style.color = GO; const R = 1.25, c0 = G.D.P(CX, CY); /* a walk whose two ends move towards each other until it is closed */ const walk = line(g, () => {}, 'gold', o9, 420), A = pebble(V(), 'rose', 0.105, 10), B = pebble(V(), 'rose', 0.105, 10), me = pebble(V(), 'gold', 0.10, 11), in1 = line(g, () => {}, 'gold', o9, 300); g.add(A, B, me);
			const sh = (a: number, r = R) => { const q = r * (1 + 0.13 * Math.sin(2 * a + 0.7) + 0.09 * Math.sin(3 * a + 1.9)); return V(c0.x + 1.18 * q * Math.cos(a), c0.y + 0.92 * q * Math.sin(a), 0); };
			s.on((t) => {
				G.at(t); const o = seg(t, s.a + 0.4, s.a + 1.4) * (1 - seg(t, s.b - 0.7, s.b - 0.05)); G.P.at(CX, 540, 780, 680, 0.90 * o); kn.o = o; const w = s.px(V(X(4), 1.0, -0.2)), W = G.D.P(w[0], w[1]);
				/* put in: a closed walk goes in at the window, and nothing comes out */ const inn = seg(t, T.none - 1.9, T.none - 0.6), k1 = seg(t, T.put, T.put + 0.6) * (1 - seg(t, T.none - 0.95, T.none - 0.6)) * o, r1 = lerp(1, 0.13, inn), ce = c0.clone().lerp(W, inn).add(V(0, 0.5 * Math.sin(PI * inn), 0)); in1.lay((x: number, q: THREE.Vector3) => q.copy(sh(TAU * x + 0.4 * t)).sub(c0).multiplyScalar(r1).add(ce)); in1.at(t, 1, 1.2 * k1);
				zero.o = win(t, T.none - 0.35, T.pond - 0.75, 0.4, 0.4) * o; zero.k = 0.96 + 0.04 * Math.sin(1.6 * t);
				/* a walk: as long as it is open it has two ends */ const T0 = T.pond - 0.3, ks = seg(t, T0, T0 + 0.8) * o, cl = seg(t, T.pond + 0.7, T.back + 1.15), gap = lerp(1.5, 0, cl), a0 = -0.6 + gap / 2, a1 = -0.6 + TAU - gap / 2; walk.lay((x: number, q: THREE.Vector3) => q.copy(sh(lerp(a0, a1, x)))); walk.at(t, seg(t, T0, T0 + 1.3), 1.2 * ks); const ek = ks * (1 - seg(t, T.ends - 0.35, T.ends + 0.5)); A.position.copy(sh(a0)); B.position.copy(sh(a1)); for (const e of [A, B]) { e.fade(ek * seg(t, T0 + 0.9, T0 + 1.4)); e.scale.setScalar(Math.max(1e-3, seg(t, T0 + 0.9, T0 + 1.4) * (1 - seg(t, T.ends - 0.35, T.ends + 0.5)))); } const mk = ks * seg(t, T.ends + 0.1, T.ends + 0.7); me.position.copy(sh(-0.6 + 1.1 * (t - T.ends))); me.fade(mk); me.scale.setScalar(Math.max(1e-3, mk));
			});
			void [straight, zero, IV];
		}
	},
	image: {
		a: T.im - 0.35, b: T.sl - 0.35,
		async make(s) {
			const G = await onTour(s), g = G.D.g, CX = 560, im = s.word('<span class="p-k">im</span><span class="p-r">age</span>', { x: CX, y: 812, s: 108, parts: { r: [T.im + 0.75, 0.6], k: [T.im + 0.15, 0.6] } }); (im.el.querySelector('.p-k') as HTMLElement).style.color = GO;
			/* out of the window come the edges of all kinds of pieces */ const sh = [(u: number) => { const a = PI / 2 - TAU * u; return [Math.cos(a), Math.sin(a)]; }, poly([[-0.95, -0.7], [0.95, -0.7], [0, 0.98]]), poly([[-0.82, -0.82], [0.82, -0.82], [0.82, 0.82], [-0.82, 0.82]])], at = [[285, 440, 0.80], [596, 380, 0.74], [905, 440, 0.76]], L = sh.map((_, i) => line(g, () => {}, (['gold', 'gold', 'gold'] as any)[i], { width: 3, halo: 18, waves: 1.5, order: 9, depth: false }, i ? 240 : 200));
			s.on((t) => { G.at(t); const o = seg(t, s.a + 0.4, s.a + 1.4) * (1 - seg(t, s.b - 0.6, s.b - 0.05)); G.P.at(CX, 540, 760, 680, 0.90 * o); im.o = o; const w = s.px(V(X(7), 1.0, -0.2)), W = G.D.P(w[0], w[1]); L.forEach((l, i) => { const z = seg(t, T.out - 0.2 + 0.28 * i, T.out + 1.1 + 0.28 * i), c = W.clone().lerp(G.D.P(at[i][0], at[i][1] + 6 * Math.sin(1.1 * t + 2 * i)), z).add(V(0, 0.4 * Math.sin(PI * z), 0)), r = at[i][2] * lerp(0.12, 1, z), ro = 0.10 * Math.sin(0.7 * t + i) + (1 - z) * 1.2; l.lay((x: number, q: THREE.Vector3) => { const [a, b] = sh[i](x % 1); return q.set(c.x + r * (a * Math.cos(ro) - b * Math.sin(ro)), c.y + r * (a * Math.sin(ro) + b * Math.cos(ro)), 0); }); l.at(t, 1, 1.2 * clamp(4 * z) * o); }); });
		}
	},
	modulo: {
		a: T.sl - 0.35, b: T.you - 0.35,
		async make(s) {
			const G = await onTour(s), g = G.D.g, CX = 1390, D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], md = s.word('modulo', { x: CX, y: 812, s: 108, c: GO, in: [T.mod + 0.1, 0.6] }), im = await who(s, 'gauss', { x: CX, y: 330, w: 420, in: [T.gauss - 0.1, 0.8], size: 50, out: T.days - 0.55 }), CY = 440, R = 1.16, c = G.D.P(CX, CY);
			const beads = D.map((_, i) => { const p = pebble(V(c.x + R * Math.sin((TAU * i) / 7), c.y + R * Math.cos((TAU * i) / 7), 0), 'blue', 0.075, 9); g.add(p); return p; }), nm = D.map((d, i) => s.word(d, { x: CX + 181.5 * 1.54 * Math.sin((TAU * i) / 7), y: CY - 181.5 * 1.40 * Math.cos((TAU * i) / 7), s: 46, c: '#c3cbe8' })), rg = line(g, (x, q) => q.set(c.x + R * Math.sin(TAU * x), c.y + R * Math.cos(TAU * x), 0), 'blue', { width: 1.6, halo: 10, waves: 2, order: 8, depth: false }, 260), go = line(g, (x, q) => { const a = TAU * x; const z = R * (1 - 0.11 * Math.sin(PI * x)) - 0.13; return q.set(c.x + z * Math.sin(a), c.y + z * Math.cos(a), 0); }, 'gold', { width: 2.6, halo: 15, waves: 2, order: 10, depth: false }, 260), day = pebble(V(), 'gold', 0.11, 11); g.add(day);
			/* two walks and the piece between them */ const P0 = G.D.P(CX - 285, CY + 50), P1 = G.D.P(CX + 285, CY - 20), mid = (x: number, h: number, q: THREE.Vector3) => { const u = x; return q.set(lerp(P0.x, P1.x, u) + 0.10 * Math.sin(TAU * u) * h, lerp(P0.y, P1.y, u) + h * Math.sin(PI * u) * (1 + 0.16 * Math.sin(2.4 * PI * u)), 0); }, up = line(g, () => {}, 'gold', { width: 3.2, halo: 18, waves: 1.5, order: 10, depth: false }, 240), dn = line(g, () => {}, 'rose', { width: 3.2, halo: 18, waves: 1.5, order: 10, depth: false }, 240), ea = pebble(P0, 'ivory' as any, 0.085, 12), eb = pebble(P1, 'ivory' as any, 0.085, 12); g.add(ea, eb);
			const nU = 60, nV = 14, geo = new THREE.BufferGeometry(), pos = new Float32Array((nU + 1) * (nV + 1) * 3), idx: number[] = []; for (let i = 0; i < nU; i++) for (let j = 0; j < nV; j++) { const a = i * (nV + 1) + j; idx.push(a, a + nV + 1, a + 1, a + 1, a + nV + 1, a + nV + 2); } geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); const uv = new Float32Array((nU + 1) * (nV + 1) * 2); for (let i = 0; i <= nU; i++) for (let j = 0; j <= nV; j++) uv.set([i / nU, j / nV], 2 * (i * (nV + 1) + j)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const fu = { k: { value: 0 }, t: { value: 0 } }, fill = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: fu, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k,t; varying vec2 q; void main(){ vec3 a=vec3(.37,.84,.81),b=vec3(.55,.50,1.); float w=.5+.5*sin(6.283*(q.x*1.2+q.y*.35)-t*.9); vec3 c=mix(a,b,w); float e=pow(abs(2.*q.y-1.),3.); gl_FragColor=vec4(c*(.55+.5*e),(.30+.30*e)*k); }' })); fill.renderOrder = 8; g.add(fill); const v = V();
			s.on((t) => {
				G.at(t, { yl: [0, 0, 0, 0, 0, 0, win(t, T.gauss + 0.6, T.days, 0.4)] }); const o = seg(t, s.a + 0.4, s.a + 1.4) * (1 - seg(t, s.b - 0.6, s.b - 0.05)); G.P.at(CX, 540, 780, 700, 0.90 * o); md.o = o; im.forEach((i) => (i.o = o));
				const k = seg(t, T.days - 0.3, T.days + 0.6) * (1 - seg(t, T.walks - 0.7, T.walks - 0.1)) * o, tr = seg(t, T.sev + 0.2, T.walks - 1.1), ang = (TAU * 2) / 7; rg.at(t, seg(t, T.days - 0.3, T.days + 0.8), 0.8 * k); beads.forEach((b, i) => { const z = seg(t, T.days - 0.2 + 0.08 * i, T.days + 0.3 + 0.08 * i) * k; b.fade(z); b.scale.setScalar(Math.max(1e-3, z)); nm[i].o = z; nm[i].el.style.color = mixc('#c3cbe8', GO, i === 2 ? seg(t, T.sev, T.sev + 0.5) : 0); nm[i].k = i === 2 ? 1 + 0.15 * seg(t, T.sev, T.sev + 0.5) : 1; });
				/* seven days further it is the same day again */ go.mesh.rotation.z = 0; const zr = (x: number) => { const a = ang + TAU * x, z = R - 0.0 - 0.24 * Math.sin(PI * Math.min(1, Math.max(0, x))) ** 0.8; return V(c.x + z * Math.sin(a), c.y + z * Math.cos(a), 0); }; go.lay((x: number, q: THREE.Vector3) => q.copy(zr(x * Math.max(tr, 1e-3) * 0.9999))); go.at(t, tr > 0.004 ? 1 : 0, 1.15 * k); day.position.copy(zr(tr)); const dk = k * seg(t, T.sev - 0.2, T.sev + 0.3); day.fade(dk); day.scale.setScalar(Math.max(1e-3, dk));
				/* two walks count as one if the edge of a piece is all that they differ by */ const w = seg(t, T.walks - 0.3, T.walks + 0.5) * o, me = seg(t, T.dif2 + 1.2, s.b - 0.5), h1 = lerp(1.02, 0.12, me), h2 = lerp(-0.92, 0.02, me); up.lay((x: number, q: THREE.Vector3) => mid(x, h1, q)); dn.lay((x: number, q: THREE.Vector3) => mid(x, h2, q)); up.at(t, seg(t, T.walks - 0.2, T.walks + 1.0), 1.2 * w); dn.at(t, seg(t, T.walks + 0.2, T.walks + 1.4), 1.2 * w); for (const e of [ea, eb]) { e.fade(w); e.scale.setScalar(Math.max(1e-3, w)); }
				for (let i = 0; i <= nU; i++) for (let j = 0; j <= nV; j++) { mid(i / nU, lerp(h2, h1, j / nV), v); pos.set([v.x, v.y, 0], 3 * (i * (nV + 1) + j)); } geo.attributes.position.needsUpdate = true; fu.t.value = t; fu.k.value = 0.9 * seg(t, T.dif2 - 0.1, T.dif2 + 0.8) * o; fill.visible = fu.k.value > 0.003;
			});
		}
	}
};
function poly(P: number[][]) { const L = P.map((p, i) => Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1])), S = L.reduce((a, b) => a + b, 0); return (u: number) => { let x = u * S, i = 0; while (i < P.length - 1 && x > L[i]) x -= L[i++]; const a = P[i], b = P[(i + 1) % P.length], z = Math.min(1, x / L[i]); return [lerp(a[0], b[0], z), lerp(a[1], b[1], z)]; }; }
void [pillow, TRI, row, TE, RO];
