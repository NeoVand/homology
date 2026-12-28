// a thread of light: a thin, clean line with a soft halo, along which a slow gradient of colour and brightness travels.
// Its ends are round and solid. Where lines meet, use Wire (wire.ts): there every pixel belongs to exactly one line.
import * as THREE from 'three';
export const SPEC = `vec3 spec(float x){ vec3 G=vec3(1.,.80,.46),R=vec3(.98,.50,.68),V=vec3(.64,.54,1.),B=vec3(.40,.66,1.),T=vec3(.38,.86,.82); x=fract(x)*5.; vec3 c=mix(G,R,smoothstep(0.,1.,x)); c=mix(c,V,smoothstep(1.,2.,x)); c=mix(c,B,smoothstep(2.,3.,x)); c=mix(c,T,smoothstep(3.,4.,x)); return mix(c,G,smoothstep(4.,5.,x)); }`;
/** the profile of every line: a clean core of constant width, white-hot inside, and a halo. d = distance from the line, px of a 1920 picture; aa = one real pixel */
export const LINE = `vec3 line(float d,float aa,float cw,float hw,vec3 c,float w,float hd){ float r=1.05*cw+.25, core=1.-smoothstep(r-.75*aa-.2,r+.75*aa+.2,d), hot=exp(-d*d/(.55*r*r)), ha=exp(-max(d-.4*r,0.)/(hw*.17))*(1.-smoothstep(.7*hw,hw,d)); return mix(c,vec3(1.,.97,.92),clamp((.30+.34*w+.4*hd)*hot,0.,.92))*core*.94+c*ha*(1.-.55*core)*(.20+.22*w+.4*hd); }`;
export class Thread {
	mesh: THREE.Mesh; u: any; private P: THREE.BufferAttribute; private D: THREE.BufferAttribute; private c = new THREE.Vector3(); private d = new THREE.Vector3();
	constructor(public n = 120, o: { width?: number; halo?: number; phase?: number; speed?: number; waves?: number; hue?: number; order?: number; depth?: boolean; w?: number; h?: number; skin?: boolean; /** the part of the line, at both ends, over which it goes out softly: only for lines that run on for ever */ soft?: number } = {}) {
		const m = n + 3, g = new THREE.BufferGeometry(), S: number[] = [], I: number[] = []; for (let i = 0; i < m; i++) { const x = Math.min(1, Math.max(0, (i - 1) / n)), c = i === 0 ? -1 : i === m - 1 ? 1 : 0; S.push(x, -1, c, x, 1, c); if (i < m - 1) { const a = 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
		this.P = new THREE.BufferAttribute(new Float32Array(6 * m), 3); this.D = new THREE.BufferAttribute(new Float32Array(6 * m), 3); g.setAttribute('position', this.P); g.setAttribute('aDir', this.D); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 3)); g.setIndex(I);
		this.u = { res: { value: new THREE.Vector2(o.w ?? 1920, o.h ?? 1080) }, hw: { value: o.halo ?? 11 }, cw: { value: o.width ?? 0.8 }, t: { value: 0 }, g: { value: 1 }, g0: { value: 0 }, a: { value: 1 }, ph: { value: o.phase ?? 0 }, sp: { value: o.speed ?? 0.16 }, wv: { value: o.waves ?? 1 }, hu: { value: o.hue ?? 0 }, sk: { value: o.skin ? 1 : 0 }, sf: { value: o.soft ?? 0 }, cl: { value: 0 }, tn: { value: 0 }, tone: { value: new THREE.Vector3(1, 1, 1) } }; /* skin: a thread that lies on a surface goes out softly where it bends away over the rim, so it never frays there */
		this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, depthTest: o.depth ?? true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
			vertexShader: `attribute vec3 aDir; attribute vec3 aS; uniform vec2 res; uniform float hw,sk,cl; varying float U,X,F,L; void main(){ vec3 e1=normalize(mat3(modelViewMatrix)*aDir+vec3(1e-9)), e2=normalize((modelViewMatrix*vec4(position,1.)).xyz); F=mix(1.,smoothstep(.10,.42,length(cross(e1,e2))),sk); mat4 M=projectionMatrix*modelViewMatrix; vec4 p=M*vec4(position,1.), q=M*vec4(position+aDir,1.); vec2 d=(q.xy/q.w-p.xy/p.w)*res; float l=length(d); d=l>1e-6?d/l:vec2(1.,0.); vec2 n=vec2(-d.y,d.x); L=abs(aS.z)*hw*(1.-cl); p.xy+=(n*aS.y*hw+d*sign(aS.z)*L)/res*2.*p.w; U=aS.x; X=aS.y*hw; gl_Position=p; }`,
			fragmentShader: `uniform float t,g,g0,a,ph,sp,wv,hu,cw,hw,sf,cl,tn; uniform vec3 tone; varying float U,X,F,L; ${SPEC} ${LINE}
			void main(){ float gu=max(length(vec2(dFdx(U),dFdy(U)))/max(length(vec2(dFdx(X),dFdy(X))),1e-6),1e-7), aa=max(length(vec2(dFdx(X),dFdy(X))),1e-4), l=L; if(g<.9999) l=max(l,(U-g)/gu); if(g0>.0001) l=max(l,(g0-U)/gu); l=max(l,0.); float d=length(vec2(X,l)); if(d>hw) discard;
			 float k=6.2831853, y=cl>.5?1.-abs(2.*U-1.):U, wn=cl>.5?max(1.,floor(wv+.5)):wv, w=.5+.5*cos(k*(U*wn-t*sp-ph)); w=w*w; float w2=.5+.5*cos(k*(U*(cl>.5?wn+1.:wn*1.7)-t*sp*1.37-ph*2.3)); float I=.66+mix(.42,.26,tn)*w+.10*w2, hd=g<.9999?exp(-pow((g-U)/gu/26.,2.)):0.; I+=.55*hd;
			 float e=sf>0.?smoothstep(0.,sf,U)*smoothstep(0.,sf,1.-U):1.; vec3 c=mix(spec(hu+.55*y-t*.045+ph*.35),tone,tn); gl_FragColor=vec4(line(d,aa,cw,hw,c,w*mix(1.,.45,tn),hd)*I*e*a*F,1.); }` }));
		this.mesh.frustumCulled = false; this.mesh.renderOrder = o.order ?? 5;
	}
	/** lays the thread along f: [0,1] → space. A line that comes back to where it began is closed, without a seam */
	lay(f: (x: number, o: THREE.Vector3) => void) {
		const { n, P, D, c, d } = this, h = 0.5 / n, m = n + 3; f(0, c); f(1, d); const L = c.distanceTo(d); let far = 0, bx = c.x, by = c.y, bz = c.z; for (let i = 0; i < m; i++) { const x = Math.min(1, Math.max(0, (i - 1) / n)); f(Math.min(1, x + h), c); f(Math.max(0, x - h), d); const dx = c.x - d.x, dy = c.y - d.y, dz = c.z - d.z; f(x, c); far = Math.max(far, Math.abs(c.x - bx) + Math.abs(c.y - by) + Math.abs(c.z - bz)); for (const j of [2 * i, 2 * i + 1]) { P.setXYZ(j, c.x, c.y, c.z); D.setXYZ(j, dx, dy, dz); } } const cl = far > 1e-6 && L < 1e-4 * far; this.u.cl.value = cl ? 1 : 0;
		if (cl) { /* the direction at the seam is the same on both sides */ f(h, c); f(1 - h, d); for (const i of [0, 1, m - 2, m - 1]) for (const j of [2 * i, 2 * i + 1]) D.setXYZ(j, c.x - d.x, c.y - d.y, c.z - d.z); }
		P.needsUpdate = D.needsUpdate = true; return this;
	}
	/** one colour instead of the travelling gradient */
	tone(c: { r: number; g: number; b: number }) { this.u.tone.value.set(c.r, c.g, c.b); this.u.tn.value = 1; return this; }
	/** time, how much of it is drawn, strength */
	at(t: number, g = 1, a = 1, g0 = 0) { this.u.t.value = t; this.u.g.value = g; this.u.g0.value = g0; this.u.a.value = a; this.mesh.visible = a > 0.002 && g > 0.0005 && g0 < 0.9995; }
}
