// a chain of circles that draws; and a flow taken apart into its three pieces
import { THREE, V } from './kit5';
import { color } from '$lib/three/materials';
import CAT from './cat.json';
export const TERMS = CAT.c as [number, number, number][]; export const C0 = CAT.c0 as [number, number];
/** centres of the chain after 0, 1, … n circles, when the clock shows a. W(j) is how much of circle j is there */
export function chain(a: number, n: number, W: (j: number) => number, S: number, out: Float32Array) { let x = C0[0] * W(0), y = C0[1] * W(0); out[0] = x * S; out[1] = y * S; for (let j = 0; j < n; j++) { const [k, p, q] = TERMS[j], c = Math.cos(k * a), s = Math.sin(k * a), w = W(j); x += (p * c - q * s) * w; y += (p * s + q * c) * w; out[2 * j + 2] = x * S; out[2 * j + 3] = y * S; } return out; }
/** rings and arms, all in the plane; exact circles, one px wide */
export class Chain {
	g = new THREE.Group(); private a: THREE.InstancedBufferAttribute; private b: THREE.InstancedBufferAttribute; u: any = { k: { value: 1 }, R: { value: color('blue').convertLinearToSRGB() }, G: { value: color('teal').convertLinearToSRGB() } };
	constructor(p: { add: (o: any) => any }, public n: number, order = 3) {
		this.a = new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); const mk = (ring: boolean) => { const geo = new THREE.PlaneGeometry(2, 2); geo.setAttribute('A', this.a); geo.setAttribute('w', this.b); const m = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 A; attribute float w; varying vec2 q; varying float r,W; void main(){ r=length(A.zw-A.xy); W=w; vec2 p; ${ring ? 'q=position.xy*(r+.10); p=A.xy+q;' : 'vec2 d=(A.zw-A.xy)/max(r,1e-5), n=vec2(-d.y,d.x); q=vec2(position.x*.5+.5,position.y*.05); p=A.xy+(A.zw-A.xy)*q.x+n*q.y;'} gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.); }`, fragmentShader: `uniform float k; uniform vec3 R,G; varying vec2 q; varying float r,W; void main(){ ${ring ? 'float d=abs(length(q)-r), px=max(fwidth(length(q)),1e-5);' : 'float d=abs(q.y), px=max(fwidth(q.y),1e-5);'} float c=1.-smoothstep(.45*px,1.55*px,d), h=exp(-d/.018)*.16; float big=smoothstep(.0,.25,r); gl_FragColor=vec4(${ring ? 'R*(c*(.30+.55*big)+h*big)' : 'mix(G,vec3(1.),.25)*(c*(.45+.5*big)+h*big)'}*k*W,1.); }` }), n); m.frustumCulled = false; m.renderOrder = order; this.g.add(m); const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) m.setMatrixAt(i, M); }; mk(true); mk(false); p.add(this.g);
	}
	set(P: Float32Array, W: (j: number) => number) { for (let j = 0; j < this.n; j++) { this.a.setXYZW(j, P[2 * j], P[2 * j + 1], P[2 * j + 2], P[2 * j + 3]); this.b.setX(j, W(j)); } this.a.needsUpdate = this.b.needsUpdate = true; }
	fade(k: number) { this.u.k.value = k; this.g.visible = k > 0.003; }
}
/** flows on a flat ring: 1 = down a hill, 2 = eddies, 4 = around the middle; the weights mix them. Drawn as silk that runs along the flow */
const FLOW = `const float A=.34; vec2 hill(vec2 p){ vec2 a=vec2(-.62,.30), b=vec2(.60,-.34); vec2 d=p-a, e=p-b; return 2.1*(d*exp(-dot(d,d)*5.)-e*exp(-dot(e,e)*5.)); }
	float psi(vec2 p){ float r=length(p), t=atan(p.y,p.x); return 1.55*(r-A)*(1.-r)*sin(3.*t+.6); } vec2 eddy(vec2 p){ float h=.002; return vec2(psi(p+vec2(0.,h))-psi(p-vec2(0.,h)), -(psi(p+vec2(h,0.))-psi(p-vec2(h,0.))))/(2.*h); } vec2 round_(vec2 p){ return .30*vec2(-p.y,p.x)/dot(p,p); }`;
export class Flow {
	g = new THREE.Group(); u: any;
	constructor(p: { add: (o: any) => any }, R: number, c1: any, order = 2) { this.u = { W: { value: V(1, 1, 1) }, k: { value: 1 }, t: { value: 0 }, l: { value: 0 }, c: { value: color(c1).convertLinearToSRGB() } };
		const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1 * R, 2.1 * R), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec2 q; void main(){ q=(uv-.5)*2.1; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform vec3 W,c; uniform float k,t,l; varying vec2 q; ${FLOW} vec2 v(vec2 p){ return W.x*hill(p)+W.y*eddy(p)+W.z*round_(p); } float h2(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); } float nz(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
			void main(){ float r=length(q); if(k<.004||r>1.04||r<.29) discard; float px=fwidth(r), in_=smoothstep(1.+px,1.-px,r)*smoothstep(A-px,A+px,r); float sp=length(v(q)); float s=0., w=0.; vec2 a=q, b=q; const int N=16; float ds=.016; for(int i=0;i<N;i++){ float x=float(i)/float(N); for(int j=0;j<2;j++){ vec2 p=j==0?a:b; float y=j==0?x:-x; float g=(.5+.5*cos(3.14159*x))*(.5+.5*cos(6.28318*(1.5*y-t*.55))); s+=g*nz(p*52.); w+=g; } vec2 va=v(a), vb=v(b); a+=ds*va/(length(va)+.04); b-=ds*vb/(length(vb)+.04); } s/=max(w,1e-3); s=smoothstep(.36,.66,s); float m=1.-exp(-3.2*sp); vec3 C=mix(vec3(.035,.05,.12),c*(.25+1.05*s),m*(.35+.65*s)+.05); C+=c*l*(.12+.5*s*m); float e=min(1.-r,r-A); C+=mix(c,vec3(1.),.35)*exp(-abs(e)/.011)*.75; gl_FragColor=vec4(C,k*max(in_*.94,.0)); }` })); m.renderOrder = order; this.g.add(m); p.add(this.g); }
	fade(k: number) { this.u.k.value = k; this.g.visible = k > 0.003; return this; }
}

