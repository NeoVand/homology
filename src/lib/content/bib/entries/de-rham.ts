// Works cited in §4.4 de Rham cohomology. DOIs checked against Crossref and urls opened, except for the works
// of 1952, 1980, 1999, 2001 and 2013, which were confirmed by web search.
import type { Work } from '../index';

export const works: Work[] = [
	{
		key: 'derham1931',
		authors: ['Georges de Rham'],
		label: 'de Rham',
		year: 1931,
		title: 'Sur l’analysis situs des variétés à n dimensions',
		venue: 'Journal de Mathématiques Pures et Appliquées, 9e série, 10, 115–200 (his thesis)',
		url: 'https://numdam.org/item/JMPA_1931_9_10__115_0/',
		free: true,
		kind: 'paper'
	},
	{
		key: 'derham1980',
		authors: ['Georges de Rham'],
		label: 'de Rham',
		year: 1980,
		title: 'Quelques souvenirs des années 1925–1950',
		venue: 'Cahiers du séminaire d’histoire des mathématiques 1, 19–36',
		url: 'https://www.numdam.org/item/CSHM_1980__1__19_0/',
		free: true,
		kind: 'paper'
	},
	{
		key: 'chatterji-ojanguren2013',
		authors: ['Srishti Chatterji', 'Manuel Ojanguren'],
		year: 2013,
		title: 'A glimpse of the de Rham era',
		venue: 'Notices of the International Congress of Chinese Mathematicians 1(2), 117–137',
		url: 'https://intlpress.com/site/pub/files/_fulltext/journals/iccm/2013/0001/0002/ICCM-2013-0001-0002-a014.pdf',
		free: true,
		kind: 'paper'
	},
	{
		key: 'samelson2001',
		authors: ['Hans Samelson'],
		year: 2001,
		title: 'Differential forms, the early days; or the stories of Deahna’s theorem and of Volterra’s theorem',
		venue: 'The American Mathematical Monthly 108(6), 522–530',
		url: 'https://www.jstor.org/stable/2695706',
		kind: 'paper'
	},
	{
		key: 'weil1952',
		authors: ['André Weil'],
		year: 1952,
		title: 'Sur les théorèmes de de Rham',
		venue: 'Commentarii Mathematici Helvetici 26, 119–145',
		doi: '10.1007/BF02564296',
		kind: 'paper'
	},
	{
		key: 'borel1999',
		authors: ['Armand Borel'],
		year: 1999,
		title: 'André Weil and algebraic topology',
		venue: 'Notices of the American Mathematical Society 46(4), 422–427',
		url: 'https://www.ams.org/notices/199904/borel.pdf',
		free: true,
		kind: 'paper'
	},
	{
		key: 'oconnor-robertson-derham',
		authors: ['John J. O’Connor', 'Edmund F. Robertson'],
		label: 'O’Connor & Robertson',
		year: 2015,
		title: 'Georges de Rham',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews (quotes R. Bott, Notices of the AMS 38 (1991), 114–115)',
		url: 'https://mathshistory.st-andrews.ac.uk/Biographies/De_Rham/',
		free: true,
		kind: 'web'
	},
	{
		key: 'ehrenberg-siday1949',
		authors: ['Werner Ehrenberg', 'Raymond E. Siday'],
		year: 1949,
		title: 'The refractive index in electron optics and the principles of dynamics',
		venue: 'Proceedings of the Physical Society B 62(1), 8–21',
		doi: '10.1088/0370-1301/62/1/303',
		kind: 'paper'
	},
	{
		key: 'tonomura1986',
		authors: ['Akira Tonomura', 'Nobuyuki Osakabe', 'Tsuyoshi Matsuda', 'Takeshi Kawasaki', 'Junji Endo', 'Shinichiro Yano', 'Hiroji Yamada'],
		year: 1986,
		title: 'Evidence for Aharonov–Bohm effect with magnetic field completely shielded from electron wave',
		venue: 'Physical Review Letters 56, 792–795',
		doi: '10.1103/PhysRevLett.56.792',
		kind: 'paper'
	},
	{
		key: 'oconnor-robertson-elie-cartan',
		authors: ['John J. O’Connor', 'Edmund F. Robertson'],
		label: 'O’Connor & Robertson',
		year: 2014,
		title: 'Élie Joseph Cartan',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews',
		url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Cartan/',
		free: true,
		kind: 'web'
	}
];
