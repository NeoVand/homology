// Lines that meet, from the fourth film: grids, polygons, boxes, solids, paths with corners. Every pixel belongs to
// exactly one of the lines, the one it is closest to, so a corner is neither open nor twice as bright: it is the joint
// of the two strokes, exact at any size and from any side.
import * as THREE from 'three';
import { dayDefine, shaderColor, type PaletteName } from './materials';
import { clamp } from './motion';
import { coverGLSL, lineGLSL, spectrumGLSL } from './thread';

/** how many neighbours a line can have at each of its ends */
const NEIGHBOURS = 4;
const names = (side: string) => Array.from({ length: NEIGHBOURS }, (_, i) => `${side}${i + 1}`);

type Tone = PaletteName | number;

export interface WireOptions {
	/** half the width of the lines and of their halo, in the pixels of a film picture (1920 wide), as for a Thread */
	width?: number;
	halo?: number;
	/** one colour, or one for every line; without it a slow gradient of colours travels over the whole figure */
	tone?: Tone | null | (Tone | null)[];
	hue?: number;
	speed?: number;
	/** how fast the gradient changes from place to place, and how close its bright places lie together */
	flow?: number;
	waves?: number;
	/** the share of a line, at either end, over which it goes out softly: for lines that run on for ever */
	soft?: number;
	/** lifts the lines this far towards the reader: for lines that lie on a surface */
	lift?: number;
	order?: number;
	/** light on flat glass never asks which of the two is nearer */
	onGlass?: boolean;
}

const vertex = /* glsl */ `
	attribute vec3 iA, iB, ${names('a').join(', ')}, ${names('b').join(', ')};
	attribute vec4 iOwn, iTone;
	attribute vec2 iFlow;
	uniform vec2 uSize;
	uniform float uHalo, uScale, uLift;
	flat varying vec4 vAB, ${names('n').join(', ')}, vOwn, vTone;
	flat varying vec2 vFlow, vDeep;
	mat4 M;
	vec2 onScreen(vec3 p) {
		vec4 q = M * vec4(p, 1.0);
		return (q.xy / max(q.w, 1e-4) * 0.5 + 0.5) * uSize;
	}
	float depthOf(vec3 p, vec4 there) {
		if (uLift == 0.0) return there.z / there.w;
		vec4 v = modelViewMatrix * vec4(p, 1.0);
		v.xyz *= 1.0 - uLift / length(v.xyz);
		v = projectionMatrix * v;
		return v.z / v.w;
	}
	void main() {
		M = projectionMatrix * modelViewMatrix;
		vec4 p = M * vec4(iA, 1.0), q = M * vec4(iB, 1.0);
		vec2 a = onScreen(iA), b = onScreen(iB);
		vAB = vec4(a, b);
		${names('n')
			.map((n, i) => `${n} = vec4(onScreen(a${i + 1}), onScreen(b${i + 1}));`)
			.join('\n\t\t')}
		vOwn = iOwn;
		vTone = iTone;
		vFlow = iFlow;
		vDeep = vec2(p.w, q.w);
		float reach = uHalo * uScale;
		vec2 d = b - a;
		float l = length(d);
		d = l > 1e-5 ? d / l : vec2(1.0, 0.0);
		vec2 c = mix(a, b, position.x) + d * (position.x * 2.0 - 1.0) * reach + vec2(-d.y, d.x) * position.y * reach;
		gl_Position = p.w < 0.01 || q.w < 0.01 || iOwn.z < 0.002 ? vec4(9.0, 9.0, 9.0, 1.0) : vec4(c / uSize * 2.0 - 1.0, mix(depthOf(iA, p), depthOf(iB, q), position.x), 1.0);
	}
`;

