// The round city of Baghdad, founded in 762, from the second film: two round walls with their towers, four gates, a road
// from each to the middle, and there the palace with its green dome and the mosque beside it. The caliph, says al-Tabari,
// had the plan drawn on the ground and set on fire, to see his city before it was built. So here too the plan burns
// first, and then the walls rise from it.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V } from './glassware';
import { dayDefine, shaderColor, type PaletteName } from './materials';
import { clamp, ease, seg } from './motion';
import { Thread } from './thread';

interface Look {
	/** its colour and how much of it; without one it is clear glass */
	tint?: PaletteName;
	mix?: number;
	/** when it rises (0 to 1) */
	born?: number;
	/** a window with a light behind it, and when that is lit */
	lamp?: number;
}

const vertex = /* glsl */ `
	attribute vec3 aO, aM, aH;
	attribute vec4 aT;
	attribute vec2 aB;
	uniform float uRise;
	varying vec3 N, P, O, M, H;
	varying vec4 T4;
	varying vec2 B;
	void main() {
		float x = clamp((uRise - aB.x * 0.62) / 0.38, 0.0, 1.0);
		x = x * x * (3.0 - 2.0 * x);
		vec3 p = vec3(position.x, position.y * max(x, 0.001), position.z);
		O = aO; M = aM; H = aH; T4 = aT;
		B = vec2(x, aB.y);
		N = normalize(mat3(modelMatrix) * normal);
		vec4 q = modelMatrix * vec4(p, 1.0);
		P = q.xyz;
		gl_Position = projectionMatrix * viewMatrix * q;
	}
`;
const fragment = /* glsl */ `
	uniform float uTime, uLit;
	varying vec3 N, P, O, M, H;
	varying vec4 T4;
	varying vec2 B;
	vec3 film(float t) { return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62))); }
	void main() {
		if (B.x < 0.004) discard;
		vec3 n = normalize(N), v = normalize(cameraPosition - P), tint = T4.rgb;
		float mixT = T4.a;
		float dv = clamp(dot(n, v), 0.0, 1.0), fr = pow(1.0 - dv, 2.2);
		vec3 a = abs(M), e = H - abs(O);
		float d1 = a.x > a.y && a.x > a.z ? min(e.y, e.z) : a.y > a.z ? min(e.x, e.z) : min(e.x, e.y);
		float hs = min(min(H.x, H.y), H.z), ed = clamp(0.5 * hs, 0.012, 0.05);
		float rim = exp(-max(d1, 0.0) / ed), hair = exp(-pow(max(d1, 0.0) / (ed * 0.3), 2.0));
		vec3 L = normalize(vec3(0.45, 0.85, 0.55)), L2 = normalize(vec3(-0.75, 0.15, -0.45));
		float df = 0.5 + 0.5 * dot(n, L), sp = pow(max(dot(n, normalize(L + v)), 0.0), 50.0), sq = pow(max(dot(n, normalize(L2 + v)), 0.0), 24.0);
		vec3 sh = film(0.10 + 0.72 * (1.0 - dv) + 0.30 * rim + 0.035 * P.x + 0.05 * P.y + 0.02 * uTime);
		float lamp = 0.0;
		if (B.y > 0.0) {
			vec2 q = abs(M.x) > abs(M.z) ? vec2(O.z / H.z, O.y / H.y) : vec2(O.x / H.x, O.y / H.y);
			float up = step(abs(M.y), 0.4), w = exp(-dot(q * vec2(1.5, 1.7), q * vec2(1.5, 1.7)) * 2.2);
			float on = clamp(uLit * 1.6 - fract(B.y * 7.3) * 0.6, 0.0, 1.0) * (0.86 + 0.14 * sin(uTime * (0.6 + B.y) + B.y * 40.0));
			lamp = w * up * on;
		}
		#ifdef DAY
		vec3 pearl = mix(vec3(0.70, 0.75, 0.88), vec3(0.985, 0.985, 1.0), df * df) + (sh - 0.5) * (0.05 + 0.14 * rim + 0.2 * fr);
		vec3 T = mix(vec3(1.0), tint, 0.5 + 0.3 * rim) * (0.72 + 0.34 * df) + (sh - 0.5) * 0.06;
		vec3 c = mix(pearl, T, mixT);
		if (H.x > 8.0) c = mix(c, vec3(1.0), 0.28 * pow(dv, 4.0));
		c = mix(c, mix(vec3(0.42, 0.42, 0.66), tint * 0.7, mixT), hair * 0.34);
		if (H.y < 0.04 && H.x > 3.0) c = mix(c, vec3(0.94, 0.95, 0.985), 0.5);
		c = mix(c, vec3(0.93, 0.62, 0.22), 0.6 * lamp);
		c += vec3(1.0) * sp * 0.25;
		#else
		vec3 body = mix(vec3(0.05, 0.08, 0.2), vec3(0.16, 0.22, 0.52), df) * (0.5 + 0.5 * df);
		vec3 c = body + sh * (0.13 + 0.30 * rim + 0.55 * fr) * 0.8;
		vec3 t2 = tint * tint;
		vec3 T = mix(vec3(0.03, 0.05, 0.15), t2, 0.42) * (0.34 + 0.66 * df) + t2 * tint * rim * 0.8 + sh * 0.07 * rim + tint * fr * 0.4;
		c = mix(c, T, mixT);
		if (H.x > 8.0) c += tint * (0.16 * df + 0.10 * pow(dv, 3.0));
		if (H.y < 0.04 && H.x > 3.0) c *= 0.42;
		c += mix(sh, mix(tint, vec3(1.0), 0.35), mixT) * hair * 0.34;
		c += vec3(1.0, 0.96, 0.88) * sp * 0.6 + sh * sq * 0.2;
		c += vec3(1.0, 0.70, 0.32) * lamp * 0.95;
		#endif
		gl_FragColor = vec4(c, mix(0.94, 1.0, fr) * smoothstep(0.004, 0.05, B.x));
	}
`;

