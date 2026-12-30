// video 7: everything that the films before have made, under one name
export * from '../v6/kit';
export { setGlassFade, glassMesh } from '$lib/three/materials';
export { genusMesh, ring, ball, geoOf, knead } from '../v1/kit';
export type { Stage } from '../v1/eng';

import { pebble as pebble0 } from '../v6/kit';
/** a pebble that always lies on top of the lines that end in it or run through it (n: its place in the drawing order) */
export const bead = (...a: any[]) => { const p = (pebble0 as any)(...a); p.children[0].renderOrder = 24; p.children[1].renderOrder = 25; return p as ReturnType<typeof pebble0>; };
