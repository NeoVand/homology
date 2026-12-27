// the answer, and the door to the next video
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { V, NumberLine, arch, pane, facets, stone, toned, dart, pebble, pin } from './parts';
import { Thread } from '../v1/thread';
import { ring, onTorus } from '../v1/kit';
import { cornerMark } from '../v1/ergo';
import type { PaletteName } from '$lib/three/materials';
const w = words('close');
/** a picture of the day as a card with a fine edge */
function sheet(T: THREE.Texture, W: number) { const u = { t: { value: T }, k: { value: 0 } }, m: any = new THREE.Mesh(new THREE.PlaneGeometry(W, (W * 9) / 16), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 q; void main(){ vec2 d=min(q,1.-q)*vec2(16.,9.),z=max(.7-d,0.); float r=length(z),a=1.-smoothstep(.64,.72,r),e=max(1.-smoothstep(.03,.1,min(d.x,d.y)),smoothstep(.56,.64,r))*a; vec3 c=texture2D(t,q).rgb*1.15; gl_FragColor=vec4(mix(c,vec3(.42,.52,.78),.5*e),a*k); }' })); m.k = (x: number) => { u.k.value = x; m.visible = x > 0.003; }; return m as THREE.Mesh & { k: (x: number) => void }; }
export const shots: Record<string, Shot> = {
	// 30 · a zero, and for every number a mirror image that cancels it
	answer: {
		a: w('so what does it take') - 0.6, b: w('the turns of a triangle') - 0.45,
		make(s) {
			const nn = w("with things that aren't"), z = w('a zero and'), im = w('for every number'), ca = w('that cancels it'), u = 1.05, Y = 0.1, L = new NumberLine(s, { from: -5, to: 5, u, size: 56 }), P = pane(1.9, 2.5); s.add(P); P.rotation.y = Math.PI / 2; P.position.set(0, 1.25, 0);
			const A = [1, 2, 3, 4].flatMap((n) => [1, -1].map((q) => { const c: PaletteName = q > 0 ? 'gold' : 'violet', th = toned(new Thread(90, { width: 1.7, halo: 13, waves: 0.7 }), c), f = arch(q * n * u, 0, 0.3 + 0.36 * n, Y, 0.02), p = pebble(V(), c, 0.085, 7); th.lay(f); s.add(th.mesh); s.add(p); return { n, th, f, p, t0: ca - 1.5 + 0.3 * (n - 1) }; }));
			s.tex('\\cyc{n}+({\\color{#a493ff}-n})=0', { x: 960, y: 930, s: 112, in: ca - 0.2, out: nn - 0.2 });
			s.on((t) => { s.orbit(-15 + 0.35 * (t - s.a), 14, 14, [0, 0, 0], [0, 60]); P.u.uTime.value = t; P.u.k.value = seg(t, im - 0.4, im + 0.8); A.forEach(({ n, th, f, p, t0 }) => { const g = seg(t, t0, t0 + 1.1); th.at(t, g, 1.1); f(g, p.position); p.visible = t > im + 0.5 + 0.15 * n && g < 0.995; p.scale.setScalar(Math.min(1, seg(t, im + 0.5 + 0.15 * n, im + 1 + 0.15 * n) + 0.001)); });
				const o = (n: number) => (n >= 0 ? 1 : seg(t, im - 0.2 + 0.14 * -n, im + 0.5 + 0.14 * -n)); L.place(t, { named: () => 1 - seg(t, nn, nn + 1), shown: o, from: lerp(0, -5.8, seg(t, im - 0.3, im + 1)), lit: (n) => (n === 0 ? 0.95 * seg(t, z - 0.1, z + 0.4) : 0) }); });
		}
	},
	// 31 · turns and loops have mirror images too
	again: {
		a: w('the turns of a triangle') - 0.65, b: w('all the pictures from today') - 0.1,
		make(s) {
			const tr = w('the turns of a triangle'), lo = w('the loops on a surface'), P = pane(3.6, 5.0), X = 2.75, y1 = 1.3, y2 = -1.35; s.add(P); P.rotation.y = Math.PI / 2; const G = [1, -1].map((q) => { const g = new THREE.Group(), c: PaletteName = q > 0 ? 'gold' : 'violet', R = 0.86, T = [0, 1, 2].map((k) => V(R * Math.cos(Math.PI / 2 + (q * k * TAU) / 3), R * Math.sin(Math.PI / 2 + (q * k * TAU) / 3), 0)), f = facets(T, { ed: 0.13 }), th = toned(new Thread(120, { width: 1.8, halo: 13, waves: 0.8 }), c), a0 = Math.PI / 2 - q * 1.0, sw = q * 1.62 * Math.PI, r = 1.16; th.lay((x, o) => o.set(r * Math.cos(a0 + sw * x), r * Math.sin(a0 + sw * x), 0)); const e = a0 + sw, d = dart(V(r * Math.cos(e), r * Math.sin(e), 0), V(-q * Math.sin(e), q * Math.cos(e), 0), V(0, 0, 1), c, 0.26), dot = pebble(T[0].clone().multiplyScalar(0.72).setZ(0.02), c, 0.07, 5), I = new THREE.Group(); I.add(f, dot); g.add(I, th.mesh, d); s.add(g);
				const K = new THREE.Group(), tor = ring(0.92, 0.4, { grid: [28, 12], gridStrength: 0.14, wobble: false }), lp = toned(new Thread(160, { width: 2.0, halo: 13, waves: 1 }), c), Q = onTorus(0.92, 0.4, 0.015), z = (x: number, o: THREE.Vector3) => Q(0.75 - q * x, 0.2, o); lp.lay(z); const h = V(), h2 = V(); Q(0.25 - q * 0.03, 0.2, h); Q(0.25 - q * 0.045, 0.2, h2); const ld = dart(h, h2.clone().sub(h), V(0, 0.95, 0.31), c, 0.24); K.add(tor, lp.mesh, ld); s.add(K); return { q, g, I, th, d, f, dot, K, tor, lp, ld }; });
			s.on((t) => { P.u.uTime.value = t; P.u.k.value = seg(t, s.a, s.a + 1); s.orbit(9 - 0.5 * (t - s.a), 5, 14.4); G.forEach(({ q, g, I, th, d, f, dot, K, tor, lp, ld }) => { const o = seg(t, tr - 0.35, tr + 0.4), v = seg(t, lo - 0.5, lo + 0.4), go = seg(t, tr + 0.3, tr + 1.8); g.position.set(q * X, y1, 0); f.u.k.value = o; dot.visible = o > 0.5; I.rotation.z = (q * go * TAU) / 3; th.at(t, go, 1.2); (d.material as any).opacity = seg(go, 0.85, 1); K.position.set(q * X, y2, 0); K.rotation.set(0.5, 0, 0); tor.traverse((m: any) => { if (m.material?.uniforms?.uFade) m.material.uniforms.uFade.value = v; }); tor.visible = v > 0.003; const l = seg(t, lo + 0.3, lo + 1.7); lp.at(t, l, 1.2); (ld.material as any).opacity = seg(l, 0.3, 0.5); }); });
		}
	},
	// 32 · the pictures of the day, in the book
	book: {
		a: w('all the pictures from today') - 0.4, b: w('the link is below', true) + 0.9,
		async make(s) {
			const N = ['integers', 'closed', 'half', 'boxes', 'cube', 'strips'], L = new THREE.TextureLoader(), C = await Promise.all(N.map(async (n) => { const T = await L.loadAsync(`/v2/${n}.jpg`); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 8; T.generateMipmaps = true; return sheet(T, 3.05); })); C.forEach((m) => s.add(m));
			s.on((t) => { s.orbit(-6 + 0.8 * (t - s.a), 3, 14.2); C.forEach((m, i) => { m.position.set(((i % 3) - 1) * 3.32, i < 3 ? 1.0 : -1.0, 0); m.k(seg(t, s.a + 0.12 * i, s.a + 0.12 * i + 0.9)); }); });
		}
	},
	// 33 · a week is a ring: a hundred steps from Tuesday
	week: {
		a: w('next time a question') - 0.5, b: w('on our fingers', true) + 5.2,
		make(s) {
			const tu = w('if today is tuesday'), hu = w('in a hundred days'), D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], R = 2.35, G = new THREE.Group(); s.add(G); const at = (k: number, y = 0) => V(R * Math.sin(((k - 1) * TAU) / 7), y, R * Math.cos(((k - 1) * TAU) / 7)), S = D.map((n, k) => { const q = stone(0.56, { hue: k === 1 ? 0.02 : 0.3 }); q.position.copy(at(k)); G.add(q); return { k, q, it: s.word(n, { x: 0, y: 0, s: 50, in: s.a + 0.3 + 0.1 * k }) }; }), ringT = new Thread(200, { width: 1.1, halo: 9 }); ringT.lay((x, o) => o.set(R * Math.sin(x * TAU), 0, R * Math.cos(x * TAU))); G.add(ringT.mesh);
			const cnt = s.tex('100', { x: 0, y: 0, s: 150, c: 'var(--gold)', in: hu }), M = cornerMark(s, s.b - 5.4) as any;
			s.on((t) => { s.orbit(0, 31, 14, [0, 0.1, 0], [0, 10]); const n = key(t, [[hu + 0.2, 0], [s.b - 0.6, 16]]); S.forEach(({ k, q, it }) => { const d = Math.abs((((1 + n) % 7) - k + 10.5) % 7 - 3.5); q.set(seg(t, s.a, s.a + 0.8), Math.max(k === 1 ? seg(t, tu, tu + 0.5) * (1 - seg(t, hu, hu + 0.6)) : 0, t > hu ? clamp(1.15 - 1.5 * d) : 0)); pin(s, it, q, V(0, 0.05, 0.1)); }); ringT.at(t, seg(t, s.a, s.a + 1.2), 0.7); const p = s.px(V(0, 0.25, 0)); cnt.q.x = p[0]; cnt.q.y = p[1]; if (typeof M === 'function') M(t); });
		}
	}
};
void win;