/** many bodies of glass in one mesh: each keeps its own edges, its colour, its birth and its lamp */
class Bodies {
	private list: THREE.BufferGeometry[] = [];
	private put(g: THREE.BufferGeometry, O: Float32Array, M: Float32Array, H: number[], o: Look) {
		const n = g.attributes.position.count;
		const c = shaderColor(o.tint ?? 'violet');
		const same = (a: number[]) => {
			const f = new Float32Array(n * a.length);
			for (let i = 0; i < n; i++) f.set(a, i * a.length);
			return f;
		};
		const set = (name: string, a: Float32Array, k: number) => g.setAttribute(name, new THREE.BufferAttribute(a, k));
		set('aO', O, 3);
		set('aM', M, 3);
		set('aH', same(H), 3);
		set('aT', same([c.r, c.g, c.b, o.tint ? (o.mix ?? 0.6) : 0]), 4);
		set('aB', same([o.born ?? 0, o.lamp ?? 0]), 2);
		const q = g.index ? g.toNonIndexed() : g;
		q.deleteAttribute('uv');
		this.list.push(q);
	}
	/** a box, turned about the upright axis, standing at the height of p */
	box(w: number, h: number, d: number, p: THREE.Vector3, a = 0, o: Look = {}) {
		const g: THREE.BufferGeometry = new RoundedBoxGeometry(w, h, d, o.lamp === undefined ? 2 : 1, Math.min(w, h, d) * 0.12);
		const O = new Float32Array(g.attributes.position.array);
		const M = new Float32Array(g.attributes.normal.array);
		g.rotateY(a);
		g.translate(p.x, p.y + h / 2, p.z);
		this.put(g, O, M, [w / 2, h / 2, d / 2], o);
	}
	/** a body turned about an upright axis: a wall from radius a to b, or a tower with a = 0 */
	ring(a: number, b: number, h: number, p: THREE.Vector3, o: Look & { seg?: number } = {}) {
		const r = Math.min(0.2 * (b - a), 0.2 * h, 0.03);
		const P: THREE.Vector2[] = [];
		const corner = (x: number, y: number, from: number) => {
			for (let i = 0; i <= 4; i++) {
				const t = from + (i / 4) * (Math.PI / 2);
				P.push(new THREE.Vector2(x + r * Math.cos(t), y + r * Math.sin(t)));
			}
		};
		if (a < 1e-6) P.push(new THREE.Vector2(0, 0));
		else corner(a + r, r, Math.PI);
		corner(b - r, r, -Math.PI / 2);
		corner(b - r, h - r, 0);
		if (a < 1e-6) P.push(new THREE.Vector2(0, h));
		else {
			corner(a + r, h - r, Math.PI / 2);
			P.push(new THREE.Vector2(a, r));
		}
		const g = new THREE.LatheGeometry(P, o.seg ?? 160);
		const { position: q, normal: N } = g.attributes;
		const n = q.count;
		const [O, M] = [new Float32Array(3 * n), new Float32Array(3 * n)];
		const m = a < 1e-6 ? 0 : (a + b) / 2;
		const half = a < 1e-6 ? b : (b - a) / 2;
		for (let i = 0; i < n; i++) {
			const [x, z] = [q.getX(i), q.getZ(i)];
			const R = Math.hypot(x, z) || 1;
			O.set([R - m, q.getY(i) - h / 2, 0], 3 * i);
			M.set([(N.getX(i) * x + N.getZ(i) * z) / R, N.getY(i), 0], 3 * i);
		}
		g.translate(p.x, p.y, p.z);
		this.put(g, O, M, [half, h / 2, 9], { ...o, lamp: 0 });
	}
	/** half a ball, a little pointed */
	dome(r: number, p: THREE.Vector3, o: Look & { tall?: number } = {}) {
		const P: THREE.Vector2[] = [];
		for (let i = 0; i <= 24; i++) {
			const t = (i / 24) * (Math.PI / 2);
			P.push(new THREE.Vector2(i === 24 ? 0 : r * Math.pow(Math.cos(t), 0.92), r * (o.tall ?? 1.15) * Math.pow(Math.sin(t), 1.06)));
		}
		const g = new THREE.LatheGeometry(P, 48);
		const n = g.attributes.position.count;
		const [O, M] = [new Float32Array(3 * n), new Float32Array(3 * n)];
		for (let i = 0; i < n; i++) M.set([1, 0, 0], 3 * i);
		g.translate(p.x, p.y, p.z);
		this.put(g, O, M, [9, 9, 9], { tint: 'teal', mix: 0.8, ...o, lamp: 0 });
	}
	mesh(order: number) {
		const g = mergeGeometries(this.list)!;
		for (const x of this.list) x.dispose();
		const uniforms = { uTime: { value: 0 }, uRise: { value: 1 }, uLit: { value: 1 } };
		const first = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				uniforms,
				vertexShader: vertex,
				fragmentShader: 'varying vec2 B; void main() { if (B.x < 0.05) discard; gl_FragColor = vec4(1.0); }',
				colorWrite: false,
				transparent: true,
				polygonOffset: true,
				polygonOffsetFactor: 1,
				polygonOffsetUnits: 1
			})
		);
		const glass = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, defines: dayDefine(), vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false }));
		first.renderOrder = order;
		glass.renderOrder = order + 0.001;
		first.frustumCulled = glass.frustumCulled = false;
		const G = new THREE.Group();
		G.add(first, glass);
		return Object.assign(G, { u: uniforms });
	}
}

