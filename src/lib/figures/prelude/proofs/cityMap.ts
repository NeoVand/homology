// Where the bridges, the streets and the four pieces of land lie in the pictures of the city (2000 × 1178, seen from above), and the way of a
// walk through them: along the streets, over the bridges, and a little beside its own trace where it uses a street again.
import { across, bridgesOf, type Land, type Walk, type Year } from './bridges';

export type P2 = [number, number];
/** the size of the pictures; all places are given in it */
export const PICTURE: P2 = [2000, 1178];

/** the outlines of the land */
export const landsOf: Record<Land, P2[]> = {
	N: [[139, 602], [226, 40], [1769, 40], [1811, 310], [628, 310], [614, 311], [602, 314], [591, 319], [581, 325], [573, 333], [566, 344], [440, 565], [432, 576], [423, 586], [413, 593], [401, 598], [387, 601], [373, 602]],
	S: [[124, 700], [1022, 700], [1037, 701], [1052, 704], [1065, 709], [1077, 717], [1087, 726], [1097, 738], [1108, 754], [1115, 764], [1122, 775], [1128, 785], [1135, 796], [1141, 807], [1147, 818], [1151, 826], [1157, 837], [1164, 847], [1172, 856], [1182, 864], [1192, 872], [1204, 879], [1245, 900], [1266, 910], [1288, 918], [1310, 925], [1333, 930], [1356, 933], [1380, 934], [1495, 937], [1522, 937], [1550, 937], [1577, 936], [1605, 935], [1632, 933], [1659, 930], [1904, 907], [1939, 1132], [56, 1132]],
	K: [[637, 406], [641, 399], [646, 393], [652, 389], [659, 386], [667, 384], [675, 384], [1120, 384], [1129, 384], [1135, 386], [1141, 390], [1145, 394], [1147, 400], [1148, 407], [1154, 592], [1153, 600], [1151, 606], [1147, 611], [1141, 614], [1134, 617], [1126, 617], [557, 617], [548, 617], [542, 615], [538, 611], [536, 607], [537, 601], [540, 593]],
	L: [[1244, 438], [1245, 421], [1249, 407], [1258, 397], [1269, 390], [1285, 385], [1304, 384], [1822, 384], [1888, 803], [1621, 828], [1598, 830], [1576, 831], [1554, 832], [1531, 831], [1508, 830], [1486, 829], [1425, 824], [1405, 821], [1385, 817], [1365, 812], [1346, 805], [1327, 796], [1309, 787], [1282, 770], [1270, 762], [1260, 754], [1252, 744], [1245, 734], [1239, 722], [1235, 710], [1233, 700], [1231, 688], [1229, 676], [1229, 665], [1231, 653], [1233, 641], [1236, 630], [1239, 622], [1242, 611], [1245, 599], [1247, 588], [1249, 576], [1249, 565], [1249, 553]]
};

/** the middle of every bridge, from land a to land b */
const spans: Record<string, P2[]> = {
	Kraemer: [[742, 304], [740, 315], [739, 327], [739, 340], [738, 355], [738, 371], [737, 388]],
	Schmiede: [[955, 304], [954, 315], [954, 327], [954, 340], [954, 355], [954, 371], [954, 388]],
	Gruene: [[686, 705], [686, 686], [687, 669], [688, 652], [689, 637], [690, 624], [691, 611]],
	Koettel: [[892, 705], [892, 686], [892, 669], [892, 652], [893, 637], [893, 624], [893, 611]],
	Honig: [[1145, 497], [1163, 494], [1181, 492], [1200, 492], [1218, 492], [1236, 494], [1253, 497]],
	Holz: [[1299, 304], [1301, 315], [1302, 327], [1303, 340], [1304, 355], [1304, 371], [1304, 388]],
	Hohe: [[1372, 941], [1379, 917], [1386, 894], [1392, 873], [1398, 853], [1403, 834], [1409, 817]],
	// the highway of today: from its end in the north to the stairs, and from there to its end in the south
	RoadN: [[748, 176], [745, 228], [742, 290], [739, 352], [736, 414], [733, 484]],
	RoadS: [[733, 484], [730, 546], [727, 608], [724, 670], [721, 740], [717, 812], [715, 850]]
};
export const spanOf = (year: Year, id: string): P2[] => {
	void year;
	return spans[id];
};
/** the part of a bridge that lies over the water: where one points at it, and where it is marked */
export const wetOf = (id: string): P2[] => (id === 'RoadN' ? [[744, 262], [742, 300], [740, 340], [737, 396]] : id === 'RoadS' ? [[727, 606], [725, 640], [723, 680], [721, 722]] : spans[id]);

