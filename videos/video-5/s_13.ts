// what we know now, the ruler in the bag, what comes next, and the ring that asks a new question
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, Wire, Panels, Beads, by, chain, line, straight, pebble, rnd, who, cornerMark, GO, TE, VI, RO, TAU } from './kit5';
import { Bag, ruler, brush } from './bag';
import { packed } from './s_01b';
import { needle } from './rod';
import { page } from './paper';
import { sheet } from '../v3/kit3';
import RING from './ring.json';
const w = words('end');
export const shots: Record<string, Shot> = {
	// the recipe, in the order in which it is said, and the three places where it works
	recap: {
		a: w('so how far is it') - 0.4, b: w("and that's why a ruler") - 0.35,
		async make(s) {
			const su = w('subtract the addresses'), sq = w('square the differences'), ad = w('add them up'), ro = w('and take the root'), bi = w('for a bird'), ne = w('for a needle'), po = w('and for two portraits'), DD = 13.6, h = (2 * Math.tan((12 * Math.PI) / 180) * DD) / 1080, at = (x: number, y: number) => V((x - 960) * h, (540 - y) * h, 0), X = [400, 960, 1520], Y = 730;
			const t = (i: string, c: string, j: number) => `\\p{b${j}}{(}\\p{m${j}}{\\textcolor{${c}}{a_${i}-b_${i}}}\\p{b${j}}{)}^{\\p{q}{2}}`, body = `${t('1', GO, 1)}\\p{pl}{{}+{}}${t('2', TE, 2)}\\p{pl}{{}+{}}${t('3', RO, 3)}\\p{pl}{{}+\\dots}`, parts: any = { q: [sq + 0.1, 0.5], pl: [ad + 0.05, 0.5] }; [1, 2, 3].forEach((j) => { parts[`m${j}`] = [su - 0.15 + 0.22 * (j - 1), 0.5]; parts[`b${j}`] = [sq - 0.2, 0.45]; });
			s.tex(`\\textcolor{transparent}{\\sqrt{\\textcolor{white}{${body}}}}`, { x: 960, y: 240, s: 86, in: [su - 0.2, 0.1], parts }); s.tex(`\\sqrt{\\phantom{${body.replace(/\\p\{\w+\}/g, '')}}}`, { x: 960, y: 240, s: 86, in: [ro + 0.1, 0.8] }); const pa = pebble(V(), 'gold', 0.085, 8), pb = pebble(V(), 'teal', 0.085, 8), D0 = line(s, () => {}, 'violet', { width: 2.4, halo: 15, order: 3 }, 60); s.add(pa, pb); const la = s.tex('a', { x: 0, y: 0, s: 60, c: GO, in: s.a + 0.6, out: [bi - 0.5, 0.5] }), lb = s.tex('b', { x: 0, y: 0, s: 60, c: TE, in: s.a + 0.8, out: [bi - 0.5, 0.5] });
			/* the bird over the city */ const u0 = 0.50, C0 = at(X[0], Y), c = (x: number, y: number) => V(C0.x + (x - 2) * u0, C0.y + (y - 1.5) * u0, 0), grid = new Wire([...Array.from({ length: 5 }, (_, i) => [c(i, 0), c(i, 3)]).flat(), ...Array.from({ length: 4 }, (_, i) => [c(0, i), c(4, i)]).flat()], Array.from({ length: 9 }, (_, i) => [2 * i, 2 * i + 1] as [number, number]), { width: 0.8, halo: 4, tint: 'blue', order: 1 }), fl = line(s, straight(c(0, 0), c(4, 3)), 'gold', { width: 2.4, halo: 14, order: 3.1 }, 40), e0 = pebble(c(0, 0), 'gold', 0.06, 7), e1 = pebble(c(4, 3), 'teal', 0.06, 7); s.add(grid.mesh, e0, e1); const { Bird } = await import('./city'), B = new Bird(s, 0.62), v = V();
			/* the needle in its box */ const u = 0.36, K = s.add(new THREE.Group()), q = (a: number, b: number, d: number) => V((a - 1.5) * u, (d - 3) * u, (1 - b) * u), W = new Wire([q(0, 0, 0), q(3, 0, 0), q(3, 2, 0), q(0, 2, 0), q(0, 0, 6), q(3, 0, 6), q(3, 2, 6), q(0, 2, 6)], [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], { width: 1.8, halo: 11, tint: 'blue', order: 3 }), N = needle(7 * u, 0.024, 0.22); K.add(W.mesh, N.g); K.position.copy(at(X[1], Y)); N.g.quaternion.setFromUnitVectors(V(0, 1, 0), q(3, 0, 6).sub(q(0, 2, 0)).normalize());
			await who(s, 'descartes', { x: X[2] - 160, y: Y - 30, w: 260, size: 31, in: po - 0.1 }); await who(s, 'leibniz', { x: X[2] + 160, y: Y - 30, w: 260, size: 31, in: po + 0.15 });
			s.on((t) => {
				s.orbit(0, 0, DD); const k = seg(t, s.a, s.a + 0.8), go = 1 - seg(t, bi - 0.6, bi - 0.05), A = V(-1.9, -0.75), Bp = V(1.9, 0.05); pa.position.copy(A); pb.position.copy(Bp); for (const [p, z] of [[pa, k * go], [pb, seg(t, s.a + 0.2, s.a + 1.0) * go]] as const) { p.fade(z); p.scale.setScalar(Math.max(1e-3, z) * (1 + 0.07 * Math.sin(2.4 * t))); } D0.lay(straight(A, Bp)); D0.at(t, seg(t, s.a + 0.7, s.a + 1.9), 1.1 * go); D0.mesh.visible = go > 0.003 && t > s.a + 0.7; by(s, la, A, -52, 6); by(s, lb, Bp, 52, -6);
				const a = seg(t, bi - 0.2, bi + 0.6), x = (t - bi + 0.1) / 1.9; grid.at(t, 0.5 * a); e0.fade(a); e1.fade(a); fl.at(t, clamp(x), 1.1 * a * clamp(x * 9)); fl.mesh.visible = x > 0; B.g.position.copy(c(0, 0)).lerp(c(4, 3), x).add(v.set(0, 0, 0.3)); B.g.rotation.set(0.25, 0, Math.atan2(3, 4)); B.at(1.6 * (t - s.a), 1, win(t, bi - 0.1, bi + 2.3, 0.3, 0.5));
				const b = seg(t, ne - 0.2, ne + 0.6); K.rotation.set(0.24, 0.42 + 0.07 * (t - s.a), 0); W.at(t, 0.95 * b); N.fade(seg(t, ne + 0.1, ne + 0.9)); N.lamp(t, 0.12);
			});
		}
	},
	// the ruler goes into its groove
	rule: {
		a: w("and that's why a ruler") - 0.4, b: w('distances tell you') - 0.35, make: (s) => bagShot(s, w('belongs in the bag') - 1.3)
	},
	// who is next to whom, and a shape comes out of it
	shape: {
		a: w('distances tell you') - 0.4, b: w('the bag is almost full') - 0.35,
		make(s) {
			const nx = w("who's next to whom"), ou = w('and out of that'), P = RING.P as [number, number][], n = P.length, u = 0.80, B = new Beads(n, 0.066, 'gold', 'gold').add(s), E: [number, number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) / 2; if (d < RING.h1[0][0] + 0.06) E.push([i, j, d]); } const W = new Wire(P.map((p) => V(p[0] * u, p[1] * u)), E.map(([i, j]) => [i, j] as [number, number]), { width: 1.9, halo: 12, tint: E.map((_, k) => (['ice', 'teal', 'violet'] as const)[k % 3]), order: 2 }); s.add(W.mesh);
			/* all triangles of three neighbours, as thin glass */ const has = new Set(E.map(([i, j]) => `${i},${j}`)), T: number[][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) if (has.has(`${i},${j}`) && has.has(`${j},${k}`) && has.has(`${i},${k}`)) T.push([i, j, k]); const G = new Panels(T, { op: 0.42, ed: 0.10, order: 1, write: false }); s.add(G.m); G.put(P.map((p) => V(p[0] * u, p[1] * u, -0.02))); const R = chain((RING as any).main.map((i: number) => V(P[i][0] * u, P[i][1] * u, 0.05)), true, { width: 3.4, halo: 20, tint: 'gold', order: 4 }); s.add(R.mesh);
			s.on((t) => { s.orbit(lerp(-10, 9, seg(t, s.a - 2, s.b + 2)), lerp(9, 2, seg(t, s.a - 1, s.b)), 13.6, [0, 0, 0]); for (let i = 0; i < n; i++) B.set(i, V(P[i][0] * u, P[i][1] * u, 0.05), seg(t, s.a + 0.03 * i, s.a + 0.6 + 0.03 * i), 0, 1 + 0.13 * Math.sin(2 * t + 2 * i)); const r = lerp(0.28, RING.h1[0][0] + 0.06, clamp((t - nx + 0.4) / (ou + 0.2 - nx + 0.4))); E.forEach(([, , d], i) => (W.k[i] = clamp((r - d) / 0.05))); W.set(); W.at(t, 0.95); G.u.uTime.value = t; G.fade(seg(t, ou - 0.2, ou + 1.0)); R.trace(t, seg(t, ou + 0.3, ou + 1.7), 1.2); R.mesh.visible = t > ou + 0.3; });
		}
	},
	full: { a: w('the bag is almost full') - 0.4, b: w("then we'll learn") - 0.35, make: (s) => bagShot(s, -99) },
	// a page of mathematics, read by a light
	page: {
		a: w("then we'll learn") - 0.4, b: w('and after that') - 0.35,
		async make(s) { const M = await page('maths'); s.add(M); const L: [number, number, number, number][] = [[190, 104, 896, 26], [233, 104, 470, 26], [288, 140, 800, 26], [332, 140, 430, 26], [288, 140, 800, 26], [375, 140, 560, 26]]; s.on((t) => { const k = seg(t, s.a, s.a + 0.7), q = clamp((t - s.a - 0.2) / (s.b - s.a - 0.2)) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(q)), g = seg(q - i, 0.5, 1), a = L[i], b = L[i + 1]; s.orbit(lerp(-9, -2, seg(t, s.a - 1, s.b + 1)), lerp(5, 2, seg(t, s.a, s.b)), lerp(11.4, 10.4, seg(t, s.a - 0.5, s.b + 0.5)), [0, 0, 0]); M.fade(k); M.read(lerp(a[1], b[1], g), lerp(a[2], b[2], g), lerp(a[0], b[0], g), lerp(a[3], b[3], g), k); M.u.all.value = 0.35; }); }
	},
	// the first four building blocks: a point, a line, a triangle, a solid
	build: {
		a: w('and after that') - 0.4, b: w('everything from today') - 0.35,
		make(s) {
			const st = w('and we start to'), X = [-3.75, -1.55, 0.95, 3.75], g = Math.sqrt(3), ti = [w('after that the review'), w('the review is over'), st, w('to build')], T4 = [V(1, 0, -1 / Math.SQRT2), V(-1, 0, -1 / Math.SQRT2), V(0, 1, 1 / Math.SQRT2), V(0, -1, 1 / Math.SQRT2)], q0 = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 1 / Math.SQRT2).normalize(), V(0, -1, 0)); void q0;
			const S: { P: THREE.Vector3[]; E: [number, number][]; F: number[][] }[] = [{ P: [V()], E: [], F: [] }, { P: [V(-0.75), V(0.75)], E: [[0, 1]], F: [] }, { P: [V(-0.95, -0.55), V(0.95, -0.55), V(0, 0.95 * g - 0.55)], E: [[0, 1], [1, 2], [2, 0]], F: [[0, 1, 2]] }, { P: T4.map((p) => { const b = V(0, 1, 1 / Math.SQRT2).normalize(); return p.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(b, V(0, 1, 0))).multiplyScalar(0.98); }), E: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], F: [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]] }];
			const O = S.map((o, i) => { const g = s.add(new THREE.Group()); g.position.set(X[i], -0.05, 0); const B = new Beads(o.P.length, 0.115, 'gold', 'gold').add(g), W = o.E.length ? new Wire(o.P, o.E, { width: 2.4, halo: 15, order: 3, depth: false }) : null, F = o.F.length ? [new Panels(o.F, { op: 0.75, ed: 0.18, order: 1, write: false })] : []; if (W) g.add(W.mesh); F.forEach((f) => { g.add(f.m); f.put(o.P); }); return { g, B, W, F, o }; });
			s.on((t) => { s.orbit(lerp(-6, 6, seg(t, s.a - 1, s.b + 1)), 7, 13.6, [0, 0, 0]); O.forEach(({ g, B, W, F, o }, i) => { const t0 = ti[i] - 0.35, k = seg(t, t0, t0 + 0.5); g.rotation.y = i === 3 ? 0.5 + 0.45 * (t - s.a) : i === 2 ? 0.35 * Math.sin(0.6 * (t - s.a)) : 0; o.P.forEach((p, j) => B.set(j, p, seg(t, t0 + 0.07 * j, t0 + 0.45 + 0.07 * j), 0, 1 + 0.06 * Math.sin(2 * t + j))); if (W) { W.p1.fill(seg(t, t0 + 0.25, t0 + 0.9)); W.set(); W.at(t, t > t0 + 0.25 ? 1 : 0); } F.forEach((f) => { f.u.uTime.value = t; f.fade(seg(t, t0 + 0.6, t0 + 1.2)); }); void k; }); });
		}
	},
	// what the book lets you do yourself
	book: {
		a: w('everything from today') - 0.4, b: w('and the last piece') - 0.35,
		async make(s) { const L = new THREE.TextureLoader(), C = await Promise.all(['pour', 'slide', 'grow'].map(async (n) => { const x = await L.loadAsync(`/v5/n_${n}.jpg`); x.colorSpace = THREE.NoColorSpace; x.anisotropy = 8; return sheet(x, 3.08); })), at = [w('for you to pour'), w('and slide'), w('and grow')]; C.forEach((m) => s.add(m)); s.on((t) => { s.orbit(-1.6 + 0.5 * (t - s.a), 1.5, 14); C.forEach((m, i) => { const l = win(t, at[i] - 0.05, at[i] + 1.1, 0.5, 0.9); m.renderOrder = 1 + l; m.rotation.y = 0.05 * Math.sin(0.7 * t + 1.3 * i); m.position.set((i - 1) * 3.3, 0.15 + 0.04 * Math.sin(0.9 * t + 2 * i), 0.85 * l); m.k(seg(t, s.a + 0.15 * i, s.a + 0.15 * i + 0.9)); }); }); }
	},
	// once around: the distance is zero, and nothing tells how often. Only the feet know
	last: {
		a: w('and the last piece') - 0.4, b: w("i'd ask my feet", true) + 5.4,
		make(s) {
			const yo = w('you walk around it'), ba = w("and you're back"), stt = w('where you started', true), di = w('the distance is zero'), nv = w("as if you'd never left"), ho = w('so how could anyone'), fe = w("i'd ask my feet"), R = 2.35, NF = 17, G = s.add(new THREE.Group()), P = (a: number, o = V(), r = R) => o.set(r * Math.sin(a), 0, r * Math.cos(a)), ring = line(G, (x, o) => P(TAU * x, o), 'gold', { width: 2.6, halo: 17, waves: 2, order: 2 }, 260), st = pebble(V(), 'teal', 0.075, 5), D = line(G, () => {}, 'violet', { width: 2.4, halo: 15, order: 3 }, 60);
			/* footprints: a heel, a ball and five toes, left and right in turn */ const M = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, uniforms: { uTime: { value: 0 }, w: { value: 0 } }, vertexShader: 'attribute vec3 kh; varying vec3 K; varying vec2 q; void main(){ K=kh; q=(uv-.5)*2.; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: `uniform float uTime,w; varying vec3 K; varying vec2 q; float el(vec2 p,vec2 r){ float k=max(length(p/r),1e-3), L=max(length(p),1e-3); return L-L/k; } float sm(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
				void main(){ if(K.x<.003) discard; vec2 p=vec2(q.x*K.y,q.y); /* the big toe is on the inner side: x<0 here */ float d=el(p-vec2(.015,-.60),vec2(.150,.175)); d=sm(d,el(p-vec2(.075,-.22),vec2(.105,.33)),.16); d=sm(d,el(p-vec2(-.005,.20),vec2(.235,.200)),.16); float t=9.; for(int i=0;i<5;i++){ float f=float(i), z=w*.045*sin(uTime*11.+f*1.15); vec2 c=vec2(-.175+f*.098, .585-.010*f-.0115*f*f+z); vec2 r=i==0?vec2(.075,.100):vec2(.047-.003*f,.066-.005*f); t=min(t,el(p-c,r)); } d=min(d,t); float e=fwidth(q.x)*1.2, in_=1.-smoothstep(-e,e,d), gl=exp(-max(d,0.)/.07)*(1.-smoothstep(.12,.24,max(d,0.))); vec3 c=mix(vec3(1.,.80,.45),vec3(1.,.45,.55),K.z); vec3 C=c*(in_*(.62+.30*exp(min(d,0.)/.05))+gl*(.16+.30*K.z)); gl_FragColor=vec4(min(C*K.x,vec3(1.)),1.); }` }), NF + 1), A = new THREE.InstancedBufferAttribute(new Float32Array(3 * (NF + 1)), 3); M.geometry.setAttribute('kh', A); M.frustumCulled = false; M.renderOrder = 4; G.add(M);
			const Q = new THREE.Matrix4(), qt = new THREE.Quaternion(), one = V(1, 1, 1), v = V(), put = (i: number, a: number, side: number, k: number, hot: number) => { P(a, v, R + side * 0.155); qt.setFromAxisAngle(V(0, 1, 0), a + Math.PI / 2 + Math.PI); Q.compose(v, qt, one); M.setMatrixAt(i, Q); A.setXYZ(i, k, side, hot); };
			/* steps: number i is set down at time T(i); the last two stand at the start again */ const t0 = yo - 0.75, t1 = stt - 0.1, T = (i: number) => lerp(t0, t1, i / NF), an = (t: number) => TAU * clamp((t - t0) / (t1 - t0)), num = s.live((t) => (t > t1 ? 'd=0' : `d=${(2 * Math.abs(Math.sin(an(t) / 2))).toFixed(2)}`), { x: 1478, y: 520, a: 'l', s: 104, in: [t0 + 0.9, 0.6], out: [fe - 0.9, 0.8] }); cornerMark(s, s.b - 5.4);
			s.on((t) => {
				const out = 1 - seg(t, s.b - 1.3, s.b - 0.1), k = seg(t, s.a, s.a + 0.9) * out, cl = seg(t, ho + 0.3, fe - 0.1); s.orbit(lerp(-16, 8, seg(t, s.a - 1, s.b)), lerp(48, 44, seg(t, s.a, s.b)), lerp(11.6, 7.6, cl), [lerp(0, 0.1, cl), 0, lerp(0, 1.55, cl)], [lerp(-215, 0, seg(t, fe - 0.3, fe + 2.6)), 0]); ring.at(t, seg(t, s.a + 0.1, s.a + 1.6), 0.95 * k); P(0, st.position); st.fade(k * seg(t, t0 - 0.5, t0)); const a = an(t); D.lay(straight(P(0), P(a))); const kd = k * seg(t, t0 + 0.4, t0 + 0.9) * (1 - seg(t, t1 - 0.1, t1 + 0.2)); D.at(t, 1, 1.1 * kd); D.mesh.visible = kd > 0.003; num.o = k;
				/* the prints of the way fade, as if nobody had ever left; the two feet at the start stay */ const gone = seg(t, nv - 0.3, nv + 1.4), hot = win(t, fe + 0.1, fe + 2.6, 0.5, 0.9) * (0.75 + 0.25 * Math.sin(5 * t)); (M.material as any).uniforms.uTime.value = t; (M.material as any).uniforms.w.value = win(t, fe + 0.3, fe + 2.2, 0.25, 0.5);
				for (let i = 0; i <= NF; i++) { const side = i % 2 ? 1 : -1, ang = i >= NF - 1 ? TAU : (TAU * (i + 1)) / NF, on = seg(t, T(i) - 0.04, T(i) + 0.10), fr = Math.exp(-Math.max(0, t - T(i)) / 0.5); put(i, ang, side, on * k * (i >= NF - 1 ? 1 : (0.42 + 0.58 * fr) * (1 - gone)), i >= NF - 1 ? hot : 0); } M.instanceMatrix.needsUpdate = A.needsUpdate = true; void ba; void di;
			});
		}
	}
};
/** the suitcase with everything in it; at time tr the ruler comes and lies down in its groove. What is still missing is the round piece */
function bagShot(s: any, tr: number) {
	const B = new Bag(s), I = packed(B, s, { ins: [0, 1, 2, 3].map(() => s.a - 0.6) }), T = brush(), L = ruler(); B.inn.add(T); T.position.set(0, 0.13, 0.12); T.rotation.set(0, 0.12, 0); T.scale.setScalar(1.12); B.g.add(L); const v = V();
	s.on((t: number) => {
		const k = seg(t, s.a, s.a + 0.7), z = seg(t, tr, tr + 1.7), en = tr < 0 ? s.a - 6 : s.a; s.orbit(lerp(-11, 9, seg(t, en - 1, en + 9)), 35.5, tr < 0 ? lerp(11.9, 11.3, seg(t, s.a, s.b + 0.6)) : 11.9, tr < 0 ? [lerp(0, 0.35, seg(t, s.a, s.b)), 0.95, -0.5] : [0, 0.95, -0.5], [0, 14]); const pu = 0.75 + 0.25 * Math.sin(3 * t); B.at(t, k, 1, (1 - z) * pu, tr < 0 ? 1.25 * pu : 0.45 * pu); B.g.updateMatrixWorld(true);
		I.forEach((q, i) => { q.g.position.copy(q.home); q.g.position.y += 0.018 * Math.sin(1.3 * t + 1.7 * i); q.g.rotation.set(-0.34, 0, 0); q.g.fade(k); q.g.u.uTime.value = t; B.light(i, q.g.position, q.c, 0.55 * k); by(s, q.lab, q.g.localToWorld(v.set(0, 0, 0.1))); }); T.fade(k);
		L.position.set(lerp(-3.2, Bag.P.rul.x, z), Bag.P.rul.y - 0.045 + 1.25 * (1 - z) ** 1.6, lerp(1.6, Bag.P.rul.z, z)); L.rotation.set(0, lerp(0.7, 0, z), lerp(0.25, 0, z)); L.fade(t, tr < 0 ? k : seg(t, tr - 0.05, tr + 0.45)); B.light(4, L.position, 'gold', 0.5 * k * z);
	});
}
void key; void VI; void rnd;
