// A town at night, seen from the air, from the fifth film: a regular grid of streets, towers of dark glass with warm windows, cars, a taxi and
// a bird. By day it is a model of white card. One unit is one block; east is +x, north is -z, and streets run along every whole number.
import * as THREE from 'three';
import { V } from './glassware';
import { dayDefine } from './materials';
import { theme } from '$lib/theme';
import { TAU, clamp, lerp } from './motion';
import { coverGLSL } from './thread';

/** the same number for the same i and k, somewhere between 0 and 1 */
export const rnd = (i: number, k = 0) => {
	const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
	return x - Math.floor(x);
};
type Place = { add: (o: THREE.Object3D) => unknown };
type Uniforms = Record<string, THREE.IUniform>;
const SKY = /* glsl */ `vec3 film(float t){ return .52+.48*cos(6.28318*(t+vec3(.02,.36,.62))); } float h1(float n){ return fract(sin(n*12.9898)*43758.5453); } float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }`;
/** half the width of a street */
export const HS = 0.17;
export interface CityState {
	/** how much of the city is there */ k?: number;
	/** the city steps back a little, so that lines and numbers over it are easy to read */ dim?: number;
}
export class City {
	g = new THREE.Group();
	u: Uniforms;
	cars: Cars;
	constructor(
		s: Place,
		o: {
			x?: [number, number];
			z?: [number, number];
			/** height of the houses in the cell between i and i+1, j and j+1 */ height?: (i: number, j: number, r: number) => number;
			far?: [number, number];
			mid?: THREE.Vector3;
			cars?: number;
			/** streets on which no car drives: along x or along z, and which one */ quiet?: (along: 'x' | 'z', line: number) => boolean;
		} = {}
	) {
		const X = o.x ?? [-8, 12],
			Z = o.z ?? [-12, 6],
			hf = o.height ?? ((_i, _j, r) => 0.15 + 0.5 * r);
		s.add(this.g);
		this.u = { uTime: { value: 0 }, k: { value: 1 }, dim: { value: 0 }, F: { value: new THREE.Vector2(...(o.far ?? [5, 9])) }, mid: { value: o.mid ?? V(2, 0, -1.5) } };
		// ── the houses
		const P: number[][] = []; // x, z, w, d, y0, h, seed, kind
		for (let i = X[0]; i < X[1]; i++)
			for (let j = Z[0]; j < Z[1]; j++) {
				const q = (k: number) => rnd(i * 57 + j * 131 + 7, k),
					H = hf(i, j, q(0)),
					cx = i + 0.5,
					cz = j + 0.5,
					a = 0.272,
					put = (x: number, z: number, w: number, d: number, h: number, sd: number) => {
						P.push([x, z, w, d, 0, h, sd, 0]);
						if (h > 0.62) {
							const f = 0.74 + 0.1 * rnd(sd * 999, 3),
								h2 = h * (0.28 + 0.2 * rnd(sd * 999, 4));
							P.push([x, z, w * f, d * f, h, h2, sd + 0.13, 1]);
							if (h > 1.05) P.push([x, z, w * f * 0.6, d * f * 0.6, h + h2, h2 * 0.5, sd + 0.27, 1]);
						}
					};
				if (H <= 0) continue;
				const T = q(1),
					g = 0.018,
					m = (k: number) => H * (0.72 + 0.56 * q(10 + k));
				if (T < 0.2 || H > 1) put(cx, cz, 2 * a, 2 * a, H, q(2));
				else if (T < 0.5) {
					const c = lerp(-0.08, 0.08, q(3));
					for (const [k, z0, z1] of [
						[0, -a, c - g],
						[1, c + g, a]
					] as const)
						for (const [l, x0, x1] of [
							[0, -a, -g],
							[1, g, a]
						] as const)
							put(cx + (x0 + x1) / 2, cz + (z0 + z1) / 2, x1 - x0, z1 - z0, m(2 * k + l), q(20 + 2 * k + l));
				} else if (T < 0.75) {
					const c = lerp(-0.1, 0.1, q(3));
					put(cx + (-a + c - g) / 2, cz, a + c - g, 2 * a, m(0), q(4));
					for (const [k, z0, z1] of [
						[0, -a, -g],
						[1, g, a]
					] as const)
						put(cx + (c + g + a) / 2, cz + (z0 + z1) / 2, a - c - g, z1 - z0, m(1 + k), q(5 + k));
				} else {
					const c = lerp(-0.1, 0.1, q(3));
					put(cx, cz + (-a + c - g) / 2, 2 * a, a + c - g, m(0), q(4));
					for (const [k, x0, x1] of [
						[0, -a, -a / 3 - g],
						[1, -a / 3 + g, a / 3 - g],
						[2, a / 3 + g, a]
					] as const)
						put(cx + (x0 + x1) / 2, cz + (c + g + a) / 2, x1 - x0, a - c - g, m(1 + k), q(6 + k));
				}
			}
		P.sort((p, q) => q[1] - p[1]);
		const n = P.length,
			B = new THREE.BoxGeometry(1, 1, 1);
		B.translate(0, 0.5, 0);
		const S = new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4),
			M = new THREE.Matrix4(),
			q0 = new THREE.Quaternion();
		B.setAttribute('sd', S);
		const m = new THREE.InstancedMesh(
			B,
			new THREE.ShaderMaterial({
				uniforms: this.u,
				defines: dayDefine(),
				transparent: true,
				vertexShader:
					'attribute vec4 sd; varying vec3 L,P; flat varying vec3 N,Z; flat varying vec4 D; void main(){ Z=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); L=position*Z; D=sd; N=normal; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
				fragmentShader: `uniform float uTime,k,dim; uniform vec2 F; uniform vec3 mid; varying vec3 L,P; flat varying vec3 N,Z; flat varying vec4 D; ${SKY}
			void main(){ vec3 n=normalize(N), v=normalize(cameraPosition-P); float dv=clamp(dot(n,v),0.,1.), fr=pow(1.-dv,2.6), sd=D.x*97., edge=0., pane=0., glow=0.; vec3 c; float up=step(.5,n.y);
			 vec3 A=normalize(vec3(-.5,.55,.45)); float df=.5+.5*dot(n,A); vec3 sh=mix(film(.52+.22*(1.-dv)+.30*D.x+.10*L.y/max(Z.y,.2)),vec3(.42,.52,.95),.45);
			 if(up>.5){ /* the roof */ vec2 e=vec2(Z.x,Z.z)*.5-abs(L.xz); float d=min(e.x,e.y), px=max(length(vec2(dFdx(d),dFdy(d))),1e-5), w=max(.0042,.8*px); float rim=1.-smoothstep(w*.4,w*1.6,d), par=exp(-max(d-.012,0.)/.02); vec2 b=vec2(Z.x,Z.z)*(.16+.12*h1(sd+3.)), bc=(vec2(h1(sd+4.),h1(sd+5.))-.5)*vec2(Z.x,Z.z)*.35; vec2 be=b-abs(L.xz-bc); float bd=min(be.x,be.y), bx=smoothstep(-1.2*px,1.2*px,bd), br=exp(-pow(max(abs(bd)-.0016,0.)/max(.0035,px),2.)); c=vec3(.050,.072,.150)+sh*(.030+.05*par)+vec3(.05,.07,.14)*bx*.5; c+=(sh*.6+vec3(.25,.33,.55))*(rim*.46+br*.13); float gl=step(.80,h1(sd+6.))*bx; c+=vec3(1.,.72,.36)*gl*(.20+.10*h1(sd+8.)); edge=max(rim,.5*br); }
			 else { float su=abs(n.x)>.5?Z.z:Z.x, x=abs(n.x)>.5?L.z:L.x; vec2 cell=vec2(.031,.040), nn=max(floor((vec2(su,Z.y)-vec2(.02,.03))/cell),vec2(1.)); vec2 q=vec2((x+.5*su),L.y-.018), qs=vec2(su,Z.y-.03)/nn; vec2 g=q/qs, id=floor(g), f=fract(g)-.5; vec2 fw=max(vec2(length(vec2(dFdx(g.x),dFdy(g.x))),length(vec2(dFdx(g.y),dFdy(g.y)))),1e-4);
			  float pr=.20+.48*h1(sd+1.)*h1(sd+2.), r=h2(id+floor(sd*31.)+(n.x+2.*n.z)*17.), fl=h2(vec2(id.y,floor(sd*17.)+n.x)); float on=smoothstep(pr+.03,pr,r*mix(1.,.55,step(.82,fl))), tw=.55+.45*h2(id*1.7+sd); vec2 a=smoothstep(vec2(.36)+fw*.7,vec2(.36)-fw*.7,abs(f)*vec2(1.,1.15)); float far=smoothstep(.45,1.1,max(fw.x,fw.y)), w=mix(on*tw*a.x*a.y,pr*.40,far)*step(0.,id.y)*step(id.y,nn.y-.5)*step(0.,id.x)*step(id.x,nn.x-.5);
			  vec3 lamp=mix(vec3(1.,.70,.34),mix(vec3(1.,.86,.62),vec3(.62,.80,1.),step(.7,h1(sd+9.))),step(.70,h2(id+sd*3.))); c=mix(vec3(.020,.032,.075),vec3(.060,.088,.20),df)*(.55+.6*L.y/(L.y+.5)); c+=sh*(.035+.30*fr*(.4+.6*L.y/(L.y+.4))); float hy=L.y/max(Z.y,.3); c+=sh*(.02+.10*hy*hy)*(.5+df)+vec3(.10,.16,.34)*.30*exp(-pow((L.y+.55*x-Z.y*(.45+.3*h1(sd+11.)))/(.16+.2*Z.y),2.))*(.35+.65*df); c+=lamp*w*.66; c+=vec3(1.,.66,.30)*(.26*exp(-P.y/.05)+.05*exp(-P.y/.22));
			  float d=min(.5*su-abs(x),Z.y-L.y), px=max(length(vec2(dFdx(d),dFdy(d))),1e-5), h=1.-smoothstep(max(.0016,.35*px),max(.0050,1.35*px),d); c+=(sh*.55+vec3(.2,.27,.46))*h*.34; edge=h; pane=mix(a.x*a.y,.5,far)*step(0.,id.y)*step(id.y,nn.y-.5)*step(0.,id.x)*step(id.x,nn.x-.5); glow=w; }
			 float dd=distance(P.xz,mid.xz), fg=1.-smoothstep(F.x,F.y,dd);
			 #ifdef DAY
			 c=mix(vec3(.72,.77,.90),vec3(.985,.985,1.),up>.5?.97:df*df)+(sh-.5)*.05; c*=mix(1.,.90,(1.-up)*exp(-P.y/.12)); c=mix(c,vec3(.55,.64,.84),.34*pane); c=mix(c,vec3(.95,.76,.42),.42*glow); c=mix(c,vec3(.44,.47,.68),.30*edge); c=mix(c,vec3(.97,.975,1.),.45*dim);
			 #else
			 c*=mix(1.,.50,dim);
			 #endif
			 gl_FragColor=vec4(c,fg*k); }`
			}),
			n
		);
		P.forEach((p, i) => {
			M.compose(V(p[0], p[4], p[1]), q0, V(p[2], p[5], p[3]));
			m.setMatrixAt(i, M);
			S.setXYZW(i, p[6], p[7], 0, 0);
		});
		m.frustumCulled = false;
		m.renderOrder = 0;
		this.g.add(m);
		// ── the ground: streets with their lamps
		const G = new THREE.Mesh(
			new THREE.PlaneGeometry(X[1] - X[0] + 1, Z[1] - Z[0] + 1),
			new THREE.ShaderMaterial({
				uniforms: this.u,
				defines: dayDefine(),
				transparent: true,
				vertexShader: 'varying vec3 P; void main(){ vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
				fragmentShader: `uniform float uTime,k,dim; uniform vec2 F; uniform vec3 mid; varying vec3 P; ${SKY}
			void main(){ vec2 p=P.xz, f=fract(p)-.5, a=abs(f); vec2 st=abs(fract(p+.5)-.5); const float hs=${HS}; vec2 b=a-vec2(.5-hs-.045); float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.045; float px=max(length(vec2(dFdx(d),dFdy(d))),1e-5);
			 float in_=smoothstep(px,-px,d), w=max(.0045,.75*px), curb=exp(-pow(d/w,2.))*min(1.,.0045/w+.25), hal=exp(-abs(d)/.028); vec2 fb=step(vec2(hs),st);
			 float street=1.-in_; vec3 asphalt=vec3(.030,.046,.100), walk=vec3(.046,.066,.140); vec3 c=mix(asphalt,walk,in_);
			 /* lamps along the kerbs, four to a side, their pools of light on the street */ float inX=step(st.y,st.x); /* street along x or along z */ float al=inX>.5?p.x:p.y, ac=inX>.5?st.y:st.x, s=abs(fract(al*6.)-.5)/6., in6=smoothstep(.155,.18,max(st.x,st.y)); float pool=exp(-(s*s*420.+pow(ac-hs*.95,2.)*330.))*in6; c+=vec3(1.,.68,.32)*pool*.40; float dot_=exp(-(s*s+pow(ac-hs*1.02,2.))/pow(max(.0075,1.1*px),2.))*min(1.,.0075/max(px,1e-5)); c+=vec3(1.,.82,.52)*dot_*.85*in6;
			 c+=vec3(.36,.52,.95)*(curb*.30+hal*.045); float cr=max(st.x,st.y); c+=vec3(.30,.36,.62)*street*.055*exp(-cr*cr*7.);
			 /* far away the cars are only lights that drift along the one-way streets */ float id=inX>.5?floor(p.y+.5):floor(p.x+.5), di=(mod(id,2.)<.5?1.:-1.)*(inX>.5?1.:-1.), z=al*1.6-di*uTime*(1.1+.25*h1(id*3.+inX)), ce=floor(z), cf=(fract(z)-.5-.3*(h2(vec2(ce,id))-.5))/1.6, ex=step(.42,h2(vec2(ce+7.,id*1.7+inX*5.))); float wd=max(.020,1.2*px); float tl=ex*exp(-(cf*cf*1.6+ac*ac*3.)/(wd*wd)*.5)*min(1.,.030/wd), rf=smoothstep(F.y+1.,F.y+2.,distance(p,mid.xz)); c+=mix(vec3(1.,.90,.70),vec3(1.,.22,.16),step(.55,h2(vec2(id,3.+inX))))*tl*rf*1.1*step(ac,hs);
			 float dd=distance(p,mid.xz), fg=1.-smoothstep(F.x,F.y,dd);
			 #ifdef DAY
			 c=mix(vec3(.845,.865,.925),vec3(.945,.95,.975),in_); c=mix(c,vec3(.50,.55,.74),.40*curb); c-=.03*pool; c=mix(c,vec3(.96,.965,.99),.35*dim);
			 #else
			 c*=mix(1.,.56,dim);
			 #endif
			 gl_FragColor=vec4(c,fg*k); }`
			})
		);
		G.rotation.x = -Math.PI / 2;
		G.position.set((X[0] + X[1]) / 2, 0, (Z[0] + Z[1]) / 2);
		G.frustumCulled = false;
		G.renderOrder = 0.1;
		this.g.add(G);
		this.cars = new Cars(this.u, o.cars ?? 50, X, Z, o.quiet);
		this.g.add(this.cars.g);
	}
	at(t: number, f: CityState = {}) {
		this.u.uTime.value = t;
		this.u.k.value = f.k ?? 1;
		this.u.dim.value = f.dim ?? 0;
		this.cars.at(t);
		this.g.visible = (f.k ?? 1) > 0.002;
	}
}
// ── cars ──────────────────────────────────────────────────────────────────
const sgn = (x: number) => (x < 0 ? -1 : 1),
	sup = (c: number, e: number) => sgn(c) * Math.abs(c) ** (2 / e);
