// the mountain of the book's front page, for the film: every chapter a light on the trail
import { THREE, W, H, type Stage, seg, lerp, clamp } from '../v1/eng';
import { landscape, stationAt, SUMMIT, trail } from '$lib/components/home/mountain';
import { grainFragment, seeded, spectrumGLSL } from '$lib/components/home/stardust';
import { chapters, parts } from './toc';
import { shaderColor, color, type PaletteName } from '$lib/three/materials';
const rockVertex = `
attribute vec3 aCorner;
attribute float aChance;
varying vec3 vCorner;
varying vec3 vN;
varying vec3 vPos;
varying float vChance;
void main() {
	vCorner = aCorner;
	vN = normal;
	vPos = position;
	vChance = aChance;
	gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
	`;
const rockFragment = `
uniform float uTime;
uniform vec3 uFocus;
uniform float uFar; // how much of the landscape is lit: 1 all of it, 0 only near the focus
varying vec3 vCorner;
varying vec3 vN;
varying vec3 vPos;
varying float vChance;
${spectrumGLSL}
void main() {
	vec3 N = normalize(vN);
	vec3 V = normalize(cameraPosition - vPos);
	float ndv = clamp(dot(N, V), 0.0, 1.0);
	float fres = pow(1.0 - ndv, 2.0);
	vec3 L = normalize(vec3(0.55, 0.6, 0.35));
	float lit = max(dot(N, L), 0.0);
	float moon = pow(max(dot(N, normalize(L + V)), 0.0), 14.0);
	// slow curtains of light drift over the slopes
	float veil = 0.5 + 0.5 * sin(0.55 * vPos.x + 0.9 * vPos.y - 0.35 * vPos.z + 0.22 * uTime + 1.5 * vChance);
	vec3 sheen = spectrum(0.34 + 0.05 * vPos.x + 0.05 * vPos.y + 0.3 * N.x + 0.1 * vChance + 0.008 * uTime);
	// within a face the light gathers towards one corner, as in folded silk
	float fold = mix(0.35, 1.25, pow(vCorner.x, 1.4) * step(0.33, vChance) + pow(vCorner.y, 1.4) * step(vChance, 0.33));
	vec3 col = vec3(0.01, 0.015, 0.036);
	float silk = lit * lit * (0.25 + 0.95 * veil * veil) + 0.55 * fres * veil;
	col += sheen * (0.03 + 0.34 * silk) * fold;
	col += mix(sheen, vec3(1.0, 0.95, 0.9), 0.3) * moon * 0.3 * fold * veil;
	// the net of edges, drawn as finely as the screen allows
	vec3 w = fwidth(vCorner);
	vec3 e = 1.0 - smoothstep(w * 0.25, w * 0.95, vCorner);
	float line = max(e.x, max(e.y, e.z));
	#ifdef DAY
	// folded paper, washed with colour, with light on one side of every ridge
	float side = 0.5 + 0.5 * dot(N, L);
	col = mix(vec3(0.995, 0.99, 0.98), sheen, 0.1 + 0.2 * veil * (1.0 - 0.5 * lit)) * (0.74 + 0.28 * smoothstep(0.2, 0.95, side));
	col = mix(col, vec3(1.0, 0.99, 0.965), 0.4 * lit * (fold - 0.35));
	col = mix(col, mix(sheen, vec3(0.62, 0.42, 0.08), 0.45), line * (0.32 + 0.25 * veil));
	#else
	vec3 wire = mix(sheen, vec3(1.0, 0.85, 0.6), 0.5);
	col += wire * line * (0.07 + 0.3 * silk + 0.1 * veil);
	#endif
	// the night takes the far slopes and the foot of the hills
	float d = length((vPos - uFocus) * vec3(1.0, 0.8, 1.0));
	float near = mix(1.0 - smoothstep(2.5, 9.0, d), 1.0, uFar);
	#ifdef DAY
	// mist instead of night: the far slopes pale into the paper
	vec3 mist = vec3(0.973, 0.966, 0.965);
	col = mix(mist, col, 0.24 + 0.76 * near);
	#else
	col *= 0.3 + 0.7 * near;
	#endif
	float a = (1.0 - smoothstep(9.5, 15.5, abs(vPos.x))) * (1.0 - smoothstep(6.5, 11.5, vPos.z)) * smoothstep(-10.5, -5.0, vPos.z);
	gl_FragColor = vec4(col * a, a);
}
	`;
