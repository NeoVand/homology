// The little planet and its sister, the ring (from the ninth film): fields of moss between walls of stone, a gate of brass in every wall, and water
// that runs from field to field. Everything is made here from the exact map in worlds.ts.
import * as THREE from 'three';
import { theme } from '$lib/theme';
import { LAMP, stuff } from './real';
import { dayDefine } from './materials';
import { clamp } from './motion';

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** height of the walls, half their thickness, the level of the water, and the radius of the posts at the corners */
export const H = 0.128;
const T = 0.03;
const LEVEL = 0.62 * H;
const POST = 0.045;
/** how many pieces a wall has along its way */
const N = 28;

export interface PlanetMap {
	R: [number, number];
	corners: number[][];
	fields: number[][];
	walls: [number, number][];
	sides: [number, number][];
}

/** the same number for the same i and k, between 0 and 1 */
const chance = (i: number, k = 0) => {
	const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
	return x - Math.floor(x);
};

/** one row of four numbers for every wall, field or corner, which the shaders can look up */
class Row {
	a: Float32Array;
	t: THREE.DataTexture;
	constructor(public n: number) {
		this.a = new Float32Array(4 * n);
		this.t = new THREE.DataTexture(this.a, n, 1, THREE.RGBAFormat, THREE.FloatType);
		this.t.needsUpdate = true;
	}
	set(i: number, k: number, x: number) {
		if (this.a[4 * i + k] === x) return false;
		this.a[4 * i + k] = x;
		this.t.needsUpdate = true;
		return true;
	}
}

/** collects the corners and sides of a body */
class Pile {
	lists: Record<string, number[]> = { position: [], normal: [] };
	index: number[] = [];
	n = 0;
	put(p: V3, n: V3, more: Record<string, number[]>) {
		this.lists.position.push(p.x, p.y, p.z);
		this.lists.normal.push(n.x, n.y, n.z);
		for (const k in more) (this.lists[k] ??= []).push(...more[k]);
		return this.n++;
	}
	quad(a: number, b: number, c: number, d: number) {
		this.index.push(a, b, c, a, c, d);
	}
	make(sizes: Record<string, number> = {}) {
		const g = new THREE.BufferGeometry();
		for (const [k, l] of Object.entries(this.lists)) g.setAttribute(k, new THREE.Float32BufferAttribute(l, sizes[k] ?? 3));
		g.setIndex(this.index);
		return g;
	}
}

const LOOK = /* glsl */ `
	uniform sampler2D dF, dW;
	uniform float uTime;
	vec4 ofField(float i) { return texture2D(dF, vec2((floor(i + 0.5) + 0.5) / FIELDS, 0.5)); }
	vec4 ofWall(float i) { return texture2D(dW, vec2((floor(i + 0.5) + 0.5) / WALLS, 0.5)); }
	float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
`;
/** the moving net of light on the ground of shallow water */
const NET = /* glsl */ `
	vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
	float cells(vec2 x) {
		vec2 n = floor(x), f = fract(x);
		float a = 8.0, b = 8.0;
		for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
			vec2 g = vec2(float(i), float(j)), o = h2(n + g);
			o = 0.5 + 0.42 * sin(uTime * 0.9 + 6.2831 * o);
			float d = length(g + o - f);
			if (d < a) { b = a; a = d; } else if (d < b) b = d;
		}
		return b - a;
	}
	float net(vec2 x) {
		float a = cells(x + 0.25 * sin(x.yx * 1.7 + uTime * 0.4)), b = cells(x * 1.73 + 4.0 + 0.2 * sin(x.yx * 2.3 - uTime * 0.3));
		return pow(1.0 - clamp(a, 0.0, 1.0), 13.0) * 0.95 + pow(1.0 - clamp(b, 0.0, 1.0), 16.0) * 0.45;
	}
	float light(vec3 p, vec3 w) {
		float c = 0.0;
		if (w.x > 0.05) c += net(p.zy * 8.0) * w.x;
		if (w.y > 0.05) c += net(p.xz * 8.0) * w.y;
		if (w.z > 0.05) c += net(p.xy * 8.0) * w.z;
		float s = 0.5 + 0.5 * sin(p.x * 7.0 + uTime * 0.23 + 2.0 * sin(p.y * 5.0 - uTime * 0.17)) * sin(p.z * 6.0 - uTime * 0.19 + 1.5 * sin(p.x * 4.0));
		return c * (0.4 + 1.1 * s * s);
	}
	// what is left of light that has gone so far through water
	vec3 through(float way) { return exp(-way * vec3(15.0, 4.2, 2.6)); }
`;

export interface PlanetOptions {
	stone: THREE.Texture;
	moss: THREE.Texture;
	/** how many tufts of moss */
	tufts?: number;
}

export class PlanetBody {
	g = new THREE.Group();
	/** the way of every wall on the ground, from corner to corner, and its length */
	ways: V3[][];
	/** how high it is where the reader's finger finds it */
	touch: THREE.Mesh;
	private F: Row;
	private W: Row;
	private L: Row;
	private C: Row;
	private time = { value: 0 };
	/** how bright the planet is (the water; the rest depends on the lamps) */
	private bright = { value: 1 };
	private jets = new Set<{ mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; wall: number; to: number }>();
	private frames: { mid: V3; up: V3; dir: V3; side: V3; half: number; length: number }[] = [];

