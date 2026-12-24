import { describe, expect, it } from 'vitest';
import { indexKey, norm } from './text';

describe('text as search compares it', () => {
	it('sees through accents, vowel marks and keyboard differences', () => {
		expect(norm('Čech')).toBe('cech');
		expect(norm('چِک')).toBe(norm('چک'));
		expect(norm('كره')).toBe(norm('کره'));
		expect(norm('ردهٔ')).toBe(norm('رده'));
		expect(norm('آبلی')).toBe(norm('ابلی'));
		expect(norm('هم‌ریختی')).toBe('هم ریختی');
		expect(norm('۲-دور')).toBe('2-دور');
	});

	it('files a term under its first letter', () => {
		expect(indexKey('2-cycle', false)).toBe('cycle');
		expect(indexKey('Čech complex', false)[0]).toBe('c');
		expect(indexKey('∂∘∂ = 0', false)).toBe('');
		expect(indexKey('K-نظریه', true)[0]).toBe('ن');
		expect(indexKey('آبلی', true)[0]).toBe('ا');
		expect(indexKey('SnapPy', true)[0]).toBe('s');
	});
});