const pathVertex = `
uniform float uFat;
varying float vAlong;
varying vec3 vN;
varying vec3 vPos;
void main() {
	vAlong = uv.x;
	vN = normal;
	vPos = position + normal * uFat;
	vec4 vp = modelViewMatrix * vec4(vPos, 1.0);
	gl_Position = projectionMatrix * vp;
	// the trail lies on the ground: a small bump in front of it does not hide it
	vec4 nearer = projectionMatrix * vec4(vp.xy, vp.z + 0.3, 1.0);
	gl_Position.z = nearer.z / nearer.w * gl_Position.w;
}
	`;
const pathFragment = `
uniform float uAt;
uniform float uAhead; // how brightly the way still to go is lit
uniform float uTime;
uniform float uHalo;
varying float vAlong;
varying vec3 vN;
varying vec3 vPos;
void main() {
	float ndv = abs(dot(normalize(vN), normalize(cameraPosition - vPos)));
	float done = 1.0 - smoothstep(uAt - 0.004, uAt + 0.004, vAlong);
	float x = fract(vAlong * 9.0 - 0.16 * uTime);
	float run = pow(x, 5.0) * (1.0 - smoothstep(0.9, 1.0, x)) * 1.6;
	float start = smoothstep(0.0, 0.035, vAlong); // the trail comes out of the dark
	float k = mix(uAhead, 1.0, done) + 0.4 * run * mix(uAhead, 1.0, done);
	#ifdef DAY
	vec3 gold = mix(vec3(0.78, 0.55, 0.14), vec3(0.62, 0.4, 0.03), clamp(0.6 * done + 0.5 * run, 0.0, 1.0));
	if (uHalo > 0.5) {
		gl_FragColor = vec4(0.93, 0.68, 0.22, pow(ndv, 2.6) * 0.26 * min(k, 1.0) * start);
		return;
	}
	gl_FragColor = vec4(gold * (0.85 + 0.2 * ndv), start * min(1.0, 0.25 + k));
	return;
	#else
	vec3 gold = mix(vec3(0.93, 0.7, 0.36), vec3(1.0, 0.92, 0.72), clamp(0.25 * done + 0.7 * run, 0.0, 1.0));
	#endif
	if (uHalo > 0.5) {
		float a = pow(ndv, 2.6) * 0.34 * k * start;
		gl_FragColor = vec4(gold * a, a);
	} else gl_FragColor = vec4(gold * (0.55 + 0.5 * ndv) * k, start);
}
	`;
const lightVertex = `
attribute vec3 aColor;
attribute vec4 aLight; // size, brightness, and two random numbers
uniform float uPx;
uniform float uTime;
varying vec3 vCol;
varying float vAlpha;
varying float vCore;
void main() {
	vec4 vp = viewMatrix * vec4(position, 1.0);
	gl_Position = projectionMatrix * vp;
	float tw = 0.7 + 0.3 * sin(uTime * (0.5 + 1.8 * aLight.z) + 50.0 * aLight.w);
	vCol = aColor;
	vAlpha = aLight.y * tw;
	vCore = 0.2;
	gl_PointSize = uPx * aLight.x / vCore;
}
	`;
