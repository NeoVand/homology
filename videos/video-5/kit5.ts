// what the scenes of video 5 share: everything of video 4's kit, and a few small things more
import * as THREE from 'three';
export * from '../v4/kit4';
export { THREE, type Shot, words, win, key, lin, ease, row } from '../v1/eng';
export { who } from '../v1/who';
export { cornerMark } from '../v1/ergo';
export { Sector } from './sector';
/** a soft dark ground behind a text that stands over a busy picture */
export const ground = <T extends { el: HTMLElement }>(it: T, px = 46, py = 26, a = 0.86) => { Object.assign(it.el.style, { padding: `${py}px ${px}px`, background: `radial-gradient(closest-side, rgba(5,8,20,${a}) 38%, rgba(5,8,20,${(a * 0.62).toFixed(2)}) 68%, rgba(5,8,20,0))` }); return it; };

/** the lowest strip of a busy picture sinks into the night, over the whole width, so that a footnote has a quiet place. y in px of the picture */
export const dusk = (s: { add: (o: any) => any }, y0 = 850, y1 = 985, order = 9) => { const u = { k: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying float y; void main(){ y=540.-540.*position.y; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform float k; varying float y; void main(){ float a=smoothstep(${y0}.,${y1}.,y)*k; if(a<.003) discard; gl_FragColor=vec4(.036,.054,.112,a*.97); }` })); m.frustumCulled = false; m.renderOrder = order; s.add(m); return { fade: (k: number) => { u.k.value = k; m.visible = k > 0.003; } }; };
