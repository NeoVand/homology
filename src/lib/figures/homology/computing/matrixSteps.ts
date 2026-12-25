// Step-by-step matrix reductions for the figures of §3.4:
//  • row reduction to echelon form over ℤ/2 or ℚ (rank = number of pivots);
//  • the Smith normal form over ℤ, following exactly the algorithm of
//    $lib/math/linalg.smith (so the final diagonal can be checked against it).
// Each step records the matrix *after* the step, what was done, and which
// rows/columns changed. The notes are written in the language of the page, so
// call these functions in a $derived. Operations are written as in §1.5:
// R₂ ← R₂ − R₁ for rows, C₂ ← C₂ − C₁ for columns.

import { num, t as tr } from '$lib/i18n';

export type Field = 'Z2' | 'Q';

/** An exact rational number n/d with d > 0 and gcd(n, d) = 1. */
export interface Frac {
	n: number;
	d: number;
}
const gcd = (a: number, b: number): number => {
	a = Math.abs(a);
	b = Math.abs(b);
	while (b) [a, b] = [b, a % b];
	return a || 1;
};
export const frac = (n: number, d = 1): Frac => {
	if (d < 0) [n, d] = [-n, -d];
	const g = gcd(n, d);
	return { n: n / g, d: d / g };
};
const fsub = (a: Frac, b: Frac): Frac => frac(a.n * b.d - b.n * a.d, a.d * b.d);
const fmul = (a: Frac, b: Frac): Frac => frac(a.n * b.n, a.d * b.d);
const fdiv = (a: Frac, b: Frac): Frac => frac(a.n * b.d, a.d * b.n);
export const fstr = (a: Frac) => (a.d === 1 ? (a.n < 0 ? '−' + -a.n : String(a.n)) : `${a.n < 0 ? '−' : ''}${Math.abs(a.n)}/${a.d}`);

export interface MatStep {
	/** cell strings, after this step */
	cells: string[][];
	/** numeric values after this step (fractions as numbers) */
	values: number[][];
	/** pivot cell of this step, if any */
	pivot: [number, number] | null;
	rows: number[];
	cols: number[];
	/** finished pivots so far (row, col) */
	done: [number, number][];
	/** one-line description (may contain \( … \) math) */
	note: string;
	/** the elementary operations of this step, in TeX, equal ones on several rows gathered in one */
	ops: string[];
	/** original row / column index now sitting at each position */
	rowOrder: number[];
	colOrder: number[];
}

// ── writing operations ──────────────────────────────────────────────────────

/** One operation: exchange of i and j, sign change of i, or line i ← line i + k · line j. */
interface Op {
	on: 'R' | 'C';
	kind: 'swap' | 'neg' | 'add';
	i: number;
	j: number;
	/** the multiple, as TeX without its sign ("" for 1) */
	k: string;
	sign: '+' | '-';
}
const add = (on: 'R' | 'C', i: number, j: number, f: Frac): Op => ({
	on,
	kind: 'add',
	i,
	j,
	sign: f.n < 0 ? '-' : '+',
	k: f.d === 1 ? (Math.abs(f.n) === 1 ? '' : String(Math.abs(f.n))) : `\\tfrac{${Math.abs(f.n)}}{${f.d}}`
});
const swap = (on: 'R' | 'C', i: number, j: number): Op => ({ on, kind: 'swap', i, j, k: '', sign: '+' });
const neg = (on: 'R' | 'C', i: number): Op => ({ on, kind: 'neg', i, j: i, k: '', sign: '-' });

/**
 * TeX for a list of operations. Multiples of one and the same line are added to several others in any
 * order, so those that do the same thing are gathered into one entry.
 */
