<script lang="ts">
	// Poincaré's sentence as a picture: a mug and a doughnut made of the same dust.
	// Every grain has its place in both; it rests in one, drifts over to the other,
	// rests, and drifts back, so that both shapes are always there.
	import { glowBlending, dayDefine } from '$lib/three/materials';
	import { t } from '$lib/i18n';
	import Scene3D, { type SceneContext, type SceneHandle } from '$lib/components/three/Scene3D.svelte';
	import { surfaceGeometry, torus } from '$lib/three/surfaces';
	import { mug } from '$lib/three/everyday';
	import { pace } from './rest';
	import { spectrumGLSL, grainFragment, scatter, seeded } from './stardust';
	import { turnable } from './turn';

	const vertex = /* glsl */ `
		attribute vec3 aMug;
		attribute vec3 aMugN;
		attribute vec3 aRing;
		attribute vec3 aRingN;
		attribute vec4 aSeed;
		uniform mat4 uMug;
		uniform mat4 uRing;
		uniform float uTime;
		uniform float uPx;
		uniform float uUpright;
		uniform vec3 uPointer; // where the pointer is (clip space) and how strongly it stirs
		uniform float uAspect;
		varying vec3 vCol;
		varying float vAlpha;
		varying float vCore;
		${spectrumGLSL}
		float ease(float x) { return x * x * (3.0 - 2.0 * x); }
		void main() {
			const float REST = 0.33;
			const float FLY = 0.17;
			float ph = fract(aSeed.x + uTime * 0.03);
			float back = step(0.5, ph);
			float u = clamp((ph - 0.5 * back - REST) / FLY, 0.0, 1.0);
			float k = mix(ease(u), 1.0 - ease(u), back);
			float fly = sin(3.14159 * u);

			vec3 a = (uMug * vec4(aMug, 1.0)).xyz;
			vec3 b = (uRing * vec4(aRing, 1.0)).xyz;
			vec3 na = mat3(uMug) * aMugN;
			vec3 nb = mat3(uRing) * aRingN;
			vec3 ca = uMug[3].xyz;
			vec3 cb = uRing[3].xyz;
			vec3 mid = mix(ca, cb, k);
			vec3 d = mix(a, b, k) - mid;
			// on the way the dust narrows into two streams, out and home, that wind round each other
			float w = 3.14159 * (k + back) + 0.9 * sin(0.17 * uTime) + (aSeed.y - 0.5) * 1.5;
			vec3 across = mix(vec3(0.0, 1.0, 0.0), vec3(1.0, 0.0, 0.0), uUpright);
			d *= 1.0 - 0.9 * fly;
			d += fly * (0.4 + 0.22 * aSeed.w * aSeed.w) * (across * cos(w) + vec3(0.0, 0.0, 1.0) * sin(w));
			d += fly * 0.1 * (vec3(aSeed.y, aSeed.z, aSeed.w) - 0.5);
			vec3 p = mid + d;

			vec3 N = normalize(mix(na, nb, k));
			vec3 V = normalize(cameraPosition - p);
			float rim = pow(1.0 - abs(dot(N, V)), 1.7);
			float twinkle = 0.75 + 0.25 * sin(uTime * (0.8 + 2.0 * aSeed.w) + 40.0 * aSeed.z);
			float along = dot(p, mix(vec3(1.0, 0.0, 0.0), vec3(0.0, -1.0, 0.0), uUpright));
			vec3 sheen = spectrum(0.32 + 0.085 * along + 0.16 * N.y + 0.1 * N.x + 0.25 * (aSeed.y - 0.5) * fly + 0.01 * uTime);
			#ifdef DAY
			vec3 gold = vec3(0.66, 0.42, 0.03);
			#else
			vec3 gold = vec3(1.0, 0.84, 0.55);
			#endif
			vCol = mix(sheen, gold, clamp(0.75 * smoothstep(0.4, 0.95, rim) + 0.35 * step(0.88, aSeed.z), 0.0, 1.0) * (1.0 - 0.6 * fly));
			vAlpha = mix(0.085 + 0.95 * rim, 0.5, fly) * twinkle * (0.55 + 0.75 * aSeed.w);
			// a few grains are stars
			float star = step(0.978, aSeed.z);

			vec4 vp = viewMatrix * vec4(p, 1.0);
			gl_Position = projectionMatrix * vp;
			// the pointer stirs the dust
			vec2 away = (gl_Position.xy / gl_Position.w - uPointer.xy) * vec2(uAspect, 1.0);
			float r2 = dot(away, away);
			float push = uPointer.z * exp(-r2 * 26.0) * (0.35 + 0.65 * aSeed.y);
			gl_Position.xy += push * 0.16 * normalize(away + 1e-5) / vec2(uAspect, 1.0) * gl_Position.w;
			float size = 0.65 + 0.85 * aSeed.w * aSeed.w + 0.5 * star;
			vCore = mix(1.0, 0.16, star);
			gl_PointSize = uPx * size / vCore / -vp.z;
		}
	`;

	function setup(ctx: SceneContext): SceneHandle {
		const { THREE, scene, camera, renderer, canvas, container, reducedMotion, invalidate } = ctx;
		const small = Math.min(container.clientWidth, container.clientHeight) < 560;
		const COUNT = small ? 34_000 : 62_000;
		const rand = seeded(1908);
		const cup = scatter(mug(0.06).geometry(), COUNT, rand, (p) => (Math.hypot(p.x, p.z) > 0.98 ? 3.2 : 1));
		const ring = scatter(surfaceGeometry(torus(1.25, 0.5), 120, 60), COUNT, rand);
		// the dust is paired at random
		const order = Uint32Array.from({ length: COUNT }, (_, i) => i);
		for (let i = COUNT - 1; i > 0; i--) {
			const j = Math.floor(rand() * (i + 1));
			[order[i], order[j]] = [order[j], order[i]];
		}
		const shuffled = (a: Float32Array) => {
			const out = new Float32Array(a.length);
			for (let i = 0; i < COUNT; i++) for (let j = 0; j < 3; j++) out[3 * i + j] = a[3 * order[i] + j];
			return out;
		};
		const seeds = new Float32Array(COUNT * 4).map(() => rand());
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.BufferAttribute(cup.points, 3));
		geo.setAttribute('aMug', new THREE.BufferAttribute(cup.points, 3));
		geo.setAttribute('aMugN', new THREE.BufferAttribute(cup.normals, 3));
		geo.setAttribute('aRing', new THREE.BufferAttribute(shuffled(ring.points), 3));
		geo.setAttribute('aRingN', new THREE.BufferAttribute(shuffled(ring.normals), 3));
		geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
		const mat = new THREE.ShaderMaterial({
			defines: dayDefine(),
			vertexShader: vertex,
			fragmentShader: grainFragment,
			uniforms: {
				uMug: { value: new THREE.Matrix4() },
				uRing: { value: new THREE.Matrix4() },
				uTime: { value: 0 },
				uPx: { value: 1 },
				uUpright: { value: 0 },
				uPointer: { value: new THREE.Vector3(9, 9, 0) },
				uAspect: { value: 1 }
			},
			transparent: true,
			depthTest: false,
			depthWrite: false,
			blending: glowBlending()
		});
		const dust = new THREE.Points(geo, mat);
		dust.frustumCulled = false;
		scene.add(dust);

		const u = mat.uniforms;
		const cupAt = new THREE.Vector3();
		const ringAt = new THREE.Vector3();
		let W = 0;
		let H = 0;
		function frame() {
			const w = container.clientWidth;
			const h = container.clientHeight;
			if (w === W && h === H) return false;
			[W, H] = [w, h];
			const upright = w < h * 1.05;
			u.uUpright.value = upright ? 1 : 0;
			// side by side, or one above the other
			if (upright) (cupAt.set(0.35, 1.85, 0), ringAt.set(0, -1.75, 0));
			else (cupAt.set(-2.75, 0, 0), ringAt.set(2.75, 0, 0));
			const half = upright ? { x: 2.1, y: 4.9 } : { x: 4.9, y: 2.75 };
			const tan = Math.tan((camera.fov * Math.PI) / 360);
			const dist = Math.max(half.y / tan, half.x / (tan * (w / h)));
			camera.position.set(0, 0, dist + 1);
			camera.lookAt(0, 0, 0);
			// the words stand underneath
			camera.setViewOffset(w, h, 0, h * 0.07, w, h);
			u.uAspect.value = w / h;
			// grains keep their size on the screen
			u.uPx.value = renderer.getPixelRatio() * 2.3 * (dist + 1);
			return true;
		}

		const turn = turnable(canvas, { wake: invalidate, back: 1.4, wait: 1.5 });
		let stir = 0;
		let seen = -9;
		const move = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			const r = canvas.getBoundingClientRect();
			u.uPointer.value.x = ((e.clientX - r.left) / r.width) * 2 - 1;
			u.uPointer.value.y = 1 - ((e.clientY - r.top) / r.height) * 2;
			seen = performance.now();
		};
		if (!reducedMotion) canvas.addEventListener('pointermove', move);

		const [q, m, e] = [new THREE.Quaternion(), new THREE.Matrix4(), new THREE.Euler()];
		const tilt = new THREE.Quaternion();
		const one = new THREE.Vector3(1, 1, 1);
		let clock = 12;
		const rest = pace(reducedMotion);
		return {
			update(_t, dt) {
				const fresh = frame();
				const moving = turn.step(dt);
				const awake = rest.step(dt);
				clock += Math.min(dt, 0.1) * awake;
				u.uTime.value = clock;
				const want = performance.now() - seen < 900 ? 1 : 0;
				stir += (want - stir) * (1 - Math.exp(-dt * 4));
				u.uPointer.value.z = stir;
				tilt.setFromEuler(e.set(turn.pitch, turn.yaw, 0, 'XYZ'));
				// the handle looks outwards, a little towards the reader
				q.setFromEuler(e.set(0.34, Math.PI + 0.32 + 0.3 * Math.sin(clock * 0.23), 0, 'XYZ')).premultiply(tilt);
				u.uMug.value.copy(m.compose(cupAt, q, one));
				q.setFromEuler(e.set(0.78 + 0.12 * Math.sin(clock * 0.19), 0, -0.2, 'XYZ')).premultiply(tilt);
				u.uRing.value.copy(m.compose(ringAt, q, one));
				return awake > 0 || stir > 0.01 || fresh || moving;
			},
			dispose() {
				rest.dispose();
				turn.dispose();
				canvas.removeEventListener('pointermove', move);
			}
		};
	}
</script>

<Scene3D
	{setup}
	height={600}
	controls={false}
	camera={{ position: [0, 0, 14], fov: 30 }}
	label={t(
		'A mug and a doughnut made of golden dust; the grains drift from one to the other and back',
		'فنجانی و دوناتی از غبار طلایی؛ دانه‌های غبار از یکی به دیگری می‌روند و بازمی‌گردند'
	)}
/>
