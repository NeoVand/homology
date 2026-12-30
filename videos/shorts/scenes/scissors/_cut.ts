// the largest number that goes into both: rods, Euclid, a sheet that is cut into squares, and a thread around a torus
import { THREE, type Shot, words, seg, win, lerp, key, clamp, TAU } from '../v1/eng';
import { who } from '../v1/who';
import { ring, onTorus, Rope } from '../v1/kit';
import { block } from '../v2/parts';
import { V, pin, line, straight, cube } from '../v3/kit3';
import { solid, cubeP, cubeF } from '../v2/solid';
import { setGlassFade, type PaletteName } from '$lib/three/materials';
import { Thread } from '../v1/thread';
const w = words('euclid');
/** a piece of a sheet: its bright rim can be switched off on each of its four sides (+x −x +z −z), so that pieces that belong together look like one */
export function piece(a: number, h: number, d: number, c: THREE.Vector3, S: THREE.Vector3, o: any = {}) {
	const b = block(a + 0.004, h, d + 0.004, { r: 0.0006, edge: 0.13, op: 0.92, ...o }), off = { value: new THREE.Vector4(9, 9, 9, 9) }, wall = { value: new THREE.Vector4(0, 0, 0, 0) } /* a side that lies against a neighbour is not drawn at all, not even its tiny round edge: else it flickers through the seam */; b.traverse((m: any) => { const M = m.material; if (!M) return; const D = 'if((a.x>.0003&&(O.x>0.?wall.x:wall.y)<.5)||(a.z>.0003&&(O.z>0.?wall.z:wall.w)<.5)) discard;'; if (!M.uniforms?.H) { M.uniforms.wall = wall; M.fragmentShader = `uniform vec4 wall; varying vec3 N,P,O,M; void main(){ vec3 a=abs(M); ${D} gl_FragColor=vec4(1.); }`; return; } M.uniforms.off = off; M.uniforms.wall = wall; M.uniforms.CC = { value: c }; M.uniforms.SS = { value: S }; const A = 'e=H-abs(O);'; if (!M.fragmentShader.includes(A)) throw new Error('piece'); M.fragmentShader = 'uniform vec4 off,wall; uniform vec3 CC,SS;\n' + M.fragmentShader.replaceAll('O/H', '((O+CC)/SS)').replace(A, 'e=H-abs(O); e.x+=O.x>0.?off.x:off.y; e.z+=O.z>0.?off.z:off.w; ' + D); });
	return Object.assign(b, { off: off.value, wall: wall.value });
}
const tetP = [V(1, 1, 1), V(1, -1, -1), V(-1, 1, -1), V(-1, -1, 1)], tetF = [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]], octP = [V(1), V(-1), V(0, 1), V(0, -1), V(0, 0, 1), V(0, 0, -1)], octF = [0, 1].flatMap((x) => [2, 3].flatMap((y) => [4, 5].map((z) => [x, y, z])));
export const shots: Record<string, Shot> = {
	// 12 · two rods, and the question which length measures both
	both: {
		a: w('now take two numbers') - 0.4, b: w("there's a beautiful way") - 0.35,
		make(s) {
			const la = w("what's the largest number"), u = 0.176, h = 0.62, Z = [0.85, -0.85], N = [48, 18], x0 = -24 * u + 0.28, R = N.map((n, i) => { const b = block(n * u, h, h, { r: 0.05, hue: i ? 0.3 : 0.02 }); b.position.set(x0 + (n * u) / 2, Z[i], 0); s.add(b); return b; }), M = [2, 3, 4], T = [la + 0.4, la + 2.0, la + 3.6]; void T;
			const cut = M.map((m) => N.map((n, i) => Array.from({ length: Math.floor(n / m) }, (_, k) => { const x = x0 + (k + 1) * m * u, L = line(s, (q, o) => o.set(x, Z[i] - h / 2 + h * q, h / 2 + 0.012), (k + 1) * m > n ? 'rose' : 'gold', { width: 1.2, halo: 8, waves: 0.5 }, 12); return { L, last: (k + 1) * m === n }; })));
			const I = N.map((n) => s.tex(`${n}`, { x: 0, y: 0, s: 92, in: n === 48 ? w('forty eight and eighteen') - 0.1 : w('and eighteen') })), G = M.map((m, i) => s.tex(`${m}`, { x: 960, y: 930, s: 112, c: 'var(--gold)', in: [T[i] - 0.1, 0.4], out: i < 2 ? [T[i + 1] - 0.45, 0.35] : undefined })); void G;
			s.on((t) => { s.orbit(8 - 0.7 * (t - s.a), 9, 15, [0, 0, 0]); R.forEach((b, i) => { b.fade(seg(t, s.a + 0.2 * i, s.a + 0.9 + 0.2 * i), true); pin(s, I[i], b, V(-(N[i] * u) / 2 - 0.55, 0, h / 2)); }); cut.forEach((P, j) => P.forEach((Q) => Q.forEach(({ L, last }, k) => L.at(t, seg(t, T[j] + 0.02 * k, T[j] + 0.3 + 0.02 * k), (last ? 0 : 1) * (j < 2 ? 1 - seg(t, T[j + 1] - 0.4, T[j + 1] - 0.05) : 1))))); });
		}
	},
	// 13 · Euclid
	euclid: {
		a: w("there's a beautiful way") - 0.4, b: w("here's a sheet") - 0.3,
		async make(s) {
			const e = w('in the work of euclid'), sc = w('and all you need'); await who(s, 'euclid', { x: 960, y: 300, w: 470, in: [s.a + 0.35, 1.4], size: 60 }); void e;
			// the figure he draws for it: from the longer line the shorter one is taken away, as often as it goes
			const u = 0.09, X0 = -2.16, Y = [-1.35, -2.15, -2.95], A: [number, number, number, PaletteName][] = [[0, 0, 48, 'blue'], [1, 0, 18, 'gold'], [1, 18, 36, 'gold'], [1, 36, 48, 'violet'], [2, 0, 12, 'violet'], [2, 12, 18, 'teal']], L = A.map(([r, a, b, c]) => line(s, straight(V(X0 + a * u, Y[r], 0), V(X0 + b * u, Y[r], 0)), c, { width: 2.2, halo: 15, waves: 0.6 }, 40)), K = A.flatMap(([r, a, b, c]) => [a, b].map((x) => line(s, straight(V(X0 + x * u, Y[r] - 0.13, 0), V(X0 + x * u, Y[r] + 0.13, 0)), c, { width: 1.6, halo: 9 }, 8)));
			const T = [s.a + 1.2, e - 0.4, e + 0.2, e + 0.8, sc - 0.7, sc], D = ['48', '18', '18', '12', '12', '6'].map((n, i) => s.tex(n, { x: 0, y: 0, s: 56, in: T[i] + 0.4 }));
			s.on((t) => { s.orbit(0, 0, 14); A.forEach(([r, a, b], i) => { const g = seg(t, T[i], T[i] + 0.8); L[i].at(t, g, 1.2); K[2 * i].at(t, 1, 0.9 * seg(t, T[i] - 0.1, T[i] + 0.3)); K[2 * i + 1].at(t, 1, 0.9 * seg(t, T[i] + 0.5, T[i] + 0.9)); const p = s.px(V(X0 + ((a + b) / 2) * u, Y[r] + 0.32, 0)); D[i].q.x = p[0]; D[i].q.y = p[1]; }); });
		}
	},
	// 14 · the sheet of glass, cut into the largest squares
	sheet: {
		a: w("here's a sheet") - 0.4, b: w('why does that work') - 0.35,
		make(s) {
			const c = [w('cut off the largest square'), w('and once more'), w('so cut off a square of twelve'), w('one of six')], rest = w('now the rest'), six = w("it's called the greatest"), ti = w('and a tile of six'), a = 1.0, h = 0.16, G = new THREE.Group(); s.add(G); const S = V(4 * a, 0.3, 1.5 * a), of = (i: number, j: number) => (i < 3 ? 0 : i < 6 ? 1 : j < 2 ? 2 : i === 6 ? 3 : 4);
			const P = Array.from({ length: 24 }, (_, n) => { const i = n % 8, j = Math.floor(n / 8), C = V((i - 3.5) * a, 0, (j - 1) * a), b = piece(a, h, a, C, S); G.add(b); return { b, C, i, j, q: of(i, j) }; }), cut = (p: number, q: number, t: number) => { const [x, y] = p < q ? [p, q] : [q, p]; return x === y ? 0 : x === 0 ? seg(t, c[0], c[0] + 0.7) : x === 1 ? seg(t, c[1], c[1] + 0.7) : x === 2 ? seg(t, c[2] + 0.5, c[2] + 1.2) : seg(t, c[3] + 0.5, c[3] + 1.2); };
			const N = (['18', '18', '12', '6', '6'] as const).map((n, i) => s.tex(n, { x: 0, y: 0, s: i > 2 ? 62 : 84, in: [[c[0] + 0.9, c[1] + 0.7, c[2] + 1.3, c[3] + 1.1, c[3] + 1.5][i], 0.6], out: [ti - 0.6, 0.6] })), at = [V(-2.5, 0.1, 0), V(0.5, 0.1, 0), V(3, 0.1, -0.5), V(2.5, 0.1, 1), V(3.5, 0.1, 1)], O = [V(-0.42, 0, 0), V(-0.12, 0, 0), V(0.2, 0, -0.12), V(0.12, 0, 0.2), V(0.44, 0, 0.2)];
			const W = s.tex('48', { x: 0, y: 0, s: 80, in: w('forty eight by eighteen') - 0.1, out: [c[0] - 0.1, 0.5] }), H = s.tex('18', { x: 0, y: 0, s: 80, in: w('by eighteen cut') - 0.05, out: [c[0] - 0.1, 0.5] }); s.tex('\\gcd(48,18)=\\p{a}{6}', { x: 960, y: 872, s: 104, in: six - 0.1, parts: { a: { in: six - 0.6, c: 'var(--gold)' } } }); void rest;
			s.on((t) => { s.orbit(0, 56, 14.6, [0, 0, 0], [0, -46]); G.rotation.y = Math.PI / 2 + 0.05 * Math.sin(0.35 * (t - s.a)); const back = seg(t, ti - 0.5, ti + 0.7), v = V(); P.forEach(({ b, C, i, j, q }, n) => { v.set(0, 0, 0); const g = [seg(t, c[0], c[0] + 1), seg(t, c[1], c[1] + 1), seg(t, c[2] + 0.5, c[2] + 1.4), seg(t, c[3] + 0.5, c[3] + 1.3)]; if (q === 0) v.x = -0.42 * g[0]; else if (q === 1) v.x = lerp(0.1 * g[0], -0.12, g[1]); else { v.x = lerp(0.1 * g[0], 0.3, g[1]) ; v.z = (q === 2 ? -0.12 : 0.18) * g[2]; if (q > 2) v.x += (q === 3 ? -0.1 : 0.2) * g[3]; }
				/* first the cuts run across the sheet, then the tiles come apart */ const cw = (I: number, J: number) => seg(t, ti + 0.45 + 0.06 * (I + J), ti + 0.95 + 0.06 * (I + J)), wa = (I: number, J: number) => seg(t, ti + 1.05 + 0.05 * (I + J), ti + 1.75 + 0.05 * (I + J)), wv = wa(i, j); b.position.copy(C).addScaledVector(v, 1 - back); b.position.x += 0.045 * (i - 3.5) * wv; b.position.z += 0.045 * (j - 1) * wv; b.position.y = 0.12 * Math.sin(Math.PI * wv); b.fade(seg(t, s.a + 0.05, s.a + 0.9), true); const side = (di: number, dj: number) => { const I = i + di, J = j + dj; return I < 0 || I > 7 || J < 0 || J > 2 ? 1 : Math.max(cut(q, of(I, J), t) * (1 - seg(back, 0.75, 1)), cw(i, j), cw(I, J)); }; const z = (k: number) => (k > 0.5 ? 0 : 9), sm = (k: number) => (k <= 0 ? 9 : 0.5 * (1 - k)); void z; const wl = (di: number, dj: number) => { const I = i + di, J = j + dj; return I < 0 || I > 7 || J < 0 || J > 2 || (cut(q, of(I, J), t) > 0.045 && back < 0.985) || wv > 0 || wa(I, J) > 0 ? 1 : 0; }; b.wall.set(wl(1, 0), wl(-1, 0), wl(0, 1), wl(0, -1)); b.off.set(sm(side(1, 0)), sm(side(-1, 0)), sm(side(0, 1)), sm(side(0, -1))); void n; b.u.lamp.value = 0; b.scale.set(1 - 0.007 * wv, 1, 1 - 0.007 * wv); });
				N.forEach((it, i) => pin(s, it, G, at[i].clone().add(O[i]))); pin(s, W, G, V(0, 0, 1.95)); pin(s, H, G, V(-4.4, 0, 0)); });
		}
	},
	// 15 · both are made of sixes, and stay so
	same: {
		a: w('why does that work') - 0.4, b: w('and shapes know about it') - 0.35,
		make(s) {
			const so = w('something that stays the same') + 30, fin = so - 0.75, ta = w('if you take the short one'), le = w("what's left is made"), sm = w('the sheet gets smaller'), st = 0, e = 0.92, a = 0.84, x0 = -3.5 * e, P: [number, number][] = [[8, 3], [5, 3], [2, 3], [2, 1], [1, 1]], T = [ta + 0.5, sm, sm + 0.9, sm + 1.8]; void st;
			const B = [8, 3].map((n, i) => Array.from({ length: n }, (_, k) => { const c = cube(a, { hue: i ? 0.3 : 0.02 }); s.add(c); return { c, k, n }; })), I = [0, 1].map((i) => P.map((p, j) => s.tex(`${6 * p[i]}`, { x: 0, y: 0, s: 84, in: [j ? T[j - 1] + 0.35 : s.a + 0.9, 0.35], out: j < 4 ? [T[j] - 0.05, 0.3] : [fin, 0.45] }))), six = s.tex('6', { x: 0, y: 0, s: 60, c: 'var(--gold)', in: s.a + 1.2, out: [fin, 0.45] });
			s.tex('\\begin{aligned}\\gcd(48,18)&\\p{a}{{}=\\gcd(30,18)}\\\\&\\p{b}{{}=\\gcd(12,18)}\\\\&\\p{c}{{}=\\gcd(12,6)}\\\\&\\p{d}{{}=\\gcd(6,6)}\\p{e}{{}=6}\\end{aligned}', { x: 960, y: 925, s: 58, in: s.a + 1.4, out: [fin, 0.45], parts: { a: T[0] + 0.5, b: T[1] + 0.4, c: T[2] + 0.4, d: T[3] + 0.4, e: { in: T[3] + 1, c: 'var(--gold)' } } }); void le;
			s.on((t) => { s.orbit(-9 + 0.55 * (t - s.a), 17, 14.4, [0, 0, 0], [0, -70]); const len = P.reduce((q, p, j) => (j ? lerp(q, Math.max(p[0], p[1]), seg(t, T[j - 1] + 0.2, T[j - 1] + 1.3)) : p[0]), 8), sx = ((8 - len) / 2) * e; B.forEach((R, i) => R.forEach(({ c, k }) => { let j = P.findIndex((p) => k >= p[i]); const g = j < 0 ? 0 : seg(t, T[j - 1], T[j - 1] + 1.1), y = i ? -0.78 : 0.78; c.position.set(x0 + sx + k * e, y + (i ? -1 : 1) * 0.55 * g, 0.5 * g); c.fade(seg(t, s.a + 0.05 * k + 0.2 * i, s.a + 0.7 + 0.05 * k + 0.2 * i) * (1 - g) * (1 - seg(t, fin, fin + 0.5)), true); }));
				I.forEach((R, i) => R.forEach((it, j) => { const p = s.px(V(x0 + sx - e, i ? -0.78 : 0.78, 0.4)); it.q.x = p[0]; it.q.y = p[1]; })); pin(s, six, B[1][0].c, V(0, 0, a / 2)); });
			// everything changes, one number does not: corners minus edges plus faces
			const U = [so - 0.1, w('while everything around it changes') - 0.15, w('while everything around it changes') + 1.0], tw = w("that's what we'll be looking for"), sc = [1.12, 0.92, 1.42], Z = [[tetP, tetF, '4-6+4'], [cubeP, cubeF, '8-12+6'], [octP, octF, '6-12+8']].map(([P, F, n], i) => { const g: any = s.add(solid((P as THREE.Vector3[]).map((p) => p.clone().multiplyScalar(sc[i])), F as number[][], { v: U[i], e: U[i] + 0.15, f: U[i] + 0.4, dv: 0.05, de: 0.04, df: 0.05 }, s, i - 1)); g.position.set((i - 1) * 3.65, 0.1, 0); const it = s.tex(`${n}=\\p{g}{2}`, { x: 0, y: 862, s: 74, in: U[i] + 0.55, tint: { g: ['var(--gold)', 0] } }); return { g, it, i }; });
			s.on((t) => { if (t < fin + 0.5) return Z.forEach(({ g }) => (g.visible = false)); s.orbit(0, 17, 15.4, [0, 0, 0], [0, -70]); Z.forEach(({ g, it, i }) => { g.rotation.y = 0.5 + 0.9 * i + 0.34 * (t - s.a); g.userData.at(t, seg(t, fin + 0.5 + 0.15 * i, fin + 1.1 + 0.15 * i), s.cam.position); it.q.x = s.px(V((i - 1) * 3.65, 0, 0))[0]; it.k = 1 + 0.1 * win(t, tw + 0.25 * i, tw + 0.25 * i + 0.5, 0.35, 0.6); }); });
		}
	},
	// 16 · the same number on a torus: how many threads it takes
	knots: {
		a: w('and shapes know about it') - 0.4, b: words('switch')("let's get to the big numbers") - 0.5,
		make(s) {
			const wi = w('wind a thread around'), cl = w('it closes up'), n6 = w('now six times one way'), two = w('two lines'), kn = w('and if they look knotted'), R = 1.75, r = 0.78, G = new THREE.Group(); s.add(G); const tor = ring(R, r, { grid: [28, 12], gridStrength: 0.12, wobble: false }); G.add(tor);
			const Q = onTorus(R, r, 0.03), mk = (ph: number, c: PaletteName | null) => [true, false].map((depth) => line(G, (x, o) => Q((2 * x) / 0.95, (3 * x) / 0.95 + ph, o), c, { width: 2.3, halo: 15, waves: 2, depth, order: depth ? 5 : 4.8 }, 900)), A = mk(0.1, 'gold'), B = mk(0.35, 'teal'), K = [0.1, 0.35].map((ph, i) => { const q = new Rope(620, 22, 0.1, { hue: i ? 0.62 : 0.1, film: 0.9 }); q.lay((x, o) => Q(2 * x, 3 * x + ph, o)); q.mesh.children.forEach((m) => (m.renderOrder = 1.2 + 0.01 * i)); G.add(q.mesh); return { q, ph }; });
			/* the ropes grow out of the threads, whole from the first moment; the torus is drawn after them, so that it never cuts them while it fades */ const pre = tor.userData.prepass as THREE.Mesh; (pre.material as THREE.Material).transparent = true; let was = -1;
			s.tex('\\gcd(3,2)=1', { x: 1500, y: 540, s: 92, in: cl + 0.2, out: [n6 - 0.3, 0.6] }); s.tex('\\gcd(6,4)=2', { x: 1500, y: 540, s: 92, in: two - 0.1 });
			s.on((t) => { s.orbit(0, lerp(48, 78, seg(t, kn - 0.2, kn + 2.2)), 14, [0, 0, 0], [-250, 0]); G.rotation.y = 0.16 * (t - s.a); const f = 1 - seg(t, kn - 0.2, kn + 1.6), kk = seg(t, kn, kn + 1.7); K.forEach(({ q, ph }) => { q.mesh.visible = kk > 0; if (kk > 0 && kk !== was) { q.r = lerp(0.004, 0.1, kk); q.lay((x, o) => Q(2 * x, 3 * x + ph, o)); } }); was = kk; setGlassFade(tor, f * seg(t, s.a, s.a + 0.8)); const g1 = seg(t, wi + 0.2, cl + 0.6) * (1 - seg(t, n6 - 0.6, n6 - 0.05)), t2 = n6 + 0.2, ga = t < n6 - 0.05 ? g1 : seg(t, t2, t2 + 2.2), gb = t < n6 ? 0 : seg(t, t2 + 2.0, t2 + 4.2);
				const ka = t < n6 - 0.05 ? 1 - seg(t, n6 - 0.6, n6 - 0.05) : 1; A.forEach((T, i) => T.at(t, t < n6 - 0.05 ? seg(t, wi + 0.2, cl + 0.6) : ga, (i ? 0.2 : 1.25) * (i ? f : 1 - 0.6 * kk) * ka)); B.forEach((T, i) => T.at(t, gb, (i ? 0.2 : 1.25) * (i ? f : 1 - 0.6 * kk))); });
		}
	}
};
void win; void key; void clamp; void TAU; void Thread;