/** Streets: places, and the ways between them. A bridge begins at the place of its name. */
interface Net {
	p: Record<string, P2>;
	ways: [from: string, to: string, ...over: P2[]][];
}
const nets: Record<Year, Record<Land, Net>> = {
	old: {
		N: {
			p: { Kraemer: [742, 304], Schmiede: [955, 304], Holz: [1299, 304], a: [742, 292], b: [955, 292], c: [1298, 292], home: [1120, 292] },
			ways: [['Kraemer', 'a'], ['Schmiede', 'b'], ['Holz', 'c'], ['a', 'b'], ['b', 'home'], ['home', 'c']]
		},
		S: {
			p: { Gruene: [686, 705], Koettel: [892, 705], Hohe: [1372, 941], a: [685, 723], b: [892, 723], c: [1369, 958], home: [1030, 723] },
			ways: [['Gruene', 'a'], ['Koettel', 'b'], ['Hohe', 'c'], ['a', 'b'], ['b', 'home'], ['home', 'c', [1054, 723], [1106, 793], [1145, 871], [1208, 922], [1291, 954]]]
		},
		K: {
			p: { Kraemer: [737, 388], Schmiede: [954, 388], Gruene: [691, 611], Koettel: [893, 611], Honig: [1145, 497], a: [717, 498], b: [925, 498], home: [819, 498] },
			ways: [['Kraemer', 'a'], ['a', 'Gruene'], ['Schmiede', 'b'], ['b', 'Koettel'], ['a', 'home'], ['home', 'b'], ['b', 'Honig']]
		},
		L: {
			p: { Honig: [1253, 497], Holz: [1304, 388], Hohe: [1409, 817], a: [1310, 489], home: [1345, 640] },
			ways: [['Honig', 'a'], ['Holz', 'a'], ['a', 'home', [1340, 623]], ['home', 'Hohe']]
		}
	},
	now: {
		N: {
			p: { RoadN: [748, 176], Holz: [1299, 304], c: [1298, 292], home: [1040, 292] },
			ways: [['RoadN', 'home', [750, 158], [778, 162], [801, 205], [810, 286], [822, 292]], ['home', 'c'], ['c', 'Holz']]
		},
		S: {
			p: { RoadS: [715, 850], Hohe: [1372, 941], c: [1369, 958], home: [960, 723] },
			ways: [['RoadS', 'home', [715, 870], [744, 872], [782, 816], [804, 734], [818, 723]], ['home', 'c', [1054, 723], [1106, 793], [1145, 871], [1208, 922], [1291, 954]], ['c', 'Hohe']]
		},
		K: {
			p: { RoadN: [733, 484], RoadS: [733, 484], Honig: [1145, 497], home: [985, 499] },
			// (the stairs)
			ways: [['RoadN', 'RoadS'], ['RoadN', 'home', [762, 486], [812, 502]], ['home', 'Honig']]
		},
		L: {
			p: { Honig: [1253, 497], Holz: [1304, 388], Hohe: [1409, 817], a: [1310, 489], home: [1345, 640] },
			ways: [['Honig', 'a'], ['Holz', 'a'], ['a', 'home', [1340, 623]], ['home', 'Hohe']]
		}
	}
};
export const homeOf = (year: Year, land: Land): P2 => nets[year][land].p.home;

const far = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** the shortest way through the streets of one piece of land, as the streets that it uses */
function streets(net: Net, from: string, to: string): { key: string; P: P2[] }[] {
	const best: Record<string, { d: number; way: { key: string; P: P2[] }[] }> = { [from]: { d: 0, way: [] } };
	const done = new Set<string>();
	for (;;) {
		const u = Object.keys(best)
			.filter((k) => !done.has(k))
			.sort((a, b) => best[a].d - best[b].d)[0];
		if (u === undefined) throw new Error(`no street from ${from} to ${to}`);
		if (u === to) return best[u].way;
		done.add(u);
		for (const [a, b, ...over] of net.ways) {
			if (a !== u && b !== u) continue;
			const P = [net.p[a], ...over, net.p[b]];
			const v = a === u ? b : a;
			const d = best[u].d + P.slice(1).reduce((s, p, i) => s + far(P[i], p), 0);
			if (!best[v] || d < best[v].d) best[v] = { d, way: [...best[u].way, { key: `${a} ${b}`, P: a === u ? P : [...P].reverse() }] };
		}
	}
}

