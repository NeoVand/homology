// The pond at night from the sixth film, made light enough for a page: dark water with the moon in it, a path of gravel round it, reeds, a
// rowing boat with somebody in it who holds a lamp, and somebody who walks with a lantern. By day it is a pond by day. No mirror and no second
// pass: what shines in the water is worked out where it is seen. The ground is flat (y = 0); the point (x, y) of the map lies at (x, 0, -y).
import * as THREE from 'three';
import { dayDefine, glowBlending } from './materials';
import { TAU, lerp } from './motion';
import { theme } from '$lib/theme';

/** the edge of the water, and the outer edge of the path round it */
export const SHORE = 3.05;
export const EDGE = 3.6;
/** how large the people and the boats are (the boat is 1.62 long before that) */
const SIZE = 0.8;

const rnd = (i: number, k = 0) => {
	const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
	return x - Math.floor(x);
};
type V3 = [number, number, number];
type Uniforms = Record<string, THREE.IUniform>;

const LIB = /* glsl */ `
	#ifdef DAY
	#define T(n, d) (d)
	#else
	#define T(n, d) (n)
	#endif
	uniform float uTime;
	uniform vec4 uLa[3];
	float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
	float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
	float fb(vec2 p) { return 0.55 * vn(p) + 0.29 * vn(p * 2.03 + 7.1) + 0.16 * vn(p * 4.1 + 3.3); }
	// the light of the moon, of three lamps, and a cool rim; by day the light of a clear morning
	vec3 lit(vec3 b, vec3 n, vec3 P, float gloss, float shine) {
		vec3 v = normalize(cameraPosition - P);
		if (dot(n, v) < 0.0) n = -n;
		#ifdef DAY
		float d = 0.5 + 0.5 * dot(n, normalize(vec3(-0.5, 0.75, 0.42)));
		vec3 h = normalize(normalize(vec3(-0.5, 0.75, 0.42)) + v);
		return b * mix(vec3(0.60, 0.66, 0.82), vec3(1.06, 1.04, 1.0), d * d) + 0.35 * shine * pow(max(dot(n, h), 0.0), gloss);
		#else
		vec3 m = normalize(vec3(-0.55, 0.72, 0.22)), h = normalize(m + v);
		vec3 c = b * (vec3(0.34, 0.42, 0.70) * (0.65 + 0.35 * n.y) + vec3(0.62, 0.78, 1.18) * max(dot(n, m), 0.0));
		c += vec3(0.60, 0.75, 1.0) * pow(max(dot(n, h), 0.0), gloss) * 0.4 * shine;
		for (int i = 0; i < 3; i++) {
			vec3 l = uLa[i].xyz - P;
			float q = dot(l, l), a = uLa[i].w / (1.0 + 6.0 * q);
			l /= sqrt(q);
			c += b * vec3(3.1, 1.75, 0.72) * a * (0.22 + 0.78 * max(dot(n, l), 0.0));
			c += vec3(1.0, 0.62, 0.28) * a * 0.5 * shine * pow(max(dot(n, normalize(l + v)), 0.0), gloss);
		}
		c += vec3(0.30, 0.42, 0.80) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.20;
		return 1.0 - exp(-1.3 * c);
		#endif
	}
`;
const VERTEX = /* glsl */ `
	varying vec3 vP, vN;
	varying vec2 vU;
	void main() {
		vec4 w = modelMatrix * vec4(position, 1.0);
		vP = w.xyz;
		vN = mat3(modelMatrix) * normal;
		vU = uv;
		gl_Position = projectionMatrix * viewMatrix * w;
	}
`;

/** A thing that is lit: `body` says what colour \`b\` it has (T(by night, by day)), and may change the normal \`n\`. */
function stuff(u: Uniforms, body: string, o: { gloss?: number; shine?: number; late?: boolean } = {}) {
	return new THREE.ShaderMaterial({
		uniforms: u,
		defines: dayDefine(),
		side: THREE.DoubleSide,
		// (what is drawn late stands on top of the lines on the water)
		transparent: !!o.late,
		vertexShader: VERTEX,
		fragmentShader: `${LIB} varying vec3 vP, vN; varying vec2 vU; void main() { vec3 n = normalize(vN), b; ${body} gl_FragColor = vec4(lit(b, n, vP, ${(o.gloss ?? 24).toFixed(1)}, ${(o.shine ?? 0.4).toFixed(2)}), 1.0); }`
	});
}

