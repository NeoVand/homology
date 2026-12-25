<script lang="ts">
	// Six evenly spaced points: at radius √3/2 ≤ r < 1 the Vietoris–Rips complex joins every pair
	// except opposite points. Drawn on the page it looks like a filled hexagon. Lifting every other
	// point shows what it is: an octahedron, a hollow sphere that the data do not have. The drawing on
	// the page is its shadow. The disks stay on the page, with their own small hole in the middle.
	import { now } from '$lib/theme';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { color, glassMesh, glowPoint, glowTube, shaderColor, glowBlending, dayDefine } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { edges, height, onPage, triangles } from './octahedron';
	import type * as THREE_NS from 'three';

	const R = 0.9;
	const HOVER = 0.5;

	let lift = $state(0);
	let discs = $state(true);
	let narrow = $state(false);
	$effect(() => {
		narrow = window.matchMedia('(max-width: 640px)').matches;
	});
	let api = $state.raw<{ set(lift: number, discs: boolean): void } | null>(null);

	/** the page: the union of the six disks, and the part in the middle that they leave free */
	function drawPage(): HTMLCanvasElement {
		const S = 1024;
		const c = document.createElement('canvas');
		c.width = c.height = S;
		const g = c.getContext('2d')!;
		const at = (k: number): [number, number] => [S / 2 + (onPage(k)[0] * S) / 4, S / 2 - (onPage(k)[1] * S) / 4];
		const rad = (R * S) / 4;
		// the free part: everything inside the hexagon, minus the disks
		g.beginPath();
		for (let k = 0; k < 6; k++) g.lineTo(...at(k));
		g.closePath();
		g.fillStyle = now('#f28db6');
		g.fill();
		g.globalCompositeOperation = 'destination-out';
		for (let k = 0; k < 6; k++) {
			g.beginPath();
			g.arc(...at(k), rad, 0, 2 * Math.PI);
			g.fill();
		}
		g.globalCompositeOperation = 'destination-over';
		g.fillStyle = now('rgba(70, 100, 215, 0.36)', 'rgba(70, 110, 220, 0.2)');
		g.beginPath();
		for (let k = 0; k < 6; k++) {
			const [x, y] = at(k);
			g.moveTo(x + rad, y);
			g.arc(x, y, rad, 0, 2 * Math.PI);
		}
		g.fill('nonzero');
		g.globalCompositeOperation = 'source-over';
		g.strokeStyle = now('rgba(170, 190, 255, 0.5)', 'rgba(50, 86, 190, 0.55)');
		g.lineWidth = 2.5;
		for (let k = 0; k < 6; k++) {
			g.beginPath();
			g.arc(...at(k), rad, 0, 2 * Math.PI);
			g.stroke();
		}
		return c;
	}

	function setup({ THREE, scene, invalidate, label }: SceneContext) {
		const world = new THREE.Group();
		world.position.y = -1.02;
		world.scale.setScalar(1.3);
		scene.add(world);

		// the page with the six disks
		const map = new THREE.CanvasTexture(drawPage());
		map.colorSpace = THREE.SRGBColorSpace;
		map.anisotropy = 8;
		const page = new THREE.Mesh(
			new THREE.PlaneGeometry(4, 4),
			new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide })
		);
		page.rotation.x = -Math.PI / 2;
		page.renderOrder = -2;
		world.add(page);

		// the complex, at its full height; `s` squeezes it down onto the page
		const full = Array.from({ length: 6 }, (_, k) => {
			const [x, y] = onPage(k);
			return new THREE.Vector3(x, height(k, HOVER), -y);
		});
		const at = (k: number, s: number) => new THREE.Vector3(full[k].x, full[k].y * s, full[k].z);
		const middle = new THREE.Vector3(0, HOVER + Math.SQRT1_2, 0);

		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.Float32BufferAttribute(triangles.flatMap((f) => f.flatMap((k) => full[k].toArray())), 3));
		geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(triangles.length * 6), 2));
		// every face turned outwards
		const p = geo.getAttribute('position') as THREE_NS.BufferAttribute;
		for (let f = 0; f < triangles.length; f++) {
			const [a, b, c] = [0, 1, 2].map((i) => new THREE.Vector3().fromBufferAttribute(p, 3 * f + i));
			const n = b.clone().sub(a).cross(c.clone().sub(a));
			if (n.dot(a.clone().sub(middle)) < 0) {
				p.setXYZ(3 * f + 1, c.x, c.y, c.z);
				p.setXYZ(3 * f + 2, b.x, b.y, b.z);
			}
		}
		geo.computeVertexNormals();
		const shell = glassMesh(geo, { opacity: 0.5, gridStrength: 0, tint: 'violet', inner: { tint: 'violet', tintMix: 0, brightness: 1 } });
		const glass = (shell.userData.materials as THREE_NS.ShaderMaterial[])[0].uniforms;
		world.add(shell);

		const up = new THREE.Vector3(0, 1, 0);
		const place = (g: THREE_NS.Object3D, a: THREE_NS.Vector3, b: THREE_NS.Vector3) => {
			const d = b.clone().sub(a);
			const len = Math.max(1e-3, d.length());
			g.position.copy(a);
			g.quaternion.setFromUnitVectors(up, d.divideScalar(len));
			g.scale.set(1, len, 1);
		};
		const stick = (c: number | string, radius: number, intensity: number, xray = 0.4) => {
			const g = glowTube(new THREE.LineCurve3(new THREE.Vector3(), new THREE.Vector3(0, 1, 0)), {
				color: c,
				radius,
				segments: 1,
				halo: false,
				intensity,
				radialSegments: 8,
				xray
			});
			world.add(g);
			return g;
		};
		const sticks = edges.map(() => stick(0xe9e2cf, 0.013, 0.95));
		// threads from the lifted vertices down to the points they came from
		const threads = full.map(() => stick(0x6f86c9, 0.004, 0.7, 0.3));

		// the three missing edges, dotted
		const DOTS = 15;
		const dots = new THREE.InstancedMesh(
			new THREE.SphereGeometry(0.014, 8, 6),
			new THREE.MeshBasicMaterial({ color: color('rose'), transparent: true, opacity: 0.85, depthTest: false }),
			3 * DOTS
		);
		dots.renderOrder = 4;
		dots.frustumCulled = false;
		world.add(dots);

		const beads = full.map((v) => glowPoint(v.clone(), { color: 'ivory', size: 0.042, halo: 6 }));
		const feet = full.map((v) => glowPoint([v.x, 0, v.z], { color: 'gold', size: 0.022, halo: 5 }));
		world.add(...beads, ...feet);

		// a soft rose light in the void
		const glow = new THREE.Mesh(
			new THREE.SphereGeometry(0.62, 40, 28),
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				uniforms: { uColor: { value: shaderColor('rose') }, uI: { value: 0 } },
				vertexShader: /* glsl */ `
					varying vec3 vN; varying vec3 vW;
					void main() {
						vec4 w = modelMatrix * vec4(position, 1.0);
						vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
						gl_Position = projectionMatrix * viewMatrix * w;
					}`,
				fragmentShader: /* glsl */ `
					uniform vec3 uColor; uniform float uI;
					varying vec3 vN; varying vec3 vW;
					void main() {
						float ndv = abs(dot(normalize(vN), normalize(cameraPosition - vW)));
						float a = pow(ndv, 2.2) * 0.55 * uI;
						#ifdef DAY
						gl_FragColor = vec4(uColor, 0.7 * a);
						#else
						gl_FragColor = vec4(uColor * a, a);
						#endif
					}`,
				transparent: true,
				depthWrite: false,
				depthTest: false,
				blending: glowBlending()
			})
		);
		glow.renderOrder = 1;
		world.add(glow);

		const names = full.map((_, k) => label([0, 0, 0], tex(String(k))));
		const voidLabel = label([0, 0, 0], `<span class="ui">${t('cavity', 'محفظه')}</span>`, { className: 'rose tag' });

		const m4 = new THREE.Matrix4();
		api = {
			set(s, showDiscs) {
				shell.scale.y = Math.max(s, 0.002);
				// on the page one even colour; once it stands, every face takes its own sheen
				const even = Math.max(0, 1 - 2.5 * s);
				glass.uOpacity.value = 0.5 - 0.2 * even;
				glass.uTintMix.value = glass.uInnerTintMix.value = 0.25 + 0.7 * even;
				(dots.material as THREE_NS.MeshBasicMaterial).opacity = 0.9 - 0.45 * s;
				edges.forEach(([i, j], e) => place(sticks[e], at(i, s), at(j, s)));
				for (let k = 0; k < 6; k++) {
					const v = at(k, s);
					beads[k].position.copy(v);
					place(threads[k], new THREE.Vector3(v.x, 0, v.z), v);
					threads[k].visible = feet[k].visible = v.y > 0.05;
					const out = new THREE.Vector3(1.17 * v.x, v.y + 0.02, 1.17 * v.z);
					names[k].position.copy(world.localToWorld(out));
				}
				for (let i = 0; i < 3; i++)
					for (let d = 0; d < DOTS; d++) {
						const v = at(i, s).lerp(at(i + 3, s), (d + 1) / (DOTS + 1));
						dots.setMatrixAt(i * DOTS + d, m4.makeTranslation(v.x, v.y, v.z));
					}
				dots.instanceMatrix.needsUpdate = true;
				const open = Math.max(0, Math.min(1, (s - 0.35) / 0.5));
				glow.position.set(0, middle.y * s, 0);
				glow.scale.set(1, Math.max(0.05, s), 1);
				(glow.material as THREE_NS.ShaderMaterial).uniforms.uI.value = open;
				glow.visible = open > 0;
				voidLabel.position.copy(world.localToWorld(new THREE.Vector3(0, middle.y * s, 0)));
				voidLabel.show(s > 0.75);
				page.visible = showDiscs;
				invalidate();
			}
		};
		api.set(lift, discs);
		return { dispose: () => (api = null) };
	}
	$effect(() => {
		const s = lift;
		const d = discs;
		api?.set(s, d);
	});
	const note = $derived(
		lift < 0.03
			? t('On the page it looks like a filled hexagon. Press play to lift it off.', 'روی کاغذ شبیهِ یک شش‌ضلعیِ توپُر است. پخش کنید تا از کاغذ بلند شود.')
			: lift < 0.97
				? t('No edge or triangle is added or torn: only the drawing changes.', 'هیچ یال یا مثلثی اضافه یا پاره نمی‌شود؛ فقط آن را جورِ دیگری کشیده‌ایم.')
				: t('Eight triangles around a cavity. The drawing on the page was only its shadow.', 'هشت مثلث دورِ یک محفظه. شکلِ روی کاغذ فقط سایه‌اش بود.')
	);
