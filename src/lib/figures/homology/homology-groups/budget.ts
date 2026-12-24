// The rank formula b_k = n_k − rank ∂_k − rank ∂_{k+1} as a picture: every chain
// group C_k is a column of n_k unit squares, in three blocks from top to bottom:
// the boundaries (rank ∂_{k+1}), the holes (b_k) and the rest (rank ∂_k). The rest of
// C_k and the boundaries of C_{k−1} have the same size, and the columns are shifted so
// that these two blocks stand at the same height.
import type { SimplicialComplex } from '$lib/math/complex';
import { smith } from '$lib/math/linalg';

export interface BudgetColumn {
	k: number;
	/** number of k-simplices */
	n: number;
	/** rank ∂_k: independent directions that are not cycles */
	down: number;
	/** rank ∂_{k+1}: independent directions that are boundaries */
	filled: number;
	/** what is left */
	b: number;
	/** height (in squares) at which the column starts */
	top: number;
}

export function budget(K: SimplicialComplex): { columns: BudgetColumn[]; height: number } {
	const rank = (k: number) => (k < 1 || k > K.dim ? 0 : smith(K.boundaryMatrix(k)).rank);
	const columns: BudgetColumn[] = [];
	let top = 0;
	for (let k = K.dim; k >= 0; k--) {
		const n = K.count(k);
		const down = rank(k);
		const filled = rank(k + 1);
		columns.push({ k, n, down, filled, b: n - down - filled, top });
		top += n - down; // the next column starts where this one's cycles end
	}
	const last = columns[columns.length - 1];
	return { columns, height: last.top + last.n };
}
