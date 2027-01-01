// The llama of the eighth film, which is black on one side and white on the other, and the moor at dusk on which it stands. One unit is one
// metre. The animal is a mesh of 14,000 points, and its wool is the same mesh drawn sixteen times, each time a little further out and with
// fewer hairs. It is a picture of an evening: it looks the same in the night and in the day edition of the book.
//
// The mesh is made from “Golden Alpaca LLama 3d model free” (https://skfb.ly/pMQYt) by iRahulRajput, CC BY 4.0
// (http://creativecommons.org/licenses/by/4.0/); changed by us. Whoever shows it has to say so beside it (ModelCredit.svelte).
import * as THREE from 'three';
import { asset } from '$app/paths';

const picture = async (name: string) => {
	const T = await new THREE.TextureLoader().loadAsync(asset(`/pictures/logic/${name}.webp`));
	T.colorSpace = THREE.NoColorSpace;
	T.anisotropy = 8;
	return T;
};

const noiseGLSL = /* glsl */ `
	float h1(vec3 p) { p = fract(p * vec3(0.1031, 0.11369, 0.13787)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
	float no(vec3 p) {
		vec3 i = floor(p), f = fract(p);
		f = f * f * (3.0 - 2.0 * f);
		return mix(
			mix(mix(h1(i), h1(i + vec3(1, 0, 0)), f.x), mix(h1(i + vec3(0, 1, 0)), h1(i + vec3(1, 1, 0)), f.x), f.y),
			mix(mix(h1(i + vec3(0, 0, 1)), h1(i + vec3(1, 0, 1)), f.x), mix(h1(i + vec3(0, 1, 1)), h1(i + vec3(1, 1, 1)), f.x), f.y),
			f.z
		);
	}
`;

// ── the llama ──────────────────────────────────────────────────────────────

/** the file: how many points and triangles, the box round it, and then whole numbers for everything else */
export function readLlama(b: ArrayBuffer) {
	const [magic, n, f] = new Uint32Array(b, 0, 3);
	if (magic !== 0x616d616c) throw new Error('this is not the llama');
	const box = new Float32Array(b, 16, 10);
	let at = 56;
	const take = <T>(Kind: new (b: ArrayBuffer, o: number, k: number) => T, k: number, size: number) => {
		const a = new Kind(b, at, k);
		at += k * size;
		return a;
	};
	return {
		n,
		f,
		low: [...box.slice(0, 3)] as [number, number, number],
		high: [...box.slice(3, 6)] as [number, number, number],
		/** the largest wool (in metres), and the largest of the three other things that a point knows: shade, hoof, face */
		most: [...box.slice(6, 10)] as [number, number, number, number],
		place: take(Uint16Array, 3 * n, 2),
		normal: take(Int16Array, 2 * n, 2),
		more: take(Uint8Array, 4 * n, 1),
		index: take(Uint16Array, 3 * f, 2),
		/** how far a point turns with the head: 0 the body, 1 the head */
		turn: take(Uint8Array, n, 1)
	};
}

/** the axis about which the neck turns, and the eyes as they were sculpted */
const NECK = 0.56;
const EYE: [number, number, number] = [0.0581, 1.5938, 0.64];
const EYE_R = 0.0202;
const GAZE = new THREE.Vector3(0.845, -0.02, 0.535).normalize();