/** A round thing along a line of points, as thick as said at each of them. */
function limb(P: V3[], r: number[], n = 26, m = 10) {
	const curve = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)));
	const g = new THREE.TubeGeometry(curve, n, 1, m);
	const [p, c] = [g.attributes.position, new THREE.Vector3()];
	for (let i = 0; i <= n; i++) {
		const s = (i / n) * (r.length - 1);
		const a = Math.min(r.length - 2, Math.floor(s));
		curve.getPointAt(i / n, c);
		for (let j = 0; j <= m; j++) {
			const q = i * (m + 1) + j;
			const k = lerp(r[a], r[a + 1], s - a);
			p.setXYZ(q, c.x + (p.getX(q) - c.x) * k, c.y + (p.getY(q) - c.y) * k, c.z + (p.getZ(q) - c.z) * k);
		}
	}
	return g;
}
const lathe = (P: [number, number][], n = 32) => new THREE.LatheGeometry(new THREE.SplineCurve(P.map((p) => new THREE.Vector2(...p))).getPoints(24), n);
const ball = (r: number, x = 0, y = 0, z = 0, sy = 1) => new THREE.SphereGeometry(r, 24, 16).scale(1, sy, 1).translate(x, y, z);
/** A sheet through the points f(s, q), with s and q from 0 to 1. */
function sheet(ns: number, nq: number, f: (s: number, q: number) => V3) {
	const [P, U, I]: number[][] = [[], [], []];
	for (let i = 0; i <= ns; i++)
		for (let j = 0; j <= nq; j++) {
			P.push(...f(i / ns, j / nq));
			U.push(i / ns, j / nq);
			if (i < ns && j < nq) {
				const a = i * (nq + 1) + j;
				I.push(a, a + 1, a + nq + 1, a + 1, a + nq + 2, a + nq + 1);
			}
		}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
	g.setIndex(I);
	g.computeVertexNormals();
	return g;
}
const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, order = 0) => {
	const x = new THREE.Mesh(geo, m);
	x.renderOrder = order;
	g.add(x);
	return x;
};

// ── the rowing boat, and who keeps the lamp ────────────────────────────────

// the lines of the hull, as in the film: s runs from the stern (0) to the bow (1)
const LENGTH = 1.62;
const beam = (s: number) => 0.305 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s < 0.42 ? (0.42 - s) / 0.62 : (s - 0.42) / 0.58), 2.3)), 0.9) + 0.004;
const rail = (s: number) => 0.19 + 0.115 * Math.pow(Math.max(0, (s - 0.35) / 0.65), 2) + 0.055 * Math.pow(Math.max(0, (0.35 - s) / 0.35), 2);
const keel = (s: number) => -0.105 + 0.2 * Math.pow(Math.max(0, (s - 0.6) / 0.4), 2.6) + 0.05 * Math.pow(Math.max(0, (0.2 - s) / 0.2), 2);
const X = (s: number) => (s - 0.46) * LENGTH;

