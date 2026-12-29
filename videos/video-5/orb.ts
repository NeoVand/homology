// balls of the film's glass that are exact: the outline of every ball is computed from the eye, so two balls that touch do touch in the picture. The same thing can lie in a plane as a flat disk
import { THREE, V } from './kit5';
import { color, type PaletteName } from '$lib/three/materials';
const GEO = new THREE.PlaneGeometry(2, 2);
export class Orb {
	m: THREE.Mesh; u: any; private X = V(); private Y = V(); private Z = V(); private M = new THREE.Matrix4(); private c = V();
	constructor(g: { add: (o: any) => any }, o: { tint?: PaletteName; mix?: number; op?: number; order?: number; hue?: number; grid?: number } = {}) {
		this.u = { k: { value: 1 }, uTime: { value: 0 }, fl: { value: 1 }, gr: { value: o.grid ?? 1 }, op: { value: o.op ?? 0.8 }, mx: { value: o.mix ?? 0 }, hu: { value: o.hue ?? 0 }, lamp: { value: 0 }, T: { value: color(o.tint ?? 'gold').convertLinearToSRGB() }, X: { value: V(1) }, Y: { value: V(0, 1) }, Z: { value: V(0, 0, 1) }, pad: { value: 1.03 } };
		this.m = new THREE.Mesh(GEO, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: 'varying vec2 q; varying vec3 P; uniform float pad; void main(){ q=position.xy*pad; vec4 w=modelMatrix*vec4(position*pad,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `uniform float k,uTime,fl,gr,op,mx,hu,lamp; uniform vec3 T,X,Y,Z; varying vec2 q; varying vec3 P;
			vec3 film(float t){ return .5+.5*cos(6.28318*(t+vec3(.02,.36,.62))); }
			float net(float v,float n){ float x=v*n, d=abs(fract(x-.5)-.5), w=max(fwidth(x),1e-4); return (1.-smoothstep(0.,1.6*w,d))*(1.-smoothstep(.25,.6,w)); }
			void main(){ float r=length(q), w=max(fwidth(r),1e-4), in_=1.-smoothstep(1.-w,1.+w*.3,r); if(in_<.004) discard; float z=sqrt(max(1.-r*r,0.)); vec3 n=normalize(X*q.x+Y*q.y+Z*z), v=normalize(cameraPosition-P);
			 vec3 nf=normalize(Z); float fr=pow(1.-z,1.7), ed=exp(-(1.-r)/.10), hair=exp(-pow((1.-r)/.018,2.)); vec3 L=normalize(vec3(-.45,.75,.55)); float d=.5+.5*dot(mix(nf,n,fl),L), s=pow(max(dot(n,normalize(L+v)),0.),70.)*fl;
			 vec3 F=film(.60+hu+.22*n.y+.16*n.x+.02*uTime), dk=mix(vec3(.055,.075,.19),vec3(.10,.10,.34),d); vec3 C=dk+F*(.10+.55*mix(ed*.8,fr,fl))+vec3(.55,.75,1.)*hair*.55; vec3 Tt=T*(.24+.60*d*d)+T*(.70*mix(ed,fr,fl)+.55*hair)+F*.02; C=mix(C,Tt,mx);
			 float la=asin(clamp(n.y,-1.,1.))/3.14159, lo=atan(n.x,n.z)/6.28318+.012*uTime; float g=max(net(la,12.),net(lo,24.)*smoothstep(.96,.80,abs(n.y))); C+=mix(vec3(.45,.62,1.),T,mx)*g*.13*gr*fl; C+=vec3(1.,.97,.9)*s*.75; C+=mix(vec3(.5,.7,1.),T,mx)*lamp*(.25+.5*ed);
			 float a=(op+(1.-op)*clamp(.8*fr*fl+hair+.35*ed+s,0.,1.))*in_*k; gl_FragColor=vec4(C,a); }` })); this.m.renderOrder = o.order ?? 2; this.m.frustumCulled = false; this.m.matrixAutoUpdate = false; g.add(this.m);
	}
	/** a ball around c, seen by this camera: its true outline is a circle a little in front of its middle. `flat` 1 = a disk with the axes X, Y instead */
	at(cam: THREE.Camera, c: THREE.Vector3, r: number, flat = 0, X = V(1), Y = V(0, 1)) {
		const { M, u } = this; const e = this.c.copy(cam.position).sub(c), D = e.length(), z = this.Z.copy(e).divideScalar(D); const up = V(0, 1, 0); this.X.crossVectors(up, z).normalize(); this.Y.crossVectors(z, this.X); const o = (r * r) / D, R = r * Math.sqrt(Math.max(1e-6, 1 - (r * r) / (D * D))); let rr = R; const p = c.clone().addScaledVector(z, o * (1 - flat)); if (flat > 0) { rr = R + (r - R) * flat; this.X.lerp(X, flat).normalize(); this.Y.lerp(Y, flat); this.Y.addScaledVector(this.X, -this.Y.dot(this.X)).normalize(); this.Z.crossVectors(this.X, this.Y); }
		M.makeBasis(this.X.clone().multiplyScalar(rr), this.Y.clone().multiplyScalar(rr), this.Z.clone().multiplyScalar(rr)); M.setPosition(p); this.m.matrix.copy(M); this.m.matrixWorldNeedsUpdate = true; u.X.value.copy(this.X); u.Y.value.copy(this.Y); u.Z.value.copy(this.Z); return this;
	}
	fade(k: number) { this.u.k.value = k; this.m.visible = k > 0.003; return this; }
}
