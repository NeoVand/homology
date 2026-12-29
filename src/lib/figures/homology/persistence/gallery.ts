// The drawings of Figure 3.8.10, in a 200 × 124 box: schematic, but true to the
// mathematics they illustrate (see gallery.test.ts).
import { mulberry32 } from '$lib/math/persistence';
import type { Pt } from './ph';

const rnd = mulberry32(77);
const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-12, rnd()))) * Math.cos(2 * Math.PI * rnd());
export const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// 1 · sensors in a fenced region. One has failed. Discs of radius COVER around the others leave a
// gap there, and the links (pairs within HEAR ≤ √3·COVER) leave a hexagon that no triangle fills.
export const FENCE = { x: 10, y: 7, w: 180, h: 106 };
export const COVER = 18;
export const HEAR = 31;
export const failed: Pt = [112, 60];
export const sensors: Pt[] = [];
for (let j = 0; j < 5; j++)
	for (let i = 0; i < (j % 2 ? 7 : 8); i++) {
		const p: Pt = [14 + 24.5 * i + (j % 2 ? 12.25 : 0) + (rnd() - 0.5) * 3, 16 + 22 * j + (rnd() - 0.5) * 3];
		if (dist(p, failed) > 5) sensors.push(p);
	}
export const links: [Pt, Pt][] = [];
sensors.forEach((a, i) => sensors.slice(i + 1).forEach((b) => dist(a, b) <= HEAR && links.push([a, b])));
const around = (c: number[]) => (a: number[], b: number[]) => Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0]);
export const hexagonOfLinks = sensors.filter((p) => dist(p, failed) < 30).sort(around(failed));

// 2 · 3 × 3 image patches around the circle of edge directions
export const CELL = 8;
export const patches = Array.from({ length: 8 }, (_, k) => {
	const th = (k / 8) * Math.PI * 2;
	const cx = 100 + 43 * Math.cos(th);
	const cy = 62 - 43 * Math.sin(th);
	const cells: { x: number; y: number; v: number }[] = [];
	for (let a = -1; a <= 1; a++)
		for (let b = -1; b <= 1; b++) {
			const s = a * Math.cos(th) - b * Math.sin(th);
			cells.push({ x: cx + (a - 0.5) * CELL, y: cy + (b - 0.5) * CELL, v: 0.5 + 0.5 * Math.tanh(2.2 * s) });
		}
	return cells;
});
/** dark to light; the dark end stays clear of the card behind it */
export function shade(v: number) {
	const c0 = [62, 74, 122];
	const c1 = [246, 233, 204];
	return `rgb(${c0.map((c, i) => Math.round(c + (c1[i] - c) * v)).join(',')})`;
}

// 3 · a tree of descent
export const tree = (ox: number) => [
	[ox, 112, ox, 84],
	[ox, 84, ox - 22, 62],
	[ox, 84, ox + 22, 62],
	[ox - 22, 62, ox - 34, 34],
	[ox - 22, 62, ox - 10, 34],
	[ox + 22, 62, ox + 10, 34],
	[ox + 22, 62, ox + 34, 34]
];

// 4 · place fields along a circular track
export const fields = Array.from({ length: 12 }, (_, k) => {
	const th = (k / 12) * Math.PI * 2;
	return [100 + 68 * Math.cos(th), 62 + 36 * Math.sin(th)];
});

// 5 · atoms of a glass: a jittered lattice with two vacancies, whose rings are lit up
const vacancies = [
	[61.75, 47],
	[129.75, 77]
];
export const atoms: number[][] = [];
for (let j = 0; j < 7; j++)
	for (let i = 0; i < 11; i++) {
		const site = [10.75 + i * 17 + (j % 2) * 8.5, 17 + j * 15];
		const p = [site[0] + gauss() * 1.5, site[1] + gauss() * 1.5];
		if (vacancies.every((v) => dist(site, v) > 5)) atoms.push(p);
	}
export const bonds: [number[], number[]][] = [];
atoms.forEach((a, i) => atoms.slice(i + 1).forEach((b) => dist(a, b) < 23 && bonds.push([a, b])));
export const rings = vacancies.map((v) => atoms.filter((p) => dist(p, v) < 25).sort(around(v)));

// 6 · the cosmic web: clusters joined by filaments, voids in between
export const clusters = [
	[30, 30],
	[92, 18],
	[160, 36],
	[52, 92],
	[118, 82],
	[178, 104]
];
const filaments = [
	[0, 1],
	[1, 2],
	[0, 3],
	[3, 4],
	[1, 4],
	[4, 5],
	[2, 5]
];
export const galaxies: number[][] = [];
for (const [a, b] of filaments)
	for (let k = 0; k < 30; k++) {
		const u = rnd();
		galaxies.push([0, 1].map((i) => clusters[a][i] + (clusters[b][i] - clusters[a][i]) * u + gauss() * 2.6));
	}
for (const n of clusters) for (let k = 0; k < 16; k++) galaxies.push([n[0] + gauss() * 3.5, n[1] + gauss() * 3.5]);