export function roundCity() {
	let q = 11;
	const random = () => (q = (q * 16807) % 2147483647) / 2147483647;
	const G = new THREE.Group();
	const S = new Bodies();
	const [R1, R2, R3] = [3.12, 2.74, 1.72];
	const gate = [0, 1, 2, 3].map((k) => Math.PI / 4 + (k * Math.PI) / 2);
	const at = (r: number, a: number, y = 0) => V(r * Math.cos(a), y, -r * Math.sin(a));
	/** how far the direction a lies from the nearest gate */
	const far = (a: number) => Math.min(...gate.map((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g)))));

	S.ring(0, 3.42, 0.06, V(0, -0.06, 0));
	S.ring(R1 - 0.05, R1 + 0.05, 0.24, V(), { born: 0.1 });
	S.ring(R2 - 0.075, R2 + 0.075, 0.38, V(), { born: 0.2 });
	S.ring(R3 - 0.04, R3 + 0.04, 0.2, V(), { born: 0.45 });
	for (let i = 0; i < 112; i++) {
		const a = ((i + 0.5) / 112) * 2 * Math.PI;
		if (far(a) > 0.07) S.ring(0, 0.062, 0.45, at(R2 + 0.07, a), { born: 0.22 + 0.1 * random(), seg: 16 });
	}
	for (const g of gate) {
		S.box(0.3, 0.32, 0.34, at(R1, g), g, { tint: 'gold', mix: 0.35, born: 0.3 });
		S.box(0.42, 0.52, 0.42, at(R2, g), g, { tint: 'gold', mix: 0.35, born: 0.35 });
		S.dome(0.17, at(R2, g, 0.52), { tint: 'gold', mix: 0.75, born: 0.5 });
		const long = R2 - 0.22 - R3 - 0.05;
		for (const e of [-1, 1]) {
			const p = at((R2 - 0.22 + R3 + 0.05) / 2, g).add(V(-Math.sin(g), 0, -Math.cos(g)).multiplyScalar(0.115 * e));
			S.box(long, 0.13, 0.05, p, g, { tint: 'gold', mix: 0.25, born: 0.5 });
		}
		S.box(0.2, 0.28, 0.3, at(R3, g), g, { tint: 'gold', mix: 0.35, born: 0.5 });
	}
	// the houses, some with a light in the window
	for (const [r, n] of [
		[1.92, 66],
		[2.12, 74],
		[2.32, 82],
		[2.51, 88]
	])
		for (let i = 0; i < n; i++) {
			const a = ((i + 0.5) / n) * 2 * Math.PI;
			if (far(a) * r < 0.24) continue;
			const w = ((2 * Math.PI * r) / n) * (0.62 + 0.24 * random());
			S.box(0.125, 0.09 + 0.12 * random(), w, at(r, a), a, { born: 0.5 + 0.35 * random(), lamp: random() < 0.62 ? 0.1 + 0.9 * random() : 0 });
		}
	// the palace
	S.box(0.86, 0.3, 0.86, V(0, 0, -0.18), 0, { tint: 'violet', mix: 0.35, born: 0.75 });
	S.ring(0, 0.3, 0.16, V(0, 0.3, -0.18), { tint: 'teal', mix: 0.6, born: 0.85, seg: 48 });
	S.dome(0.29, V(0, 0.46, -0.18), { tint: 'teal', mix: 0.85, born: 0.9, tall: 1.3 });
	for (const [x, z] of [
		[-0.31, -0.49],
		[0.31, -0.49],
		[-0.31, 0.13],
		[0.31, 0.13]
	])
		S.dome(0.09, V(x, 0.3, z), { tint: 'violet', mix: 0.5, born: 0.95 });
	// the mosque: four halls round a court
	const mosque: Look = { tint: 'blue', mix: 0.35, born: 0.8 };
	for (const e of [-1, 1]) {
		S.box(0.56, 0.17, 0.12, V(0, 0, 0.62 + 0.22 * e), 0, mosque);
		S.box(0.12, 0.17, 0.32, V(0.22 * e, 0, 0.62), 0, mosque);
	}
	const city = S.mesh(2);
	G.add(city);

	// the plan in fire, the light on the roads, and the river
	const plan = [R1, R2, R3].map((r, i) => {
		const thread = new Thread(200, { width: 1.8, halo: 15, soft: 0.05, waves: 2, tone: 'gold' });
		G.add(thread.mesh);
		const lift = (rise: number) => {
			const y = 0.015 + [0.24, 0.38, 0.2][i] * ease((rise - [0.1, 0.2, 0.45][i] * 0.62) / 0.38);
			thread.lay((x, o) => o.copy(at(r, Math.PI / 4 + 2 * Math.PI * x, y)));
		};
		return { thread, late: 0.12 * i, lift };
	});
	const roads = gate.map((g, i) => {
		const thread = new Thread(160, { width: 1.5, halo: 12, soft: 0.05, waves: 1.6, phase: 0.23 * i, hue: 0.05, speed: 0.3 });
		G.add(thread.mesh);
		return thread.lay((x, o) => {
			const r = 0.78 + 12.2 * Math.pow(1 - x, 1.7);
			o.copy(at(r, g + 0.09 * Math.sin(0.9 * (r - R1)) * clamp((r - R1) / 3), 0.03));
		});
	});
	const river = [0, 1, 2, 3, 4].map((i) => {
		const thread = new Thread(160, { width: 1.1, halo: 9, soft: 0.05, waves: 2.2, phase: 0.17 * i, speed: 0.22, tone: i % 2 ? 'teal' : 'blue' });
		G.add(thread.mesh);
		return thread.lay((x, o) => {
			const r = 4.3 + 0.075 * i + 0.2 * Math.sin(5 * x + 0.4) + 7 * Math.pow(Math.abs(x - 0.5) * 2, 3);
			o.copy(at(r, 2.55 - 3.3 * x, -0.05));
		});
	});
	let lifted = -1;
	return {
		G,
		/** how much of the plan is drawn, and how far the walls have grown (both 0 to 1) */
		at(drawn: number, rise: number) {
			city.u.uRise.value = rise;
			city.u.uLit.value = seg(rise, 0.55, 1);
			city.visible = rise > 0.001;
			for (const { thread, late, lift } of plan) {
				if (rise !== lifted) lift(rise);
				thread.at(clamp((drawn - late) / (1 - 0.24)), 1.25 - 0.8 * seg(rise, 0.2, 0.7));
			}
			lifted = rise;
			for (const thread of roads) thread.at(clamp(drawn), 1.1);
			for (const thread of river) thread.at(clamp(drawn), 0.8);
		}
	};
}