const fragment = /* glsl */ `
	uniform float uTime, uStrength, uHue, uSpeed, uFlow, uWaves, uWidth, uHalo, uScale, uSoft;
	uniform vec2 uSize, uPixels;
	flat varying vec4 vAB, ${names('n').join(', ')}, vOwn, vTone;
	flat varying vec2 vFlow, vDeep;
	${coverGLSL}
	${spectrumGLSL}
	${lineGLSL}
	vec2 S;
	// always worked out from the same end, whoever asks: two lines at a corner get the very same numbers, bit for bit
	float along(vec2 p, vec2 a, vec2 b, out float h) {
		bool swap = a.x > b.x || (a.x == b.x && a.y > b.y);
		if (swap) {
			vec2 c = a;
			a = b;
			b = c;
		}
		vec2 e = b - a;
		float l = dot(e, e);
		h = l > 1e-6 ? clamp(dot(p - a, e) / l, 0.0, 1.0) : 0.0;
		float d = h <= 0.0 ? distance(p, a) : h >= 1.0 ? distance(p, b) : distance(p, a + h * e);
		if (swap) h = 1.0 - h;
		return d;
	}
	// Who draws this pixel? The nearest line, and at a corner of equals the one that comes first. Along the seam, a hundredth of
	// a pixel wide, two lines share it, and their shares add up to one: no gap, no spark. (first: how many of the neighbours
	// come before this line; -1 at an open end)
	float others(vec2 at, vec2 to[${NEIGHBOURS}], float first, float d) {
		if (first < -0.5) return 0.0;
		float z, all = 0.0;
		for (int i = 0; i < ${NEIGHBOURS}; i++) {
			if (distance(to[i], at) < 1e-3) continue;
			float rank = float(i) < first - 0.5 ? float(i) : float(i) + 1.0;
			all += exp(min(60.0, (d - along(S, at, to[i], z) + 0.012 * (first - rank)) / 0.0015));
		}
		return all;
	}
	void main() {
		S = gl_FragCoord.xy * uSize / uPixels;
		float h;
		float d = along(S, vAB.xy, vAB.zw, h);
		if (d > uHalo * uScale) discard;
		vec2 there[${NEIGHBOURS}];
		${names('n').map((n, i) => `there[${i}] = ${n}.xy;`).join(' ')}
		float share = 1.0 + others(vAB.xy, there, vOwn.x, d);
		${names('n').map((n, i) => `there[${i}] = ${n}.zw;`).join(' ')}
		share += others(vAB.zw, there, vOwn.y, d);
		if (share > 400.0) discard;
		// how far along the line in space, not on the screen
		float v = (h / vDeep.y) / ((1.0 - h) / vDeep.x + h / vDeep.y);
		float y = mix(vFlow.x, vFlow.y, v);
		float w = 0.5 + 0.5 * cos(6.2831853 * (y * uWaves - uTime * uSpeed));
		w *= w;
		float own = vTone.a, X = d / uScale;
		float I = 0.74 + mix(0.34, 0.20, own) * w;
		float ends = uSoft > 0.0 ? smoothstep(0.0, uSoft, v) * smoothstep(0.0, uSoft, 1.0 - v) : 1.0;
		vec3 c = mix(spectrum(uHue + y * uFlow - uTime * 0.045 * step(1e-5, uSpeed)), vTone.rgb, own);
		// (never thinner than the finest line a screen can show)
		gl_FragColor = line(X, 1.0, X, uSize.x / uPixels.x / uScale, max(uWidth, 0.55 / uScale), uHalo, c, w * mix(1.0, 0.45, own), 0.0, I, ends * vOwn.z * uStrength);
		gl_FragColor.a /= share;
	}
`;

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Wire {
	mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
	u: Record<string, THREE.IUniform>;
	/** its corners */
	P: THREE.Vector3[];
	/** for every line: how strong it is, and the part of it that is drawn; see set() */
	k: Float32Array;
	from: Float32Array;
	to: Float32Array;
	private ends: THREE.InstancedBufferAttribute[];
	private own: THREE.InstancedBufferAttribute;
	private tone: THREE.InstancedBufferAttribute;
	private flow: THREE.InstancedBufferAttribute;

	constructor(
		corners: THREE.Vector3[],
		/** the lines, each from one corner to another */
		public E: [number, number][],
		o: WireOptions = {}
	) {
		const n = E.length;
		this.P = corners.map((p) => p.clone());
		const g = new THREE.InstancedBufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], 3));
		g.setIndex([0, 1, 2, 2, 1, 3]);
		g.instanceCount = n;
		const put = (name: string, size: number) => {
			const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size);
			a.setUsage(THREE.DynamicDrawUsage);
			g.setAttribute(name, a);
			return a;
		};
		this.ends = ['iA', 'iB', ...names('a'), ...names('b')].map((s) => put(s, 3));
		this.own = put('iOwn', 4);
		this.tone = put('iTone', 4);
		this.flow = put('iFlow', 2);
		this.k = new Float32Array(n).fill(1);
		this.from = new Float32Array(n);
		this.to = new Float32Array(n).fill(1);
		E.forEach((_, i) => this.paint(i, (Array.isArray(o.tone) ? o.tone[i] : o.tone) ?? null));
		this.u = {
			uSize: { value: new THREE.Vector2(1, 1) },
			uPixels: { value: new THREE.Vector2(1, 1) },
			uScale: { value: 1 },
			uHalo: { value: o.halo ?? 11 },
			uWidth: { value: o.width ?? 1.3 },
			uTime: { value: 0 }, // (Scene3D lets it run while the scene moves)
			uStrength: { value: 1 },
			uHue: { value: o.hue ?? 0 },
			uSpeed: { value: calm() ? 0 : (o.speed ?? 0.16) },
			uFlow: { value: o.flow ?? 0.13 },
			uWaves: { value: o.waves ?? 0.22 },
			uSoft: { value: o.soft ?? 0 },
			uLift: { value: o.lift ?? 0 }
		};
		this.mesh = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				uniforms: this.u,
				defines: dayDefine(),
				vertexShader: vertex,
				fragmentShader: fragment,
				transparent: true,
				depthWrite: false,
				depthTest: !o.onGlass,
				side: THREE.DoubleSide
			})
		);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = o.order ?? 5;
		this.mesh.onBeforeRender = (renderer, _scene, _camera, _geometry, material) => {
			const size = this.u.uSize.value as THREE.Vector2;
			const pixels = this.u.uPixels.value as THREE.Vector2;
			const [w, h, p] = [size.x, size.y, pixels.x];
			renderer.getSize(size);
			renderer.getDrawingBufferSize(pixels);
			if (w === size.x && h === size.y && p === pixels.x) return;
			this.u.uScale.value = clamp(size.x / 1250, 0.5, 0.75);
			(material as THREE.ShaderMaterial).uniformsNeedUpdate = true;
		};
		this.set();
	}
	/** Give line i a colour of its own; null: it takes part in the gradient. */
	paint(i: number, c: Tone | null) {
		const q = c === null ? null : shaderColor(c);
		this.tone.setXYZW(i, q?.r ?? 0, q?.g ?? 0, q?.b ?? 0, q ? 1 : 0);
		this.tone.needsUpdate = true;
		return this;
	}
	/** The places of the corners, all at once. Call it (with or without them) after k, from or to have been changed. */
	set(corners?: THREE.Vector3[]) {
		corners?.forEach((p, i) => this.P[i].copy(p));
		const { E, P, k, from, to, ends, own, flow } = this;
		const there = E.map(([a, b], i) => k[i] > 0.002 && to[i] > from[i] && P[a].distanceToSquared(P[b]) > 1e-12);
		// which lines really reach each corner
		const at: number[][] = P.map(() => []);
		E.forEach(([a, b], i) => {
			if (!there[i]) return;
			if (from[i] <= 0) at[a].push(i);
			if (to[i] >= 1) at[b].push(i);
		});
		const place = (p: THREE.Vector3) => p.x * 0.83 + p.y * 0.61 + p.z * 0.47;
		const [p, q] = [new THREE.Vector3(), new THREE.Vector3()];
		E.forEach(([a, b], i) => {
			p.copy(P[a]).lerp(P[b], from[i]);
			q.copy(P[a]).lerp(P[b], to[i]);
			ends[0].setXYZ(i, p.x, p.y, p.z);
			ends[1].setXYZ(i, q.x, q.y, q.z);
			flow.setXY(i, place(p), place(q));
			const side = (corner: number, whole: boolean, here: THREE.Vector3, first: number) => {
				const others = whole ? at[corner].filter((j) => j !== i) : [];
				for (let n = 0; n < NEIGHBOURS; n++) {
					const j = others[n];
					const z = j === undefined ? here : P[E[j][0] === corner ? E[j][1] : E[j][0]];
					ends[first + n].setXYZ(i, z.x, z.y, z.z);
				}
				// (how many of them come before this line)
				return others.length ? others.slice(0, NEIGHBOURS).filter((j) => j < i).length : -1;
			};
			own.setXYZW(i, side(a, from[i] <= 0, p, 2), side(b, to[i] >= 1, q, 2 + NEIGHBOURS), there[i] ? k[i] : 0, 0);
		});
		for (const x of [...ends, own, flow]) x.needsUpdate = true;
		return this;
	}
	private lengths() {
		return this.E.map(([a, b]) => this.P[a].distanceTo(this.P[b]));
	}
	/** The lines are one path: draw it at an even pace along its whole length, up to `to` (and from `from` on). */
	trace(to = 1, strength = 1, from = 0) {
		const L = this.lengths();
		const all = L.reduce((x, y) => x + y, 0) || 1;
		let q = 0;
		L.forEach((l, i) => {
			const w = l / all || 1e-9;
			this.from[i] = clamp((from - q) / w);
			this.to[i] = clamp((to - q) / w);
			q += w;
		});
		this.set();
		return this.fade(to > from + 1e-5 ? strength : 0);
	}
	/** The place at the fraction g of the whole length of the path. */
	spot(g: number, out = new THREE.Vector3()) {
		const L = this.lengths();
		let q = clamp(g) * L.reduce((x, y) => x + y, 0);
		for (let i = 0; i < L.length; i++) {
			if (q <= L[i] || i === L.length - 1) return out.copy(this.P[this.E[i][0]]).lerp(this.P[this.E[i][1]], L[i] ? Math.min(1, q / L[i]) : 0);
			q -= L[i];
		}
		return out;
	}
	/** Its lines are drawn one after the other in the order given, and overlap by `overlap`; g goes from 0 to 1. */
	draw(g: number, overlap = 0) {
		const n = this.E.length;
		const one = 1 / (1 + (n - 1) * (1 - overlap));
		for (let i = 0; i < n; i++) this.to[i] = clamp((g - i * one * (1 - overlap)) / one);
		return this.set();
	}
	/** How strong the whole figure is. */
	fade(k: number) {
		this.u.uStrength.value = k;
		this.mesh.visible = k > 0.002;
		return this;
	}
}

/** A line through given places, with true corners; closed: it comes back to the first one. */
export const chain = (P: THREE.Vector3[], closed = false, o: WireOptions = {}) =>
	new Wire(
		P,
		P.slice(closed ? 0 : 1).map((_, i): [number, number] => (closed ? [i, (i + 1) % P.length] : [i, i + 1])),
		o
	);

/** The twelve edges of a box from corner a to corner b. */
export function boxWire(a: THREE.Vector3, b: THREE.Vector3, o: WireOptions = {}) {
	const P = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z));
	const E: [number, number][] = [];
	for (let i = 0; i < 8; i++) for (const q of [1, 2, 4]) if (!(i & q)) E.push([i, i | q]);
	return new Wire(P, E, o);
}

/** Many lines that need not meet: a grid, whose lines all run the whole way. */
export const lattice = (L: [THREE.Vector3, THREE.Vector3][], o: WireOptions = {}) =>
	new Wire(
		L.flat(),
		L.map((_, i): [number, number] => [2 * i, 2 * i + 1]),
		o
	);
