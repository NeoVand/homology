// who is talking; the mortar between the stones; and three people on a train through Scotland
import { llama } from './anim';
import { reel } from './reel';
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, line, bead, cornerMark } from './kit';
import { stand } from '../v7/hs';
import { pic } from './pic';
import { house, SPOT } from './house';
import { spiral } from './domino';
import { ground } from './stairs';
import { arrow, way } from './arrow';
import { train } from '../v4/train';
const smooth = (x: number) => x * x * (3 - 2 * x);
const load = async (u: string) => { const T = await new THREE.TextureLoader().loadAsync(u); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 16; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; return T; };
const w = words('end'), GO = '#f3c46c', IV = '#f6efdd', TE = '#5fd6cf';
export const Z = { a: w('so when you open'), ax: w('an axiom tells'), de: w('a definition gives'), le: w('a lemma is a'), th: w('a theorem is the'), co: w('a corollary is'), if_: w("and when there's"), way: w('look at which'), what: w("what we haven't"), mo: w('the mortar'), how: w('how does one'), can: w('how can a few'), pr: w("that's what a proof"), p3: w("and that's the third"), more: w('and one more thing'), ast: w('an astronomer a'), phy: w('a physicist'), mat: w('and a mathematician'), sco: w('through scotland'), out: w('and out of the'), see: w('they see a black'), ori: w('in the original'), tod: w("today it's a llama"), hi: w('how interesting'), s1: w('in scotland llamas are'), no: w('no no says'), s2: w('some llamas in'), m0: w('and the mathematician'), s3: w('in scotland there is at'), f1: w('at least one field'), f2: w('and in that field'), f2b: w('at least one llama'), f3: w('and at least one side'), blk: w('of it is black'), right: w('they were right') };
/** the near parapet of the viaduct once more, in front of the train: everything of the picture below its upper edge */
async function front(s: any, name: string, order: number) { const T = await load(`/v8/${name}.webp`), u = { T: { value: T }, R: { value: new THREE.Vector4() }, k: { value: 0 }, l: { value: 1 }, rim: { value: 0.5 }, cx: { value: -1e4 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=vec2((position.x+1.)*960.,(1.-position.y)*540.); gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D T; uniform vec4 R; uniform float k,l,rim,cx; varying vec2 q; void main(){ vec2 v=(q-R.xy)/R.zw+.5; if(v.x<0.||v.x>1.||v.y<0.||v.y>1.) discard; float e=mix(.4042,.3975,smoothstep(.68,1.,v.x)); float a=clamp((v.y-e)*R.w*2.+.5,0.,1.)*(1.-step(.50,v.y)); if(a<=0.) discard; vec3 c=texture2D(T,vec2(v.x,1.-v.y),0.).rgb*l; vec2 z=(q-vec2(960.,540.))/vec2(960.,540.); float r=dot(z*z,z*z); c=mix(c,vec3(5.,8.,20.)/255.,rim*smoothstep(.25,1.7,r)); gl_FragColor=vec4(c,a*k*clamp((q.x-cx)/300.,0.,1.)); }' })); m.renderOrder = order; m.frustumCulled = false; s.add(m); return { m, at(x: number, y: number, W: number, k: number, l: number, cx = -1e4) { u.R.value.set(x, y, W, W * 0.5625); u.k.value = k; u.l.value = l; u.cx.value = cx; m.visible = k > 0.003; } }; }
/** heather close to us, endless: the same strip, each second one mirrored */
async function heath(s: any, order: number) { const P = await Promise.all([0, 1, 2, 3].map(() => pic(s, 'heather', order))); return (x: number, y: number, W: number, k: number, l: number, clip?: [number, number, number, number], blur = 0) => { const n0 = Math.floor(-x / W); P.forEach((p, j) => { const n = n0 + j; p.at({ x: x + (n + 0.5) * W, y, w: W + 1, k, l, flip: ((n % 2) + 2) % 2 === 1, clip, blur }); }); }; }
export const shots: Record<string, Shot> = {
	whois: {
		a: Z.a - 0.35, b: Z.what - 0.3,
		async make(s) {
			const D = stand(s), g = D.g, H = await house(s, 2), M = await pic(s, 'plate', 6), L: [string, number, number, readonly number[], [number, number], 'l' | 'r'][] = [['axiom', Z.ax, Z.de, SPOT.stone(4), [1485, 900], 'l'], ['definition', Z.de, Z.le, [0.365, 0.70], [430, 700], 'r'], ['lemma', Z.le, Z.th, [0.636, 0.62], [1485, 640], 'l'], ['theorem', Z.th, Z.co, [0.402, 0.40], [430, 400], 'r'], ['corollary', Z.co, Z.if_, [0.655, 0.335], [1485, 250], 'l']], it = L.map(([x, a, , , p, d]) => s.word(x, { x: p[0], y: p[1], s: 92, a: d, c: IV, in: [a + 0.1, 0.5], out: [Z.if_ - 0.2, 0.5] })), ln = L.map(() => line(g, () => {}, 'gold', { width: 1.8, halo: 10, waves: 0.8, order: 9, depth: false }, 40)), if_ = s.word('if', { x: 560, y: 520, s: 220, it: true, c: GO, in: [Z.if_ + 0.5, 0.5] }), tn = s.word('then', { x: 1395, y: 520, s: 220, it: true, c: IV, in: [Z.if_ + 0.9, 0.5] }), A = arrow(g, 'gold', { w: 0.075, order: 12 }), P = bead(V(), 'gold', 0.085, 14); g.add(P); P.children.forEach((m: any) => (m.material.depthTest = false));
			s.on((t) => { s.orbit(0, 0, 14); D.at(); const end = 1 - seg(t, s.b - 0.6, s.b - 0.05), up = seg(t, s.a, s.a + 0.9), ou = seg(t, Z.if_ - 0.2, Z.if_ + 0.5), z = key(t, [[s.a - 1, 1.0], [s.b + 1, 1.045]]), h = { x: 960, y: 540, w: 1936 * z }, hi = L.map(([, a, b]) => win(t, a - 0.1, b, 0.4, 0.8)), al = 1 - seg(t, Z.ax - 0.8, Z.ax), on = (i: number) => (0.28 + 0.72 * Math.max(hi[i], 0.8 * al)) * (1 - 0.72 * ou); H.at(t, { ...h, k: up * end, ax: on(0), lem: Math.max(on(2), 0.9 * on(1)), thm: on(3), cor: on(4), l: 1 - 0.62 * ou }); const pd = H.spot(h, SPOT.pillarL); M.at({ x: pd[0], y: pd[1], w: 92 * z, k: up * end * (1 - ou), l: 0.9 + 0.35 * hi[1] });
				L.forEach(([, a, , p, q, d], i) => { const e = H.spot(h, p), x0 = q[0] + (d === 'l' ? -24 : 24), y0 = q[1] + 6; ln[i].lay((x: number, o: THREE.Vector3) => o.copy(D.P(lerp(x0, e[0], x), lerp(y0, e[1], smooth(x))))); ln[i].at(t, seg(t, a, a + 0.6), (0.45 + 0.6 * hi[i]) * end * (1 - ou) * seg(t, a, a + 0.2)); it[i].o = end * lerp(0.62, 1, Math.max(hi[i], 0)); it[i].k = 1 + 0.07 * hi[i]; });
				/* an if has a direction: what one knows runs through the arrow to what one gets */ const a0 = D.P(700, 535), b0 = D.P(1145, 535); A.at(t, way(a0, b0), seg(t, Z.way - 0.2, Z.way + 0.7), end); const c = (t - Z.way - 0.7) / 0.9, f = c - Math.floor(c), on2 = c > 0 && t < s.b - 0.5; P.visible = on2; if (on2) { P.position.copy(a0).lerp(b0, lerp(-0.02, 0.94, f)); P.scale.setScalar(Math.max(1e-3, Math.sin(Math.PI * clamp(f * 1.02)) ** 0.5)); } if_.o = tn.o = end; });
			void clamp;
		}
	},
	/* what holds one stone upon the other */
	mortar: {
		a: Z.what - 0.35, b: Z.can - 0.3,
		async make(s) {
			const T = await load('/v8/mortar.webp'), u = { T: { value: T }, R: { value: new THREE.Vector4(960, 540, 1920, 1080) }, k: { value: 0 }, n: { value: 0 }, t: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=vec2((position.x+1.)*960.,(1.-position.y)*540.); gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform sampler2D T; uniform vec4 R; uniform float k,n,t; varying vec2 q; void main(){ vec2 v=(q-R.xy)/R.zw+.5; vec2 uv=vec2(v.x,1.-v.y); vec3 c=texture2D(T,uv).rgb; vec3 far=texture2D(T,uv,5.).rgb; /* the gold is what is warm in the picture */ float g=smoothstep(.10,.42,c.r-c.b), gf=smoothstep(.0,.30,far.r-far.b); float gray=dot(c,vec3(.3,.59,.11)); vec3 st=mix(c,vec3(.30,.36,.56)*gray*1.15,smoothstep(.02,.14,c.r-c.b)*(1.-g)); /* without light the joints are only dark lines */ vec3 off=mix(st*.62,st*.20,g); /* the light rises through the joints, from course to course */ float y=1.-v.y+.05*sin(v.x*9.+1.3)+.03*sin(v.x*23.); float on=smoothstep(y-.05,y+.10,n); float run=.5+.5*sin(13.*(v.x*.8+v.y*1.1)-2.2*t); vec3 lit=c*(.82+.55*g*run*run); vec3 col=mix(off,lit,on); float ed=exp(-pow((n-y)/.045,2.))*step(n,1.2); col+=vec3(1.,.72,.34)*(g*.9+gf*.10)*ed; vec2 z=(q-vec2(960.,540.))/vec2(960.,540.); float r=dot(z*z,z*z); col=mix(col,vec3(5.,8.,20.)/255.,.72*smoothstep(.25,1.7,r)); gl_FragColor=vec4(col,k); }` })); m.renderOrder = 2; m.frustumCulled = false; s.add(m);
			s.on((t) => { s.orbit(0, 0, 14); const z = key(t, [[s.a - 1, 1.20], [s.b + 1, 1.04]]); u.R.value.set(960 - 30 * (z - 1), 540, 1920 * z, 1080 * z); u.k.value = seg(t, s.a, s.a + 1.0) * (1 - seg(t, s.b - 0.6, s.b - 0.05)); u.t.value = t; u.n.value = lerp(-0.05, 1.35, seg(t, Z.mo - 0.2, Z.how + 2.0)); });
		}
	},
	/* a few lines, and endlessly many cases fall, one after the other */
	many: {
		a: Z.can - 0.35, b: Z.more - 0.3,
		async make(s) { const g = new THREE.Group(); s.add(g); const M = spiral(g, 130, 5), G = ground(s, -0.002, 22), p3 = s.word('Part 3', { x: 960, y: 985, s: 120, c: GO, it: true, in: [Z.p3 + 0.3, 0.7] }); s.on((t) => { const up = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), x = t - s.a - 0.8, dx = 0.066, f = M.front(x, dx), fw = 1 - seg(t, Z.pr, Z.p3 + 1.5); s.orbit(key(t, [[s.a - 1, 46], [s.b + 1, 2]]), key(t, [[s.a - 1, 20], [s.b + 1, 40]]), key(t, [[s.a - 1, 14], [s.b + 1, 32]]), [0.55 * f.x * fw, 0.2, 0.55 * f.z * fw], [0, -115 * (1 - fw)]); G.at(0.8 * up * end, 30, 0, 0.35); M.at(t, x, up * end, dx); p3.o = end; }); }
	},
	/* the night train on the viaduct */
	rail: {
		a: Z.more - 0.35, b: Z.ast - 0.25,
		async make(s) {
			const B = await pic(s, 'highland', 1, { rim: 0.5 }), F = await front(s, 'highland', 30), D = stand(s), T = train({ cars: 3, scale: 0.076, order: 5 }); s.add(T.g);
			s.on((t) => { s.orbit(0, 0, 14); const k = seg(t, s.a, s.a + 0.9) * (1 - seg(t, s.b - 0.55, s.b - 0.05)), z = key(t, [[s.a - 1, 1.24], [s.b + 1, 1.06]]), X = 960 - 110 * (z - 1), Y = 540 + 330 * (z - 1), W = 1920 * z; B.at({ x: X, y: Y, w: W, k, l: 1.0 }); F.at(X, Y, W, k, 1.0); const d = 0.95 * (t - s.a), x = lerp(0, 1, 0) + 560 + 172 * (t - s.a), P = D.P(X + (x - 960) * z, Y + (441 - 540) * z); T.g.position.copy(P); T.g.scale.setScalar(z); T.at(t, d, { k, steam: 0.8 }); });
			void Z.sco;
		}
	},
	/* three people at the window */
	cabin: {
		a: Z.ast - 0.3, b: Z.hi - 0.2,
		async make(s) {
			const F = await pic(s, 'field', 1), L = await reel(s, 'half_turn', 10, 6, 3), SH = await pic(s, 'sheep', 3), He = await heath(s, 4), C = await pic(s, 'compart', 8, { rim: 0.45 });
			s.on((t) => { s.orbit(0, 0, 14); const k = seg(t, s.a, s.a + 0.8) * (1 - seg(t, s.b - 0.55, s.b - 0.05)), g = seg(t, Z.sco - 0.2, Z.see + 1.6), z = lerp(1.03, 1.42, g) + 0.006 * (t - s.a), fx = lerp(960, 1085, g), fy = lerp(540, 455, g), jx = 0.9 * Math.sin(5.3 * t) * Math.sin(1.9 * t), jy = 1.3 * Math.sin(6.1 * t) * Math.sin(1.3 * t), X = (x: number) => 960 + (x - fx) * z + jx, Y = (y: number) => 540 + (y - fy) * z + jy, clip: [number, number, number, number] = [X(360) , Y(78), X(1545), Y(716)], q = t - s.a;
				F.at({ x: X(1160 - 9 * q), y: Y(430), w: 1560 * z, k, l: 0.98, clip }); /* the llama stands in the field and drifts by; for a moment it is a sheep, as in the original */ const lx = X(1330 - 30 * (t - Z.see)), sh = win(t, Z.ori + 0.25, Z.tod - 0.1, 0.45, 0.45), lk = k * seg(t, Z.out - 0.4, Z.out); L.at({ x: lx, y: Y(540), w: 190 * z, k: lk * (1 - sh), l: 1.15, clip }, 0); SH.at({ x: lx, y: Y(576), w: 205 * z, k: lk * sh, l: 1.1, clip }); He(X(371 - 330 * q), Y(722), 900 * z, k, 0.95, clip, 1.2);
				/* who is who: the light goes from one to the next */ const a = seg(t, Z.phy - 0.3, Z.phy + 0.3), b = seg(t, Z.mat - 0.2, Z.mat + 0.4), sx = lerp(lerp(330, 1590, a), 860, b), sy = lerp(lerp(600, 620, a), 700, b), sk = 0.62 * win(t, Z.ast + 0.1, Z.sco, 0.5, 0.8); C.at({ x: X(960), y: Y(540), w: 1920 * z, k, l: 1 + 0.02 * Math.sin(3.1 * t) * Math.sin(7 * t), spot: [X(sx), Y(sy), 330 * z, sk] }); });
		}
	},
	/* what the first one says: all of them. And what the second one says: some */
	claims: {
		a: Z.hi - 0.25, b: Z.m0 - 0.25,
		async make(s) {
			const F = await pic(s, 'field', 1, { rim: 0.5 }), He = await heath(s, 20), Q: [number, number, number, boolean, number][] = [[1290, 640, 190, false, 0], [650, 655, 205, true, 1], [1810, 705, 255, false, 0], [1550, 815, 370, false, 1], [310, 865, 430, false, 0], [990, 905, 480, true, 1]], A = await Promise.all(Q.map((_, i) => llama(s, 3 + 2 * i, true))), B = await Promise.all(Q.map((q, i) => (q[4] ? llama(s, 4 + 2 * i) : null))), f = [s.tex('\\forall', { x: 960, y: 165, s: 210, c: GO, in: [Z.s1 - 0.1, 0.5], out: [Z.no - 0.1, 0.4] }), s.tex('\\exists', { x: 960, y: 165, s: 210, c: TE, in: [Z.s2 - 0.1, 0.5] })];
			s.on((t) => { s.orbit(0, 0, 14); const k = seg(t, s.a, s.a + 0.9) * (1 - seg(t, s.b - 0.55, s.b - 0.05)), q = t - s.a, z = 1.10 + 0.006 * q, dx = -5 * q; F.at({ x: 960 + 20 + dx, y: 560, w: 1920 * z, k }); Q.forEach(([x, y, W, fl], i) => { const on = seg(t, lerp(s.a + 0.2, Z.s1 + 0.6, i / 6), lerp(s.a + 0.2, Z.s1 + 0.6, i / 6) + 0.7), wh = B[i] ? seg(t, Z.no + 0.1 + 0.3 * i, Z.no + 1.1 + 0.3 * i) : 0, X = 960 + (x - 960) * (1 + 0.004 * q) + dx * (0.6 + y / 900), p = { chew: 0.5 - 0.5 * Math.cos(6.5 * t + 2 * i), turn: i % 3 === 2 ? seg(t, Z.no, Z.no + 1) : 0, blink: win(t, Z.s2 + 0.4 * i, Z.s2 + 0.3 + 0.4 * i, 0.1, 0.12) }, a = { x: X, y, w: W, flip: fl, grass: 0.075 * W, l: lerp(0.78, 1.0, (y - 600) / 320) }; A[i].at({ ...a, k: k * on * (wh > 0.999 ? 0 : 1) }, p); B[i]?.at({ ...a, k: k * on * wh }, p); }); He(-60 - 26 * q, 1065, 2100, k, 0.85, undefined, 0.8); f.forEach((o) => (o.o = k)); });
		}
	},
	/* the third one looks up to the ceiling */
	ceiling: {
		a: Z.m0 - 0.3, b: Z.s3 - 0.2,
		async make(s) {
			const F = await pic(s, 'field', 1), L = await reel(s, 'half_turn', 10, 6, 3), He = await heath(s, 4), C = await pic(s, 'compart', 8, { rim: 0.45 });
			s.on((t) => { s.orbit(0, 0, 14); const k = seg(t, s.a, s.a + 0.8) * (1 - seg(t, s.b - 0.55, s.b - 0.05)), q = t - s.a, z = 1.62 + 0.035 * q, fx = 765 + 3 * q, fy = 560 - 26 * smooth(clamp((q - 1) / 3)), jx = 0.9 * Math.sin(5.3 * t) * Math.sin(1.9 * t), jy = 1.3 * Math.sin(6.1 * t) * Math.sin(1.3 * t) /* the sigh: everything sinks a little and comes back */ + 7 * win(t, s.b - 1.5, s.b - 0.6, 0.5, 0.5), X = (x: number) => 960 + (x - fx) * z + jx, Y = (y: number) => 540 + (y - fy) * z + jy, clip: [number, number, number, number] = [X(360), Y(78), X(1545), Y(716)]; F.at({ x: X(1000 - 9 * q), y: Y(430), w: 1560 * z, k, clip }); L.at({ x: X(1190 - 30 * q), y: Y(540), w: 190 * z, k, l: 1.15, clip }, 0); He(X(371 - 330 * q), Y(722), 900 * z, k, 0.95, clip, 1.2); C.at({ x: X(960), y: Y(540), w: 1920 * z, k, l: 1 + 0.02 * Math.sin(3.1 * t) * Math.sin(7 * t), spot: [X(860), Y(640), 420 * z, 0.45 * seg(t, s.a + 0.3, s.a + 1.5)] }); });
		}
	},
	/* at least one field, at least one llama, at least one side. And then we walk round it */
	middle: {
		a: Z.s3 - 0.25, b: Z.right + 6.4,
		async make(s) {
			const F = await pic(s, 'field', 1, { rim: 0.5 }), B = await pic(s, 'highland', 2, { rim: 0.5 }), FR = await front(s, 'highland', 9), L = await reel(s, 'half_turn', 10, 6, 12), He = await heath(s, 20), D = stand(s), T = train({ cars: 3, scale: 0.076, order: 5 }); s.add(T.g); cornerMark(s, Z.right + 1.0); const ou: [number, number] = [Z.blk + 0.9, 0.5], f = [s.tex('\\exists', { x: 760, y: 130, s: 170, c: TE, in: [Z.f1 - 0.1, 0.5], out: ou }), s.tex('\\exists', { x: 960, y: 130, s: 170, c: TE, in: [Z.f2b - 0.1, 0.5], out: ou }), s.tex('\\exists', { x: 1160, y: 130, s: 170, c: TE, in: [Z.f3 - 0.1, 0.5], out: ou })], T1 = Z.blk + 0.9, T2 = T1 + 2.7, sh = 1640;
			s.on((t) => { s.orbit(0, 0, 14); const k = seg(t, s.a, s.a + 0.8) * (1 - seg(t, s.b - 1.4, s.b - 0.1)), q = t - s.a, e0 = clamp((t - T1) / (T2 - T1)), e = e0 * e0 * e0 * (e0 * (6 * e0 - 15) + 10), z = 1.07 + 0.0035 * q, W = 1920 * z, /* at the very end a slow step towards its face */ gg = seg(t, Z.right + 0.9, s.b + 0.6), g = 1 + 0.20 * gg, Gx = (x: number) => 960 + (x - 960) * g, Gy = (y: number) => 300 + (y - 300) * g, xF = 960 + 30 - 4 * Math.min(q, 12) - sh * z * e, xB = 960 + sh * z * (1 - e) - 3 * Math.max(0, t - T2), yB = 590; F.at({ x: xF, y: 560, w: W, k: e < 0.995 ? k : 0 }); const cx = xB - W / 2 + 10; B.at({ x: Gx(xB), y: Gy(yB), w: W * g, k: e > 0.003 ? k : 0, l: 0.9, clip: [cx + 150, -1e4, 1e4, 1e4], soft: 300 }); FR.at(Gx(xB), Gy(yB), W * g, e > 0.003 ? k : 0, 0.9, cx);
				/* the train goes on, over the next viaduct */ const P = D.P(Gx(xB + (250 + 150 * (t - T2 + 0.6) - 960) * z), Gy(yB + (441 - 540) * z)); T.g.position.copy(P); T.g.scale.setScalar(z * g); T.at(t, 0.85 * (t - T2), { k: k * seg(e, 0.55, 0.8), steam: 0.7 });
				/* first its black side, then its white one, then it turns its face to us: half and half */ const u = seg(t, Z.right - 0.35, Z.right + 1.25), /* it stops where its face is half black and half white to the last hair */ i = lerp(54 * e, 25, t > T2 ? u : 0), on = seg(t, Z.f2b - 0.3, Z.f2b + 0.6), dk = seg(t, Z.blk - 0.3, Z.blk + 0.6); L.at({ x: 960, y: Gy(588 + 1.2 * Math.sin(1.7 * t)), w: 650 * g, k: k * on, l: lerp(3.4, 1.12, dk) }, i); He(960 * (1 - g) + g * (-600 + 900 * e - 12 * q), Gy(985), 2300 * g, k, 0.95, undefined, 1.2 * Math.sin(Math.PI * e0)); f.forEach((o) => (o.o = k)); });
			void TE;
		}
	}
};
