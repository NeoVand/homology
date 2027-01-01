// only for a still: a wooden chessboard with two opposite corners sawn off, and dominoes on it (not a scene of the film)
import { THREE, type Shot, V } from './kit';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { H, at, isDark, over, tiles, type Sq } from './boardkit';
const VSH = 'varying vec3 N,L,E,P; void main(){ P=position; L=(modelMatrix*vec4(position,1.)).xyz; N=normalize(mat3(modelMatrix)*normal); E=cameraPosition-L; gl_Position=projectionMatrix*viewMatrix*vec4(L,1.); }';
const FSH = `uniform vec3 a,b; uniform float s; varying vec3 N,L,E,P; float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float no(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
void main(){ vec3 n=normalize(N),e=normalize(E),K=normalize(vec3(-.42,.80,.46)); vec2 p=abs(n.y)>.6?P.xz:(abs(n.x)>.6?P.zy:P.xy); p+=s*7.3; p.y+=.06*sin(p.x*2.+s); float g=no(vec2(p.x*1.4,p.y*11.))*.55+no(vec2(p.x*4.,p.y*42.))*.45; vec3 c=mix(a,b,g); float d=max(0.,dot(n,K)); c*=.34+.86*d; c+=vec3(1.,.93,.8)*pow(max(0.,dot(n,normalize(K+e))),46.)*.20; gl_FragColor=vec4(c,1.); }`;
export const shots: Record<string, Shot> = {
	zthumb: {
		a: 6000, b: 6010,
		make(s) {
			const G = new RoundedBoxGeometry(0.97, 0.62, 0.97, 4, 0.045), wood = (dark: boolean, seed: number) => new THREE.ShaderMaterial({ uniforms: { a: { value: new THREE.Color().setRGB(...((dark ? [0.15, 0.06, 0.035] : [0.72, 0.52, 0.32]) as [number, number, number])) }, b: { value: new THREE.Color().setRGB(...((dark ? [0.34, 0.16, 0.085] : [0.93, 0.76, 0.54]) as [number, number, number])) }, s: { value: seed } }, vertexShader: VSH, fragmentShader: FSH });
			for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const m = new THREE.Mesh(G, wood(isDark(i, j), i * 8 + j)), p = at(i, j, 0); m.position.set(p.x, -0.31, p.z); const c0 = isDark(0, 0) ? (i === 0 && j === 0) || (i === 7 && j === 7) : (i === 7 && j === 0) || (i === 0 && j === 7); if (c0) { const o = V(Math.sign(p.x), 0, Math.sign(p.z)); m.position.addScaledVector(o, 0.62); m.rotation.y = 0.22 * Math.sign(p.x); } s.add(m); }
			const q = new URLSearchParams(location.search), T = tiles(s, 6, 12), D: [Sq, Sq][] = [[[3, 3], [4, 3]], [[2, 4], [2, 5]], [[5, 4], [5, 5]]]; s.on(() => { s.orbit(+(q.get('y') ?? 24), +(q.get('p') ?? 48), +(q.get('d') ?? 27), [0, 0, 0]); D.forEach((d, i) => { const [p, a] = over(...d); T.set(i, p.setY(i ? 0 : +(q.get('h') ?? 0)), a, 1); }); T.draw(1); }); void H;
		}
	}
};
