<script lang="ts">
	// The road ahead as a climb: a mountain of triangles at night, a golden trail up
	// to the summit, and one light on it for every chapter. The text scrolls over the
	// picture; the camera follows it from part to part.
	import { theme } from '$lib/theme';
	import { goto } from '$app/navigation';
	import { isFa, num, partName, partNumeral, t } from '$lib/i18n';
	import { chapters, parts, type Chapter } from '$lib/content/toc';
	import { chapterHref } from '$lib/util/paths';
	import { progress } from '$lib/stores/progress.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { VisitedIcon } from '$lib/icons';
	import Scene3D, { type SceneContext, type SceneHandle } from '$lib/components/three/Scene3D.svelte';
	import { shaderColor, type PaletteName, glowBlending, glowOpacity, dayDefine, color } from '$lib/three/materials';
	import { landscape, stationAt, SUMMIT, trail } from './mountain';
	import { grainFragment, seeded, spectrumGLSL } from './stardust';
	import { pace } from './rest';
	import type { Snippet } from 'svelte';

	let { closing }: { closing: Snippet } = $props();

	let steps: HTMLElement;
	/** the part being read (−1 before the first, parts.length at the summit) */
	let active = $state(-1);
	let pointed = $state('');
	/** how dark it gets behind the words */
	let shade = $state(0);
	const list = chapters;
	const first = parts.map((p) => list.findIndex((c) => c.id === p.chapters[0].id));
	const colorOf = (css: string) => (css.match(/--([a-z]+)/)?.[1] ?? 'gold') as PaletteName;

	const rockVertex = /* glsl */ `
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
	const rockFragment = /* glsl */ `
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
	const pathVertex = /* glsl */ `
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
	const pathFragment = /* glsl */ `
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
	const lightVertex = /* glsl */ `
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

	function setup(ctx: SceneContext): SceneHandle {
		const { THREE, scene, camera, renderer, canvas, container, reducedMotion, invalidate, label, project } = ctx;
		const V3 = THREE.Vector3;
		const time = { value: 0 };
		const px = { value: 1 };

		// ── the landscape ─────────────────────────────────────────────────────
		const land = landscape();
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.BufferAttribute(land.position, 3));
		geo.setAttribute('normal', new THREE.BufferAttribute(land.normal, 3));
		geo.setAttribute('aCorner', new THREE.BufferAttribute(land.corner, 3));
		geo.setAttribute('aChance', new THREE.BufferAttribute(land.chance, 1));
		const rock = new THREE.ShaderMaterial({
			defines: dayDefine(),
			vertexShader: rockVertex,
			fragmentShader: rockFragment,
			uniforms: { uTime: time, uFocus: { value: new V3() }, uFar: { value: 1 } },
			transparent: true,
			premultipliedAlpha: true,
			side: THREE.DoubleSide,
			polygonOffset: true,
			polygonOffsetFactor: 1.5,
			polygonOffsetUnits: 4
		});
		scene.add(new THREE.Mesh(geo, rock));

		const lights = (positions: Float32Array, n: number, make: (i: number) => { c: import('three').Color; size: number; bright: number }) => {
			const rand = seeded(7);
			const g = new THREE.BufferGeometry();
			const col = new Float32Array(n * 3);
			const li = new Float32Array(n * 4);
			for (let i = 0; i < n; i++) {
				const { c, size, bright } = make(i);
				c.toArray(col, 3 * i);
				li.set([size, bright, rand(), rand()], 4 * i);
			}
			g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
			g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
			g.setAttribute('aLight', new THREE.BufferAttribute(li, 4));
			const p = new THREE.Points(
				g,
				new THREE.ShaderMaterial({ defines: dayDefine(), vertexShader: lightVertex, fragmentShader: grainFragment, uniforms: { uTime: time, uPx: px }, transparent: true, depthWrite: false, blending: glowBlending() })
			);
			p.frustumCulled = false;
			scene.add(p);
			return p;
		};
		// a spark on every corner of the net
		const chance = seeded(3);
		const pale = [shaderColor('goldPale'), shaderColor('teal'), shaderColor('violet')];
		const V = land.vertices;
		const sparks = lights(V, V.length / 3, (i) => {
			const r = chance();
			const fade = Math.max(0, 1 - Math.abs(V[3 * i]) / 13) * Math.min(1, Math.max(0, (9 - V[3 * i + 2]) / 4)) * Math.min(1, Math.max(0, (V[3 * i + 2] + 8) / 4));
			return { c: pale[r < 0.6 ? 0 : r < 0.8 ? 1 : 2], size: 1.7 + 3 * chance() ** 4, bright: (0.2 + 1.1 * chance() ** 3) * fade };
		});
		sparks.renderOrder = 3;
		// and the stars
		const STARS = 520;
		const sky = new Float32Array(STARS * 3);
		for (let i = 0; i < STARS; i++) sky.set([(chance() - 0.5) * 60, 2 + chance() * 26, -16 - chance() * 8], 3 * i);
		lights(sky, STARS, () => ({ c: pale[chance() < 0.75 ? 0 : 2], size: 0.7 + 1.3 * chance() ** 4, bright: 0.2 + 0.7 * chance() ** 2 })).renderOrder = -1;

		// ── the trail ─────────────────────────────────────────────────────────
		const pts: import('three').Vector3[] = [];
		for (let i = 0; i <= 700; i++) {
			const p = trail.at(i / 700, new V3());
			p.y += 0.03;
			pts.push(p);
		}
		// a polyline fine enough to look smooth, laid out evenly in the trail's own parameter
		const curve = new THREE.CatmullRomCurve3(pts);
		curve.getPointAt = curve.getPoint;
		const at = { value: 0 };
		const ahead = { value: 1 };
		for (const halo of [0, 1]) {
			const m = new THREE.Mesh(
				new THREE.TubeGeometry(curve, 700, 0.022, 8, false),
				new THREE.ShaderMaterial({
					defines: dayDefine(),
					vertexShader: pathVertex,
					fragmentShader: pathFragment,
					uniforms: { uAt: at, uAhead: ahead, uTime: time, uHalo: { value: halo }, uFat: { value: halo ? 0.1 : 0 } },
					transparent: true,
					depthWrite: !halo,
					blending: halo ? glowBlending() : THREE.NormalBlending
				})
			);
			m.renderOrder = 4 + halo;
			scene.add(m);
		}

		// ── a light for every chapter ─────────────────────────────────────────
		const spots = list.map((_, k) => trail.at(stationAt(k, list.length)).add(new V3(0, 0.07, 0)));
		const partOf = list.map((c) => parts.findIndex((p) => p.chapters.some((d) => d.id === c.id)));
		const tones = parts.map((p) => shaderColor(colorOf(p.color)));
		const beads = lights(Float32Array.from(spots.flatMap((p) => p.toArray())), list.length, () => ({ c: tones[0], size: 1, bright: 0 }));
		beads.renderOrder = 7;
		(beads.material as import('three').ShaderMaterial).depthTest = false;
		const beadColor = beads.geometry.attributes.aColor as import('three').BufferAttribute;
		const beadLight = beads.geometry.attributes.aLight as import('three').BufferAttribute;
		const swell = new Float32Array(list.length);

		const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTexture(THREE), color: theme.day ? color('goldRich') : color(0xfff1cf), transparent: true, depthWrite: false, depthTest: false, blending: glowBlending() }));
		star.position.set(0, SUMMIT + 0.08, 0);
		star.renderOrder = 8;
		scene.add(star);

		// the numeral of each part stands over its first light
		const names = parts.map((p, i) => {
			const l = label(spots[first[i]].clone().add(new V3(0, 0.42, 0)), partNumeral(p.numeral), { className: 'camp' });
			l.el.style.setProperty('--pc', p.color);
			return l;
		});
		const tag = label(new V3(), '', { className: 'station' });
		tag.show(false);

		// ── the climb: where the camera stands at every stop, and what it looks at ──
		const stops: { from: import('three').Vector3; to: import('three').Vector3; at: number; far: number }[] = [];
		let W = 0;
		let H = 0;
		let narrow = false;
		function frame() {
			const w = container.clientWidth;
			const h = container.clientHeight;
			if (w === W && h === H) return false;
			[W, H] = [w, h];
			narrow = w < 860;
			px.value = renderer.getPixelRatio() * (narrow ? 1.5 : 1.9);
			const wide = Math.max(1, 1.15 / (w / h));
			stops.length = 0;
			stops.push({ from: new V3(-1.5, 10.4, 9 + 19.5 * wide), to: new V3(0, 2.4, 1), at: 0, far: 1 });
			parts.forEach((p, i) => {
				const a = first[i];
				const b = a + p.chapters.length - 1;
				const mid = new V3();
				for (let k = a; k <= b; k++) mid.addScaledVector(spots[k], 1 / p.chapters.length);
				let span = 0;
				for (let k = a; k <= b; k++) span = Math.max(span, Math.abs(spots[k].x - mid.x), 1.3 * Math.abs(spots[k].y - mid.y));
				const back = (4.6 + 1.9 * span) * (narrow ? 0.72 + 0.4 * wide : 1);
				stops.push({
					from: new V3(mid.x * 0.75 + (i % 2 ? 1.2 : -1.2), mid.y + 1.15 + 0.05 * i, mid.z + back),
					to: mid.clone().add(new V3(0, 0.25, 0)),
					at: stationAt(b, list.length),
					far: 0.25
				});
			});
			stops.push({ from: new V3(1.4, SUMMIT + 1.3, 9.5 * Math.min(1.5, wide)), to: new V3(0, SUMMIT + 0.75, 0), at: 1, far: 0.8 });
			return true;
		}
		frame();

		/** which stop the text has reached: the blocks count from the middle of the window */
		function reached() {
			const mid = window.innerHeight / 2;
			const c = [...steps.children].map((e) => {
				const r = e.getBoundingClientRect();
				return r.top + r.height / 2;
			});
			if (c[0] >= mid) return 0;
			for (let i = 1; i < c.length; i++) if (c[i] >= mid) return i - 1 + (mid - c[i - 1]) / (c[i] - c[i - 1]);
			return c.length - 1;
		}
		let s = reached();
		const rest = pace(reducedMotion);
		const lean = new THREE.Vector2();
		const want = new THREE.Vector2();
		const [from, to] = [new V3(), new V3()];

		// ── pointing at a light ───────────────────────────────────────────────
		let over = -1;
		const nearest = (e: PointerEvent | MouseEvent, reach: number) => {
			const r = canvas.getBoundingClientRect();
			let best = reach;
			let k = -1;
			spots.forEach((p, i) => {
				const q = project(p);
				const d = Math.hypot(q.x - (e.clientX - r.left), q.y - (e.clientY - r.top));
				if (!q.behind && d < best) [best, k] = [d, i];
			});
			return k;
		};
		const move = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			want.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
			over = nearest(e, 22);
			canvas.style.cursor = over >= 0 ? 'pointer' : '';
			invalidate();
		};
		const leave = () => {
			over = -1;
			canvas.style.cursor = '';
		};
		const click = (e: MouseEvent) => {
			const k = nearest(e, 26);
			if (k >= 0) goto(chapterHref(list[k].id));
		};
		canvas.style.touchAction = 'pan-y';
		canvas.addEventListener('pointermove', move);
		canvas.addEventListener('pointerleave', leave);
		canvas.addEventListener('click', click);

		const ease = (x: number) => x * x * (3 - 2 * x);
		const pale0 = shaderColor('goldPale');
		const mix = new THREE.Color();
		const flat = reducedMotion ? 999 : 5;
		return {
			update(_t, raw) {
				const dt = Math.min(raw, 0.1);
				const fresh = frame();
				const m = rest.step(dt);
				time.value += dt * m;
				const goal = reached();
				const before = s;
				s += (goal - s) * (1 - Math.exp(-dt * flat));
				if (Math.abs(goal - s) < 1e-4) s = goal;
				const i = Math.min(stops.length - 2, Math.floor(s));
				// it lingers at every stop
				const f = ease(ease(Math.min(1, Math.max(0, s - i))));
				const [a, b] = [stops[i], stops[i + 1]];
				from.lerpVectors(a.from, b.from, f);
				to.lerpVectors(a.to, b.to, f);
				lean.x += ((reducedMotion ? 0 : want.x) - lean.x) * (1 - Math.exp(-dt * 2.5));
				lean.y += ((reducedMotion ? 0 : want.y) - lean.y) * (1 - Math.exp(-dt * 2.5));
				from.x += lean.x * 0.5 + 0.22 * Math.sin(time.value * 0.2);
				from.y -= lean.y * 0.22;
				camera.position.copy(from);
				camera.lookAt(to);
				// the picture leaves room for the words: beside it, or above them on a phone; none at the two ends
				const aside = Math.min(1, s, Math.max(0, stops.length - 1 - s));
				const sx = narrow ? 0 : (isFa() ? -1 : 1) * 0.2 * ease(aside);
				const low = (1 - ease(aside)) * Math.max(0, 1 - s); // under the title at first
				const short = Math.max(0, 860 - H) * 0.0005; // in a low window the words take up more of it
				const sy = narrow ? 0.14 * low - 0.2 * ease(aside) : (0.105 + short) * low;
				shade = ease(aside);
				camera.setViewOffset(W, H, -sx * W, -sy * H, W, H);

				ahead.value = 0.24 + 0.66 * (1 - Math.min(1, s));
				at.value = a.at + (b.at - a.at) * f;
				rock.uniforms.uFocus.value.copy(to);
				rock.uniforms.uFar.value = a.far + (b.far - a.far) * f;
				const now = Math.round(s) - 1;
				if (now !== active) active = now;
				let moving = false;
				const chosen = over >= 0 ? over : list.findIndex((c) => c.id === pointed);
				for (let k = 0; k < list.length; k++) {
					const here = partOf[k] === active;
					const seen = !!progress.visited[list[k].id];
					const goalSize = k === chosen ? 9 : here ? 6.4 : seen ? 4.6 : 3.4;
					const d = goalSize - swell[k];
					if (Math.abs(d) > 0.01) moving = true;
					swell[k] += d * (1 - Math.exp(-dt * 9));
					mix.copy(tones[partOf[k]]).lerp(pale0, k === chosen ? 0.7 : seen ? 0.45 : 0.15);
					beadColor.setXYZ(k, mix.r, mix.g, mix.b);
					beadLight.setX(k, swell[k]);
					beadLight.setY(k, k === chosen ? 2 : here ? 1.7 : seen ? 1.3 : 0.55 + 0.6 * (1 - Math.min(1, s)));
				}
				beadColor.needsUpdate = beadLight.needsUpdate = true;
				names.forEach((l, p) => l.el.classList.toggle('on', p === active || active === -1));
				tag.show(chosen >= 0);
				if (chosen >= 0) {
					const c = list[chosen];
					tag.set(`<b>${num(c.num)}</b> ${c.title}`);
					tag.position.copy(spots[chosen]);
				}
				star.scale.setScalar((1.9 + 0.16 * Math.sin(time.value * 1.7)) * (1 + 0.9 * Math.max(0, s - stops.length + 2)));
				return m > 0 || fresh || moving || s !== before || lean.distanceToSquared(want) > 1e-5;
			},
			dispose() {
				rest.dispose();
				canvas.removeEventListener('pointermove', move);
				canvas.removeEventListener('pointerleave', leave);
				canvas.removeEventListener('click', click);
			}
		};
	}
	/** the star on the summit: a small bright heart with four fine rays */
	function starTexture(THREE: SceneContext['THREE']) {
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
	const point = (c: Chapter | null) => (pointed = c?.id ?? '');
</script>

<section class="ascent" aria-labelledby="journey-title">
	<div class="sky">
		<Scene3D
			{setup}
			height={600}
			controls={false}
			camera={{ position: [0, 4, 22], fov: 34 }}
			label={t(
				'A mountain made of triangles at night; a golden trail winds up to the summit, with a light on it for every chapter',
				'کوهی از مثلث‌ها در شب؛ راهی طلایی پیچ‌پیچ تا قله می‌رود و برای هر فصل یک چراغ رویش روشن است'
			)}
		/>
	</div>
	<div class="shade" style="opacity:{shade}"></div>
	<div class="steps" bind:this={steps}>
		<header class="step intro">
			<h2 id="journey-title">{t('A prelude, five parts, one summit', 'یک پیش‌درآمد، پنج بخش، یک قله')}</h2>
			<p>{t('Nothing is assumed. Everything the climb needs is taught on the way up.', 'لازم نیست از قبل چیزی بلد باشید. هر چه برای بالا رفتن لازم است، سرِ راه یاد می‌گیرید.')}</p>
		</header>
		{#each parts as part, i (part.id)}
			<article class="step part" class:on={active === i} style="--pc:{part.color}">
				<div class="box">
					<p class="which ui">{isFa() ? `بخش ${partName(part.numeral)}` : `Part ${part.numeral}`}</p>
					<h3>{part.title}</h3>
					<p class="line">{part.tagline}</p>
					<ol class="ui">
						{#each part.chapters as c (c.id)}
							<li>
								<a
									href={chapterHref(c.id)}
									onpointerenter={() => point(c)}
									onpointerleave={() => point(null)}
									onfocus={() => point(c)}
									onblur={() => point(null)}
								>
									<span class="n nums">{num(c.num)}</span>
									<span class="name">{c.title}</span>
									{#if progress.visited[c.id]}<Icon icon={VisitedIcon} size={14} stroke={2} class="seen" label={t('visited', 'خوانده‌شده')} />{/if}
								</a>
							</li>
						{/each}
					</ol>
				</div>
			</article>
		{/each}
		<div class="step summit">{@render closing()}</div>
	</div>
</section>

<style>
	.ascent {
		position: relative;
	}
	.sky {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		mask-image: linear-gradient(transparent, #000 16%, #000 88%, transparent);
	}
	.sky :global(.scene3d) {
		height: 100% !important;
		max-height: none;
	}
	.shade {
		position: sticky;
		top: 0;
		height: 100vh;
		height: 100svh;
		margin-top: -100vh;
		margin-top: -100svh;
		pointer-events: none;
		background: linear-gradient(var(--toward-end), rgba(5, 8, 15, 0.92) 8%, rgba(5, 8, 15, 0.72) 30%, transparent 58%);
	}
	.steps {
		position: relative;
		z-index: 1;
		margin-top: -100vh;
		margin-top: -100svh;
		pointer-events: none;
	}
	.steps :global(a),
	.steps :global(button) {
		pointer-events: auto;
	}
	.step {
		min-height: 100vh;
		min-height: 100svh;
		display: grid;
		align-items: center;
		width: min(100%, 82rem);
		margin-inline: auto;
		padding: 5rem 1.5rem 3rem;
	}
	.intro {
		align-content: start;
		text-align: center;
		padding-top: calc(var(--topbar-h) + 9vh);
	}
	h2,
	h3 {
		font-family: var(--font-display);
		font-weight: 600;
		letter-spacing: 0.03em;
		color: var(--gold-bright);
	}
	h2 {
		font-size: clamp(1.9rem, 1.2rem + 2.6vw, 3.2rem);
	}
	h3 {
		font-size: clamp(2rem, 1.2rem + 2.8vw, 3.4rem);
		line-height: 1.1;
		margin: 0.5rem 0 0.7rem;
	}
	:global(html[lang='fa']) :is(h2, h3) {
		line-height: 1.35;
	}
	.intro p,
	.line {
		font-family: var(--font-elegant);
		font-size: clamp(1.2rem, 1.05rem + 0.55vw, 1.5rem);
		line-height: 1.45;
		color: var(--ink);
		margin: 0.8rem 0 0;
	}
	.line {
		margin: 0 0 1.5rem;
		max-width: 25rem;
	}
	.part {
		opacity: 0.25;
		transition: opacity 0.6s var(--ease);
	}
	.part.on,
	.part:focus-within {
		opacity: 1;
	}
	.box {
		width: min(100%, 27rem);
	}
	.which {
		margin: 0;
		font-size: 0.78rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--pc);
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li a {
		display: flex;
		align-items: baseline;
		gap: 0.9rem;
		padding: 0.36rem 0;
		font-size: 0.98rem;
		color: var(--ink-dim);
		text-decoration: none;
		transition:
			color 0.2s var(--ease),
			translate 0.25s var(--ease);
	}
	li a:hover {
		color: var(--ink-bright);
		translate: calc(0.35rem * var(--sign)) 0;
	}
	.n {
		min-width: 1.7rem;
		font-size: 0.82rem;
		color: var(--pc);
	}
	li :global(.seen) {
		align-self: center;
		color: var(--pc);
		opacity: 0.8;
	}
	.summit {
		align-items: start;
		text-align: center;
		padding-top: calc(var(--topbar-h) + 10vh);
	}
	.sky :global(.lbl3d.camp) {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 1.05rem;
		color: var(--pc);
	}
	.sky :global(.lbl3d.camp:not(.on)) {
		opacity: 0.35 !important;
	}
	.sky :global(.lbl3d.station) {
		font-family: var(--font-ui);
		font-size: 0.8rem;
		margin-top: -1.9rem;
		padding: 0.3rem 0.7rem;
		border-radius: 999px;
		background: rgba(7, 11, 21, 0.85);
		border: 1px solid var(--line);
		text-shadow: none;
	}
	.sky :global(.lbl3d.station b) {
		font-weight: 500;
		color: var(--gold-bright);
	}
	@media (max-width: 859px) {
		.shade {
			background: linear-gradient(transparent 34%, rgba(5, 8, 15, 0.86) 56%, rgba(5, 8, 15, 0.94));
		}
		.part {
			align-items: end;
			padding-bottom: 2.5rem;
		}
		.box {
			width: 100%;
			padding: 1.4rem 0 0;
		}
		li a {
			font-size: 0.95rem;
			padding: 0.32rem 0;
		}
	}
</style>