/** a car, one unit long, driving towards +x, standing on y = 0. part: 0 body, 1 cabin, 2 wheel, 3 roof sign; w: how far round the cabin */
export function carGeo(sign = false) {
	const P: number[] = [],
		N: number[] = [],
		Q: number[] = [],
		I: number[] = [],
		add = (g: THREE.BufferGeometry, part: number, w?: (i: number) => number) => {
			const o = P.length / 3,
				p = g.attributes.position,
				n = g.attributes.normal;
			for (let i = 0; i < p.count; i++) {
				P.push(p.getX(i), p.getY(i), p.getZ(i));
				N.push(n.getX(i), n.getY(i), n.getZ(i));
				Q.push(part, w ? w(i) : 0);
			}
			for (let i = 0; i < g.index!.count; i++) I.push(g.index!.getX(i) + o);
		};
	const loft = (nu: number, nv: number, f: (u: number, v: number) => THREE.Vector3) => {
		const g = new THREE.BufferGeometry(),
			p: number[] = [],
			n: number[] = [],
			ix: number[] = [],
			a = V(),
			b = V(),
			h = 1e-3;
		for (let i = 0; i <= nu; i++)
			for (let j = 0; j <= nv; j++) {
				const u = i / nu,
					v = j / nv,
					c = f(u, v);
				a.copy(f(Math.min(1, u + h), v)).sub(f(Math.max(0, u - h), v));
				b.copy(f(u, (v + h) % 1)).sub(f(u, (v - h + 1) % 1));
				a.cross(b).normalize();
				if (!isFinite(a.x) || a.lengthSq() < 0.5) a.set(u < 0.5 ? -1 : 1, 0, 0);
				p.push(c.x, c.y, c.z);
				n.push(a.x, a.y, a.z);
			}
		for (let i = 0; i < nu; i++)
			for (let j = 0; j < nv; j++) {
				const q = i * (nv + 1) + j;
				ix.push(q, q + nv + 1, q + 1, q + 1, q + nv + 1, q + nv + 2);
			}
		g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
		g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
		g.setIndex(ix);
		return g;
	};
	const mix3 = (x: number, K: [number, number][]) => {
		let i = 0;
		while (i < K.length - 2 && x > K[i + 1][0]) i++;
		const s = clamp((x - K[i][0]) / (K[i + 1][0] - K[i][0])),
			k = s * s * (3 - 2 * s);
		return lerp(K[i][1], K[i + 1][1], k);
	};
	// the body, section by section from the back to the front
	add(
		loft(44, 40, (u, v) => {
			const x = -0.5 * Math.cos(Math.PI * clamp(u)),
				e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / 0.5, 7)), 1 / 5),
				w = 0.205 * (0.25 + 0.75 * e) * (u <= 0.0005 || u >= 0.9995 ? 0 : 1) * (1 - 0.05 * clamp(x * 2) ** 2),
				y1 = mix3(x, [
					[-0.5, 0.172],
					[-0.36, 0.192],
					[0.16, 0.188],
					[0.36, 0.166],
					[0.5, 0.13]
				]),
				y0 = mix3(x, [
					[-0.5, 0.088],
					[-0.42, 0.058],
					[0.42, 0.055],
					[0.5, 0.078]
				]),
				c = (y0 + y1) / 2,
				h = ((y1 - y0) / 2) * (0.55 + 0.45 * e),
				a = TAU * v;
			return V(x, c + h * sup(Math.sin(a), 4.5), w * sup(Math.cos(a), 5.5));
		}),
		0
	);
	// the cabin, ring by ring from the belt line to the roof
	add(
		loft(26, 72, (u, v) => {
			const a = -TAU * v,
				h = Math.min(1, u / 0.62),
				r = u > 0.62 ? (u - 0.62) / 0.38 : 0,
				q = Math.cos((r * Math.PI) / 2),
				y = 0.168 + 0.148 * h ** 0.96 + 0.02 * Math.sin((r * Math.PI) / 2),
				xf = lerp(0.225, 0.055, h),
				xr = lerp(-0.37, -0.225, h),
				hw = lerp(0.192, 0.15, h),
				cx = (xf + xr) / 2,
				L = (xf - xr) / 2,
				s = r ? lerp(0, 1, Math.max(q, 0)) : 1;
			return V(cx + L * s * sup(Math.cos(a), 5), y, hw * s * sup(Math.sin(a), 5));
		}),
		1
	);
	for (const x of [0.305, -0.3])
		for (const z of [-0.172, 0.172]) {
			const c = new THREE.CylinderGeometry(0.066, 0.066, 0.052, 28, 1);
			c.rotateX(Math.PI / 2);
			c.translate(x, 0.066, z);
			add(c, 2);
		}
	if (sign) {
		const c = new THREE.BoxGeometry(0.052, 0.045, 0.15, 1, 1, 1);
		c.translate(-0.075, 0.358, 0);
		add(c, 3);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
	g.setAttribute('pt', new THREE.Float32BufferAttribute(Q, 2));
	g.setIndex(I);
	return g;
}
const CARF = (
	taxi: boolean
) => `varying vec3 L,P,N,C; varying float T; uniform float k,dim; uniform vec2 F; uniform vec3 mid; ${SKY} ${taxi ? 'uniform sampler2D sig; uniform float lit,nod,who,roll,flash;' : ''}
	void main(){ vec3 n=normalize(N), v=normalize(cameraPosition-P); if(dot(n,v)<0.) n=-n; float dv=clamp(dot(n,v),0.,1.), fr=pow(1.-dv,3.); vec3 A=normalize(vec3(-.45,.8,.4)), r=reflect(-v,n); float df=.5+.5*dot(n,A), sp=pow(max(dot(n,normalize(A+v)),0.),60.); 
	 #ifdef DAY
	 vec3 env=mix(vec3(.55,.56,.62),vec3(.92,.95,1.),smoothstep(-.15,.8,r.y)); vec3 C0=C+.10;
	 #else
	 vec3 env=mix(vec3(.10,.07,.05),mix(vec3(.05,.08,.18),vec3(.34,.42,.62),smoothstep(.2,1.,r.y)),smoothstep(-.15,.25,r.y)), C0=C;
	 #endif
	 vec3 c; float g=0.;
	 vec3 paint=C0*(.26+.74*df*df)+env*(.16+.5*fr)+vec3(1.,.95,.85)*sp*.55; vec3 glass=vec3(.010,.016,.034)+env*(.34+.7*fr)+film(.2+.7*(1.-dv))*.05+vec3(1.)*sp*.5;
	 if(T<.5){ c=paint; /* wheel arches, sills, bumpers */ float w=min(distance(L.xy,vec2(.305,.066)),distance(L.xy,vec2(-.30,.066))); c=mix(c,vec3(.012,.016,.03),(1.-smoothstep(.076,.082,w))*step(.13,abs(L.z))); c=mix(c,vec3(.02,.025,.045),1.-smoothstep(.066,.074,L.y));
	  ${taxi ? 'vec2 q=vec2(L.x,L.y-.128)/.0165; float ck=mod(floor(q.x)+floor(q.y),2.); float st=step(0.,q.y)*step(q.y,2.)*step(.15,abs(L.z))*step(abs(L.x),.43)*step(.09,w); c=mix(c,ck>.5?vec3(.02,.025,.04):vec3(.86,.84,.78)*(.35+.5*df),st);' : ''}
	  /* the bonnet and the boot: their gaps */ float gap=min(abs(L.x-.245),abs(L.x+.375)); c*=1.-.55*exp(-pow(gap/.0035,2.))*step(.5,n.y); float hl=length((vec2(L.z,L.y)-vec2(sign(L.z)*.142,.117))/vec2(.036,.022)), fl=step(.43,L.x), bl=step(L.x,-.45); g=fl*(1.-smoothstep(.8,1.05,hl)); c=mix(c,vec3(1.,.96,.84),g); ${taxi ? 'c+=vec3(1.,.9,.65)*flash*fl*.55*exp(-max(hl-1.,0.)*1.4);' : ''} float tl=length((vec2(L.z,L.y)-vec2(sign(L.z)*.155,.140))/vec2(.034,.020)); c=mix(c,vec3(1.,.16,.14),bl*(1.-smoothstep(.8,1.05,tl))); }
	 else if(T<1.5){ /* windows all round, with the posts between them, and the roof */ float roof=smoothstep(.306,.314,L.y), belt=1.-smoothstep(.178,.184,L.y); float h=clamp((L.y-.168)/.148,0.,1.), xf=mix(.225,.055,h), xr=mix(-.37,-.225,h); float side=abs(L.z)>mix(.192,.15,h)*.985?1.:0.; float x=L.x; float post=max(1.-smoothstep(.010,.014,abs(x-(-.075))),0.); float edge=side>.5?min(xf-x,x-xr):1.; post=max(post*side,1.-smoothstep(.016,.022,abs(edge-.012))); float cor=side<.5?smoothstep(.80,.84,abs(L.z)/mix(.192,.15,h)):0.; ${taxi ? '/* the driver */ if(side>.5&&who>0.){ vec2 h0=vec2(.018+.005*nod,.258-.009*nod); float hd=length((L.xy-h0)/vec2(.0205,.026)), sh=length((L.xy-vec2(-.002,.172))/vec2(.055,.050)), cp=max(length((L.xy-h0-vec2(.0,.012))/vec2(.024,.019)),(h0.y+.010-L.y)*60.), br=length((L.xy-h0-vec2(.022,.0125))/vec2(.017,.0045)); float m=1.-smoothstep(.93,1.05,min(hd,sh)); vec3 dc=mix(vec3(.12,.13,.22),vec3(.62,.42,.30),step(hd,1.05)); dc+=vec3(.5,.34,.16)*.35*smoothstep(-.02,.03,L.x-h0.x); float cm=1.-smoothstep(.93,1.05,min(cp,br)); dc=mix(dc,vec3(.05,.07,.15)+vec3(.3,.2,.1)*.25,cm); m=max(m,cm); glass=mix(glass,dc+glass*.35,m*who); }' : ''} c=mix(glass,paint,clamp(max(max(roof,belt),max(post,cor)),0.,1.)); }
	 else if(T<2.5){ float w=min(distance(L.xy,vec2(.305,.066)),distance(L.xy,vec2(-.30,.066))); c=vec3(.014,.017,.03)+env*.10*fr; float a=step(.5,abs(n.z)); c=mix(c,vec3(.30,.33,.42)*(.4+.8*df),a*(1.-smoothstep(.040,.044,w))); }
	 else { ${taxi ? 'vec2 q=vec2(L.z/.15+.5,(L.y-.3355)/.045); if(N.x<0.) q.x=q.x; else q.x=1.-q.x; float tx=abs(n.x)>.5?texture2D(sig,q).r:0.; c=mix(vec3(1.,.90,.62),vec3(.10,.06,.02),tx)*(.55+.55*lit);' : 'c=paint;'} }
	 float dd=distance(P.xz,mid.xz), fg=1.-smoothstep(F.x,F.y,dd);
	 #ifndef DAY
	 c*=mix(1.,.72,dim);
	 #endif
	 gl_FragColor=vec4(c,fg*k); }`;
