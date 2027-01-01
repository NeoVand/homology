import { type Shot } from '../v1/eng';
import { V } from './kit';
import { gull } from './gull';
export const shots: Record<string, Shot> = { zg: { a: 0, b: 60, async make(s) { const G = gull(s); s.on((t) => { const v = Math.floor(t), Q = [[30, 20, 0], [90, 5, 0], [0, 3, 1], [150, 35, 1], [45, -25, 0.5], [70, 12, 1]][v] ?? [0, 0, 0]; s.orbit(Q[0], Q[1], 7.5, [0, 0, 0]); G.at(t * 1.37, V(0, 0, 0), 0, 1.15, { flap: Q[2], bank: v === 3 ? 0.3 : 0 }); }); } } };
