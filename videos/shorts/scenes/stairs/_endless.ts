// the endless staircase of the landing page: dark glass, golden edges, and a pearl that climbs it for ever
import * as THREE from 'three';
import { dotTexture, color } from '$lib/three/materials';
import { penroseStairs } from '$lib/figures/cohomology/cochains/impossible';
import { stairShader } from '../v1/endless-shader';
export class Endless {
	S = penroseStairs([5, 5, 2, 2], { ws: [0.72, 0.72, 0.72, 0.72], W: 1.3, k: 1.32, thickness: 2.3 }); N = this.S.N; root = new THREE.Group(); stairs = new THREE.Group(); pearl = new THREE.Group(); private trail: THREE.Sprite[]; mat: THREE.ShaderMaterial; middle = new THREE.Vector3(); private a = new THREE.Vector3(); private b = new THREE.Vector3(); corners = [2, 8, 14, 17];
	constructor() {
		const { S, N } = this, THICK = 2.3, P: number[] = [], cell: number[] = [], size: number[] = [], fc: number[] = []; const quad = (o: number[], u: number[], v: number[], n: number[], step: number) => { const lu = Math.hypot(...u), lv = Math.hypot(...v); for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { P.push(o[0] + a * u[0] + b * v[0], o[1] + a * u[1] + b * v[1], o[2] + a * u[2] + b * v[2]); cell.push(a, b, step); size.push(lu, lv); fc.push(...n); } };
		for (const s of S.steps) { const [cx, , cz] = s.center, [sx, , sz] = s.size, [x0, x1, z0, z1, y1, y0] = [cx - sx / 2, cx + sx / 2, cz - sz / 2, cz + sz / 2, s.top, s.top - THICK], h = y1 - y0; quad([x0, y1, z1], [sx, 0, 0], [0, 0, -sz], [0, 1, 0], s.index); quad([x1, y0, z1], [0, 0, -sz], [0, h, 0], [1, 0, 0], s.index); quad([x0, y0, z1], [sx, 0, 0], [0, h, 0], [0, 0, 1], s.index); quad([x0, y0, z0], [0, 0, sz], [0, h, 0], [-1, 0, 0], s.index); quad([x1, y0, z0], [-sx, 0, 0], [0, h, 0], [0, 0, -1], s.index); }
		const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aCell', new THREE.Float32BufferAttribute(cell, 3)); g.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 2)); g.setAttribute('aFace', new THREE.Float32BufferAttribute(fc, 3));
		this.mat = new THREE.ShaderMaterial({ ...stairShader(N), uniforms: { uTime: { value: 0 }, uAt: { value: 0 }, uCount: { value: N }, uLit: { value: Array(N).fill(0) }, uK: { value: 1 }, uPearl: { value: 1 } }, transparent: true, premultipliedAlpha: true, side: THREE.FrontSide }); this.stairs.add(new THREE.Mesh(g, this.mat));
		for (const s of S.steps) this.middle.add(new THREE.Vector3(s.center[0], s.top, s.center[2]).divideScalar(N)); this.stairs.position.copy(this.middle).negate(); this.root.add(this.stairs);
		this.pearl.add(new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 24), new THREE.MeshBasicMaterial({ color: color(0xfffaf0), transparent: true }))); const sh = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: color(0xffe2a8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sh.scale.setScalar(1.15); (sh.material as THREE.SpriteMaterial).depthTest = false; sh.renderOrder = 7; this.pearl.children[0].renderOrder = 8; this.pearl.add(sh); this.stairs.add(this.pearl);
		this.trail = Array.from({ length: 26 }, (_, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: color(0xf6c869), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(0.42 * (1 - (0.6 * i) / 26)); sp.renderOrder = 6; this.stairs.add(sp); return sp; });
	}
	private spot(i: number, o: THREE.Vector3) { const { S, N } = this, s = S.steps[((i % N) + N) % N]; return o.set(s.center[0], s.top, s.center[2]).addScaledVector(new THREE.Vector3(...S.shift), Math.floor(i / N)); }
	/** the pearl after x steps, hopping; it lands on whole numbers */
	pearlAt(x: number, o: THREE.Vector3) { const N = this.N; x = ((x % N) + N) % N; const i = Math.floor(x), f = x - i, e = f * f * (3 - 2 * f); o.lerpVectors(this.spot(i, this.a), this.spot(i + 1, this.b), e); o.y += 0.15 + 0.3 * Math.sin(Math.PI * f) ** 1.2; return o; }
	/** where the tread i is, in the world */
	tread(i: number) { return this.spot(i, new THREE.Vector3()).add(this.stairs.position); }
	at(t: number, x: number, k = 1, moving = 1) {
		this.pearlAt(x, this.pearl.position); this.trail.forEach((sp, i) => { this.pearlAt(x - 0.05 - i * 0.075, sp.position); (sp.material as THREE.SpriteMaterial).opacity = 0.5 * (1 - i / 26) ** 2 * k * moving; }); (this.pearl.children as any[]).forEach((c, i) => (c.material.opacity = i ? 0.36 * k : k)); const u = this.mat.uniforms; u.uTime.value = t; u.uAt.value = x; u.uK.value = k; u.uPearl.value = k; this.root.visible = k > 0.002;
	}
	/** the one direction from which it closes, seen without perspective; half: half the height of the view, dx: moves the picture to the left */
	camera(cam: THREE.PerspectiveCamera, half: number, dx = 0, dy = 0) { const v = new THREE.Vector3(...this.S.view).normalize(), a = 9 / 16; cam.updateProjectionMatrix = () => { cam.projectionMatrix.makeOrthographic(-half * a + dx, half * a + dx, half + dy, -half + dy, 1, 80); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }; cam.position.copy(v).multiplyScalar(40); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
}
