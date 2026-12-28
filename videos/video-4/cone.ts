// a double cone of dark glass that can be cut exactly, and the sheet of glass that cuts it
import { THREE, lerp, TAU } from '../v1/eng';
import { geoOf } from '../v1/kit';
import { chain } from '../v1/wire';
import { color, glassMesh, type PaletteName } from '$lib/three/materials';
/** one half of the double cone, from height f(a) to height g(a) in the direction a: its edge can follow any cut exactly. d = 1: above; -1: below, where a is the direction opposite to the point. The circles of the grid stay at their heights, whatever is cut away */
export function coneMesh(u: number, d: number) {
	const na = 192, nz = 40, geo = geoOf(((U: number, W: number, o: THREE.Vector3) => { const h = lerp(0.02, 2, W); return o.set(u * h * Math.cos(TAU * U), d * u * h, -d * u * h * Math.sin(TAU * U)); }) as any, na, nz), pos = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute, U = Float32Array.from({ length: pos.count }, (_, i) => uv.getX(i)), W = Float32Array.from({ length: pos.count }, (_, i) => uv.getY(i));
	const m: any = glassMesh(geo, { film: 1.15, grid: [24, 8], gridStrength: 0.16, hue: d > 0 ? 0.12 : 0.3 }); m.userData.prepass.material.transparent = true;
	/* the lower half is the upper one turned inside out: its triangles are turned back, so that outside is outside */ if (d < 0) { const I = Array.from(geo.index!.array); for (let i = 0; i < I.length; i += 3) { const q = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = q; } geo.setIndex(I); }
	 const N = geo.attributes.normal as THREE.BufferAttribute;
	for (let i = 0; i < pos.count; i++) { const a = TAU * U[i], q = Math.SQRT1_2; N.setXYZ(i, d * q * Math.cos(a), -d * q, -d * q * Math.sin(a)); } N.needsUpdate = true;
	return { m, set(f: (a: number) => number, g: (a: number) => number) { for (let i = 0; i < pos.count; i++) { const a = TAU * U[i], z = lerp(f(a), g(a), W[i]); pos.setXYZ(i, d * u * z * Math.cos(a), d * u * z, -d * u * z * Math.sin(a)); uv.setXY(i, U[i], z / 2); } pos.needsUpdate = uv.needsUpdate = true; } };
}
/** a sheet of very clear glass, w wide and h deep, lying flat; its frame is one closed line with four true corners */
export function sheet(w: number, h: number, c: PaletteName = 'teal') {
	const g = new THREE.Group(), u: any = { k: { value: 1 }, uTime: { value: 0 }, T: { value: color(c).convertLinearToSRGB() } }, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float k,uTime; uniform vec3 T; varying vec2 q; void main(){ float s=.5+.5*sin((q.x*.8+q.y*1.6)*5.-uTime*.35); gl_FragColor=vec4(mix(T,vec3(.72,.86,1.),.5)*.8,(.055+.05*s*s)*k); }' }));
	m.rotation.x = -Math.PI / 2; m.renderOrder = 4.4; m.frustumCulled = false; const X = w / 2, Z = h / 2, W = chain([[X, Z], [X, -Z], [-X, -Z], [-X, Z]].map(([x, z]) => new THREE.Vector3(x, 0, z)), true, { width: 1.7, halo: 11, tint: c }); g.add(m, W.mesh);
	return { g, at(t: number, k: number) { g.visible = k > 0.003; u.k.value = k; u.uTime.value = t; W.at(t, 0.95 * k); } };
}
