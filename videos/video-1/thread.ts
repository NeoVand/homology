// a thread of light: a hair-thin line with a soft halo, along which a slow gradient of colour and brightness travels
import * as THREE from 'three';
export class Thread {
	mesh: THREE.Mesh; u: any; private P: THREE.BufferAttribute; private D: THREE.BufferAttribute; private c = new THREE.Vector3(); private d = new THREE.Vector3();
	constructor(public n = 120, o: { width?: number; halo?: number; phase?: number; speed?: number; waves?: number; hue?: number; order?: number; depth?: boolean; w?: number; h?: number; skin?: boolean } = {}) {
		const g = new THREE.BufferGeometry(), S: number[] = [], I: number[] = []; for (let i = 0; i <= n; i++) { S.push(i / n, -1, i / n, 1); if (i < n) { const a = 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
		this.P = new THREE.BufferAttribute(new Float32Array(6 * (n + 1)), 3); this.D = new THREE.BufferAttribute(new Float32Array(6 * (n + 1)), 3); g.setAttribute('position', this.P); g.setAttribute('aDir', this.D); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2)); g.setIndex(I);
		this.u = { res: { value: new THREE.Vector2(o.w ?? 1920, o.h ?? 1080) }, hw: { value: o.halo ?? 11 }, cw: { value: o.width ?? 0.8 }, t: { value: 0 }, g: { value: 1 }, g0: { value: 0 }, a: { value: 1 }, ph: { value: o.phase ?? 0 }, sp: { value: o.speed ?? 0.16 }, wv: { value: o.waves ?? 1 }, hu: { value: o.hue ?? 0 }, sk: { value: o.skin ? 1 : 0 } }; /* skin: a thread that lies on a surface goes out softly where it bends away over the rim, so it never frays there */
		this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, depthTest: o.depth ?? true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
			vertexShader: `attribute vec3 aDir; attribute vec2 aS; uniform vec2 res; uniform float hw,sk; varying float U,X,F; void main(){ vec3 e1=normalize(mat3(modelViewMatrix)*aDir+vec3(1e-9)), e2=normalize((modelViewMatrix*vec4(position,1.)).xyz); F=mix(1.,smoothstep(.10,.42,length(cross(e1,e2))),sk); mat4 M=projectionMatrix*modelViewMatrix; vec4 p=M*vec4(position,1.), q=M*vec4(position+aDir,1.); vec2 d=(q.xy/q.w-p.xy/p.w)*res; float l=length(d); d=l>1e-6?d/l:vec2(1.,0.); vec2 n=vec2(-d.y,d.x); p.xy+=n*aS.y*hw/res*2.*p.w; U=aS.x; X=aS.y*hw; gl_Position=p; }`,
			fragmentShader: `uniform float t,g,g0,a,ph,sp,wv,hu,cw,hw; varying float U,X,F;
			vec3 spec(float x){ vec3 G=vec3(1.,.80,.46),R=vec3(.98,.50,.68),V=vec3(.64,.54,1.),B=vec3(.40,.66,1.),T=vec3(.38,.86,.82); x=fract(x)*5.; vec3 c=mix(G,R,smoothstep(0.,1.,x)); c=mix(c,V,smoothstep(1.,2.,x)); c=mix(c,B,smoothstep(2.,3.,x)); c=mix(c,T,smoothstep(3.,4.,x)); return mix(c,G,smoothstep(4.,5.,x)); }
			void main(){ if(U>g+.03||U<g0-.03) discard; float k=6.2831853; float w=.5+.5*cos(k*(U*wv-t*sp-ph)); w=w*w*w; float w2=.5+.5*cos(k*(U*wv*1.7-t*sp*1.37-ph*2.3)); float I=.34+1.0*w+.18*w2; float hd=exp(-pow((U-g)/.02,2.))*step(g,.9995); I+=1.1*hd;
			 float e=smoothstep(0.,.05,U)*smoothstep(1.,.95,U)*(1.-smoothstep(g,g+.02,U))*smoothstep(g0-.02,g0+.02,U);
			 float core=exp(-X*X/(2.*cw*cw)), ha=exp(-abs(X)/(hw*.20))*(1.-smoothstep(.75*hw,hw,abs(X))); vec3 c=spec(hu+.55*U-t*.045+ph*.35); vec3 col=mix(c,vec3(1.,.97,.9),.45*w+.4*hd)*core*.95+c*ha*.42*(.4+w+hd); gl_FragColor=vec4(col*I*e*a*F,1.); }` }));
		this.mesh.frustumCulled = false; this.mesh.renderOrder = o.order ?? 5;
	}
	/** lays the thread along f: [0,1] → space */
	lay(f: (x: number, o: THREE.Vector3) => void) {
		const { n, P, D, c, d } = this, h = 0.5 / n; for (let i = 0; i <= n; i++) { const x = i / n; f(Math.min(1, x + h), c); f(Math.max(0, x - h), d); const dx = c.x - d.x, dy = c.y - d.y, dz = c.z - d.z; f(x, c); for (const j of [2 * i, 2 * i + 1]) { P.setXYZ(j, c.x, c.y, c.z); D.setXYZ(j, dx, dy, dz); } } P.needsUpdate = D.needsUpdate = true; return this;
	}
	/** time, how much of it is drawn, strength */
	at(t: number, g = 1, a = 1, g0 = 0) { this.u.t.value = t; this.u.g.value = g; this.u.g0.value = g0; this.u.a.value = a; this.mesh.visible = a > 0.002 && g > 0.0005 && g0 < 0.9995; }
}
