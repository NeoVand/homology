// axioms are like the rules of a game; but good ones come from experience, and prove themselves by what grows on them; and there is more than one foundation
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, TAU, line, bead, ring, setGlassFade } from './kit';
import { stand } from '../v7/hs';
import { who } from '../v1/who';
import { pic } from './pic';
import { slab } from './slab';
import { chess } from '../v5/chess';
import { lathe, soft, stuff, put } from '../v4/river';
import { llama3, gull3, CYC } from './anim';
import { Taxi } from '../v5/city';
import { arrow } from './arrow';
import { stars } from './stars';
import { bubble } from './bubble';
const w = words('choose');
const C = { a: w("so axioms aren't laws"), stone: w('somebody found under'), rules: w('like the rules of a game'), nob: w('nobody asks whether'), diag: w('that a bishop moves'), ahead: w('if you move it straight'), arent: w("you aren't wrong"), chess: w("playing chess"), but: w('but wait'), any: w('i could make up'), you: w('you could and'), bore: w('but most games are'), good: w("good axioms aren't"), eu: w('euclid had seen'), sh: w('and shadows'), ru: w('the edge of a ruler'), exp: w("there's a lot of experience"), sec: w("and there's a second"), other: w('it comes from the other'), look: w('you look at what'), russ: w('bertrand russell'), wh: w('alfred north whitehead'), only: w("you don't accept an"), so: w('you accept it because so many'), never: w('because nothing ever'), cath: w("it's like the ground under"), hold: w('you trust it because'), doesnt: w("and it doesn't have to be"), sets: w('most of mathematics stands'), soon: w("and we'll get to know"), oth: w('but people have laid'), new_: w('one of the newest'), hott: w('homotopy type'), two: w('in there two things'), path: w("when there's a path"), know: w("so if you'd like to know"), floor: w("what's under the floor"), name: w('the foundations of mathematics'), fin: w('anything but finished') };
/** a bishop of dark glass for the chessboard */
function bishop(K: ReturnType<typeof chess>) { const coat = stuff(K.R, `float y=vO.y; vec3 b=vec3(.130,.040,.140)+film(.70+.10*y+.10*n.y)*vec3(.08,.045,.09); float go=max(smoothstep(.930,.940,y)*(1.-smoothstep(1.052,1.060,y)),1.-smoothstep(.100,.108,y)); /* the slit of a bishop */ float sl=abs((y-1.30)-(vO.x*.9))-.012; vec3 g=lit(vec3(.60,.39,.13),n,42.,1.7,vec3(1.,.86,.56),1.,0.)+vec3(.13,.080,.026); c=lit(b,n,90.,1.3,vec3(1.,.95,.9),1.,0.); c=mix(c,g,go); if(y>1.12&&y<1.52&&sl<0.) c=vec3(.004,.004,.010); c=tone(c);`), BB = new THREE.Group(); put(BB, lathe(soft([[0, 0], [0.36, 0], [0.38, 0.05], [0.36, 0.11], [0.30, 0.15], [0.27, 0.22], [0.19, 0.36], [0.135, 0.62], [0.125, 0.86], [0.21, 0.94], [0.225, 0.98], [0.17, 1.05], [0.185, 1.12], [0.225, 1.24], [0.205, 1.38], [0.13, 1.50], [0.055, 1.58], [0.075, 1.63], [0.062, 1.68], [0, 1.70]], 0.02, 4), 110), coat, 13); return BB; }
/** a soft shadow on the board */
function shade(g: THREE.Group) { const u = { k: { value: 0 } }, G = new THREE.PlaneGeometry(2, 2); G.rotateX(-Math.PI / 2); const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying vec2 q; void main(){ float r=length(q); gl_FragColor=vec4(.01,.015,.04,k*(1.-smoothstep(.15,1.,r))); }' })); m.renderOrder = 12; g.add(m); return { at(x: number, z: number, a: number, b: number, k: number) { m.position.set(x, 0.02, z); m.scale.set(a, 1, b); u.k.value = k; m.visible = k > 0.003; } }; }
const pop = (b: any, P: THREE.Vector3, k: number) => { b.position.copy(P); b.scale.setScalar(Math.max(1e-3, k)); b.visible = k > 0.01; };
export const shots: Record<string, Shot> = {
	bishop: {
		a: C.a - 0.4, b: C.but - 0.3,
		async make(s) {
			const K = chess(); s.add(K.g); K.K.visible = false; const BB = bishop(K); K.g.add(BB); const f0: [number, number] = [2, 0], f1: [number, number] = [6, 4], f2: [number, number] = [6, 6.0];
			s.on((t) => {
				const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), d = seg(t, C.diag + 0.2, C.diag + 1.7), a = seg(t, C.ahead + 0.2, C.ahead + 1.3), out = seg(t, C.chess - 0.5, C.chess + 0.8), i = lerp(lerp(f0[0], f1[0], d), f2[0], a), j = lerp(lerp(f0[1], f1[1], d), f2[1], a), lift = 0.32 * (Math.sin(Math.PI * d) + 0.8 * Math.sin(Math.PI * a)) + 0.10 * win(t, C.nob - 0.2, C.nob + 1.6, 0.4, 0.5) * Math.abs(Math.sin(3 * (t - C.nob)));
				s.orbit(key(t, [[s.a - 1, -46], [C.diag, -30], [s.b + 1, -14]]), key(t, [[s.a - 1, 24], [C.diag, 34], [s.b + 1, 27]]), key(t, [[s.a - 1, 16.6], [C.diag, 17.6], [C.ahead, 16.4], [s.b + 1, 16.8]]), [key(t, [[s.a - 1, -0.1], [C.ahead, 0.5], [s.b + 1, 0.9]]), key(t, [[s.a - 1, -0.15], [C.ahead, 0.1], [s.b + 1, 0.2]]), key(t, [[s.a - 1, 0.7], [C.ahead, 0.1], [s.b + 1, -0.2]])], [0, 0]);
				K.sq.fill(0); for (let n = 1; n < 5; n++) { const id = K.ix(f0[0] + n, f0[1] + n); K.sq[id] = 0.85 * seg(t, C.diag - 0.1 + 0.16 * n, C.diag + 0.4 + 0.16 * n) * (1 - seg(t, C.ahead - 0.2, C.ahead + 0.5)); K.hue[id] = 2; } for (let n = 1; n < 3; n++) { const id = K.ix(f1[0], f1[1] + n); K.sq[id] = 0.95 * seg(t, C.ahead + 0.1 + 0.2 * n, C.ahead + 0.6 + 0.2 * n); K.hue[id] = 0; }
				const P = K.at(i, j, lift); BB.position.copy(P); BB.position.y += 0.9 * out; BB.rotation.set(0.12 * Math.sin(3.1 * t) * out, 0.6 + 0.9 * out, 0.10 * Math.sin(2.3 * t) * out); K.kg.set(P.x, P.z, lift + 1.6 * out, 1); K.fade(up * end, t); K.g.scale.setScalar(1);
			});
			void [C.stone, C.rules, C.arent];
		}
	},
	/* any rules one likes: everybody hops about as they please. And after a while nobody does */
	wild: {
		a: C.but - 0.35, b: C.good - 0.3,
		async make(s) {
			const K = chess(); s.add(K.g); const BB = bishop(K); K.g.add(BB); const LW = await llama3(K.g, 2.1), LB = await llama3(K.g, 2.1, true), GU = await gull3(K.g, 1.9), TX = new Taxi(K.g, 1.45), sh = [0, 1, 2].map(() => shade(K.g)), beam = (TX.g.children[1].visible = false), rnd = (i: number, k: number) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); };
			/* king and bishop jump in the middle of the board, where nobody else walks */ const at: [number, number][][] = [[[3, 2], [4, 5]].map((q) => q as [number, number])]; for (let n = 1; n < 14; n++) { const u: [number, number][] = []; for (let j = 0; j < 2; j++) { let q: [number, number], c = 0; do { q = [1 + Math.floor(6 * rnd(n * 7 + j, 1 + c)), 3 + Math.floor(2 * rnd(n * 7 + j, 31 + c))]; c++; } while (u.some((z) => Math.abs(z[0] - q[0]) + Math.abs(z[1] - q[1]) < 2) || Math.abs(q[0] - at[n - 1][j][0]) + Math.abs(q[1] - at[n - 1][j][1]) < 2); u.push(q); } at.push(u); }
			const loop = (d: number) => { const a = 0.0, b = 7.0, r = 1.0, L = b - a - 2 * r, Q = (Math.PI / 2) * r, P = 4 * (L + Q); let z = ((d % P) + P) % P; for (let i = 0; i < 4; i++) { const rot = i * (Math.PI / 2), m = (a + b) / 2, h = (b - a) / 2; let x: number, y: number, an: number; if (z < L) { x = -h + r + z; y = -h; an = 0; } else if (z < L + Q) { const w = (z - L) / r; x = h - r + r * Math.sin(w); y = -h + r - r * Math.cos(w); an = w; } else { z -= L + Q; continue; } const c = Math.cos(rot), e = Math.sin(rot); return { x: m + c * x - e * y, y: m + e * x + c * y, a: an + rot }; } return { x: a, y: a, a: 0 }; };
			s.on((t) => {
				const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), B0 = C.bore + 0.7, bo = seg(t, B0 + 0.2, B0 + 1.6), az = key(t, [[s.a - 1, -30], [s.b + 1, -8]]), br = (az * Math.PI) / 180; s.orbit(az, 31, key(t, [[s.a - 1, 15.6], [s.b + 1, 16.6]]), [0.2, 0.35, 0.5], [0, 0]); K.fade(up * end * lerp(1, 0.62, bo), t); K.sq.fill(0);
				/* the clock of the game runs down */ const T = t - C.but - 0.5, sl = (v: number, tail: number) => { const e = B0 - C.but - 0.5; return T < e ? T * v : e * v + tail * v * (1 - Math.exp(-(T - e) / tail)); }, n0 = Math.max(0, sl(1.25, 0.8)), dim = up * end * lerp(1, 0.62, bo);
				[K.K, BB].forEach((m: any, j) => { const v = Math.max(0, n0 - 0.4 * j), n = Math.min(12, Math.floor(v)), f = Math.min(1, (v - n) / 0.62), e = f * f * (3 - 2 * f), A = at[n][j], B = at[n + 1][j], h = (0.9 + 0.8 * rnd(n, 60 + j)) * Math.sin(Math.PI * e); m.position.copy(K.at(lerp(A[0], B[0], e), lerp(A[1], B[1], e), h)); const id = K.ix(B[0], B[1]); K.sq[id] = 0.8 * (1 - bo) * up * seg(f, 0.5, 1); K.hue[id] = j; });
				const cyc = 1.25, go = sl(1, 1.2) + 0.6, vv = (LW.W * CYC) / cyc; void beam;
				[[LW, 1.75, 1.0, 1, 0], [LB, 5.35, 5.0, -1, 0.31]].forEach(([L, x0, row, dir, ph], j) => { const l = L as typeof LW, d = vv * (go as number), sq = Math.abs(K.at(1, 0, 0).x - K.at(0, 0, 0).x) || 1, x = (x0 as number) + ((dir as number) * d) / sq - (dir as number) * 1.2, p = K.at(x, row as number, 0); l.m.position.copy(p); l.m.rotation.y = br * 0.35; l.at(dim, { ph: (go as number) / cyc + (ph as number) }, (dir as number) < 0); sh[j].at(p.x, p.z, 0.95, 0.30, 0.62 * dim); const c = Math.round(x); if (c >= 0 && c < 8) { const id = K.ix(c, Math.round(row as number)); K.sq[id] = Math.max(K.sq[id], 0.6 * (1 - bo) * up); K.hue[id] = 2; } });
				{ const q = loop(sl(2.5, 1.0) + 2.0), p = K.at(q.x, q.y, 0), p2 = K.at(q.x + 0.05 * Math.cos(q.a), q.y + 0.05 * Math.sin(q.a), 0); TX.g.position.copy(p); TX.g.rotation.y = Math.atan2(-(p2.z - p.z), p2.x - p.x); TX.g.scale.setScalar(1.45 * Math.max(1e-3, up * end)); TX.u.k.value = 1; TX.g.visible = up * end > 0.02; if (TX.u.dim) TX.u.dim.value = 0.6 * bo; sh[2].at(p.x, p.z, 1.0, 0.62, 0.5 * dim); }
				{ const g = sl(1, 2.5) * 0.36 + 0.24, n = Math.floor(g), f = g - n, dr = n % 2 ? -1 : 1, x = 3.5 + dr * lerp(-10, 10, f), y = [4.6, 6.4, 5.2, 6][n % 4]; GU.m.position.copy(K.at(x, y, 1.65 + 0.22 * Math.sin(2.1 * t))); GU.m.quaternion.copy(s.cam.quaternion); GU.at(dim, t * 18, dr < 0); }
			});
			void [C.any, C.you];
		}
	},
	/* what Euclid had seen: a stretched rope, a shadow, a ruler */
	rope: {
		a: C.good - 0.35, b: C.sec - 0.3,
		async make(s) {
			const A = await pic(s, 'greek', 2, { rim: 0.6 }), B = await pic(s, 'rope', 3, { rim: 0.6 }), D = stand(s), LN = line(D.g, () => {}, 'gold', { width: 3.0, halo: 20, waves: 0.5, order: 6, depth: false }, 90), SH = line(D.g, () => {}, 'blue', { width: 2.6, halo: 16, waves: 0.5, order: 6, depth: false }, 90), RU = line(D.g, () => {}, 'gold', { width: 2.6, halo: 16, waves: 0.5, order: 6, depth: false }, 90);
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), z1 = key(t, [[s.a - 1, 1.02], [C.eu, 1.10]]), x2 = seg(t, C.eu - 0.25, C.eu + 0.85), z = key(t, [[C.eu - 1, 1.14], [C.sh, 1.24], [s.b + 1, 1.05]]), fx = key(t, [[C.eu - 1, 1120], [C.sh + 0.2, 760], [C.ru, 1000], [s.b + 1, 970]]), fy = key(t, [[C.eu - 1, 470], [C.sh + 0.2, 660], [C.ru, 640], [s.b + 1, 552]]), q = (x: number, y: number) => D.P(960 + (x - fx) * z, 540 + (y - fy) * z); A.at({ x: 960 + 30 * (1 - z1), y: 540, w: 1920 * z1, k: up * (1 - x2) * end }); B.at({ x: 960 + (960 - fx) * z, y: 540 + (540 - fy) * z, w: 1920 * z, k: x2 * end });
				/* the three things of the picture shine where they are */ const ln = (l: any, a: [number, number], b: [number, number], T: number) => { const p0 = q(...a), p1 = q(...b); l.lay((x: number, o: THREE.Vector3) => o.lerpVectors(p0, p1, x)); l.at(t, seg(t, T, T + 0.9), 1.2 * end * win(t, T, s.b - 0.6, 0.2, 0.6)); }; ln(LN, [396, 462], [1690, 462], C.eu + 0.8); ln(SH, [555, 800], [875, 862], C.sh); ln(RU, [1105, 972], [1752, 782], C.ru); });
			void C.exp;
		}
	},
	/* you look at what grows on top */
	tree: {
		a: C.sec - 0.35, b: C.cath - 0.3,
		async make(s) {
			const D = stand(s), g = D.g, A = await Promise.all(['add1', 'add2', 'add3', 'add4'].map((f, i) => slab(s, f, 10 + i))), R = await who(s, 'russell', { x: 620, y: 290, w: 480, in: [C.russ - 0.3, 1.0], out: C.only - 0.5, size: 56 }), WH = await who(s, 'whitehead', { x: 1300, y: 290, w: 480, in: [C.wh - 0.2, 1.0], out: C.only - 0.4, size: 56 }), XS = [585, 835, 1085, 1335], FL = 1006, H = 290;
			/* the results, each with the place where it hangs */ const F: [string, number, number, number][] = [['0+a=a', 400, 590, 76], ['-(-a)=a', 1530, 590, 76], ['a+b=a+c\\;\\Rightarrow\\;b=c', 960, 470, 70], ['-(a+b)=(-a)+(-b)', 470, 325, 66], ['\\partial\\,\\partial=0', 1420, 325, 84], ['V-E+F=2', 880, 165, 74], ['S^2\\not\\simeq T^2', 1420, 145, 84]], T0 = C.only + 0.3, TF = F.map((_, i) => T0 + 0.4 + 0.72 * i), it = F.map(([x, X, Y, z], i) => s.tex(x, { x: X, y: Y, s: z, c: i % 2 ? '#f6efdd' : '#f3c46c', in: [C.sec, 0.1] })), TG = F.map((_, i) => C.other - 0.1 + 0.42 * i), on = (t: number, i: number, d: number, w: number) => Math.max(seg(t, TG[i] + d, TG[i] + d + w) * (1 - seg(t, C.russ - 0.9, C.russ - 0.3)), seg(t, TF[i] + d, TF[i] + d + w));
			/* the branches: from a stone or from a result to the next; none of them runs through letters */ const E: [number | string, number, number, number][] = [['0', 0, -30, 30], ['2', 0, -40, 90], ['2', 1, 40, -90], ['3', 1, 30, -30], ['1', 2, 60, -90], ['2', 2, -60, 90], [0, 3, 0, -20], [2, 3, -200, 110], [1, 4, 0, 50], [2, 4, 230, -40], [4, 5, -60, 120], [4, 6, 0, 0]], br = E.map(() => line(g, () => {}, 'gold', { width: 2.3, halo: 12, waves: 1.0, order: 4, depth: false }, 60)), rn = E.map(() => { const b = bead(V(), 'gold', 0.05, 6); g.add(b); return b; });
			s.on((t) => {
				s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05); [...R, ...WH].forEach((o) => (o.o = end)); R[0].dy = 4 * Math.sin(0.6 * t); WH[0].dy = 4 * Math.sin(0.6 * t + 2); const pr = win(t, C.so + 1, C.cath - 1, 0.6, 1); A.forEach((o, i) => { const sw = (t - C.sec - 1.2 - 0.3 * i) / 1.3; o.at(t, { x: XS[i], y: FL, h: H, floor: FL + 2, mir: 0.25, k: seg(t, s.a + 0.1 * i, s.a + 0.9 + 0.1 * i) * end, l: 1.15 + 0.15 * pr, gold: 1.05 + 0.25 * pr, sweep: sw > 0 && sw < 1 ? sw : -1 }); });
				it.forEach((o, i) => { o.o = end * on(t, i, 0.35, 0.6); o.dy = 3 * Math.sin(0.9 * t + i); o.k = 1 + 0.025 * pr * Math.sin(3 * t + i); }); E.forEach(([a, b, xa, xb], i) => { const A0 = typeof a === 'string' ? [XS[+a] + xa * 0.4, FL - H - 6] : [F[a][1] + xa, F[a][2] - 56], B0 = [F[b][1] + xb, F[b][2] + 58], P0 = D.P(A0[0], A0[1]), P1 = D.P(B0[0], B0[1]), T = t < C.russ ? TG[b] - 0.3 : TF[b] - 0.3, fd = t < C.russ ? 1 - seg(t, C.russ - 0.9, C.russ - 0.3) : 1, u = seg(t, T, T + 0.8), f = (x: number, o: THREE.Vector3) => { const e = x * x * (3 - 2 * x); return o.set(lerp(P0.x, P1.x, e), lerp(P0.y, P1.y, x), 0); }; br[i].lay(f); br[i].at(t, u, 0.95 * end * fd * (t > T ? 1 : 0)); const z = (((t * 0.45 + 0.37 * i) % 1) + 1) % 1, q = V(); f(z, q); pop(rn[i], q, Math.sin(Math.PI * z) * seg(t, T + 0.8, T + 1.4) * fd * end); });
			});
			void [C.other, C.never, arrow];
		}
	},
	/* the ground under a cathedral; you trust it because it holds */
	cathedral: {
		a: C.cath - 0.35, b: C.doesnt - 0.2,
		async make(s) { const B = await pic(s, 'cathedral', 2, { rim: 0.75 }); s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), z = 1560, h = (z * 16) / 9, fy = key(t, [[s.a - 1, 0.205], [C.hold - 0.3, 0.23], [s.b + 1, 0.43]]); B.at({ x: 960, y: 540 + (0.5 - fy) * h, w: z, k: up * end, clip: [400, -400, 1520, 1480], soft: 440 }); }); }
	},
	/* sets in sets; and another foundation: two points, and a path between them */
	sets: {
		a: C.doesnt - 0.45, b: C.know - 0.3,
		async make(s) {
			const g1 = new THREE.Group(), g2 = new THREE.Group(); s.add(g1, g2); const TN: [number, number, number][] = [[0.42, 0.55, 1], [0.40, 0.85, 0.85], [0.95, 0.60, 0.80], [0.97, 0.80, 0.45], [0.72, 0.62, 1], [0.97, 0.80, 0.45], [0.95, 0.60, 0.80]], M = TN.map((c, i) => bubble(g1, 4 + i, c)), POS: [number, number, number, number][] = [[0, 0, 0, 1.95], [-0.55, 0.15, 0.1, 1.05], [-0.80, 0.10, 0.25, 0.50], [-0.14, 0.42, 0.30, 0.34], [0.95, -0.55, 0.45, 0.62], [0.95, -0.55, 0.5, 0.26], [0.72, 0.85, 0.3, 0.42]]; const st = stars(s);
			const T = ring(1.25, 0.52) as any, TG = new THREE.Group(); TG.add(T); g2.add(TG); const on = (a: number, b: number, o: THREE.Vector3, r = 1.02) => o.set((1.25 + 0.52 * r * Math.cos(b)) * Math.cos(a), 0.52 * r * Math.sin(b), (1.25 + 0.52 * r * Math.cos(b)) * Math.sin(a)), A = [1.05, 0.9], B = [2.55, 1.35], pa = bead(V(), 'gold', 0.075, 12), pb = bead(V(), 'teal', 0.075, 12), PT = line(TG, () => {}, 'gold', { width: 3.0, halo: 17, order: 9, waves: 1.0 }, 220), P2 = line(TG, () => {}, 'rose', { width: 2.4, halo: 14, order: 9, waves: 1.0 }, 220), rn = bead(V(), 'gold', 0.06, 13); TG.add(pa, pb, rn); [pa, pb, rn].forEach((b: any) => b.children.forEach((m: any) => (m.material.depthTest = true)));
			const la = s.tex('a', { x: 0, y: 0, s: 66, in: [C.new_ + 1.2, 0.5] }), lb = s.tex('b', { x: 0, y: 0, s: 66, in: [C.new_ + 1.6, 0.5] }), hn = s.word('homotopy type theory', { x: 960, y: 955, s: 84, c: '#f6efdd', in: [C.hott - 0.1, 0.6], out: [C.path + 0.7, 0.5] }), eq = s.tex('a=b', { x: 960, y: 950, s: 92, c: '#f3c46c', in: [C.path + 1.3, 0.7] }), nm = s.word('sets', { x: 960, y: 960, s: 78, c: '#f6efdd', in: [C.sets + 0.6, 0.6], out: C.oth - 0.3 });
			s.on((t) => {
				const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), sw = seg(t, C.oth - 0.2, C.new_ + 0.6); s.orbit(key(t, [[s.a - 1, -14], [s.b + 1, 16]]), lerp(8, 30, sw), lerp(13.5, 12.2, sw), [0, 0, 0], [0, lerp(-50, -60, sw)]); st(0.7 * up * end, t); const k1 = up * end * (1 - seg(sw, 0.1, 0.7)), k2 = seg(sw, 0.35, 1) * end;
				M.forEach((m, i) => { const q = POS[i], gr = seg(t, s.a + 0.2 + 0.42 * i, s.a + 1.2 + 0.42 * i); m.at(q[0] + 0.03 * Math.sin(0.5 * t + 2 * i), q[1] + 0.03 * Math.sin(0.8 * t + i), q[2], q[3] * (0.75 + 0.25 * gr), k1 * gr, 0.5 * win(t, C.sets + 0.28 * i, C.sets + 0.6 + 0.28 * i, 0.2, 0.9)); }); g1.visible = k1 > 0.003; g2.visible = k2 > 0.003; setGlassFade(T, k2); TG.rotation.set(0.42 + 0.05 * Math.sin(0.7 * t), -0.75 + 0.14 * Math.sin(0.55 * t), 0.06); TG.scale.setScalar(1.18); const O = V(); on(A[0], A[1], O); pop(pa, O, seg(t, C.new_ + 1.1, C.new_ + 1.6) * k2); on(B[0], B[1], O); pop(pb, O, seg(t, C.new_ + 1.5, C.new_ + 2.0) * k2); const way = (x: number, o: THREE.Vector3, r = 1.02, m = 0) => on(lerp(A[0], B[0], x), lerp(A[1], B[1], x) + (0.55 + 0.42 * m) * Math.sin(Math.PI * x), o, r), u = seg(t, C.new_ + 2.0, C.new_ + 3.6), bd = Math.sin(0.9 * (t - C.path)) * lerp(1.1, 0.5, seg(t, C.two, C.path)), hl = win(t, C.path - 0.2, C.path + 2, 0.4, 0.8); PT.lay((x: number, o: THREE.Vector3) => way(x, o, 1.02, bd)); PT.at(t, u, (1.0 + 0.5 * hl) * k2); P2.at(t, 0, 0); way((t * 0.5) % 1, O, 1.03, bd); pop(rn, O, seg(t, C.path - 0.1, C.path + 0.4) * k2 * Math.sin(Math.PI * ((t * 0.5) % 1)));
				TG.updateMatrixWorld(true); [[A, la, -44, -30], [B, lb, 46, -34]].forEach(([q, l, dx, dy]: any) => { on(q[0], q[1], O, 1.1); const p = s.px(TG.localToWorld(O.clone())); l.q.x = p[0] + dx; l.q.y = p[1] + dy; l.o = end; }); eq.o = hn.o = end; nm.o = end;
			});
			void [C.soon, C.hott, TAU];
		}
	},
	/* a whole subject down there */
	under: {
		a: C.know - 0.35, b: words('rules')("and once you've seen") - 0.35,
		async make(s) { const B = await pic(s, 'cathedral', 2, { rim: 0.75 }), t1 = s.word('the foundations', { x: 1480, y: 430, s: 92, c: '#f6efdd', in: [C.name + 0.1, 0.7] }), t2 = s.word('of mathematics', { x: 1480, y: 540, s: 92, c: '#f6efdd', in: [C.name + 0.45, 0.7] }); s.on((t) => { const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), mv = seg(t, C.name - 1.2, C.name + 0.2), z = 1560, h = (z * 16) / 9, fy = key(t, [[s.a - 1, 0.52], [C.name, 0.70], [s.b + 1, 0.795]]); B.at({ x: lerp(960, 640, mv), y: 540 + (0.5 - fy) * h, w: z, k: up * end, clip: [lerp(400, -400, mv), -400, lerp(1520, 1200, mv), 1480], soft: 440 }); [t1, t2].forEach((o) => (o.o = end)); }); void [C.floor, C.fin, clamp]; }
	}
};
