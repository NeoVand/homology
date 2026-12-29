// The notation index: every symbol used in the book, how to read it aloud,
// what it means, and where it is introduced.

import { localized } from '$lib/i18n';
import { notationFa } from './notation.fa';

export interface NotationRow {
	tex: string;
	/** how to say it, and what it means; both may hold inline math \( … \) */
	read: string;
	meaning: string;
	chapter: string;
}

export interface NotationGroup {
	title: string;
	rows: NotationRow[];
}

const source: NotationGroup[] = [
	{
		title: 'Numbers and formulas',
		rows: [
			{ tex: 'a \\cdot b,\\ ab', read: '\\(a\\) times \\(b\\)', meaning: 'multiplication; next to a letter the sign may be left out', chapter: 'prelude/toolkit' },
			{ tex: '\\tfrac ab,\\ a/b', read: '\\(a\\) over \\(b\\)', meaning: '\\(a\\) divided by \\(b\\)', chapter: 'prelude/toolkit' },
			{ tex: 'a \\ne b,\\ a \\approx b', read: '\\(a\\) is not equal to \\(b\\); \\(a\\) is about \\(b\\)', meaning: '\\(\\approx\\) stands before a rounded number', chapter: 'prelude/toolkit' },
			{ tex: 'a < b,\\ a \\le b', read: '\\(a\\) is less than \\(b\\); \\(a\\) is at most \\(b\\)', meaning: '\\(a\\) lies to the left of \\(b\\) on the number line; with \\(\\le\\) the two may be equal', chapter: 'prelude/toolkit' },
			{ tex: '-a', read: 'minus \\(a\\)', meaning: 'the opposite of \\(a\\), on the other side of \\(0\\); add the two and you get \\(0\\)', chapter: 'prelude/toolkit' },
			{ tex: '|x|', read: 'the absolute value of \\(x\\)', meaning: 'the distance from \\(x\\) to \\(0\\), never negative', chapter: 'prelude/toolkit' },
			{ tex: 'x_1,\\ x_i', read: '\\(x\\) one, \\(x\\) \\(i\\)', meaning: 'the small number is a name tag, not a calculation', chapter: 'prelude/toolkit' },
			{ tex: 'x^n,\\ x^{-n}', read: '\\(x\\) to the \\(n\\)', meaning: '\\(n\\) copies of \\(x\\) multiplied together; \\(x^0 = 1\\), and \\(x^{-n} = 1/x^n\\)', chapter: 'prelude/remainders' },
			{ tex: '\\sqrt x', read: 'the square root of \\(x\\)', meaning: 'the number that is not negative and whose square is \\(x\\)', chapter: 'prelude/distance' },
			{ tex: '\\gcd(a, b)', read: 'the greatest common divisor of \\(a\\) and \\(b\\)', meaning: 'the largest whole number that divides both', chapter: 'prelude/remainders' },
			{ tex: 'n!', read: '\\(n\\) factorial', meaning: '\\(1\\cdot2\\cdot3\\cdots n\\): the number of ways to put \\(n\\) things in a row', chapter: 'prelude/remainders' },
			{ tex: '\\tbinom nk', read: '\\(n\\) choose \\(k\\)', meaning: 'the number of ways to choose \\(k\\) things out of \\(n\\)', chapter: 'prelude/remainders' },
			{ tex: '\\sum_{i=1}^{n} x_i', read: 'the sum of \\(x\\) \\(i\\), for \\(i\\) from \\(1\\) to \\(n\\)', meaning: '\\(x_1 + x_2 + \\cdots + x_n\\)', chapter: 'prelude/remainders' },
			{ tex: '(x, y)', read: 'the point \\(x\\), \\(y\\)', meaning: '\\(x\\) steps to the right and \\(y\\) steps up; also the arrow that leads there from \\((0,0)\\)', chapter: 'prelude/addresses' },
			{ tex: 'v \\cdot w', read: '\\(v\\) dot \\(w\\)', meaning: 'the dot product \\(v_1w_1 + v_2w_2 + \\cdots\\); it is \\(0\\) when the two arrows are perpendicular', chapter: 'prelude/distance' },
			{ tex: '\\norm v', read: 'the length of \\(v\\)', meaning: '\\(\\sqrt{v \\cdot v}\\), by Pythagoras', chapter: 'cohomology/sheaves' },
			{ tex: '\\pi', read: 'pi', meaning: 'half the length of a circle of radius \\(1\\), about \\(3.14159\\); as an angle, half a turn', chapter: 'prelude/circle' },
			{ tex: '\\cos\\theta,\\ \\sin\\theta', read: 'cosine theta, sine theta', meaning: 'the two coordinates of the point of the unit circle at the angle \\(\\theta\\)', chapter: 'prelude/circle' },
			{ tex: '\\infty', read: 'infinity', meaning: '“without end”; not a number', chapter: 'foundations/sets-and-functions' }
		]
	},
	{
		title: 'Logic',
		rows: [
			{ tex: 'P \\land Q', read: '\\(P\\) and \\(Q\\)', meaning: 'both statements are true', chapter: 'prelude/reading-math' },
			{ tex: 'P \\lor Q', read: '\\(P\\) or \\(Q\\)', meaning: 'at least one is true, perhaps both', chapter: 'prelude/reading-math' },
			{ tex: '\\lnot P', read: 'not \\(P\\)', meaning: 'the negation of \\(P\\)', chapter: 'prelude/reading-math' },
			{ tex: 'P \\Rightarrow Q', read: '\\(P\\) implies \\(Q\\); if \\(P\\) then \\(Q\\)', meaning: 'whenever \\(P\\) holds, \\(Q\\) holds', chapter: 'prelude/reading-math' },
			{ tex: 'P \\Leftrightarrow Q', read: '\\(P\\) if and only if \\(Q\\)', meaning: '\\(P\\) and \\(Q\\) are equivalent', chapter: 'prelude/reading-math' },
			{ tex: '\\forall x', read: 'for all \\(x\\)', meaning: 'universal quantifier', chapter: 'prelude/reading-math' },
			{ tex: '\\exists x', read: 'there exists an \\(x\\)', meaning: 'existential quantifier: there is at least one', chapter: 'prelude/reading-math' },
			{ tex: ':=', read: 'is defined to be', meaning: 'introduces a new name', chapter: 'prelude/reading-math' },
			{ tex: '\\blacksquare,\\ \\square', read: 'end of proof', meaning: 'the argument is complete', chapter: 'prelude/reading-math' }
		]
	},
	{
		title: 'Sets and functions',
		rows: [
			{ tex: 'x \\in A', read: '\\(x\\) is an element of \\(A\\)', meaning: '\\(x\\) is one of the things in \\(A\\)', chapter: 'foundations/sets-and-functions' },
			{ tex: 'A \\subseteq B', read: '\\(A\\) is a subset of \\(B\\)', meaning: 'every element of \\(A\\) is in \\(B\\)', chapter: 'foundations/sets-and-functions' },
			{ tex: '\\varnothing', read: 'the empty set', meaning: 'the set with no elements', chapter: 'foundations/sets-and-functions' },
			{ tex: 'A \\cup B,\\ A \\cap B,\\ A \\setminus B', read: 'union, intersection, difference', meaning: 'the elements in at least one of the two sets; in both; in \\(A\\) but not in \\(B\\)', chapter: 'foundations/sets-and-functions' },
			{ tex: 'A \\times B', read: '\\(A\\) cross \\(B\\)', meaning: 'all ordered pairs \\((a, b)\\)', chapter: 'foundations/sets-and-functions' },
			{ tex: '\\abs{A}', read: 'the size of \\(A\\)', meaning: 'how many elements a finite set has; around a number \\(x\\), \\(\\abs{x}\\) is its absolute value', chapter: 'foundations/sets-and-functions' },
			{ tex: '\\mathcal P(A)', read: 'the power set of \\(A\\)', meaning: 'the set of all subsets of \\(A\\)', chapter: 'foundations/sets-and-functions' },
			{ tex: '\\setb{x \\in X}{P(x)}', read: 'the set of \\(x\\) in \\(X\\) such that \\(P(x)\\)', meaning: 'only those \\(x\\) that pass the test \\(P(x)\\)', chapter: 'foundations/sets-and-functions' },
			{ tex: '[a,b],\\ (a,b),\\ [a,b)', read: 'the closed, the open and a half-open interval', meaning: 'all numbers between \\(a\\) and \\(b\\); a square bracket keeps its end, a round one leaves it out', chapter: 'foundations/sets-and-functions' },
			{ tex: 'I = [0,1]', read: 'the unit interval', meaning: 'all numbers from \\(0\\) to \\(1\\), both ends included', chapter: 'foundations/sets-and-functions' },
			{ tex: 'f\\colon X \\to Y', read: '\\(f\\) is a function from \\(X\\) to \\(Y\\)', meaning: '\\(X\\) is the domain, \\(Y\\) the codomain', chapter: 'foundations/sets-and-functions' },
			{ tex: 'x \\mapsto f(x)', read: '\\(x\\) maps to \\(f\\) of \\(x\\)', meaning: 'what \\(f\\) does to an element', chapter: 'foundations/sets-and-functions' },
			{ tex: 'g \\circ f', read: '\\(g\\) after \\(f\\)', meaning: 'composition: first \\(f\\), then \\(g\\)', chapter: 'foundations/sets-and-functions' },
			{ tex: 'f^{-1}(B)', read: 'the preimage of \\(B\\) under \\(f\\)', meaning: 'everything \\(f\\) sends into \\(B\\) (exists even if \\(f\\) has no inverse)', chapter: 'foundations/sets-and-functions' },
			{ tex: '\\id_X', read: 'the identity on \\(X\\)', meaning: 'the function that changes nothing', chapter: 'foundations/sets-and-functions' }
		]
	},
	{
		title: 'Sameness and quotients',
		rows: [
			{ tex: 'x \\sim y', read: '\\(x\\) is equivalent to \\(y\\)', meaning: 'an equivalence relation', chapter: 'foundations/equivalence' },
			{ tex: '[x]', read: 'the class of \\(x\\)', meaning: 'everything equivalent to \\(x\\)', chapter: 'foundations/equivalence' },
			{ tex: 'X/{\\sim}', read: '\\(X\\) mod tilde', meaning: 'the quotient set of classes', chapter: 'foundations/equivalence' },
			{ tex: 'n \\mid a', read: '\\(n\\) divides \\(a\\)', meaning: '\\(a\\) is a multiple of \\(n\\)', chapter: 'foundations/equivalence' },
			{ tex: 'a \\equiv b \\pmod n', read: '\\(a\\) is congruent to \\(b\\) modulo \\(n\\)', meaning: '\\(n\\) divides \\(a - b\\): the same hour on the clock', chapter: 'foundations/equivalence' },
			{ tex: '\\cong', read: 'is isomorphic to / homeomorphic to', meaning: 'the same up to renaming / stretching', chapter: 'foundations/groups' },
			{ tex: '\\simeq', read: 'is homotopy equivalent to', meaning: 'the same up to deformation', chapter: 'topology/homotopy' }
		]
	},
	{
		title: 'Groups and linear algebra',
		rows: [
			{ tex: '\\N,\\ \\Z,\\ \\Q,\\ \\R,\\ \\C', read: 'natural numbers, integers, rationals, reals, complex numbers', meaning: 'the number systems', chapter: 'foundations/sets-and-functions' },
			{ tex: '\\Z/n', read: '\\(\\Z\\) mod \\(n\\)', meaning: 'integers on a clock with \\(n\\) hours', chapter: 'foundations/groups' },
			{ tex: '\\langle a \\rangle', read: 'the subgroup generated by \\(a\\)', meaning: 'everything reached from \\(a\\) by adding and subtracting it', chapter: 'foundations/groups' },
			{ tex: '\\ker \\varphi,\\ \\im \\varphi', read: 'kernel, image', meaning: 'what is crushed to zero; what is reached', chapter: 'foundations/groups' },
			{ tex: 'G/H', read: '\\(G\\) mod \\(H\\)', meaning: 'the quotient group: each coset becomes a single element', chapter: 'foundations/abelian-groups' },
			{ tex: '\\Z[S]', read: 'the free abelian group on \\(S\\)', meaning: 'formal sums of the elements of \\(S\\), such as \\(2a - 3b\\)', chapter: 'foundations/abelian-groups' },
			{ tex: 'A \\oplus B', read: '\\(A\\) direct sum \\(B\\)', meaning: 'pairs \\((a, b)\\), added componentwise', chapter: 'foundations/abelian-groups' },
			{ tex: '\\Z^r \\oplus \\Z/d_1 \\oplus \\cdots', read: 'free part plus torsion', meaning: 'every finitely generated abelian group looks like this', chapter: 'foundations/abelian-groups' },
			{ tex: '\\rank A', read: 'rank of \\(A\\)', meaning: 'for a matrix, the number of independent columns; for an abelian group, the size of its free part', chapter: 'foundations/linear-algebra' },
			{ tex: '\\dim V', read: 'the dimension of \\(V\\)', meaning: 'how many vectors a basis of \\(V\\) has', chapter: 'foundations/linear-algebra' },
			{ tex: '\\det A', read: 'the determinant of \\(A\\)', meaning: 'how much the map \\(A\\) scales areas or volumes, with a sign for orientation', chapter: 'foundations/linear-algebra' },
			{ tex: 'V^*', read: '\\(V\\) dual', meaning: 'the space of measurements (linear functions) on \\(V\\)', chapter: 'foundations/linear-algebra' },
			{ tex: 'A^{\\mathsf T}', read: '\\(A\\) transpose', meaning: 'the matrix with rows and columns swapped; it pulls measurements back', chapter: 'foundations/linear-algebra' }
		]
	},
	{
		title: 'Spaces',
		rows: [
			{ tex: '\\R^n', read: 'R to the n, or simply R n', meaning: '\\(n\\)-dimensional Euclidean space', chapter: 'topology/spaces' },
			{ tex: 'S^n,\\ D^n', read: 'the \\(n\\)-sphere, the \\(n\\)-disk', meaning: '\\(S^1\\) is a circle, \\(S^2\\) the surface of a ball', chapter: 'topology/spaces' },
			{ tex: 'T^2,\\ K,\\ \\RP^2,\\ \\Sigma_g', read: 'torus, Klein bottle, projective plane, genus-\\(g\\) surface', meaning: 'the surfaces this book keeps coming back to', chapter: 'topology/gluing' },
			{ tex: 'X \\sqcup Y', read: 'the disjoint union of \\(X\\) and \\(Y\\)', meaning: 'two spaces side by side, not touching', chapter: 'topology/gluing' },
			{ tex: 'X \\vee Y', read: '\\(X\\) wedge \\(Y\\)', meaning: 'two spaces joined at a point', chapter: 'topology/gluing' },
			{ tex: 'X/A', read: '\\(X\\) mod \\(A\\)', meaning: 'crush the subspace \\(A\\) to a single point', chapter: 'topology/gluing' },
			{ tex: 'CX,\\ \\Sigma X', read: 'the cone and the suspension of \\(X\\)', meaning: '\\(X \\times [0,1]\\) with one end crushed to a point; with each end crushed to its own point', chapter: 'topology/gluing' },
			{ tex: '\\pi_1(X)', read: 'pi one of \\(X\\)', meaning: 'the fundamental group: loops up to deformation', chapter: 'topology/homotopy' },
			{ tex: '\\alpha \\cdot \\beta', read: 'alpha, then beta', meaning: 'the path \\(\\alpha\\) followed by the path \\(\\beta\\), each at double speed; \\(\\bar\\alpha\\) is \\(\\alpha\\) run backwards', chapter: 'topology/homotopy' },
			{ tex: 'G^{\\mathrm{ab}}', read: 'the abelianization of \\(G\\)', meaning: '\\(G\\) with its elements made to commute; \\(H_1(X) \\cong \\pi_1(X)^{\\mathrm{ab}}\\)', chapter: 'topology/homotopy' },
			{ tex: 'M \\mathbin{\\#} N', read: '\\(M\\) connected sum \\(N\\)', meaning: 'cut a disk out of each surface and join the two rims', chapter: 'topology/manifolds' },
			{ tex: '\\partial M', read: 'the boundary of \\(M\\)', meaning: 'the edge of a manifold: the points around which it looks like the edge of a half-space', chapter: 'topology/manifolds' },
			{ tex: 'T_p M', read: 'the tangent space of \\(M\\) at \\(p\\)', meaning: 'all velocities with which a point can leave \\(p\\) within \\(M\\)', chapter: 'topology/manifolds' },
			{ tex: '\\Delta^n', read: 'the standard \\(n\\)-simplex', meaning: 'point, segment, triangle, tetrahedron, …', chapter: 'topology/simplicial-complexes' },
			{ tex: '\\abs{K}', read: 'the underlying space of \\(K\\)', meaning: 'all the points of the simplices of a complex, as one space', chapter: 'topology/simplicial-complexes' },
			{ tex: '\\chi(X)', read: 'chi of \\(X\\)', meaning: 'Euler characteristic: \\(V - E + F\\) and its generalisations', chapter: 'topology/euler-characteristic' },
			{ tex: '\\CP^n', read: 'complex projective \\(n\\)-space', meaning: 'the space of complex lines through the origin of \\(\\C^{n+1}\\); \\(\\CP^1\\) is a sphere', chapter: 'homology/exact-sequences' }
		]
	},
	{
		title: 'Chains and homology',
		rows: [
			{ tex: '[v_0, v_1, \\dots, v_k]', read: 'the oriented simplex v zero, v one, up to v k', meaning: 'a \\(k\\)-simplex with a chosen order of vertices', chapter: 'topology/simplicial-complexes' },
			{ tex: 'C_k(K;G)', read: '\\(k\\)-chains of \\(K\\) with coefficients in \\(G\\)', meaning: 'formal sums of \\(k\\)-simplices', chapter: 'homology/chains' },
			{ tex: '\\partial_k', read: 'boundary', meaning: 'sends a simplex to the signed sum of its faces', chapter: 'homology/chains' },
			{ tex: '\\partial \\circ \\partial = 0', read: 'the boundary of a boundary is zero', meaning: 'the identity that all of homology rests on', chapter: 'homology/chains' },
			{ tex: 'Z_k,\\ B_k', read: '\\(k\\)-cycles, \\(k\\)-boundaries', meaning: 'kernel of \\(\\partial_k\\), image of \\(\\partial_{k+1}\\)', chapter: 'homology/homology-groups' },
			{ tex: 'H_k(X) = Z_k / B_k', read: 'the \\(k\\)-th homology of \\(X\\)', meaning: 'cycles modulo boundaries: \\(k\\)-dimensional holes', chapter: 'homology/homology-groups' },
			{ tex: 'b_k', read: 'the \\(k\\)-th Betti number', meaning: 'the rank of \\(H_k\\): how many independent \\(k\\)-holes', chapter: 'homology/homology-groups' },
			{ tex: '\\tilde H_k', read: 'reduced homology', meaning: 'homology with one copy of \\(\\Z\\) removed from \\(H_0\\)', chapter: 'homology/homology-groups' },
			{ tex: 'f_*', read: '\\(f\\) lower star', meaning: 'the map a continuous map induces on homology (pushes forward)', chapter: 'homology/invariance' },
			{ tex: '\\deg f', read: 'the degree of \\(f\\)', meaning: 'how many times a map from a sphere to itself wraps around, counted with signs', chapter: 'homology/invariance' },
			{ tex: '\\tau(f)', read: 'the Lefschetz number of \\(f\\)', meaning: 'the alternating sum of the traces of \\(f_*\\); if it is not zero, \\(f\\) has a fixed point', chapter: 'homology/invariance' },
			{ tex: 'H_k(X, A)', read: 'relative homology of \\(X\\) rel \\(A\\)', meaning: 'homology in which everything inside \\(A\\) counts as zero', chapter: 'homology/exact-sequences' },
			{ tex: '\\partial_*', read: 'the connecting map', meaning: '\\(H_n(C)\\to H_{n-1}(A)\\) in a long exact sequence: lift a cycle, then take its boundary', chapter: 'homology/exact-sequences' }
		]
	},
	{
		title: 'Complex numbers',
		rows: [
			{ tex: 'x + iy', read: '\\(x\\) plus \\(i\\) \\(y\\)', meaning: 'the point \\((x, y)\\) of the plane, used as a number; \\(i\\cdot i = -1\\)', chapter: 'homology/exact-sequences' },
			{ tex: '|z|,\\ \\bar z', read: 'the size of \\(z\\); \\(z\\) bar', meaning: 'the distance from \\(z\\) to \\(0\\), and the mirror image \\(x - iy\\) of \\(z = x + iy\\)', chapter: 'homology/exact-sequences' },
			{ tex: 'e^{i\\theta}', read: '\\(e\\) to the \\(i\\) theta', meaning: 'the point of the unit circle at the angle \\(\\theta\\); multiplying by it turns the plane by \\(\\theta\\)', chapter: 'cohomology/sheaves' }
		]
	},
	{
		title: 'Knots',
		rows: [
			{ tex: '\\overline K', read: '\\(K\\) bar', meaning: 'the mirror image of the knot \\(K\\)', chapter: 'homology/knots' },
			{ tex: 'K_1 \\# K_2', read: '\\(K\\) one sum \\(K\\) two', meaning: 'the connected sum: cut both open and join the ends', chapter: 'homology/knots' },
			{ tex: '\\mu,\\ \\lambda', read: 'mu, lambda', meaning: 'meridian and longitude: once around the knot’s tube, once along it', chapter: 'homology/knots' },
			{ tex: '\\operatorname{lk}(\\gamma, K)', read: 'the linking number of gamma and \\(K\\)', meaning: 'how often \\(\\gamma\\) winds around \\(K\\), with signs: \\([\\gamma] = \\operatorname{lk}(\\gamma, K)\\,[\\mu]\\)', chapter: 'homology/knots' },
			{ tex: 'B_n,\\ \\sigma_i', read: 'the braid group on \\(n\\) strands; sigma \\(i\\)', meaning: 'braids on \\(n\\) strands; \\(\\sigma_i\\) swaps the strands in places \\(i\\) and \\(i + 1\\) once', chapter: 'homology/knots' },
			{ tex: 'g(K)', read: 'the genus of \\(K\\)', meaning: 'the least genus of a Seifert surface for \\(K\\)', chapter: 'homology/knots' },
			{ tex: 'w(D)', read: 'the writhe of \\(D\\)', meaning: 'the sum of the signs of the crossings of a diagram', chapter: 'homology/knots' },
			{ tex: '\\langle D \\rangle', read: 'the bracket of \\(D\\)', meaning: 'the Kauffman bracket: a sum over the states of a diagram', chapter: 'homology/knots' },
			{ tex: 'V_K(t)', read: 'the Jones polynomial of \\(K\\)', meaning: '\\((-A^3)^{-w(D)}\\,\\langle D\\rangle\\) with \\(t = A^{-4}\\)', chapter: 'homology/knots' },
			{ tex: '\\Delta_K(t)', read: 'the Alexander polynomial of \\(K\\)', meaning: '\\(\\det(V - tV^{\\mathsf T})\\) for a Seifert matrix \\(V\\)', chapter: 'homology/knots' },
			{ tex: '\\mathit{Kh}^{i,j}(K)', read: 'Khovanov homology of \\(K\\)', meaning: 'a bigraded homology whose graded Euler characteristic is the Jones polynomial', chapter: 'homology/knots' },
			{ tex: 'u(K)', read: 'the unknotting number of \\(K\\)', meaning: 'the fewest crossing changes that untie \\(K\\)', chapter: 'homology/knots' }
		]
	},
	{
		title: 'Persistence',
		rows: [
			{ tex: 'U_r', read: 'U r', meaning: 'the union of the balls of radius \\(r\\) around the data points', chapter: 'homology/persistence' },
			{ tex: '\\check C_r(P)', read: 'the Čech complex of \\(P\\) at scale \\(r\\)', meaning: 'a simplex for every set of points whose balls share a point', chapter: 'homology/persistence' },
			{ tex: '\\mathrm{VR}_r(P)', read: 'the Vietoris–Rips complex of \\(P\\) at scale \\(r\\)', meaning: 'a simplex for every set of points whose balls meet in pairs', chapter: 'homology/persistence' },
			{ tex: '[b, d)', read: 'a bar from \\(b\\) to \\(d\\)', meaning: 'a class born at scale \\(b\\) that dies at scale \\(d\\)', chapter: 'homology/persistence' },
			{ tex: 'b_k^{r,s}', read: 'the persistent Betti number', meaning: 'how many \\(k\\)-classes alive at \\(r\\) are still alive at \\(s\\)', chapter: 'homology/persistence' },
			{ tex: 'd_B', read: 'bottleneck distance', meaning: 'how far apart two persistence diagrams are', chapter: 'homology/persistence' }
		]
	},
	{
		title: 'Cochains and cohomology',
		rows: [
			{ tex: 'C^k(K;G) = \\Hom(C_k(K), G)', read: '\\(k\\)-cochains', meaning: 'measurements on \\(k\\)-simplices', chapter: 'cohomology/cochains' },
			{ tex: '\\ip{\\varphi}{c}', read: 'phi paired with \\(c\\)', meaning: 'the number you get when the cochain \\(\\varphi\\) measures the chain \\(c\\)', chapter: 'cohomology/cochains' },
			{ tex: '\\delta', read: 'coboundary', meaning: '\\((\\delta\\varphi)(\\sigma) = \\varphi(\\partial\\sigma)\\): discrete gradient, curl, …', chapter: 'cohomology/cochains' },
			{ tex: 'H^k(X;G) = Z^k / B^k', read: 'the \\(k\\)-th cohomology of \\(X\\)', meaning: 'cocycles modulo coboundaries: obstructions', chapter: 'cohomology/cohomology-groups' },
			{ tex: 'f^*', read: '\\(f\\) upper star', meaning: 'the induced map on cohomology (pulls back)', chapter: 'cohomology/cohomology-groups' },
			{ tex: '\\Ext(A, \\Z)', read: 'Ext of \\(A\\) and \\(\\Z\\)', meaning: 'for finitely generated \\(A\\), a copy of its torsion; it carries the torsion of \\(H_{k-1}\\) into \\(H^k\\)', chapter: 'cohomology/cohomology-groups' },
			{ tex: '\\alpha \\smile \\beta', read: 'alpha cup beta', meaning: 'the cup product of cohomology classes', chapter: 'cohomology/cup-product' },
			{ tex: '[M]', read: 'the fundamental class of \\(M\\)', meaning: 'the whole closed oriented manifold as one cycle', chapter: 'cohomology/cup-product' },
			{ tex: 'c \\frown \\varphi', read: '\\(c\\) cap phi', meaning: 'the cap product: a \\(p\\)-cochain eats the front \\(p\\)-face of a chain, leaving the back face', chapter: 'cohomology/poincare-duality' },
			{ tex: '\\mathrm{PD}[C]', read: 'the Poincaré dual of \\([C]\\)', meaning: 'the cohomology class that counts crossings with \\(C\\)', chapter: 'cohomology/poincare-duality' },
			{ tex: 'N(\\mathcal U)', read: 'the nerve of the cover \\(\\mathcal U\\)', meaning: 'a vertex for each piece of a cover, a simplex for each overlap', chapter: 'cohomology/sheaves' },
			{ tex: 'F(U),\\ s|_V', read: 'the sections of \\(F\\) over \\(U\\); \\(s\\) restricted to \\(V\\)', meaning: 'the data a sheaf keeps on \\(U\\); what \\(s\\) says about a smaller \\(V\\)', chapter: 'cohomology/sheaves' },
			{ tex: '\\check H^k(\\mathcal U; G)', read: 'Čech cohomology of the cover \\(\\mathcal U\\)', meaning: 'cohomology built from overlaps of an open cover', chapter: 'cohomology/sheaves' }
		]
	},
	{
		title: 'Calculus and forms',
		rows: [
			{ tex: '\\ln x', read: 'the logarithm of \\(x\\)', meaning: 'turns multiplying into adding: \\(\\ln(xy) = \\ln x + \\ln y\\)', chapter: 'cohomology/cochains' },
			{ tex: '\\frac{\\partial f}{\\partial x}', read: 'the partial derivative of \\(f\\) in the direction of \\(x\\)', meaning: 'how fast \\(f\\) grows when only \\(x\\) changes', chapter: 'cohomology/differential-forms' },
			{ tex: '\\int_a^b f(x)\\,dx', read: 'the integral of \\(f\\) from \\(a\\) to \\(b\\)', meaning: 'the area under the graph; parts below the axis count as negative', chapter: 'cohomology/differential-forms' },
			{ tex: '\\Omega^k(M)', read: '\\(k\\)-forms on \\(M\\)', meaning: 'things you integrate over \\(k\\)-dimensional pieces', chapter: 'cohomology/differential-forms' },
			{ tex: '\\nabla f', read: 'the gradient of \\(f\\); nabla \\(f\\)', meaning: 'the arrow of steepest climb of \\(f\\)', chapter: 'cohomology/differential-forms' },
			{ tex: '\\operatorname{curl}\\mathbf F', read: 'the curl of \\(\\mathbf F\\)', meaning: 'twice the rate at which a small paddle wheel turns in the flow \\(\\mathbf F\\)', chapter: 'cohomology/differential-forms' },
			{ tex: '\\oint_\\gamma \\omega', read: 'the integral of omega around \\(\\gamma\\)', meaning: 'a line integral along a closed loop', chapter: 'cohomology/differential-forms' },
			{ tex: 'd', read: 'exterior derivative', meaning: 'unifies gradient, curl and divergence; \\(d\\circ d = 0\\)', chapter: 'cohomology/differential-forms' },
			{ tex: '\\alpha \\wedge \\beta', read: 'alpha wedge beta', meaning: 'the wedge product: it measures oriented areas and volumes', chapter: 'cohomology/differential-forms' },
			{ tex: '\\int_{\\partial M} \\omega = \\int_M d\\omega', read: 'Stokes’ theorem', meaning: 'integrate \\(\\omega\\) over the boundary, or \\(d\\omega\\) over the inside: the same number', chapter: 'cohomology/differential-forms' },
			{ tex: 'H^k_{\\dR}(M)', read: 'de Rham cohomology', meaning: 'closed forms modulo exact forms', chapter: 'cohomology/de-rham' },
			{ tex: 'd\\theta', read: 'the angle form', meaning: '\\((-y\\,dx + x\\,dy)/(x^2 + y^2)\\): closed but not exact on \\(\\R^2\\setminus 0\\)', chapter: 'cohomology/de-rham' }
		]
	},
	{
		title: 'Curvature and bundles',
		rows: [
			{ tex: 'K', read: 'Gaussian curvature', meaning: 'the product of the two principal curvatures at a point of a surface', chapter: 'cohomology/characteristic-classes' },
			{ tex: '\\iint_M K\\,dA = 2\\pi\\chi(M)', read: 'Gauss–Bonnet', meaning: 'the total curvature of a closed surface depends only on its topology', chapter: 'cohomology/characteristic-classes' },
			{ tex: 'w_1(E)', read: 'the first Stiefel–Whitney class', meaning: 'in \\(H^1(B;\\Z/2)\\): zero exactly when \\(E\\) is orientable', chapter: 'cohomology/characteristic-classes' },
			{ tex: 'e(E)', read: 'the Euler class', meaning: 'the first obstruction to a nowhere-zero section; \\(e(TM)\\) gives \\(\\chi(M)\\)', chapter: 'cohomology/characteristic-classes' },
			{ tex: 'c_1(L)', read: 'the first Chern class', meaning: 'in \\(H^2(B;\\Z)\\): the twisting of a complex line bundle', chapter: 'cohomology/characteristic-classes' }
		]
	},
	{
		title: 'Categories',
		rows: [
			{ tex: '\\Set,\\ \\Top,\\ \\Ab', read: 'the categories of sets, spaces, abelian groups', meaning: 'objects with their structure-preserving maps', chapter: 'big-picture/categories' },
			{ tex: '\\mathcal C(A, B)', read: 'the arrows from \\(A\\) to \\(B\\)', meaning: 'the hom-set: all morphisms from \\(A\\) to \\(B\\) in \\(\\mathcal C\\)', chapter: 'big-picture/categories' },
			{ tex: '1_A', read: 'the identity arrow of \\(A\\)', meaning: 'the arrow that changes nothing when composed', chapter: 'big-picture/categories' },
			{ tex: 'F\\colon \\mathcal C \\to \\mathcal D', read: 'a functor from \\(\\mathcal C\\) to \\(\\mathcal D\\)', meaning: 'a structure-preserving map between categories', chapter: 'big-picture/categories' },
			{ tex: '\\mathcal C^{\\mathrm{op}}', read: '\\(\\mathcal C\\) op', meaning: 'the same category with all arrows reversed', chapter: 'big-picture/categories' },
			{ tex: '\\eta\\colon F \\Rightarrow G', read: 'a natural transformation from \\(F\\) to \\(G\\)', meaning: 'a way to turn \\(F\\) into \\(G\\) that depends on no choices', chapter: 'big-picture/categories' },
			{ tex: 'A \\otimes B', read: '\\(A\\) tensor \\(B\\)', meaning: 'sums of products \\(a \\otimes b\\), linear in each factor', chapter: 'big-picture/homological-algebra' },
			{ tex: '\\Ext,\\ \\Tor', read: 'Ext and Tor', meaning: 'derived functors: they measure how far \\(\\Hom\\) and \\(\\otimes\\) are from being exact', chapter: 'big-picture/homological-algebra' },
			{ tex: 'E^r_{p,q}', read: '\\(E\\) \\(r\\), \\(p\\) \\(q\\)', meaning: 'the entry in place \\((p, q)\\) on page \\(r\\) of a spectral sequence', chapter: 'big-picture/homological-algebra' }
		]
	},
	{
		title: 'Horizons',
		rows: [
			{ tex: '\\pi_n(X)', read: 'the \\(n\\)-th homotopy group of \\(X\\)', meaning: 'maps of the \\(n\\)-sphere into \\(X\\), up to homotopy', chapter: 'big-picture/horizons' },
			{ tex: 'K(G, n)', read: 'an Eilenberg–MacLane space', meaning: 'a space whose only non-trivial homotopy group is \\(G\\), in degree \\(n\\)', chapter: 'big-picture/horizons' },
			{ tex: '[X, S^1]', read: 'maps from \\(X\\) to the circle, up to homotopy', meaning: 'the same as \\(H^1(X;\\Z)\\)', chapter: 'big-picture/horizons' },
			{ tex: '\\Delta = dd^* + d^*d', read: 'the Hodge Laplacian', meaning: 'its kernel is the harmonic forms, one in each de Rham class', chapter: 'big-picture/horizons' },
			{ tex: '\\mathcal H^k', read: 'harmonic \\(k\\)-forms', meaning: 'forms with \\(\\Delta\\omega = 0\\); isomorphic to de Rham cohomology', chapter: 'big-picture/horizons' },
			{ tex: 'K^0(X)', read: '\\(K\\)-theory of \\(X\\)', meaning: 'the vector bundles on \\(X\\), made into a group', chapter: 'big-picture/horizons' }
		]
	}
];

/** the index; its text answers in the language being read (see notation.fa.ts) */
export const notation: NotationGroup[] = source.map((g, i) =>
	localized({ ...g, rows: g.rows.map((r, k) => localized(r, notationFa[i]?.rows[k])) }, notationFa[i] && { title: notationFa[i].title })
);
