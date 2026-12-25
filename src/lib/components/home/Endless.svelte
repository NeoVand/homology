<script lang="ts">
	// What cohomology measures: Penrose's staircase, a real solid that closes up
	// only from one side. A pearl climbs it for ever. Turned by hand it shows where
	// the first step and the last are torn apart; let go, and it closes again.
	import { theme } from '$lib/theme';
	import { isFa, t } from '$lib/i18n';
	import Scene3D, { type SceneContext, type SceneHandle } from '$lib/components/three/Scene3D.svelte';
	import { dotTexture, glowBlending, glowOpacity, dayDefine, color } from '$lib/three/materials';
	import { penroseStairs } from '$lib/figures/cohomology/cochains/impossible';
	import { pace } from './rest';
	import { spectrumGLSL } from './stardust';
	import { turnable } from './turn';

	const THICK = 2.3;
	const STAIRS = penroseStairs([5, 5, 2, 2], { ws: [0.72, 0.72, 0.72, 0.72], W: 1.3, k: 1.32, thickness: THICK });

	const vertex = /* glsl */ `
		attribute vec3 aCell; // place on the face, from 0 to 1, and the index of the step
		attribute vec2 aSize; // width and height of the face
		attribute vec3 aFace;
		varying vec2 vUv;
		varying vec2 vSize;
		varying vec3 vPos;
		varying float vStep;
		varying float vKind; // 0 top, 1 and 2 the walls
		void main() {
			vUv = aCell.xy;
			vStep = aCell.z;
			vSize = aSize;
			vKind = aFace.y > 0.5 ? 0.0 : (abs(aFace.x) > 0.5 ? 1.0 : 2.0);
			vPos = position;
			gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
		}
	`;
	const fragment = /* glsl */ `
		uniform float uTime;
		uniform float uAt; // where the pearl is, in steps
		uniform float uCount;
		varying vec2 vUv;
		varying vec2 vSize;
		varying vec3 vPos;
		varying float vStep;
		varying float vKind;
		${spectrumGLSL}
		// distance to an edge in pixels, for lines of an even width
		float edge(float d, float w) { return 1.0 - smoothstep(w, w + 1.2, d / fwidth(d)); }
		void main() {
			bool top = vKind < 0.5;
			vec2 at = vUv * vSize;
			float depth = top ? 0.0 : (1.0 - vUv.y) * vSize.y; // below the tread
			float drift = 0.03 * uTime;
			// polished dark glass: slow bands of colour, lying differently on every face
			float s = 0.5 + 0.5 * sin(1.9 * vPos.x - 1.4 * vPos.z + 2.2 * vPos.y + drift * 6.0 + vKind * 2.1);
			float s2 = 0.5 + 0.5 * sin(-1.1 * vPos.x - 2.3 * vPos.z + 0.8 * vPos.y - drift * 4.0 + 1.3 * vStep);
			vec3 sheen = spectrum(0.3 + 0.05 * vPos.x - 0.06 * vPos.z + 0.22 * s2 + 0.08 * vKind + drift * 0.3);
			vec3 col;
			if (top) col = vec3(0.045, 0.06, 0.14) + sheen * (0.2 + 0.34 * s * s2) ;
			else col = vec3(0.018, 0.026, 0.065) + sheen * (vKind < 1.5 ? 0.16 : 0.07) * (0.35 + s) * exp(-0.9 * depth);
			// the pearl lights the steps round it
			float away = abs(vStep - uAt);
			away = min(away, uCount - away);
			col += vec3(1.0, 0.8, 0.48) * (top ? 0.5 : 0.18 * exp(-2.0 * depth)) * exp(-away * away * 0.9);
			// gold edges: all round the tread, and down the walls until they fade
			vec2 q = min(at, vSize - at);
			#ifdef DAY
			// ivory, with the light from above and the same slow bands of colour in it
			if (top) col = mix(vec3(1.0, 0.996, 0.985), sheen, 0.05 + 0.13 * s * s2);
			else col = mix(vKind < 1.5 ? vec3(0.86, 0.865, 0.93) : vec3(0.765, 0.775, 0.875), sheen, 0.1 + 0.1 * s);
			col = mix(col, vec3(0.97, 0.76, 0.3), (top ? 0.42 : 0.3 * exp(-2.0 * depth)) * exp(-away * away * 0.9));
			vec3 gold = vec3(0.67, 0.46, 0.08);
			#else
			vec3 gold = vec3(0.95, 0.76, 0.44);
			#endif
			float g = top ? max(edge(q.x, 0.55), edge(q.y, 0.55)) : max(edge(depth, 0.55), 0.55 * edge(q.x, 0.3)) * exp(-1.1 * depth);
			col = mix(col, gold * (0.85 + 0.5 * exp(-away * away * 0.6)), g * 0.85);
			// the walls sink into the dark
			float a = top ? 1.0 : 1.0 - smoothstep(0.35, 0.97, 1.0 - vUv.y);
			#ifdef DAY
			gl_FragColor = vec4(col, 1.0) * a;
			#else
			gl_FragColor = vec4(col * a, 1.0) * a;
			#endif
		}
	`;

	function setup(ctx: SceneContext): SceneHandle {
		const { THREE, scene, camera, canvas, container, reducedMotion, invalidate } = ctx;
		const N = STAIRS.N;

		// ── the solid: treads and the walls that can be seen ──
		const P: number[] = [];
		const cell: number[] = [];
		const size: number[] = [];
		const face: number[] = [];
		const quad = (o: number[], u: number[], v: number[], n: number[], step: number) => {
			const lu = Math.hypot(...u);
			const lv = Math.hypot(...v);
			for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
				P.push(o[0] + a * u[0] + b * v[0], o[1] + a * u[1] + b * v[1], o[2] + a * u[2] + b * v[2]);
				cell.push(a, b, step);
				size.push(lu, lv);
				face.push(...n);
			}
		};
		for (const s of STAIRS.steps) {
			const [cx, , cz] = s.center;
			const [sx, , sz] = s.size;
			const [x0, x1, z0, z1, y1, y0] = [cx - sx / 2, cx + sx / 2, cz - sz / 2, cz + sz / 2, s.top, s.top - THICK];
			const h = y1 - y0;
			quad([x0, y1, z1], [sx, 0, 0], [0, 0, -sz], [0, 1, 0], s.index);
			quad([x1, y0, z1], [0, 0, -sz], [0, h, 0], [1, 0, 0], s.index);
			quad([x0, y0, z1], [sx, 0, 0], [0, h, 0], [0, 0, 1], s.index);
			quad([x0, y0, z0], [0, 0, sz], [0, h, 0], [-1, 0, 0], s.index);
			quad([x1, y0, z0], [-sx, 0, 0], [0, h, 0], [0, 0, -1], s.index);
		}
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
		geo.setAttribute('aCell', new THREE.Float32BufferAttribute(cell, 3));
		geo.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 2));
		geo.setAttribute('aFace', new THREE.Float32BufferAttribute(face, 3));
		const mat = new THREE.ShaderMaterial({
			defines: dayDefine(),
			vertexShader: vertex,
			fragmentShader: fragment,
			uniforms: { uTime: { value: 0 }, uAt: { value: 0 }, uCount: { value: N } },
			transparent: true,
			premultipliedAlpha: true,
			side: THREE.FrontSide
		});
		const stairs = new THREE.Group();
		const solid = new THREE.Mesh(geo, mat);
		stairs.add(solid);
		const middle = new THREE.Vector3();
		for (const s of STAIRS.steps) middle.add(new THREE.Vector3(s.center[0], s.top, s.center[2]).divideScalar(N));
		stairs.position.copy(middle).negate();
		const root = new THREE.Group();
		root.add(stairs);
		scene.add(root);

		// ── the pearl and its trail ──
		const pearl = new THREE.Group();
		pearl.add(new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), new THREE.MeshBasicMaterial({ color: theme.day ? color('goldRich') : color(0xfffaf0) })));
		const shine = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: theme.day ? color('goldRich') : color(0xffe2a8), transparent: true, depthWrite: false, blending: glowBlending() }));
		shine.scale.setScalar(1.15);
		pearl.add(shine);
		stairs.add(pearl);
		const TRAIL = 26;
		const trail = Array.from({ length: TRAIL }, (_, i) => {
			const sp = new THREE.Sprite(
				new THREE.SpriteMaterial({ map: dotTexture(), color: theme.day ? color('goldRich') : color(0xf6c869), transparent: true, opacity: 0.5 * (1 - i / TRAIL) ** 2, depthWrite: false, blending: glowBlending() })
			);
			sp.scale.setScalar(0.42 * (1 - (0.6 * i) / TRAIL));
			sp.renderOrder = 6;
			stairs.add(sp);
			return sp;
		});
		const spot = (i: number, out: import('three').Vector3) => {
			const s = STAIRS.steps[((i % N) + N) % N];
			const turns = Math.floor(i / N);
			return out.set(s.center[0], s.top, s.center[2]).addScaledVector(new THREE.Vector3(...STAIRS.shift), turns);
		};
		const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
		/** the pearl after x steps (0 ≤ x ≤ N), hopping */
		const pearlAt = (x: number, out: import('three').Vector3) => {
			const i = Math.floor(x);
			const f = x - i;
			const e = f * f * (3 - 2 * f);
			spot(i, a);
			spot(i + 1, b);
			out.lerpVectors(a, b, e);
			out.y += 0.15 + 0.3 * Math.sin(Math.PI * f) ** 1.2;
			return out;
		};

		// ── a parallel view along the one direction from which the stairs close ──
		const view = new THREE.Vector3(...STAIRS.view).normalize();
		let half = 4;
		let shiftX = 0;
		let shiftY = 0;
		camera.near = 1;
		camera.far = 80;
		camera.updateProjectionMatrix = () => {
			const asp = camera.aspect || 1;
			const w = half * asp;
			camera.projectionMatrix.makeOrthographic(-w - shiftX * w, w - shiftX * w, half - shiftY * half, -half - shiftY * half, camera.near, camera.far);
			camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
		};
		camera.position.copy(view).multiplyScalar(40);
		camera.lookAt(0, 0, 0);
		const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
		let W = 0;
		let H = 0;
		function frame() {
			const w = container.clientWidth;
			const h = container.clientHeight;
			if (w === W && h === H) return false;
			[W, H] = [w, h];
			const asp = w / h;
			if (asp < 1.05) {
				half = 3.9 / asp;
				[shiftX, shiftY] = [0, -0.26];
			} else {
				half = Math.max(4.1, 7.6 / asp);
				// beside the words
				[shiftX, shiftY] = [(isFa() ? 1 : -1) * 0.36, -0.06];
			}
			camera.updateProjectionMatrix();
			return true;
		}

		const turn = turnable(canvas, { wake: invalidate, back: 2.6, wait: 1.1, pitch: 0.55 });
		const [qy, qp] = [new THREE.Quaternion(), new THREE.Quaternion()];
		const UP = new THREE.Vector3(0, 1, 0);
		let x = 3.2;
		let glance = 0;
		let clock = 0;
		const rest = pace(reducedMotion);
		return {
			update(_t, raw) {
				const dt = Math.min(raw, 0.1);
				const fresh = frame();
				const moving = turn.step(dt);
				const m = rest.step(dt);
				if (m > 0) {
					clock += dt * m;
					x += dt * m * 1.55;
					if (x >= N) x -= N;
				}
				// now and then the staircase itself lets slip how it is done
				const cycle = clock % 22;
				const peek = !turn.held && cycle > 15 && cycle < 21 ? Math.sin((Math.PI * (cycle - 15)) / 6) ** 2 : 0;
				glance += (peek * 0.55 - glance) * (1 - Math.exp(-dt * 6));
				qy.setFromAxisAngle(UP, turn.yaw + glance);
				qp.setFromAxisAngle(right, turn.pitch);
				root.quaternion.copy(qp).multiply(qy);
				pearlAt(x, pearl.position);
				trail.forEach((sp, i) => {
					let y = x - 0.05 - i * 0.075;
					sp.visible = true;
					if (y < 0) y += N;
					// the seam: a trail that began before it is drawn on the far end
					pearlAt(y, sp.position);
				});
				mat.uniforms.uTime.value = clock;
				mat.uniforms.uAt.value = x;
				return m > 0 || fresh || moving;
			},
			dispose() {
				rest.dispose();
				turn.dispose();
			}
		};
	}
</script>

<Scene3D
	{setup}
	height={600}
	controls={false}
	camera={{ position: [10, 10, 10], fov: 30 }}
	label={t(
		'An endless staircase of dark glass with golden edges, and a pearl that climbs it for ever; turned by hand, it falls open',
		'پلکانی بی‌پایان از شیشهٔ تیره با لبه‌های طلایی و مرواریدی که همواره از آن بالا می‌رود؛ وقتی آن را بچرخانید از هم باز می‌شود'
	)}
/>
