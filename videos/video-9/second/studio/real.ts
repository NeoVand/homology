// real materials and real light, for the models of film 9: one warm lamp from the upper left with a soft shadow, a cool light from behind, and a dark room with soft boxes that metal and water reflect.
// The lamps hang on the camera, so whatever it flies around, the light always comes from the same side of the picture.
import { THREE } from './kit';
import type { Stage } from '../v1/eng';
const L = new THREE.TextureLoader(), T: Record<string, Promise<THREE.Texture>> = {};
export const tex = (n: string, color = true) => (T[n] ??= L.loadAsync(`/v9b/t/${n}.jpg`).then((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; }));
/** the room that is mirrored in brass and water: nearly black, a large warm soft box at the upper left, a narrow cool one on the right, a faint floor */
function room(r: THREE.WebGLRenderer) {
	const g = new THREE.Scene(), box = (w: number, h: number, c: [number, number, number], p: [number, number, number]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); g.add(m); };
	g.add(new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ float y=p.y; vec3 c=mix(vec3(.035,.034,.045),vec3(.045,.070,.150),smoothstep(-.3,.9,y)); c+=vec3(.55,.36,.19)*exp(-2.6*distance(p,normalize(vec3(-.62,.50,.60)))); c+=vec3(.10,.12,.18)*exp(-2.*distance(p,vec3(.3,.1,.95))); gl_FragColor=vec4(c,1.); }' })));
	box(10, 8, [13, 9.6, 6.2], [-10, 11, 10]); box(3, 12, [1.6, 2.5, 4.6], [14, 5, -7]); box(10, 2.2, [0.8, 1.05, 1.6], [6, 13, -8]); box(14, 6, [0.10, 0.10, 0.13], [0, -12, 6]); box(1.2, 5, [2.4, 1.9, 1.35], [9, 3, 11]);
	const p = new THREE.PMREMGenerator(r), t = p.fromScene(g, 0.02, 0.1, 100).texture; p.dispose(); return t;
}
export interface Real { /** after s.orbit: the lamps go with the camera. at: what is lit; size: how large the lit region is (for the shadow) */ light(at?: THREE.Vector3, size?: number): void; key: THREE.DirectionalLight; rim: THREE.DirectionalLight; fill: THREE.HemisphereLight; backdrop: THREE.Mesh }
/** switches the stage to real light. warm: how strongly the lamp glows into the dark at the upper left */
export function real(s: Stage, o: { shadow?: number; warm?: number } = {}): Real {
	const r = s.r; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; s.scene.environment = room(r); s.scene.environmentIntensity = 1;
	const key = new THREE.DirectionalLight(new THREE.Color(1, 0.74, 0.44), 7.2), rim = new THREE.DirectionalLight(new THREE.Color(0.30, 0.55, 1), 7.0), fill = new THREE.HemisphereLight(new THREE.Color(0.36, 0.46, 0.78), new THREE.Color(0.10, 0.08, 0.07), 0.34); key.castShadow = true; const n = o.shadow ?? 4096; key.shadow.mapSize.set(n, n); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.004; key.shadow.radius = 5; s.scene.add(key, key.target, rim, rim.target, fill);
	const b = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { w: { value: o.warm ?? 1 } }, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: 'uniform float w; varying vec2 q; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec2 p=(q-.5)*vec2(1.78,1.); float d=length((p-vec2(.06,.02))*vec2(.82,1.)); vec3 c=mix(vec3(13.,20.,46.),vec3(5.,8.,22.),smoothstep(0.,.62,d)); c=mix(c,vec3(2.,3.,9.),smoothstep(.5,1.15,d)); float g=exp(-2.6*length((p-vec2(-1.02,.60))*vec2(1.,1.15))); c+=vec3(58.,33.,17.)*g*w; c/=255.; c=pow(c,vec3(2.2))*3.2+c*.030; gl_FragColor=vec4(c,1.); }' })); b.renderOrder = -99; b.frustumCulled = false; s.scene.add(b);
	const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), A = new THREE.Vector3(), e = new THREE.Euler();
	return { key, rim, fill, backdrop: b, light(at = A.set(0, 0, 0), size = 1.3) {
		const m = s.cam.matrixWorld; m.extractBasis(X, Y, Z); const put = (l: THREE.DirectionalLight, x: number, y: number, z: number, d: number) => { l.position.copy(at).addScaledVector(X, x * d).addScaledVector(Y, y * d).addScaledVector(Z, z * d); l.target.position.copy(at); l.target.updateMatrixWorld(); l.updateMatrixWorld(); };
		put(key, -0.60, 0.62, 0.50, size * 4); put(rim, 0.80, 0.16, -0.58, size * 4); const c = key.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = size * 1.5; c.far = size * 7; c.updateProjectionMatrix(); e.setFromRotationMatrix(new THREE.Matrix4().extractRotation(m)); s.scene.environmentRotation.copy(e);
	} };
}
/** GLSL: a surface pattern laid on from three sides, so that no body needs a map of its own */
export const TRI = `vec3 triW(vec3 n){ vec3 w=pow(abs(n),vec3(5.)); return w/(w.x+w.y+w.z); } vec4 tri(sampler2D t,vec3 p,vec3 w){ return texture2D(t,p.zy)*w.x+texture2D(t,p.xz)*w.y+texture2D(t,p.xy)*w.z; }
vec3 triN(sampler2D t,vec3 p,vec3 n,vec3 w,float k){ vec3 a=texture2D(t,p.zy).xyz*2.-1.,b=texture2D(t,p.xz).xyz*2.-1.,c=texture2D(t,p.xy).xyz*2.-1.; a.xy*=k; b.xy*=k; c.xy*=k; vec3 g=vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z; return normalize(n+g); }`;
/** a three.js material that reads the baked shade (attribute ao) and lays a pattern on. extra pieces of GLSL: vert (after begin_vertex), color (diffuseColor, `P` object position, `W` weights), rough, glow */
export function body(o: { /** the pattern follows the uv of the body (walls, roofs) instead of lying on from three sides */ uv?: boolean; /** leaves and blades: lit by the normal they were given, whichever way they face */ leaf?: boolean; /** strength of the baked light of lamps and windows */ lamp?: { value: number }; color?: string; map?: THREE.Texture; nrm?: THREE.Texture; scale?: number; relief?: number; rough?: number; metal?: number; tint?: number; decl?: string; vdecl?: string; vert?: string; frag?: string; roughF?: string; glow?: string; /** after the light is summed up: reflectedLight.* may be changed */ late?: string; uniforms?: Record<string, { value: any }>; env?: number; aoPow?: number; transparent?: boolean; side?: THREE.Side }) {
	const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color ?? '#ffffff'), roughness: o.rough ?? 0.6, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 1, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide, ...(o.uv ? { map: o.map ?? null, normalMap: o.nrm ?? null, normalScale: new THREE.Vector2(o.relief ?? 0.8, o.relief ?? 0.8) } : {}) });
	const tri3 = !o.uv, LAMP = o.lamp ?? { value: 0 };
	m.onBeforeCompile = (h) => {
		Object.assign(h.uniforms, { lampK: LAMP }, o.uniforms ?? {}, o.map && tri3 ? { tA: { value: o.map } } : {}, o.nrm && tri3 ? { tN: { value: o.nrm } } : {});
		h.vertexShader = h.vertexShader.replace('#include <common>', `#include <common>\nattribute float ao,val,wid; attribute vec3 gl; varying vec3 vGl; varying vec2 vU; varying float vAo,vVal,vWid; varying vec3 P,ON; ${o.vdecl ?? ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvAo=ao; vGl=gl; vU=uv; vVal=val; vWid=wid; P=position; ON=normal; ${o.vert ?? ''}`);
		h.fragmentShader = h.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vAo,vVal,vWid; varying vec3 P,ON,vGl; varying vec2 vU; uniform float lampK; uniform sampler2D tA,tN; ${TRI} ${o.decl ?? ''}`)
			.replace('#include <map_fragment>', `vec3 oN=normalize(ON), W_=triW(oN); float RK=1.; float AO=pow(clamp(vAo,0.,1.),${(o.aoPow ?? 1).toFixed(2)}); ${o.uv ? '\n#include <map_fragment>\n' : ''} ${o.map && tri3 ? `vec3 tx=tri(tA,P*${(o.scale ?? 4).toFixed(3)},W_).rgb; diffuseColor.rgb*=tx;` : ''} ${o.frag ?? ''}`)
			.replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness; ${o.roughF ?? ''}`)
			.replace('#include <normal_fragment_maps>', o.uv ? '#include <normal_fragment_maps>' : o.nrm ? `{ vec3 q=triN(tN,P*${(o.scale ?? 4).toFixed(3)},oN,W_,${(o.relief ?? 0.6).toFixed(3)}*RK); normal=normalize(normalMatrix_*q); }` : '')
			.replace('#include <normal_fragment_begin>', o.leaf ? '#include <normal_fragment_begin>\nnormal*=faceDirection;' : '#include <normal_fragment_begin>')
			.replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=AO; reflectedLight.directDiffuse*=mix(.45,1.,AO); { float nv=saturate(dot(geometryNormal,geometryViewDir)); reflectedLight.indirectSpecular*=saturate(pow(nv+AO,exp2(-16.*material.roughness-1.))-1.+AO)*mix(.35,1.,AO); reflectedLight.directSpecular*=mix(.3,1.,AO); } reflectedLight.indirectDiffuse+=vGl*vGl*4.*lampK*diffuseColor.rgb; ${o.late ?? ''}`)
			.replace('#include <emissivemap_fragment>', o.glow ?? '');
		if (o.nrm && tri3) { h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nuniform mat3 normalMatrix_;'); h.uniforms.normalMatrix_ = (m.userData.nm ??= { value: new THREE.Matrix3() }); }
	};
	m.customProgramCacheKey = () => JSON.stringify([o.decl, o.vdecl, o.vert, o.frag, o.roughF, o.glow, o.late, o.scale, o.relief, o.aoPow, !!o.map, !!o.nrm, !!o.uv, !!o.leaf]); m.userData.nm = { value: new THREE.Matrix3() };
	return m;
}
/** bodies baked by ep9b/bl/bake.py */
export async function bodies(name: string) {
	const [j, b] = await Promise.all([fetch(`/v9b/${name}.json`).then((r) => r.json()), fetch(`/v9b/${name}.bin`).then((r) => r.arrayBuffer())]), A: Record<string, any> = { '<f4': Float32Array, '<i2': Int16Array, '|u1': Uint8Array, '<u4': Uint32Array }, parts: Record<string, THREE.BufferGeometry> = {};
	for (const [n, q] of Object.entries(j.parts as Record<string, Record<string, [number, number, string]>>)) { const g = new THREE.BufferGeometry(); for (const [k, [off, len, ty]] of Object.entries(q)) { const a = new A[ty](b, off, len); if (k === 'index') g.setIndex(new THREE.BufferAttribute(a, 1)); else g.setAttribute(k, new THREE.BufferAttribute(a, k === 'position' || k === 'normal' || k === 'gl' ? 3 : k === 'uv' ? 2 : 1, ty !== '<f4')); } const n_ = g.attributes.position.count; if (!g.attributes.gl) g.setAttribute('gl', new THREE.BufferAttribute(new Uint8Array(3 * n_), 3, true)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Uint8Array(2 * n_), 2, true)); parts[n] = g; }
	return { parts, j };
}