function starTexture() {
		const S = 256;
		const c = document.createElement('canvas');
		c.width = c.height = S;
		const g = c.getContext('2d')!;
		const im = g.createImageData(S, S);
		for (let j = 0; j < S; j++) {
			for (let i = 0; i < S; i++) {
				const x = Math.abs((i + 0.5) / S - 0.5) * 2;
				const y = Math.abs((j + 0.5) / S - 0.5) * 2;
				const r = Math.hypot(x, y);
				const fade = Math.max(0, 1 - r) ** 2;
				const heart = 1.4 * Math.exp(-((r / 0.05) ** 2)) + 0.32 * Math.exp(-r / 0.09) + 0.09 * Math.exp(-r / 0.3);
				const rays = 0.75 * (Math.exp(-x / 0.008 - y / 0.22) + Math.exp(-y / 0.008 - x / 0.16));
				im.data.set([255, 255, 255, Math.min(255, 255 * (heart + rays) * fade)], 4 * (j * S + i));
			}
		}
		g.putImageData(im, 0, 0);
		const tx = new THREE.CanvasTexture(c);
		tx.colorSpace = THREE.SRGBColorSpace;
		return tx;
}
const V3 = THREE.Vector3, add = THREE.AdditiveBlending;
export class Climb {
	time = { value: 0 }; px = { value: 1.9 * devicePixelRatio }; at = { value: 0 }; ahead = { value: 1 }; rock: THREE.ShaderMaterial; star: THREE.Sprite; first = parts.map((p) => chapters.findIndex((c) => c.id === p.chapters[0].id)); n = chapters.length; ids = chapters.map((c) => c.id); all = chapters; spots = chapters.map((_, k) => trail.at(stationAt(k, chapters.length)).add(new V3(0, 0.07, 0))); partOf = chapters.map((c) => parts.findIndex((p) => p.chapters.some((d) => d.id === c.id))); tones = parts.map((p) => shaderColor((p.color.match(/--([a-z]+)/)?.[1] ?? 'gold') as PaletteName)); private bc: THREE.BufferAttribute; private bl: THREE.BufferAttribute; stops: { from: THREE.Vector3; to: THREE.Vector3; far: number }[] = []; private down = [-0.02, 0.17, 0.2, 0, 0, 0, 0, 0]; private pale = shaderColor('goldPale'); private m = new THREE.Color();
	constructor(s: Stage) {
		const land = landscape(), g = new THREE.BufferGeometry(), time = this.time; g.setAttribute('position', new THREE.BufferAttribute(land.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(land.normal, 3)); g.setAttribute('aCorner', new THREE.BufferAttribute(land.corner, 3)); g.setAttribute('aChance', new THREE.BufferAttribute(land.chance, 1));
		this.rock = new THREE.ShaderMaterial({ vertexShader: rockVertex, fragmentShader: rockFragment, uniforms: { uTime: time, uFocus: { value: new V3() }, uFar: { value: 1 } }, transparent: true, premultipliedAlpha: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 4 }); s.add(new THREE.Mesh(g, this.rock));
		const lights = (pos: Float32Array, n: number, make: (i: number) => { c: THREE.Color; size: number; bright: number }) => { const rand = seeded(7), g = new THREE.BufferGeometry(), col = new Float32Array(n * 3), li = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const { c, size, bright } = make(i); c.toArray(col, 3 * i); li.set([size, bright, rand(), rand()], 4 * i); } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aColor', new THREE.BufferAttribute(col, 3)); g.setAttribute('aLight', new THREE.BufferAttribute(li, 4)); const p = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: lightVertex, fragmentShader: grainFragment, uniforms: { uTime: time, uPx: this.px }, transparent: true, depthWrite: false, blending: add })); p.frustumCulled = false; s.add(p); return p; };
		const chance = seeded(3), pale = [shaderColor('goldPale'), shaderColor('teal'), shaderColor('violet')], V = land.vertices;
		lights(V, V.length / 3, (i) => { const r = chance(), fade = Math.max(0, 1 - Math.abs(V[3 * i]) / 13) * Math.min(1, Math.max(0, (9 - V[3 * i + 2]) / 4)) * Math.min(1, Math.max(0, (V[3 * i + 2] + 8) / 4)); return { c: pale[r < 0.6 ? 0 : r < 0.8 ? 1 : 2], size: 1.7 + 3 * chance() ** 4, bright: (0.2 + 1.1 * chance() ** 3) * fade }; }).renderOrder = 3;
		const N = 520, sky = new Float32Array(N * 3); for (let i = 0; i < N; i++) sky.set([(chance() - 0.5) * 60, 2 + chance() * 26, -16 - chance() * 8], 3 * i); lights(sky, N, () => ({ c: pale[chance() < 0.75 ? 0 : 2], size: 0.7 + 1.3 * chance() ** 4, bright: 0.2 + 0.7 * chance() ** 2 })).renderOrder = -1;
		const pts = Array.from({ length: 701 }, (_, i) => { const p = trail.at(i / 700, new V3()); p.y += 0.03; return p; }), curve = new THREE.CatmullRomCurve3(pts); curve.getPointAt = curve.getPoint;
		for (const halo of [0, 1]) { const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 1400, 0.013, 10, false), new THREE.ShaderMaterial({ vertexShader: pathVertex, fragmentShader: pathFragment, uniforms: { uAt: this.at, uAhead: this.ahead, uTime: time, uHalo: { value: halo }, uFat: { value: halo ? 0.062 : 0 } }, transparent: true, depthWrite: !halo, blending: halo ? add : THREE.NormalBlending })); m.renderOrder = 4 + halo; s.add(m); }
		const beads = lights(Float32Array.from(this.spots.flatMap((p) => p.toArray())), this.n, () => ({ c: this.tones[0], size: 1, bright: 0 })); beads.renderOrder = 7; (beads.material as THREE.ShaderMaterial).depthTest = false; this.bc = beads.geometry.attributes.aColor as THREE.BufferAttribute; this.bl = beads.geometry.attributes.aLight as THREE.BufferAttribute;
		this.star = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTexture(), color: color(0xfff1cf), transparent: true, depthWrite: false, depthTest: false, blending: add })); this.star.position.set(0, SUMMIT + 0.08, 0); this.star.renderOrder = 8; s.add(this.star);
		this.stops.push({ from: new V3(-1.5, 10.4, 28.5), to: new V3(0, 2.4, 1), far: 1 });
		parts.forEach((p, i) => { const a = this.first[i], b = a + p.chapters.length - 1, mid = new V3(); for (let k = a; k <= b; k++) mid.addScaledVector(this.spots[k], 1 / p.chapters.length); let span = 0; for (let k = a; k <= b; k++) span = Math.max(span, Math.abs(this.spots[k].x - mid.x), 1.3 * Math.abs(this.spots[k].y - mid.y)); this.stops.push({ from: new V3(mid.x * 0.75 + (i % 2 ? 1.2 : -1.2), mid.y + 1.15 + 0.05 * i, mid.z + 4.6 + 1.9 * span), to: mid.clone().add(new V3(0, 0.25, 0)), far: 0.25 }); });
		this.stops.push({ from: new V3(1.4, SUMMIT + 1.3, 9.5), to: new V3(0, SUMMIT + 0.75, 0), far: 0.8 }); s.cam.fov = 34; s.cam.updateProjectionMatrix();
	}
	/** t: time, s: which stop (0 the whole mountain, 1–6 the parts, 7 the summit), u: how far up the trail the light has come, lit(k): how bright the light of chapter k is */
	view(st: Stage, t: number, s: number, u: number, lit: (k: number) => number) {
		const i = Math.min(this.stops.length - 2, Math.max(0, Math.floor(s))), f = s - i, a = this.stops[i], b = this.stops[i + 1], from = a.from.clone().lerp(b.from, f), to = a.to.clone().lerp(b.to, f), E = (x: number) => x * x * (3 - 2 * x), aside = E(clamp(Math.min(1, s, this.stops.length - 1 - s))); this.time.value = t; from.x += 0.22 * Math.sin(0.2 * t);
		st.cam.position.copy(from); st.cam.up.set(0, 1, 0); st.cam.lookAt(to); st.cam.setViewOffset(W, H, -0.2 * aside * W, -lerp(this.down[i], this.down[i + 1], f) * H, W, H); st.cam.updateMatrixWorld(); this.ahead.value = 0.24 + 0.66 * (1 - clamp(s)); this.at.value = u; this.rock.uniforms.uFocus.value.copy(to); this.rock.uniforms.uFar.value = lerp(a.far, b.far, f);
		for (let k = 0; k < this.n; k++) { const l = lit(k); this.m.copy(this.tones[this.partOf[k]]).lerp(this.pale, 0.15 + 0.45 * l); this.bc.setXYZ(k, this.m.r, this.m.g, this.m.b); this.bl.setX(k, 3.4 + 3.4 * l); this.bl.setY(k, 0.55 + 0.6 * (1 - clamp(s)) + 1.2 * l); } this.bc.needsUpdate = this.bl.needsUpdate = true; this.star.scale.setScalar((1.9 + 0.12 * Math.sin(0.9 * t)) * (1 + 0.9 * clamp(s - this.stops.length + 2)));
	}
	station(k: number) { return stationAt(k, this.n); }
	/** the same mountain with a free camera: from where to where, how far the light has come on the trail (u), how brightly the way ahead is lit, how much of the land is lit around the point looked at */
	trailAt(u: number) { return trail.at(u).add(new V3(0, 0.09, 0)); }
	look(st: Stage, t: number, from: THREE.Vector3, to: THREE.Vector3, o: { u?: number; ahead?: number; far?: number; lit: (k: number) => number; base?: number; off?: [number, number]; star?: number; k?: number }) {
		this.time.value = t; const c = st.cam, K = o.k ?? 1; c.position.copy(from); c.up.set(0, 1, 0); c.lookAt(to); if (o.off && (o.off[0] || o.off[1])) c.setViewOffset(W, H, -o.off[0], -o.off[1], W, H); else c.clearViewOffset(); c.updateMatrixWorld(); this.ahead.value = o.ahead ?? 0.9; this.at.value = o.u ?? 0; this.rock.uniforms.uFocus.value.copy(to); this.rock.uniforms.uFar.value = o.far ?? 1;
		for (let k = 0; k < this.n; k++) { const l = o.lit(k); this.m.copy(this.tones[this.partOf[k]]).lerp(this.pale, 0.15 + 0.45 * l); this.bc.setXYZ(k, this.m.r, this.m.g, this.m.b); this.bl.setX(k, 3.4 + 3.4 * l); this.bl.setY(k, K * ((o.base ?? 0.8) + 1.2 * l)); } this.bc.needsUpdate = this.bl.needsUpdate = true; this.star.scale.setScalar((1.9 + 0.12 * Math.sin(0.9 * t)) * (1 + (o.star ?? 0)));
	}
}
void seg;
