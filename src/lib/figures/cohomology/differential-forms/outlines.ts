// Outlines for the planimeter to trace, in centimetres on the map, counterclockwise.
import { closedCatmullRom, type Vec2 } from './calc';

export const outlines: Record<string, { key: string; poly: () => Vec2[] }> = {
	field: {
		key: 'field',
		poly: () =>
			closedCatmullRom(
				[
					[8.3, 3.1],
					[10.4, 2.5],
					[12.1, 3.7],
					[11.4, 5.4],
					[10, 5.5],
					[9.3, 7.2],
					[7.7, 6.6],
					[7.3, 4.7]
				],
				40
			)
	},
	square: {
		key: 'square',
		poly: () => [
			[8.2, 3],
			[11.2, 3],
			[11.2, 6],
			[8.2, 6]
		]
	},
	bay: {
		key: 'bay',
		poly: () =>
			closedCatmullRom(
				[
					[7.6, 3.2],
					[9.6, 2.4],
					[11.6, 3.1],
					[12, 5],
					[11, 6.8],
					[9.9, 6.5],
					[10.3, 5],
					[9.4, 4.2],
					[8.5, 5],
					[8.7, 6.6],
					[7.7, 6.8],
					[7, 5]
				],
				40
			)
	}
};
