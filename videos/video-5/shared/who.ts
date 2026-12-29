// a person who is named is seen: the portrait from the book's history boxes, the name and the dates under it, exactly as in the opening
import type { Stage } from './eng';
import { people } from '$lib/content/people';
/** drawn for the films, in the hand of the book's portraits */
const drawn: Record<string, { name: string; dates: string }> = { euclid: { name: 'Euclid', dates: 'around 300 BC' }, 'roger-penrose': { name: 'Roger Penrose', dates: 'born 1931' }, nash: { name: 'John Nash', dates: '1928 – 2015' }, thouless: { name: 'David Thouless', dates: '1934 – 2019' }, garfield: { name: 'James A. Garfield', dates: '1831 – 1881' }, archimedes: { name: 'Archimedes', dates: 'around 287 – 212 BC' }, cicero: { name: 'Cicero', dates: '106 – 43 BC' }, fourier: { name: 'Joseph Fourier', dates: '1768 – 1830' } };
/** the drawing is gold on black: the black becomes transparent, the edge melts into the night */
async function drawing(key: string) {
	const im = new Image(); im.src = `/portraits/${key}.webp`; await im.decode(); const N = Math.max(640, im.naturalWidth), cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0, N, N); const D = g.getImageData(0, 0, N, N), d = D.data;
	for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = 4 * (y * N + x), r = Math.hypot((x / N - 0.5) / 0.5, (y / N - 0.48) / 0.53), v = 1 - Math.min(1, Math.max(0, (r - 0.8) / 0.22)), m = Math.max(0, Math.max(d[i], d[i + 1], d[i + 2]) - 3), a = Math.min(255, m * 1.1); const f = m ? 255 / Math.max(d[i], d[i + 1], d[i + 2]) : 0; d[i] = Math.min(255, d[i] * f); d[i + 1] = Math.min(255, d[i + 1] * f); d[i + 2] = Math.min(255, d[i + 2] * f); d[i + 3] = a * v * v * (3 - 2 * v); }
	g.putImageData(D, 0, 0); const u = cv.toDataURL('image/png'), t = new Image(); t.src = u; await t.decode(); return u;
}
export async function who(s: Stage, key: string, q: { x: number; y: number; w: number; in: number | [number, number]; out?: number; size?: number }) {
	const [t0, d0] = Array.isArray(q.in) ? q.in : [q.in, 1.2];
	const p = drawn[key] ?? Object.values(people).find((p) => p.key === key); if (!p) throw new Error('no portrait of ' + key); const u = await drawing(key), z = q.size ?? 54, o = q.out, b = q.y + 0.47 * q.w;
	const it = s.word(`<img src="${u}" style="display:block;width:${q.w}px;height:${q.w}px">`, { x: q.x, y: q.y, s: 10, in: [t0, d0], out: o === undefined ? undefined : [o, 0.8] }); it.el.style.lineHeight = '0'; await (it.el.querySelector('img') as HTMLImageElement).decode();
	return [it, s.word(p.name, { x: q.x, y: b + 0.62 * z, s: z, in: [t0 + 0.2 * d0, 0.9 * d0], out: o === undefined ? undefined : [o, 0.8] }), s.word(p.dates, { x: q.x, y: b + 1.68 * z, s: 0.68 * z, c: '#c9a869', in: [t0 + 0.35 * d0, 0.9 * d0], out: o === undefined ? undefined : [o, 0.8] })];
}
