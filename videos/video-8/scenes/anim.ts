// animals that really move. The llama: one body, 64 pictures of the legs for one whole walk (every standing hoof keeps its place on the ground), 31 for the last step until it stands, 48 for the head (chewing, turning to us, blinking). The grazing llama and the gull: tiles of whole pictures
import { THREE, clamp, lerp } from './kit';
const store = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => { let p = store.get(n); if (!p) { p = new THREE.TextureLoader().loadAsync(`/v8/${n}.webp`).then((T) => { T.colorSpace = THREE.NoColorSpace; T.anisotropy = 16; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; return T; }); store.set(n, p); } return p; };
/** the way of the body in one cycle and in the last step, in widths of the cell; where in the walk the last step begins */
export const CYC = 403 / 960, ADV = 115 / 960, PH = 0.612;
const TILE = 'vec4 tile(sampler2D T, vec2 p, float i, vec2 n){ return texture2D(T, vec2((mod(i,n.x)+p.x)/n.x, 1.-(floor(i/n.x+1e-4)+p.y)/n.y)); }';
const LLAMA = `uniform sampler2D B,W,S,H; uniform float ph,st,hd,blk; ${TILE}
 // c: a place in the cell, 960 wide, y down from the top, the ground at 988
 vec4 llama(vec2 c){ float mv=ph>=0.?1.:0., nod=ph>=0.?ph:0.; float w4=12.566371*nod;
  c.x+=mv*5.*sin(w4+.6)*pow(clamp((480.-c.y)/480.,0.,1.1),1.4); c.y+=mv*2.6*cos(w4)*(1.-smoothstep(540.,690.,c.y));
  vec4 a=vec4(0.);
  if(c.x>=0.&&c.x<=960.&&c.y>=0.&&c.y<=1080.) a=texture2D(B,vec2(c.x/960.,1.-c.y/1080.));
  if(c.x>2.&&c.x<958.&&c.y>612.&&c.y<998.){
   if(ph>=0.){ float f=fract(ph)*64., i=floor(f+.5), r=(f-i)*403./64.; a=tile(W,vec2((c.x+r*smoothstep(650.,960.,c.y))/960.,(c.y-600.)/400.),mod(i,64.),vec2(8.)); }
   else if(st>=0.&&st<29.99) a=tile(S,vec2(c.x/960.,(c.y-600.)/400.),floor(st+.5),vec2(8.,4.)); }
  if(hd>=0.&&c.x>444.&&c.x<896.&&c.y>-38.&&c.y<476.){ vec2 q=(c-vec2(440.,-40.))/vec2(460.,520.); float i=floor(hd); a=mix(tile(H,q,i,vec2(8.,6.)),tile(H,q,min(i+1.,47.),vec2(8.,6.)),fract(hd)); }
  if(blk>.5){ float l=dot(a.rgb,vec3(.3,.55,.15)); a.rgb=mix(vec3(.022,.025,.036),vec3(.33,.37,.48),pow(l,2.8)); }
  return a; }`;
export interface LlamaPose { /** the phase of the walk; none: it stands */ ph?: number; /** 0…1: how far the last step is */ stop?: number; /** 0…1: the head turns to us */ turn?: number; chew?: number; blink?: number }
async function uni() { const [B, W, S, H] = await Promise.all(['walk_body', 'walk_legs', 'walk_stop', 'llama_head'].map(load)); return { B: { value: B }, W: { value: W }, S: { value: S }, H: { value: H }, ph: { value: -1 }, st: { value: -1 }, hd: { value: -1 }, blk: { value: 0 } }; }
function pose(u: any, p: LlamaPose) { u.ph.value = p.ph === undefined ? -1 : ((p.ph % 1) + 1) % 1; u.st.value = p.ph === undefined && p.stop !== undefined && p.stop < 1 ? 30 * clamp(p.stop) : -1; const tn = clamp(p.turn ?? 0), bl = clamp(p.blink ?? 0), ch = clamp(p.chew ?? 0); u.hd.value = p.ph !== undefined ? -1 : bl > 0.001 && tn > 0.999 ? 42 + 5 * bl : tn > 0.001 ? 6 + 35 * tn : p.chew !== undefined ? /* never the picture without a moving mouth in between: that would flash */ 5 * ch : -1; }
/** blades of grass in front of the hooves: y above the ground in px, x along it */
const GRASS = `uniform float gr; float gh(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
 // y = height above the ground, x along it, both in px: how much a blade covers this place
 float blades(float x, float y){ float c=1.-smoothstep(1.,5.,y), px=.35; for(int j=0;j<7;j++){ float J=float(j), sl=(gh(J+.5)-.5)*1.7, w=3.4+3.6*gh(J+9.), X=x+sl*y*y/gr*.8-sl*2.*y*.35, z=X/w+J*13.7, i=floor(z); float h=gr*(.25+1.05*pow(gh(i+37.*J),1.8)), u=clamp(y/h,0.,1.), hw=.5*1.5*(1.-u*u)/w; float f=abs(fract(z)-.5)-hw*step(y,h); c=max(c,(1.-smoothstep(-px/w,px/w,f))*step(y,h)*step(.28,gh(i*3.1+J))); } return c; }`;
