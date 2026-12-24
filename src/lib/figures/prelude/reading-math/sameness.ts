// Pairs for the ladder of sameness (Figure 0.2.9): which of =, ≅, ≃ hold
// between the two things, and why.
import { t } from '$lib/i18n';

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

export const pairs = (): Pair[] => {
	const different = t('No: two different objects.', 'نه: این‌ها دو چیز جدا از هم‌اند.');
	return [
		{
			id: 'sets',
			label: t('Two sets', 'دو مجموعه'),
			a: 'set12',
			b: 'set21',
			names: [t('the set of 1 and 2', 'مجموعهٔ ۱ و ۲'), t('the set of 2 and 1', 'مجموعهٔ ۲ و ۱')],
			holds: [true, true, true],
			why: [
				t('Yes: the same two elements, so one and the same set.', 'بله: عضوها همان دو عضوند، پس مجموعه هم همان مجموعه است.'),
				t('Yes: a thing always matches itself.', 'بله: هر چیزی با خودش جور درمی‌آید.'),
				t('Yes: what is equal passes every looser test.', 'بله: آنچه برابر است از هر آزمونِ آسان‌گیرتری هم سربلند بیرون می‌آید.')
			]
		},
		{
			id: 'mug',
			label: t('Mug and doughnut', 'فنجان و دونات'),
			a: 'mug',
			b: 'doughnut',
			names: [t('a coffee mug', 'فنجان قهوه'), t('a doughnut', 'دونات')],
			holds: [false, true, true],
			why: [
				different,
				t('Yes: stretch one into the other, and every point has its partner.', 'بله: یکی را بکشید تا دیگری شود؛ هر نقطه همتای خودش را دارد.'),
				t('Yes: what is homeomorphic is also homotopy equivalent.', 'بله: هر دو چیزِ همسان‌ریخت هم‌ارز هموتوپی هم هستند.')
			]
		},
		{
			id: 'ring',
			label: t('Ring and circle', 'حلقه و دایره'),
			a: 'ring',
			b: 'circle',
			names: [t('a flat ring', 'حلقهٔ تخت'), t('a circle', 'دایره')],
			holds: [false, false, true],
			why: [
				different,
				t('No: the ring has width, the circle is only a line.', 'نه: حلقه پهنا دارد، ولی دایره فقط یک خط است.'),
				t(
					'Yes: let the ring grow thinner until only its middle circle is left.',
					'بله: بگذارید حلقه آن‌قدر باریک شود که فقط دایرهٔ میانی‌اش بماند.'
				)
			]
		},
		{
			id: 'disk',
			label: t('Disk and point', 'قرص و نقطه'),
			a: 'disk',
			b: 'point',
			names: [t('a disk', 'قرص'), t('a point', 'نقطه')],
			holds: [false, false, true],
			why: [
				different,
				t('No: infinitely many points cannot be matched with one.', 'نه: بی‌نهایت نقطه را نمی‌شود با یک نقطه جفت کرد.'),
				t('Yes: the disk can be squashed to its centre.', 'بله: قرص را می‌شود تا مرکزش جمع کرد.')
			]
		},
		{
			id: 'hole',
			label: t('Circle and disk', 'دایره و قرص'),
			a: 'circle',
			b: 'disk',
			names: [t('a circle', 'دایره'), t('a disk', 'قرص')],
			holds: [false, false, false],
			why: [
				different,
				t('No: one is a line, the other a filled region.', 'نه: یکی خط است و دیگری ناحیه‌ای توپُر.'),
				t('No: the circle has a hole, and squashing never fills one.', 'نه: دایره یک حفره دارد، و جمع کردن هیچ حفره‌ای را پر نمی‌کند.')
			]
		}
	];
};