	constructor(
		public map: PlanetMap,
		o: PlanetOptions
	) {
		const { walls, sides, fields, corners } = map;
		[this.F, this.W, this.L, this.C] = [new Row(fields.length), new Row(walls.length), new Row(walls.length), new Row(corners.length)];
		const defines = `\n#define FIELDS ${fields.length}.0\n#define WALLS ${walls.length}.0\n#define CORNERS ${corners.length}.0\n#define H ${H.toFixed(4)}\n#define T ${T.toFixed(4)}\n#define LEVEL ${LEVEL.toFixed(4)}\n`;
		const uniforms = { dF: { value: this.F.t }, dW: { value: this.W.t }, dL: { value: this.L.t }, dC: { value: this.C.t }, uTime: this.time };
		const look = defines + LOOK;
		const day = theme.day;

		// ── the ways of the walls ──
		const places = corners.map((c) => this.place(c));
		this.ways = walls.map(([a, b]) => this.way(a, b));
		const frame = (P: V3[], i: number) => {
			const dir = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
			const up = this.up(P[i]);
			return { up, dir, side: up.clone().cross(dir).normalize() };
		};
		const lengths = this.ways.map((P) => P.reduce((s, p, i) => (i ? s + p.distanceTo(P[i - 1]) : 0), 0));

		// ── walls: a stone body from each post to the gate ──
		const stone = new Pile();
		const profile: [number, number][] = [[-T, -0.012], [-T * 0.95, H - 0.01], [-T * 0.95 + 0.009, H], [T * 0.95 - 0.009, H], [T * 0.95, H - 0.01], [T, -0.012]];
		const brass = new Pile();
		const along = (P: V3[], x: number) => {
			const s = clamp(x) * (P.length - 1);
			const i = Math.min(P.length - 2, Math.floor(s));
			return { p: this.on(P[i].clone().lerp(P[i + 1], s - i)), ...frame(P, Math.round(s)) };
		};
		walls.forEach((_, w) => {
			const P = this.ways[w];
			const L = lengths[w];
			const half = clamp(0.21 * (L - 0.09), 0.058, 0.088);
			const m = along(P, 0.5);
			this.frames[w] = { mid: m.p, up: m.up, dir: m.dir, side: m.side, half, length: L };
			// on which side is which field?
			const first = sides[w][0];
			const centre = this.centre(first);
			const [neg, pos] = m.side.dot(centre.clone().sub(m.p)) > 0 ? [sides[w][1], first] : [first, sides[w][1]];
			for (const end of [0, 1]) {
				const [from, to] = end ? [0.5 + half / L, 1] : [0, 0.5 - half / L];
				const steps = 7;
				for (let k = 0; k < profile.length - 1; k++) {
					const [[d0, h0], [d1, h1]] = [profile[k], profile[k + 1]];
					const l = Math.hypot(d1 - d0, h1 - h0);
					for (let i = 0; i <= steps; i++) {
						const x = from + ((to - from) * i) / steps;
						const f = along(P, x);
						const n = f.side.clone().multiplyScalar(-(h1 - h0) / l).addScaledVector(f.up, (d1 - d0) / l);
						if (k === 0) n.set(0, 0, 0).addScaledVector(f.side, -1);
						if (k === profile.length - 2) n.copy(f.side);
						for (const [d, h] of [[d0, h0], [d1, h1]]) stone.put(f.p.clone().addScaledVector(f.side, d).addScaledVector(f.up, h), n, { wal: [(x - 0.5) * L, d, h], sid: [neg, pos], wid: [w] });
						if (i) {
							const q = stone.n - 4;
							stone.quad(q, q + 2, q + 3, q + 1);
						}
					}
				}
				// the end at the gate
				const x = end ? from : to;
				const f = along(P, x);
				const n = f.dir.clone().multiplyScalar(end ? -1 : 1);
				const ids = profile.map(([d, h]) => stone.put(f.p.clone().addScaledVector(f.side, d).addScaledVector(f.up, h), n, { wal: [(x - 0.5) * L, d, h], sid: [neg, pos], wid: [w] }));
				for (let i = 1; i < ids.length - 1; i++) stone.index.push(...(end ? [ids[0], ids[i], ids[i + 1]] : [ids[0], ids[i + 1], ids[i]]));
			}
			// the gate: two jambs that stand still, and a panel with three ribs and a rail that is lifted
			const box = (x: number, h: number, d: number, lx: number, lh: number, ld: number, lift: number) => {
				for (const axis of [0, 1, 2])
					for (const s of [-1, 1]) {
						const e = [m.dir, m.up, m.side];
						const size = [lx / 2, lh / 2, ld / 2];
						const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
						const c = m.p.clone().addScaledVector(m.dir, x).addScaledVector(m.up, h).addScaledVector(m.side, d).addScaledVector(e[axis], s * size[axis]);
						const n = e[axis].clone().multiplyScalar(s);
						const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => brass.put(c.clone().addScaledVector(e[u], a * size[u]).addScaledVector(e[v], b * size[v]), n, { lft: [m.up.x * lift, m.up.y * lift, m.up.z * lift], wid: [w], rim: [a, b] }));
						// (the three directions are dir, up, side: dir × up = −side, so the order is turned round)
						if (s > 0) brass.quad(q[3], q[2], q[1], q[0]);
						else brass.quad(q[0], q[1], q[2], q[3]);
					}
			};
			for (const s of [-1, 1]) box(s * (half - 0.004), (H + 0.004) / 2, 0, 0.013, H + 0.004, 2 * T + 0.008, 0);
			const wide = 2 * half - 0.022;
			box(0, H / 2 - 0.002, 0, wide, H - 0.008, 0.012, 1);
			for (const h of [0.2, 0.5, 0.8]) for (const s of [-1, 1]) box(0, H * h, s * 0.008, wide, 0.011, 0.007, 1);
			box(0, H - 0.004, 0, wide + 0.004, 0.013, 0.03, 1);
		});
		const stoneMaterial = stuff({
			map: o.stone,
			scale: 1.9,
			relief: 0.0015,
			rough: 0.66,
			env: day ? 0.8 : 0.6,
			color: day ? '#fff6e4' : '#ffefd6',
			uniforms,
			vertexDecl: 'attribute vec3 wal; attribute vec2 sid; attribute float wid; varying vec3 vWal; varying vec2 vSid; varying float vWid;',
			vertex: 'vWal = wal; vSid = sid; vWid = wid;',
			decl: look + NET + 'varying vec3 vWal; varying vec2 vSid; varying float vWid; float under = 0.0, sea = 0.0;',
			body: /* glsl */ `
				{
					// blocks in three courses, each a little different, with narrow joints
					float top = step(H - 0.002, vWal.z), row = top > 0.5 ? 3.0 : floor(clamp(vWal.z / H, 0.0, 0.999) * 3.0);
					float x = vWal.x / 0.082 + 0.5 * mod(row, 2.0) + h1(vWid + 3.0 * row), cell = floor(x);
					float fx = fwidth(vWal.x / 0.082) + 1e-4, dx = 0.5 - abs(fract(x) - 0.5);
					float z = vWal.z / H * 3.0, fz = fwidth(z) + 1e-4, dz = top > 0.5 ? 1.0 : 0.5 - abs(fract(z) - 0.5);
					float joint = max(1.0 - smoothstep(0.018, 0.022 + max(0.03, 1.3 * fx), dx), 1.0 - smoothstep(0.02, 0.03 + max(0.05, 1.3 * fz), dz));
					joint *= 1.0 / (1.0 + 7.0 * fx * fx + 2.0 * fz * fz);
					float own = h1(cell * 13.1 + row * 7.7 + vWid * 3.3);
					diffuseColor.rgb *= mix(0.84, 1.1, own) * mix(vec3(1.04, 1.0, 0.92), vec3(0.97, 1.0, 1.03), h1(own * 91.0));
					diffuseColor.rgb *= 1.0 - 0.52 * joint;
					shade = mix(0.55, 1.0, smoothstep(0.0, 0.07, vWal.z)) * (1.0 - 0.3 * joint);
					// the water on this side of the wall
					sea = ofField(vWal.y < 0.0 ? vSid.x : vSid.y).x * LEVEL;
					under = (1.0 - smoothstep(sea - 0.002, sea + 0.001, vWal.z)) * step(0.004, sea);
					diffuseColor.rgb *= mix(1.0, 0.7, step(0.004, sea) * (1.0 - smoothstep(sea, sea + 0.012, vWal.z)) * (1.0 - under));
					diffuseColor.rgb *= mix(vec3(1.0), through(1.5 * (sea - vWal.z) + 0.03) * 0.85, under);
				}
			`,
			glow: 'totalEmissiveRadiance += ofWall(vWid).y * vec3(0.5, 0.33, 0.12) * 0.5;',
			late: 'if (under > 0.0) { float c = light(P, W); reflectedLight.directDiffuse *= 1.0 + under * c * 3.0; reflectedLight.indirectDiffuse *= 1.0 + under * c * 1.2; }'
		});
		this.add(stone.make({ wid: 1, sid: 2 }), stoneMaterial);
		const lifted = (c: string) => `{ vec4 q = texture2D(dW, vec2((wid + 0.5) / WALLS, 0.5)); ${c} += lft * q.x * ${(0.82 * H).toFixed(4)}; }`;
		const gateUniforms = { dW: { value: this.W.t } };
		const gate = stuff({
			color: day ? '#d99a3a' : '#f0ab45',
			rough: 0.42,
			metal: 1,
			env: day ? 1 : 1.05,
			uniforms,
			vertexDecl: defines + 'uniform sampler2D dW; attribute vec3 lft; attribute float wid; attribute vec2 rim; varying float vWid; varying vec2 vRim;',
			vertex: `vWid = wid; vRim = rim; ${lifted('transformed')}`,
			decl: look + 'varying float vWid; varying vec2 vRim;',
			// (a little worn in the middle, brighter along the edges)
			body: 'diffuseColor.rgb *= mix(0.72, 1.08, smoothstep(0.75, 0.97, max(abs(vRim.x), abs(vRim.y))));',
			glow: 'totalEmissiveRadiance += ofWall(vWid).y * vec3(0.6, 0.36, 0.1) * 0.7;',
			// (a plate that looks straight at the lamp stays brass and doesn't turn white)
			late: 'reflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(0.95, 0.60, 0.22)); reflectedLight.indirectSpecular = min(reflectedLight.indirectSpecular, vec3(0.9, 0.58, 0.22));'
		});
		const gateShadow = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
		gateShadow.onBeforeCompile = (h) => {
			Object.assign(h.uniforms, gateUniforms);
			h.vertexShader = h.vertexShader
				.replace('#include <common>', `#include <common>${defines}uniform sampler2D dW; attribute vec3 lft; attribute float wid;`)
				.replace('#include <begin_vertex>', `#include <begin_vertex>\n${lifted('transformed')}`);
		};
		this.add(brass.make({ wid: 1, rim: 2 }), gate).customDepthMaterial = gateShadow;