</script>

<Scene3D
	{setup}
	height={430}
	controls={{ autoRotate: true, autoRotateSpeed: 0.35 }}
	camera={{ position: narrow ? [3.6, 5.9, 7.4] : [2.9, 4.6, 6], fov: 38 }}
	label={t(
		'Six points on a circle, joined by every edge except the three long diagonals. As the points are lifted, every other one higher, the flat drawing stands up as an octahedron around a glowing cavity, while the six disks stay on the page below it.',
		'شش نقطه روی یک دایره، که همهٔ یال‌های بینشان جز سه قطرِ بلند کشیده شده است. نقطه‌ها یکی‌درمیان بالاتر می‌روند، شکلِ تخت از کاغذ بلند می‌شود و هشت‌وجهی‌ای دورِ یک محفظهٔ درخشان می‌شود؛ شش قرص زیر آن روی کاغذ می‌مانند.'
	)}
/>
<div class="foot ui">
	<p class="note">{note}</p>
	<div class="chips">
		<span class="chip"><span class="k">{t('Vietoris–Rips', 'ویتوریس–ریپس')}</span> <TeX tex={'b_0 = 1,\\; b_1 = 0,\\; b_2 = 1'} /></span>
		<span class="chip"><span class="k">{t('union of the disks', 'اجتماع قرص‌ها')}</span> <TeX tex={'b_0 = 1,\\; b_1 = 1,\\; b_2 = 0'} /></span>
	</div>
	<div class="controls">
		<div class="tl">
			<Timeline
				bind:value={lift}
				min={0}
				max={1}
				duration={3.5}
				from={t('on the page', 'روی کاغذ')}
				to={t('lifted', 'بلندشده')}
				label={t('Lifting the complex off the page', 'بلند کردن همبافت از روی کاغذ')}
			/>
		</div>
		<Toggle bind:checked={discs} label={t('Disks', 'قرص‌ها')} />
	</div>
</div>

<style>
	.foot {
		padding: 0.7rem 1.2rem 0.9rem;
		border-top: 1px solid var(--line-faint);
		background: rgba(5, 8, 16, 0.45);
	}
	.note {
		margin: 0 0 0.6rem;
		min-height: 1.5em;
		text-align: center;
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.45rem 0.6rem;
		margin-bottom: 0.7rem;
		font-size: 0.82rem;
	}
	.chip {
		display: inline-flex;
		align-items: baseline;
		gap: 0.5rem;
		padding: 0.2rem 0.8rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		color: var(--ink-bright);
	}
	.k {
		font-size: 0.72rem;
		color: var(--ink-faint);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.7rem 1.4rem;
	}
	.tl {
		flex: 1 1 16rem;
		display: flex;
	}
</style>
