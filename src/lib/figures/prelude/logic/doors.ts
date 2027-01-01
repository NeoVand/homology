// Six locks and their keys: “for every lock there exists a key” against “there exists a key for every lock” (from the eighth film).
import { t } from '$lib/i18n';

export const LOCKS = 6;
/** own: every lock has its own key and no other; master: besides, there is one key that opens them all */
export type Town = 'own' | 'master';
/** which quantifier comes first */
export type Order = 'every-exists' | 'exists-every';
/** the keys of a town: 0 to 5 belong to the locks with these numbers, 6 is the master key */
export const keysOf = (town: Town) => Array.from({ length: LOCKS + (town === 'master' ? 1 : 0) }, (_, i) => i);
export const opens = (key: number, lock: number) => key === LOCKS || key === lock;
const locks = Array.from({ length: LOCKS }, (_, i) => i);
export const truth = (order: Order, town: Town) =>
	order === 'every-exists' ? locks.every((l) => keysOf(town).some((k) => opens(k, l))) : keysOf(town).some((k) => locks.every((l) => opens(k, l)));

/** The painted doors, in a picture 1600 wide and 740 high: where the keyholes are, where the doors stand, and the colour of the tag on their keys. */
export const HOLE_Y = 401;
export const doors = () => [
	{ hole: 224, x: 150, tag: '#c4503a', name: t('the red door', 'درِ سرخ') },
	{ hole: 487, x: 415, tag: '#4f9a6c', name: t('the green door', 'درِ سبز') },
	{ hole: 747, x: 676, tag: '#94694a', name: t('the dark brown door', 'درِ قهوه‌ای') },
	{ hole: 1011, x: 940, tag: '#5b84cf', name: t('the blue door', 'درِ آبی') },
	{ hole: 1263, x: 1196, tag: '#d99a4e', name: t('the light wooden door', 'درِ چوبِ روشن') },
	{ hole: 1528, x: 1455, tag: '#9a64ad', name: t('the purple door', 'درِ بنفش') }
];
