// ninety-nine pages, and what happens if you lay them out one step after the other; then the whole road from far away
import { THREE, type Shot, words, seg, win, lerp, key, clamp, V, line, pebble, by, cornerMark, page, PW, PH, Climb, GO } from './kit';
const w = words('start');
export const N = 99, PITCH = 0.036, SW = 1.3, SD = (SW * PH) / PW;
/** sheets of dark glass, all of one size, one upon the other; each one lies a little further along than the one below it */
export class Sheets {
	m: THREE.InstancedMesh; u = { uTime: { value: 0 }, k: { value: 1 }, lamp: { value: new THREE.Vector4(0, 0, 0, 0) } }; private M = new THREE.Matrix4(); private a: THREE.InstancedBufferAttribute; y0 = 0;
	constructor(public n: number, public pitch: number, public W: number, public D: number, th = 0.80) {
		const g = new THREE.BoxGeometry(W, pitch * th, D); this.a = new THREE.InstancedBufferAttribute(new Float32Array(2 * n), 2); g.setAttribute('id', this.a);
		this.m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, uniforms: this.u, vertexShader: 'attribute vec2 id; varying vec3 O,NN,P; varying vec2 I; void main(){ I=id; O=position; NN=normal; vec4 q=modelMatrix*instanceMatrix*vec4(position,1.); P=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `uniform float uTime,k; uniform vec4 lamp; varying vec3 O,NN,P; varying vec2 I; /* the colours of the series: teal, blue, violet, a little rose, a little gold */ vec3 film(float t){ t=fract(t)*5.; vec3 a=vec3(.30,.70,.72),b=vec3(.34,.50,.92),c=vec3(.52,.44,.95),d=vec3(.80,.44,.66),e=vec3(.86,.68,.42); vec3 r=mix(a,b,smoothstep(0.,1.,t)); r=mix(r,c,smoothstep(1.,2.,t)); r=mix(r,d,smoothstep(2.,3.,t)); r=mix(r,e,smoothstep(3.,4.,t)); return mix(r,a,smoothstep(4.,5.,t)); }
		void main(){ if(k*I.y<.004) discard; vec3 v=normalize(cameraPosition-P); float up=step(.5,NN.y); float dv=clamp(dot(NN,v),0.,1.); vec3 sh=film(.02+I.x*.62+.05*O.x+.10*(1.-dv)+.008*uTime); vec2 h=vec2(${(W / 2).toFixed(4)},${(D / 2).toFixed(4)}); vec2 e=h-abs(O.xz); float d=min(e.x,e.y); float px=fwidth(O.x)+fwidth(O.z);
		 /* on top: dark glass with a fine bright line along the edge */ float ln=exp(-pow(d/max(.0045,.8*px),2.))+.30*exp(-d/.05); vec3 top=mix(vec3(.030,.044,.105),vec3(.055,.085,.20),.5+.5*O.z/h.y)+sh*(.035+.12*pow(1.-dv,3.))+sh*ln*.62;
		 /* at the sides: the light that runs inside the sheet comes out here */ float a=abs(NN.x)>.5?O.z/h.y:O.x/h.x; float wv=.5+.5*sin(2.2*a+I.x*9.+.8*uTime); vec3 side=mix(vec3(.030,.046,.115),vec3(.060,.090,.215),.5+.5*O.y/.018)+sh*(.10+.22*wv*wv); vec3 c=mix(side,top,up); vec3 q=lamp.xyz-P; c+=vec3(1.,.76,.38)*lamp.w*.9*(up>.5?1.:.55)/(1.+90.*dot(q,q)); gl_FragColor=vec4(c,k*I.y); }` }), n); this.m.frustumCulled = false; this.m.renderOrder = 1;
	}
	/** sh: how far each sheet lies beyond the one below it; on: how much of sheet i is there; dy: where it hangs while it is on its way */
	set(sh: number, on: (i: number) => number = () => 1, dy: (i: number) => number = () => 0) { for (let i = 0; i < this.n; i++) { this.M.makeTranslation((i - (this.n - 1) / 2) * sh, this.y0 + (i + 0.5) * this.pitch + dy(i), 0); this.m.setMatrixAt(i, this.M); this.a.setXY(i, i / this.n, on(i)); } this.m.instanceMatrix.needsUpdate = this.a.needsUpdate = true; }
	/** the middle of the part of sheet i that is free to stand on */
	tread(i: number, sh: number, o = V()) { return o.set((i - (this.n - 1) / 2) * sh - this.W / 2 + sh / 2, this.y0 + (i + 1) * this.pitch, 0); }
}
/** a soft pool of light on the floor under everything */
export const floor = (s: any, w: number, d: number, y = 0) => { const u = { k: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k; varying vec2 q; void main(){ float r=length(q); if(r>1.) discard; float a=pow(1.-r,2.); gl_FragColor=vec4(vec3(.16,.22,.46)*a,a*k*.75); }' })); m.position.y = y; m.renderOrder = 0; s.add(m); return { m, at: (k: number, x = 0, sx = 1) => { u.k.value = k; m.position.x = x; m.scale.x = sx; } }; };
export const shots: Record<string, Shot> = {
	stack: {
		a: 0, b: w("and because it's a long road") - 0.3,
		async make(s) {
			const hu = w('on page one hundred'), ev = w('to know everything'), nn = w('ninety-nine') , so = w('so how do you get'), by_ = w('by not leaving'), lo = w('that makes the road longer'), no = w('but no step on it'), S = new Sheets(N, PITCH, SW, SD), P = await page('hom', 3), F = floor(s, 9, 7), sc = SW / PW; s.add(S.m, P); P.scale.setScalar(sc * 0.985); P.rotation.x = -Math.PI / 2;
			const L = pebble(V(), 'gold', 0.052, 7); s.add(L); cornerMark(s, 1.2); const H = N * PITCH, SH = 0.135, t0 = lo - 0.25, t1 = lo + 2.6, c1 = no - 0.1, v = V(), top = V();
			const hd = s.tex('100', { x: 0, y: 0, s: 84, a: 'l', c: GO, in: [hu + 0.3, 0.7], out: [so - 0.6, 0.6] }), one = s.tex('1', { x: 0, y: 0, s: 64, a: 'l', in: [nn - 1.3, 0.6], out: [so - 0.6, 0.6] }), nine = s.tex('99', { x: 0, y: 0, s: 64, a: 'l', in: [nn - 0.1, 0.6], out: [so - 0.6, 0.6] });
			/* a thin line runs up the side of the stack while the pages are counted */ const cnt = line(s, (x, o) => o.set(SW / 2 + 0.2, 0.02 + (H - 0.04) * x, -SD / 2), 'gold', { width: 1.6, halo: 11, order: 4 }, 60);
			s.on((t) => {
				const k = seg(t, 0.15, 1.3), z = seg(t, t0, t1), sh = SH * z, end = seg(t, s.b - 0.75, s.b - 0.05); S.u.uTime.value = t; S.u.k.value = k * (1 - end); S.set(sh); S.tread(N - 1, sh, top); P.position.set((N - 1) / 2 * sh, H + 0.004, 0); P.fade(k * (1 - end)); P.u.all.value = 0.5 + 0.2 * Math.sin(0.7 * t); F.at(0.9 * k * (1 - end), 0, 1 + 1.0 * z);
				/* the camera: from above the page, down to the side of the stack, then along the stairs with the little light */
				const T = (K: [number, number][]) => key(t, K), i = clamp((t - c1) / 0.36, 0, N), f = i - Math.floor(i), g = f * f * (3 - 2 * f), A = S.tread(Math.floor(i), sh, V()), B = S.tread(Math.min(N - 1, Math.floor(i) + 1), sh, V()), up = seg(t, so + 0.2, so + 1.0);
				/* before the pages are laid out, the light tries it from below: two jumps, and both are far too short */ const J = (a: number, h: number) => { const x = clamp((t - a) / 0.82); return 4 * h * x * (1 - x); }, y0 = J(so + 1.35, 0.62) + J(so + 2.45, 0.95), foot = V(-SW / 2 - 0.42, 0, SD / 2 + 0.05); const go = seg(t, c1 - 0.95, c1 - 0.05), q = A.clone().lerp(B, g); q.y += 0.10 * Math.sin(Math.PI * f) * (i > 0 && i < N ? 1 : 0);
				const st0 = S.tread(0, sh, V()); foot.x = lerp(-SW / 2 - 0.42, st0.x - 0.34, z); foot.z = lerp(SD / 2 + 0.05, SD / 2 - 0.18, z); q.z = SD / 2 - 0.18; L.position.copy(foot).lerp(q, go); L.position.y += 0.055 + y0 + 0.16 * Math.sin(Math.PI * go); L.fade(up * (1 - end)); S.u.lamp.value.set(L.position.x, L.position.y, L.position.z, up * (1 - end));
				s.orbit(T([[0, -7], [hu, -10], [nn, 24], [t0, 20], [t1, 6], [c1 + 0.9, -16], [s.b + 1, -10]]), T([[0, 72], [hu, 64], [nn - 0.6, 13], [so, 11], [t1, 12], [c1 + 0.9, 19], [s.b + 1, 15]]), T([[0, 4.7], [hu, 5.2], [nn, 10.6], [t0, 10.4], [t1 - 0.2, 20.5], [c1 + 1.0, 5.2], [s.b + 1, 7.5]]), [T([[0, 0], [t1 - 0.2, 0], [c1 + 1.0, L.position.x + 0.55], [s.b + 1, L.position.x + 0.9]]), T([[0, H], [hu, H - 0.1], [nn, H * 0.5], [t1 - 0.2, H * 0.5], [c1 + 1.0, L.position.y + 0.25], [s.b + 1, L.position.y + 0.45]]), 0]);
				cnt.at(t, seg(t, nn - 1.4, nn + 0.1), 0.9 * win(t, nn - 1.4, so - 0.6, 0.3, 0.6)); cnt.mesh.visible = t > nn - 1.45 && t < so + 0.1; by(s, hd, v.set(SW / 2 + 0.2, H + 0.02, -SD / 2), 34, -46); by(s, one, v.set(SW / 2 + 0.2, 0.03, -SD / 2), 34, -8); by(s, nine, v.set(SW / 2 + 0.2, H - 0.03, -SD / 2), 34, 42); void ev; void by_;
			});
		}
	},
	// the whole road at once: a mountain of triangles, and a trail with a light for every chapter
	map: {
		a: w("and because it's a long road") - 0.3, b: words('pack')('it begins with packing') - 0.35,
		make(s) {
			const X = new Climb(s), lk = w('to look at the map'), sky = night(s, s.a, 1.0);
			s.on((t) => { const u = clamp((t - lk + 0.2) / 4.6), e = u * u * (3 - 2 * u), z = seg(t, s.a - 1, s.b + 1.5); X.look(s, t, V(lerp(-5.2, 1.6, z), lerp(8.4, 10.2, z), lerp(25.5, 28.5, z)), V(0, 2.5, 1), { u: e, ahead: 0.16, lit: (k) => seg(e, X.station(k) - 0.012, X.station(k) + 0.012), base: 0.25 }); sky.at(1 - seg(t, s.a, s.a + 1.0)); });
		}
	}
};
/** the night over everything, 1 = nothing to be seen: with it a scene rises out of the dark and sinks back into it */
export function night(s: any, _a = 0, _d = 1) { const u = { k: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform float k; varying vec2 q; void main(){ if(k<.003) discard; vec2 d=(q-vec2(.5,.58))/1.2; float t=length(d); vec3 a=vec3(20.,29.,56.),b=vec3(10.,16.,32.),c=vec3(4.,6.,12.); vec3 C=t<.48?mix(a,b,t/.48):mix(b,c,clamp((t-.48)/.52,0.,1.)); gl_FragColor=vec4(C/255.,k); }' })); m.renderOrder = 50; m.frustumCulled = false; s.add(m); return { at: (k: number) => { u.k.value = k; m.visible = k > 0.003; } }; }
