// The way of the taxi as a flight of stairs, from the fifth film: with every step its corners fold in and there are twice as many. Lines, stairs and
// numbers are worked out for every pixel, so that one may come as close as one likes and nothing ever trembles. By day the stairs are white stone.
import * as THREE from 'three';
import { dayDefine, shaderColor } from './materials';
import { clamp } from './motion';
import { coverGLSL } from './thread';

type Place = { add: (o: THREE.Object3D) => unknown };
const FILM = 'vec3 film(float t){ return .52+.48*cos(6.28318*(t+vec3(.02,.36,.62))); }';
// The route runs from (0,0) to (4,3). With n steps, every step is 4/n wide and 3/n high; u folds the inner corner of every step in, up to half a step: then there are 2n of them.
// Everything is counted from the middle of the line, (2, 1.5), which is a corner of every one of these stairs, and is made S times as big: so nothing ever trembles, however close we come.
const STEP = `uniform float W,H,u,S; uniform vec2 O0; float cell(float X){ return floor((X-O0.x)/W); } float top(float X){ if(X<-2.*S) return -1.5*S; if(X>=2.*S) return 1.5*S; float i=cell(X), f=(X-O0.x)/W-i; return O0.y+H*(i+(f>=1.-.5*u?.5*u:0.)); }`;
export class Stair {
	u: Record<string, THREE.IUniform>;
	private q: THREE.InstancedBufferGeometry;
	private a: THREE.InstancedBufferAttribute;
	private b: THREE.InstancedBufferAttribute;
	g = new THREE.Group();
	constructor(s: Place) {
		s.add(this.g);
		const f = (x: unknown = 0) => ({ value: x });
		this.u = {
			uRatio: f(1),
			uScale: f(1),
			GO: f(shaderColor('gold')),
			TE: f(shaderColor('teal')),
			VI: f(shaderColor('violet')),
			uTime: f(),
			W: f(4),
			H: f(3),
			u: f(),
			S: f(1),
			Dz: f(1.6),
			k: f(1),
			g: f(7),
			run: f(-9),
			ar: f(),
			vk: f(),
			vg: f(),
			off: f(),
			va: f(),
			pr: f(),
			lk: f(1),
			O0: { value: new THREE.Vector2() }
		};
		// treads and risers, going back into the dark
		const G = (this.q = new THREE.InstancedBufferGeometry());
		G.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], 3));
		G.setIndex([0, 1, 2, 2, 1, 3]);
		this.a = new THREE.InstancedBufferAttribute(new Float32Array(4 * 6000), 4);
		this.b = new THREE.InstancedBufferAttribute(new Float32Array(6000), 1);
		G.setAttribute('A', this.a);
		G.setAttribute('B', this.b);
		const m = new THREE.Mesh(
			G,
			new THREE.ShaderMaterial({
				uniforms: this.u,
				defines: dayDefine(),
				transparent: true,
				side: THREE.DoubleSide,
				vertexShader:
					'attribute vec4 A; attribute float B; uniform float Dz; varying vec3 P; varying vec2 q; flat varying vec2 L; void main(){ q=position.xy; L=vec2(B,length(A.zw-A.xy)); P=vec3(mix(A.xy,A.zw,position.x),-position.y*Dz); gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.); }',
				fragmentShader: /* glsl */ `uniform float uTime,Dz,k,lk; uniform vec3 GO,TE; varying vec3 P; varying vec2 q; flat varying vec2 L; ${STEP} ${FILM}
			void main(){ vec3 v=normalize(cameraPosition-P), nT=vec3(0.,1.,0.), nR=vec3(-1.,0.,0.); float z=-P.z, px=max(length(vec2(length(dFdx(P)),length(dFdy(P)))),1e-5)*.7; float big=smoothstep(2.5,14.,W/px*.5*(1.+step(u,.001)));
			 float hz=.5+.5*sin(P.z*1.1+.35*(P.x+P.y)+uTime*.12); vec3 T=vec3(.070,.100,.215)+film(.52+.10*P.z+.05*(P.x+P.y))*.085+vec3(.22,.32,.62)*.26*pow(hz,6.); vec3 R=vec3(.095,.145,.310)+film(.66+.07*P.z)*.095+vec3(.24,.36,.70)*.30*pow(hz,5.);
			 vec3 av=mix(T,R,.43)+vec3(.03,.045,.09); vec3 c=mix(av,L.x<.5?T:R,big);
			 /* light on the front edge of every step */ float e=(1.-q.x)*L.y, e0=q.x*L.y, wl=max(1.1*px,.0035); c+=vec3(.50,.66,1.)*(.55*exp(-pow(e/wl,2.))*step(.5,L.x)+.30*exp(-pow(e0/wl,2.))*step(L.x,.1))*big*(.45+.55*exp(-z/1.2)); c+=vec3(.35,.5,.9)*.10*exp(-e/(.12*W+.02))*step(.5,L.x)*big;
			 c+=(L.x<.5?GO:TE)*.34*exp(-z/.16)*lk*mix(.7,1.,big);
			 #ifdef DAY
			 vec3 T0=vec3(.955,.962,.99)+(film(.52+.10*P.z+.05*(P.x+P.y))-.5)*.03, R0=vec3(.735,.780,.900)+(film(.66+.07*P.z)-.5)*.04; c=mix(mix(T0,R0,.43),L.x<.5?T0:R0,big); c=mix(c,vec3(.40,.44,.68),.42*exp(-pow(e/wl,2.))*step(.5,L.x)*big+.25*exp(-pow(e0/wl,2.))*step(L.x,.1)*big); c=mix(c,L.x<.5?GO:TE,.16*exp(-z/.16)*lk);
			 #endif
			  float fa=exp(-pow(z/(.62*min(Dz,8.)),2.)*1.4)*smoothstep(0.,.02,1.-q.y); float l=max(abs(P.x)-2.*S,0.); fa*=exp(-l*l/1.1); gl_FragColor=vec4(c,fa*k); }`
			})
		);
		m.frustumCulled = false;
		m.renderOrder = 0;
		this.g.add(m);
		// the front: one pane that ends exactly along the stairs
		const pl = new THREE.PlaneGeometry(22, 14),
			F = new THREE.Mesh(
				pl,
				new THREE.ShaderMaterial({
					uniforms: this.u,
					defines: dayDefine(),
					transparent: true,
					vertexShader: 'varying vec3 P; void main(){ P=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
					fragmentShader: /* glsl */ `uniform float uTime,k; varying vec3 P; ${STEP} ${FILM}
			void main(){ float t=top(P.x), dv=t-P.y; if(dv<0.) discard; float dg=max((P.x*.75-P.y)*.8,0.), l=max(abs(P.x)-2.*S,0.); vec3 c=vec3(.030,.046,.104)+film(.56+.05*P.x+.08*P.y+.03*sin(uTime*.2))*.060; c+=vec3(.12,.18,.42)*(.60*exp(-dv/.10)+.62*exp(-dv/.60)); float ba=.5+.5*sin(1.3*(P.x+.8*P.y)-uTime*.16); c+=vec3(.14,.21,.46)*.24*pow(ba,5.);
			 #ifdef DAY
			 c=vec3(.875,.895,.955)+(film(.56+.05*P.x+.08*P.y)-.5)*.03-vec3(.10,.085,.04)*(.5*exp(-dv/.10)+.6*exp(-dv/.60));
			 #endif
			 float fa=exp(-dv/1.5)*exp(-l*l/1.1); gl_FragColor=vec4(c,fa*k); }`
				})
			);
		F.frustumCulled = false;
		F.renderOrder = 0.1;
		this.g.add(F);
		// all lines on it: the way of the taxi, the way of the bird, the two measures
		const O = new THREE.Mesh(
			pl,
			new THREE.ShaderMaterial({
				uniforms: this.u,
				defines: dayDefine(),
				transparent: true,
				depthTest: false,
				depthWrite: false,
				vertexShader: 'varying vec3 P; void main(){ P=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
				fragmentShader: /* glsl */ `uniform vec3 GO,TE,VI; uniform float uRatio,uScale,uTime,k,g,run,ar,vk,vg,off,va,pr; varying vec3 P; ${STEP} ${FILM} ${coverGLSL}
			float top3(vec3 c){ return max(c.r,max(c.g,c.b)); }
			float sd(vec2 p,vec2 a,vec2 b,out float h){ vec2 e=b-a; float l=dot(e,e); h=l>1e-12?clamp(dot(p-a,e)/l,0.,1.):0.; return distance(p,a+h*e); }
			/* the long slope, drawn as far as g, measured from its middle: exact however close we are */ float slope(vec2 p,float g,out float h){ float x=dot(p,vec2(.8,.6)), y=abs(dot(p,vec2(-.6,.8))), L=2.5*S, e=-L+2.*L*g, o=max(max(-L-x,x-e),0.); h=clamp((x+L)/max(e+L,1e-6),0.,1.); return o>0.?length(vec2(o,y)):y; }
			float tri(vec2 p,vec2 c,vec2 d,float s){ p-=c; vec2 q=vec2(dot(p,d),abs(dot(p,vec2(-d.y,d.x)))); vec2 n=normalize(vec2(.46,1.)); float a=dot(q-vec2(s,0.),n), b=-q.x-.62*s; return max(a,b); }
			vec3 ln(float d,vec3 c,float cw){ float x=d/PX, a=smoothstep(cw+.6,cw-.6,x); return mix(c*(.22*pow(max(1.-x/15.,0.),2.2)+.18*exp(-x/3.)),c*.97+.03,a); }
			void main(){ vec2 p=P.xy; vec2 dx=dFdx(p),dy=dFdy(p); PX=sqrt(abs(dx.x*dy.y-dx.y*dy.x))*uRatio*uScale; float wp=W/PX*mix(1.,.5,u), near=1e9, arc=0.; vec3 col=vec3(0.); vec3 best=GO; float hh; vec2 at=vec2(0.); float A=2.*S, B=1.5*S, lim=g-3.5; /* how far the way is drawn, counted along it */
			 float i0=cell(clamp(p.x,-A,A-1e-4*W)), da=1e9; vec3 ac=GO; for(int j=-2;j<=2;j++) for(int m=-1;m<=1;m++){ if(m!=0&&j!=0) continue; float i=(m==0)?i0+float(j):floor((clamp(p.y,-B,B-1e-4*H)-O0.y)/H); vec2 o=O0+vec2(i*W,i*H); if(o.x<-A-.5*W||o.x>=A-.5*W) continue; float d1=.5*u*W,d2=.5*u*H; vec2 q[5]; q[0]=o; q[1]=o+vec2(W-d1,0.); q[2]=o+vec2(W-d1,d2); q[3]=o+vec2(W,d2); q[4]=o+vec2(W,H);
			  for(int e=0;e<4;e++){ vec2 a=q[e],b=q[e+1]; float s0=(a.x+a.y)/S,s1=(b.x+b.y)/S; if(s0>=lim||s1<=s0) continue; if(s1>lim) b=mix(a,b,(lim-s0)/(s1-s0)); float d=sd(p,a,b,hh); if(d<near){ near=d; best=(e==0||e==2)?GO:TE; at=mix(a,b,hh); } if(ar>.001&&u<.001&&(e==0||e==3)){ vec2 dr=e==0?vec2(1.,0.):vec2(0.,1.); float t=tri(p,mix(q[e==0?0:1],q[e==0?1:4],.5)+dr*0.,dr,.075); if(t<da){ da=t; ac=e==0?GO:TE; } } } }
			 /* so fine that no eye can see the steps: one line, in the mixture of both colours */ float fi=smoothstep(5.,1.6,wp); float so; float ds=slope(p,clamp(g/7.,0.,1.),so); vec3 mixc=mix(GO,TE,.36)*1.02; near=mix(near,max(ds-.12*W,0.),fi); best=mix(best,mixc,fi); if(g>.001) col=max(col,ln(near,best,1.6)); float along=(at.x+at.y)/S+3.5; along=mix(along,7.*so,fi); float rr=(along-run)*S; col+=(best*.6+.5)*exp(-rr*rr/.018)*pow(max(1.-near/PX/16.,0.),2.)*1.1;
			 if(da<1e8) col=mix(col,ac*1.05+.05,ar*smoothstep(.8,-.8,da/PX)); 
			 /* the straight way, in its own colour, with its own direction */ if(vk>.001){ vec2 n=vec2(-.6,.8)*off; float d=slope(p-n,vg,hh); vec3 v=ln(d,VI,1.8); col=max(col,v*vk); if(va>.001){ vec2 dr=vec2(.8,.6); float x=dot(p-n,dr), c=1.25, i=floor(x/c-uTime*.10+.5)+uTime*.10; float lo=dot(p-n,vec2(-.6,.8)); vec2 q=vec2(x-i*c,lo); float t=tri(q,vec2(0.),vec2(1.,0.),.105), ok=step(abs(i*c),2.5*S-.2); col=mix(col,VI*1.08+.04,va*ok*smoothstep(.8,-.8,t/PX)); } }
			 /* all the parts that go across, put side by side, and all the parts that go up */ if(pr>.001){ vec2 a=vec2(-A,-B-.34), b=vec2(A,-B-.34), c=vec2(A+.34,-B), e=vec2(A+.34,B); b=mix(a,b,clamp(pr*1.6,0.,1.)); e=mix(c,e,clamp(pr*1.6-.6,0.,1.)); float d=sd(p,a,b,hh); col=max(col,ln(d,GO,1.3)*.85); float w2=W*(u>.5?.5:1.), tk=abs(fract(p.x/w2+.5)-.5)*w2; float tt=smoothstep(7.,16.,w2/PX)*step(p.x,b.x+.02)*step(a.x-.02,p.x); col+=GO*tt*.8*smoothstep(1.3,.3,tk/PX)*smoothstep(.075,.065,abs(p.y-a.y)); if(pr>.38){ d=sd(p,c,e,hh); col=max(col,ln(d,TE,1.3)*.85); float h2_=H*(u>.5?.5:1.); tk=abs(fract(p.y/h2_+.5)-.5)*h2_; tt=smoothstep(7.,16.,h2_/PX)*step(p.y,e.y+.02)*step(c.y-.02,p.y); col+=TE*tt*.8*smoothstep(1.3,.3,tk/PX)*smoothstep(.075,.065,abs(p.x-c.x)); } }
			 
			 #ifdef DAY
			 float m=clamp(max(col.r,max(col.g,col.b)),1e-4,1.); /* light turns into ink: its colour stays, and where it was bright the ink is thick */ vec3 hue=col/m, W3=vec3(1./(.002+dot(hue-GO/top3(GO),hue-GO/top3(GO))),1./(.002+dot(hue-TE/top3(TE),hue-TE/top3(TE))),1./(.002+dot(hue-VI/top3(VI),hue-VI/top3(VI)))); /* and it is as dark as the ink of the book */ float deep=dot(W3,vec3(top3(GO),top3(TE),top3(VI)))/dot(W3,vec3(1.)); gl_FragColor=vec4(min(hue*deep,1.),smoothstep(.06,.62,m)*k);
			 #else
			 gl_FragColor=cover(col*k,0.);
			 #endif
			 }`.replace('float sd(', 'float PX; float sd(')
			})
		);
		O.frustumCulled = false;
		O.renderOrder = 4;
		this.g.add(O);
		// (its lines are as wide as those of a Thread)
		const size = new THREE.Vector2();
		O.onBeforeRender = (r) => {
			r.getSize(size);
			this.u.uRatio.value = r.getPixelRatio();
			this.u.uScale.value = clamp(size.x / 1250, 0.5, 0.75);
		};
	}
	/** level: log2 of the number of steps (in between, the corners are being folded); S: how many times closer we are */
	at(t: number, level: number, S: number, f: { k?: number; g?: number; run?: number; ar?: number; vk?: number; vg?: number; off?: number; va?: number; pr?: number } = {}) {
		const l = Math.floor(level + 1e-6),
			u = clamp(level - l),
			n = 2 ** l,
			W = (4 * S) / n,
			H = (3 * S) / n,
			U = this.u;
		U.uTime.value = t;
		U.W.value = W;
		U.H.value = H;
		U.u.value = u < 1e-4 ? 0 : u;
		U.O0.value.set(n === 1 ? -2 * S : 0, n === 1 ? -1.5 * S : 0);
		U.S.value = S;
		U.Dz.value = Math.min(1.7 * S, 11);
		for (const k of ['k', 'ar', 'vk', 'vg', 'off', 'va', 'pr'] as const) U[k].value = f[k] ?? (k === 'k' ? 1 : 0);
		U.g.value = f.g ?? 7;
		U.run.value = f.run ?? -99;
		U.lk.value = clamp((f.g ?? 7) / 3) * 1;
		const a = this.a.array as Float32Array,
			b = this.b.array as Float32Array,
			R = 5.6;
		let c = 0;
		const add = (x0: number, y0: number, x1: number, y1: number, r: number) => {
			if (c >= 6000) return;
			a.set([x0, y0, x1, y1], 4 * c);
			b[c++] = r;
		};
		if (-2 * S > -R) add(-2 * S - 4, -1.5 * S, -2 * S, -1.5 * S, 0.25);
		if (2 * S < R) add(2 * S, 1.5 * S, 2 * S + 4, 1.5 * S, 0);
		const i0 = Math.max(-n / 2, Math.floor(-R / W)),
			i1 = Math.min(n / 2, Math.ceil(R / W)),
			N0 = n === 1 ? 0 : i0,
			N1 = n === 1 ? 1 : i1;
		for (let i = N0; i < N1; i++) {
			const x = n === 1 ? -2 * S : i * W,
				y = n === 1 ? -1.5 * S : i * H,
				d = (u * W) / 2,
				e = (u * H) / 2;
			add(x, y, x + W - d, y, i === (n === 1 ? 0 : -n / 2) ? 0.25 : 0);
			/* where the floor goes on into the first step there is no edge */ if (u > 1e-4) {
				add(x + W - d, y, x + W - d, y + e, 1);
				add(x + W - d, y + e, x + W, y + e, 0);
			}
			add(x + W, y + e, x + W, y + H, 1);
		}
		this.q.instanceCount = c;
		this.a.needsUpdate = this.b.needsUpdate = true;
	}
}
