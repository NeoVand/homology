// A rope of twisted strands that cannot stretch, rods with joints, and a tower crane as a lattice of true triangles (from the fifth film).
import * as THREE from 'three';
import { V } from './glassware';
import { dayDefine } from './materials';
import { TAU, clamp, lerp } from './motion';
import { coverGLSL } from './thread';

type Place = { add: (o: THREE.Object3D) => unknown };
const NOISE =
	'vec3 film(float t){ return .52+.48*cos(6.28318*(t+vec3(.02,.36,.62))); } float h1(float n){ return fract(sin(n*12.9898)*43758.5453); } float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }';
/** a rope along any closed or open way: three strands, each of many yarns, warm light on it. Its thickness is real, its twist follows its length */
export class TwistedRope {
	m: THREE.Mesh;
	u: Record<string, THREE.IUniform>;
	private pos: THREE.BufferAttribute;
	private nor: THREE.BufferAttribute;
	private ux: THREE.BufferAttribute;
	private tg: THREE.BufferAttribute;
	private M = 14;
	constructor(
		s: Place,
		public n = 420,
		public r = 0.05,
		o: { order?: number; pitch?: number; tint?: [number, number, number] } = {}
	) {
		const g = new THREE.BufferGeometry(),
			N = (n + 1) * (this.M + 1);
		this.pos = new THREE.BufferAttribute(new Float32Array(3 * N), 3);
		this.nor = new THREE.BufferAttribute(new Float32Array(3 * N), 3);
		this.ux = new THREE.BufferAttribute(new Float32Array(2 * N), 2);
		g.setAttribute('position', this.pos);
		g.setAttribute('normal', this.nor);
		g.setAttribute('q', this.ux);
		this.tg = new THREE.BufferAttribute(new Float32Array(3 * N), 3);
		g.setAttribute('tg', this.tg);
		const I: number[] = [];
		for (let i = 0; i < n; i++)
			for (let j = 0; j < this.M; j++) {
				const a = i * (this.M + 1) + j;
				I.push(a, a + this.M + 1, a + 1, a + 1, a + this.M + 1, a + this.M + 2);
			}
		g.setIndex(I);
		this.u = { k: { value: 1 }, uTime: { value: 0 }, r: { value: r }, pi: { value: o.pitch ?? 7.5 }, c: { value: V(...(o.tint ?? [0.92, 0.7, 0.42])) }, glow: { value: 0.0 } };
		this.m = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				uniforms: this.u,
				transparent: true,
				side: THREE.DoubleSide,
				vertexShader:
					'attribute vec2 q; attribute vec3 tg; varying vec2 Q; varying vec3 N,P,T; void main(){ Q=q; T=mat3(modelMatrix)*tg; N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
				fragmentShader: `uniform float k,r,pi,glow,uTime; uniform vec3 c; varying vec2 Q; varying vec3 N,P,T; ${NOISE}
			void main(){ vec3 n=normalize(N), v=normalize(cameraPosition-P); float a=Q.y, s=Q.x/r; /* arc length in rope radii */ float px=max(length(vec2(dFdx(s),dFdy(s))),1e-4); float ph=a*3./6.28318+s/pi*3., f=fract(ph)-.5; float far=smoothstep(.5,2.2,px); float bump=cos(f*6.28318)*.5+.5; /* the valley between two strands */ float val=pow(1.-smoothstep(.0,.34,.5-abs(f)),1.6);
			 float yr=ph*7.+s*.9+a*1.114085, y=.5+.5*sin(yr*6.28318*.5+2.*sin(s*.7)); float fib=.5+.5*sin(yr*25.13274+a*31.+sin(s*3.)*2.); vec3 sidev=normalize(cross(n,normalize(T))); vec3 nn=normalize(n+.55*sin(f*6.28318)*sidev*(1.-far)); vec3 L=normalize(vec3(-.45,.75,.55)), L2=normalize(vec3(.7,.1,-.35)); float d=.5+.5*dot(nn,L), rim=pow(1.-clamp(dot(n,v),0.,1.),2.4), sp=pow(max(dot(nn,normalize(L+v)),0.),18.); vec3 col=c*(.10+.78*d*d)*(1.-.72*val*(1.-far)-.25*far)*(.80+.20*mix(y,.5,far)+.10*(mix(fib,.5,smoothstep(.1,.6,px))-.5)); col+=c*vec3(1.,.92,.8)*sp*.22*(1.-val); col+=vec3(.30,.42,.85)*(rim*.42+.16*max(dot(nn,L2),0.)); col+=c*glow;
			 #ifdef DAY
			 col=c*(.62+.55*d*d)*(1.-.5*val*(1.-far)-.12*far)*(.86+.14*mix(y,.5,far)+.08*(mix(fib,.5,smoothstep(.1,.6,px))-.5))+vec3(1.,.97,.9)*sp*.16*(1.-val);
			 #endif
			 gl_FragColor=vec4(col,k); }`
			})
		);
		this.m.frustumCulled = false;
		this.m.renderOrder = o.order ?? 2;
		s.add(this.m);
	}
	private a = V();
	private b = V();
	private T = V();
	private U = V();
	private W = V();
	private p = V();
	/** f(x) for x from 0 to 1; up: which way is up along the rope */
	lay(f: (x: number, o: THREE.Vector3) => void, closed = false, up = V(0, 0, 1)) {
		const { n, M, r } = this;
		let s = 0;
		const last = V(),
			h = 0.5 / n;
		for (let i = 0; i <= n; i++) {
			const x = i / n,
				x0 = closed ? (x - h + 1) % 1 : Math.max(0, x - h),
				x1 = closed ? (x + h) % 1 : Math.min(1, x + h);
			f(closed ? x % 1 : x, this.p);
			f(x0, this.a);
			f(x1, this.b);
			this.T.copy(this.b).sub(this.a).normalize();
			if (i) s += this.p.distanceTo(last);
			last.copy(this.p);
			this.U.copy(up).addScaledVector(this.T, -up.dot(this.T)).normalize();
			this.W.crossVectors(this.T, this.U);
			for (let j = 0; j <= M; j++) {
				const a = (TAU * j) / M,
					c = Math.cos(a),
					q = Math.sin(a),
					k = i * (M + 1) + j;
				this.nor.setXYZ(k, this.U.x * c + this.W.x * q, this.U.y * c + this.W.y * q, this.U.z * c + this.W.z * q);
				this.pos.setXYZ(k, this.p.x + r * (this.U.x * c + this.W.x * q), this.p.y + r * (this.U.y * c + this.W.y * q), this.p.z + r * (this.U.z * c + this.W.z * q));
				this.ux.setXY(k, s, a);
				this.tg.setXYZ(k, this.T.x, this.T.y, this.T.z);
			}
		}
		if (closed) {
			/* the twist has to close as well */ const m = (this.u.pi.value * r) / 1,
				w = Math.max(1, Math.round(s / m)),
				e = (w * m) / s;
			for (let i = 0; i < this.ux.count; i++) this.ux.setX(i, this.ux.getX(i) * e);
		}
		this.tg.needsUpdate = this.pos.needsUpdate = this.nor.needsUpdate = this.ux.needsUpdate = true;
		return this;
	}
	at(t: number, k = 1, glow = 0) {
		this.u.k.value = k;
		this.u.uTime.value = t;
		this.u.glow.value = glow;
		this.m.visible = k > 0.003;
	}
}
const STEEL = /* glsl */ `vec3 steel(vec3 n,vec3 v,vec3 c,float g){ vec3 L=normalize(vec3(-.45,.75,.5)), r=reflect(-v,n); float d=.5+.5*dot(n,L), fr=pow(1.-clamp(dot(n,v),0.,1.),3.), sp=pow(max(dot(n,normalize(L+v)),0.),50.); vec3 env=mix(vec3(.07,.09,.17),vec3(.34,.44,.74),smoothstep(-.2,.95,r.y)); 
	#ifdef DAY
	return c*(.46+.62*d*d)+(1.-c)*.10*fr+vec3(1.)*sp*.3;
	#else
	return c*(.16+.70*d*d)+env*(.20+.6*fr)*mix(vec3(1.),c*1.4,.35)+vec3(1.,.95,.86)*sp*.5+c*g;
	#endif
	}`;
