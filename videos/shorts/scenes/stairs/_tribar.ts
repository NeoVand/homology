// Penrose's triangle in the very glass of the staircase: dark faces, slow bands of colour, thin gold edges.
// It is a real, open solid. From one eye it is the impossible triangle exactly: all three corners alike. For that the last bar is not a whole bar:
// it ends in a slanted cut that runs along the line of sight, just where the first bar has to pass in front.
// The colour depends only on where a point is seen from that eye, so the ends that do not meet still match to the pixel.
import { THREE } from '../v1/eng';
import { spectrumGLSL } from '$lib/components/home/stardust';
type V = [number, number, number];
export function tribar(N: number, TS: (p: number[]) => THREE.Vector3, eye: THREE.Vector3) {
	const has = new Set<string>(), key = (p: number[]) => p.join(); for (let i = 0; i <= N; i++) { has.add(key([i, 0, 0])); has.add(key([N, i, 0])); if (i < N) has.add(key([N, N, i])); }
	const at = (p: number[]) => has.has(key(p)), P: number[] = [], T: number[] = [], F: number[] = [], K: number[] = [], O: number[] = [], I: number[] = [], add = (a: number[], b: number[], k = 1) => a.map((v, i) => v + k * b[i]);
	const LAP = 0.012, cut = (q: number[], ax: number) => [q[0], q[1], Math.min(q[2], q[1] - 1 + (ax === 1 ? LAP : q[0] === N && q[1] === N ? -LAP * 4 : 0.006))]; // the slanted cut: the bar goes no higher than z = y - 1
	const quad = (Q: number[][], uv: number[][], fl: number[], kn: number[], ax: number, flip = false) => { const b = P.length / 3; Q.forEach((q, i) => { const w = TS(q); P.push(w.x, w.y, w.z); T.push(...uv[i]); F.push(...fl); K.push(...kn); O.push(ax); }); if (flip) I.push(b, b + 2, b + 1, b, b + 3, b + 2); else I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
	const UV = [[0, 0], [1, 0], [1, 1], [0, 1]], end = key([N, N, N - 1]), first = key([0, 0, 0]);
	for (const c of has) { const p = c.split(',').map(Number); for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) { const n: V = [0, 0, 0]; n[ax] = sg; if (at(add(p, n)) || (c === end && (ax === 2 || (ax === 1 && sg < 0)))) continue; const u: V = [0, 0, 0], v: V = [0, 0, 0]; u[(ax + 1) % 3] = 1; v[(ax + 2) % 3] = 1;
		// a side of a square is an edge of the solid unless the surface goes on flat behind it; a corner is an inner corner if it goes on both ways but not across
		const edge = (d: number[]) => (at(add(p, d)) && !at(add(add(p, d), n)) ? 0 : 1), d2 = (a: number, b: number) => add(add([0, 0, 0], u, a), v, b), bend = (a: number, b: number) => (!edge(d2(a, 0)) && !edge(d2(0, b)) && edge(d2(a, b)) ? 1 : 0);
		const fl = [edge(d2(-1, 0)), edge(d2(1, 0)), edge(d2(0, -1)), edge(d2(0, 1))], kn = [bend(-1, -1), bend(1, -1), bend(1, 1), bend(-1, 1)], o = add(add(p, [0.5, 0.5, 0.5]), n, 0.5); let Q = UV.map(([x, y]) => add(add(o, u, x - 0.5), v, y - 0.5));
		if (ax === 1 && sg > 0) { if (c === first) { fl[0] = 2; kn[3] = 2; } if (c === end) fl[1] = 2; } // the two edges that seem to join: no line there while they do
		if (c === end) { Q = Q.map((q) => cut(q, ax)); if (ax === 0) { fl[3] = 3; } }
		quad(Q, c === end && ax === 0 ? Q.map((q) => [q[1] - N, q[2] - N + 1]) : UV, fl, kn, ax, sg < 0); } }
	quad([[N, N, N - 1 - 4 * LAP], [N + 1, N, N - 1], [N + 1, N + 1, N], [N, N + 1, N]], UV, [1, 1, 1, 1], [0, 0, 0, 0], 0); // the cut itself
	const g = new THREE.BufferGeometry(), A = (n: string, a: number[], k: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); A('position', P, 3); A('uv', T, 2); A('aE', F, 4); A('aK', K, 4); A('aO', O, 1); g.setIndex(I);
	// E: 0 no edge, 1 edge, 2 an edge only once the triangle has opened, 3 the slanted side of the last bar. K: 1 inner corner, 2 inner corner only while it is closed
	const mat = new THREE.ShaderMaterial({ side: THREE.FrontSide, uniforms: { uEye: { value: eye.clone() }, uTime: { value: 0 }, uOpen: { value: 0 }, uSpot: { value: new THREE.Vector3(0, 0, 1) }, uDim: { value: 0 }, uPx: { value: typeof devicePixelRatio === 'number' ? devicePixelRatio : 1 } }, vertexShader: `attribute vec4 aE,aK; attribute float aO; varying vec2 T; varying vec3 Q; flat varying vec4 E,K; flat varying float O; void main(){ T=uv; E=aE; K=aK; O=aO; Q=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform vec3 uEye; uniform float uTime,uOpen,uPx,uDim; uniform vec3 uSpot; varying vec2 T; varying vec3 Q; flat varying vec4 E,K; flat varying float O; ${spectrumGLSL}
		float e1(float k,float d){ return k<.5||(k>1.5&&k<2.5)?1e3:d; } float e2(float k,float d){ return k>1.5&&k<2.5?d:1e3; } float k1(float k,float d){ return k<.5||k>1.5?1e3:d; } float k2(float k,float d){ return k>1.5?d:1e3; } float gl(float h){ return .10*exp(-h/7.)+.05*exp(-h/22.); } float ln(float d){ return .80*(1.-smoothstep(.6,1.9,d)); }
		void main(){ vec2 p=(Q.xy-uEye.xy)*(uEye.z/(uEye.z-Q.z))*${(3.6 / N).toFixed(3)}; float k=O>1.5?0.:(O<.5?1.:2.), dr=.03*uTime;
		float s=.5+.5*sin(1.5*p.x-1.1*p.y+dr*6.+k*2.1), s2=.5+.5*sin(-.9*p.x-1.7*p.y-dr*4.+1.3); vec3 sheen=spectrum(.3+.07*p.x-.08*p.y+.22*s2+.08*k+dr*.3);
		vec3 c=k<.5?vec3(.045,.06,.14)+sheen*(.30+.36*s*s2):vec3(.024,.036,.098)+sheen*(k<1.5?.30:.08)*(.35+s);
		vec2 f=uPx*max(fwidth(T),1e-4), a=T/f, z=(1.-T)/f; float sl=abs(T.x-T.y)/(uPx*max(fwidth(T.x-T.y),1e-4)); float w4=E.w>2.5?sl:e1(E.w,z.y); float d=min(min(e1(E.x,a.x),e1(E.y,z.x)),min(e1(E.z,a.y),w4)), h=min(d,min(min(k1(K.x,length(a)),k1(K.y,length(vec2(z.x,a.y)))),min(k1(K.z,length(z)),k1(K.w,length(vec2(a.x,z.y))))));
		float dO=min(min(e2(E.x,a.x),e2(E.y,z.x)),min(e2(E.z,a.y),e2(E.w,z.y))), hC=min(min(k2(K.x,length(a)),k2(K.y,length(vec2(z.x,a.y)))),min(k2(K.z,length(z)),k2(K.w,length(vec2(a.x,z.y))))); vec3 gold=vec3(1.,.80,.46); float g0=gl(h); g0=mix(max(g0,gl(hC)),max(g0,gl(dO)),uOpen); c+=gold*g0; c=mix(c,gold*.92,max(ln(d),uOpen*ln(dO))); float li=distance(gl_FragCoord.xy/uPx,vec2(uSpot.x,1920.-uSpot.y))/uSpot.z; c=mix(c,vec3(.040,.066,.140)+c*.05,uDim*smoothstep(.45,1.5,li)); gl_FragColor=vec4(c,1.); }` });
	return { mesh: new THREE.Mesh(g, mat), mat };
}
