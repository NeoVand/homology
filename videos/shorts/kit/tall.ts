// a scene of a film, played on the tall page of a short: the same scene, the same clock, another window
import { THREE, Stage, type Shot, seg, type TexOpts } from './eng';
import { SKY, RS } from '../v5/city';
export type Plan = { end: number; parts: { film?: [number, number]; at: [number, number] }[] };
/** where the film's picture lies on the tall page (middle, scale), and how the paintings behind it are laid: w px wide, the point (px, py) of the painting on (x, y) of the page */
export const WIN = { on: false, X: 480, Y: 770, z: 1, /** fit: portraits shrink with the picture; f is their scale */ f: 1, end: 0 }, BG = { w: 2900, px: 0.5, py: 0.5, x: 540, y: 960 };
/** the same window for the shaders of film 8 */ export const WB = { value: new THREE.Vector3(480, 770, 1) };
/** a camera that a scene has set by itself looks through the same window */ export const lens = (c: THREE.PerspectiveCamera) => { if (!WIN.on) return; c.fov = 24; c.aspect = 16 / 9; c.setViewOffset(1920, 1080, 960 - WIN.X / WIN.z, 540 - WIN.Y / WIN.z, 1080 / WIN.z, 1920 / WIN.z); };
/** film place -> page place, and back */ export const mx = (x: number) => WIN.X + (x - 960) * WIN.z, my = (y: number) => WIN.Y + (y - 540) * WIN.z, ux = (x: number) => (x - WIN.X) / WIN.z + 960, uy = (y: number) => (y - WIN.Y) / WIN.z + 540;
export interface Back { w?: number; px?: number; py?: number; x?: number; y?: number }
const num = (v: number | ((t: number) => number) | undefined, t: number, d: number) => (v === undefined ? d : typeof v === 'number' ? v : v(t));
/** short time → film time: exact while somebody speaks, and a little quicker (or slower) in the breaths between */
export const clock = (P: Plan, A: number, B: number, more: [number, number][] = []) => { const K: [number, number][] = [...more]; for (const p of P.parts) if (p.film && p.film[1] > A + 0.05 && p.film[0] < B - 0.05) K.push([p.at[0], p.film[0]], [p.at[1], p.film[1]]); K.sort((x, y) => x[0] - y[0]); const n = K.length; const G = (T: number) => { if (T <= K[0][0]) return Math.max(A, K[0][1] - (K[0][0] - T)); if (T >= K[n - 1][0]) return Math.min(B, K[n - 1][1] + T - K[n - 1][0]); let i = 0; while (T > K[i + 1][0]) i++; return K[i][1] + ((K[i + 1][1] - K[i][1]) * (T - K[i][0])) / Math.max(1e-6, K[i + 1][0] - K[i][0]); }; return (T: number) => Math.max(A, Math.min(B, G(T))); };
/** the picture sinks into the night, or rises out of it */
export function night(s: Stage) { const u = { RS: RS(), k: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform float k; ${SKY} void main(){ gl_FragColor=vec4(skyAt()+(h2(gl_FragCoord.xy)-.5)/255.,k); }` })); m.frustumCulled = false; m.renderOrder = 1e4; s.scene.add(m); return (k: number) => { u.k.value = 1 - k; m.visible = k < 0.999; s.layer.style.opacity = s.svg.style.opacity = k.toFixed(3); const c = s.svg.previousElementSibling as HTMLElement | null; if (c?.tagName === 'CANVAS' && c.style.visibility === 'visible') c.style.opacity = k.toFixed(3); }; }
/** fades a plain scene of a short in and out */
export const rise = (s: Stage, i = 0.5, o = 0.5) => { const N = night(s), at = s.at.bind(s), a = s.a, b = s.b; s.at = (t: number) => { N((i ? seg(t, a, a + i) : 1) * (o ? 1 - seg(t, b - o, b - 0.03) : 1)); at(t); }; };
export interface FilmOpts {
	a: number; b: number; plan: Plan; keys?: [number, number][];
	/** how large (1 = as many dots as in the 1080p film), and where the middle of the film's picture lies on the tall page. Numbers, or functions of film time */
	z?: number | ((t: number) => number); x?: number | ((t: number) => number); y?: number | ((t: number) => number);
	/** the size of what is written, and a last word on each sign: change its place (q.x, q.y are on the tall page), or return false to leave it out */
	ts?: number; text?: (src: string, q: TexOpts) => void | false; fin?: number; fout?: number; extra?: (s: Stage, F: (T: number) => number, now: () => number, /** the stage's own writing, in places of the tall page */ pen: { tex: Stage['tex']; word: Stage['word'] }) => void; /** portraits shrink with the picture */ fit?: boolean; /** the scene does not end by itself: so many seconds more */ hold?: number; bg?: Back | ((t: number) => Back); from?: number; to?: number; cam?: (t: number, az: number, el: number, d: number, at: [number, number, number]) => [number, number, number, [number, number, number]];
}
export function film(shot: Shot, o: FilmOpts): Shot {
	return { a: o.a, b: o.b, make: async (s: Stage) => {
		const A = o.from ?? shot.a, B = o.to ?? shot.b + (o.hold ?? 0), F = clock(o.plan, A, B, o.keys), a = s.a, b = s.b, orbit = s.orbit.bind(s), tex = s.tex.bind(s), at = s.at.bind(s), T0 = Math.tan((12 * Math.PI) / 180) * (1920 / 1080); s.a = shot.a; s.b = shot.b + (o.hold ?? 0); let T = a;
		const X = (t: number) => num(o.x, t, 480), Y = (t: number) => num(o.y, t, 770);
		s.orbit = (az, el, d, c = [0, 0, 0], off = [0, 0]) => { const t = F(T), z = num(o.z, t, 1); s.cam.fov = (2 * Math.atan(T0 / z) * 180) / Math.PI; if (o.cam) [az, el, d, c] = o.cam(t, az, el, d, c); s.cam.updateProjectionMatrix(); orbit(az, el, d, c, [off[0] * z + X(t) - 540, off[1] * z + Y(t) - 960]); };
		s.tex = (src, q) => { const z = num(o.z, A, 1); const p = { ...q, x: X(A) + (q.x - 960) * z, y: Y(A) + (q.y - 540) * z, s: (q.s ?? 64) * (o.ts ?? 1.25) }; if (o.text?.(src, p) === false) { p.in = 1e9; } return tex(src, p); };
		const word = s.word.bind(s); s.word = (src, q) => { const z = num(o.z, A, 1), p = { ...q, x: X(A) + (q.x - 960) * z, y: Y(A) + (q.y - 540) * z }; if (o.text?.(src, p) === false) p.in = 1e9; return word(src, p); };
		const win = (x: number) => { const t = F(x); WIN.on = true; WIN.X = X(t); WIN.Y = Y(t); WIN.z = num(o.z, t, 1); WIN.f = o.fit ? WIN.z : 1; WB.value.set(WIN.X, WIN.Y, WIN.z); Object.assign(BG, { w: 2900, px: 0.5, py: 0.5, x: 540, y: 960 }, typeof o.bg === 'function' ? o.bg(t) : o.bg); }; win(a); await shot.make(s); const N = night(s); o.extra?.(s, F, () => T, { tex, word }); const i = o.fin ?? 0.3, e = o.fout ?? 0.3;
		s.at = (x: number) => { T = x; win(x); N((i ? seg(x, a, a + i) : 1) * (e ? 1 - seg(x, b - e, b - 0.03) : 1)); at(F(x)); };
	} };
}

/** a sign of the short's own: places of the tall page, times of the short */
export const say = (s: Stage, now: () => number, pen: { tex: Stage['tex']; word: Stage['word'] }, src: string, q: any, a: number, b?: number) => { const i = (q.w ? pen.word : pen.tex)(src, { ...q, in: -1e9 } as any); s.on(() => { const t = now(); i.o = seg(t, a, a + 0.4) * (b === undefined ? 1 : 1 - seg(t, b, b + 0.35)); if (q.at) q.at(i, t); }); return i; };
