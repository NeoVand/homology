// The Smith normal form, one human-sized step at a time.
//
// Only operations that are invertible over ℤ are used:
//   swap two rows (or columns), multiply a row (or column) by −1,
//   add an integer multiple of one row (column) to another.
// The final diagonal is checked against the shared `smith` in the tests.

import { num, t as tr } from '$lib/i18n';

export type IntOp =
	| { kind: 'swapRows'; i: number; j: number }
	| { kind: 'swapCols'; i: number; j: number }
	| { kind: 'negRow'; i: number }
	| { kind: 'negCol'; i: number }
	| { kind: 'addRow'; target: number; source: number; k: number } // R_target ← R_target + k·R_source
	| { kind: 'addCol'; target: number; source: number; k: number }; // C_target ← C_target + k·C_source

export interface SnfStep {
	/** the matrix after this step */
	M: number[][];
	ops: IntOp[];
	/** TeX for the operations */
	tex: string;
	/** plain-language explanation */
	note: string;
	/** current pivot position, if any */
	pivot: [number, number] | null;
	/** how many diagonal entries are final after this step */
	done: number;
	rowsChanged: number[];
	colsChanged: number[];
}

export interface SnfResult {
	steps: SnfStep[];
	/** the non-zero diagonal entries d₁ | d₂ | … (positive) */
	diagonal: number[];
	rows: number;
	cols: number;
}

export function applyIntOp(M: number[][], op: IntOp): void {
	const m = M.length;
	switch (op.kind) {
		case 'swapRows': {
			const t = M[op.i];
			M[op.i] = M[op.j];
			M[op.j] = t;
			break;
		}
		case 'swapCols':
			for (let r = 0; r < m; r++) {
				const t = M[r][op.i];
				M[r][op.i] = M[r][op.j];
				M[r][op.j] = t;
			}
			break;
		case 'negRow':
			M[op.i] = M[op.i].map((x) => -x + 0);
			break;
		case 'negCol':
			for (let r = 0; r < m; r++) M[r][op.i] = -M[r][op.i] + 0;
			break;
		case 'addRow':
			M[op.target] = M[op.target].map((x, j) => x + op.k * M[op.source][j]);
			break;
		case 'addCol':
			for (let r = 0; r < m; r++) M[r][op.target] += op.k * M[r][op.source];
			break;
	}
}

function lin(target: string, source: string, k: number): string {
	if (k === 0) return `${target} \\leftarrow ${target}`;
	const a = Math.abs(k);
	return `${target} \\leftarrow ${target} ${k < 0 ? '-' : '+'} ${a === 1 ? '' : a}${source}`;
}

export function intOpTeX(op: IntOp): string {
	const R = (i: number) => `R_{${i + 1}}`;
	const C = (i: number) => `C_{${i + 1}}`;
	switch (op.kind) {
		case 'swapRows':
			return `${R(op.i)} \\leftrightarrow ${R(op.j)}`;
		case 'swapCols':
			return `${C(op.i)} \\leftrightarrow ${C(op.j)}`;
		case 'negRow':
			return `${R(op.i)} \\leftarrow -${R(op.i)}`;
		case 'negCol':
			return `${C(op.i)} \\leftarrow -${C(op.i)}`;
		case 'addRow':
			return lin(R(op.target), R(op.source), op.k);
		case 'addCol':
			return lin(C(op.target), C(op.source), op.k);
	}
}

const signed = (x: number) => String(x).replace('-', '−');
const remainderLeft = () =>
	tr(' The division does not come out even, so a remainder is left.', ' تقسیم کامل نیست و باقی‌مانده‌ای می‌ماند.');

