// The stage of the video series: a 1920 × 1080 picture that depends on nothing but the time t (seconds on the
// clock of the narration). Three.js underneath, typeset mathematics on top, and a list of cues for the sound.
import * as THREE from 'three';
import katex from 'katex';
import { katexOptions } from '$lib/katex/macros.js';
import { theme } from '$lib/theme';
import { tickMaterials } from '$lib/three/materials';
import talk1 from './talk.json';
import talk2 from '../v2/talk.json';
import talk3 from '../v3/talk.json';
import talk4 from '../v4/talk.json';
import talk5 from '../v5/talk.json';
import talk6 from '../v6/talk.json';
import talk7 from '../v7/talk.json';
import talk8 from '../v8/talk.json';
import talk9 from '../v9/talk.json';
import talk9b from '../v9b/talk.json';
import talk9c from '../v9c/talk.json';
import talk11 from '../v11/talk.json';
/** every video has its own clock */
const at = typeof location !== 'undefined' ? location.pathname : '', talk: any = at.startsWith('/v11') ? talk11 : at.startsWith('/v9c') ? talk9c : at.startsWith('/v9b') ? talk9b : at.startsWith('/v9') ? talk9 : at.startsWith('/v8') ? talk8 : at.startsWith('/v7') ? talk7 : at.startsWith('/v6') ? talk6 : at.startsWith('/v5') ? talk5 : at.startsWith('/v4') ? talk4 : at.startsWith('/v3') ? talk3 : at.startsWith('/v2') ? talk2 : talk1;

export { THREE };
export const W = 1920, H = 1080, TAU = Math.PI * 2;
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x: number) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
/** 0 before a, 1 after b, smooth between */
export const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
/** the same, straight */
export const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** in at a (over d), out at b (over e) */
export const win = (t: number, a: number, b: number, d = 0.8, e = 0.8) => seg(t, a, a + d) * (1 - seg(t, b, b + e));
/** smooth path through [time, value] pairs (monotone cubic, at rest at both ends): no corners, no overshoot */
export function key(t: number, K: [number, number][]): number {
	const n = K.length; if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
	const d = K.slice(1).map((k, i) => (k[1] - K[i][1]) / (k[0] - K[i][0])), m = K.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
	let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], s = (t - K[i][0]) / h, s2 = s * s, s3 = s2 * s;
	return (2 * s3 - 3 * s2 + 1) * K[i][1] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * K[i + 1][1] + (s3 - s2) * h * m[i + 1];
}

// ── the clock ──────────────────────────────────────────────────────────────
type Turn = { scene: string; who: string; a: number; b: number; text: string; words: [string, number, number][] };
const TURNS = talk.turns as unknown as Turn[];
const norm = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/é/g, 'e').replace(/á/g, 'a').match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? [];
/** when a phrase begins (or, with end, when it is over); it must occur exactly once in the scene */
export function w(scene: string, phrase: string, end = false): number {
	const P = norm(phrase), hits: number[] = [];
	for (const q of TURNS) if (q.scene === scene) for (let i = 0; i + P.length <= q.words.length; i++) if (P.every((p, k) => q.words[i + k][0] === p)) hits.push(end ? q.words[i + P.length - 1][2] : q.words[i][1]);
	if (hits.length !== 1) throw new Error(`"${phrase}" occurs ${hits.length} times in ${scene}`);
	return hits[0];
}
export const words = (scene: string) => (p: string, end = false) => w(scene, p, end);
export const turnsOf = (scene: string) => TURNS.filter((q) => q.scene === scene);