export interface At { /** so many px of grass stand in front of its hooves */ grass?: number;  /** the middle of the cell, px */ x: number; /** the ground, px */ y: number; /** width of the cell, px */ w: number; k?: number; l?: number; flip?: boolean; clip?: [number, number, number, number] }
const VS = 'varying vec2 q; void main(){ q=vec2((position.x+1.)*960.,(1.-position.y)*540.); gl_Position=vec4(position.xy,0.,1.); }';
/** a llama on the screen */
export async function llama(s: { add: (o: any) => any }, order: number, black = false) {
	const u: any = { ...(await uni()), R: { value: new THREE.Vector3() }, gr: { value: 0 }, C: { value: new THREE.Vector4(-1e4, -1e4, 1e4, 1e4) }, k: { value: 0 }, l: { value: 1 }, fl: { value: 1 } }; u.blk.value = black ? 1 : 0;
	const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: VS, fragmentShader: `uniform vec3 R; uniform vec4 C; uniform float k,l,fl; varying vec2 q; ${GRASS} ${LLAMA} void main(){ vec2 d=(q-R.xy)*960./R.z; vec2 c=vec2(480.+fl*d.x,988.+d.y); if(c.x<0.||c.x>960.||c.y<-40.||c.y>1080.) discard; vec2 e=min(q-C.xy,C.zw-q); vec4 a=llama(c); if(gr>.5&&R.y+3.-q.y<gr*1.4) a.a*=1.-blades(q.x,max(0.,R.y+3.-q.y)); gl_FragColor=vec4(a.rgb*l,a.a*k*clamp(min(e.x,e.y)+.5,0.,1.)); }` })); m.renderOrder = order; m.frustumCulled = false; s.add(m);
	return { m, at(a: At, p: LlamaPose = {}) { u.gr.value = a.grass ?? 0; u.R.value.set(a.x, a.y, a.w); u.k.value = a.k ?? 1; u.l.value = a.l ?? 1; u.fl.value = a.flip ? -1 : 1; if (a.clip) u.C.value.set(...a.clip); pose(u, p); m.visible = (a.k ?? 1) > 0.003; } };
}
/** the same llama as an upright picture in a 3D place; its hooves stand at the origin of the mesh, h = height of the cell */
export async function llama3(g: THREE.Group, h: number, black = false) {
	const u: any = { ...(await uni()), k: { value: 0 }, fl: { value: 1 } }; u.blk.value = black ? 1 : 0; const W = (h * 960) / 1080, G = new THREE.PlaneGeometry(W, (h * 1120) / 1080); G.translate(0, (h * (988 + 40)) / 1080 - (h * 1120) / 2160, 0);
	const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float k,fl; varying vec2 q; ${LLAMA} void main(){ vec2 c=vec2(480.+fl*(q.x-.5)*960.,1080.-q.y*1120.); vec4 a=llama(c); if(a.a<.004) discard; gl_FragColor=vec4(a.rgb*.94,a.a*k); }` })); m.renderOrder = 20; m.frustumCulled = false; g.add(m);
	return { m, W, at(k: number, p: LlamaPose, flip = false) { u.k.value = k; u.fl.value = flip ? -1 : 1; pose(u, p); m.visible = k > 0.003; } };
}
/** it walks up and stands from t1 on: how far it still is from its place (in widths of the cell), and its pose. cyc = seconds for one whole cycle */
export function arrive(t: number, t1: number, cyc = 1.35): { d: number; p: LlamaPose } { const v = CYC / cyc, T = (2 * ADV) / v, t0 = t1 - T; if (t < t0) { const d = v * (t0 - t); return { d: d + ADV, p: { ph: PH - d / CYC } }; } if (t < t1) { const x = (t - t0) / T; return { d: ADV * (1 - x) * (1 - x), p: { stop: x } }; } return { d: 0, p: {} }; }
/** sheets of whole pictures: [name, columns, rows, how many, width and height of a tile] */
export const SHEETS = { graze: ['llama_graze', 8, 6, 45, 727, 720], gull: ['gull_fly', 4, 2, 8, 720, 660] } as const;
const SH = `uniform sampler2D T; uniform vec2 n; uniform float i,k,l,fl; ${TILE} vec4 pick(vec2 p){ p.x=fl>0.?p.x:1.-p.x; vec2 e=min(p,1.-p), g=fwidth(p); /* nothing of the neighbouring tile shines in at the edge */ float w=smoothstep(.0,1.,min(e.x/max(g.x,1e-5),e.y/max(g.y,1e-5))*.5-1.); if(w<=0.) return vec4(0.); vec4 c=tile(T,p,i,n); c.a*=w; return c; }`;
const su = async (n: keyof typeof SHEETS) => ({ T: { value: await load(SHEETS[n][0]) }, n: { value: new THREE.Vector2(SHEETS[n][1], SHEETS[n][2]) }, i: { value: 0 }, k: { value: 0 }, l: { value: 1 }, fl: { value: 1 } });
/** one of these on the screen: x, y = middle of the tile, w = its width */
export async function sheet(s: { add: (o: any) => any }, name: keyof typeof SHEETS, order: number) {
	const N = SHEETS[name], u: any = { ...(await su(name)), R: { value: new THREE.Vector4() }, gr: { value: 0 }, gy: { value: 0 }, C: { value: new THREE.Vector4(-1e4, -1e4, 1e4, 1e4) } };
	const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: VS, fragmentShader: `uniform vec4 R,C; uniform float gy; varying vec2 q; ${GRASS} ${SH} void main(){ vec2 p=(q-R.xy)/R.zw+.5; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.) discard; vec2 e=min(q-C.xy,C.zw-q); vec4 a=pick(p); if(gr>.5&&gy+2.-q.y<gr*1.4) a.a*=1.-blades(q.x-R.x,max(0.,gy+2.-q.y)); gl_FragColor=vec4(a.rgb*l,a.a*k*clamp(min(e.x,e.y)+.5,0.,1.)); }` })); m.renderOrder = order; m.frustumCulled = false; s.add(m);
	return { m, at(a: At, i: number, ground = 0) { u.gr.value = a.grass ?? 0; u.gy.value = ground; u.R.value.set(a.x, a.y, a.w, (a.w * N[5]) / N[4]); u.i.value = Math.round(i) % N[3]; u.k.value = a.k ?? 1; u.l.value = a.l ?? 1; u.fl.value = a.flip ? -1 : 1; if (a.clip) u.C.value.set(...a.clip); m.visible = (a.k ?? 1) > 0.003; } };
}
/** the gull in a 3D place, always turned to the camera; w = width of the tile */
export async function gull3(g: THREE.Group, w: number) {
	const u: any = await su('gull'), m = new THREE.Mesh(new THREE.PlaneGeometry(w, (w * 660) / 720), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q; ${SH} void main(){ vec4 a=pick(q); if(a.a<.004) discard; gl_FragColor=vec4(a.rgb*l,a.a*k); }` })); m.renderOrder = 21; m.frustumCulled = false; g.add(m);
	return { m, at(k: number, i: number, flip = false) { u.k.value = k; u.i.value = ((Math.floor(i) % 8) + 8) % 8; u.fl.value = flip ? -1 : 1; m.visible = k > 0.003; } };
}
void lerp;
