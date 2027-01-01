// the walkers of Königsberg (bodies: ep9b/bl/people.py). Height 1 at scale 1, feet at 0, looking along +z
import { THREE } from './kit';
import { bodies, body, tex } from './real';
export type Who = 'lena' | 'hood' | 'girl' | 'green' | 'old' | 'cape';
let all: Promise<any> | null = null;
const HUES = ['#1c2c5c', '#6e1626', '#6c6a68', '#23242c', '#c8923a', '#d9d0bf', '#a9742a', '#8b5a3a', '#22422f', '#3a3430', '#5a3822', '#8a6f4c', '#1b2444'];
export async function people() {
	const { parts, j } = await (all ??= bodies('people')), lamp = { value: 1 }, win = { value: 1 }, pa = { value: new THREE.DataTexture(new Uint8Array(HUES.flatMap((h) => { const c = new THREE.Color(h).convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255, 255]; })), HUES.length, 1) }; pa.value.colorSpace = THREE.SRGBColorSpace; pa.value.magFilter = pa.value.minFilter = THREE.NearestFilter; pa.value.needsUpdate = true;
	const plN = await tex('plaster_n', false), M: Record<string, THREE.Material> = {
		cloth: body({ rough: 0.88, lamp, side: THREE.DoubleSide, uniforms: { pa }, decl: 'uniform sampler2D pa;', frag: `diffuseColor.rgb=texture2D(pa,vec2((floor(vWid+.5)+.5)/${HUES.length}.,.5)).rgb; { vec2 w=vU*vec2(260.,260.); float f=max(fwidth(w.x),fwidth(w.y)); float t=(sin(w.x)*sin(w.y))*.10*(1.-smoothstep(.6,2.2,f)); diffuseColor.rgb*=1.+t; }` }),
		skin: body({ color: '#d9a07c', rough: 0.55, lamp, nrm: plN, scale: 3, relief: 0.05 }), blush: body({ color: '#c4674f', rough: 0.6, lamp }), hair: body({ color: '#3b2216', rough: 0.6, lamp }), dark: body({ color: '#15120f', rough: 0.45, lamp }), white: body({ color: '#e6dfd0', rough: 0.85, lamp }), wood: body({ color: '#4a2c18', rough: 0.5, lamp }),
		brass: body({ color: '#e6bd72', rough: 0.25, metal: 1, env: 2, lamp }), pane: body({ color: '#000000', rough: 0.3, uniforms: { win }, decl: 'uniform float win;', glow: '{ vec2 q=abs(vU-.5)*0.; totalEmissiveRadiance+=vec3(1.,.58,.22)*(7.+9.*exp(-60.*abs(P.y-' + '0.)*0.))*win; }' })
	};
	/** one walker. h: height in the world */
	const make = (who: Who, h = 0.1) => {
		const g = new THREE.Group(), m = j.people[who] as { x: number; kind: string; hip?: number; hand: [number, number, number] }, limb: Record<string, THREE.Group> = {}, inn = new THREE.Group(); g.add(inn); inn.scale.setScalar(h);
		for (const [k, geo] of Object.entries(parts as Record<string, THREE.BufferGeometry>)) { const [w, l, ma] = k.split('|'); if (w !== who) continue; const P: [number, number, number] = l === 'lamp' ? [m.x + m.hand[0], m.hand[1], m.hand[2]] : l === 'body' ? [m.x, 0, 0] : [m.x, m.hip!, 0]; if (!limb[l]) { limb[l] = new THREE.Group(); limb[l].position.set(P[0] - m.x, P[1], P[2]); inn.add(limb[l]); } const o = new THREE.Mesh(geo, M[ma]); o.position.set(-P[0], -P[1], -P[2]); o.castShadow = ma !== 'pane'; o.receiveShadow = true; limb[l].add(o); }
		// the light that the lantern throws on the ground and into the air
		const halo = new THREE.Sprite(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { win }, vertexShader: 'varying vec2 q; void main(){ q=uv; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); c.xy+=(uv-.5)*s; gl_Position=projectionMatrix*c; }', fragmentShader: 'uniform float win; varying vec2 q; void main(){ float a=max(0.,1.-length(q-.5)*2.); gl_FragColor=vec4(vec3(1.,.55,.20)*a*a*a*.5*win,1.); }' }) as any); halo.scale.setScalar(0.62); halo.position.set(m.hand[0], m.hand[1] - 0.09, m.hand[2]); halo.renderOrder = 6; inn.add(halo);
		const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { win }, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z-=.0004*gl_Position.w; }', fragmentShader: 'uniform float win; varying vec2 q; void main(){ float d=length(q-.5)*2.; float a=max(0.,1.-d); gl_FragColor=vec4(vec3(.60,.30,.10)*a*a*.34*win,1.); }' })); pool.position.set(m.hand[0], 0.012, m.hand[2]); pool.renderOrder = 2; inn.add(pool);
		return { g, pool, halo, /** stands at p, looks along the angle a (0: +z), step: way walked so far, in body heights; v: how briskly (0 … 1) */ at(p: THREE.Vector3, a: number, step = 0, v = 1) {
			g.position.copy(p); g.rotation.set(0, a, 0); const f = step * 2 * Math.PI * (m.kind === 'gown' ? 1.55 : 1.15), s = Math.sin(f); if (limb.legL) { limb.legL.rotation.x = -0.52 * v * s; limb.legR.rotation.x = 0.52 * v * s; } inn.position.y = (limb.legL ? 0.016 * (Math.abs(Math.cos(f)) - 1) * -1 * -1 : 0.010 * Math.abs(s)) * v * h; inn.rotation.z = 0.022 * v * Math.cos(f); inn.rotation.x = 0.03 * v; limb.lamp.rotation.x = 0.10 * v * Math.sin(f * 1.0 + 0.8) - 0.03 * v; limb.lamp.rotation.z = -inn.rotation.z * 1.6 + 0.03 * v * Math.sin(f * 0.5);
		} };
	};
	return { make, lamp, win };
}