export class Boat {
	g = new THREE.Group();
	/** where the lamp is, in the boat's own coordinates */
	static LAMP: V3 = [X(0.4) + 0.25, 0.4, 0.05];
	constructor(u: Uniforms) {
		const g = this.g;
		const plank = (a: string, d: string, q: string) =>
			`float l = ${q}, f = fract(l), grain = fb(vec2(vU.x * 9.0, l * 7.0)); b = T(${a}, ${d}) * (0.72 + 0.5 * grain) * (0.62 + 0.38 * smoothstep(0.0, 0.10, f) * smoothstep(1.0, 0.94, f)) * (0.88 + 0.2 * h1(vec2(floor(l), 3.0)));`;
		const [outer, inner] = [
			stuff(u, plank('vec3(.30, .19, .115)', 'vec3(.62, .43, .27)', 'vU.y * 6.0'), { gloss: 30 }),
			stuff(u, plank('vec3(.36, .235, .145)', 'vec3(.80, .60, .40)', 'vU.y * 6.0'), { gloss: 20, shine: 0.2 })
		];
		const [wood, pale] = [stuff(u, `b = T(vec3(.44, .29, .175), vec3(.72, .51, .33)) * (0.8 + 0.35 * fb(vU * vec2(7.0, 26.0)));`), stuff(u, plank('vec3(.38, .25, .155)', 'vec3(.84, .65, .45)', 'vU.y * 5.0'), { shine: 0.2 })];
		const skin = (z: number, inside: number) =>
			sheet(44, 14, (s, q) => {
				const a = (q * Math.PI) / 2;
				const [b, top, low] = [Math.max(0.003, beam(s) - inside), rail(s) - 0.004, keel(s) + inside];
				const y = low + (top - low) * (1 - Math.pow(Math.cos(a), 0.92));
				return [X(s) + 0.12 * (y - 0.1) * Math.max(0, (s - 0.7) / 0.3), y, z * b * Math.pow(Math.sin(a), 0.62)];
			});
		for (const z of [-1, 1]) {
			add(g, skin(z, 0), outer);
			add(g, skin(z, 0.022), inner);
			add(g, limb(Array.from({ length: 16 }, (_, i) => [X(i / 15), rail(i / 15), z * beam(i / 15)]), [0.018, 0.018, 0.018, 0.015], 48, 8), wood);
			// the oars, shipped along the sides
			const oar = new THREE.Group();
			oar.position.set(X(0.6), 0.165, z * 0.115);
			oar.rotation.y = z * 0.09;
			add(oar, limb([[-0.5, 0, 0], [0.3, 0, 0]], [0.012, 0.012], 2, 8), wood);
			add(oar, new THREE.SphereGeometry(1, 20, 10).scale(0.14, 0.009, 0.042).translate(0.41, 0, 0), wood);
			g.add(oar);
		}
		// the stern board, the stem, the floor and the seats
		add(g, sheet(1, 20, (s, q) => { const a = (q - 0.5) * Math.PI, z = beam(0.004) * Math.sign(a) * Math.pow(Math.abs(Math.sin(a)), 0.62), y = keel(0) + (rail(0) - keel(0)) * (1 - Math.pow(Math.max(0, Math.cos(a)), 0.92)); return [X(0) + 0.003, lerp(rail(0), y, s), z]; }), wood);
		add(g, limb([[X(1) + 0.05, 0.325, 0], [X(1) + 0.016, 0.2, 0], [X(0.97), 0.1, 0]], [0.021, 0.018, 0.012], 14, 10), wood);
		add(g, new THREE.PlaneGeometry(LENGTH * 0.6, 0.4).rotateX(-Math.PI / 2).translate(X(0.43), -0.024, 0), pale);
		for (const [s, d] of [[0.13, 0.13], [0.4, 0.12], [0.7, 0.11]]) add(g, new THREE.BoxGeometry(d, 0.024, 2 * beam(s) - 0.02).translate(X(s), 0.125, 0), wood);
		// the one with the lamp sits on the middle seat and looks to the bow
		const p = new THREE.Group();
		p.position.set(X(0.4), 0.125, 0);
		g.add(p);
		const [coat, dark, face] = [stuff(u, `b = T(vec3(.17, .25, .46), vec3(.30, .41, .70));`, { gloss: 12, shine: 0.15 }), stuff(u, `b = T(vec3(.10, .13, .23), vec3(.24, .29, .44));`, { gloss: 12, shine: 0.15 }), stuff(u, `b = T(vec3(.62, .43, .33), vec3(.93, .73, .60));`, { gloss: 14, shine: 0.15 })];
		add(p, lathe([[0, 0], [0.108, 0.01], [0.112, 0.1], [0.1, 0.2], [0.062, 0.285], [0, 0.31]]).scale(0.92, 1, 1.22), coat);
		for (const z of [-1, 1]) add(p, limb([[0, 0.03, z * 0.05], [0.12, 0.055, z * 0.066], [0.2, 0.01, z * 0.07], [0.21, -0.12, z * 0.068]], [0.052, 0.048, 0.038, 0.034], 18), dark);
		add(p, limb([[-0.01, 0.24, 0.1], [0.05, 0.16, 0.14], [0.12, 0.11, 0.09]], [0.038, 0.034, 0.03], 14), coat);
		add(p, limb([[-0.01, 0.245, -0.09], [0.09, 0.24, -0.05], [0.2, 0.265, 0.03]], [0.038, 0.034, 0.03], 14), coat);
		add(p, ball(0.052, 0.005, 0.355, 0, 1.12), face);
		add(p, ball(0.062, -0.004, 0.392, 0, 0.55), dark);
		add(p, new THREE.SphereGeometry(1, 20, 8).scale(0.04, 0.007, 0.042).translate(0.062, 0.385, 0), dark);
		add(p, new THREE.BoxGeometry(0.06, 0.075, 0.055).translate(Boat.LAMP[0] - X(0.4) - 0.02, 0.27, 0.05), stuff(u, `b = T(vec3(.62, .42, .17), vec3(.80, .60, .28));`, { gloss: 40, shine: 1 }));
		g.scale.setScalar(SIZE);
	}
}