/** soft light on the road in front of a car (two beams), and the red behind it; one plane, x forward */
export const BEAM = /* glsl */ `varying vec2 q; varying float A; uniform float k; ${coverGLSL} float b(vec2 p,float z){ p.y-=z; float x=p.x-.50; if(x<0.) return 0.; float w=.045+.24*x; return exp(-p.y*p.y/(w*w))*exp(-x*1.55)*smoothstep(0.,.10,x)*(.10/(.10+w))*1.6; } void main(){ float h=b(q,.142)+b(q,-.142), r=exp(-(pow((q.x+.62)/.13,2.)+pow(q.y/.20,2.))); h*=smoothstep(1.7,.9,abs(q.y)); 
	#ifdef DAY
	vec2 s=vec2(q.x/.62,q.y/.30); gl_FragColor=vec4(.16,.20,.38,.42*exp(-pow(dot(s,s),2.)*.9)*k*min(A,1.));
	#else
	gl_FragColor=cover((vec3(1.,.86,.60)*h*.75+vec3(1.,.14,.10)*r*.16)*k*A,0.);
	#endif
	}`;
/**
 * The other cars. All of them drive at one speed: whoever goes along x is at a crossing on the full beat, whoever goes along z on the half one,
 * so that no two ever meet, however long one looks on.
 */
