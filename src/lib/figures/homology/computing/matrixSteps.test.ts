import { describe, expect, it } from 'vitest';
import { smith, rankZ2, transpose } from '$lib/math/linalg';
import { rowReduceSteps, smithSteps, rankOfSteps } from './matrixSteps';
import { hollowTetrahedron, projectivePlane, kleinGrid, torusGrid } from '../homology-groups/complexes';

const mats = {
	sphere: hollowTetrahedron().K.boundaryMatrix(2),
	rp2: projectivePlane().K.boundaryMatrix(2),
	klein: kleinGrid().K.boundaryMatrix(2),
	torus: torusGrid().K.boundaryMatrix(2)
};

describe('row reduction steps', () => {
	it('ranks over ℤ/2 and ℚ match the engine', () => {
		for (const M of Object.values(mats)) {
			expect(rankOfSteps(rowReduceSteps(M, 'Z2'))).toBe(rankZ2(M));
			expect(rankOfSteps(rowReduceSteps(M, 'Q'))).toBe(smith(M).rank);
		}
		expect(rankOfSteps(rowReduceSteps(mats.rp2, 'Z2'))).toBe(9);
		expect(rankOfSteps(rowReduceSteps(mats.rp2, 'Q'))).toBe(10);
		expect(rankOfSteps(rowReduceSteps(mats.klein, 'Z2'))).toBe(17);
		expect(rankOfSteps(rowReduceSteps(mats.klein, 'Q'))).toBe(18);
		expect(rankOfSteps(rowReduceSteps(mats.sphere, 'Q'))).toBe(3);
	});
	it('over ℚ the boundary matrices stay integral, with a last pivot 2 for ℝP² and the Klein bottle', () => {
		for (const key of ['rp2', 'klein'] as const) {
			const s = rowReduceSteps(mats[key], 'Q');
			const last = s[s.length - 1];
			expect(last.cells.flat().every((c) => !c.includes('/'))).toBe(true);
			const [r, c] = last.done[last.done.length - 1];
			expect(Math.abs(last.values[r][c])).toBe(2);
		}
	});
});

describe('Smith normal form steps', () => {
	it('final diagonal equals smith() for every matrix', () => {
		for (const M of Object.values(mats)) {
			const { diagonal, steps } = smithSteps(M);
			expect(diagonal).toEqual(smith(M).diagonal);
			const last = steps[steps.length - 1];
			// the final matrix is diagonal
			last.values.forEach((row, i) => row.forEach((x, j) => (i !== j ? expect(x).toBe(0) : null)));
		}
		expect(smithSteps(mats.rp2).diagonal).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1, 2]);
		expect(smithSteps(mats.klein).diagonal.filter((d) => d === 2).length).toBe(1);
		expect(smithSteps(mats.torus).diagonal.every((d) => d === 1)).toBe(true);
		expect(smithSteps(mats.sphere).diagonal).toEqual([1, 1, 1]);
	});
	it('small examples', () => {
		expect(smithSteps([[2, 4], [6, 8]]).diagonal).toEqual([2, 4]);
		expect(smithSteps([[2], [0]]).diagonal).toEqual([2]);
	});
	it('the operations it lists really lead from each matrix to the next', () => {
		// read the TeX back and replay it
		const replay = (A: number[][], op: string) => {
			const T = op.startsWith('C') ? transpose(A) : A;
			const nums = (s: string) => s.match(/\d+/g)!.map(Number);
			if (op.includes('leftrightarrow')) {
				const [i, j] = nums(op);
				[T[i - 1], T[j - 1]] = [T[j - 1], T[i - 1]];
			} else if (/leftarrow -/.test(op)) {
				const [i] = nums(op);
				T[i - 1] = T[i - 1].map((x) => -x || 0);
			} else {
				const [, first, sign, k, src] = /^[RC]_\{(\w+)\} \\leftarrow [RC]_\{\w+\} ([+-]) (\d*)[RC]_\{(\d+)\}/.exec(op)!;
				const lines = first === 'i' ? nums(op.split('i = ')[1]) : [Number(first)];
				const f = (sign === '-' ? -1 : 1) * (k ? Number(k) : 1);
				for (const l of lines) T[l - 1] = T[l - 1].map((x, c) => x + f * T[Number(src) - 1][c]);
			}
			return op.startsWith('C') ? transpose(T) : T;
		};
		for (const M of [...Object.values(mats), [[2, 4], [6, 8]], [[4, 6], [10, 3]], [[2, 0], [0, 3]]]) {
			for (const [steps, mod] of [[smithSteps(M).steps, 0], [rowReduceSteps(M, 'Z2'), 2]] as const) {
				let A = steps[0].values.map((r) => r.slice());
				for (const s of steps.slice(1)) {
					for (const op of s.ops) A = replay(A, op);
					const red = mod ? A.map((r) => r.map((x) => ((x % 2) + 2) % 2)) : A;
					expect(red).toEqual(s.values.map((r) => r.map((x) => x || 0)));
				}
			}
		}
	});
	it('the runs over ℤ/2 and ℚ agree modulo 2, with the same pivots, until the last one', () => {
		for (const key of ['rp2', 'klein'] as const) {
			const a = rowReduceSteps(mats[key], 'Z2');
			const b = rowReduceSteps(mats[key], 'Q');
			expect(b.length).toBe(a.length + 1);
			for (let s = 0; s < a.length - 1; s++) {
				expect(b[s].done).toEqual(a[s].done);
				expect(b[s].values.map((r) => r.map((x) => Math.abs(x % 2)))).toEqual(a[s].values);
			}
		}
	});
});