/** The one who walks: a coat, a hat, and a lantern held out in front. It looks along +x. */
export class Walker {
	g = new THREE.Group();
	private body = new THREE.Group();
	private swing = new THREE.Group();
	static HAND: V3 = [0.17, 0.33, 0.07];
	constructor(u: Uniforms, order: number) {
		const o = (gloss: number, shine: number) => ({ gloss, shine, late: true });
		const [coat, hat, face, brass] = [
			stuff(u, `b = T(vec3(.30, .41, .72), vec3(.33, .45, .76)) * (0.9 + 0.12 * sin(atan(n.z, n.x) * 9.0));`, o(12, 0.2)),
			stuff(u, `b = T(vec3(.19, .25, .46), vec3(.22, .28, .46));`, o(14, 0.4)),
			stuff(u, `b = T(vec3(.66, .46, .35), vec3(.93, .73, .60));`, o(14, 0.1)),
			stuff(u, `b = T(vec3(.75, .50, .20), vec3(.80, .60, .28));`, o(40, 1))
		];
		const b = this.body;
		add(b, lathe([[0, 0.012], [0.12, 0.012], [0.128, 0.05], [0.1, 0.2], [0.085, 0.33], [0.05, 0.42], [0, 0.435]]), coat, order);
		add(b, ball(0.056, 0.006, 0.475, 0, 1.12), face, order);
		add(b, lathe([[0, 0.505], [0.06, 0.508], [0.112, 0.512], [0.114, 0.518], [0.07, 0.524], [0.058, 0.55], [0.04, 0.585], [0, 0.592]]), hat, order);
		add(b, limb([[0, 0.36, 0.07], [0.08, 0.34, 0.1], [0.165, 0.385, 0.072]], [0.034, 0.03, 0.022], 14), coat, order);
		add(this.swing, new THREE.CylinderGeometry(0.026, 0.032, 0.012, 16).translate(0, -0.085, 0), brass, order);
		add(this.swing, new THREE.ConeGeometry(0.034, 0.028, 16).translate(0, -0.012, 0), brass, order);
		this.swing.position.set(0.17, 0.38, 0.07);
		b.add(this.swing);
		this.g.add(b);
		this.g.scale.setScalar(SIZE * 1.12);
	}
	/** `steps` is how far it has walked: it sways a little with every step */
	at(steps: number, go: number) {
		this.body.position.y = 0.012 * go * Math.abs(Math.sin(steps));
		this.body.rotation.x = 0.05 * go * Math.sin(steps);
		this.swing.rotation.z = 0.16 * go * Math.sin(steps + 0.7);
	}
}