class Cars {
	g = new THREE.Group();
	private L: { ax: 0 | 1; line: number; dir: number; p0: number }[] = [];
	private m: THREE.InstancedMesh;
	private b: THREE.InstancedMesh;
	private M = new THREE.Matrix4();
	private q = new THREE.Quaternion();
	private R: [number, number][];
	constructor(
		u: Uniforms,
		n: number,
		X: [number, number],
		Z: [number, number],
		quiet?: (along: 'x' | 'z', line: number) => boolean,
		private size = 0.2
	) {
		this.R = [X, Z];
		const cols = theme.day
			? [
					[0.55, 0.62, 0.8],
					[0.8, 0.82, 0.88],
					[0.78, 0.5, 0.56],
					[0.45, 0.66, 0.72],
					[0.93, 0.93, 0.96],
					[0.42, 0.45, 0.58]
				]
			: [
					[0.08, 0.11, 0.2],
					[0.3, 0.33, 0.4],
					[0.16, 0.05, 0.07],
					[0.05, 0.12, 0.16],
					[0.42, 0.42, 0.44],
					[0.1, 0.1, 0.13]
				];
		const seen = new Set<string>();
		const c: number[] = [];
		for (let k = 0; this.L.length < n && k < 4000; k++) {
			const ax = (rnd(k, 1) < 0.5 ? 0 : 1) as 0 | 1;
			const [a, b] = this.R[1 - ax];
			const line = a + 1 + Math.floor(rnd(k, 2) * (b - a - 1));
			const block = Math.floor(rnd(k, 3) * (this.R[ax][1] - this.R[ax][0]));
			const name = `${ax} ${line} ${block}`;
			if (seen.has(name) || quiet?.(ax ? 'z' : 'x', line)) continue;
			seen.add(name);
			// (every street is one-way)
			this.L.push({ ax, line, dir: (Math.abs(line) % 2 ? -1 : 1) * (ax ? -1 : 1), p0: block + 0.5 * ax + 0.12 * (rnd(k, 4) - 0.5) });
			c.push(...cols[Math.floor(rnd(k, 5) * cols.length)]);
		}
		const N = this.L.length;
		const G = carGeo();
		G.setAttribute('cc', new THREE.InstancedBufferAttribute(new Float32Array(c), 3));
		this.m = new THREE.InstancedMesh(
			G,
			new THREE.ShaderMaterial({
				uniforms: u,
				defines: dayDefine(),
				transparent: true,
				side: THREE.DoubleSide,
				vertexShader:
					'attribute vec2 pt; attribute vec3 cc; varying vec3 L,P,N,C; varying float T; void main(){ L=position; T=pt.x; C=cc; mat4 I=modelMatrix*instanceMatrix; N=normalize(mat3(I)*normal); vec4 w=I*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
				fragmentShader: CARF(false)
			}),
			N
		);
		const pl = new THREE.PlaneGeometry(3.4, 1.6);
		pl.translate(0.9, 0, 0);
		pl.rotateX(-Math.PI / 2);
		this.b = new THREE.InstancedMesh(
			pl,
			new THREE.ShaderMaterial({
				uniforms: u,
				defines: dayDefine(),
				transparent: true,
				depthWrite: false,
				vertexShader:
					'uniform vec2 F; uniform vec3 mid; varying vec2 q; varying float A; void main(){ q=vec2(position.x,-position.z); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); A=1.-smoothstep(F.x,F.y,distance(w.xz,mid.xz)); gl_Position=projectionMatrix*viewMatrix*w; }',
				fragmentShader: BEAM
			}),
			N
		);
		this.m.frustumCulled = this.b.frustumCulled = false;
		this.m.renderOrder = 0.05;
		this.b.renderOrder = 0.3;
		this.g.add(this.m, this.b);
		this.at(0);
	}
	at(t: number) {
		const z = V(this.size, this.size, this.size);
		const p = V();
		this.L.forEach((c, i) => {
			const [a, b] = this.R[c.ax];
			const s = a + ((((c.p0 + c.dir * 0.8 * t) % (b - a)) + (b - a)) % (b - a));
			this.q.setFromAxisAngle(V(0, 1, 0), c.ax ? (c.dir < 0 ? Math.PI / 2 : -Math.PI / 2) : c.dir > 0 ? 0 : Math.PI);
			p.set(c.ax ? c.line : s, 0, c.ax ? s : c.line);
			this.m.setMatrixAt(i, this.M.compose(p, this.q, z));
			p.y = 0.006;
			this.b.setMatrixAt(i, this.M.compose(p, this.q, z));
		});
		this.m.instanceMatrix.needsUpdate = this.b.instanceMatrix.needsUpdate = true;
	}
}
/** the taxi, with its light on the roof */
export class Taxi {
	g = new THREE.Group();
	u: Uniforms;
	constructor(
		s: Place,
		public size = 0.27,
		u0?: Uniforms
	) {
		const cv = document.createElement('canvas');
		cv.width = 512;
		cv.height = 154;
		const g = cv.getContext('2d')!;
		g.fillStyle = '#000';
		g.fillRect(0, 0, 512, 154);
		g.fillStyle = '#fff';
		g.font = '700 128px "EB Garamond", serif';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.letterSpacing = '10px';
		g.fillText('TAXI', 261, 84);
		const T = new THREE.CanvasTexture(cv);
		T.colorSpace = THREE.NoColorSpace;
		T.anisotropy = 8;
		this.u = {
			...(u0 ?? { k: { value: 1 }, dim: { value: 0 }, F: { value: new THREE.Vector2(1e3, 2e3) }, mid: { value: V() } }),
			sig: { value: T },
			lit: { value: 1 },
			nod: { value: 0 },
			who: { value: 0 },
			roll: { value: 0 },
			flash: { value: 0 }
		};
		if (u0) this.u.dim = { value: 0 };
		const G = carGeo(true),
			m = new THREE.Mesh(
				G,
				new THREE.ShaderMaterial({
					uniforms: this.u,
					defines: dayDefine(),
					transparent: true,
					side: THREE.DoubleSide,
					vertexShader:
						'attribute vec2 pt; varying vec3 L,P,N,C; varying float T; void main(){ L=position; T=pt.x; C=vec3(.98,.66,.10); N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
					fragmentShader: CARF(true)
				})
			);
		m.frustumCulled = false;
		m.renderOrder = 0.06;
		const pl = new THREE.PlaneGeometry(5.4, 3.4);
		pl.translate(1.9, 0, 0);
		pl.rotateX(-Math.PI / 2);
		const b = new THREE.Mesh(
			pl,
			new THREE.ShaderMaterial({
				uniforms: this.u,
				defines: dayDefine(),
				transparent: true,
				depthWrite: false,
				vertexShader:
					'uniform float flash; varying vec2 q; varying float A; void main(){ q=vec2(position.x,-position.z); A=1.5*(1.+.8*flash); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
				fragmentShader: BEAM
			})
		);
		b.position.y = 0.03;
		b.frustumCulled = false;
		b.renderOrder = 0.35;
		this.g.add(m, b);
		// the glow around its lamps: only seen by whoever stands in their light
		const H = new THREE.InstancedBufferGeometry();
		H.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3));
		H.setIndex([0, 1, 2, 2, 1, 3]);
		H.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array([0.49, 0.117, 0.142, 1, 0.49, 0.117, -0.142, 1, -0.5, 0.14, 0.155, 0, -0.5, 0.14, -0.155, 0]), 4));
		H.instanceCount = 4;
		const h = new THREE.Mesh(
			H,
			new THREE.ShaderMaterial({
				uniforms: this.u,
				transparent: true,
				depthWrite: false,
				depthTest: false,
				vertexShader:
					'attribute vec4 at; varying vec2 q; flat varying vec2 A; void main(){ q=position.xy; vec4 w=modelMatrix*vec4(at.xyz,1.); vec3 f=normalize(mat3(modelMatrix)*vec3(at.w*2.-1.,0.,0.)), v=normalize(cameraPosition-w.xyz); A=vec2(at.w,smoothstep(.10,.75,dot(f,v))); float z=length(modelMatrix[0].xyz)*mix(.13,.30,at.w); vec4 e=viewMatrix*w; e.xy+=q*z; gl_Position=projectionMatrix*e; }',
				fragmentShader: `uniform float k,flash; varying vec2 q; flat varying vec2 A; ${coverGLSL} void main(){ float r=length(q); if(r>1.) discard; float g=pow(1.-r,2.6)*.55+exp(-r*r*60.)*.6; gl_FragColor=cover(mix(vec3(1.,.14,.10)*.7,vec3(1.,.90,.68)*(1.+1.1*flash),A.x)*g*A.y*k,0.); }`
			})
		);
		h.frustumCulled = false;
		h.renderOrder = 7.5;
		h.visible = !theme.day;
		this.g.add(h);
		this.g.scale.setScalar(size);
		s.add(this.g);
	}
	/** along the way x = 0 … 4, then north to z = -3: d = how far it has come (0 … 7), r = the radius of its turn */
	drive(d: number, r = 0.2, W = 4) {
		const q = (Math.PI / 2) * r,
			a = W - r,
			p = this.g.position;
		if (d <= a) {
			p.set(d, 0, 0);
			this.g.rotation.y = 0;
		} else if (d < a + 2 * r) {
			const z = ((d - a) / (2 * r)) * (Math.PI / 2);
			p.set(W - r + r * Math.sin(z), 0, -(r - r * Math.cos(z)));
			this.g.rotation.y = z;
		} else {
			p.set(W, 0, -(d - W));
			this.g.rotation.y = Math.PI / 2;
		}
		void q;
	}
}
// ── the bird ──────────────────────────────────────────────────────────────
/** a white bird with long, slightly bent wings: it beats them, then it glides. It flies towards +x of its group */
export class Bird {
	g = new THREE.Group();
	private w: THREE.BufferGeometry[];
	u: Uniforms;
	private nS = 40;
	private nC = 8;
	constructor(s: Place, size = 0.3) {
		this.u = { k: { value: 1 } };
		const mt = new THREE.ShaderMaterial({
			uniforms: this.u,
			defines: dayDefine(),
			side: THREE.DoubleSide,
			transparent: true,
			vertexShader:
				'attribute float e; varying vec3 N,P; varying float E; void main(){ E=e; N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
			fragmentShader: /* glsl */ `uniform float k; varying vec3 N,P; varying float E; void main(){ vec3 n=normalize(N), v=normalize(cameraPosition-P); if(dot(n,v)<0.) n=-n; float d=clamp(dot(n,v),0.,1.), f=pow(1.-d,2.), b=.5+.5*dot(n,normalize(vec3(-.4,.8,.45))); vec3 c=mix(vec3(.30,.38,.58),vec3(.93,.95,1.),b*b)*(.62+.38*b); c=mix(c,vec3(.10,.13,.24),smoothstep(.70,1.,E)*.62); c+=vec3(.45,.9,.95)*f*.35;
			#ifdef DAY
			c=mix(vec3(.16,.30,.50),vec3(.62,.80,.92),b*b); c=mix(c,vec3(.12,.18,.36),smoothstep(.60,1.,E)*.7);
			#endif
			gl_FragColor=vec4(c,k); }`
		});
		const body: number[] = [],
			nor: number[] = [],
			ix: number[] = [],
			nu = 40,
			nv = 20,
			R = (x: number) => {
				const K: [number, number][] = [
					[-0.5, 0.004],
					[-0.36, 0.022],
					[-0.1, 0.058],
					[0.1, 0.066],
					[0.24, 0.05],
					[0.31, 0.04],
					[0.38, 0.041],
					[0.44, 0.028],
					[0.47, 0.01],
					[0.52, 0.0015]
				];
				let i = 0;
				while (i < K.length - 2 && x > K[i + 1][0]) i++;
				const s = clamp((x - K[i][0]) / (K[i + 1][0] - K[i][0]));
				return lerp(K[i][1], K[i + 1][1], s * s * (3 - 2 * s));
			};
		for (let i = 0; i <= nu; i++)
			for (let j = 0; j <= nv; j++) {
				const x = -0.5 + (1.02 * i) / nu,
					a = (TAU * j) / nv,
					r = R(x),
					dr = (R(x + 0.01) - R(x - 0.01)) / 0.02;
				body.push(x, r * Math.sin(a) * 0.9 + 0.02 * Math.max(0, x - 0.2), r * Math.cos(a));
				const n = V(-dr, Math.sin(a), Math.cos(a)).normalize();
				nor.push(n.x, n.y, n.z);
				if (i < nu && j < nv) {
					const q = i * (nv + 1) + j;
					ix.push(q, q + nv + 1, q + 1, q + 1, q + nv + 1, q + nv + 2);
				}
			}
		const G = new THREE.BufferGeometry();
		G.setAttribute('position', new THREE.Float32BufferAttribute(body, 3));
		G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
		G.setAttribute('e', new THREE.Float32BufferAttribute(new Float32Array(body.length / 3), 1));
		G.setIndex(ix);
		this.g.add(new THREE.Mesh(G, mt));
		// the tail: a fan
		const tp: number[] = [],
			tn: number[] = [],
			te: number[] = [],
			ti: number[] = [];
		for (let i = 0; i <= 12; i++) {
			const z = -1 + i / 6,
				l = 0.17 + 0.05 * Math.abs(z);
			tp.push(-0.34, 0.004, 0.018 * z, -0.4 - l * Math.cos(0.34 * z), 0.004, (0.4 * l + 0.02) * z * 0.9);
			tn.push(0, 1, 0, 0, 1, 0);
			te.push(0, 0.55);
			if (i < 12) {
				const q = 2 * i;
				ti.push(q, q + 1, q + 3, q, q + 3, q + 2);
			}
		}
		const TG = new THREE.BufferGeometry();
		TG.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3));
		TG.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3));
		TG.setAttribute('e', new THREE.Float32BufferAttribute(te, 1));
		TG.setIndex(ti);
		this.g.add(new THREE.Mesh(TG, mt));
		this.w = [1, -1].map(() => {
			const g = new THREE.BufferGeometry(),
				m = (this.nS + 1) * (this.nC + 1),
				I: number[] = [],
				E: number[] = [];
			g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * m), 3));
			for (let i = 0; i <= this.nS; i++)
				for (let j = 0; j <= this.nC; j++) {
					E.push(i / this.nS);
					if (i < this.nS && j < this.nC) {
						const q = i * (this.nC + 1) + j;
						I.push(q, q + this.nC + 1, q + 1, q + 1, q + this.nC + 1, q + this.nC + 2);
					}
				}
			g.setAttribute('e', new THREE.Float32BufferAttribute(E, 1));
			g.setIndex(I);
			this.g.add(new THREE.Mesh(g, mt));
			return g;
		});
		this.g.traverse((o) => {
			o.renderOrder = 7;
		});
		this.g.scale.setScalar(size);
		s.add(this.g);
	}
	/** ph: how many beats it has done; beat: 0 = it glides, 1 = full beats; k: how much of it is there */
	at(ph: number, beat = 1, k = 1) {
		this.u.k.value = k;
		this.g.visible = k > 0.003;
		const a = TAU * ph,
			S = lerp(0.13, 0.1 + 0.6 * Math.sin(a), beat),
			Wr = lerp(-0.2, -0.2 + 0.72 * Math.sin(a - 1.2), beat),
			fold = lerp(0, 0.5 * Math.max(0, Math.sin(a + 1.9)), beat); // how far the arm is lifted, how the hand follows a little later, and how it is drawn in on the way up
		this.w.forEach((g, si) => {
			const d = si ? -1 : 1,
				p = g.attributes.position as THREE.BufferAttribute,
				nS = this.nS,
				nC = this.nC,
				ds = 1.04 / nS;
			let x = 0.115,
				y = 0,
				z = 0;
			for (let i = 0; i <= nS; i++) {
				const s = i / nS,
					h = clamp((s - 0.2) / 0.5),
					hh = h * h * (3 - 2 * h),
					th = S + Wr * hh,
					sw = -0.34 + 1.05 * hh + 0.25 * s * s + fold * hh * 0.7 - fold * 0.35 * (1 - hh);
				if (i) {
					x -= Math.sin(sw) * ds;
					y += Math.cos(sw) * Math.sin(th) * ds;
					z += Math.cos(sw) * Math.cos(th) * ds;
				}
				const c = lerp(0.225, 0.15, s) * Math.pow(Math.max(0, 1 - s ** 3.2), 0.6) + 0.002;
				for (let j = 0; j <= nC; j++) {
					const v = j / nC,
						cam = 0.022 * Math.sin(Math.PI * v) * (1 - 0.6 * s);
					p.setXYZ(i * (nC + 1) + j, x + 0.02 - c * v, 0.022 + y + cam - 0.03 * v * beat * Math.cos(a) * (0.3 + s), d * (0.02 + z));
				}
			}
			p.needsUpdate = true;
			g.computeVertexNormals();
		});
	}
}
/** a soft beam of light that stands on a place and goes out upwards */
export class Beam {
	m: THREE.Mesh;
	u: Uniforms;
	constructor(
		s: Place,
		public p: THREE.Vector3,
		c: [number, number, number],
		public h = 1.6,
		w = 0.05
	) {
		this.u = { k: { value: 0 }, c: { value: V(...c) }, h: { value: h }, w: { value: w }, p0: { value: p } };
		this.m = new THREE.Mesh(
			new THREE.PlaneGeometry(2, 1),
			new THREE.ShaderMaterial({
				uniforms: this.u,
				defines: dayDefine(),
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				vertexShader:
					'uniform vec3 p0; uniform float h,w; varying vec2 q; void main(){ q=vec2(position.x,position.y+.5); vec3 p=(modelMatrix*vec4(p0,1.)).xyz, v=normalize(cameraPosition-p), r=normalize(cross(vec3(0.,1.,0.),v)); gl_Position=projectionMatrix*viewMatrix*vec4(p+r*q.x*w*3.+vec3(0.,q.y*h,0.),1.); }',
				fragmentShader: /* glsl */ `uniform vec3 c; uniform float k; varying vec2 q; ${coverGLSL} void main(){ float a=exp(-q.x*q.x*9.*1.6)+.25*exp(-q.x*q.x*4.), y=pow(1.-q.y,1.8); 
			#ifdef DAY
			gl_FragColor=vec4(c*c*.9,.6*a*y*k);
			#else
			gl_FragColor=cover((c+vec3(.25)*exp(-q.x*q.x*60.))*a*y*k,0.);
			#endif
			}`
			})
		);
		this.m.frustumCulled = false;
		this.m.renderOrder = 5;
		s.add(this.m);
	}
	at(k: number, h = 1) {
		this.u.k.value = k;
		this.u.h.value = this.h * h;
		this.m.visible = k > 0.003;
	}
}
/** a pane of light in the shape of a triangle, brighter along its edges */
export const pane = (s: Place, A: THREE.Vector3, B: THREE.Vector3, C: THREE.Vector3, c: [number, number, number]) => {
	const g = new THREE.BufferGeometry().setFromPoints([A, B, C]);
	g.setAttribute('b', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1], 3));
	const ar = B.clone().sub(A).cross(C.clone().sub(A)).length(),
		hs = V(ar / B.distanceTo(C), ar / A.distanceTo(C), ar / A.distanceTo(B)),
		u: Uniforms = { k: { value: 0 }, c: { value: V(...c) }, hs: { value: hs }, uTime: { value: 0 } },
		m = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				uniforms: u,
				defines: dayDefine(),
				transparent: true,
				depthWrite: false,
				depthTest: false,
				side: THREE.DoubleSide,
				vertexShader: 'attribute vec3 b; varying vec3 B; void main(){ B=b; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
				fragmentShader: /* glsl */ `uniform float k,uTime; uniform vec3 c,hs; varying vec3 B; ${coverGLSL} void main(){ vec3 d=B*hs; float m=min(d.x,min(d.y,d.z)), e=exp(-m/.10); float w=.5+.5*sin(d.x*2.2+d.y*1.4-uTime*.6); 
		#ifdef DAY
		gl_FragColor=vec4(c*c*.8,(.10+.04*w+.22*e)*k);
		#else
		gl_FragColor=cover(c*(.10+.05*w+.28*e)*k,0.);
		#endif
		}`
			})
		);
	m.frustumCulled = false;
	m.renderOrder = 3;
	s.add(m);
	return {
		m,
		at(t: number, k: number) {
			u.k.value = k;
			u.uTime.value = t;
			m.visible = k > 0.003;
		}
	};
};
