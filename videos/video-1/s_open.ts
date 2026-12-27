// the opening's own scenes: the staircase, the people, and four signs of glass that bend into a ring
import { THREE, type Shot, words, seg, ease, lerp, key, clamp, win, TAU } from './eng';
import { glassMesh, setGlassFade } from '$lib/three/materials';
import { people } from '$lib/content/people';
import { Endless } from './endless';
import { Thread } from './thread';
const w = words('begin'), o_ = words('open'), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** a bar with round ends that can grow, thicken and bend: glass, rebuilt every frame */
class Bar {
	mesh: THREE.Group; g = new THREE.BufferGeometry(); u: any; private rows: [number, number, number][] = [];
	constructor(public hue: number, private na = 56, private nc = 18, private nb = 64) {
		for (let i = 0; i <= nc; i++) this.rows.push([-1, i / nc - 1, 0]); for (let i = 1; i < na; i++) this.rows.push([(2 * i) / na - 1, 0, 0]); for (let i = 0; i <= nc; i++) this.rows.push([1, i / nc, 0]);
		const R = this.rows.length, U: number[] = [], I: number[] = []; for (let i = 0; i < R; i++) for (let j = 0; j <= nb; j++) { U.push(i / (R - 1), j / nb); if (i < R - 1 && j < nb) { const a = i * (nb + 1) + j, b = a + nb + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } }
		this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * R * (nb + 1)), 3)); this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(3 * R * (nb + 1)), 3)); this.g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); this.g.setIndex(I); this.shape(0.5, 0.135, 0); this.mesh = glassMesh(this.g, { film: 1.25, grid: [0, 0], gridStrength: 0, hue }); this.mesh.traverse((m) => (m.frustumCulled = false)); this.mesh.children[0].renderOrder = 1.9; this.u = this.mesh.userData.materials[0].uniforms;
	}
	/** half its length, its radius, and how much it is bent (1 / the radius of the bend) */
	shape(h: number, r: number, k: number, cap = 1) {
		const P = this.g.attributes.position as THREE.BufferAttribute, N = this.g.attributes.normal as THREE.BufferAttribute; let n = 0; for (const [e, c] of this.rows) { const s = e * h, th = (c * Math.PI) / 2, a = k * s, x = k > 1e-5 ? Math.sin(a) / k : s, y = k > 1e-5 ? -(1 - Math.cos(a)) / k : 0, tx = Math.cos(a), ty = -Math.sin(a), nx = Math.sin(a), ny = Math.cos(a), st = Math.sin(th), ct = Math.cos(th); for (let j = 0; j <= this.nb; j++, n++) { const b = (TAU * j) / this.nb, cb = Math.cos(b) * ct, sb = Math.sin(b) * ct, X = st * tx + cb * nx, Y = st * ty + cb * ny; P.setXYZ(n, x + r * (cap * st * tx + cb * nx), y + r * (cap * st * ty + cb * ny), r * sb); N.setXYZ(n, X, Y, sb); } } P.needsUpdate = N.needsUpdate = true;
	}
}

/** the closed hoop, one piece, so that no seam shows */
class Hoop {
	mesh: THREE.Group; g = new THREE.BufferGeometry(); constructor(public R: number, hue: number, private n = 320, private m = 128) {
		const U: number[] = [], I: number[] = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { U.push(i / n, j / m); if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } } this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * (n + 1) * (m + 1)), 3)); this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(3 * (n + 1) * (m + 1)), 3)); this.g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); this.g.setIndex(I); this.shape(0.4); this.mesh = glassMesh(this.g, { film: 1.25, grid: [0, 0], gridStrength: 0, hue }); this.mesh.traverse((q) => (q.frustumCulled = false)); }
	shape(r: number) { const P = this.g.attributes.position as THREE.BufferAttribute, N = this.g.attributes.normal as THREE.BufferAttribute; let k = 0; for (let i = 0; i <= this.n; i++) { const a = (TAU * i) / this.n, c = Math.cos(a), s = Math.sin(a); for (let j = 0; j <= this.m; j++, k++) { const b = (TAU * j) / this.m, x = Math.cos(b), z = Math.sin(b); P.setXYZ(k, (this.R + r * x) * c, (this.R + r * x) * s, r * z); N.setXYZ(k, x * c, x * s, z); } } P.needsUpdate = N.needsUpdate = true; }
}

