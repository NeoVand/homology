import type { GlossaryEntry } from './types';

const chapter = 'cohomology/differential-forms';

export const entries: GlossaryEntry[] = [
	{
		key: 'derivative',
		term: 'Derivative',
		def: 'The rate of change of a function: the slope \\(F\'(x)\\) of its graph at \\(x\\). For a small step \\(\\Delta x\\) it predicts the change \\(\\Delta F \\approx F\'(x)\\,\\Delta x\\).',
		chapter,
		anchor: 'slopes-and-rates'
	},
	{
		key: 'integral',
		term: 'Integral',
		def: 'An accumulated total: \\(\\int_a^b f(x)\\,dx\\) is the limit of the sums \\(\\sum f(x_i)\\,\\Delta x\\) over finer and finer subdivisions of \\([a,b]\\). In a picture it is the signed area under the graph.',
		chapter,
		anchor: 'totals'
	},
	{
		key: 'fundamental-theorem-of-calculus',
		term: 'Fundamental theorem of calculus',
		def: '\\(\\int_a^b F\'(x)\\,dx = F(b) - F(a)\\): add up the small changes of \\(F\\) over an interval, and only its values at the two boundary points are left.',
		chapter,
		anchor: 'thm-ftc',
		see: ['stokes-theorem']
	},
	{
		key: 'partial-derivative',
		term: 'Partial derivative',
		def: 'The slope of a function of several variables in one coordinate direction, with the other coordinates held fixed, written \\(\\partial f/\\partial x\\).',
		chapter,
		anchor: 'slopes-in-two-directions'
	},
	{
		key: 'vector-field',
		term: 'Vector field',
		def: 'A choice of arrow at every point of a region, such as a wind map or a force field: \\(\\mathbf F(x,y) = (P(x,y), Q(x,y))\\). On a surface or manifold the arrows are tangent to it: a section of the tangent bundle (Chapter 4.8).',
		chapter,
		anchor: 'arrows-everywhere'
	},
	{
		key: 'line-integral',
		term: 'Line integral',
		def: 'The total \\(\\int_\\gamma \\mathbf F\\cdot d\\mathbf r\\) of a field along an oriented path: the work done by a force along the path. Reversing the path flips the sign.',
		chapter,
		anchor: 'work-along-a-path',
		see: ['one-form']
	},
	{
		key: 'conservative-field',
		term: 'Conservative field',
		def: 'A vector field that is the gradient of a function. Its line integrals depend only on the endpoints, and its integral around every closed loop is zero.',
		chapter,
		anchor: 'work-along-a-path'
	},
	{
		key: 'flux',
		term: 'Flux',
		def: 'The net amount of a flow crossing a curve or surface, \\(\\int \\mathbf F\\cdot\\mathbf n\\), counted positively in the direction of the chosen normal \\(\\mathbf n\\).',
		chapter,
		anchor: 'flux-and-divergence'
	},
	{
		key: 'divergence',
		term: 'Divergence',
		def: 'Outward flux per unit area (or volume) out of a tiny region; in the plane, \\(\\operatorname{div}\\mathbf F = \\partial P/\\partial x + \\partial Q/\\partial y\\). Positive at sources, negative at sinks.',
		chapter,
		anchor: 'flux-and-divergence'
	},
	{
		key: 'greens-theorem',
		term: 'Green’s theorem',
		def: 'For a region \\(R\\) in the plane with anticlockwise boundary, \\(\\oint_{\\partial R} P\\,dx + Q\\,dy = \\iint_R (\\partial Q/\\partial x - \\partial P/\\partial y)\\,dA\\): circulation around the edge equals total curl inside.',
		chapter,
		anchor: 'thm-green',
		see: ['stokes-theorem']
	},
	{
		key: 'divergence-theorem',
		term: 'Divergence theorem',
		def: 'The flux of a field out through the boundary surface of a solid equals the total divergence inside: \\(\\iint_{\\partial V} \\mathbf F\\cdot\\mathbf n\\,dA = \\iiint_V \\operatorname{div}\\mathbf F\\,dV\\). Also called Gauss’s theorem.',
		chapter,
		anchor: 'in-three-dimensions',
		see: ['stokes-theorem']
	},
	{
		key: 'one-form',
		term: 'Differential 1-form',
		def: 'A covector at every point, varying smoothly: \\(\\omega = P\\,dx + Q\\,dy\\). It takes a small step and returns a number, so it can be integrated along oriented curves.',
		chapter,
		anchor: 'def-one-form',
		see: ['covector', 'k-form']
	},
	{
		key: 'wedge-product',
		term: 'Wedge product',
		def: 'The product \\(\\alpha\\wedge\\beta\\) of covectors, measuring oriented area: \\((\\alpha\\wedge\\beta)(\\mathbf u,\\mathbf v) = \\alpha(\\mathbf u)\\beta(\\mathbf v) - \\beta(\\mathbf u)\\alpha(\\mathbf v)\\). It is antisymmetric, so \\(dx\\wedge dx = 0\\).',
		chapter,
		anchor: 'def-wedge'
	},
	{
		key: 'k-form',
		term: 'Differential k-form',
		def: 'A smoothly varying measuring device for tiny oriented \\(k\\)-dimensional parallelograms, such as \\(g\\,dx\\wedge dy\\). A \\(k\\)-form is integrated over oriented \\(k\\)-dimensional pieces; the space of them is written \\(\\Omega^k(M)\\).',
		chapter,
		anchor: 'k-forms',
		see: ['one-form', 'wedge-product']
	},
	{
		key: 'exterior-derivative',
		term: 'Exterior derivative',
		def: 'The operator \\(d\\colon \\Omega^k \\to \\Omega^{k+1}\\) with \\(d(f\\,dx_I) = df\\wedge dx_I\\), where \\(dx_I\\) is any wedge of basic forms \\(dx_i\\). In \\(\\R^3\\) it is the gradient, the curl and the divergence in one. In pictures it marks where the sheets of a form end.',
		chapter,
		anchor: 'def-d',
		see: ['d-squared-zero']
	},
	{
		key: 'd-squared-zero',
		term: 'd∘d = 0',
		def: 'Apply the exterior derivative twice, and the result is always zero. This contains both \\(\\operatorname{curl}\\operatorname{grad} = 0\\) and \\(\\operatorname{div}\\operatorname{curl} = 0\\), and it is the mirror image of \\(\\partial\\circ\\partial = 0\\) for chains.',
		chapter,
		anchor: 'thm-dd',
		see: ['exterior-derivative']
	},
	{
		key: 'boundary-orientation',
		term: 'Boundary orientation',
		def: 'The orientation a boundary inherits from the region it bounds: “outward first”. In the plane the boundary is walked with the region on the left, so the outer edge goes anticlockwise.',
		chapter,
		anchor: 'thm-stokes'
	},
	{
		key: 'stokes-theorem',
		term: 'Stokes’ theorem',
		def: 'For a compact oriented manifold \\(M\\) with boundary and a form \\(\\omega\\) of one degree less, \\(\\int_{\\partial M}\\omega = \\int_M d\\omega\\). It contains the fundamental theorem of calculus, Green’s theorem, the Kelvin–Stokes theorem and the divergence theorem.',
		chapter,
		anchor: 'thm-stokes',
		see: ['fundamental-theorem-of-calculus', 'greens-theorem', 'divergence-theorem']
	},
	{
		key: 'signed-area',
		term: 'Signed area',
		def: 'The area of the parallelogram spanned by \\(\\mathbf u\\) and \\(\\mathbf v\\), with a plus sign if \\(\\mathbf v\\) is anticlockwise from \\(\\mathbf u\\) and a minus sign if it is clockwise: the determinant \\(u_1v_2 - u_2v_1\\).',
		chapter,
		anchor: 'oriented-area'
	},
	{
		key: 'level-set',
		term: 'Level set',
		def: 'The set of points where a function takes one fixed value, such as a contour line on a map. The level sets \\(f = k\\varepsilon\\), for whole numbers \\(k\\), are the stack of sheets with which we draw the 1-form \\(df\\).',
		chapter,
		anchor: 'fields-of-covectors'
	}
];
