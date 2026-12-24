import { describe, expect, it } from 'vitest';
import { faDigits, isolateMath, langOfRoute } from './i18n';
import { editionPath } from './util/paths';

const show = (s: string) => isolateMath(s).replace(/\u2066/g, '⟦').replace(/\u2069/g, '⟧');

describe('the language helpers', () => {
	it('reads the language from the address', () => {
		expect(langOfRoute('/fa')).toBe('fa');
		expect(langOfRoute('/fa/(book)/homology/chains')).toBe('fa');
		expect(langOfRoute('/(book)/homology/chains')).toBe('en');
		expect(langOfRoute('/fables')).toBe('en');
		expect(langOfRoute(null)).toBe('en');
	});

	it('keeps sums of bare numbers in one left-to-right piece, and formulas with letters too', () => {
		expect(show('مثلث کم شد: −1 + 2 − 1 = 0، پس V − E + F عوض نشد.')).toBe('مثلث کم شد: ⟦−1 + 2 − 1 = 0⟧، پس ⟦V − E + F⟧ عوض نشد.');
		expect(show('حالا V − E + F = 2 − 1 = 1 است.')).toBe('حالا ⟦V − E + F = 2 − 1 = 1⟧ است.');
		expect(show('از سال 2007 تا 2010')).toBe('از سال 2007 تا 2010');
	});

	it('writes Persian digits', () => {
		expect(faDigits('2.10.3')).toBe('۲.۱۰.۳');
	});

	it('isolates formulas inside Persian sentences, and only those', () => {
		expect(show('همهٔ زوج‌های (a, b) در B')).toBe('همهٔ زوج‌های ⟦(a, b)⟧ در ⟦B⟧');
		expect(show('(δφ)(σ) = φ(∂σ): گرادیان')).toBe('⟦(δφ)(σ) = φ(∂σ)⟧: گرادیان');
		expect(show('یک k-سادک (همراه با ترتیب)')).toBe('یک ⟦k⟧-سادک (همراه با ترتیب)');
		expect(show('هر چه f به B می‌فرستد (حتی اگر)')).toBe('هر چه ⟦f⟧ به ⟦B⟧ می‌فرستد (حتی اگر)');
		expect(show('دو سر لوله (ضلع‌های a) به هم')).toBe('دو سر لوله (ضلع‌های ⟦a⟧) به هم');
		expect(show('(x عضوی از A است)')).toBe('(⟦x⟧ عضوی از ⟦A⟧ است)');
		expect(show('بازهٔ [0, x) نیم‌باز')).toBe('بازهٔ ⟦[0, x)⟧ نیم‌باز');
	});
});

describe('a page has the same path in both editions', () => {
	it('drops the language and the route groups', () => {
		expect(editionPath('/(book)/homology/chains')).toBe('/homology/chains/');
		expect(editionPath('/fa/(book)/homology/chains')).toBe('/homology/chains/');
		expect(editionPath('/fa/map')).toBe('/map/');
		expect(editionPath('/fa')).toBe('/');
		expect(editionPath('/')).toBe('/');
	});
});