/** A mitten that somebody has lost, a sixth as long as the walker is tall. */
export function mitten(u: Uniforms, order: number) {
	const s = new THREE.Shape();
	s.moveTo(-0.075, -0.05);
	s.lineTo(-0.012, -0.056);
	s.bezierCurveTo(0.0, -0.075, 0.018, -0.1, 0.04, -0.098);
	s.bezierCurveTo(0.066, -0.094, 0.056, -0.066, 0.038, -0.044);
	s.bezierCurveTo(0.09, -0.05, 0.13, -0.032, 0.13, 0.006);
	s.bezierCurveTo(0.13, 0.05, 0.08, 0.058, 0.03, 0.058);
	s.lineTo(-0.075, 0.05);
	s.closePath();
	const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 4, curveSegments: 14 }).rotateX(-Math.PI / 2).scale(0.42, 0.42, 0.42);
	return add(new THREE.Group(), g, stuff(u, `b = mix(T(vec3(.92, .30, .44), vec3(.88, .34, .48)), T(vec3(.95, .86, .80), vec3(1., .95, .90)), step(vU.x, -0.022));`, { gloss: 10, shine: 0.2, late: true }), order).parent as THREE.Group;
}

// ── the water, the path round it, the reeds ────────────────────────────────

const WATER = /* glsl */ `
	uniform vec4 uBt[2], uWk;
	uniform vec3 uMo;
	varying vec3 vP, vN;
	varying vec2 vU;
	// small waves from many sides (from the film, with fewer of them)
	vec2 waves(vec2 p) {
		vec2 g = vec2(0.0);
		float f = 2.7, w = 0.030, sp = 0.9;
		for (int i = 0; i < 9; i++) {
			float r = h1(vec2(float(i), 7.3)), a = 0.35 + (r - 0.5) * 4.4;
			vec2 d = vec2(cos(a), sin(a));
			float ph = dot(d, p) * f + uTime * sp + r * 40.0, fw = fwidth(dot(d, vP.xz) * f), e = exp(sin(ph) - 1.0), q = e * cos(ph);
			g += d * q * w * exp(-fw * fw * 0.3);
			p -= d * q * 0.08 / f;
			f *= 1.36; w *= 0.93; sp *= 1.14;
		}
		return g;
	}
	void main() {
		vec2 p = vP.xz;
		vec3 v = normalize(cameraPosition - vP);
		vec2 G = waves(p) * (0.45 + 0.75 * fb(p * 0.55 + uTime * 0.04));
		// rings round the boats, and round the feet of the one who wades
		for (int i = 0; i < 2; i++) {
			vec2 e = p - uBt[i].xy;
			float r = length(e);
			G += e / max(r, 1e-3) * cos(r * 19.0 - uTime * 2.3) * exp(-max(r - 0.45, 0.0) * 1.25) * smoothstep(0.12, 0.5, r) * 0.05 * uBt[i].w;
		}
		vec2 e = p - uWk.xy;
		float r = length(e);
		G += e / max(r, 1e-3) * cos(r * 34.0 - uTime * 4.2) * exp(-r * 4.6) * 0.16 * uWk.w;
		float ed = ${SHORE.toFixed(2)} - length(p);
		G *= 0.3 + 0.7 * smoothstep(0.0, 0.35, ed);
		// the shade under a boat
		float shade = 1.0;
		for (int i = 0; i < 2; i++) {
			float c = cos(uBt[i].z), s = sin(uBt[i].z);
			vec2 q = p - uBt[i].xy, o = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
			shade *= 1.0 - 0.55 * uBt[i].w * exp(-3.4 * max(length(o / vec2(0.66, 0.27)) - 0.9, 0.0));
		}
		vec3 h = normalize(normalize(uMo) + v);
		vec2 t = vec2(h.x, h.z) / h.y;
		#ifdef DAY
		vec3 c = mix(vec3(0.655, 0.815, 0.895), vec3(0.775, 0.890, 0.935), 0.5 + 0.5 * fb(p * 0.5 + 3.0));
		float w = dot(G, vec2(0.55, 0.83));
		c += vec3(1.0) * clamp(w * 4.6, -0.07, 0.17);
		c += vec3(0.24) * exp(-dot(t + G * 0.35, t + G * 0.35) / 0.0011);
		c = mix(c, vec3(0.50, 0.70, 0.80), 0.55 * exp(-max(ed, 0.0) / 0.10));
		c *= mix(1.0, shade, 0.5);
		#else
		float nv = clamp(dot(normalize(vec3(-G.x, 1.0, -G.y)), v), 0.02, 1.0), F = clamp((0.03 + 0.97 * pow(1.0 - nv, 4.2)) * 2.4 + 0.07, 0.0, 0.9);
		vec3 deep = vec3(0.016, 0.034, 0.086) + vec3(0.020, 0.044, 0.096) * nv;
		vec3 c = mix(deep, vec3(0.085, 0.125, 0.260), F) + vec3(0.16, 0.24, 0.46) * dot(G, vec2(-0.5, 0.86)) * 0.75;
		c *= shade;
		// the moon: a disc that the water bends a little, and a shimmer round it
		vec2 m = t + G * 0.020;
		c += vec3(0.86, 0.90, 0.96) * (1.0 - smoothstep(0.0056, 0.0072, length(m))) * (0.62 + 0.30 * fb(m * 520.0 + 5.0));
		c += vec3(0.20, 0.30, 0.56) * exp(-dot(t, t) / 0.0016) * 0.30;
		vec2 g2 = t * vec2(1.0, 0.62) + G * 0.44;
		c += vec3(0.62, 0.76, 1.0) * exp(-dot(g2, g2) / 0.00030) * 0.20;
		// the lamps
		for (int i = 0; i < 3; i++) {
			vec3 l = uLa[i].xyz - vP;
			float ld = length(l);
			vec3 k = normalize(l / ld + v);
			vec2 q = (k.xz / k.y + G) * vec2(1.0, 0.72);
			c += vec3(1.0, 0.64, 0.27) * uLa[i].w * (0.42 * exp(-dot(q, q) / 0.0060) + 0.10 * exp(-dot(q, q) / 0.040) + 0.085 / (1.0 + ld * ld * 3.4));
		}
		c *= 0.45 + 0.55 * smoothstep(0.0, 0.18, ed);
		#endif
		c += (h1(gl_FragCoord.xy) - 0.5) / 255.0;
		gl_FragColor = vec4(c, 1.0);
	}
`;