export const shots: Record<string, Shot> = {
	// a staircase that can't exist: the one of the landing page
	step: {
		a: 13.55, b: 17.85,
		make(s) {
			const X = new Endless(); s.add(X.root); X.camera(s.cam, 3.75, 0, -0.18);
			s.on((t) => { const x = 3 + (t - (13.55 + 36.4 / 60)) / (33.35 / 60); X.at(t, x, 1, 1); });
		}
	},
	// the people who mostly never met, and the thread that runs through all of them
	people: {
		a: 18.75, b: 32.15,
		async make(s) {
			const born = (d: string) => { const m = d.match(/\d+/)!; return +m[0] * (/BC/.test(d) ? -1 : 1); }, L = Object.values(people).sort((a, b) => born(a.dates) - born(b.dates)), P0 = L.findIndex((p) => p.key === 'poincare'); if (P0 < 0) throw new Error('Poincaré is missing');
			// columns by time; Poincaré in the middle of his
			const rows = 5, sx = 1.52, sy = 1.98, at: THREE.Vector3[] = [], col0 = Math.floor(P0 / rows), h = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
			for (let c = 0; c * rows < L.length; c++) { const ids = [...Array(rows).keys()].map((r) => c * rows + r).filter((i) => i < L.length), ord = [2, 0, 4, 1, 3].map((r) => ids[r]).filter((i) => i !== undefined), n = ids.length; if (c === col0) { const j = ord.indexOf(P0); [ord[j], ord[2]] = [ord[2], ord[j]]; } ord.forEach((i, r) => { at[i] = V3((c - col0) * sx + (i === P0 ? 0 : 0.34 * (h(i) - 0.5)), (r - (n - 1) / 2) * sy + (c % 2 !== col0 % 2 ? 0.62 : 0) + (i === P0 ? 0 : 0.16 * (h(i + 99) - 0.5)), i === P0 ? 0 : -0.55 + 0.75 * h(i + 7)); }); }
			const tl = new THREE.TextureLoader(), quad = new THREE.PlaneGeometry(1, 1), vs = `varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`; await document.fonts.load("500 60px 'EB Garamond'"); await document.fonts.ready;
			const F = await Promise.all(L.map(async (p, i) => {
				const T = await tl.loadAsync(`/portraits/${p.key}.webp`); T.colorSpace = THREE.NoColorSpace; T.anisotropy = 8; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter;
				const im = new THREE.Mesh(quad, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { m: { value: T }, k: { value: 0 }, w: { value: 0 }, b: { value: 0 } }, vertexShader: vs, fragmentShader: `uniform sampler2D m; uniform float k,w,b; varying vec2 q; void main(){ vec3 c=texture2D(m,q).rgb; c=max(c-.012,0.)*1.02; vec2 d=(q-vec2(.5,.52))/vec2(.50,.53); float r=length(d), v=1.-smoothstep(.80,1.02,r), sh=1.-smoothstep(.50,.92,r); c=mix(c*.80,c*1.04+c*c*.06,w); float a=sh*.97*b; gl_FragColor=vec4(c*v*k+vec3(.036,.053,.112)*a*(1.-v*smoothstep(.0,.25,c.r)),a); }` })); im.scale.setScalar(1.42);
				const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 224; const g = cv.getContext('2d')!; g.textAlign = 'center'; g.fillStyle = '#efe9da'; let fs = 92; do g.font = `500 ${fs}px 'EB Garamond'`; while (g.measureText(p.name).width > 960 && (fs -= 4)); g.fillText(p.name, 512, 88); g.fillStyle = '#c9a869'; g.font = "400 70px 'EB Garamond'"; g.fillText(p.dates, 512, 182); const N = new THREE.CanvasTexture(cv); N.colorSpace = THREE.NoColorSpace; N.anisotropy = 8;
				const tx = new THREE.Mesh(quad, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { m: { value: N }, k: { value: 0 } }, vertexShader: vs, fragmentShader: `uniform sampler2D m; uniform float k; varying vec2 q; void main(){ vec4 c=texture2D(m,q); gl_FragColor=vec4(c.rgb,c.a*k); }` })); tx.scale.set(1.5, 1.5 * (224 / 1024), 1);
				im.position.copy(at[i]); tx.position.copy(at[i]).add(V3(0, -0.9, 0.01)); im.renderOrder = 10 + at[i].z; tx.renderOrder = 10.0005 + at[i].z; s.add(im); s.add(tx); return { im, tx };
			}));
			// from everyone a thread to someone later, near by; the whole of history hangs together
			const E: [number, number][] = [], deg = L.map(() => 0); L.forEach((_, i) => { const near = L.map((_, j) => j).filter((j) => j > i && at[j].x > at[i].x + 0.5).sort((a, b) => at[a].distanceTo(at[i]) + 0.55 * deg[a] - at[b].distanceTo(at[i]) - 0.55 * deg[b]); near.slice(0, h(i + 31) < 0.34 ? 2 : 1).forEach((j) => { E.push([i, j]); deg[j]++; }); }); L.forEach((_, j) => { if (!deg[j] && at[j].x > at[0].x + 1.2) { const i = L.map((_, i) => i).filter((i) => at[i].x < at[j].x - 0.5).sort((a, b) => at[a].distanceTo(at[j]) - at[b].distanceTo(at[j]))[0]; E.push([i, j]); deg[j]++; } });
			const under = o_('and underneath') + 0.15, X0 = Math.min(...at.map((p) => p.x)), X1 = Math.max(...at.map((p) => p.x)), when = (x: number) => under + 2.05 * Math.pow((x - X0) / (X1 - X0), 0.8), H_ = E.map(([i, j], n) => { const a = at[i].clone().add(V3(0, -0.05, -0.1)), b = at[j].clone().add(V3(0, -0.05, -0.1)), m = a.clone().lerp(b, 0.5), d = b.clone().sub(a), sg = n % 2 ? 1 : -1; m.x += -d.y * 0.2 * sg; m.y += d.x * 0.2 * sg; const cu = new THREE.QuadraticBezierCurve3(a, m, b), th = new Thread(70, { phase: h(n + 5), speed: 0.2, waves: 0.8, hue: h(n + 60) * 0.5, order: 5, depth: false, width: 1.15, halo: 15 }); th.lay((x, o) => void cu.getPoint(x, o)); s.add(th.mesh); return { th, t: when(at[i].x), d: 0.9 }; });
			const lit = L.map((_, j) => Math.min(...E.map(([i, k], n) => (k === j ? H_[n].t + 0.75 : i === j ? H_[n].t : 1e9)))), sh = o_('it grew out'), yr = o_('a little over a hundred'), xa = at[0].x + 2.35, XM = (X0 + X1) / 2, YM = (Math.min(...at.map((p) => p.y)) + Math.max(...at.map((p) => p.y))) / 2, all_ = L.map(() => 1), cap_ = L.map(() => 1), pr = V3();
			s.on((t) => {
				const x = key(t, [[s.a - 1.2, xa - 1.2], [o_('they were studied') + 0.4, xa + 3.9], [under + 1.4, XM - 0.12], [sh + 0.35, XM], [yr + 1.0, 0], [s.b + 3, 0]]), d = key(t, [[s.a - 1, 12.0], [o_('they were studied'), 12.5], [under + 1.7, 31.2], [sh + 0.35, 31.4], [yr + 1.4, 8.6], [s.b + 1.5, 7.6]]), y = key(t, [[s.a, -0.84], [under - 0.9, -0.84], [under + 1.7, YM], [sh, YM], [yr + 1, -0.18]]), yaw = key(t, [[s.a - 1, 0.2], [under + 1, -0.06], [s.b + 1, 0.05]]); s.cam.position.set(x + d * Math.sin(yaw), y, d * Math.cos(yaw)); s.cam.up.set(0, 1, 0); s.cam.lookAt(x, y, 0); s.cam.updateMatrixWorld();
				const focus = seg(t, sh + 0.6, yr + 1.2), near = 1 - seg(d, 12.7, 17);
				// nobody is ever cut off by the frame: a portrait, with its name, lights up only once all of it is inside the picture
				at.forEach((p, i) => { const [cx, cy] = s.px(pr.copy(p)), [rx] = s.px(pr.copy(p).add(V3(1, 0, 0))), u = Math.abs(rx - cx), hw = u * lerp(0.7, 0.76, near), dn = u * lerp(0.7, 1.08, near); all_[i] = ease(clamp((Math.min(cx - hw, 1920 - cx - hw, cy - 0.68 * u, 1080 - cy - dn) - 4) / (0.22 * u))); cap_[i] = ease(clamp((Math.min(cx - 0.76 * u, 1920 - cx - 0.76 * u, 1080 - cy - 1.08 * u) - 4) / (0.22 * u))); /* and its name only once the whole name is */ });
				F.forEach(({ im, tx }, i) => { const p = at[i], on = all_[i] * seg(t, s.a - 0.6 + 0.09 * Math.max(0, p.x - at[0].x) + 0.35 * h(i + 3), s.a + 0.5 + 0.09 * Math.max(0, p.x - at[0].x) + 0.35 * h(i + 3)), g = seg(t, lit[i] - 0.1, lit[i] + 0.9), ce = i === P0 ? 1 : 0, k = on * lerp(lerp(0.8, 1, g), ce ? 1.12 : 0.42, focus), mi = im.material as THREE.ShaderMaterial; mi.uniforms.k.value = k; mi.uniforms.b.value = on; mi.uniforms.w.value = g * (ce ? 1 : 1 - 0.7 * focus); (tx.material as THREE.ShaderMaterial).uniforms.k.value = Math.min(on, cap_[i]) * near * lerp(1, ce ? 1 : 0.35, focus); tx.visible = near > 0.003; im.rotation.y = tx.rotation.y = yaw * 0.7; });
				H_.forEach(({ th, t: u, d: dd }, n) => th.at(t, seg(t, u, u + dd), (1 - 0.45 * focus * (E[n].includes(P0) ? 0 : 1)) * Math.min(all_[E[n][0]], all_[E[n][1]])));
			});
		}
	},
	// four signs of glass; then every stroke bends, and together they close into a ring
	signs: {
		a: 55.431, b: 63.431,
		make(s) {
			const T = [w('add'), w('subtract'), w('multiply'), w('divide')], all = w('we can build everything'), R = 1.42, r = 0.59, K = 1.95; T.forEach((t, i) => s.cue(t - 0.05, 'sign', { v: i, p: -0.6 + 0.4 * i })); s.cue(all + 0.3, 'gather', { d: 1.8 });
			// [sign, angle in the sign, half length, height in the sign, delay, place on the ring in degrees]
			const D: [number, number, number, number, number, number][] = [[0, 0, 0.47, 0, 0, 157.5], [0, Math.PI / 2, 0.47, 0, 0.2, 202.5], [1, 0, 0.47, 0, 0, 112.5], [2, Math.PI / 4, 0.47, 0, 0, 67.5], [2, -Math.PI / 4, 0.47, 0, 0.2, 247.5], [3, 0, 0.47, 0, 0, 337.5], [3, 0, 0.0001, 0.42, 0.18, 22.5], [3, 0, 0.0001, -0.42, 0.3, 292.5]], hues = [0.02, 0.2, 0.4, 0.6], B = D.map((d) => { const b = new Bar(hues[d[0]]); b.mesh.matrixAutoUpdate = false; s.add(b.mesh); return b; }), M = new Hoop(R, 0.12); M.mesh.matrixAutoUpdate = false; s.add(M.mesh);
			const m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), p1 = V3(), p2 = V3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), S = V3(), E = new THREE.Euler();
			s.on((t) => {
				const fat = key(t, [[all + 0.75, 0], [all + 1.9, 1]]), shut = t > all + 1.18, tilt = new THREE.Matrix4().makeRotationFromEuler(E.set(-0.86, 0, 0)).multiply(new THREE.Matrix4().makeRotationZ(-0.16 * (t - all))); 
				B.forEach((b, j) => { const [i, an, h, y, dl, ph] = D[j], e = seg(t, T[i] - 0.25 + dl, T[i] + 0.6 + dl), q = key(t, [[all - 0.1 + 0.025 * j, 0], [all + 1.0 + 0.025 * j, 1]]);
					m1.makeRotationFromEuler(E.set(0.12 * Math.sin(0.7 * t + i), lerp(-1.1, 0, seg(t, T[i] - 0.25, T[i] + 0.9)) + 0.3 * Math.sin(0.55 * t + 0.8 * i - 1), 0)).setPosition((i - 1.5) * K, 0.05 * Math.sin(0.9 * t + 1.1 * i), 0); m2.makeRotationZ(an).setPosition(0, y, 0); m1.multiply(m2).decompose(p1, q1, S);
					const f = (ph * Math.PI) / 180; m2.makeRotationZ(f - Math.PI / 2).setPosition(R * Math.cos(f), R * Math.sin(f), 0); m2.premultiply(tilt).decompose(p2, q2, S); if (q1.dot(q2) < 0) q2.set(-q2.x, -q2.y, -q2.z, -q2.w);
					p1.lerp(p2, q); p1.z += 0.5 * Math.sin(Math.PI * q) * (j % 2 ? 1 : 0.2); q1.slerp(q2, q); b.mesh.matrix.compose(p1, q1, S.setScalar(1)); b.mesh.matrixWorldNeedsUpdate = true; const dot = h < 0.01; b.shape(lerp(h * lerp(0.35, 1, e), (R * Math.PI) / 8, q), lerp(0.135 * (dot ? lerp(1.22, 1, q) : 1) * lerp(0.6, 1, e), r, fat), q / R, 1); b.u.uHue.value = lerp(b.hue, 0.12, q); setGlassFade(b.mesh, shut ? 0 : e); }); M.mesh.visible = shut; if (shut) { M.shape(lerp(0.135, r, fat)); M.mesh.matrix.copy(tilt); M.mesh.matrixWorldNeedsUpdate = true; }
				s.orbit(0, 0, key(t, [[s.a, 13.2], [all, 12.9], [s.b, 12.1]]));
			});
		}
	}
};
void clamp; void win;
