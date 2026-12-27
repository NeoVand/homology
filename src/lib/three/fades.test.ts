import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { glassMesh, glowTube, growTube, setGlassFade, setGlowFade } from './materials';

const line = () => glowTube(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(4, 0, 0)), { segments: 40, radius: 0.1 });

describe('a line that is still growing', () => {
	it('is drawn as far as it has come, with a round end exactly at its tip', () => {
		const g = line();
		growTube(g, 0.5);
		const core = g.children[0] as THREE.Mesh<THREE.TubeGeometry>;
		expect(core.geometry.drawRange.count).toBe(core.geometry.index!.count / 2);
		const [start, end] = core.userData.ends as THREE.Mesh[];
		expect(start.position.length()).toBeCloseTo(0, 6);
		expect(end.position.x).toBeCloseTo(2, 5);
		expect(Math.hypot(end.position.y, end.position.z)).toBeCloseTo(0, 5);
		growTube(g, 0);
		expect(g.visible).toBe(false);
		growTube(g, 1);
		expect(g.visible).toBe(true);
		expect(core.geometry.drawRange.count).toBe(core.geometry.index!.count);
		expect(end.position.x).toBeCloseTo(4, 5);
	});

	it('a closed loop has no ends once it is whole', () => {
		const pts = Array.from({ length: 12 }, (_, i) => new THREE.Vector3(Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6), 0));
		const g = glowTube(new THREE.CatmullRomCurve3(pts, true), { closed: true, segments: 60 });
		growTube(g, 0.4);
		const ends = g.children[0].userData.ends as THREE.Mesh[];
		expect(ends.every((e) => e.visible)).toBe(true);
		growTube(g, 1);
		expect(ends.some((e) => e.visible)).toBe(false);
	});
});

describe('fading', () => {
	it('glass keeps showing only its nearest side while it fades: its depth is drawn just before its colour', () => {
		const g = glassMesh(new THREE.SphereGeometry(1, 16, 8));
		const pre = g.userData.prepass as THREE.Mesh;
		const face = g.children.find((o) => o !== pre) as THREE.Mesh;
		setGlassFade(g, 0.5);
		expect(pre.visible).toBe(true);
		expect((pre.material as THREE.Material).transparent).toBe(true);
		expect(pre.renderOrder).toBe(face.renderOrder);
		expect(pre.id).toBeLessThan(face.id);
		setGlassFade(g, 1);
		expect((pre.material as THREE.Material).transparent).toBe(false);
		expect(pre.renderOrder).toBe(-1);
		setGlassFade(g, 0);
		expect(g.visible).toBe(false);
	});

	it('a line comes back exactly as it was', () => {
		const g = line();
		const look = () =>
			g.children.map((o) => {
				const m = (o as THREE.Mesh).material as THREE.ShaderMaterial;
				return [m.uniforms.uOpacity?.value, m.uniforms.uIntensity?.value, m.transparent];
			});
		const before = look();
		setGlowFade(g, 0.3);
		expect(look()).not.toEqual(before);
		setGlowFade(g, 0);
		expect(g.visible).toBe(false);
		setGlowFade(g, 1);
		expect(g.visible).toBe(true);
		expect(look()).toEqual(before);
	});
});
