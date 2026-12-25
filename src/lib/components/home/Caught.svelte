<script lang="ts">
	// What homology sees: a wide sheet with one hole. Draw a loop on it and it pulls
	// itself tight. If it slips together and vanishes it was only the edge of a
	// patch; if it goes round the hole it is caught. Until someone draws, a point of
	// light draws loops of both kinds in turn.
	import { isFa, t } from '$lib/i18n';
	import Scene3D, { type SceneContext, type SceneHandle } from '$lib/components/three/Scene3D.svelte';
	import { DynTube } from '$lib/three/dynTube';
	import { disposeTree, dotTexture, glowBlending, dayDefine, color } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import { BEADS, perimeter, ring, tighten, winding, type Hole } from './bands';
	import { pace } from './rest';
	import { grainFragment, seeded, spectrumGLSL } from './stardust';

	const R0 = 0.72; // the hole
	const RIM = 1.04; // where a caught band sits

	// the height of the sheet, once for the graphics card and once for the bands
	const sheetGLSL = /* glsl */ `
		uniform float uTime;
		uniform vec2 uHole;
		uniform vec3 uRipple; // where a band has vanished, and how long ago
		float height(vec2 p) {
			float d = max(length(p - uHole), ${R0.toFixed(2)});
			float far = smoothstep(0.9, 4.0, d);
			float w = 0.2 * sin(0.62 * p.x + 0.45 * uTime + 0.4 * p.y) + 0.15 * sin(0.85 * p.y - 0.38 * uTime + 0.35 * p.x)
				+ 0.07 * sin(1.5 * p.x + 1.1 * p.y + 0.6 * uTime);
			float q = (d - 1.7) / 0.75;
			float h = w * far + 0.3 * exp(-q * q) - 1.15 * exp(-(d - ${R0.toFixed(2)}) / 0.17);
			float r = length(p - uRipple.xy);
			return h + 0.1 * exp(-2.2 * uRipple.z) * sin(9.0 * (r - 2.0 * uRipple.z)) * exp(-pow((r - 2.0 * uRipple.z) / 0.35, 2.0));
		}
	`;
	const sheetVertex = /* glsl */ `
		${sheetGLSL}
		varying vec3 vPos;
		varying vec3 vN;
		void main() {
			vec2 p = position.xz + uHole;
			float e = 0.02;
			float h = height(p);
			vN = normalize(vec3(height(p - vec2(e, 0.0)) - height(p + vec2(e, 0.0)), 2.0 * e, height(p - vec2(0.0, e)) - height(p + vec2(0.0, e))));
			vPos = vec3(p.x, h, p.y);
			gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
		}
	`;
	const sheetFragment = /* glsl */ `
		uniform float uTime;
		uniform vec2 uHole;
		uniform vec3 uRipple;
		uniform float uGlow; // the rim after a catch
		uniform vec2 uReach; // how far the sheet is seen, sideways and into the distance
		varying vec3 vPos;
		varying vec3 vN;
		${spectrumGLSL}
		float line(float x) {
			float w = fwidth(x);
			float d = abs(fract(x - 0.5) - 0.5) / max(w, 1e-4);
			return (1.0 - smoothstep(0.0, 1.25, d)) * (1.0 - smoothstep(0.2, 0.5, w));
		}
		void main() {
			vec3 N = normalize(vN);
			vec3 V = normalize(cameraPosition - vPos);
			float ndv = clamp(dot(N, V), 0.0, 1.0);
			float fres = pow(1.0 - ndv, 2.4);
			vec3 L = normalize(vec3(-0.35, 0.7, -0.75));
			float hv = max(dot(N, normalize(L + V)), 0.0);
			float spec = 0.75 * pow(hv, 90.0) + 0.3 * pow(hv, 16.0);
			float d = length(vPos.xz - uHole);
			vec3 sheen = spectrum(0.32 + 0.045 * vPos.x - 0.03 * vPos.z + 0.35 * N.x + 0.4 * N.z + 0.012 * uTime);
			#ifdef DAY
			// a sheet of silk on the paper: folds in soft shade, a breath of colour, a fine net
			float lit = 0.5 + 0.5 * dot(N, normalize(vec3(-0.5, 0.75, -0.35)));
			vec3 col = mix(vec3(1.0, 0.995, 0.98), sheen, 0.13 + 0.3 * fres) * (0.7 + 0.33 * smoothstep(0.35, 0.95, lit));
			col += (1.0 - col) * 0.7 * spec;
			#else
			vec3 col = vec3(0.012, 0.02, 0.05) + sheen * (0.05 + 0.6 * fres) + mix(sheen, vec3(1.0, 0.94, 0.85), 0.28 * spec) * spec * 0.5;
			#endif
			float g = max(line(vPos.x * 2.0), line(vPos.z * 2.0));
			#ifdef DAY
			col = mix(col, sheen * 0.75, g * 0.3);
			#else
			col += mix(sheen, vec3(0.8, 0.9, 1.0), 0.3) * g * 0.16;
			#endif
			// the hole: rose light at its lip, and nothing inside
			float lip = exp(-pow((d - ${(RIM - 0.06).toFixed(2)}) / 0.2, 2.0));
			#ifdef DAY
			col = mix(col, vec3(0.8, 0.2, 0.47), lip * (0.3 + 0.45 * uGlow));
			#else
			col += vec3(0.95, 0.5, 0.68) * lip * (0.1 + 0.42 * uGlow);
			#endif
			// the ring that runs out from where a band has vanished
			float r = length(vPos.xz - uRipple.xy) - 2.0 * uRipple.z;
			float ring = 0.6 * exp(-pow(r / 0.16, 2.0)) * exp(-2.4 * uRipple.z);
			#ifdef DAY
			col = mix(col, vec3(0.04, 0.53, 0.5), ring);
			#else
			col += vec3(0.37, 0.84, 0.81) * ring;
			#endif
			vec2 e = abs(vPos.xz - vec2(0.0, 0.0)) / uReach;
			float a = (1.0 - smoothstep(0.55, 1.0, e.x)) * (1.0 - smoothstep(0.4, 1.0, vPos.z < 0.0 ? e.y : 0.0));
			a *= smoothstep(${(R0 - 0.02).toFixed(2)}, ${(R0 + 0.3).toFixed(2)}, d); // the night below shows through
			gl_FragColor = vec4(col, a);
		}
	`;
	const dustVertex = /* glsl */ `
		${sheetGLSL}
		attribute vec2 aSeed;
		uniform float uPx;
		uniform vec2 uReach;
		varying vec3 vCol;
		varying float vAlpha;
		varying float vCore;
		${spectrumGLSL}
		void main() {
			vec2 p = position.xz;
			float d = length(p - uHole);
			vec3 w = vec3(p.x, height(p) + 0.02 + 0.35 * pow(aSeed.y, 6.0), p.y);
			vec4 vp = viewMatrix * vec4(w, 1.0);
			gl_Position = projectionMatrix * vp;
			vec2 e = abs(p) / uReach;
			float glint = pow(0.5 + 0.5 * sin(uTime * (0.6 + aSeed.x) + 60.0 * aSeed.y), 6.0);
			#ifdef DAY
			vCol = mix(spectrum(0.3 + 0.05 * p.x + 0.3 * aSeed.x), vec3(0.78, 0.54, 0.1), 0.55);
			#else
			vCol = mix(spectrum(0.3 + 0.05 * p.x + 0.3 * aSeed.x), vec3(1.0, 0.9, 0.7), 0.55);
			#endif
			vAlpha = step(0.85, d) * (0.12 + 0.8 * glint) * (1.0 - smoothstep(0.5, 1.0, e.x)) * (1.0 - smoothstep(0.35, 1.0, e.y));
			vCore = 0.4;
			gl_PointSize = uPx * (0.8 + 1.4 * aSeed.x) / vCore / -vp.z;
		}
	`;

	function setup(ctx: SceneContext): SceneHandle {
		const { THREE, scene, camera, renderer, canvas, container, reducedMotion, invalidate, label } = ctx;
		const uniforms = {
			uTime: { value: 3 },
			uHole: { value: new THREE.Vector2(0, 0) },
			uRipple: { value: new THREE.Vector3(0, 0, 9) },
			uGlow: { value: 0 },
			uReach: { value: new THREE.Vector2(9, 9) },
			uPx: { value: 1 }
		};
		const hole: Hole = { x: 0, z: 0, r: RIM };
		const height = (x: number, z: number) => {
			const T = uniforms.uTime.value;
			const d = Math.max(Math.hypot(x - hole.x, z - hole.z), R0);
			const s = Math.min(1, Math.max(0, (d - 0.9) / 3.1));
			const w = 0.2 * Math.sin(0.62 * x + 0.45 * T + 0.4 * z) + 0.15 * Math.sin(0.85 * z - 0.38 * T + 0.35 * x) + 0.07 * Math.sin(1.5 * x + 1.1 * z + 0.6 * T);
			return w * s * s * (3 - 2 * s) + 0.3 * Math.exp(-(((d - 1.7) / 0.75) ** 2)) - 1.15 * Math.exp(-(d - R0) / 0.17);
		};

		// ── the sheet: rings of points round the hole, close together near it ──
		const RINGS = 110;
		const SPOKES = 240;
		const pos = new Float32Array((RINGS + 1) * (SPOKES + 1) * 3);
		const idx: number[] = [];
		for (let i = 0; i <= RINGS; i++) {
			const rho = R0 + 19 * (i / RINGS) ** 2.1;
			for (let j = 0; j <= SPOKES; j++) {
				const a = (j / SPOKES) * Math.PI * 2;
				const k = 3 * (i * (SPOKES + 1) + j);
				pos[k] = rho * Math.cos(a);
				pos[k + 2] = rho * Math.sin(a);
				if (i < RINGS && j < SPOKES) {
					const p = i * (SPOKES + 1) + j;
					idx.push(p, p + 1, p + SPOKES + 1, p + 1, p + SPOKES + 2, p + SPOKES + 1);
				}
			}
		}
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		geo.setIndex(idx);
		const sheet = new THREE.Mesh(
			geo,
			new THREE.ShaderMaterial({ defines: dayDefine(), vertexShader: sheetVertex, fragmentShader: sheetFragment, uniforms, transparent: true, side: THREE.DoubleSide })
		);
		sheet.frustumCulled = false;
		scene.add(sheet);

		const rand = seeded(1895);
		const GRAINS = 2600;
		const grains = new Float32Array(GRAINS * 3);
		const seeds = new Float32Array(GRAINS * 2).map(() => rand());
		for (let i = 0; i < GRAINS; i++) {
			grains[3 * i] = (rand() - 0.5) * 20;
			grains[3 * i + 2] = 6 - rand() * 14;
		}
		const dustGeo = new THREE.BufferGeometry();
		dustGeo.setAttribute('position', new THREE.BufferAttribute(grains, 3));
		dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 2));
		const dust = new THREE.Points(
			dustGeo,
			new THREE.ShaderMaterial({ defines: dayDefine(), vertexShader: dustVertex, fragmentShader: grainFragment, uniforms, transparent: true, depthWrite: false, blending: glowBlending() })
		);
		dust.frustumCulled = false;
		dust.renderOrder = 4;
		scene.add(dust);

		// ── bands ─────────────────────────────────────────────────────────────
		const SAMPLES = BEADS * 2;
		interface Band {
			beads: Float32Array;
			tube: DynTube;
			/** times round the hole */
			w: number;
			age: number;
			speed: number;
			/** fading away since */
			gone: number;
			name: ReturnType<typeof label>;
		}
		let bands: Band[] = [];
		const lift = 0.055;
		function lay(b: Band) {
			const { beads, tube } = b;
			const p = tube.points;
			for (let k = 0; k < SAMPLES; k++) {
				const i = k >> 1;
				const j = (i + 1) % BEADS;
				let x = beads[2 * i];
				let z = beads[2 * i + 1];
				if (k & 1) {
					// halfway, on a smooth curve through the beads
					const a = (i - 1 + BEADS) % BEADS;
					const c = (i + 2) % BEADS;
					x = (9 * (x + beads[2 * j]) - beads[2 * a] - beads[2 * c]) / 16;
					z = (9 * (z + beads[2 * j + 1]) - beads[2 * a + 1] - beads[2 * c + 1]) / 16;
				}
				p[3 * k] = x;
				p[3 * k + 1] = height(x, z) + lift;
				p[3 * k + 2] = z;
			}
			tube.update();
		}
		const setAlpha = (o: DynTube, a: number) => {
			o.group.traverse((m) => {
				const u = ((m as import('three').Mesh).material as import('three').ShaderMaterial | undefined)?.uniforms;
				if (!u) return;
				if (u.uIntensity) u.uIntensity.value = a;
			});
			o.visible = a > 0.01;
		};
		const className = (w: number) => (w === 0 ? '0' : `${w < 0 ? '-' : ''}${Math.abs(w) === 1 ? '' : Math.abs(w)}a`);
		function release(path: number[]) {
			const beads = ring(path);
			tighten(beads, hole, 4); // smooths an unsteady hand
			const w = winding(beads, hole);
			const tube = new DynTube(SAMPLES, { color: w ? 'gold' : 'teal', radius: 0.036, closed: true, haloScale: 3.4, xray: 0.2 });
			scene.add(tube.group);
			const name = label([0, -99, 0], tex(`[\\gamma] = ${className(w)}`), { className: w ? 'gold' : 'teal' });
			const b: Band = { beads, tube, w, age: 0, speed: 0, gone: -1, name };
			bands.push(b);
			lay(b);
			// a new catch lets the older ones go
			if (w) for (const o of bands) if (o !== b && o.w && o.gone < 0) o.gone = 0;
		}
		function drop(b: Band) {
			scene.remove(b.tube.group);
			disposeTree(b.tube.group);
			b.name.remove();
			bands = bands.filter((o) => o !== b);
		}

		// ── the pen: a line that follows the pointer (or the point of light) ──
		const pen = new DynTube(140, { color: 'goldBright', radius: 0.036, haloScale: 3.4, xray: 0.2 });
		pen.visible = false;
		scene.add(pen.group);
		const tip = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: color(0xfff1cf), transparent: true, depthWrite: false, depthTest: false, blending: glowBlending() }));
		tip.scale.setScalar(0.75);
		tip.visible = false;
		tip.renderOrder = 9;
		scene.add(tip);
		let line: number[] = [];
		function layPen() {
			const n = line.length / 2;
			pen.visible = n > 2;
			if (n <= 2) return;
			const p = pen.points;
			for (let k = 0; k < pen.samples; k++) {
				const x = (k / (pen.samples - 1)) * (n - 1);
				const i = Math.min(n - 2, Math.floor(x));
				const f = x - i;
				const px = line[2 * i] + (line[2 * i + 2] - line[2 * i]) * f;
				const pz = line[2 * i + 1] + (line[2 * i + 3] - line[2 * i + 1]) * f;
				p[3 * k] = px;
				p[3 * k + 1] = height(px, pz) + lift;
				p[3 * k + 2] = pz;
			}
			pen.update();
			tip.position.set(p[p.length - 3], p[p.length - 2], p[p.length - 1]);
		}
		/** a line may not cross the hole: it runs along its rim */
		function extend(x: number, z: number) {
			const d = Math.hypot(x - hole.x, z - hole.z);
			if (d < RIM) [x, z] = d < 1e-6 ? [hole.x + RIM, hole.z] : [hole.x + ((x - hole.x) * RIM) / d, hole.z + ((z - hole.z) * RIM) / d];
			const n = line.length;
			if (n && Math.hypot(x - line[n - 2], z - line[n - 1]) < 0.05) return;
			line.push(x, z);
		}

		const ndc = new THREE.Vector2();
		const ray = new THREE.Raycaster();
		const hit = new THREE.Vector3();
		const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
		function under(e: PointerEvent): boolean {
			const r = canvas.getBoundingClientRect();
			ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
			ray.setFromCamera(ndc, camera);
			ground.constant = 0;
			if (!ray.ray.intersectPlane(ground, hit)) return false;
			ground.constant = -height(hit.x, hit.z);
			if (Math.hypot(hit.x - hole.x, hit.z - hole.z) > RIM) ray.ray.intersectPlane(ground, hit);
			return hit.z > -uniforms.uReach.value.y * 0.8;
		}
		let drawing = -1;
		let quiet = 99; // seconds since the reader last drew
		const down = (e: PointerEvent) => {
			if (e.button !== 0 || drawing >= 0 || !under(e)) return;
			drawing = e.pointerId;
			canvas.setPointerCapture(drawing);
			line = [];
			demo.t = -1;
			extend(hit.x, hit.z);
			invalidate();
		};
		const move = (e: PointerEvent) => {
			if (e.pointerId !== drawing || !under(e)) return;
			extend(hit.x, hit.z);
			quiet = 0;
			invalidate();
		};
		const up = (e: PointerEvent) => {
			if (e.pointerId !== drawing) return;
			drawing = -1;
			// a finger that scrolls the page has not drawn anything
			if (e.type === 'pointerup' && line.length > 16 && perimeter(line) > 1) release(line);
			line = [];
			quiet = 0;
			invalidate();
		};
		canvas.style.cursor = 'crosshair';
		canvas.style.touchAction = 'pan-y';
		canvas.addEventListener('pointerdown', down);
		canvas.addEventListener('pointermove', move);
		canvas.addEventListener('pointerup', up);
		canvas.addEventListener('pointercancel', up);

		// ── the demonstration ─────────────────────────────────────────────────
		const demo = { t: -1, wait: 0.8, n: 0, path: [] as number[] };
		const DRAW = 1.9;
		function plan() {
			const round = demo.n % 2 === 0;
			demo.n++;
			const away = hole.x > 0 ? -1 : 1;
			const [cx, cz] = round ? [hole.x + 0.15 * away, hole.z + 0.1] : narrow ? [hole.x + 0.2, hole.z + 3.1] : [hole.x + away * (3.1 + rand() * 0.4), hole.z + 2 + 0.4 * rand()];
			const r = round ? (narrow ? 1.5 : 2.3) : narrow ? 1 : 1.2;
			const [a, b, c, s] = [rand() * 6.28, rand() * 6.28, rand() * 6.28, rand() < 0.5 ? 1 : -1];
			demo.path = [];
			for (let i = 0; i <= 150; i++) {
				const f = (i / 150) * Math.PI * 2;
				const k = r * (1 + 0.16 * Math.sin(2 * f + b) + 0.08 * Math.sin(3 * f + c));
				demo.path.push(cx + 1.18 * k * Math.cos(a + s * f), cz + 0.86 * k * Math.sin(a + s * f));
			}
		}

		// ── framing ──
		let W = 0;
		let H = 0;
		let narrow = false;
		function frame() {
			const w = container.clientWidth;
			const h = container.clientHeight;
			if (w === W && h === H) return false;
			[W, H] = [w, h];
			narrow = w < h * 1.05;
			const side = isFa() ? -1 : 1;
			hole.x = narrow ? 0 : 2.5 * side;
			hole.z = narrow ? 0.4 : 0;
			uniforms.uHole.value.set(hole.x, hole.z);
			uniforms.uReach.value.set(narrow ? 5 : 10.5, narrow ? 7.5 : 8.5);
			camera.position.set(0, narrow ? 8.6 : 5.6, narrow ? 11 : 9.8);
			camera.lookAt(0, 0, narrow ? -2.9 : -1.2);
			uniforms.uPx.value = renderer.getPixelRatio() * 22;
			for (const b of [...bands]) drop(b);
			demo.t = -1;
			line = [];
			return true;
		}
		frame();
		if (reducedMotion) {
			// both outcomes at once, standing still
			plan();
			release(demo.path);
			tighten(bands[0].beads, hole, 2600);
			lay(bands[0]);
			plan();
			release(demo.path);
			uniforms.uGlow.value = 0.6;
			tighten(bands[1].beads, hole, 160);
			lay(bands[1]);
		}
		const at = new THREE.Vector3();

		const rest = pace(reducedMotion);
		return {
			update(_t, raw) {
				const dt = Math.min(raw, 0.1);
				const fresh = frame();
				const m = rest.step(dt);
				uniforms.uTime.value += dt * m;
				uniforms.uRipple.value.z += dt;
				quiet += dt;

				// a point of light draws when nobody else does
				if (m > 0.5 && drawing < 0 && quiet > 7) {
					if (demo.t < 0) {
						demo.wait -= dt;
						if (demo.wait < 0) {
							plan();
							line = [];
							demo.t = 0;
						}
					} else {
						demo.t += dt / DRAW;
						const e = Math.min(1, demo.t);
						const upTo = Math.floor((e * e * (3 - 2 * e) * 0.35 + e * 0.65) * 150);
						line = demo.path.slice(0, 2 * (upTo + 1));
						if (demo.t >= 1) {
							release(demo.path);
							line = [];
							demo.t = -1;
							demo.wait = 5.2;
						}
					}
				}
				layPen();
				tip.visible = pen.visible;

				let busy = fresh || drawing >= 0 || demo.t >= 0;
				for (const b of [...bands]) {
					b.age += dt;
					if (b.gone >= 0) {
						b.gone += dt;
						const a = 1 - b.gone / 0.9;
						if (a <= 0) {
							drop(b);
							continue;
						}
						setAlpha(b.tube, a);
						b.name.show(false);
					}
					if (b.age < 9) {
						// slowly at first, then faster and faster, as rubber does
						b.speed = Math.min(14, b.speed + dt * 9);
						if (b.age > 0.35) tighten(b.beads, hole, Math.max(1, Math.round(b.speed * dt * 60)));
						busy = true;
					}
					lay(b);
					let [x, z] = [0, 0];
					for (let i = 0; i < BEADS; i++) [x, z] = [x + b.beads[2 * i] / BEADS, z + b.beads[2 * i + 1] / BEADS];
					const size = perimeter(b.beads);
					if (!b.w && size < 0.12) {
						uniforms.uRipple.value.set(x, z, 0);
						drop(b);
						continue;
					}
					// its class is written beside it: on the near side of the hole, or under the band
					if (b.w) at.set(hole.x, 0, hole.z + 1.9);
					else at.set(x, height(x, z) + 0.2, z + size / 5 + 0.45);
					b.name.position.copy(at);
				}
				const held = bands.some((b) => b.w && b.gone < 0 && b.age > 1);
				uniforms.uGlow.value += ((held ? 1 : 0) - uniforms.uGlow.value) * (1 - Math.exp(-dt * 2.5));
				return m > 0 || busy;
			},
			dispose() {
				rest.dispose();
				canvas.removeEventListener('pointerdown', down);
				canvas.removeEventListener('pointermove', move);
				canvas.removeEventListener('pointerup', up);
				canvas.removeEventListener('pointercancel', up);
			}
		};
	}
</script>

<Scene3D
	{setup}
	height={600}
	controls={false}
	camera={{ position: [0, 5, 10], fov: 34 }}
	label={t(
		'A wide dark sheet with one hole. A loop drawn on it pulls itself tight: it vanishes, unless it goes round the hole',
		'سطحی گسترده و تاریک با یک حفره. طوقه‌ای که روی آن کشیده شود خودش را جمع می‌کند و ناپدید می‌شود، مگر آنکه گردِ حفره باشد'
	)}
/>
