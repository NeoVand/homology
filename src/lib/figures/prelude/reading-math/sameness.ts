// Pairs for the ladder of sameness (Figure 0.2.9): which of =, ≅, ≃ hold
// between the two things, and why.

export type ShapeName = 'set12' | 'set21' | 'mug' | 'doughnut' | 'ring' | 'circle' | 'disk' | 'point';

export interface Pair {
	id: string;
	label: string;
	a: ShapeName;
	b: ShapeName;
	names: [string, string];
	/** equal, isomorphic (homeomorphic), homotopy equivalent */
	holds: [boolean, boolean, boolean];
	why: [string, string, string];
}

export const pairs: Pair[] = [
	{
		id: 'sets',
		label: 'Two sets',
		a: 'set12',
		b: 'set21',
		names: ['the set of 1 and 2', 'the set of 2 and 1'],
		holds: [true, true, true],
		why: ['Yes: the same two elements, so one and the same set.', 'Yes: a thing always matches itself.', 'Yes: what is equal passes every looser test.']
	},
	{
		id: 'mug',
		label: 'Mug and doughnut',
		a: 'mug',
		b: 'doughnut',
		names: ['a coffee mug', 'a doughnut'],
		holds: [false, true, true],
		why: ['No: two different objects.', 'Yes: stretch one into the other, and every point has its partner.', 'Yes: what is homeomorphic is also homotopy equivalent.']
	},
	{
		id: 'ring',
		label: 'Ring and circle',
		a: 'ring',
		b: 'circle',
		names: ['a flat ring', 'a circle'],
		holds: [false, false, true],
		why: ['No: two different objects.', 'No: the ring has width, the circle is only a line.', 'Yes: let the ring grow thinner until only its middle circle is left.']
	},
	{
		id: 'disk',
		label: 'Disk and point',
		a: 'disk',
		b: 'point',
		names: ['a disk', 'a point'],
		holds: [false, false, true],
		why: ['No: two different objects.', 'No: infinitely many points cannot be matched with one.', 'Yes: the disk can be squashed to its centre.']
	},
	{
		id: 'hole',
		label: 'Circle and disk',
		a: 'circle',
		b: 'disk',
		names: ['a circle', 'a disk'],
		holds: [false, false, false],
		why: ['No: two different objects.', 'No: one is a line, the other a filled region.', 'No: the circle has a hole, and squashing never fills one.']
	}
];