/** how far beside its first trace the walk goes when it uses a street for the second, third … time */
const LANE = 15;
const lane = (n: number) => (n % 2 ? 1 : -1) * Math.ceil(n / 2) * LANE;
/** this much of every corner is rounded off */
const ROUND = 12;
const STEP = 4;

/** the same way, `by` to the side (which side does not depend on the direction in which it is walked) */
function beside(P: P2[], by: number): P2[] {
	if (!by) return P;
	const flip = P[0][0] + P[0][1] * 1e-3 > P[P.length - 1][0] + P[P.length - 1][1] * 1e-3 ? -1 : 1;
	return P.map((p, i) => {
		const [a, b] = [P[Math.max(0, i - 1)], P[Math.min(P.length - 1, i + 1)]];
		const l = far(a, b) || 1;
		return [p[0] - ((b[1] - a[1]) / l) * by * flip, p[1] + ((b[0] - a[0]) / l) * by * flip];
	});
}

export interface Way {
	/** points about four units apart */
	P: P2[];
	length: number;
	at(s: number): P2;
	/** where each of its bridges begins and ends, as a length along the way */
	bridges: { id: string; from: number; to: number }[];
}

/** The line of a walk. Whoever goes on finds the line so far unchanged. */
export function walkway(year: Year, w: Walk): Way {
	const raw: { p: P2; id?: string }[] = [{ p: homeOf(year, w.start) }];
	const used: Record<string, number> = {};
	let [land, at] = [w.start, 'home'];
	const put = (p: P2, id?: string) => {
		if (far(raw[raw.length - 1].p, p) > 1.5) raw.push({ p, id });
	};
	for (const id of w.over) {
		const b = bridgesOf[year].find((x) => x.id === id)!;
		for (const s of streets(nets[year][land], at, id)) {
			const key = `${land} ${s.key}`;
			used[key] = (used[key] ?? -1) + 1;
			for (const p of beside(s.P, lane(used[key]))) put(p);
		}
		const span = b.a === land ? spans[id] : [...spans[id]].reverse();
		for (const p of span) put(p, id);
		land = across(b, land)!;
		at = id;
	}
	// round the corners
	const soft: { p: P2; id?: string }[] = [];
	raw.forEach((q, i) => {
		const [a, c] = [raw[i - 1], raw[i + 1]];
		if (!a || !c) return void soft.push(q);
		const [la, lc] = [far(a.p, q.p), far(q.p, c.p)];
		const cut = Math.min(ROUND, la / 2, lc / 2);
		const to = (o: P2, l: number): P2 => [q.p[0] + ((o[0] - q.p[0]) * cut) / l, q.p[1] + ((o[1] - q.p[1]) * cut) / l];
		const [s, e] = [to(a.p, la), to(c.p, lc)];
		for (let k = 0; k <= 4; k++) {
			const [x, y] = [k / 4, 1 - k / 4];
			soft.push({ p: [y * y * s[0] + 2 * x * y * q.p[0] + x * x * e[0], y * y * s[1] + 2 * x * y * q.p[1] + x * x * e[1]], id: q.id });
		}
	});
	const S = [0];
	for (let i = 1; i < soft.length; i++) S.push(S[i - 1] + far(soft[i - 1].p, soft[i].p));
	const length = S[S.length - 1];
	const point = (s: number): P2 => {
		s = Math.max(0, Math.min(length, s));
		let [a, b] = [0, S.length - 1];
		while (b - a > 1) {
			const m = (a + b) >> 1;
			if (S[m] <= s) a = m;
			else b = m;
		}
		if (b === a) return soft[0].p;
		const k = (s - S[a]) / (S[b] - S[a] || 1);
		return [soft[a].p[0] + (soft[b].p[0] - soft[a].p[0]) * k, soft[a].p[1] + (soft[b].p[1] - soft[a].p[1]) * k];
	};
	const P: P2[] = Array.from({ length: Math.floor(length / STEP) + 1 }, (_, i) => point(i * STEP));
	const bridges = w.over.map((id) => {
		const own = soft.flatMap((q, i) => (q.id === id ? [S[i]] : []));
		return { id, from: own[0], to: own[own.length - 1] };
	});
	return { P, length, at: point, bridges };
}