// ── typeset things ─────────────────────────────────────────────────────────
export interface TexOpts {
	x: number; y: number; s?: number; c?: string;
	/** where x sits: centre, left or right end */
	a?: 'c' | 'l' | 'r';
	/** [time, seconds] */
	in?: number | [number, number]; out?: number | [number, number];
	/** 'write': appears from left to right, as if written; 'fade': all at once */
	how?: 'write' | 'fade';
	/** parts marked \p{name}{…} that come in later: name → time or [time, seconds] */
	parts?: Record<string, number | [number, number] | Part>;
	/** parts that turn a colour: name → [colour, time, end time?] */
	tint?: Record<string, [string, number, number?]>;
	w?: number; it?: boolean; ls?: number; glow?: boolean;
}
/** a part of a formula: when it comes, when it goes, whether it is written from left to right, its colour */
export interface Part { in: number | [number, number]; out?: number | [number, number]; write?: boolean; c?: string }
/** things that stand under pictures, set by LaTeX as ONE line: every cell is centred on its x (px), all on one baseline. `s` is the size of the line. Give the result to tex() with x = the middle of the first and the last x */
export const row = (s: number, cells: [number, string][]) => cells.map(([x, src], i) => (i ? `\\hspace{${((x - cells[i - 1][0]) / s).toFixed(5)}em}` : '') + `\\mathclap{${src}}`).join('');
const span = (v: number | [number, number] | undefined, d: number): [number, number] => (v === undefined ? [-1e9, d] : Array.isArray(v) ? v : [v, d]);
export class Item {
	el: HTMLDivElement; dx = 0; dy = 0; k = 1; o = 1; /** for lettering that travels: turned by 0.03 degrees, which nobody can see, so that the browser sets it between the dots and it does not climb in steps */ travels = false; /** see Stage.steady: this text has been drawn once on whole pixels and stays alive; sx, sy put its first place on whole pixels */ keep = false; sx = 0; sy = 0; private last = ''; private P: { el: HTMLElement[]; s: [number, number]; e: [number, number]; w: boolean; m: string }[] = []; private C: { el: HTMLElement[]; c: string; a: number; b: number }[] = [];
	constructor(layer: HTMLElement, html: string, public q: TexOpts) {
		const e = (this.el = document.createElement('div')); e.className = 'it'; e.innerHTML = html; e.style.cssText = `font-size:${q.s ?? 64}px;color:${q.c ?? 'var(--ink)'};${q.w ? `font-weight:${q.w};` : ''}${q.it ? 'font-style:italic;' : ''}${q.ls ? `letter-spacing:${q.ls}em;` : ''}`; layer.append(e);
		for (const [n, v] of Object.entries(q.parts ?? {})) { const el = [...e.querySelectorAll<HTMLElement>('.p-' + n)]; if (!el.length) throw new Error('no part ' + n + ' in ' + html.slice(0, 60)); const p: Part = typeof v === 'number' || Array.isArray(v) ? { in: v } : v; if (p.c) for (const x of el) x.style.color = p.c; if (p.write) for (const x of el) { x.style.padding = '1.2em .12em'; x.style.margin = '-1.2em -.12em'; } /* room for tall and slanted letters while the part is being written */ this.P.push({ el, s: span(p.in, p.write ? 1.1 : 0.7), e: p.out === undefined ? [1e9, 1] : span(p.out, 0.7), w: !!p.write, m: '' }); }
		for (const [n, [c, a, b]] of Object.entries(q.tint ?? {})) { const el = [...e.querySelectorAll<HTMLElement>('.p-' + n)]; if (!el.length) throw new Error('no part ' + n); this.C.push({ el, c, a, b: b ?? 1e9 }); }
	}
	draw(t: number) {
		const q = this.q, [a, d] = span(q.in, q.how === 'write' ? 1.1 : 0.8), [b, e] = q.out === undefined ? [1e9, 1] : span(q.out, 0.7), up = lin(t, a, a + d), off = seg(t, b, b + e), o = this.o * (q.how === 'write' ? (up > 0 ? 1 : 0) : ease(up)) * (1 - off), s = this.el.style;
		if (o < 0.002) { if (this.keep) s.opacity = '0'; else if (s.visibility !== 'hidden') s.visibility = 'hidden'; return; }
		const tx = q.a === 'l' ? '0%' : q.a === 'r' ? '-100%' : '-50%', m = q.how === 'write' && up < 1 ? `linear-gradient(90deg,#000 ${(ease(up) * 130 - 30).toFixed(2)}%,transparent ${(ease(up) * 130).toFixed(2)}%)` : 'none';
		s.visibility = 'visible'; s.opacity = o.toFixed(4); s.transform = `translate(${(q.x + this.dx + this.sx).toFixed(2)}px,${(q.y + this.dy + this.sy).toFixed(2)}px) scale(${this.k.toFixed(4)}) translate(${tx},-50%)${this.travels ? ' rotate(.03deg)' : ''}`;
		if (m !== this.last) { s.maskImage = m; this.last = m; }
		for (const p of this.P) { const l = lin(t, p.s[0], p.s[0] + p.s[1]), v = ((p.w ? (l > 0 ? 1 : 0) : ease(l)) * (1 - seg(t, p.e[0], p.e[0] + p.e[1]))).toFixed(3), g = p.w && l < 1 ? `linear-gradient(90deg,#000 ${(ease(l) * 130 - 30).toFixed(2)}%,transparent ${(ease(l) * 130).toFixed(2)}%)` : 'none'; for (const x of p.el) x.style.opacity = v; if (g !== p.m) { p.m = g; for (const x of p.el) { x.style.maskImage = g; x.style.maskRepeat = 'no-repeat'; } } }
		for (const c of this.C) { const v = seg(t, c.a, c.a + 0.5) * (1 - seg(t, c.b, c.b + 0.5)); for (const x of c.el) x.style.color = v > 0.001 ? `color-mix(in oklab, ${c.c} ${(v * 100).toFixed(1)}%, currentColor)` : ''; }
	}
}