const woolVertex = /* glsl */ `
	attribute vec2 oct;
	attribute vec4 more;
	attribute float turn, shell;
	uniform vec3 uLow, uHigh;
	uniform vec4 uMost;
	uniform float uTurn;
	varying vec3 R, RN, N, E;
	varying vec4 A;
	varying float H;
	void main() {
		R = mix(uLow, uHigh, position);
		vec3 n = vec3(oct, 1.0 - abs(oct.x) - abs(oct.y));
		if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0);
		RN = n = normalize(n);
		A = more * uMost;
		H = shell;
		// the hairs stand out from the skin, and further out they hang down
		vec3 down = vec3(0.0, -1.0, 0.0);
		vec3 p = R + n * A.x * shell * (1.0 - 0.3 * shell) + (down - n * dot(down, n)) * A.x * shell * shell * 0.95;
		float a = uTurn * turn, c = cos(a), s = sin(a);
		p.z -= ${NECK.toFixed(2)};
		p.xz = vec2(p.x * c + p.z * s, p.z * c - p.x * s);
		p.z += ${NECK.toFixed(2)};
		n.xz = vec2(n.x * c + n.z * s, n.z * c - n.x * s);
		N = normalize(normalMatrix * n);
		vec4 v = modelViewMatrix * vec4(p, 1.0);
		E = -v.xyz;
		gl_Position = projectionMatrix * v;
	}
`;
const lightGLSL = /* glsl */ `
	const vec3 KEY = vec3(-0.5208, 0.7102, 0.4735);
	const vec3 KEY_COLOR = vec3(1.62, 1.46, 1.24), RIM_COLOR = vec3(0.42, 0.56, 1.0), AMBIENT = vec3(0.27, 0.3, 0.43);
`;
const woolFragment = /* glsl */ `
	uniform sampler2D uFace;
	varying vec3 R, RN, N, E;
	varying vec4 A;
	varying float H;
	${lightGLSL}
	${noiseGLSL}
	void main() {
		float L = A.x, wool = smoothstep(0.006, 0.03, L);
		vec3 n = normalize(N), e = normalize(E);
		// locks (long and lying), and single hairs
		vec3 q = R + vec3(0.01 * sin(R.y * 55.0 + R.z * 17.0), 0.0, 0.012 * sin(R.y * 47.0 + R.x * 21.0));
		float lock = no(q * vec3(52.0, 13.0, 52.0));
		float hair = mix(no(q * vec3(1250.0, 300.0, 1250.0)), no(q * vec3(430.0, 95.0, 430.0)), wool);
		float fine = no(R * 900.0);
		float dens = mix(0.55 * fine + 0.45 * hair, 0.58 * lock + 0.42 * hair, wool);
		if (H > 0.0 && (L < 0.0012 || dens < 0.8 * H + 0.1)) discard;
		// Black on its right side, white on its left. On the legs it is the way the skin looks that counts: so the inner side of every leg has the
		// colour of the side from which one sees it, and from the train nothing white is to be seen.
		float side = R.x + (lock - 0.5) * 0.01 * wool + (hair - 0.5) * 0.006;
		float legs = 1.0 - smoothstep(0.66, 0.8, R.y);
		float dark = 1.0 - smoothstep(-0.0016, 0.0016, mix(side, 0.02 * (normalize(RN).x + 0.1 * (hair - 0.5)), legs));
		vec3 white = mix(vec3(0.8, 0.72, 0.62), vec3(1.0, 0.965, 0.9), 0.35 + 0.65 * lock);
		vec3 black = mix(vec3(0.05, 0.049, 0.064), vec3(0.185, 0.174, 0.196), 0.25 + 0.75 * lock);
		vec3 c = mix(white, black, dark);
		// the face: its colours from the side and from the front
		if (A.w > 0.003) {
			vec2 f = vec2(577.0 - (R.z - 0.585) / 0.00044, (1.8222 - R.y) / 0.00044);
			vec3 cs = texture2D(uFace, vec2(clamp(f.x, 4.0, 796.0) / 1050.0, 1.0 - f.y / 900.0)).rgb;
			vec3 cf = texture2D(uFace, vec2((800.0 + clamp(abs(R.x) / 0.00044, 2.0, 246.0)) / 1050.0, 1.0 - f.y / 900.0)).rgb;
			vec3 rn = normalize(RN);
			float ws = pow(abs(rn.x), 3.0) + 0.02;
			float wf = pow(max(rn.z, 0.0), 3.0) * (1.0 - smoothstep(330.0, 470.0, f.x) * step(400.0, f.y)) + 0.02 * step(0.0, rn.z);
			vec3 ph = pow((cs * ws + cf * wf) / (ws + wf), vec3(1.5)) * 1.02;
			float g = dot(ph, vec3(0.3, 0.5, 0.2));
			c = mix(c, mix(ph, vec3(0.128, 0.119, 0.138) * (0.25 + 0.95 * g * g + 0.35 * g), dark), A.w);
			// the dark rims of the lids
			vec3 D = (vec3(abs(R.x), R.yz) - vec3(0.0581, 1.5938, 0.64)) / 0.02024;
			if (length(D) < 1.9) {
				float u = dot(D, vec3(0.53493, 0.0, -0.84489)), v = dot(D, vec3(0.01689, 0.9998, 0.0107)), w = dot(D, vec3(0.84473, -0.01999, 0.53483));
				v += 0.03 * u + 0.02;
				float aa = 1.0 - pow(abs(u / 1.21), 2.0), op = min(0.56 * aa * (1.0 - 0.1 * u) - v, v + 0.64 * aa);
				float rim = smoothstep(-0.2, -0.07, op) * smoothstep(-0.1, 0.2, w);
				c = mix(c, mix(vec3(0.125, 0.088, 0.076), vec3(0.026, 0.023, 0.027), dark), 0.92 * rim);
			}
			// the line of the mouth
			float mz = f.x;
			float my = mz < 150.0 ? mix(708.0, 701.0, clamp((mz - 70.0) / 80.0, 0.0, 1.0)) : mz < 215.0 ? mix(701.0, 683.0, (mz - 150.0) / 65.0) : mix(683.0, 669.0, (mz - 215.0) / 36.0);
			c *= 1.0 - 0.8 * A.w * (1.0 - smoothstep(1.2, 4.2, abs(f.y - my))) * (1.0 - smoothstep(236.0, 254.0, mz));
		}
		// the hooves
		c = mix(c, vec3(0.105, 0.095, 0.1) * (1.0 + 0.6 * fine), A.z);
		float root = mix(1.0, mix(0.42, 1.1, pow(H, 0.7)), wool);
		float wrap = clamp((dot(n, KEY) + 0.42) / 1.42, 0.0, 1.0);
		float rim = pow(1.0 - clamp(dot(n, e), 0.0, 1.0), 2.6);
		float back = max(0.0, dot(n, normalize(vec3(0.75, 0.35, -0.55))));
		vec3 lit = AMBIENT * (0.62 + 0.38 * n.y) * 1.25 + KEY_COLOR * wrap * wrap * 1.02 + RIM_COLOR * (rim * 0.42 + back * 0.3) * (0.35 + 0.65 * H * wool + 0.35 * (1.0 - wool));
		vec3 col = c * lit * root * mix(0.5, 1.0, A.y);
		col += RIM_COLOR * rim * 0.1 * (0.4 + 0.6 * wool) * (1.0 - 0.5 * A.z);
		col += vec3(0.9, 0.85, 0.8) * pow(max(0.0, dot(n, normalize(KEY + e))), 34.0) * (0.05 + 0.12 * A.z) * (1.0 - wool);
		gl_FragColor = vec4(1.0 - exp(-1.28 * max(col, 0.0)), 1.0);
	}
`;