const GROUND = /* glsl */ `
	varying vec3 vP, vN;
	varying vec2 vU;
	void main() {
		vec2 p = vP.xz, q = p * 21.0, ip = floor(q), fp = fract(q), id = vec2(0.0), of = vec2(0.0);
		float r = length(p), d1 = 9.0, d2 = 9.0;
		// round stones, as far as they can be told apart
		for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
			vec2 c = vec2(float(i), float(j)), e = c + 0.15 + 0.7 * vec2(h1(ip + c), h1(ip + c + 17.7)) - fp;
			float d = dot(e, e);
			if (d < d1) { d2 = d1; d1 = d; id = ip + c; of = e; } else if (d < d2) d2 = d;
		}
		float gap = sqrt(d2) - sqrt(d1), fine = clamp(1.7 - length(fwidth(q)) * 1.3, 0.0, 1.0), stone = smoothstep(0.02, 0.24, gap), tone = h1(id + 3.3);
		float path = 1.0 - smoothstep(${EDGE.toFixed(2)} - 0.02, ${EDGE.toFixed(2)} + 0.02, r);
		vec3 n = normalize(vec3(-of.x * 1.1 * fine, 1.0, -of.y * 1.1 * fine));
		vec3 gravel = T(mix(vec3(.17, .175, .225), vec3(.33, .32, .36), tone), mix(vec3(.80, .77, .72), vec3(.97, .95, .91), tone)) * mix(0.82, mix(T(0.40, 0.74), 1.0, stone), fine);
		float blade = fb(p * 9.0) * 0.6 + fb(p * 31.0) * 0.6;
		vec3 grass = T(mix(vec3(.030, .085, .090), vec3(.095, .190, .175), blade), mix(vec3(.66, .78, .62), vec3(.86, .92, .79), blade));
		vec3 c = lit(mix(grass, gravel, path), n, vP, 16.0, 0.25 * path);
		// two thin edges of brass
		float pw = fwidth(r), w = max(0.010, 0.8 * pw);
		float e = exp(-pow((r - ${(SHORE + 0.015).toFixed(3)}) / w, 2.0)) + 0.8 * exp(-pow((r - ${EDGE.toFixed(3)}) / w, 2.0));
		c = mix(c, T(vec3(.62, .45, .22), vec3(.72, .55, .28)), clamp(0.75 * e, 0.0, 1.0));
		// the grass goes out into the night (or into the paper)
		float a = 1.0 - smoothstep(0.0, 0.52, r - ${EDGE.toFixed(2)} - 0.03 + 0.16 * (blade - 0.6));
		gl_FragColor = vec4(c, r < ${EDGE.toFixed(2)} ? 1.0 : a * a);
	}
`;

