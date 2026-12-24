import { describe, expect, it } from 'vitest';
import { faDigits, isolateMath, langOfRoute } from './i18n';

const show = (s: string) => isolateMath(s).replace(/\u2066/g, '⟦').replace(/\u2069/g, '⟧');

describe('the language helpers', () => {
	it('reads the language from the address', () => {
		expect(langOfRoute('/fa')).toBe('fa');
		expect(langOfRoute('/fa/(book)/homology/chains')).toBe('fa');
		expect(langOfRoute('/(book)/homology/chains')).toBe('en');
		expect(langOfRoute('/fables')).toBe('en');
		expect(langOfRoute(null)).toBe('en');
	});

	it('writes Persian digits', () => {
		expect(faDigits('2.10.3')).toBe('۲.۱۰.۳');
	});

	it('isolates formulas inside Persian sentences, and only those', () => {
		expect(show('همهٔ زوج‌های (a, b) در B')).toBe('همهٔ زوج‌های ⟦(a, b)⟧ در ⟦B⟧');
		expect(show('(δφ)(σ) = φ(∂σ): گرادیان')).toBe('⟦(δφ)(σ) = φ(∂σ)⟧: گرادیان');
		expect(show('یک k-سادک (همراه با ترتیب)')).toBe('یک ⟦k⟧-سادک (همراه با ترتیب)');
		expect(show('هر چه f به B می‌فرستد (حتی اگر)')).toBe('هر چه ⟦f⟧ به ⟦B⟧ می‌فرستد (حتی اگر)');
	});
});
