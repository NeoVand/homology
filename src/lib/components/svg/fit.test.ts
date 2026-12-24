import { describe, expect, it } from 'vitest';
import { fitLabel } from './fit';

describe('labels inside discs', () => {
	// a generous ink box for the UI font: digits 0.63 em wide and 0.73 em high
	const reach = (label: string, size: number) => size * Math.hypot(0.315 * label.length, 0.365);
	it('leave air between the ink and the edge, whatever the radius and the label', () => {
		for (const r of [6, 9.5, 12, 14, 20]) for (const label of ['0', '+1', '−1', '10', '120']) expect(reach(label, fitLabel(r, label))).toBeLessThan(0.63 * r);
	});
	it('never exceed the size asked for', () => {
		expect(fitLabel(40, '3')).toBe(13);
		expect(fitLabel(40, '3', 16)).toBe(16);
	});
	it('shrink as the label gets longer', () => {
		expect(fitLabel(11, '+1')).toBeLessThan(fitLabel(11, '1'));
	});
});
