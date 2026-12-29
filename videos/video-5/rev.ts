// a ball whose rings can be pushed straight out to the wall of its cylinder, and a wall that can be unrolled; everything exact, in the film's glass
import { THREE, V } from './kit5';
import { color, type PaletteName } from '$lib/three/materials';
const LOOK = `vec3 film(float t){ return .5+.5*cos(6.28318*(t+vec3(.02,.36,.62))); }
	float net(float x){ float d=abs(fract(x-.5)-.5), w=max(fwidth(x),1e-4); return (1.-smoothstep(.2*w,1.7*w,d))*(1.-smoothstep(.25,.6,w)); }`;
/** v = height from -1 to 1, a = way around. push(v): 0 on the ball, 1 on the wall */
export class Rev {
	g = new THREE.Group(); u: any; private M: THREE.Mesh[] = [];
	constructor(p: { add: (o: any) => any }, public R: number, o: { tint?: PaletteName; mix?: number; op?: number; order?: number; band?: boolean; grid?: number; back?: number } = {}) {
		this.u = { R: { value: R }, k: { value: 1 }, uTime: { value: 0 }, all: { value: 0 }, p: { value: 0 }, v0: { value: 0.5 }, dv: { value: 0.08 }, cutB: { value: 0 }, un: { value: 0 }, op: { value: o.op ?? 0.7 }, gr: { value: o.grid ?? 1 }, mx: { value: o.mix ?? 0 }, T: { value: color(o.tint ?? 'gold').convertLinearToSRGB() }, cap: { value: 2 }, ax: { value: V(0, 1, 0) }, CT: { value: color('gold').convertLinearToSRGB() }, lamp: { value: 0 }, grow: { value: 1 }, sp: { value: 0 } };
		const geo = new THREE.PlaneGeometry(2, 2, o.band ? 200 : 220, o.band ? 8 : 150), order = o.order ?? 2;
		for (const side of [THREE.BackSide, THREE.FrontSide]) { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side, uniforms: this.u, vertexShader: `uniform float R,all,p,v0,dv,un,grow; varying vec3 N,P,O; varying vec2 q; float e3(float x){ x=clamp(x,0.,1.); return x*x*x*(x*(6.*x-15.)+10.); }
			float push(float v){ ${o.band ? 'return e3(p);' : 'return e3(all*2.4-abs(v-v0)*.85);'} }
			vec3 at(float a,float v){ float r=mix(sqrt(max(1.-v*v,0.)),1.,push(v))*R, c=max(1.-un,1e-3); return vec3(r*sin(c*a)/c, v*R, r*(cos(c*a)-1.)/c+r*c); }
			void main(){ float a=position.x*3.14159265, v=${o.band ? 'v0+dv*position.y' : 'sin(position.y*1.5707963)*.99999'}; vec3 A=at(a,v), t1=at(a+.004,v)-at(a-.004,v), t2=at(a,min(v+.004,.99999))-at(a,max(v-.004,-.99999)); vec3 n=normalize(cross(t1,t2)); if(abs(v)>.9985&&push(v)<.5) n=vec3(0.,sign(v),0.); q=vec2(a,v); O=A/R; mat3 m3=mat3(modelMatrix); N=normalize(m3*n); vec4 w=modelMatrix*vec4(A*grow,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
			fragmentShader: `uniform float k,uTime,op,gr,mx,v0,dv,cutB,cap,lamp,un,all,p,sp; uniform vec3 T,ax,CT; varying vec3 N,P,O; varying vec2 q; ${LOOK}
			void main(){ if(k<.004) discard; if(cutB>.5&&abs(q.y-v0)<dv) discard; vec3 n=normalize(N), v=normalize(cameraPosition-P); if(!gl_FrontFacing) n=-n; float z=clamp(dot(n,v),0.,1.), fr=pow(1.-z,1.9), d=.5+.5*dot(n,normalize(vec3(-.45,.75,.55))), s=pow(max(dot(n,normalize(normalize(vec3(-.45,.75,.55))+v)),0.),70.);
			 vec3 F=film(.58+.20*n.y+.14*n.x+.045*sin(.23*uTime)+.06*un), dk=mix(vec3(.05,.07,.18),vec3(.10,.10,.34),d); vec3 C=dk+F*(.10+.55*fr)+F*.10*un; vec3 Tt=T*(.24+.55*d*d)+T*.7*fr; C=mix(C,Tt,mx);
			 float g=${o.band ? '0.' : 'max(net((q.y+1.)*8.)*step(abs(q.y),.96),net((q.x/6.28318+.5+sp)*24.)*mix(smoothstep(.985,.90,abs(q.y)),1.,clamp(all*2.,0.,1.)))'}; C+=mix(vec3(.45,.62,1.),T,mx)*g*.16*gr; float ed=${o.band ? 'exp(-(1.-abs((q.y-v0)/dv))*dv/.008)' : '0.'}; C+=T*ed*.55; if(cap<1.5){ float c=dot(normalize(O),ax), w=max(fwidth(c),1e-4), in_=smoothstep(-w,w,c-cap); C=mix(C,CT*(.22+.55*d*d)+CT*.55*fr,in_*.80); C+=CT*exp(-pow((c-cap)/(2.2*w),2.))*.9; }
			 C+=vec3(1.,.97,.9)*s*.7+mix(vec3(.5,.7,1.),T,mx)*lamp; float a=(op+(1.-op)*clamp(.8*fr+s+.5*ed,0.,1.))*(gl_FrontFacing?1.:${(o.back ?? 0.75).toFixed(2)})*k; gl_FragColor=vec4(C,a); }` })); m.frustumCulled = false; m.renderOrder = side === THREE.BackSide ? order : order + 0.2; this.g.add(m); this.M.push(m); } p.add(this.g);
	}
	order(back: number, front: number) { this.M[0].renderOrder = back; this.M[1].renderOrder = front; }
	fade(k: number) { this.u.k.value = k; this.g.visible = k > 0.003; return this; }
}
/** the unrolled wall in four equal parts; each becomes a disk of the same height, and at every height its width only moves, so its area never changes */
export class Quarters {
	g = new THREE.Group(); u: any;
	constructor(p: { add: (o: any) => any }, public R: number, gap = 0.14) {
		this.u = { R: { value: R }, m: { value: 0 }, k: { value: 1 }, uTime: { value: 0 }, sep: { value: 0 } };
		for (let i = 0; i < 4; i++) { const u = { ...this.u, i: { value: i - 1.5 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 2, 160), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: `uniform float R,m,i,sep; varying vec2 q; varying float H; void main(){ float v=sin(position.y*1.5707963), h=mix(.7853982,sqrt(max(1.-v*v,0.)),m); q=vec2(position.x*h,v); H=h; float c=i*mix(1.5707963,2.+${(gap / R).toFixed(4)},sep); gl_Position=projectionMatrix*modelViewMatrix*vec4(R*(c+q.x),R*v,0.,1.); }`, fragmentShader: `uniform float R,m,k,uTime,i; varying vec2 q; varying float H; ${LOOK} void main(){ if(k<.004) discard; vec2 e=vec2(H-abs(q.x),1.-abs(q.y)); float dr=min(e.x,e.y), dd=1.-length(q), d=mix(dr,max(dd,0.),m)*R; vec3 F=film(.62+.18*q.y+.03*i+.045*sin(.23*uTime)); vec3 C=mix(vec3(.06,.075,.2),vec3(.11,.11,.36),.5+.5*q.y)+F*.17+F*.5*exp(-d/.13)+vec3(.6,.8,1.)*exp(-pow(d/.018,2.))*.7; gl_FragColor=vec4(C,k*(.86+.14*exp(-d/.05))); }` })); m.renderOrder = 2; m.frustumCulled = false; this.g.add(m); } p.add(this.g);
	}
	fade(k: number) { this.u.k.value = k; this.g.visible = k > 0.003; return this; }
}
