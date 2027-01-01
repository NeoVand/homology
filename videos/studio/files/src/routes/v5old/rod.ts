// a gold stick with round ends, in the film's glass
import { THREE } from './kit5';
import { color } from '$lib/three/materials';
export function rod(len: number, r = 0.07, c: any = 'gold', order = 4.5) {
	const g = new THREE.Group(), u: any = { k: { value: 1 }, l: { value: 0 }, uTime: { value: 0 }, L: { value: len }, c: { value: color(c).convertLinearToSRGB() } };
	const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(1e-3, len - 2 * r), 16, 40), new THREE.ShaderMaterial({ transparent: true, uniforms: u, vertexShader: 'varying vec3 N,P; varying float Y; void main(){ Y=position.y; N=normalize(mat3(modelMatrix)*normal); vec4 q=modelMatrix*vec4(position,1.); P=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `uniform float k,l,uTime,L; uniform vec3 c; varying vec3 N,P; varying float Y; void main(){ if(k<.004) discard; vec3 n=normalize(N),v=normalize(cameraPosition-P),q=normalize(vec3(-.4,.8,.55)); float d=.5+.5*dot(n,q),f=pow(1.-clamp(dot(n,v),0.,1.),2.2),s=pow(max(dot(n,normalize(q+v)),0.),60.); float run=exp(-pow((mod(Y+.5*L-uTime*1.3,L+2.)-1.)/.5,2.)); vec3 C=c*(.32+.70*d*d)+c*f*.75+vec3(1.,.96,.86)*s*.8+c*(l+.16*run); gl_FragColor=vec4(C,k); }` })); m.renderOrder = order; g.add(m);
	return { g, m, u, fade: (k: number) => { u.k.value = k; m.visible = k > 0.003; }, lamp: (t: number, l: number) => { u.uTime.value = t; u.l.value = l; } };
}