function opsTeX(ops: Op[]): string[] {
	const out: string[] = [];
	for (let a = 0; a < ops.length; ) {
		const o = ops[a];
		if (o.kind !== 'add') {
			out.push(
				o.kind === 'swap' ? `${o.on}_{${o.i + 1}} \\leftrightarrow ${o.on}_{${o.j + 1}}` : `${o.on}_{${o.i + 1}} \\leftarrow -${o.on}_{${o.i + 1}}`
			);
			a++;
			continue;
		}
		let b = a;
		const groups = new Map<string, number[]>();
		for (; b < ops.length && ops[b].kind === 'add' && ops[b].on === o.on && ops[b].j === o.j; b++) {
			const what = `${ops[b].sign} ${ops[b].k}${o.on}_{${o.j + 1}}`;
			groups.set(what, [...(groups.get(what) ?? []), ops[b].i + 1]);
		}
		for (const [what, lines] of groups) {
			const line = lines.length === 1 ? String(lines[0]) : 'i';
			out.push(`${o.on}_{${line}} \\leftarrow ${o.on}_{${line}} ${what}` + (lines.length > 1 ? `\\quad (i = ${lines.join(', ')})` : ''));
		}
		a = b;
	}
	return out;
}

// ── row reduction ───────────────────────────────────────────────────────────

export function rowReduceSteps(M0: number[][], field: Field): MatStep[] {
	const R = M0.length;
	const Cn = R ? M0[0].length : 0;
	const perm = Array.from({ length: R }, (_, i) => i);
	const cperm = Array.from({ length: Cn }, (_, i) => i);
	const A: Frac[][] = M0.map((row) => row.map((x) => (field === 'Z2' ? frac(((x % 2) + 2) % 2) : frac(x))));
	const snap = () => ({
		cells: A.map((row) => row.map(fstr)),
		values: A.map((row) => row.map((x) => x.n / x.d)),
		rowOrder: perm.slice(),
		colOrder: cperm.slice()
	});
	const steps: MatStep[] = [];
	const done: [number, number][] = [];
	steps.push({
		...snap(),
		pivot: null,
		rows: [],
		cols: [],
		done: [],
		note:
			field === 'Z2'
				? tr(
						'Every entry is read modulo 2: each \\(-1\\) has become \\(1\\), because \\(-1 = 1\\) in \\(\\Z/2\\).',
						'همهٔ درایه‌ها را به پیمانهٔ ۲ خوانده‌ایم: هر \\(-1\\) شده است \\(1\\)، چون در \\(\\Z/2\\) داریم \\(-1 = 1\\).'
					)
				: tr(
						'The matrix over \\(\\Q\\): we may add any fraction of one row to another.',
						'ماتریس روی \\(\\Q\\): هر سطر را می‌شود در هر کسری ضرب کرد و به سطری دیگر اضافه کرد.'
					),
		ops: []
	});
	let r = 0;
	for (let c = 0; c < Cn && r < R; c++) {
		// pivot: prefer an entry ±1 (keeps numbers whole), else any non-zero
		let p = -1;
		for (let i = r; i < R; i++) if (A[i][c].n !== 0 && Math.abs(A[i][c].n) === 1 && A[i][c].d === 1) {
			p = i;
			break;
		}
		if (p < 0) for (let i = r; i < R; i++) if (A[i][c].n !== 0) {
			p = i;
			break;
		}
		if (p < 0) continue;
		const ops: Op[] = [];
		const touched: number[] = [];
		if (p !== r) {
			[A[p], A[r]] = [A[r], A[p]];
			[perm[p], perm[r]] = [perm[r], perm[p]];
			ops.push(swap('R', r, p));
			touched.push(p, r);
		}
		for (let i = r + 1; i < R; i++) {
			if (A[i][c].n === 0) continue;
			const f = fdiv(A[i][c], A[r][c]);
			for (let j = c; j < Cn; j++) {
				A[i][j] = fsub(A[i][j], fmul(f, A[r][j]));
				if (field === 'Z2') A[i][j] = frac(((A[i][j].n % 2) + 2) % 2);
			}
			touched.push(i);
			ops.push(add('R', i, r, field === 'Z2' ? frac(1) : frac(-f.n, f.d)));
		}
		done.push([r, c]);
		steps.push({
			...snap(),
			pivot: [r, c],
			rows: [...new Set(touched)],
			cols: [c],
			done: done.slice(),
			note: ops.some((o) => o.kind === 'add')
				? tr(
						`Pivot ${done.length}, in column ${c + 1}: every entry below it is cleared.`,
						`درایهٔ محوریِ شمارهٔ ${num(done.length)}، در ستونِ ${num(c + 1)}: همهٔ درایه‌های زیرش پاک می‌شوند.`
					)
				: tr(
						`Pivot ${done.length}, in column ${c + 1}: there is nothing left to clear below it.`,
						`درایهٔ محوریِ شمارهٔ ${num(done.length)}، در ستونِ ${num(c + 1)}: زیرش چیزی برای پاک کردن نمانده است.`
					),
			ops: opsTeX(ops)
		});
		r++;
	}
	steps.push({
		...snap(),
		pivot: null,
		rows: [],
		cols: [],
		done: done.slice(),
		note: tr(
			`Echelon form: ${done.length} pivots, so the rank over \\(${field === 'Z2' ? '\\Z/2' : '\\Q'}\\) is \\(${done.length}\\).`,
			`شکل پلکانی: ${num(done.length)} درایهٔ محوری داریم، پس رتبه روی \\(${field === 'Z2' ? '\\Z/2' : '\\Q'}\\) برابر \\(${done.length}\\) است.`
		),
		ops: []
	});
	return steps;
}