// ── the stage ──────────────────────────────────────────────────────────────
export type Cue = { t: number; k: string; v?: number; p?: number; x?: number; d?: number };
export class Stage {
	r: THREE.WebGLRenderer; scene = new THREE.Scene(); cam: THREE.PerspectiveCamera; layer: HTMLElement; svg: SVGSVGElement; items: Item[] = []; hooks: ((t: number) => void)[] = []; cues: Cue[] = []; day = theme.day; flat = false; /** a lens of its own (v9b/lens.ts): draws instead of the plain renderer */ draw?: (t: number) => void;
	constructor(host: HTMLElement, layer: HTMLElement, svg: SVGSVGElement, public a: number, public b: number) {
		this.layer = layer; this.svg = svg; const r = (this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })); r.setPixelRatio(devicePixelRatio); r.setSize(W, H); host.append(r.domElement); this.cam = new THREE.PerspectiveCamera(24, W / H, 0.05, 200);
		// the night (or the paper) of the book, with a breath of grain so that no bands show
		const c = this.day ? ['255.,253.,248.', '251.,246.,234.', '241.,231.,210.'] : ['20.,29.,56.', '10.,16.,32.', '4.,6.,12.'];
		const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, vertexShader: `varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,1.,1.); }`, fragmentShader: `varying vec2 q; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec2 d=(q-vec2(.5,.58))/1.2; float t=length(d); vec3 a=vec3(${c[0]}),b=vec3(${c[1]}),c=vec3(${c[2]}); vec3 k=t<.48?mix(a,b,t/.48):mix(b,c,min(1.,(t-.48)/.52)); gl_FragColor=vec4((k+(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+7.)-1.)*1.)/255.,1.); }` })); sky.renderOrder = -100; sky.frustumCulled = false; this.scene.add(sky);
	}
	on(f: (t: number) => void) { this.hooks.push(f); }
	cue(t: number, k: string, o: Partial<Cue> = {}) { this.cues.push({ t: +t.toFixed(3), k, ...o }); }
	/** the camera on a sphere about `at`, degrees; `off` moves the picture on the screen, in px */
	orbit(az: number, el: number, dist: number, at: [number, number, number] = [0, 0, 0], off: [number, number] = [0, 0]) {
		const A = (az * Math.PI) / 180, E = (el * Math.PI) / 180, c = this.cam; c.position.set(at[0] + dist * Math.cos(E) * Math.sin(A), at[1] + dist * Math.sin(E), at[2] + dist * Math.cos(E) * Math.cos(A)); c.up.set(0, 1, 0); c.lookAt(at[0], at[1], at[2]);
		if (off[0] || off[1]) c.setViewOffset(W, H, -off[0], -off[1], W, H); else c.clearViewOffset(); c.updateMatrixWorld();
	}
	/** where a point of the world is on the screen, in px */
	px(v: THREE.Vector3): [number, number] { const q = v.clone().project(this.cam); return [((q.x + 1) / 2) * W, ((1 - q.y) / 2) * H]; }
	/** the world's length of one px at the distance of `at` */
	add<T extends THREE.Object3D>(o: T, ...more: THREE.Object3D[]): T { this.scene.add(o, ...more); return o; }
	tex(src: string, q: TexOpts): Item { const i = new Item(this.layer, katex.renderToString(src, { ...katexOptions, macros: { ...katexOptions.macros, '\\p': '\\htmlClass{p-#1}{#2}', '\\chi': '\\mathord{\\raisebox{0.19em}{$χ$}}\\mkern1.6mu' }, displayMode: true, throwOnError: true, trust: true, strict: false, output: 'html' } as any), q); this.items.push(i); return i; }
	/** a formula whose numbers move: f(t) gives the LaTeX of this moment */
	live(f: (t: number) => string, q: TexOpts): Item { const i = this.tex(f(this.a), q); let old = ''; this.hooks.push((t) => { const z = f(t); if (z !== old) { old = z; i.el.innerHTML = katex.renderToString(z, { ...katexOptions, macros: { ...katexOptions.macros, '\\p': '\\htmlClass{p-#1}{#2}' }, displayMode: true, throwOnError: true, trust: true, strict: false, output: 'html' } as any); } }); return i; }
	word(src: string, q: TexOpts): Item { const i = new Item(this.layer, src, q); i.el.classList.add('wd'); this.items.push(i); return i; }
	/** an SVG element drawn over the picture */
	draw<K extends keyof SVGElementTagNameMap>(n: K, at: Record<string, string | number> = {}, into: SVGElement = this.svg): SVGElementTagNameMap[K] { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const [k, v] of Object.entries(at)) e.setAttribute(k, String(v)); into.append(e); return e; }
	/** the browser keeps every text as a picture of its own, made at the place where the text is first seen. Drawn once on whole pixels before the film starts, it looks the same wherever filming begins, and it still glides when it moves */
	async steady() { const f = () => new Promise((r) => requestAnimationFrame(() => r(0))), L = this.items; for (const i of L) { const s = i.el.style; i.keep = true; s.visibility = 'visible'; s.opacity = '0.02'; s.transform = 'translate(40px,40px)'; } await f(); for (const i of L) { const r = i.el.getBoundingClientRect(), q = i.q, x = q.x - (q.a === 'l' ? 0 : q.a === 'r' ? 1 : 0.5) * r.width, y = q.y - 0.5 * r.height; i.sx = Math.round(x) - x; i.sy = Math.round(y) - y; } await f(); await f(); }
	at(t: number) { (window as any).__t = t; tickMaterials(this.scene, t); for (const h of this.hooks) h(t); for (const i of this.items) i.draw(t); if (!(window as any).cullOld) this.scene.traverse((o) => { o.frustumCulled = false; }); if (!this.flat || t === this.a) { if (this.draw) this.draw(t); else this.r.render(this.scene, this.cam); } }
}
export interface Shot { a: number; b: number; day?: boolean; make: (s: Stage) => void; }

