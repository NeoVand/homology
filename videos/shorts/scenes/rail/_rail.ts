import { WB, lens, mx, my, ux, uy } from '../v1/tall';
void [WB, lens, mx, my, ux, uy];
// the whole book is a building; the mortar between the stones; and three people on a train through Scotland, in a real landscape
import { THREE, type Shot, words, seg, win, key, lerp, clamp, V, line, bead, cornerMark } from '../v8/kit';
import { stand } from '../v7/hs';
import { pic } from '../v8/pic';
import { AT, building } from '../v8/building';
import { dominoes } from '../v8/dominoes';
import { ground } from '../v8/stairs';
import { arrow, way } from '../v8/arrow';
import { rails, train } from '../v4/train';
import { BED, moor, shadow, stands } from '../v8/moor';
import { llama3 } from '../v8/llama3';
const smooth = (x: number) => x * x * (3 - 2 * x);
const load = async (u: string) => { const T = await new THREE.TextureLoader().loadAsync(u); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 16; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; return T; };
const w = words('end'), dn = words('down'), GO = '#f3c46c', IV = '#f6efdd', TE = '#5fd6cf';
export const Z = { pile: dn("a mathematics book isn't"), bld: dn("it's a building"), tell: dn('and every sentence in it'), a: w('so when you open'), who: w("you know who's talking"), ax: w('an axiom tells'), de: w('a definition is the'), ex: w('so look for an'), le: w('a lemma is a'), rem: w('so remember'), th: w('a theorem is the'), nd: w('ask what it needs'), co: w('a corollary follows'), fr: w('so ask from what'), if_: w("and when there's"), way: w('look at which'), what: w("what we haven't"), mo: w('the mortar'), how: w('how does one'), can: w('how can a few'), cert: w('be certain about'), pr: w("that's what a proof"), p3: w("and that's the third"), more: w('and one more thing'), ast: w('an astronomer a'), phy: w('a physicist'), mat: w('and a mathematician'), sco: w('through scotland'), out: w('and out of the'), see: w('they see a black'), ori: w('in the original'), tod: w("today it's a llama"), hi: w('how interesting'), s1: w('in scotland llamas are'), no: w('no no says'), s2: w('some llamas in'), m0: w('and the mathematician'), s3: w('in scotland there exists'), f1: w('at least one field'), f2: w('and in that field'), f2b: w('at least one llama'), f3: w('and at least one side'), blk: w('of it is black'), right: w('they were right') };
/** the near parapet of the viaduct once more, in front of the train: everything of the picture below its upper edge */
async function front(s: any, name: string, order: number) { const T = await load(`/v8/${name}.webp`), u = { T: { value: T }, R: { value: new THREE.Vector4() }, k: { value: 0 }, l: { value: 1 }, rim: { value: 0.5 }, cx: { value: -1e4 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: Object.assign(u, { bW: WB }), vertexShader: 'uniform vec3 bW; varying vec2 q; void main(){ q=(vec2((position.x+1.)*540.,(1.-position.y)*960.)-bW.xy)/bW.z+vec2(960.,540.); gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D T; uniform vec4 R; uniform float k,l,rim,cx; varying vec2 q; void main(){ vec2 v=(q-R.xy)/R.zw+.5; if(v.x<0.||v.x>1.||v.y<0.||v.y>1.) discard; float e=mix(.4042,.3975,smoothstep(.68,1.,v.x)); float a=clamp((v.y-e)*R.w*2.+.5,0.,1.)*(1.-step(.50,v.y)); if(a<=0.) discard; vec3 c=texture2D(T,vec2(v.x,1.-v.y),0.).rgb*l; vec2 z=(q-vec2(960.,540.))/vec2(960.,540.); float r=dot(z*z,z*z); c=mix(c,vec3(5.,8.,20.)/255.,rim*smoothstep(.25,1.7,r)); gl_FragColor=vec4(c,a*k*clamp((q.x-cx)/300.,0.,1.)); }' })); m.renderOrder = order; m.frustumCulled = false; s.add(m); return { m, at(x: number, y: number, W: number, k: number, l: number, cx = -1e4) { u.R.value.set(x, y, W, W * 0.5625); u.k.value = k; u.l.value = l; u.cx.value = cx; m.visible = k > 0.003; } }; }
/** the black side looks towards the railway (z grows), the head to the right; it stands at the middle of the moor */
const LL = V(0, 0, -16), YAW = Math.PI / 2;
/** the compartment: where a point of its picture lies on the screen, and a camera that looks out of its window */
const cabin = (s: any, t: number, fx: number, fy: number, z: number, sink = 0) => { const jx = 0.9 * Math.sin(5.3 * t) * Math.sin(1.9 * t), jy = 1.3 * Math.sin(6.1 * t) * Math.sin(1.3 * t) + sink, X = (x: number) => 960 + (x - fx) * z + jx, Y = (y: number) => 540 + (y - fy) * z + jy; return { X, Y, look(x: number, turn: number, M: any) { const c = s.cam as THREE.PerspectiveCamera, zo = z / 1.42, F = (540 / Math.tan((c.fov * Math.PI) / 360)) * zo; c.near = 0.1; c.far = 900; c.zoom = zo; lens(c); c.updateProjectionMatrix(); c.position.set(x, M.H(x, 0) * 0 + 2.45, 0); c.rotation.order = 'YXZ'; c.rotation.set(-Math.atan((540 - Y(322)) / F), turn + Math.atan((X(1105) - 960) / F), 0); c.updateMatrixWorld(); } }; };
const eye = (s: any, P: THREE.Vector3, L: THREE.Vector3) => { const c = s.cam as THREE.PerspectiveCamera; c.near = 0.1; c.far = 900; c.zoom = 1; lens(c); c.updateProjectionMatrix(); c.position.copy(P); c.up.set(0, 1, 0); c.lookAt(L); c.updateMatrixWorld(); };
export const shots: Record<string, Shot> = {
	/* it's a building. Who is talking: each level says what it is, and what one asks it */
	book: {
		a: Z.pile + 1.75, b: Z.what - 0.3,
		async make(s) {
			const H = building(s, 4), D = stand(s), g = D.g, L: [string, string, number, number, [number, number], [number, number, number], 'l' | 'r'][] = [['axiom', 'which world?', Z.ax, Z.ax + 1.9, [470, 880], [-3.3, 0.46, 1.66], 'r'], ['definition', 'an example?', Z.de, Z.ex + 0.6, [1480, 235], [1.0, 6.2, 1.2], 'l'], ['lemma', 'remember it', Z.le, Z.rem, [470, 640], [-1.9, 2.5, 1.25], 'r'], ['theorem', 'what does it need?', Z.th, Z.nd + 0.2, [470, 400], AT.hall, 'r'], ['corollary', 'from what?', Z.co, Z.fr + 0.3, [470, 160], [-0.4, 8.95, 0.1], 'r']], A1 = L.map(([x, , a, , p, , d]) => s.word(x, { x: p[0], y: p[1] - 22, s: 88, a: d as any, c: IV, in: [a - 0.05, 0.5] })), A2 = L.map(([, x, , a, p, , d]) => s.word(x, { x: p[0], y: p[1] + 50, s: 54, a: d as any, c: GO, it: true, in: [a - 0.05, 0.5] })), ln = L.map(() => line(g, () => {}, 'gold', { width: 1.7, halo: 9, waves: 0.8, order: 24, depth: false }, 60)), if_ = s.word('if', { x: 1440, y: 630, s: 130, it: true, c: GO, in: [Z.if_ + 0.6, 0.5] }), tn = s.word('then', { x: 1735, y: 630, s: 130, it: true, c: IV, in: [Z.if_ + 0.9, 0.5] }), wy = s.word('which way?', { x: 1585, y: 738, s: 54, it: true, c: GO, in: [Z.way + 0.4, 0.5] }), A = arrow(g, 'gold', { w: 0.06, order: 30 }), P = bead(V(), 'gold', 0.075, 32); g.add(P); P.children.forEach((m: any) => (m.material.depthTest = false));
			s.on((t) => {
				s.orbit(0, 6, lerp(31, 36, seg(t, Z.tell, Z.ax)), [0, 4.5, 0], [0, 24]); D.at(); const end = 1 - seg(t, s.b - 0.7, s.b - 0.05), mv = seg(t, Z.a - 0.5, Z.ax - 0.2), b = (T: number, d: number) => seg(t, T, T + d), dw = (i: number) => win(t, Z.tell + 0.5 + 0.55 * i, Z.tell + 1.4 + 0.55 * i, 0.3, 0.7), hi = L.map(([, , a], i) => win(t, a - 0.2, i < 4 ? [Z.de, Z.le, Z.th, Z.co, 0][i] - 0.1 : Z.if_ - 0.1, 0.5, 0.7)), al = 1 - seg(t, Z.ax - 0.5, Z.ax + 0.2), rest = seg(t, Z.if_ - 0.2, Z.if_ + 0.6), lo = (i: number, j: number) => lerp(0.34, 1, Math.max(al, rest * 0.75, hi[i])) * (1 + 0.8 * Math.max(dw(j), hi[i] * 0.8));
				const B = [b(Z.pile + 2.3, 1.7), b(Z.pile + 3.4, 1.9), b(Z.pile + 4.8, 1.5)], gr = Math.max(al * 0.8, hi[0], rest * 0.6) + 0.6 * dw(3); H.at(t, V(lerp(0, 0.9, mv), 0, 0), -0.32 + 0.16 * Math.sin(0.10 * (t - Z.tell)), 1.06, { k: end, st: [0, 1, 2, 3, 4].map((i) => seg(t, s.a + 0.1 * i, s.a + 0.8 + 0.1 * i)), on: [0, 1, 2, 3, 4].map(() => lerp(0.30, 1, Math.min(1, gr))), built: B, lit: [B[0] * lo(2, 2), B[1] * lo(3, 1), B[2] * lo(4, 0)], pk: 0.42 * hi[1], plan: [...[0, 1, 2].map((j) => (hi[1] > 0.003 ? seg(t, Z.de - 0.2 + 0.25 * j, Z.de + 0.9 + 0.25 * j) : 0)), 0], mir: 0.9 }); H.light(s.cam);
				L.forEach(([, , a, , p, q, d], i) => { const e = s.px(H.place(q)), x0 = p[0] + (d === 'r' ? 26 : -26), y0 = p[1] - 14; ln[i].lay((x: number, o: THREE.Vector3) => o.copy(D.P(lerp(x0, e[0], x), lerp(y0, e[1], smooth(x))))); const on = t > a - 0.1 ? 1 : 0; ln[i].at(t, seg(t, a - 0.1, a + 0.6), (0.5 + 0.6 * hi[i]) * end * on); A1[i].o = A2[i].o = end * lerp(0.72, 1, Math.max(hi[i], rest)); });
				/* an if has a direction: from what one knows to what one gets */ const a0 = D.P(1492, 634), b0 = D.P(1632, 634); A.at(t, way(a0, b0), seg(t, Z.way - 0.2, Z.way + 0.6), end); const c = (t - Z.way - 0.6) / 1.1, f = c - Math.floor(c), on2 = c > 0 && t < s.b - 0.6; P.visible = on2; if (on2) { P.position.copy(a0).lerp(b0, lerp(-0.02, 0.92, f)); P.scale.setScalar(Math.max(1e-3, Math.sin(Math.PI * clamp(f * 1.02)) ** 0.5)); } [if_, tn, wy].forEach((o) => (o.o = end));
			});
			void [Z.bld, Z.who];
		}
	},
	mortar: {
		a: Z.what - 0.35, b: Z.can - 0.3,
		async make(s) {
			const T = await load('/v8/mortar.webp'), u = { T: { value: T }, R: { value: new THREE.Vector4(960, 540, 1920, 1080) }, k: { value: 0 }, n: { value: 0 }, t: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: Object.assign(u, { bW: WB }), vertexShader: 'uniform vec3 bW; varying vec2 q; void main(){ q=(vec2((position.x+1.)*540.,(1.-position.y)*960.)-bW.xy)/bW.z+vec2(960.,540.); gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform sampler2D T; uniform vec4 R; uniform float k,n,t; varying vec2 q; void main(){ vec2 v=(q-R.xy)/R.zw+.5; vec2 uv=vec2(v.x,1.-v.y); vec3 c=texture2D(T,uv).rgb; vec3 far=texture2D(T,uv,5.).rgb; /* the gold is what is warm in the picture */ float g=smoothstep(.10,.42,c.r-c.b), gf=smoothstep(.0,.30,far.r-far.b); float gray=dot(c,vec3(.3,.59,.11)); vec3 st=mix(c,vec3(.30,.36,.56)*gray*1.15,smoothstep(.02,.14,c.r-c.b)*(1.-g)); /* without light the joints are only dark lines */ vec3 off=mix(st*1.02,st*.34,g); /* the light rises through the joints, from course to course */ float y=1.-v.y+.05*sin(v.x*9.+1.3)+.03*sin(v.x*23.); float on=smoothstep(y-.05,y+.10,n); float run=.5+.5*sin(13.*(v.x*.8+v.y*1.1)-2.2*t); vec3 lit=c*(.82+.55*g*run*run); vec3 col=mix(off,lit,on); float ed=exp(-pow((n-y)/.045,2.))*step(n,1.2); col+=vec3(1.,.72,.34)*(g*.9+gf*.10)*ed; vec2 z=(q-vec2(960.,540.))/vec2(960.,540.); float r=dot(z*z,z*z); col=mix(col,vec3(5.,8.,20.)/255.,.72*smoothstep(.25,1.7,r)); gl_FragColor=vec4(col,k); }` })); m.renderOrder = 2; m.frustumCulled = false; s.add(m);
			s.on((t) => { s.orbit(0, 0, 14); const z = key(t, [[s.a - 1, 1.20], [s.b + 1, 1.04]]); u.R.value.set(960 - 30 * (z - 1), 540, 1920 * z, 1080 * z); u.k.value = seg(t, s.a, s.a + 1.0) * (1 - seg(t, s.b - 0.6, s.b - 0.05)); u.t.value = t; u.n.value = lerp(-0.05, 1.35, seg(t, Z.mo - 0.2, Z.how + 2.0)); });
		}
	},
	/* a few lines, and as many cases as one likes fall, one after the other. The first one is touched only when the picture is there and rests */
	many: {
		a: Z.can - 0.35, b: Z.more - 0.3,
		async make(s) { const g = new THREE.Group(); s.add(g); const M = dominoes(g, 25, 5, 0.07), G = ground(s, -0.002, 24), p3 = s.word('Part 3', { x: 960, y: 930, s: 130, c: GO, it: true, in: [Z.p3 - 0.4, 0.7] }); s.on((t) => { const up = seg(t, s.a, s.a + 0.8), end = 1 - seg(t, s.b - 0.6, s.b - 0.05), x = t - Z.cert + 0.5; s.orbit(key(t, [[s.a - 1, -24], [s.b + 1, 2]]), key(t, [[s.a - 1, 19], [s.b + 1, 23]]), 32.5, [0.45, -0.1, 0]); G.at(0.8 * up * end, 30, 0, 0.35); M.at(x, up * end, 0.16); p3.o = end; }); void [Z.pr, Z.how]; }
	},
	rail: {
		a: Z.more - 0.35, b: Z.ast - 0.25,
		async make(s) {
			const B = await pic(s, 'highland', 1, { rim: 0.5 }), F = await front(s, 'highland', 30), D = stand(s), T = train({ cars: 3, scale: 0.076, order: 5 }); s.add(T.g);
			s.on((t) => { s.orbit(0, 0, 14); const k = seg(t, s.a, s.a + 0.9) * (1 - seg(t, s.b - 0.55, s.b - 0.05)), z = key(t, [[s.a - 1, 1.24], [s.b + 1, 1.06]]), X = 960 - 110 * (z - 1), Y = 540 + 330 * (z - 1), W = 1920 * z; B.at({ x: X, y: Y, w: W, k, l: 1.0 }); F.at(X, Y, W, k, 1.0); const d = 0.95 * (t - s.a), x = lerp(0, 1, 0) + 560 + 172 * (t - s.a), P = D.P(X + (x - 960) * z, Y + (441 - 540) * z); T.g.position.copy(P); T.g.scale.setScalar(z); T.at(t, d, { k, steam: 0.8 }); });
			void Z.sco;
		}
	},
	/* three people at the window. Outside lies a real moor: what is near glides by fast, what is far hardly at all */
	cabin: {
		a: Z.ast - 0.3, b: Z.hi - 0.2,
		async make(s) {
			const M = await moor(s, { mid: [-4, -38], R: 78, n: 6200, clear: [[0, -16, 2.0]], order: 1 }), L = await llama3(s, { shells: 26, order: 6 }), SH = await stands(s, 'sheep', 1.75, 6), sh = shadow(s), C = await pic(s, 'compart', 40, { rim: 0 });
			s.on((t) => { const k = seg(t, s.a, s.a + 0.8) * (1 - seg(t, s.b - 0.55, s.b - 0.05)), g = seg(t, Z.sco - 0.2, Z.see + 1.2), z = lerp(1.03, 1.42, g) + 0.005 * (t - s.a), K = cabin(s, t, lerp(960, 1085, g), lerp(540, 455, g), z), x = -1.35 * (t - Z.see - 1.6); K.look(x, 0.046 * clamp(x, -11, 11), M); M.at(t, k); const y = M.H(0, -16), ss = win(t, Z.ori + 0.3, Z.tod - 0.1, 0.4, 0.45); L.at(t, V(0, y, -16), YAW, 1, { stand: 1, ear: 0.5 * win(t, Z.see + 0.6, Z.see + 1.3, 0.2, 0.3), nod: 0.06 * Math.sin(0.9 * t), blink: win(t, Z.tod + 0.8, Z.tod + 1.0, 0.1, 0.1) }, { k: k * (1 - ss), coat: 1, lum: 1.05 }); SH(0.05, y - 0.05, -16, k * ss); sh(0, -16, YAW, 0.55, 1.05, 0.8 * k);
				/* who is who: the light goes from one to the next */ const a = seg(t, Z.phy - 0.3, Z.phy + 0.3), b = seg(t, Z.mat - 0.2, Z.mat + 0.4), sx = lerp(lerp(330, 1590, a), 860, b), sy = lerp(lerp(600, 620, a), 700, b), sk = 0.62 * win(t, Z.ast + 0.1, Z.sco, 0.5, 0.8); C.at({ x: K.X(960), y: K.Y(540), w: 1920 * z, k, l: 1 + 0.02 * Math.sin(3.1 * t) * Math.sin(7 * t), spot: [K.X(sx), K.Y(sy), 330 * z, sk] }); });
			void Z.out;
		}
	},
	/* what the first one says: all of them. And what the second one says: some */
	claims: {
		a: Z.hi - 0.25, b: Z.m0 - 0.25,
		async make(s) {
			const Q: [number, number, number, number, number][] = [[-1.0, -9.5, 1.15, 0, 0], [2.3, -11.6, -2.0, 1, 0.9], [-3.9, -13.0, 0.5, 1, 0], [5.2, -16.5, -1.1, 0, 0.2], [0.9, -17.8, 2.3, 1, 1.0], [-6.6, -20.5, -0.7, 0, 0.9], [3.4, -25.0, 1.5, 0, 0], [-2.6, -25.5, -1.9, 1, 0.3]], M = await moor(s, { mid: [0, -34], R: 78, n: 6200, clear: [[0, 0, 2.5], ...Q.map(([x, z]) => [x, z, 1.35] as [number, number, number])], seed: 3, order: 1 }), A = await Promise.all(Q.map((q, i) => llama3(s, { shells: i < 3 ? 24 : 14, small: i > 2, order: 6 }))), sh = Q.map(() => shadow(s)), f = [s.tex('\\forall', { x: 960, y: 160, s: 210, c: IV, in: [Z.s1 - 0.1, 0.5], out: [Z.no - 0.1, 0.4] }), s.tex('\\exists', { x: 960, y: 160, s: 210, c: IV, in: [Z.s2 - 0.1, 0.5] })];
			s.on((t) => { const k = seg(t, s.a, s.a + 0.9) * (1 - seg(t, s.b - 0.55, s.b - 0.05)), q = (t - s.a) / (s.b - s.a); eye(s, V(lerp(-1.5, 1.5, q), 2.5, 0.6), V(lerp(-0.25, 0.2, q), 1.95, -14)); M.at(t, k, { glow: 0.62 }); Q.forEach(([x, z, yw, wh, gz], i) => { const y = M.H(x, z), T = Z.no + 0.35 + 0.28 * i, lk = win(t, Z.s2 - 0.2 + 0.2 * i, Z.m0, 0.7, 0.5); A[i].at(t, V(x, y, z), yw, 1, { stand: 1, graze: gz * (1 - 0.9 * (i % 2 ? lk : 0)), yaw: (i % 3 === 0 ? 0.5 : -0.4) * lk * (gz > 0.5 ? 0.3 : 1), ear: 0.4 * Math.sin(0.7 * t + 2 * i) ** 9, nod: 0.04 * Math.sin(0.8 * t + i), blink: win(t, s.a + 1.4 + 0.9 * i, s.a + 1.55 + 0.9 * i, 0.08, 0.08) }, { k, coat: 1 - (wh ? seg(t, T, T + 1.0) : 0), lum: wh ? lerp(1.05, 1, seg(t, T, T + 1.0)) : 1.05 }); sh[i](x, z, yw, 0.55, 1.05, 0.8 * k); }); f.forEach((o) => (o.o = k)); });
		}
	},
	/* the third one looks up to the ceiling */
	ceiling: {
		a: Z.m0 - 0.3, b: Z.s3 - 0.2,
		async make(s) {
			const M = await moor(s, { mid: [-4, -38], R: 78, n: 6200, clear: [[0, -16, 2.0]], order: 1 }), L = await llama3(s, { shells: 26, order: 6 }), sh = shadow(s), C = await pic(s, 'compart', 40, { rim: 0 });
			s.on((t) => { const k = seg(t, s.a, s.a + 0.8) * (1 - seg(t, s.b - 0.55, s.b - 0.05)), q = t - s.a, z = 1.62 + 0.035 * q, K = cabin(s, t, 765 + 3 * q, 560 - 26 * smooth(clamp((q - 1) / 3)), z, /* the sigh: everything sinks a little and comes back */ 7 * win(t, s.b - 1.5, s.b - 0.6, 0.5, 0.5)), x = -1.0 * (t - s.a - 1.0); K.look(x, 0.046 * clamp(x, -11, 11), M); M.at(t, k); L.at(t, V(0, M.H(0, -16), -16), YAW, 1, { stand: 1, nod: 0.06 * Math.sin(0.9 * t) }, { k, coat: 1, lum: 1.05 }); sh(0, -16, YAW, 0.55, 1.05, 0.8 * k); C.at({ x: K.X(960), y: K.Y(540), w: 1920 * z, k, l: 1 + 0.02 * Math.sin(3.1 * t) * Math.sin(7 * t), spot: [K.X(860), K.Y(640), 420 * z, 0.45 * seg(t, s.a + 0.3, s.a + 1.5)] }); });
		}
	},
	/* at least one field, at least one llama, at least one side. And then we walk round it, while the train goes on */
	middle: {
		a: Z.s3 - 0.25, b: Z.right + 6.2,
		async make(s) {
			const M = await moor(s, { mid: [-26, -14], R: 84, n: 7600, clear: [[0, -16, 2.1], [3.9, -11.6, 3.0], [7.2, -16, 2.6], [0, -7.6, 1.6]], track: [0], seed: 1, order: 1 }), L = await llama3(s, { shells: 34, order: 14 }), sh = shadow(s), T = train({ cars: 3, scale: 1, order: 8 }), RL = rails(-130, 60, { scale: 1, soft: 20, order: 4 }); s.add(T.g); s.add(RL.g); T.g.rotation.y = Math.PI; RL.g.position.set(0, BED + RL.bottom * -1, 0); cornerMark(s, Z.right + 1.0); const ou: [number, number] = [Z.blk + 0.9, 0.5], f = [760, 960, 1160].map((x, i) => s.tex('\\exists', { x, y: 130, s: 170, c: IV, in: [[Z.f1, Z.f2b, Z.f3][i] - 0.1, 0.5], out: ou })), T1 = Z.blk + 0.5, T2 = Z.right - 0.5;
			s.on((t) => { const k = seg(t, s.a, s.a + 0.8) * (1 - seg(t, s.b - 1.4, s.b - 0.1)), e0 = clamp((t - T1) / (T2 - T1)), e = e0 * e0 * e0 * (e0 * (6 * e0 - 15) + 10), y = M.H(0, -16), gg = seg(t, Z.right + 0.4, s.b + 0.8), an = lerp(-0.10, 0, seg(t, s.a, T1)) + (Math.PI / 2) * e, r = lerp(lerp(8.2, 7.6, seg(t, s.a, T1)), 6.9, e) - 2.0 * gg; eye(s, V(r * Math.sin(an), y + lerp(1.75, 1.85, e) + 0.05 * gg, -16 + r * Math.cos(an)), V(lerp(0.1, 0.25, e), y + lerp(lerp(1.35, 1.20, e), 1.62, gg), -16)); M.at(t, k, { glow: lerp(0.35, 1.9, e) });
				/* first its black side, then it turns its face to us: half and half */ const on = seg(t, Z.f2b - 0.3, Z.f2b + 0.6), tu = seg(t, T2 - 1.3, T2 + 0.2); L.at(t, V(0, y, -16), YAW, 1, { stand: 1, yaw: 0.42 * (1 - tu) * seg(t, T1, T1 + 1.5), nod: 0.03 * Math.sin(0.9 * t), ear: 0.6 * win(t, Z.right + 0.6, Z.right + 1.3, 0.2, 0.3), tilt: 0.10 * win(t, Z.right + 1.9, s.b, 0.6, 0.5), blink: Math.max(win(t, Z.right + 1.5, Z.right + 1.7, 0.1, 0.12), win(t, Z.right + 3.9, Z.right + 4.1, 0.1, 0.12), win(t, Z.f3, Z.f3 + 0.2, 0.1, 0.12)) }, { k: k * on, coat: 1 + smooth(clamp((e - 0.015) / 0.20)), lum: 1.05 }); sh(0, -16, YAW, 0.55, 1.05, 0.8 * k * on);
				/* the train goes on */ const go = t - T1, d = 7.5 * go; T.g.position.set(14 - d, BED - RL.bottom, 0); T.at(t, d, { k: e > 0.02 ? k : 0, steam: 0.9 }); RL.at(k, t); f.forEach((o) => (o.o = k)); });
			void [TE, Z.f2];
		}
	}
};
