// The filtration flip-book: an irregular pentagon whose Vietoris–Rips filtration
// tells a complete little story. Steps and narration are generated from the
// actual reduction, so the text always matches the mathematics.
import { num, t } from '$lib/i18n';
import { ripsFiltration, reduce, type Pt, type FSimplex } from './ph';

export const pentagon: Pt[] = [
	[-0.05, 0.81],
	[-0.82, 0.5],
	[-0.78, -0.53],
	[0.4, -0.86],
	[1.07, 0.04]
];

export interface FlipStep {
	/** the simplices present after this step (indices into `simplices`) */
	upto: number;
	/** the simplex added in this step (−1 for the opening step) */
	added: number;
	r: number;
	kind: 'start' | 'merge' | 'loop' | 'instant-loop' | 'instant-fill' | 'fill';
	title: string;
	/** narration with \( … \) math */
	body: string;
	/** a vertex to ring (the oldest point of the piece that dies) */
	ring?: number;
}

const fmt = (x: number) => x.toFixed(2);
const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const wordsFa = ['صفر', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const word = (n: number) => t(words[n] ?? String(n), wordsFa[n] ?? num(n));
const name = (s: FSimplex) => s.verts.join('');

/** (the narration is in the language of the moment, so call this in a $derived) */
export function flipbook(pts: Pt[] = pentagon) {
	const all = ripsFiltration(pts, 2);
	const stop = all.find((s) => s.verts.length === 2 && s.verts[0] === 0 && s.verts[1] === 3)!.value;
	const simplices = all.filter((s) => s.value <= stop + 1e-12);
	const red = reduce(simplices);
	const nv = pts.length;

	// union–find replay to know which pieces merge (elder = smallest label)
	const parent = Array.from({ length: nv }, (_, i) => i);
	const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));

	const steps: FlipStep[] = [
		{
			upto: nv - 1,
			added: -1,
			r: 0,
			kind: 'start',
			title: t(`r = 0: ${word(nv)} points`, `شروع: ${word(nv)} نقطه`),
			body: t(
				`At \\(r = 0\\) the complex is just the ${word(nv)} points. They are ${word(nv)} separate pieces, so ${word(nv)} \\(H_0\\) bars begin at once.`,
				`در \\(r = 0\\) همبافت فقط همان ${word(nv)} نقطه است، ${word(nv)} تکهٔ جدا از هم. پس ${word(nv)} میلهٔ \\(H_0\\) با هم شروع می‌شوند.`
			)
		}
	];
	const deathOf = new Map<number, number>(); // birth simplex → death simplex
	for (const p of red.pairs) if (p.deathIdx >= 0) deathOf.set(p.birthIdx, p.deathIdx);

	for (let j = nv; j < simplices.length; j++) {
		const s = simplices[j];
		const r = s.value;
		if (s.verts.length === 2) {
			const [a, b] = s.verts;
			const ra = find(a);
			const rb = find(b);
			if (ra !== rb) {
				const young = Math.max(ra, rb);
				const old = Math.min(ra, rb);
				parent[young] = old;
				steps.push({
					upto: j,
					added: j,
					r,
					kind: 'merge',
					ring: young,
					title: t(`edge ${name(s)}: pieces merge`, `یال ${name(s)}: دو تکه یکی می‌شوند`),
					body: t(
						`At \\(r = ${fmt(r)}\\) the disks around ${a} and ${b} touch, so the edge \\(${name(s)}\\) appears and two pieces become one. ` +
							`Both pieces were born at \\(r = 0\\), so the labels decide: the piece whose oldest point is ${old} counts as the elder. ` +
							`By the elder rule the bar of the younger piece (oldest point ${young}, ringed) ends here.`,
						`در \\(r = ${fmt(r)}\\) قرص‌های دورِ نقطه‌های \\(${a}\\) و \\(${b}\\) به هم می‌رسند، پس یالِ \\(${name(s)}\\) می‌آید و دو تکه یکی می‌شوند. ` +
							`هر دو تکه در \\(r = 0\\) متولد شده‌اند، پس از روی برچسب‌ها تصمیم می‌گیریم: تکه‌ای که پیرترین نقطه‌اش \\(${old}\\) است پیرتر حساب می‌شود. ` +
							`طبق قاعدهٔ ارشدیت، میلهٔ تکهٔ جوان‌تر (که پیرترین نقطه‌اش \\(${young}\\) است و دورش خط کشیده‌ایم) اینجا تمام می‌شود.`
					)
				});
			} else {
				const d = deathOf.get(j);
				const instant = d !== undefined && simplices[d].value === r;
				steps.push({
					upto: j,
					added: j,
					r,
					kind: instant ? 'instant-loop' : 'loop',
					title: instant
						? t(`edge ${name(s)}: a short-lived loop`, `یال ${name(s)}: حلقه‌ای که نمی‌ماند`)
						: t(`edge ${name(s)}: a loop is born`, `یال ${name(s)}: تولد یک حلقه`),
					body: instant
						? t(
								`At \\(r = ${fmt(r)}\\) the edge \\(${name(s)}\\) appears. Its ends were already in the same piece, so it closes a new loop. ` +
									`But a triangle with \\(${name(s)}\\) as its longest edge appears at this very same radius: see the next step.`,
								`در \\(r = ${fmt(r)}\\) یالِ \\(${name(s)}\\) می‌آید. دو سرش از قبل در یک تکه بودند، پس حلقهٔ تازه‌ای می‌بندد. ` +
									`ولی مثلثی که \\(${name(s)}\\) بلندترین یالش است هم در همین شعاع می‌آید: قدم بعد را ببینید.`
							)
						: t(
								`At \\(r = ${fmt(r)}\\) the edge \\(${name(s)}\\) appears. Points ${a} and ${b} were already in the same piece, so the new edge closes a loop around the middle: ` +
									`a 1-dimensional hole is born, and an \\(H_1\\) bar starts.`,
								`در \\(r = ${fmt(r)}\\) یالِ \\(${name(s)}\\) می‌آید. نقطه‌های \\(${a}\\) و \\(${b}\\) از قبل در یک تکه بودند، پس یالِ تازه حلقه‌ای را دورِ وسطِ شکل می‌بندد: ` +
									`یک حفرهٔ یک‌بعدی متولد می‌شود و یک میلهٔ \\(H_1\\) شروع می‌شود.`
							)
				});
			}
		} else {
			// a triangle: it kills the class created by red.low[j]
			const i = red.low[j];
			const bornAt = simplices[i].value;
			const instant = bornAt === r;
			steps.push({
				upto: j,
				added: j,
				r,
				kind: instant ? 'instant-fill' : 'fill',
				title: instant
					? t(`triangle ${name(s)} fills in`, `مثلث ${name(s)} پُر می‌شود`)
					: t(`triangle ${name(s)}: the hole dies`, `مثلث ${name(s)}: مرگ حفره`),
				body: instant
					? t(
							`The triangle \\(${name(s)}\\) is filled in at \\(r = ${fmt(r)}\\), together with its longest edge. It fills the loop that edge \\(${name(simplices[i])}\\) had just closed: ` +
								`that loop is born and dies at the same instant. Its bar would have length zero, and we do not draw it.`,
							`مثلثِ \\(${name(s)}\\) در \\(r = ${fmt(r)}\\) پُر می‌شود، هم‌زمان با بلندترین یالش، و همان حلقه‌ای را پُر می‌کند که یالِ \\(${name(simplices[i])}\\) تازه بسته بود. ` +
								`این حلقه در یک لحظه هم به دنیا می‌آید و هم می‌میرد. طولِ میله‌اش صفر است و آن را نمی‌کشیم.`
						)
					: t(
							`The triangle \\(${name(s)}\\) is filled in at \\(r = ${fmt(r)}\\). Now the big loop is the boundary of the filled triangles, so it is no longer a hole: ` +
								`the \\(H_1\\) bar born at \\(r = ${fmt(bornAt)}\\) ends here. We stop the film: from now on the complex only fills up.`,
							`مثلثِ \\(${name(s)}\\) در \\(r = ${fmt(r)}\\) پُر می‌شود. حالا حلقهٔ بزرگ مرزِ مثلث‌های پُرشده است و دیگر حفره نیست: ` +
								`میلهٔ \\(H_1\\) که در \\(r = ${fmt(bornAt)}\\) متولد شده بود همین‌جا تمام می‌شود. فیلم را اینجا نگه می‌داریم؛ از اینجا به بعد همبافت فقط پُرتر می‌شود.`
						)
			});
		}
	}
	return { simplices, reduction: red, steps, stop };
}