/** many round rods, all in one mesh: from a to b, r thick; colour and strength for each */
export class Rods {
	m: THREE.InstancedMesh;
	u: Record<string, THREE.IUniform>;
	col: THREE.InstancedBufferAttribute;
	private M = new THREE.Matrix4();
	private q = new THREE.Quaternion();
	private d = V();
	private c = V();
	private z = V();
	constructor(
		s: Place,
		public n: number,
		o: { seg?: number; order?: number; far?: [number, number] } = {}
	) {
		const g = new THREE.CylinderGeometry(1, 1, 1, o.seg ?? 16, 1, false);
		this.col = new THREE.InstancedBufferAttribute(new Float32Array(4 * n).fill(1), 4);
		g.setAttribute('cc', this.col);
		this.u = { k: { value: 1 }, uTime: { value: 0 }, F: { value: new THREE.Vector2(...(o.far ?? [900, 1000])) } };
		this.m = new THREE.InstancedMesh(
			g,
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				uniforms: this.u,
				transparent: true,
				vertexShader:
					'attribute vec4 cc; varying vec4 C; varying vec3 N,P; varying float y; void main(){ C=cc; y=position.y; mat4 I=modelMatrix*instanceMatrix; vec3 e=vec3(dot(I[0].xyz,I[0].xyz),dot(I[1].xyz,I[1].xyz),dot(I[2].xyz,I[2].xyz)); N=normalize(mat3(I)*(normal/max(e,vec3(1e-12)))); vec4 w=I*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
				fragmentShader: `uniform float k; uniform vec2 F; varying vec4 C; varying vec3 N,P; varying float y; ${NOISE} ${STEEL} void main(){ if(C.a<.004) discard; vec3 n=normalize(N), v=normalize(cameraPosition-P); vec3 c=steel(n,v,C.rgb,.0); float g=1.-smoothstep(F.x,F.y,distance(cameraPosition,P)); gl_FragColor=vec4(c,k*g*C.a); }`
			}),
			n
		);
		this.m.frustumCulled = false;
		this.m.renderOrder = o.order ?? 0.5;
		s.add(this.m);
	}
	put(i: number, a: THREE.Vector3, b: THREE.Vector3, r: number, c?: [number, number, number], k = 1) {
		this.d.copy(b).sub(a);
		const l = this.d.length();
		this.c.copy(a).add(b).multiplyScalar(0.5);
		this.q.setFromUnitVectors(V(0, 1), l > 1e-9 ? this.d.divideScalar(l) : this.d.set(0, 1, 0));
		this.z.set(r, Math.max(l, 1e-6), r);
		this.m.setMatrixAt(i, this.M.compose(this.c, this.q, this.z));
		if (c) this.col.setXYZW(i, c[0], c[1], c[2], k);
		return this;
	}
	done() {
		this.m.instanceMatrix.needsUpdate = this.col.needsUpdate = true;
		return this;
	}
}
/** balls of steel for the joints */
export class Balls {
	m: THREE.InstancedMesh;
	u: Record<string, THREE.IUniform>;
	col: THREE.InstancedBufferAttribute;
	private M = new THREE.Matrix4();
	private z = V();
	private q = new THREE.Quaternion();
	constructor(
		s: Place,
		public n: number,
		o: { order?: number; far?: [number, number] } = {}
	) {
		const g = new THREE.SphereGeometry(1, 28, 18);
		this.col = new THREE.InstancedBufferAttribute(new Float32Array(4 * n).fill(1), 4);
		g.setAttribute('cc', this.col);
		this.u = { k: { value: 1 }, F: { value: new THREE.Vector2(...(o.far ?? [900, 1000])) } };
		this.m = new THREE.InstancedMesh(
			g,
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				uniforms: this.u,
				transparent: true,
				vertexShader:
					'attribute vec4 cc; varying vec4 C; varying vec3 N,P; void main(){ C=cc; mat4 I=modelMatrix*instanceMatrix; vec3 e=vec3(dot(I[0].xyz,I[0].xyz),dot(I[1].xyz,I[1].xyz),dot(I[2].xyz,I[2].xyz)); N=normalize(mat3(I)*(normal/max(e,vec3(1e-12)))); vec4 w=I*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
				fragmentShader: `uniform float k; uniform vec2 F; varying vec4 C; varying vec3 N,P; ${NOISE} ${STEEL} void main(){ if(C.a<.004) discard; vec3 n=normalize(N), v=normalize(cameraPosition-P); vec3 c=steel(n,v,C.rgb,.12); float g=1.-smoothstep(F.x,F.y,distance(cameraPosition,P)); gl_FragColor=vec4(c,k*g*C.a); }`
			}),
			n
		);
		this.m.frustumCulled = false;
		this.m.renderOrder = o.order ?? 0.5;
		s.add(this.m);
	}
	put(i: number, p: THREE.Vector3, r: number, c?: [number, number, number], k = 1) {
		this.m.setMatrixAt(i, this.M.compose(p, this.q, this.z.setScalar(Math.max(r, 1e-6))));
		if (c) this.col.setXYZW(i, c[0], c[1], c[2], k);
		return this;
	}
	done() {
		this.m.instanceMatrix.needsUpdate = this.col.needsUpdate = true;
		return this;
	}
}
/** boxes of steel: the cab, the counterweights, the hook block */
export class Boxes extends Balls {
	private e = new THREE.Euler();
	private Q = new THREE.Quaternion();
	private S = V();
	private N = new THREE.Matrix4();
	constructor(s: Place, n: number, o: { order?: number } = {}) {
		super(s, n, o);
		const g = new THREE.BoxGeometry(1, 1, 1);
		g.setAttribute('cc', this.col);
		this.m.geometry.dispose();
		this.m.geometry = g;
	}
	box(i: number, p: THREE.Vector3, w: number, h: number, d: number, c: [number, number, number], ry = 0, k = 1) {
		this.m.setMatrixAt(i, this.N.compose(p, this.Q.setFromEuler(this.e.set(0, ry, 0)), this.S.set(w, h, d)));
		this.col.setXYZW(i, c[0], c[1], c[2], k);
		return this;
	}
}
/** small lights that keep a least size on the screen: warning lamps, windows of the cab */
export class Lamps {
	m: THREE.Points;
	u: Record<string, THREE.IUniform>;
	a: THREE.BufferAttribute;
	constructor(s: Place, P: THREE.Vector3[], C: [number, number, number][], size = 0.3) {
		const g = new THREE.BufferGeometry().setFromPoints(P);
		g.setAttribute('c', new THREE.Float32BufferAttribute(C.flat(), 3));
		this.a = new THREE.BufferAttribute(new Float32Array(P.length).fill(1), 1);
		g.setAttribute('a', this.a);
		this.u = { k: { value: 1 }, z: { value: size }, uPixel: { value: 1 } };
		this.m = new THREE.Points(
			g,
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				uniforms: this.u,
				transparent: true,
				depthWrite: false,
				vertexShader:
					'attribute vec3 c; attribute float a; uniform float z; uniform float uPixel; varying vec3 C; void main(){ C=c*a; vec4 v=modelViewMatrix*vec4(position,1.); v.xyz*=1.-.05/length(v.xyz); gl_Position=projectionMatrix*v; gl_PointSize=max(9.,z*2.35*430./-v.z)*uPixel; }',
				fragmentShader: /* glsl */ `uniform float k; varying vec3 C; ${coverGLSL} void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; 
			#ifdef DAY
			gl_FragColor=vec4(C*.9,min(1.,length(C))*(1.-smoothstep(.22,.42,r))*k);
			#else
			gl_FragColor=cover((C*pow(1.-r,2.4)*.8+(C+.35)*exp(-r*r*46.)*min(1.,length(C)))*k,0.);
			#endif
			}`
			})
		);
		this.m.frustumCulled = false;
		this.m.renderOrder = 6;
		this.m.onBeforeRender = (r) => {
			this.u.uPixel.value = r.getPixelRatio();
		};
		s.add(this.m);
	}
	at(k: number) {
		this.u.k.value = k;
		this.a.needsUpdate = true;
	}
}
export type Tri = { rods: [THREE.Vector3, THREE.Vector3, number, number][]; joints: THREE.Vector3[]; lamps: THREE.Vector3[] };
/** a tower crane as a lattice of true triangles. Its tower stands on (0,0,0); u is the size of one bay. In the front face of the jib, the bay number `mark` is the triangle the picture starts from */
export const lattice = (u = 1): Tri & { trolley: number; H: number } => {
	const R: Tri['rods'] = [],
		J: THREE.Vector3[] = [],
		P: THREE.Vector3[] = [],
		rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, kind = 0) => R.push([a.clone(), b.clone(), r, kind]),
		H = 26 * u,
		w = 0.75 * u;
	// the tower: four chords, and in each of its faces a zigzag of diagonals with a rung at every joint
	const n = 20,
		y = (i: number) => (H * i) / n,
		C = (i: number, k: number) => V([-w, w, w, -w][k], y(i), [w, w, -w, -w][k]);
	for (let k = 0; k < 4; k++) {
		rod(C(0, k), C(n, k), 0.085 * u, 1);
		for (let i = 0; i <= n; i++) {
			rod(C(i, k), C(i, (k + 1) % 4), 0.036 * u);
			J.push(C(i, k));
			if (i < n) rod(C(i + ((i + k) % 2), k), C(i + 1 - ((i + k) % 2), (k + 1) % 4), 0.036 * u);
		}
	}
	// the jib: a beam whose cross-section is a triangle, two chords below, one above
	const beam = (x0: number, m: number, dir: number, hgt: number) => {
		const y0 = H + 1.0 * u,
			a = (i: number, z: number) => V(x0 + dir * i * 1.2 * u, y0, z * 0.7 * u),
			b = (i: number) => V(x0 + dir * (i + 0.5) * 1.2 * u, y0 + hgt * u, 0);
		for (const z of [-1, 1]) rod(a(0, z), a(m, z), 0.07 * u, 1);
		rod(b(0), b(m - 1), 0.08 * u, 1);
		for (let i = 0; i <= m; i++) {
			rod(a(i, -1), a(i, 1), 0.034 * u);
			J.push(a(i, 1), a(i, -1));
			if (i < m) {
				J.push(b(i));
				rod(a(i + (i % 2), -1), a(i + 1 - (i % 2), 1), 0.028 * u);
				for (const z of [-1, 1]) {
					rod(a(i, z), b(i), 0.036 * u);
					rod(b(i), a(i + 1, z), 0.036 * u);
				}
			}
		}
		return { a, b };
	};
	const jb = beam(w, 22, 1, 1.05),
		cj = beam(-w, 7, -1, 1.05);
	for (const [i, j] of [
		[0, 1],
		[1, 2],
		[2, 3],
		[3, 0]
	])
		rod(C(n, i).add(V(0, 1 * u)), C(n, j).add(V(0, 1 * u)), 0.06 * u);
	for (let k = 0; k < 4; k++) {
		rod(C(n, k), C(n, k).add(V(0, 1 * u)), 0.085 * u, 1);
	}
	// the head, and the tie bars from it to both arms
	const top = V(0, H + 6.2 * u);
	for (let k = 0; k < 4; k++) {
		const f = C(n, k).add(V(0, 1 * u)),
			g = (q: number) => f.clone().lerp(top, q);
		rod(f, top, 0.07 * u, 1);
		for (let i = 0; i < 4; i++) {
			const f2 = C(n, (k + 1) % 4).add(V(0, 1 * u));
			rod(g(0.22 * i + 0.22), f2.clone().lerp(top, 0.22 * i + 0.22), 0.032 * u);
			rod(g(0.22 * i + ((i + k) % 2) * 0.22), f2.clone().lerp(top, 0.22 * i + 0.22 - ((i + k) % 2) * 0.22), 0.03 * u);
		}
	}
	J.push(top);
	rod(top, jb.b(8), 0.04 * u, 2);
	rod(top, jb.b(17), 0.04 * u, 2);
	rod(top, cj.b(5), 0.045 * u, 2);
	P.push(top.clone().add(V(0, 0.25 * u)), jb.a(22, 0).add(V(0.1 * u, 0.1 * u)), cj.a(7, 0).add(V(-0.1 * u, 0.1 * u)), V(w, 13 * u, w));
	return { rods: R, joints: J, lamps: P, trolley: 13, H };
};
/** a rope of twelve equal parts that cannot stretch: its direction at every place is blended from a loose ring (g = 0) to the triangle with the sides 4, 5, 3 (g = 1), and the two small waves that close it again are solved for every time. So all its lengths stay exactly what they are */
export class Twelve {
	n = 480;
	X: Float64Array;
	Y: Float64Array;
	private th: Float64Array;
	private a = 0;
	private b = 0;
	constructor() {
		this.X = new Float64Array(this.n + 1);
		this.Y = new Float64Array(this.n + 1);
		this.th = new Float64Array(this.n + 1);
	}
	private st(x: number) {
		const c = clamp(x + 0.5);
		return c * c * (3 - 2 * c);
	}
	set(g: number, t = 0, soft = 0.13) {
		const { n, X, Y, th } = this,
			L = 12,
			A = Math.PI - Math.atan2(3, 4),
			h = L / n,
			sag = 1 - g;
		const T1 = (s: number) => {
			const w = soft + 1.2 * sag;
			const j = (c: number) => this.st((s - c) / w);
			return -TAU / 4 + (TAU / 4) * (j(0) + j(12)) + A * j(4) + (1.5 * Math.PI - A) * j(9);
		};
		for (let i = 0; i <= n; i++) {
			const s = i * h,
				q = (TAU * s) / L,
				r = -0.62 + q + 0.42 * Math.sin(2 * q + 0.9 + 0.1 * Math.sin(0.7 * t)) + 0.3 * Math.sin(3 * q + 2.2) + 0.1 * Math.sin(5 * q + 0.6 + 0.12 * Math.sin(0.9 * t));
			th[i] = lerp(r, T1(s), g);
		}
		let a = 0,
			b = 0;
		const run = (a: number, b: number) => {
			let x = 0,
				y = 0;
			for (let i = 0; i <= n; i++) {
				X[i] = x;
				Y[i] = y;
				if (i < n) {
					const m = (th[i] + th[i + 1]) / 2,
						q = (TAU * (i + 0.5)) / n,
						z = m + a * Math.cos(q) + b * Math.sin(q);
					x += h * Math.cos(z);
					y += h * Math.sin(z);
				}
			}
			return [X[n], Y[n]];
		};
		for (let k = 0; k < 7; k++) {
			const e = run(a, b),
				d = 1e-4,
				u = run(a + d, b),
				v = run(a, b + d),
				m = [(u[0] - e[0]) / d, (v[0] - e[0]) / d, (u[1] - e[1]) / d, (v[1] - e[1]) / d],
				D = m[0] * m[3] - m[1] * m[2] || 1e-9;
			if (Math.hypot(e[0], e[1]) < 1e-7) break;
			a -= clamp((e[0] * m[3] - e[1] * m[1]) / D, -0.5, 0.5);
			b -= clamp((e[1] * m[0] - e[0] * m[2]) / D, -0.5, 0.5);
		}
		run(a, b);
		this.a = a;
		this.b = b;
		return this;
	}
	/** the place at s (0 … 12) */
	at(s: number, o: { x: number; y: number }) {
		const q = ((((s / 12) % 1) + 1) % 1) * this.n,
			i = Math.min(this.n - 1, Math.floor(q)),
			f = q - i;
		o.x = lerp(this.X[i], this.X[i + 1], f);
		o.y = lerp(this.Y[i], this.Y[i + 1], f);
		return o;
	}
}