// ── small helpers on three.js things ───────────────────────────────────────
/** draws a tube only up to the fraction p of its length (and from q) */
/** the round ends of a line that is still growing: a small ball sits just inside the first and the last ring of the tube */
function ends(m: THREE.Mesh, a: number, b: number) {
	const P = (m.geometry as any).parameters; if (!P?.path || m.renderOrder !== 5) return; // the core only, not its halo and not the faint line behind the glass
	const E = (m.userData.ends ??= [0, 1].map(() => { const s = new THREE.Mesh(new THREE.SphereGeometry(P.radius * 0.985, 20, 14), m.material); s.userData.cap = true; s.renderOrder = 5; m.add(s); return s; })) as THREE.Mesh[], pos = m.geometry.attributes.position, rs = P.radialSegments, N = P.tubularSegments, T = 6 * rs;
	E.forEach((s, k) => { const i = Math.min(N, Math.round((k ? b : a) / T)), j = i * (rs + 1); s.visible = b > a; s.position.set(0, 0, 0); for (let v = 0; v < rs; v++) { s.position.x += pos.getX(j + v) / rs; s.position.y += pos.getY(j + v) / rs; s.position.z += pos.getZ(j + v) / rs; } });
}
export function grow(g: THREE.Object3D, p: number, q = 0) { const todo: [THREE.Mesh, number, number][] = []; g.traverse((o) => { const m = o as THREE.Mesh; if (!m.geometry?.index || m.userData.cap) return; const n = m.geometry.index.count, T = (m.geometry as any).parameters?.radialSegments ? 6 * (m.geometry as any).parameters.radialSegments : 60, a = Math.round((clamp(q) * n) / T) * T, b = Math.round((clamp(p) * n) / T) * T; m.geometry.setDrawRange(a, Math.max(0, b - a)); todo.push([m, a, b]); }); for (const [m, a, b] of todo) ends(m, a, b); g.visible = p > q + 1e-4; }
/** opacity of a glow tube or a point: cores become transparent, halos dim */
/** a line whose last part is still to come stands in the middle, and moves over when the part arrives */
export function makeRoom(it: Item, part: string, at: number) { const e = it.el.querySelector<HTMLElement>('.p-' + part)!; let w = -1; return (t: number) => { if (w < 0) w = (e.getBoundingClientRect().width * it.el.offsetWidth) / it.el.getBoundingClientRect().width - parseFloat(getComputedStyle(e).paddingLeft) * 2; it.dx = (w / 2) * (1 - seg(t, at - 0.25, at + 0.45)); }; }
export function dim(g: THREE.Object3D, k: number) {
	g.visible = k > 0.003; if (!g.visible) return;
	g.traverse((o) => { const m = (o as THREE.Mesh).material as any; if (!m) return; m.userData.k0 ??= { o: m.uniforms?.uOpacity?.value ?? m.opacity, i: m.uniforms?.uIntensity?.value, t: m.transparent }; const z = m.userData.k0;
		if (m.uniforms?.uOpacity) { m.uniforms.uOpacity.value = z.o * k; m.transparent = z.t || z.o < 1 || k < 1; } else if (m.uniforms?.uIntensity) m.uniforms.uIntensity.value = z.i * k; else if ('opacity' in m && m.transparent) m.opacity = z.o * k; });
}
export function moveTo(o: THREE.Object3D, x: number, y: number, z = 0) { o.position.set(x, y, z); return o; }