export const rankOfSteps = (s: MatStep[]) => s[s.length - 1].done.length;

// ── Smith normal form over ℤ ─────────────────────────────────────────────────

export interface SmithStepResult {
	steps: MatStep[];
	diagonal: number[];
}

/**
 * The Smith normal form with every operation recorded. One step per pivot:
 * bring the smallest entry to the corner, then clear its row and column by
 * integer row and column operations (repeating until clean), then fix
 * divisibility if needed. Mirrors $lib/math/linalg.smith exactly.
 */
export function smithSteps(M0: number[][]): SmithStepResult {
	const A = M0.map((row) => row.slice());
	const m = A.length;
	const n = m ? A[0].length : 0;
	const diag: number[] = [];
	const steps: MatStep[] = [];
	const done: [number, number][] = [];
	const rperm = Array.from({ length: m }, (_, i) => i);
	const cperm = Array.from({ length: n }, (_, i) => i);
	const snap = () => ({
		cells: A.map((row) => row.map((x) => (x < 0 ? '−' + -x : String(x)))),
		values: A.map((row) => row.slice()),
		rowOrder: rperm.slice(),
		colOrder: cperm.slice()
	});
	steps.push({
		...snap(),
		pivot: null,
		rows: [],
		cols: [],
		done: [],
		note: tr(
			'The integer matrix. Allowed moves: swap two rows or columns, change the sign of one, add an integer multiple of one row (or column) to another.',
			'ماتریس با درایه‌های صحیح. کارهای مجاز: دو سطر یا دو ستون را با هم عوض کنیم، علامتِ یکی را برگردانیم، یا مضربِ صحیحی از یک سطر (یا ستون) را به یکی دیگر اضافه کنیم.'
		),
		ops: []
	});

	const swapRows = (i: number, j: number) => {
		const tmp = A[i];
		A[i] = A[j];
		A[j] = tmp;
		[rperm[i], rperm[j]] = [rperm[j], rperm[i]];
	};
	const swapCols = (i: number, j: number) => {
		for (let r = 0; r < m; r++) {
			const tmp = A[r][i];
			A[r][i] = A[r][j];
			A[r][j] = tmp;
		}
		[cperm[i], cperm[j]] = [cperm[j], cperm[i]];
	};
	let t = 0;
	while (t < Math.min(m, n)) {
		const ops: Op[] = [];
		const rowsT = new Set<number>();
		const colsT = new Set<number>();
		let best = 0;
		let bi = -1;
		let bj = -1;
		for (let i = t; i < m; i++)
			for (let j = t; j < n; j++) {
				const v = Math.abs(A[i][j]);
				if (v && (!best || v < best)) {
					best = v;
					bi = i;
					bj = j;
					if (best === 1) break;
				}
			}
		if (bi === -1) break;
		if (bi !== t) {
			swapRows(t, bi);
			ops.push(swap('R', t, bi));
			rowsT.add(t).add(bi);
		}
		if (bj !== t) {
			swapCols(t, bj);
			ops.push(swap('C', t, bj));
			colsT.add(t).add(bj);
		}
		for (;;) {
			let clean = true;
			const p = A[t][t];
			for (let i = t + 1; i < m; i++) {
				if (!A[i][t]) continue;
				const q = Math.trunc(A[i][t] / p);
				if (q) {
					for (let j = t; j < n; j++) A[i][j] -= q * A[t][j];
					ops.push(add('R', i, t, frac(-q)));
					rowsT.add(i);
				}
				if (A[i][t]) clean = false;
			}
			for (let j = t + 1; j < n; j++) {
				if (!A[t][j]) continue;
				const q = Math.trunc(A[t][j] / p);
				if (q) {
					for (let i = t; i < m; i++) A[i][j] -= q * A[i][t];
					ops.push(add('C', j, t, frac(-q)));
					colsT.add(j);
				}
				if (A[t][j]) clean = false;
			}
			if (!clean) {
				let sm = Math.abs(A[t][t]);
				let si = t;
				let sj = t;
				for (let i = t + 1; i < m; i++) if (A[i][t] && Math.abs(A[i][t]) < sm) [sm, si, sj] = [Math.abs(A[i][t]), i, t];
				for (let j = t + 1; j < n; j++) if (A[t][j] && Math.abs(A[t][j]) < sm) [sm, si, sj] = [Math.abs(A[t][j]), t, j];
				if (si !== t) {
					swapRows(t, si);
					ops.push(swap('R', t, si));
					rowsT.add(t).add(si);
				}
				if (sj !== t) {
					swapCols(t, sj);
					ops.push(swap('C', t, sj));
					colsT.add(t).add(sj);
				}
				continue;
			}
			let fixed = false;
			for (let i = t + 1; i < m && !fixed; i++)
				for (let j = t + 1; j < n; j++)
					if (A[i][j] % p !== 0) {
						for (let k = t; k < n; k++) A[t][k] += A[i][k];
						ops.push(add('R', t, i, frac(1)));
						rowsT.add(t);
						fixed = true;
						break;
					}
			if (!fixed) break;
		}
		const d = Math.abs(A[t][t]);
		if (A[t][t] < 0) {
			for (let j = t; j < n; j++) A[t][j] = -A[t][j] || 0;
			ops.push(neg('R', t));
			rowsT.add(t);
		}
		diag.push(d);
		done.push([t, t]);
		steps.push({
			...snap(),
			pivot: [t, t],
			rows: [...rowsT],
			cols: [...colsT],
			done: done.slice(),
			note:
				d === 1
					? tr(
							`Pivot ${t + 1}: a \\(1\\) is brought to the corner, and its row and column are cleared.`,
							`درایهٔ محوریِ شمارهٔ ${num(t + 1)}: یک \\(1\\) را به گوشه می‌آوریم و بقیهٔ سطر و ستونش را پاک می‌کنیم.`
						)
					: tr(
							`Pivot ${t + 1}: the smallest entry left is \\(${d}\\), and integer moves cannot shrink it further. It is an invariant factor.`,
							`درایهٔ محوریِ شمارهٔ ${num(t + 1)}: کوچک‌ترین درایه‌ای که مانده \\(${d}\\) است و با عمل‌های صحیح کوچک‌تر نمی‌شود. این یکی از عامل‌های ناورداست.`
						),
			ops: opsTeX(ops)
		});
		t++;
	}
	const ones = diag.filter((d) => d === 1).length;
	const big = diag.filter((d) => d > 1);
	steps.push({
		...snap(),
		pivot: null,
		rows: [],
		cols: [],
		done: done.slice(),
		note: tr(
			`Smith normal form: ${ones} ${ones === 1 ? 'entry' : 'entries'} equal to \\(1\\)${big.length ? ` and ${big.map((d) => `one \\(${d}\\)`).join(', ')}` : ''}, so the rank is \\(${diag.length}\\).`,
			`فرم نرمال اسمیت: ${num(ones)} تا \\(1\\)${big.length ? ` و ${big.map((d) => `یک \\(${d}\\)`).join('، ')}` : ''}، پس رتبه \\(${diag.length}\\) است.`
		),
		ops: []
	});
	return { steps, diagonal: diag };
}