/** Reeds, in tufts along the shore: [angle, how high]. */
function reeds(u: Uniforms, where: [number, number][]) {
	const [P, N, U, I]: number[][] = [[], [], [], []];
	const heads = new THREE.Group();
	const brown = stuff(u, `b = T(vec3(.34, .23, .13), vec3(.56, .38, .24));`, { shine: 0.1 });
	where.forEach(([at, tall], j) => {
		const [cx, cz] = [Math.cos(at) * (SHORE - 0.1), -Math.sin(at) * (SHORE - 0.1)];
		for (let i = 0; i < 17; i++) {
			const [a, r, b] = [TAU * rnd(i, j), 0.12 * Math.sqrt(rnd(i, j + 20)), TAU * rnd(i, j + 80)];
			// (along the shore the tuft is wider than across it)
			const [x, z] = [cx + 2.1 * r * Math.cos(a) * Math.sin(at) + r * Math.sin(a) * Math.cos(at), cz + 2.1 * r * Math.cos(a) * Math.cos(at) - r * Math.sin(a) * Math.sin(at)];
			const h = tall * (0.3 + 0.42 * rnd(i, j + 40));
			const lean = tall * (0.08 + 0.2 * rnd(i, j + 60));
			const [cb, sb, k] = [Math.cos(b), Math.sin(b), P.length / 3];
			for (let s = 0; s <= 8; s++) {
				const q = s / 8;
				const w = 0.0115 * (1 - q ** 2.2) + 0.0012;
				for (const e of [-1, 1]) {
					P.push(x + cb * lean * q * q - sb * w * e, h * (q - 0.12 * q ** 3), z + sb * lean * q * q + cb * w * e);
					N.push(-cb * 0.4 - sb * e * 0.4, 0.55, -sb * 0.4 + cb * e * 0.4);
					U.push(q, rnd(i, j + 7));
				}
				if (s < 8) I.push(k + 2 * s, k + 2 * s + 1, k + 2 * s + 2, k + 2 * s + 1, k + 2 * s + 3, k + 2 * s + 2);
			}
			if (i % 6 === 1) add(heads, limb([[x + cb * lean * 0.7, h * 0.8, z + sb * lean * 0.7], [x + cb * lean * 0.86, h * 0.92, z + sb * lean * 0.86], [x + cb * lean, h * 1.06, z + sb * lean]], [0.009, 0.019, 0.005], 8, 8), brown);
		}
	});
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
	g.setIndex(I);
	add(heads, g, stuff(u, `b = mix(T(vec3(.055, .125, .110), vec3(.42, .56, .36)), T(vec3(.22, .29, .19), vec3(.72, .78, .50)), vU.x * 0.7 + 0.3 * vU.y);`, { shine: 0.2 }));
	return heads;
}

