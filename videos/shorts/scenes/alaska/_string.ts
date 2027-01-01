import { WB, lens, mx, my, ux, uy } from '../v1/tall';
void [WB, lens, mx, my, ux, uy];
// space from the inside: cubes, four around every edge, then five, then three; then the three worlds again and where each one is right; Riemann's question, and the sun of Einstein
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, line, straight, bead } from '../v8/kit';
import { stand } from '../v7/hs';
import { who } from '../v1/who';
import { inside, step, turn, chain, look, star, HALF, type Kind } from '../v8/inside';
import { surf, straightest } from '../v8/surf';
import { laid, great2, type Emb } from '../v8/lay';
import { Earth, picture } from '../v5/globe';
import { sunball } from '../v8/sunball';
import { stars } from '../v8/stars';
const w = words('inside');
const W = { go: w("let's go inside"), first: w('first a space as'), build: w('we build it out of'), edge: w('around every edge there are'), of: w('four of them'), fly: w('you can fly through'), five: w('and now we want five'), ev2: w('around every edge in our'), our: w("in our space that's"), many: w("that's one too many"), bol: w("in bolyai's they fit"), fit: w('they fit exactly'), large: w('every one of these cubes'), one: w("the one that we're"), room: w("there's just so much"), flat: w('in the flat space'), hund: w('a hundred and twenty'), here: w("in here it's six"), now3: w('and now only three'), ev3: w('around every edge that'), closes: w('that world closes up'), eight: w('eight cubes and'), wall: w("there's no wall"), ahead: w('but if you fly'), back: w('you come back from'), noth: w('and if nothing was'), head: w('the back of your'), down: w('upside down'), three: w('three geometries and'), which: w('which one is the'), dep: w('that depends on'), paper: w('on a sheet of paper'), fl: w('on a flight from'), tok: w('to tokyo'), ball: w('take the ball'), al: w("or you'll wonder"), stars: w('and out there between'), y54: w('in 1854'), curved: w('what would happen if'), nearly: w('and nearly flat in'), cur: w('back then that was'), sixty: w('and sixty years later'), ein: w('albert einstein needed'), sun: w('the sun bends the'), light: w('so light that passes'), cway: w('has to take a'), ecl: w('in 1919 during'), could: w('people could see'), st2: w('the stars beside the'), where: w('where they belonged') };
const pop = (b: any, P: THREE.Vector3, k: number) => { b.position.copy(P); b.scale.setScalar(Math.max(1e-3, k)); b.visible = k > 0.01; };
const real = (b: any) => { b.children.forEach((m: any) => (m.material.depthTest = true)); return b; };
const q45 = () => new THREE.Matrix4().makeRotationZ(Math.PI / 4), LE: Record<Kind, number> = { flat: HALF.flat * Math.SQRT2, hyp: Math.atanh(Math.tanh(HALF.hyp) * Math.SQRT2), ball: Math.atan(Math.tan(HALF.ball) * Math.SQRT2) };
/** the traveller: z along the row of cubes; e = 0: in the middle of the cube, e = 1: beside an edge, looking along it */
const at = (k: Kind, z: number, e: number, tx = 0, ty = 0, back = 1.35) => chain(step(k, 2, z), q45(), step(k, 0, LE[k] * e), q45().invert(), turn(0.085 * e + tx, 0.065 * e + ty), step(k, 2, back * e));
/** after one cube everything looks the same again: count from there, so that nothing gets inexact */
const wrap = (k: Kind, z: number) => { const d = 2 * HALF[k]; return z - d * Math.round(z / d); };
const wob = (t: number, a = 1): [number, number] => [0.17 * a * Math.sin(0.31 * t), 0.26 * a * Math.sin(0.23 * t + 0.6)];
/** the numbers in the cubes around the edge */
/** a soft dark patch behind writing */
const shade = (s: any, order: number) => { const u = { R: { value: new THREE.Vector4() }, k: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: Object.assign(u, { bW: WB }), vertexShader: 'uniform vec3 bW; varying vec2 q; void main(){ q=(vec2((position.x+1.)*540.,(1.-position.y)*960.)-bW.xy)/bW.z+vec2(960.,540.); gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform vec4 R; uniform float k; varying vec2 q; void main(){ vec2 d=(q-R.xy)/R.zw; gl_FragColor=vec4(.016,.026,.070,exp(-pow(dot(d,d),1.6))*k); }' })); m.frustumCulled = false; m.renderOrder = order; s.add(m); return (x: number, y: number, rx: number, ry: number, k: number) => { u.R.value.set(x, y, rx, ry); u.k.value = k; m.visible = k > 0.003; }; };
const digits = (s: any, n: number, T0: number, dt: number, out: number, last?: string) => Array.from({ length: n }, (_, i) => s.word(String(i + 1), { x: 0, y: 0, s: 110, c: i === n - 1 && last ? last : '#f6efdd', in: [T0 + dt * i, 0.35], out }));
export const shots: Record<string, Shot> = {
	four: {
		a: W.go - 0.15, b: W.bol + 0.55,
		async make(s) {
			const k: Kind = 'flat', d = HALF[k], I = inside(s), ST = star(k), Z2 = -8 * d, ST2 = ST.map((M) => chain(step(k, 2, Z2), M)), A = digits(s, 4, W.of - 0.9, 0.38, W.fly - 0.1), B = digits(s, 4, W.five + 0.9, 0.30, W.bol + 0.1), F = s.word('5', { x: 0, y: 0, s: 110, c: '#f28db6', in: [W.five + 2.25, 0.35], out: W.bol + 0.1 });
			s.on((t) => {
				const up = seg(t, s.a, s.a + 1.2), end = 1 - seg(t, s.b - 0.95, s.b - 0.05), z = key(t, [[s.a - 1, 3.6], [W.build + 1.2, 0], [W.fly - 0.2, 0], [W.five + 0.8, Z2], [s.b + 1, Z2]]), e = seg(t, W.first + 0.6, W.build + 1.4) * (1 - seg(t, W.fly - 0.3, W.fly + 2.0)) + seg(t, W.five - 1.0, W.five + 1.0), [tx, ty] = wob(t), c = at(k, z, e, tx * (1 - e) + 0.03 * Math.sin(0.5 * t) * e, ty * (1 - e) + 0.04 * Math.sin(0.4 * t) * e), two = t > W.fly + 2.5, S2 = two ? ST2 : ST;
				I.at(t, k, up * end, c, { lamp: chain(c, step(k, 2, -0.9)), cen: S2, pane: S2.map((_, i) => (two ? seg(t, W.five + 0.9 + 0.30 * i, W.five + 1.4 + 0.30 * i) : seg(t, W.of - 0.9 + 0.38 * i, W.of - 0.4 + 0.38 * i) * (1 - seg(t, W.fly - 0.2, W.fly + 1.0)))) }); const pl = (N: any[], S: THREE.Matrix4[], o: number) => N.map((n, i) => { const P = look(k, c, chain(S[i], q45(), step(k, 0, LE[k] * 0.34))); n.q.x = P[0]; n.q.y = P[1]; n.o = P[2] > 0.05 ? o : 0; return P; }); pl(A, ST, two ? 0 : end); const P = pl(B, ST2, two ? end : 0), x = (P[3][0] + P[0][0]) / 2, y = (P[3][1] + P[0][1]) / 2, sh = t > W.many - 0.1 ? 11 * Math.sin(21 * (t - W.many)) * Math.exp(-2.2 * (t - W.many + 0.1)) : 0; /* the fifth has no room left */ F.q.x = x + sh; F.q.y = y; F.o = two ? end : 0;
			});
			void [W.edge, W.ev2, W.our];
		}
	},
	five: {
		a: W.bol - 0.40, b: W.now3 + 0.45,
		async make(s) {
			const k: Kind = 'hyp', I = inside(s), ST = star(k), N = digits(s, 5, W.bol + 0.35, 0.30, W.fit + 1.55, '#f3c46c'), SHD = shade(s, 8), n0 = s.word('four steps away', { x: 1500, y: 775, s: 54, it: true, c: '#dfe6ff', in: [W.flat + 0.6, 0.6], out: W.now3 - 0.9 }), n1 = s.word('128', { x: 1360, y: 890, s: 104, c: '#f6efdd', in: [W.hund, 0.5], out: W.now3 - 0.9 }), m1 = s.word('flat', { x: 1360, y: 975, s: 46, it: true, c: '#aab4d6', in: [W.hund + 0.1, 0.5], out: W.now3 - 0.9 }), n2 = s.word('660', { x: 1640, y: 890, s: 104, c: '#f3c46c', in: [W.here + 0.5, 0.5], out: W.now3 - 0.9 }), m2 = s.word('in here', { x: 1640, y: 975, s: 46, it: true, c: '#aab4d6', in: [W.here + 0.6, 0.5], out: W.now3 - 0.9 });
			s.on((t) => {
				const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.9, s.b - 0.05), T0 = W.fit + 2.0, e = 1 - seg(t, T0, T0 + 2.6), x = Math.max(0, t - T0), z = -(0.40 * x - 0.40 * 1.6 * (1 - Math.exp(-x / 1.6))), [tx, ty] = wob(t), c = at(k, wrap(k, z), e, tx * (1 - e) + 0.03 * Math.sin(0.5 * t) * e, ty * (1 - e) + 0.04 * Math.sin(0.4 * t) * e), near = z > -HALF[k] * 0.9; I.at(t, k, up * end, c, { lamp: chain(c, step(k, 2, -0.9)), cen: ST, pane: ST.map((_, i) => (near ? 1 : 0) * seg(t, W.bol + 0.35 + 0.30 * i, W.bol + 0.85 + 0.30 * i) * (1 - seg(t, T0 - 0.2, T0 + 1.0))) }); N.forEach((n, i) => { const P = look(k, c, chain(ST[i], q45(), step(k, 0, LE[k] * 0.34))); /* five cubes stand narrow: a number moves to where its cube is open, so that it touches no beam */ const M = [[0, 0], [185, -20], [0, 0], [45, -60], [-135, -5]][i]; n.q.x = P[0] + M[0]; n.q.y = P[1] + M[1]; n.o = P[2] > 0.05 && near ? end : 0; }); SHD(1500, 885, 430, 205, 0.86 * seg(t, W.flat + 0.3, W.flat + 1.2) * (1 - seg(t, W.now3 - 1.0, W.now3 - 0.3))); [n0, n1, m1, n2, m2].forEach((o) => (o.o = end));
			});
			void [W.large, W.one, W.room, clamp];
		}
	},
	closed: {
		a: W.now3 - 0.45, b: W.three + 0.35,
		async make(s) {
			const k: Kind = 'ball', I = inside(s), ST = star(k), N = digits(s, 3, W.now3 + 0.75, 0.40, W.closes - 0.1); await I.own('/v8/ownhead.webp');
			s.on((t) => {
				const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.9, s.b - 0.05), e = 1 - seg(t, W.closes - 0.2, W.closes + 1.8), z = -key(t, [[W.closes - 0.2, 0], [W.closes + 1.8, 0.35], [W.back + 0.6, 2 * Math.PI - 0.05], [s.b + 1, 2 * Math.PI + 0.45]]), [tx, ty] = wob(t, 0.8 * (1 - seg(t, W.ahead - 0.5, W.back))), c = at(k, z, e, tx * (1 - e) + 0.03 * Math.sin(0.5 * t) * e, ty * (1 - e) + 0.04 * Math.sin(0.4 * t) * e, 1.0), hk = seg(t, W.back - 0.4, W.back + 1.3);
				I.at(t, k, up * end, c, { lamp: chain(c, step(k, 2, -0.6)), cen: ST, fog: 4.4, r: 0.019, fov: lerp(62, 80, seg(t, W.closes - 0.2, W.closes + 1.8)), pane: ST.map((_, i) => seg(t, W.now3 + 0.75 + 0.40 * i, W.now3 + 1.25 + 0.40 * i) * (1 - seg(t, W.closes - 0.3, W.closes + 0.9))), eight: seg(t, W.closes + 0.6, W.eight + 0.8) * (1 - 0.35 * hk), own: [2 * Math.PI - 0.45, 0.78, 0.17 + 0.012 * Math.sin(0.7 * t), hk] }); N.forEach((n, i) => { const P = look(k, c, chain(ST[i], q45(), step(k, 0, LE[k] * 0.56)), lerp(62, 80, seg(t, W.closes - 0.2, W.closes + 1.8))); n.q.x = P[0]; n.q.y = P[1]; n.o = P[2] > 0.05 ? end : 0; });
			});
			void [W.ev3, W.wall, W.noth, W.head, W.down];
		}
	},
	/* three spaces through three round windows */
	windows: {
		a: W.three - 0.45, b: W.paper - 0.25,
		async make(s) {
			const K: Kind[] = ['flat', 'hyp', 'ball'], I = K.map((_, i) => inside(s, 2 + i)), X = [345, 960, 1575], nm = ['flat', 'Bolyai’s world', 'closed'].map((x, i) => s.word(x, { x: X[i], y: 880, s: 64, c: '#f6efdd', in: [W.three + 0.3 + 0.3 * i, 0.6] }));
			s.on((t) => { s.orbit(0, 0, 14); const up = seg(t, s.a, s.a + 1.0), end = 1 - seg(t, s.b - 0.6, s.b - 0.05); K.forEach((k, i) => { const z = -[0.34, 0.34, 0.26][i] * (t - s.a), [tx, ty] = wob(t + 3 * i), c = at(k, k === 'ball' ? z : wrap(k, z), 0, tx, ty), ok = seg(t, s.a + 0.2 * i, s.a + 1.0 + 0.2 * i); I[i].at(t, k, ok * end, c, { win: [X[i], 480, 282], lamp: chain(c, step(k, 2, -0.8)), eight: k === 'ball' ? 1 : 0, fog: k === 'ball' ? 4.4 : undefined, r: k === 'ball' ? 0.019 : undefined, fov: k === 'ball' ? 84 : 66 }); nm[i].o = end; }); void up; });
			void [W.which, W.dep];
		}
	},
	/* a sheet of paper; and a flight from New York to Tokyo, over Alaska */
	flight: {
		a: W.paper - 0.35, b: W.stars - 0.3,
		async make(s) {
			const R = 2.35, ER = new Earth(s, await picture('/v5/earth.webp'), R), g = ER.g, pt = (lon: number, lat: number, r = 1.0) => { const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(R * r); }, NY = pt(-73.9, 40.7), TK = pt(139.7, 35.7), om = NY.angleTo(TK), gc = (x: number, r = 1.0) => NY.clone().multiplyScalar(Math.sin((1 - x) * om) / Math.sin(om)).addScaledVector(TK, Math.sin(x * om) / Math.sin(om)).setLength(R * r), nn = NY.clone().cross(TK).normalize(), [EF] = great2(nn, R * 1.0015, NY), FL = laid(g, 'gold', { n: 360, order: 8, w: 0.017 }), RH = laid(g, 'blue', { n: 360, order: 7, w: 0.010 }), dots = [NY, TK].map((p, i) => { const b = real(bead(V(), i ? 'teal' : 'gold', 0.050, 12)); b.position.copy(p); g.add(b); return b; }); const T = await new THREE.TextureLoader().loadAsync('/v8/c_plane.webp'); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 16; const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.50), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { T: { value: T }, k: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D T; uniform float k; varying vec2 q; void main(){ vec4 c=texture2D(T,q); gl_FragColor=vec4(c.rgb*1.05,c.a*k); }' })); pm.renderOrder = 15; g.add(pm);
			/* the other way: along one and the same compass course, as it is straight on the sheet; a place on the globe from longitude and latitude in radians */ const LL: Emb = (a, b, o) => o.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(R * 1.0012), rad = Math.PI / 180, D = stand(s), PS = surf(D.g, 20, 20, 'square', 30, [10, 10]), TR = [0, 1, 2].map(() => line(D.g, () => {}, 'gold', { width: 2.8, halo: 15, order: 33, depth: false }, 50)), nm = ['New York', 'Tokyo', 'Alaska'].map((x, i) => s.word(x, { x: 0, y: 0, s: 50, a: (['r', 'l', 'c'] as any)[i], c: '#f6efdd', in: [[W.fl + 0.6, W.tok + 0.1, W.al + 0.9][i], 0.5] }));
			s.on((t) => {
				const up = seg(t, s.a, s.a + 0.9), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), pg = 1 - seg(t, W.fl - 0.5, W.fl + 0.4), u = 1; s.orbit(0, 0, lerp(15.5, 13.2, seg(t, W.fl, W.al + 1))); D.at(); const lon = key(t, [[W.fl - 1, -60], [W.fl + 1, -95], [W.al + 1.8, -165], [s.b + 1, -172]]); ER.at(t, lon, 0.0, (1 - pg) * end); ER.tilt.rotation.x = 0.90; ER.tilt.visible = pg < 0.999; FL.at(t, EF, (x) => [om * x, (1 - seg(t, W.al + 0.6, W.al + 2.0)) * (0.34 * Math.sin(Math.PI * x) * Math.cos(5.5 * x + 0.5) + 0.05 * Math.sin(2 * t) * Math.sin(2 * Math.PI * x))], { u, k: 1.25 * (1 - pg) * end, hid: 0 }); RH.at(t, LL, (x) => [(-73.9 + x * (139.7 - 360 + 73.9)) * rad, (40.7 + x * (35.7 - 40.7)) * rad], { u: 1, k: 0 * end * (t > W.al - 0.2 ? 1 : 0), hid: 0 }); dots.forEach((b, i) => { const k = seg(t, [W.fl + 0.5, W.tok][i], [W.fl + 1.0, W.tok + 0.5][i]) * end; b.scale.setScalar(Math.max(1e-3, k)); (b as any).visible = k > 0.01; });
				const p = gc(u, 1.022), q = gc(Math.min(1, u + 0.004), 1.022), n = p.clone().normalize(), f = q.clone().sub(gc(Math.max(0, u - 0.004), 1.022)).normalize(), r = n.clone().cross(f); pm.matrixAutoUpdate = false; pm.matrix.makeBasis(f, r, n).setPosition(p); (pm.material as any).uniforms.k.value = (1 - pg) * end * seg(u, 0.005, 0.03) * (1 - seg(u, 0.985, 1)); pm.visible = false; g.updateMatrixWorld(true); const W1 = (v: THREE.Vector3) => s.px(g.localToWorld(v.clone())); const a = W1(NY), b = W1(TK), c = W1(pt(-152, 65)); /* the names stand outside the globe, at the height of their city */ const dc = s.cam.position.length(), rg = ((540 / Math.tan((s.cam.fov * Math.PI) / 360)) * R) / Math.sqrt(dc * dc - R * R), ho = (y: number) => Math.sqrt(Math.max(0, rg * rg - (y - 540) ** 2)) + 30; void ho; nm[0].q.x = a[0] + 50; nm[0].q.y = a[1] - 90; nm[1].q.x = b[0] - 66; nm[1].q.y = b[1] + 74; nm[2].q.x = c[0] + 14; nm[2].q.y = c[1] + 130; nm.forEach((o) => (o.o = end));
				const kp = up * pg * end, c0 = D.P(960, 540); PS.at(t, (x, y, o) => { const X = (x - 0.5) * 4.6, Y = (y - 0.5) * 3.6, e = 0.06 * Math.sin(1.1 * t); return o.set(c0.x + X * Math.cos(e) - Y * Math.sin(e), c0.y + X * Math.sin(e) + Y * Math.cos(e), 0); }, { k: kp }); const V3 = [D.P(700, 740), D.P(1230, 700), D.P(900, 350)]; TR.forEach((l, i) => { l.lay(straight(V3[i], V3[(i + 1) % 3])); l.at(t, seg(t, s.a + 0.5 + 0.35 * i, s.a + 1.0 + 0.35 * i), 1.15 * kp); });
			});
			void W.ball;
		}
	},
	/* Riemann: curved in one place, nearly flat in another */
	riemann: {
		a: W.stars - 0.35, b: W.sixty + 0.4,
		async make(s) {
			const S = surf(s, 170, 140, 'square', 3, [26, 21]), PO = await who(s, 'riemann', { x: 380, y: 400, w: 580, in: [W.y54 - 0.1, 1.1], size: 60 }), st = stars(s), LT = real(bead(V(), 'gold', 0.060, 14)), GL = laid(s, 'gold', { n: 420, w: 0.016 }); s.add(LT);
			s.on((t) => { const up = seg(t, s.a, s.a + 1.2), end = 1 - seg(t, s.b - 0.7, s.b - 0.05), e = seg(t, W.curved - 0.3, W.curved + 2.0), f = (x: number, z: number) => e * (1.05 * Math.exp(-((x + 1.35) ** 2 + (z + 0.2) ** 2) / 0.62) - 0.62 * Math.exp(-((x + 0.1) ** 2 + (z - 1.35) ** 2) / 0.5) + 0.03 * Math.sin(1.4 * x + 0.3) * Math.cos(1.2 * z)), E: Emb = (x, z, o) => o.set(x, f(x, z), z); st(0.8 * up * end, t); s.orbit(key(t, [[s.a - 1, -24], [s.b + 1, 14]]), 33, 17.9, [0, -0.1, 0], [lerp(0, 310, seg(t, W.y54 - 1.2, W.y54 - 0.1)), 10]); S.at(t, (u, v, o) => E((u - 0.5) * 6.4, (v - 0.5) * 5.2, o), { k: up * end }); const P = straightest(f, [-3.25, -0.62], 0.10, 7.6, 260), wy = (x: number): [number, number] => { const q = clamp(x, 0, 0.999999) * (P.length - 1), i = Math.floor(q); return [lerp(P[i].x, P[i + 1].x, q - i), lerp(P[i].z, P[i + 1].z, q - i)]; }, rim = (x: number, z: number) => Math.min(3.2 - Math.abs(x), 2.6 - Math.abs(z)), g = seg(t, W.curved + 0.9, W.cur + 1.4); GL.at(t, E, wy, { u: g, k: 1.2 * end * (g > 0 ? 1 : 0) }, rim); const [x, z] = wy(g), o = V(); E(x, z, o); pop(LT, o, (g > 0.01 && rim(x, z) > 0 ? 1 : 0) * end); PO.forEach((x) => (x.o = end)); PO[0].dy = 4 * Math.sin(0.6 * t); });
			void W.nearly;
		}
	},
	/* the sun lies in its dent; light that passes close to it has to take a curved way, and the star seems to stand somewhere else */
	einstein: {
		a: W.sixty - 0.1, b: words('choose')("so axioms aren't") - 0.3,
		async make(s) {
			const S = surf(s, 200, 170, 'square', 3, [30, 25]), SUN = await sunball(s, 6), st = stars(s), PO = await who(s, 'einstein', { x: 1575, y: 400, w: 560, in: [W.ein - 0.35, 1.1], size: 60 }), L = laid(s, 'ivory', { n: 520, w: 0.016, order: 9 }), ST = real(bead(V(), 'gold', 0.095, 14)), GH = real(bead(V(), 'teal', 0.095, 14)), EA = real(bead(V(), 'blue', 0.10, 14)), HD = real(bead(V(), 'ivory', 0.06, 15)), DT = Array.from({ length: 34 }, () => real(bead(V(), 'teal', 0.022, 9))); s.add(ST, GH, EA, HD, ...DT); const AA = 1.10, BB = 0.36, f0 = (x: number, z: number) => -AA / Math.sqrt(x * x + z * z + BB), base = f0(3.2, 2.4), f1 = (x: number, z: number) => f0(x, z) - base;
			/* the ball of the sun lies in the dent and touches it */ const RS = 0.50; let yc = -9; for (let r = 0; r < RS; r += 0.005) yc = Math.max(yc, f1(r, 0) + Math.sqrt(RS * RS - r * r));
			/* which way does the light of the star take to us? try the directions until it arrives */ const P0: [number, number] = [-2.7, -2.15], P1: [number, number] = [2.55, 2.05]; let best = 1e9, A = 0; for (let j = 0; j <= 1400; j++) { const a = -0.25 + (0.85 * j) / 1400; const P = straightest(f1, P0, a, 9.5, 130); let m = 1e9, near = 1e9; for (const p of P) { m = Math.min(m, Math.hypot(p.x - P1[0], p.z - P1[1])); near = Math.min(near, Math.hypot(p.x, p.z)); } if (near > 0.62 && m < best) { best = m; A = a; } } if (best > 0.06) throw new Error('einstein: the light does not arrive: ' + best.toFixed(3)); const PP = straightest(f1, P0, A, 9.5, 700); let last = 0, md = 1e9; PP.forEach((p, i) => { const d = Math.hypot(p.x - P1[0], p.z - P1[1]); if (d < md) { md = d; last = i; } }); const P = PP.slice(0, last + 1), wy = (x: number): [number, number] => { const q = clamp(x, 0, 0.999999) * (P.length - 1), i = Math.floor(q); return [lerp(P[i].x, P[i + 1].x, q - i), lerp(P[i].z, P[i + 1].z, q - i)]; }, e1 = P[P.length - 1], e0 = P[P.length - 30], dx = e0.x - e1.x, dz = e0.z - e1.z, dn = Math.hypot(dx, dz), far = (-2.62 - e1.z) / (dz / dn), gx = e1.x + (dx / dn) * far, gz = e1.z + (dz / dn) * far;
			const n1 = s.word('where it is', { x: 0, y: 0, s: 44, it: true, c: '#f3c46c', in: [W.st2 - 0.1, 0.5] }), n2 = s.word('where we see it', { x: 0, y: 0, s: 44, it: true, c: '#5fd6cf', in: [W.st2 + 0.9, 0.5] });
			s.on((t) => {
				const up = seg(t, s.a, s.a + 1.2), end = 1 - seg(t, s.b - 0.8, s.b - 0.05), e = seg(t, W.sun - 0.5, W.sun + 1.3), E: Emb = (x, z, o) => o.set(x, e * f1(x, z), z); st(0.8 * up * end, t); s.orbit(key(t, [[s.a - 1, -9], [s.b + 1, 4]]), 34, 16.3, [0, -0.55, 0], [-310, 10]); S.at(t, (u, v, o) => E((u - 0.5) * 6.6, (v - 0.5) * 5.4, o), { k: up * end });
				/* before space gives way the sun hangs over it, then it sinks into its dent; the edge in front of it hides its foot */ const Y = lerp(RS + 0.25, yc, e), C = V(0, Y, 0), c = s.px(C), t1 = s.px(C.clone().add(V(0, 0, 0)).addScaledVector(new THREE.Vector3().setFromMatrixColumn(s.cam.matrixWorld, 0), RS)), ndc = C.clone().project(s.cam).z; SUN.at(t, c[0], c[1], Math.hypot(t1[0] - c[0], t1[1] - c[1]), up * end, { z: ndc, ecl: seg(t, W.ecl - 0.2, W.could) });
				const g = seg(t, W.light + 0.1, W.cway + 1.9); L.at(t, E, wy, { u: g, k: 1.25 * end * (g > 0 ? 1 : 0), hid: 0.8 }); const o = V(); E(P0[0], P0[1], o); pop(ST, o, seg(t, W.sun + 1.0, W.sun + 1.6) * end * (1 + 0.15 * Math.sin(5 * t))); const q1 = s.px(o); E(P1[0], P1[1], o); pop(EA, o, seg(t, W.sun + 1.2, W.sun + 1.8) * end); { const [x, z] = wy(g); E(x, z, o); pop(HD, o, (g > 0.01 && g < 0.99 ? 1 : 0) * end); }
				/* we look back along the last stretch, straight on: there we see the star */ const b = seg(t, W.could + 0.2, W.st2 + 0.9); DT.forEach((d, i) => { const x = (i + 1) / (DT.length + 1), px = lerp(e1.x, gx, x), pz = lerp(e1.z, gz, x); pop(d, V(px, lerp(f1(e1.x, e1.z), f1(gx, gz), x) + 0.01, pz), seg(b, x * 0.9, x * 0.9 + 0.1) * end); }); const G = V(gx, f1(gx, gz), gz); pop(GH, G, seg(t, W.st2 + 0.7, W.st2 + 1.2) * end * (1 + 0.15 * Math.sin(5 * t + 1))); const q2 = s.px(G); n1.q.x = q1[0] - 20; n1.q.y = q1[1] - 84; n2.q.x = q2[0] + 60; n2.q.y = q2[1] - 74; n1.o = n2.o = end; PO.forEach((x) => (x.o = end)); PO[0].dy = 4 * Math.sin(0.6 * t);
			});
			void [W.where, win];
		}
	}
};