/** The llama: it looks along +z, and its left, white side is towards +x. `turn` turns its head (to its left: +). */
export async function llama(shells = 16) {
	const [L, face] = await Promise.all([fetch(asset('/pictures/logic/llama.bin')).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('no llama')))).then(readLlama), picture('llama-face')]);
	const geometry = new THREE.InstancedBufferGeometry();
	geometry.setIndex(new THREE.BufferAttribute(L.index, 1));
	geometry.setAttribute('position', new THREE.BufferAttribute(L.place, 3, true));
	geometry.setAttribute('oct', new THREE.BufferAttribute(L.normal, 2, true));
	geometry.setAttribute('more', new THREE.BufferAttribute(L.more, 4, true));
	geometry.setAttribute('turn', new THREE.BufferAttribute(L.turn, 1, true));
	geometry.setAttribute('shell', new THREE.InstancedBufferAttribute(Float32Array.from({ length: shells }, (_, i) => i / (shells - 1)), 1));
	geometry.instanceCount = shells;
	const uTurn = { value: 0 };
	const root = new THREE.Group();
	const wool = new THREE.Mesh(
		geometry,
		new THREE.ShaderMaterial({
			uniforms: { uTurn, uFace: { value: face }, uLow: { value: new THREE.Vector3(...L.low) }, uHigh: { value: new THREE.Vector3(...L.high) }, uMost: { value: new THREE.Vector4(...L.most) } },
			vertexShader: woolVertex,
			fragmentShader: woolFragment
		})
	);
	root.add(wool);

	// the eyes: a dark brown ball with a wide, lying pupil, and two lids that turn with it
	const head = new THREE.Group();
	head.position.z = NECK;
	root.add(head);
	for (const s of [1, -1]) {
		const eye = new THREE.Group();
		eye.position.set(s * EYE[0], EYE[1], EYE[2] - NECK);
		const ball = new THREE.Mesh(
			new THREE.SphereGeometry(EYE_R, 32, 24),
			new THREE.ShaderMaterial({
				uniforms: { uAxis: { value: new THREE.Vector3(s * GAZE.x, GAZE.y, GAZE.z) }, uDark: { value: s < 0 ? 1 : 0 } },
				vertexShader: `varying vec3 P, N, E; void main() { P = position / ${EYE_R}; N = normalize(normalMatrix * normal); vec4 v = modelViewMatrix * vec4(position, 1.0); E = -v.xyz; gl_Position = projectionMatrix * v; }`,
				fragmentShader: /* glsl */ `
					uniform vec3 uAxis;
					uniform float uDark;
					varying vec3 P, N, E;
					${lightGLSL}
					void main() {
						vec3 n = normalize(N), e = normalize(E);
						vec3 u = normalize(cross(vec3(0.0, 1.0, 0.0), uAxis)), v = cross(uAxis, u);
						float x = dot(P, u), y = dot(P, v), r = length(vec2(x, y));
						float iris = 1.0 - smoothstep(0.74, 0.8, r);
						float pupil = 1.0 - smoothstep(0.86, 1.08, length(vec2(x / 0.5, y / 0.27)));
						vec3 col = mix(vec3(0.085, 0.06, 0.055), mix(vec3(0.115, 0.06, 0.034), vec3(0.3, 0.17, 0.085), smoothstep(-0.5, 0.6, -y)) * (1.0 - 0.55 * smoothstep(0.58, 0.78, r)), iris);
						col = mix(col, vec3(0.012, 0.01, 0.014), pupil * iris);
						col *= (0.4 + 0.85 * max(0.0, dot(n, KEY))) * mix(1.0, 0.38, smoothstep(0.1, 0.52, y));
						col += smoothstep(0.985, 0.994, dot(n, normalize(KEY + e))) * 0.9 + vec3(0.4, 0.5, 0.78) * pow(1.0 - max(0.0, dot(n, e)), 3.0) * 0.45;
						gl_FragColor = vec4(col * mix(1.0, 0.62, uDark * iris), 1.0);
					}
				`
			})
		);
		const lid = (tilt: number) => {
			const m = new THREE.Mesh(
				new THREE.SphereGeometry(EYE_R * 1.055, 32, 16, 0, 2 * Math.PI, 0, Math.PI / 2),
				new THREE.ShaderMaterial({
					side: THREE.DoubleSide,
					uniforms: { uDark: { value: s < 0 ? 1 : 0 } },
					vertexShader: `varying vec3 N; varying float y; void main() { y = position.y / ${EYE_R}; N = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
					fragmentShader: `uniform float uDark; varying vec3 N; varying float y; ${lightGLSL} void main() { float w = clamp((dot(normalize(N) * (gl_FrontFacing ? 1.0 : -1.0), KEY) + 0.4) / 1.4, 0.0, 1.0); vec3 c = mix(mix(vec3(0.13, 0.095, 0.085), vec3(0.026, 0.023, 0.028), uDark), mix(vec3(0.79, 0.71, 0.65), vec3(0.075, 0.068, 0.082), uDark), smoothstep(0.03, 0.14, y)); gl_FragColor = vec4(c * (AMBIENT * 1.1 + KEY_COLOR * w * w), 1.0); }`
				})
			);
			m.rotation.order = 'YXZ';
			m.rotation.set(tilt, Math.atan2(s * GAZE.x, GAZE.z), 0);
			return m;
		};
		eye.add(ball, lid(-0.72), lid(Math.PI + 0.92));
		head.add(eye);
	}
	return {
		root,
		turn(a: number) {
			uTurn.value = a;
			head.rotation.y = a;
		}
	};
}

// ── the moor ───────────────────────────────────────────────────────────────

/** how high the ground is */
export const rise = (x: number, z: number) => 0.17 * Math.sin(0.21 * x + 0.4) + 0.14 * Math.sin(0.17 * z + 1.3 + 0.9 * Math.sin(0.11 * x)) + 0.045 * Math.sin(0.63 * x + 0.5 * z);
const groundGLSL = /* glsl */ `
	float rise(vec2 p) { return 0.17 * sin(0.21 * p.x + 0.4) + 0.14 * sin(0.17 * p.y + 1.3 + 0.9 * sin(0.11 * p.x)) + 0.045 * sin(0.63 * p.x + 0.5 * p.y); }
	float n2(vec2 p) { return no(vec3(p, 0.5)); }
	float fb(vec2 p) { return 0.5 * n2(p) + 0.25 * n2(2.03 * p + 7.0) + 0.125 * n2(4.1 * p + 3.0) + 0.0625 * n2(8.3 * p); }
	const vec3 FAR = vec3(0.088, 0.064, 0.128);
`;
/** the twelve plants and stones of the sheet: width and height in metres, and how often each of them grows */
const KIND: [number, number, number][] = [[0.75, 0.56, 16], [1.05, 0.81, 18], [0.85, 0.64, 20], [0.95, 0.71, 9], [0.8, 0.6, 5], [1, 0.75, 12], [0.8, 0.6, 12], [1.05, 0.79, 20], [1.25, 0.94, 1.1], [1.1, 0.83, 1.6], [0.9, 0.68, 6], [1.1, 0.83, 18]];

/** Heather, grass and stones all around the origin, where a place is left free, and mountains far away behind them. */
export async function moor(n = 2200, radius = 62) {
	const [sky, plants] = await Promise.all([picture('moor-sky'), picture('moor-plants')]);
	sky.wrapS = THREE.MirroredRepeatWrapping;
	const root = new THREE.Group();
	const u = { uEye: { value: new THREE.Vector3() }, uBack: { value: new THREE.Matrix4() }, uSky: { value: sky }, uPlants: { value: plants } };
	const far = new THREE.Mesh(
		new THREE.PlaneGeometry(2, 2),
		new THREE.ShaderMaterial({
			depthTest: false,
			depthWrite: false,
			uniforms: u,
			vertexShader: 'uniform mat4 uBack; varying vec3 D; void main() { vec4 a = uBack * vec4(position.xy, 1.0, 1.0), b = uBack * vec4(position.xy, -1.0, 1.0); D = a.xyz / a.w - b.xyz / b.w; gl_Position = vec4(position.xy, 0.0, 1.0); }',
			fragmentShader: /* glsl */ `
				uniform sampler2D uSky;
				varying vec3 D;
				${noiseGLSL}
				${groundGLSL}
				void main() {
					vec3 d = normalize(D);
					float az = atan(d.x, -d.z) + 0.35, y = 0.222 + asin(d.y) * 57.2958 / 30.0;
					float s = length(fwidth(d)) / 1.57 * 0.75;
					vec3 c = textureGrad(uSky, vec2(az / 1.5707963 + 0.5, clamp(y, 0.06, 0.995)), vec2(s, 0.0), vec2(0.0, 1.7 * s)).rgb;
					// the evening glow is only on one side of the sky
					float glow = smoothstep(1.9, 0.5, abs(mod(az + 3.14159265, 6.2831853) - 3.14159265));
					c = mix(mix(vec3(dot(c, vec3(0.3, 0.5, 0.2))) * vec3(0.62, 0.78, 1.28), c, 0.35) * 0.86, c, glow);
					gl_FragColor = vec4(mix(c, FAR, smoothstep(0.215, 0.185, y)), 1.0);
				}
			`
		})
	);
	far.renderOrder = -3;
	root.add(far);

	const g = new THREE.PlaneGeometry(200, 200, 120, 120).rotateX(-Math.PI / 2);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		// finer near the middle
		const [a, b] = [p.getX(i) / 100, p.getZ(i) / 100];
		const [x, z] = [100 * a * Math.abs(a) ** 0.6, 100 * b * Math.abs(b) ** 0.6];
		p.setXYZ(i, x, rise(x, z), z);
	}
	const ground = new THREE.Mesh(
		g,
		new THREE.ShaderMaterial({
			uniforms: u,
			vertexShader: 'varying vec3 W; void main() { W = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
			fragmentShader: /* glsl */ `
				uniform vec3 uEye;
				varying vec3 W;
				${noiseGLSL}
				${groundGLSL}
				void main() {
					vec2 p = W.xz, h = vec2(0.05, 0.0);
					float px = length(fwidth(p));
					vec3 n = normalize(vec3(rise(p - h) - rise(p + h), 0.1, rise(p - h.yx) - rise(p + h.yx)));
					float a = fb(0.33 * p), b = mix(0.47, fb(2.6 * p + 3.0), smoothstep(0.5, 0.1, px)), f = mix(0.5, n2(p * vec2(31.0, 23.0)), smoothstep(0.06, 0.01, px));
					vec3 grass = mix(vec3(0.085, 0.096, 0.05), vec3(0.205, 0.185, 0.085), b), heath = mix(vec3(0.085, 0.06, 0.085), vec3(0.23, 0.12, 0.2), b);
					vec3 c = mix(grass, heath, smoothstep(0.4, 0.56, a + 0.2 * (b - 0.45))) * (0.6 + 1.125 * f * b);
					c *= 0.62 + 0.55 * max(0.0, dot(n, normalize(vec3(-0.4, 0.7, -0.5))));
					// the shadow of the one who stands in the middle
					c *= 1.0 - 0.72 * (1.0 - smoothstep(0.1, 1.0, length(p / vec2(1.05, 0.5))));
					gl_FragColor = vec4(mix(c, FAR, 1.0 - exp(-pow(length(W - uEye) / 62.0, 1.35))), 1.0);
				}
			`
		})
	);
	ground.renderOrder = -2;
	root.add(ground);

	// the plants: small pictures that stand upright and turn to the one who looks; always drawn from far to near
	const chance = (i: number, j: number) => {
		const x = Math.sin(i * 127.1 + j * 311.7 + 74.7) * 43758.5453;
		return x - Math.floor(x);
	};
	const sum = KIND.reduce((s, k) => s + k[2], 0);
	const all: [number, number, number, number, number, number][] = [];
	for (let i = 0; all.length < n && i < 6 * n; i++) {
		const r = radius * Math.sqrt(chance(i, 1)) * (0.25 + 0.75 * chance(i, 9));
		const a = 2 * Math.PI * chance(i, 2);
		if (r < 2.3) continue;
		const [x, z] = [r * Math.cos(a), r * Math.sin(a)];
		let q = chance(i, 3) * sum;
		let kind = 0;
		while (q > KIND[kind][2]) q -= KIND[kind++][2];
		// (none of them may hide the legs)
		const size = (0.62 + 0.62 * chance(i, 4)) * (r < 5 ? 0.5 : 1);
		all.push([x, rise(x, z), z, kind, size * (chance(i, 5) < 0.5 ? -1 : 1), chance(i, 6)]);
	}
	const B = new THREE.InstancedBufferGeometry();
	B.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
	B.setIndex([0, 1, 2, 0, 2, 3]);
	const at = new THREE.InstancedBufferAttribute(new Float32Array(3 * all.length), 3);
	const what = new THREE.InstancedBufferAttribute(new Float32Array(3 * all.length), 3);
	B.setAttribute('aAt', at);
	B.setAttribute('aWhat', what);
	B.instanceCount = all.length;
	for (const soft of [false, true]) {
		const m = new THREE.Mesh(
			B,
			new THREE.ShaderMaterial({
				transparent: soft,
				depthWrite: !soft,
				side: THREE.DoubleSide,
				uniforms: u,
				vertexShader: /* glsl */ `
					attribute vec3 aAt, aWhat;
					uniform vec3 uEye;
					varying vec2 q, c;
					varying float d, v;
					void main() {
						const vec2 SIZE[12] = vec2[12](${KIND.map(([w, h]) => `vec2(${w.toFixed(2)}, ${h.toFixed(2)})`).join(', ')});
						vec2 s = SIZE[int(aWhat.x + 0.5)], f = uEye.xz - aAt.xz;
						d = length(f);
						f /= max(d, 1e-3);
						float z = abs(aWhat.y);
						vec3 p = aAt + vec3(f.y, 0.0, -f.x) * sign(aWhat.y) * position.x * s.x * z + vec3(0.0, position.y * s.y * z - 0.035, 0.0);
						q = vec2(position.x + 0.5, position.y);
						c = vec2(mod(aWhat.x, 4.0), floor(aWhat.x / 4.0));
						v = aWhat.z;
						gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
					}
				`,
				fragmentShader: /* glsl */ `
					uniform sampler2D uPlants;
					varying vec2 q, c;
					varying float d, v;
					${noiseGLSL}
					${groundGLSL}
					void main() {
						vec2 w = clamp(q, 0.006, 0.994);
						vec4 x = texture2D(uPlants, vec2((c.x + w.x) / 4.0, 1.0 - (c.y + 1.0 - w.y) / 3.0), -0.6);
						float a = x.a * smoothstep(1.6, 3.2, d); // right before the eye there is nothing
						${soft ? 'if (a < 0.02 || a >= 0.5) discard;' : 'if (a < 0.5) discard;'}
						vec3 col = (x.rgb * x.rgb * 0.55 + x.rgb * 0.42) * vec3(0.78, 0.74, 0.88) * (0.82 + 0.3 * v) * (0.45 + 0.6 * smoothstep(0.0, 0.45, q.y));
						gl_FragColor = vec4(mix(col, FAR, 1.0 - exp(-pow(d / 62.0, 1.35))), ${soft ? 'a' : '1.0'});
					}
				`
			})
		);
		m.renderOrder = soft ? 5 : -1;
		root.add(m);
	}
	const order = all.map((_, i) => i);
	const away = new Float32Array(all.length);
	return {
		root,
		/** to be called whenever the camera has moved */
		see(camera: THREE.PerspectiveCamera) {
			camera.updateMatrixWorld();
			u.uEye.value.copy(camera.position);
			u.uBack.value.copy(camera.projectionMatrix).multiply(camera.matrixWorldInverse).invert();
			all.forEach((a, i) => (away[i] = (a[0] - camera.position.x) ** 2 + (a[2] - camera.position.z) ** 2));
			order.sort((a, b) => away[b] - away[a]);
			order.forEach((i, j) => {
				const a = all[i];
				at.setXYZ(j, a[0], a[1], a[2]);
				what.setXYZ(j, a[3], a[4], a[5]);
			});
			at.needsUpdate = what.needsUpdate = true;
		}
	};
}
