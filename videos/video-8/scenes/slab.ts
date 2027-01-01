// a slab of dark stone with its real text engraved in gold: the picture of every axiom in this film. Everything in px of the screen: x = its middle, y = where it stands, h = its height
import { THREE, type Stage, clamp } from './kit';
import FACES from './faces.json';
const load = async (u: string) => { const T = await new THREE.TextureLoader().loadAsync(u); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 16; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; return T; };
const ASP = { n: 1194 / 1920, t: 875 / 3072, w: 1896 / 1195 } as const, FILE = { n: 'st_n', t: 'st_t', w: 'st_w' } as const, N = 14;
export interface SlabAt { x: number; y: number; h: number; k?: number; /** light */ l?: number; /** how far each line is engraved, 0 … 1; a single number: all of them, one after the other */ on?: number[] | number; /** how strongly the gold shines */ gold?: number; /** below this height (px) it is still under the floor */ floor?: number; /** how strongly the floor mirrors it */ mir?: number; /** turned a little, radians */ a?: number; /** a light that falls over it, 0 … 1 */ sweep?: number; /** turned about its upright middle, radians: 0 = we see its face, π/2 = its edge */ turn?: number }
export async function slab(s: Stage, face: string | null, order: number, kind: 'n' | 't' | 'w' = 'n') {
	const T = await load(`/v8/${FILE[kind]}.webp`), M = face ? (FACES as any)[face] : null, F = face ? await load(`/v8/f/${face}.webp`) : T, L: number[][] = M?.L ?? [], n = L.length, asp = ASP[kind];
	const u = { T: { value: T }, F: { value: F }, has: { value: face ? 1 : 0 }, R: { value: new THREE.Vector4() }, k: { value: 0 }, l: { value: 1 }, g: { value: 1 }, fl: { value: 1e5 }, mir: { value: 0 }, a: { value: 0 }, sw: { value: -1 }, W: { value: Array.from({ length: N }, () => new THREE.Vector4(-1, -1, -1, 0)) }, t: { value: 0 } };
	const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=vec2((position.x+1.)*960.,(1.-position.y)*540.); gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform sampler2D T,F; uniform vec4 R,W[${N}]; uniform float has,k,l,g,fl,mir,a,sw,t; varying vec2 q;
	 vec4 stone(vec2 v){ if(v.x<0.||v.x>1.||v.y<0.||v.y>1.) return vec4(0.); vec4 c=texture2D(T,vec2(v.x,1.-v.y)); vec3 col=c.rgb*l;
	  if(sw>=0.){ float b=exp(-pow((v.x*.8+v.y*.35-sw*1.7+.25)/.13,2.)); col+=col*b*.9+vec3(.10,.09,.06)*b*c.a; }
	  if(has>.5){ float on=0., fr=0.; for(int i=0;i<${N};i++){ vec4 w=W[i]; if(v.y>=w.x&&v.y<w.y) on=max(on,1.-smoothstep(w.z-.012,w.z+.004,v.x)); { fr=max(fr,w.w*exp(-pow((v.x-w.z)/.040,2.))*exp(-pow((v.y-(w.x+w.y)*.5)/((w.y-w.x)*.30),2.))); } }
	   vec2 p=vec2(v.x,1.-v.y), e=vec2(1.6/${M?.W ?? 1194}.,1.6/${M?.H ?? 1920}.); float f=texture2D(F,p).r; if(on>0.){ float gx=texture2D(F,p+vec2(e.x,0.)).r-texture2D(F,p-vec2(e.x,0.)).r, gy=texture2D(F,p-vec2(0.,e.y)).r-texture2D(F,p+vec2(0.,e.y)).r; float sh=clamp(-(gx*.55+gy*.85),-1.,1.); /* the upper edge of a cut lies in the shade, the lower one catches the light */
	    vec3 au=vec3(.965,.770,.430)*(.86+.22*(1.-v.y))*(.92+.10*dot(c.rgb,vec3(4.)))*g; float in_=f*on; col=mix(col,au*mix(1.,l,.6),in_); col+=vec3(1.,.93,.75)*max(sh,0.)*.55*on*g; col*=1.-.75*max(-sh,0.)*on; }
	   col+=vec3(1.,.72,.34)*fr*(.22+1.1*f)*c.a; }
	  return vec4(col,c.a); }
	 void main(){ vec2 d=q-R.xy; float c0=cos(a),s0=sin(a); d=vec2(c0*d.x+s0*d.y,-s0*d.x+c0*d.y); vec2 v=vec2(d.x/R.z+.5,1.+d.y/R.w); vec4 c=vec4(0.); float cut=clamp(fl-q.y+.5,0.,1.); if(cut>0.) c=stone(v)*vec4(1.,1.,1.,cut);
	  if(mir>0.&&q.y>fl-1.){ vec2 v2=vec2(v.x,1.+(2.*fl-q.y-R.y)/R.w); vec4 r=stone(v2); float z=(q.y-fl)/(R.w*.42); c=mix(c,vec4(r.rgb*.8,r.a*mir*exp(-z*3.2)*max(0.,1.-z)),1.-cut); }
	  gl_FragColor=vec4(c.rgb,c.a*k); }` })); m.renderOrder = order; m.frustumCulled = false; s.add(m);
	return { m, u, asp, n, L, /** a place on its face: x and y from 0 to 1 */ spot(q: SlabAt, x: number, y: number): [number, number] { const w = q.h * asp, a = q.a ?? 0, dx = (x - 0.5) * w, dy = (y - 1) * q.h; return [q.x + dx * Math.cos(a) - dy * Math.sin(a), q.y + dx * Math.sin(a) + dy * Math.cos(a)]; },
		at(t: number, q: SlabAt) { u.t.value = t; const ct = Math.abs(Math.cos(q.turn ?? 0)); u.R.value.set(q.x, q.y, Math.max(1, q.h * asp * ct), q.h); u.k.value = q.k ?? 1; u.l.value = (q.l ?? 1) * (0.45 + 0.55 * ct); u.g.value = q.gold ?? 1; u.fl.value = q.floor ?? 1e5; u.mir.value = q.mir ?? 0; u.a.value = q.a ?? 0; u.sw.value = q.sweep ?? -1; m.visible = (q.k ?? 1) > 0.003;
			const on = q.on ?? 1; for (let i = 0; i < n; i++) { const x = clamp(typeof on === 'number' ? on * n - i : on[i] ?? 0), [x0, x1, y0, y1] = L[i], p = (y1 - y0) * 0.06; u.W.value[i].set(y0 - p, y1 + p, x <= 0 ? -1 : x0 - 0.01 + (x1 - x0 + 0.03) * x, x > 0 && x < 1 ? Math.min(1, 6 * x, 8 * (1 - x)) : 0); } } };
}
export type Slab = Awaited<ReturnType<typeof slab>>;