		// ── a post at every corner, with a ball of brass on it ──
		const turned = (pile: Pile, p: V3, up: V3, rings: [number, number][], seg: number, id: number, smooth: boolean) => {
			const a = V(0.31, 0.2, 0.93).cross(up).normalize();
			const b = up.clone().cross(a);
			for (let k = 0; k < rings.length - 1; k++) {
				const [[r0, h0], [r1, h1]] = [rings[k], rings[k + 1]];
				const normal = (i: number, out: V3, r: number, h: number) => {
					if (smooth) return out.multiplyScalar(r).addScaledVector(up, h - rings[0][1] - (rings[rings.length - 1][1] - rings[0][1]) / 2).normalize();
					const l = Math.hypot(r1 - r0, h1 - h0) || 1;
					return out.multiplyScalar((h1 - h0) / l).addScaledVector(up, (r0 - r1) / l);
				};
				for (let i = 0; i <= seg; i++) {
					const t = (2 * Math.PI * i) / seg;
					const out = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t));
					for (const [r, h] of [[r0, h0], [r1, h1]]) pile.put(p.clone().addScaledVector(out, r).addScaledVector(up, h), normal(i, out.clone(), r, h), { wid: [id] });
					if (i) {
						const q = pile.n - 4;
						pile.quad(q, q + 2, q + 3, q + 1);
					}
				}
			}
		};
		const posts = new Pile();
		const balls = new Pile();
		const BALL = 0.025;
		places.forEach((p, c) => {
			const up = this.up(p);
			turned(posts, p, up, [[POST, -0.012], [POST, H + 0.002], [POST * 1.1, H + 0.005], [POST * 1.13, H + 0.011], [POST * 1.08, H + 0.016], [POST * 0.3, H + 0.018], [0.001, H + 0.018]], 28, c, false);
			turned(balls, p, up, Array.from({ length: 13 }, (_, i) => [Math.max(1e-4, BALL * Math.sin((Math.PI * i) / 12)), H + 0.014 + BALL - BALL * Math.cos((Math.PI * i) / 12)] as [number, number]), 20, c, true);
		});
		this.add(posts.make({ wid: 1 }), stuff({ map: o.stone, scale: 2.6, relief: 0.001, rough: 0.6, env: day ? 0.8 : 0.6, color: day ? '#fff8ea' : '#fff1dc' }));
		this.add(
			balls.make({ wid: 1 }),
			stuff({
				color: day ? '#e0a040' : '#f6b446',
				rough: 0.2,
				metal: 1,
				env: day ? 1.2 : 1.8,
				uniforms,
				vertexDecl: 'attribute float wid; varying float vWid;',
				vertex: 'vWid = wid;',
				decl: defines + 'uniform sampler2D dC; varying float vWid;',
				glow: day
					? '{ vec4 q = texture2D(dC, vec2((floor(vWid + 0.5) + 0.5) / CORNERS, 0.5)); totalEmissiveRadiance += mix(vec3(0.42, 0.24, 0.03), vec3(0.62, 0.05, 0.22), q.y) * q.x; }'
					: '{ vec4 q = texture2D(dC, vec2((floor(vWid + 0.5) + 0.5) / CORNERS, 0.5)); totalEmissiveRadiance += mix(vec3(1.0, 0.50, 0.12), vec3(1.0, 0.16, 0.36), q.y) * q.x * 0.55; }'
			})
		);

		// ── the ground of every field, and the water over it: from the middle of the field out to the walls ──
		const patch = (rings: number, step: number) => {
			const pile = new Pile();
			fields.forEach((_, f) => {
				const rim = this.rim(f, step);
				const c = this.centre(f);
				const from = pile.n;
				for (let i = 0; i <= rings; i++)
					for (const q of rim) {
						const x = (i / rings) ** 0.8; // (finer near the walls)
						const p = this.on(c.clone().lerp(q, x));
						pile.put(p, this.up(p), { wid: [f], rad: [p.distanceTo(q)] });
					}
				const m = rim.length;
				for (let i = 0; i < rings; i++)
					for (let a = 0; a < m; a++) {
						const b = (a + 1) % m;
						pile.quad(from + i * m + a, from + (i + 1) * m + a, from + (i + 1) * m + b, from + i * m + b);
					}
			});
			return pile.make({ wid: 1, rad: 1 });
		};
		this.add(
			patch(16, 2),
			stuff({
				map: o.moss,
				scale: 1.25,
				relief: 0.02,
				rough: 0.95,
				env: 0.35,
				color: day ? '#b9c46a' : '#7d8a45',
				uniforms,
				vertexDecl: 'attribute float wid, rad; varying float vWid, vRad;',
				vertex: 'vWid = wid; vRad = rad;',
				decl: look + NET + 'varying float vWid, vRad; float wet = 0.0;',
				body: /* glsl */ `
					{
						vec4 q = ofField(vWid);
						wet = smoothstep(0.02, 0.3, q.x);
						float big = 0.86 + 0.3 * sin(P.x * 5.0 + 2.0 * sin(P.y * 4.0)) * sin(P.z * 6.0 + P.y * 3.0);
						diffuseColor.rgb *= big;
						// under water: pale sand
						float grain = dot(tx, vec3(0.33));
						vec3 sand = ${day ? 'vec3(0.42, 0.42, 0.34)' : 'vec3(0.30, 0.31, 0.26)'} * (0.72 + 0.5 * grain) * (0.9 + 0.2 * big);
						diffuseColor.rgb = mix(diffuseColor.rgb, sand * through(1.35 * LEVEL * q.x), wet);
						height *= 1.0 - 0.75 * wet;
						shade = mix(0.42, 1.0, smoothstep(T * 0.9, T + 0.085, vRad));
					}
				`,
				glow: 'totalEmissiveRadiance += ofField(vWid).y * (1.0 - wet) * tx * vec3(0.5, 0.42, 0.1) * 0.5;',
				late: 'if (wet > 0.01) { float c = light(P, W); reflectedLight.directDiffuse *= 1.0 + wet * c * ' + (day ? '5.0' : '9.0') + '; reflectedLight.indirectDiffuse *= 1.0 + wet * c * ' + (day ? '1.6' : '3.0') + '; }'
			})
		).castShadow = false;
		this.grow(o.tufts ?? 20000, uniforms, look, day);
		const water = new THREE.Mesh(
			patch(12, 2),
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				uniforms: { ...uniforms, uLamp: { value: LAMP }, uBright: this.bright },
				transparent: true,
				depthWrite: false,
				blending: THREE.CustomBlending,
				blendSrc: THREE.OneFactor,
				blendDst: THREE.OneMinusSrcAlphaFactor,
				vertexShader: `${defines}
					attribute float wid, rad;
					uniform sampler2D dF;
					uniform float uTime;
					varying vec3 vP, vO, vN, vW;
					varying float vLevel, vRad, vHot;
					void main() {
						vec4 q = texture2D(dF, vec2((wid + 0.5) / FIELDS, 0.5));
						vLevel = q.x; vHot = q.y; vRad = rad; vO = normal; vP = position;
						vec3 p = position + normal * (q.x * LEVEL - 0.003 + 0.0006 * sin(uTime * 1.7 + position.x * 23.0 + position.z * 17.0));
						vec4 w = modelMatrix * vec4(p, 1.0);
						vW = w.xyz;
						vN = mat3(modelMatrix) * normal;
						gl_Position = projectionMatrix * viewMatrix * w;
					}`,
				fragmentShader: `${defines}
					uniform float uTime;
					uniform vec3 uLamp;
					uniform float uBright;
					uniform mat4 modelMatrix;
					varying vec3 vP, vO, vN, vW;
					varying float vLevel, vRad, vHot;
					vec3 waves(vec3 p) {
						vec3 g = vec3(0.0);
						for (int i = 0; i < 5; i++) {
							float k = float(i), s = 7.0 + 7.0 * k;
							vec3 d = normalize(vec3(sin(k * 2.4 + 1.0), cos(k * 1.7), sin(k * 3.1 + 2.0)));
							g += d * cos(dot(p, d) * s * 2.0 + uTime * (1.1 + 0.5 * k) + 2.0 * sin(dot(p.zxy, d) * s * 0.7 + uTime * 0.6)) / (1.0 + 0.5 * k);
						}
						return g;
					}
					vec3 sky(vec3 d) {
						#ifdef DAY
						vec3 c = mix(vec3(0.62, 0.66, 0.68), vec3(0.80, 0.90, 1.0), smoothstep(-0.2, 0.8, d.y));
						return c + vec3(3.2, 3.0, 2.6) * smoothstep(0.955, 0.985, dot(d, uLamp));
						#else
						vec3 c = mix(vec3(0.010, 0.012, 0.022), vec3(0.03, 0.05, 0.12), smoothstep(-0.2, 0.9, d.y));
						c += vec3(0.25, 0.42, 0.8) * 1.6 * smoothstep(0.90, 0.99, dot(d, normalize(vec3(0.86, 0.3, -0.35))));
						return c + vec3(7.0, 5.2, 3.4) * smoothstep(0.955, 0.985, dot(d, uLamp));
						#endif
					}
					void main() {
						if (vLevel < 0.012) discard;
						mat3 M = mat3(modelMatrix);
						vec3 N0 = normalize(vN), V = normalize(cameraPosition - vW);
						vec3 N = normalize(M * (normalize(vO) + 0.042 * waves(vP) * smoothstep(0.0, 0.4, vLevel)));
						float nv = clamp(dot(N, V), 0.0, 1.0), flat_ = clamp(dot(N0, V), 0.0, 1.0);
						if (dot(N0, V) < 0.0) discard;
						// how much water one looks through (the ray is bent at the surface)
						float way = vLevel * LEVEL / sqrt(1.0 - (1.0 - flat_ * flat_) / 1.77);
						float fresnel = 0.02 + 0.98 * pow(1.0 - nv, 5.0);
						float sun = clamp(dot(N0, uLamp), 0.0, 1.0);
						#ifdef DAY
						float body = 1.0 - exp(-way * 5.2);
						vec3 deep = vec3(0.012, 0.17, 0.25) * (0.5 + 0.8 * sun);
						fresnel *= 0.75;
						#else
						float body = 1.0 - exp(-way * 4.4);
						vec3 deep = vec3(0.004, 0.062, 0.088) * (0.35 + 1.5 * sun) + vec3(0.0, 0.010, 0.028);
						#endif
						vec3 R = reflect(-V, N);
						vec3 mirror = min(sky(R), vec3(9.0)) * fresnel;
						float spark = pow(clamp(dot(R, uLamp), 0.0, 1.0), 900.0);
						mirror += vec3(1.0, 0.92, 0.78) * spark * 1.1;
						// a fine bright line where the water meets the stone
						float edge = smoothstep(T + 0.010, T + 0.002, vRad) * 0.10;
						vec3 c = deep * body + mirror + edge * vec3(0.6, 0.9, 0.95) * (0.3 + sun);
						c = c * uBright + vHot * vec3(0.02, 0.07, 0.08);
						float a = clamp(body + fresnel + edge, 0.0, 1.0);
						float there = smoothstep(0.012, 0.06, vLevel);
						gl_FragColor = vec4(c, 1.0);
						#include <tonemapping_fragment>
						#include <colorspace_fragment>
						gl_FragColor = vec4(gl_FragColor.rgb, a) * there;
					}`
			})
		);
		water.renderOrder = 3;
		this.g.add(water);

		// ── light on the closed walls ──
		const glow = new Pile();
		const WIDE = 0.075;
		this.ways.forEach((P, w) => {
			const n = P.length - 1;
			for (let i = 0; i <= n; i++) {
				const f = frame(P, i);
				for (const s of [-1, 0, 1]) glow.put(this.on(P[i], H + 0.0085).addScaledVector(f.side, s * WIDE), f.up, { at: [i / n, s * WIDE], wid: [w] });
				if (i) {
					const q = glow.n - 6;
					glow.quad(q, q + 3, q + 4, q + 1);
					glow.quad(q + 1, q + 4, q + 5, q + 2);
				}
			}
		});
		// (the two rings of the torus can be seen through the planet, dotted)
		const strip = glow.make({ at: 2, wid: 1 });
		for (const hidden of [true, false]) {
			const ribbon = new THREE.Mesh(
			strip,
			new THREE.ShaderMaterial({
				defines: { ...dayDefine(), ...(hidden ? { BEHIND: '' } : {}) },
				depthFunc: hidden ? THREE.GreaterDepth : THREE.LessEqualDepth,
				uniforms,
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				blending: THREE.CustomBlending,
				blendSrc: THREE.OneFactor,
				blendDst: THREE.OneMinusSrcAlphaFactor,
				vertexShader: `${defines} uniform sampler2D dL; attribute vec2 at; attribute float wid; varying vec2 q; varying vec4 l; varying float f;
					void main() {
						q = at; l = texture2D(dL, vec2((wid + 0.5) / WALLS, 0.5));
						vec4 v = modelViewMatrix * vec4(position, 1.0);
						f = dot(normalize(normalMatrix * normal), normalize(-v.xyz));
						v.xyz *= 0.9985;
						gl_Position = l.z < 0.004 ? vec4(9.0, 9.0, 9.0, 1.0) : projectionMatrix * v;
					}`,
				fragmentShader: `varying vec2 q; varying vec4 l; varying float f;
					void main() {
						#ifdef BEHIND
						if (l.w < 0.5) discard;
						#else
						if (f < 0.0) discard;
						#endif
						float x = l.y > 0.5 ? 1.0 - q.x : q.x;
						float e = fwidth(x) + 1e-4, on = 1.0 - smoothstep(l.x * 1.03 - 0.02 - e, l.x * 1.03, x);
						float s = abs(q.y), w = fwidth(q.y);
						float wide = 0.0075 + 0.0035 * l.w, core = 1.0 - smoothstep(wide - w * 0.5, wide + w * 0.8 + 0.001, s);
						float head = exp(-max(0.0, l.x - x) * 9.0) * (1.0 - smoothstep(0.97, 1.0, l.x));
						#ifdef BEHIND
						float d = fract(q.x * 7.0), u = fwidth(q.x * 7.0) + 0.05, a = 0.5 * core * on * l.z * smoothstep(0.0, u, d) * (1.0 - smoothstep(0.5, 0.5 + u, d));
							#ifdef DAY
							gl_FragColor = vec4(vec3(0.80, 0.08, 0.34) * a, a);
							#else
							gl_FragColor = vec4(vec3(1.0, 0.45, 0.62) * a, a);
							#endif
						#else
						#ifdef DAY
						vec3 hue = mix(vec3(0.76, 0.46, 0.04), vec3(0.80, 0.08, 0.34), l.w);
						float halo = exp(-s * s * 2600.0) * 0.3;
						float a = clamp(core + halo, 0.0, 1.0) * on * l.z * smoothstep(0.0, 0.2, f);
						gl_FragColor = vec4(mix(hue, vec3(1.0, 0.85, 0.5), 0.6 * head * core) * a, a);
						#else
						vec3 hue = mix(vec3(1.0, 0.62, 0.20), vec3(1.0, 0.30, 0.52), l.w);
						float halo = exp(-s * s * 1300.0) * 0.46 + exp(-s * s * 420.0) * 0.20;
						vec3 c = mix(hue, vec3(1.0, 0.95, 0.84), 0.66 + 0.3 * head) * core + hue * halo * (1.0 + head);
						float k = on * l.z * smoothstep(0.0, 0.16, f);
						gl_FragColor = vec4(c * k, core * k);
						#endif
						#endif
					}`
			})
		);
			ribbon.renderOrder = hidden ? 5 : 6;
			this.g.add(ribbon);
		}

		// a body without detail, for the question what lies under a finger
		const [R0, R1] = map.R;
		this.touch = new THREE.Mesh(R0 ? new THREE.TorusGeometry(R0, R1 + 0.5 * H, 28, 72).rotateX(Math.PI / 2) : new THREE.SphereGeometry(R1 + 0.5 * H, 56, 32));
		this.touch.visible = false;
		this.g.add(this.touch);
	}

	private add(g: THREE.BufferGeometry, m: THREE.Material) {
		const x = new THREE.Mesh(g, m);
		x.castShadow = x.receiveShadow = true;
		this.g.add(x);
		return x;
	}
	/** a corner of the map, in space */
	place(c: number[]): V3 {
		const [R0, R1] = this.map.R;
		if (!R0) return V(...c).normalize();
		const [u, v] = c;
		return V((R0 + R1 * Math.cos(v)) * Math.cos(u), R1 * Math.sin(v), (R0 + R1 * Math.cos(v)) * Math.sin(u));
	}
	/** which way is up here */
	up(p: V3): V3 {
		const R0 = this.map.R[0];
		if (!R0) return p.clone().normalize();
		const l = Math.hypot(p.x, p.z) || 1;
		return V(p.x - (R0 * p.x) / l, p.y, p.z - (R0 * p.z) / l).normalize();
	}
	/** the place on the ground (or so high above it) next to p */
	on(p: V3, h = 0): V3 {
		const [R0, R1] = this.map.R;
		const u = this.up(p);
		if (!R0) return u.multiplyScalar(R1 + h);
		const l = Math.hypot(p.x, p.z) || 1;
		return u.multiplyScalar(R1 + h).add(V((R0 * p.x) / l, 0, (R0 * p.z) / l));
	}
	/** the shortest way on the ground from one corner to another: an arc of a great circle; on the torus a straight line in the two angles */
	private way(a: number, b: number): V3[] {
		const [p, q] = [this.map.corners[a], this.map.corners[b]];
		if (!this.map.R[0]) {
			const [A, B] = [this.place(p), this.place(q)];
			const t = A.angleTo(B);
			return Array.from({ length: N + 1 }, (_, i) => A.clone().multiplyScalar(Math.sin(t * (1 - i / N))).addScaledVector(B, Math.sin((t * i) / N)).divideScalar(Math.sin(t)).normalize());
		}
		const d = p.map((x, k) => q[k] - x - 2 * Math.PI * Math.round((q[k] - x) / (2 * Math.PI)));
		return Array.from({ length: N + 1 }, (_, i) => this.place(p.map((x, k) => x + (d[k] * i) / N)));
	}
	/** the edge of a field, once around */
	private rim(f: number, step: number): V3[] {
		const ring = this.map.fields[f];
		return ring.flatMap((a, i) => {
			const b = ring[(i + 1) % ring.length];
			const w = this.map.walls.findIndex((x) => x[0] === Math.min(a, b) && x[1] === Math.max(a, b));
			const P = a < b ? this.ways[w] : [...this.ways[w]].reverse();
			return P.filter((_, k) => k % step === 0 && k < P.length - 1);
		});
	}
	private centres: V3[] = [];
	centre(f: number): V3 {
		return (this.centres[f] ??= (() => {
			const R = this.rim(f, 2);
			const c = R.reduce((s, p) => s.add(p), V()).divideScalar(R.length);
			return this.on(c);
		})());
	}
	/** the middle of a wall, and which way is up there */
	gate(w: number) {
		return this.frames[w];
	}

	/** tufts of moss, everywhere but next to the walls */
	private grow(n: number, uniforms: Record<string, THREE.IUniform>, look: string, day: boolean) {
		const g = new THREE.InstancedBufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -0.8, 0.6, 0.35, 0.8, 0.6, 0.35, 0, 1, 1], 3));
		g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
		g.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 4]);
		const [at, to, size, own] = [[], [], [], []] as number[][];
		const rims = this.map.fields.map((_, f) => this.rim(f, 2));
		const area = rims.map((R, f) => R.reduce((s, p, i) => s + p.clone().sub(this.centre(f)).cross(R[(i + 1) % R.length].clone().sub(this.centre(f))).length() / 2, 0));
		const all = area.reduce((s, a) => s + a, 0);
		let id = 0;
		rims.forEach((R, f) => {
			const c = this.centre(f);
			const many = Math.round((n * area[f]) / all);
			for (let i = 0; i < many; i++) {
				id++;
				const s = chance(id, 1) * R.length;
				const edge = R[Math.floor(s)].clone().lerp(R[(Math.floor(s) + 1) % R.length], s % 1);
				const p = this.on(c.clone().lerp(edge, Math.sqrt(chance(id, 2))));
				if (Math.min(...R.map((q) => q.distanceToSquared(p))) < (T + 0.006) ** 2) continue;
				const up = this.up(p);
				const x = V(chance(id, 3) - 0.5, chance(id, 4) - 0.5, chance(id, 5) - 0.5).cross(up).normalize();
				const thick = (Math.sin(p.x * 17 + p.y * 5 - p.z * 9) + Math.sin(p.y * 19 - p.x * 8 + p.z * 6) + Math.sin(p.z * 21 - p.y * 11 + p.x * 5)) / 3;
				at.push(p.x, p.y, p.z);
				to.push(x.x, x.y, x.z);
				size.push(0.0027 + 0.0016 * chance(id, 6), 0.011 + 0.013 * clamp(thick + 0.35) + 0.008 * chance(id, 7), 0.005 + 0.009 * chance(id, 8));
				own.push(f, 0.55 * chance(id, 9) + 0.45 * clamp(0.5 * thick + 0.5));
			}
		});
		g.instanceCount = at.length / 3;
		for (const [k, l, m] of [['iAt', at, 3], ['iTo', to, 3], ['iSize', size, 3], ['iOwn', own, 2]] as [string, number[], number][]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(l), m));
		const [R0] = this.map.R;
		const m = stuff({
			rough: 0.85,
			env: 0.3,
			side: THREE.DoubleSide,
			uniforms,
			vertexDecl: `${look} attribute vec3 iAt, iTo, iSize; attribute vec2 iOwn; varying float vOwn, vTip, vWid;
				vec3 above(vec3 p) { ${R0 ? `float l = length(p.xz); return normalize(p - vec3(p.x / l, 0.0, p.z / l) * ${R0.toFixed(3)});` : 'return normalize(p);'} }`,
			normal: 'vec3 up_ = above(iAt), lean_ = cross(up_, iTo); objectNormal = normalize(up_ + 0.5 * lean_ + 0.25 * position.x * iTo);',
			vertex: `vOwn = iOwn.y; vTip = position.y; vWid = iOwn.x;
				transformed = iAt + iTo * position.x * iSize.x + up_ * (position.y * iSize.y - 0.002) + lean_ * position.z * iSize.z;
				transformed -= up_ * 0.045 * smoothstep(0.02, 0.34, ofField(iOwn.x).x);`,
			decl: look + 'varying float vOwn, vTip, vWid;',
			body: day
				? 'diffuseColor.rgb = mix(mix(vec3(0.10, 0.17, 0.025), vec3(0.36, 0.45, 0.085), vOwn), vec3(0.62, 0.6, 0.2), pow(vOwn, 7.0)) * mix(0.5, 1.0, vTip); shade = mix(0.5, 1.0, vTip);'
				: 'diffuseColor.rgb = mix(mix(vec3(0.045, 0.085, 0.014), vec3(0.2, 0.27, 0.05), vOwn), vec3(0.4, 0.38, 0.11), pow(vOwn, 7.0)) * mix(0.4, 1.0, vTip); shade = mix(0.4, 1.0, vTip);',
			glow: 'totalEmissiveRadiance += ofField(vWid).y * vec3(0.16, 0.15, 0.03) * (0.3 + vOwn) * vTip * 0.8;'
		});
		// (blades are lit by the way they were given, whichever side one sees)
		const compile = m.onBeforeCompile;
		m.onBeforeCompile = (h, r) => {
			compile(h, r);
			h.fragmentShader = h.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;');
		};
		const key = m.customProgramCacheKey();
		m.customProgramCacheKey = () => key + 'tufts';
		const x = new THREE.Mesh(g, m);
		x.receiveShadow = true;
		x.frustumCulled = false;
		this.g.add(x);
	}

	// ── what moves ──
	/** how full a field is, 0 to 1 */
	fill(f: number, x: number) {
		return this.F.set(f, 0, x);
	}
	/** how far a gate is open, 0 to 1 */
	lift(w: number, x: number) {
		return this.W.set(w, 0, x);
	}
	/** what the reader points at */
	point(wall: number, field: number) {
		let moved = false;
		for (let i = 0; i < this.W.n; i++) moved = this.W.set(i, 1, i === wall ? 1 : 0) || moved;
		for (let i = 0; i < this.F.n; i++) moved = this.F.set(i, 1, i === field ? 1 : 0) || moved;
		return moved;
	}
	/** the gates of these walls light up a little */
	hint(walls: number[], k: number) {
		for (const w of walls) this.W.set(w, 1, k);
	}
	/** the light on a wall: how far along it is, from its second corner (true) or its first, how strong, and from gold (0) to rose (1) */
	shine(w: number, to: number, back: boolean, k: number, hue = 0) {
		const a = this.L.set(w, 0, to);
		const b = this.L.set(w, 1, back ? 1 : 0);
		const c = this.L.set(w, 2, k);
		return this.L.set(w, 3, hue) || a || b || c;
	}
	/** the light on a corner */
	spark(c: number, k: number, hue = 0) {
		const a = this.C.set(c, 0, k);
		return this.C.set(c, 1, hue) || a;
	}
	/** the water shoots through a gate into the field behind it, k from 0 to 1 */
	pour(w: number, to: number, k: number) {
		let j = [...this.jets].find((x) => x.wall === w);
		if (k < 0.01) {
			if (!j) return;
			this.g.remove(j.mesh);
			j.mesh.geometry.dispose();
			j.mesh.material.dispose();
			this.jets.delete(j);
			return;
		}
		if (!j) this.jets.add((j = { mesh: this.jet(w, to), wall: w, to }));
		j.mesh.material.uniforms.k.value = k;
	}
	private jet(w: number, to: number) {
		const { mid, up, dir, side, half } = this.frames[w];
		const n = side.clone();
		if (n.dot(this.centre(to).clone().sub(mid)) < 0) n.negate();
		const g = new THREE.BufferGeometry();
		const [pos, uv, index] = [[], [], []] as number[][];
		const [A, B] = [12, 16];
		for (let i = 0; i <= B; i++)
			for (let b = 0; b <= A; b++) {
				const [z, c] = [i / B, b / A];
				const h = LEVEL * 0.82 * (1 - clamp((z - 0.14) / 0.62) ** 2);
				const wide = (c - 0.5) * 2 * (half - 0.012) * (1 + 0.55 * clamp(z - 0.35));
				const p = this.on(mid.clone().addScaledVector(n, -0.02 + 0.12 * z).addScaledVector(dir, wide), Math.max(0.008, h) + 0.0022 * Math.sin(c * 9 + w));
				pos.push(p.x, p.y, p.z);
				uv.push(c, z);
				if (i < B && b < A) {
					const q = i * (A + 1) + b;
					index.push(q, q + 1, q + A + 2, q, q + A + 2, q + A + 1);
				}
			}
		void up;
		g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
		g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
		g.setIndex(index);
		const mesh = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				uniforms: { k: { value: 0 }, uTime: this.time },
				vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: /* glsl */ `
					uniform float k, uTime;
					varying vec2 q;
					float h(float n) { return fract(sin(n * 127.1) * 43758.5); }
					void main() {
						float s = 0.0;
						for (int i = 0; i < 3; i++) {
							float f = 18.0 + 17.0 * float(i), c = floor(q.x * f), z = fract(q.x * f);
							s += (1.0 - abs(2.0 * z - 1.0)) * (0.5 + 0.5 * sin(q.y * 9.0 - uTime * (9.0 + 5.0 * h(c + float(i) * 7.0)) + h(c) * 40.0));
						}
						s /= 3.0;
						float e = smoothstep(0.0, 0.1, q.x) * smoothstep(1.0, 0.9, q.x) * (1.0 - smoothstep(0.72, 1.0, q.y));
						vec3 c = mix(vec3(0.10, 0.45, 0.52), vec3(0.80, 0.96, 0.98), clamp(pow(s, 1.5) * 0.8 + 0.35 * q.y * q.y, 0.0, 1.0));
						gl_FragColor = vec4(c, k * e * (0.5 + 0.5 * s));
					}`
			})
		);
		mesh.renderOrder = 4;
		mesh.frustumCulled = false;
		this.g.add(mesh);
		return mesh;
	}
	tick(t: number, bright = 1) {
		this.time.value = t;
		this.bright.value = bright;
	}
	dispose() {
		for (const r of [this.F, this.W, this.L, this.C]) r.t.dispose();
	}
}
