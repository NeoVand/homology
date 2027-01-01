import { describe, expect, it } from 'vitest';
import { films, filmsOf, posterOf } from './films';
import { chapterById } from './toc';

const pictures = Object.keys(import.meta.glob('/static/pictures/films/*.webp', { query: '?url' }));

describe('the films', () => {
	it('belong to chapters that exist, and have a picture', () => {
		for (const f of films) {
			expect(chapterById.has(f.chapter), f.num).toBe(true);
			expect(pictures, f.num).toContain('/static' + posterOf(f));
			expect(f.id).toMatch(/^[\w-]{11}$/);
		}
		expect(new Set(films.map((f) => f.id)).size).toBe(films.length);
	});
	it('stand in their order, two of them in the first chapter', () => {
		expect(filmsOf('prelude/shape-of-a-question').map((f) => f.num)).toEqual(['1', '1.1']);
	});
});