/** Smith normal form with a record of every step. */
export function smithSteps(A0: number[][]): SnfResult {
	const M = A0.map((r) => r.slice());
	const m = M.length;
	const n = m ? M[0].length : 0;
	const steps: SnfStep[] = [];
	let done = 0;

	const push = (ops: IntOp[], note: string, pivot: [number, number] | null) => {
		for (const op of ops) applyIntOp(M, op);
		const rows = new Set<number>();
		const cols = new Set<number>();
		for (const op of ops) {
			if (op.kind === 'swapRows') rows.add(op.i).add(op.j);
			else if (op.kind === 'negRow') rows.add(op.i);
			else if (op.kind === 'addRow') rows.add(op.target);
			else if (op.kind === 'swapCols') cols.add(op.i).add(op.j);
			else if (op.kind === 'negCol') cols.add(op.i);
			else cols.add(op.target);
		}
		steps.push({
			M: M.map((r) => r.slice()),
			ops,
			tex: ops.map(intOpTeX).join(',\\quad '),
			note,
			pivot,
			done,
			rowsChanged: [...rows].sort((a, b) => a - b),
			colsChanged: [...cols].sort((a, b) => a - b)
		});
	};

	push(
		[],
		tr(
			'The starting integer matrix. Only whole-number row and column operations are allowed: no dividing.',
			'ماتریسِ اولیه، با درایه‌های صحیح. فقط عمل‌های سطری و ستونی با عددهای صحیح مجازند؛ تقسیم نداریم.'
		),
		null
	);

	const smallestInBlock = (t: number) => {
		let best = 0;
		let bi = -1;
		let bj = -1;
		for (let i = t; i < m; i++)
			for (let j = t; j < n; j++) {
				const v = Math.abs(M[i][j]);
				if (v && (!best || v < best)) [best, bi, bj] = [v, i, j];
			}
		return { bi, bj };
	};

	const moveTo = (t: number, i: number, j: number, why: string) => {
		const ops: IntOp[] = [];
		if (i !== t) ops.push({ kind: 'swapRows', i: t, j: i });
		if (j !== t) ops.push({ kind: 'swapCols', i: t, j: j });
		if (ops.length) push(ops, why, [t, t]);
	};

	for (let t = 0; t < Math.min(m, n); t++) {
		const { bi, bj } = smallestInBlock(t);
		if (bi === -1) break; // the rest is all zero
		moveTo(t, bi, bj, tr(
				`Bring the smallest non-zero entry (in size), ${signed(M[bi][bj])}, to the pivot position.`,
				`کوچک‌ترین درایهٔ ناصفر را (بدون علامت)، یعنی ${num(M[bi][bj])} را، می‌آوریم به جایگاهِ درایهٔ محوری.`
			));

		let guard = 0;
		for (;;) {
			if (++guard > 200) throw new Error('Smith steps did not terminate');
			const p = M[t][t];
			// clear the column below the pivot using division with remainder
			const rowOps: IntOp[] = [];
			for (let i = t + 1; i < m; i++) {
				const q = Math.trunc(M[i][t] / p);
				if (q) rowOps.push({ kind: 'addRow', target: i, source: t, k: -q });
			}
			if (rowOps.length) {
				const left = M.some((r, i) => i > t && r[t] % p !== 0);
				push(
					rowOps,
					tr(
						`Clear column ${t + 1} below the pivot ${signed(p)}: add or subtract whole-number multiples of row ${t + 1}.`,
						`ستون ${num(t + 1)} را زیرِ درایهٔ محوریِ ${num(p)} پاک می‌کنیم: مضرب‌های صحیحی از سطر ${num(t + 1)} را به سطرهای پایین اضافه یا از آن‌ها کم می‌کنیم.`
					) + (left ? remainderLeft() : ''),
					[t, t]
				);
			}
			const colOps: IntOp[] = [];
			for (let j = t + 1; j < n; j++) {
				const q = Math.trunc(M[t][j] / p);
				if (q) colOps.push({ kind: 'addCol', target: j, source: t, k: -q });
			}
			if (colOps.length) {
				push(
					colOps,
					tr(
						`Clear row ${t + 1} to the right of the pivot ${signed(p)}: add or subtract whole-number multiples of column ${t + 1}.`,
						`سطر ${num(t + 1)} را سمت راستِ درایهٔ محوریِ ${num(p)} پاک می‌کنیم: مضرب‌های صحیحی از ستون ${num(t + 1)} را به ستون‌های بعدی اضافه یا از آن‌ها کم می‌کنیم.`
					) + (M[t].some((x, j) => j > t && x % p !== 0) ? remainderLeft() : ''),
					[t, t]
				);
			}
			// any remainders left in the pivot's row or column?
			let sm = 0;
			let si = -1;
			let sj = -1;
			for (let i = t + 1; i < m; i++)
				if (M[i][t] && (!sm || Math.abs(M[i][t]) < sm)) [sm, si, sj] = [Math.abs(M[i][t]), i, t];
			for (let j = t + 1; j < n; j++)
				if (M[t][j] && (!sm || Math.abs(M[t][j]) < sm)) [sm, si, sj] = [Math.abs(M[t][j]), t, j];
			if (si !== -1) {
				moveTo(
					t,
					si,
					sj,
					tr(
						`A remainder ${signed(M[si][sj])} is left over, smaller in size than the pivot. It becomes the new pivot, and we clear again.`,
						`باقی‌ماندهٔ ${num(M[si][sj])} به جا ماند که اندازه‌اش از درایهٔ محوری کوچک‌تر است. همین را درایهٔ محوریِ تازه می‌کنیم و دوباره پاک می‌کنیم.`
					)
				);
				continue;
			}
			// divisibility: the pivot must divide everything still to come
			let bad: [number, number] | null = null;
			for (let i = t + 1; i < m && !bad; i++)
				for (let j = t + 1; j < n; j++)
					if (M[i][j] % p !== 0) {
						bad = [i, j];
						break;
					}
			if (bad) {
				push(
					[{ kind: 'addRow', target: t, source: bad[0], k: 1 }],
					tr(
						`The pivot ${signed(p)} does not divide ${signed(M[bad[0]][bad[1]])}. Add row ${bad[0] + 1} to row ${t + 1} to bring that entry into the pivot’s row, then clear again.`,
						`درایهٔ محوریِ ${num(p)} عددِ ${num(M[bad[0]][bad[1]])} را عاد نمی‌کند. سطر ${num(bad[0] + 1)} را به سطر ${num(t + 1)} اضافه می‌کنیم تا آن درایه بیاید به سطرِ محوری، و دوباره پاک می‌کنیم.`
					),
					[t, t]
				);
				continue;
			}
			break;
		}
		if (M[t][t] < 0) {
			done = t + 1;
			push(
				[{ kind: 'negRow', i: t }],
				tr(
					`Multiply row ${t + 1} by −1 so that the diagonal entry is positive. It is now final.`,
					`سطر ${num(t + 1)} را در ${num(-1)} ضرب می‌کنیم تا درایهٔ قطری مثبت شود. کارِ این یکی تمام شد.`
				),
				[t, t]
			);
		} else {
			done = t + 1;
			if (steps.length) {
				const last = steps[steps.length - 1];
				last.done = done;
			}
		}
	}

	const diagonal: number[] = [];
	for (let t = 0; t < Math.min(m, n); t++) if (M[t][t]) diagonal.push(M[t][t]);
	push(
		[],
		tr(
			`Smith normal form reached: the diagonal is ${diagonal.join(', ') || 'empty'}${diagonal.length > 1 ? ', and each entry divides the next' : ''}.`,
			diagonal.length > 1
				? `به فرم نرمال اسمیت رسیدیم: درایه‌های ناصفرِ قطر ${diagonal.map(num).join(' و ')} هستند و هر کدام بعدی را عاد می‌کند.`
				: `به فرم نرمال اسمیت رسیدیم: ${diagonal.length ? `تنها درایهٔ ناصفرِ قطر ${num(diagonal[0])} است` : 'همهٔ درایه‌ها صفرند'}.`
		),
		null
	);
	steps[steps.length - 1].done = diagonal.length;

	return { steps, diagonal, rows: m, cols: n };
}

/** TeX for the cokernel ℤ^m / im A read off from the Smith form, e.g. "\Z \oplus \Z/2". */
export function cokernelTeX(diagonal: number[], rows: number): string {
	const free = rows - diagonal.length;
	const parts: string[] = [];
	if (free === 1) parts.push('\\mathbb{Z}');
	else if (free > 1) parts.push(`\\mathbb{Z}^{${free}}`);
	for (const d of diagonal) if (d > 1) parts.push(`\\mathbb{Z}/${d}`);
	return parts.length ? parts.join(' \\oplus ') : '0';
}

/** TeX for the kernel ℤ^(n − r). */
export function kernelTeX(rank: number, cols: number): string {
	const k = cols - rank;
	return k === 0 ? '0' : k === 1 ? '\\mathbb{Z}' : `\\mathbb{Z}^{${k}}`;
}