/** A beam of light that lies flat over the water, narrow at the lamp. It reaches 1 along +x; scale it along x with `reach`. */
export class Beam {
	mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
	constructor(u: Uniforms, order: number) {
		const own = { ...u, uK: { value: 1 }, uLen: { value: 1 } };
		this.mesh = new THREE.Mesh(
			new THREE.PlaneGeometry(1, 1, 30, 1).translate(0.5, 0, 0).rotateX(-Math.PI / 2),
			new THREE.ShaderMaterial({
				uniforms: own,
				defines: dayDefine(),
				transparent: true,
				depthWrite: false,
				depthTest: false,
				side: THREE.DoubleSide,
				blending: glowBlending(),
				vertexShader: `uniform float uLen; varying vec2 q; void main() { q = vec2(position.x, 2.0 * position.z); float w = mix(0.035, 0.42, position.x) * (0.35 + 0.22 * uLen); gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * uLen, 0.0, 2.0 * position.z * w, 1.0); }`,
				fragmentShader: `${LIB} uniform float uK, uLen; varying vec2 q; void main() { float x = q.x, y = q.y, a = exp(-y * y * 3.4) * (1.0 - smoothstep(0.55, 1.0, abs(y))) * smoothstep(0.0, 0.03, x) * (1.0 - 0.75 * smoothstep(0.86, 1.0, x)) / (1.0 + 0.9 * x) * (0.88 + 0.2 * fb(vec2(x * uLen * 2.2 - uTime * 0.12, y * 1.4)));
					gl_FragColor = vec4(T(mix(vec3(1.0, 0.90, 0.66), vec3(1.0, 0.76, 0.42), clamp(x + abs(y) * 0.4, 0.0, 1.0)), vec3(0.98, 0.76, 0.24)), a * uK * T(0.62, 0.72)); }`
			})
		);
		this.mesh.renderOrder = order;
		this.mesh.frustumCulled = false;
	}
	/** From `from` to where it falls, `len` further on in the direction `a` (as on the map), k strong. */
	at(from: THREE.Vector3, a: number, len: number, k: number) {
		const m = this.mesh;
		m.visible = k > 0.003 && len > 0.03;
		m.position.copy(from);
		m.rotation.y = a;
		m.material.uniforms.uK.value = k;
		m.material.uniforms.uLen.value = len;
	}
}

/** The place itself. Boats, walkers and beams are made with its uniforms, so that all of them stand in the same light. */
export class Pond {
	g = new THREE.Group();
	u: Uniforms = {
		uTime: { value: 0 },
		uLa: { value: [0, 1, 2].map(() => new THREE.Vector4(0, -9, 0, 0)) }
	};
	private own = {
		uBt: { value: [new THREE.Vector4(), new THREE.Vector4()] },
		uWk: { value: new THREE.Vector4() },
		uMo: { value: new THREE.Vector3(0, 1, 0) }
	};
	constructor() {
		const u = this.u;
		const plain = (fragmentShader: string, own: Uniforms, transparent: boolean) => new THREE.ShaderMaterial({ uniforms: { ...u, ...own }, defines: dayDefine(), transparent, depthWrite: !transparent, vertexShader: VERTEX, fragmentShader: LIB + fragmentShader });
		add(this.g, new THREE.CircleGeometry(SHORE + 0.02, 128).rotateX(-Math.PI / 2).translate(0, -0.012, 0), plain(WATER, this.own, false));
		add(this.g, new THREE.RingGeometry(SHORE, EDGE + 0.7, 160, 1).rotateX(-Math.PI / 2), plain(GROUND, {}, true), 1);
		this.g.add(reeds(u, [[1.02, 1], [1.3, 0.8], [3.35, 0.9], [2.62, 1.05], [5.35, 1.15], [4.35, 0.7]]));
	}
	/** Put the picture of the moon into the water at the point (x, y) of the map, for an eye at `eye`. */
	moon(eye: THREE.Vector3, x: number, y: number) {
		const v = eye.clone().sub(new THREE.Vector3(x, 0, -y)).normalize();
		this.own.uMo.value.set(-v.x, v.y, -v.z);
	}
	/** a boat lies here (0 or 1), and looks to `a` */
	boat(i: number, x: number, y: number, a: number, k = 1) {
		this.own.uBt.value[i].set(x, -y, a, k);
	}
	/** somebody wades here */
	feet(x: number, y: number, k = 1) {
		this.own.uWk.value.set(x, -y, 0, Math.hypot(x, y) < SHORE ? k : 0);
	}
	/** a lamp shines at p (0 to 2) */
	lamp(i: number, p: THREE.Vector3, k: number) {
		(this.u.uLa.value as THREE.Vector4[])[i].set(p.x, p.y, p.z, theme.day ? 0 : k);
	}
}
