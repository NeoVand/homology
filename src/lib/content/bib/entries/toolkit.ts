// Works cited in 0.2 “Packing for the Journey”.
import type { Work } from '../index';

export const works: Work[] = [
	{
		key: 'rosen1831',
		authors: ['Muhammad ibn Musa al-Khwarizmi'],
		label: 'al-Khwarizmi, tr. Rosen',
		year: 1831,
		title: 'The Algebra of Mohammed ben Musa',
		venue: 'edited and translated by Frederic Rosen, Oriental Translation Fund, London',
		url: 'https://archive.org/details/algebraofmohamme00khuwuoft',
		free: true,
		kind: 'book'
	},
	{
		key: 'tabari28',
		authors: ['Muhammad ibn Jarir al-Tabari'],
		label: 'al-Tabari, tr. McAuliffe',
		year: 1995,
		title: 'The History of al-Tabari, volume 28: ʿAbbasid Authority Affirmed',
		venue: 'translated by Jane Dammen McAuliffe, State University of New York Press, Albany',
		url: 'https://archive.org/details/tabarivolume28',
		kind: 'book'
	},
	{
		key: 'euclid-elements',
		authors: ['Euclid'],
		label: 'Euclid, tr. Heath',
		year: 1908,
		title: 'The Thirteen Books of Euclid’s Elements, volume 2: Books III–IX',
		venue: 'translated by Thomas L. Heath, Cambridge University Press',
		url: 'https://catalog.hathitrust.org/Record/000540434',
		free: true,
		kind: 'book'
	},
	{
		key: 'hayes2006',
		authors: ['Brian Hayes'],
		year: 2006,
		title: 'Gauss’s Day of Reckoning',
		venue: 'American Scientist 94 (3), 200–205',
		url: 'https://www.americanscientist.org/node/4372',
		free: true,
		kind: 'paper'
	},
	{
		key: 'kasir1931',
		authors: ['Omar Khayyam'],
		label: 'Khayyam, tr. Kasir',
		year: 1931,
		title: 'The Algebra of Omar Khayyam',
		venue: 'translated by Daoud S. Kasir, Teachers College, Columbia University, New York',
		url: 'https://archive.org/details/bwb_S0-AYG-042',
		kind: 'book'
	},
	{
		key: 'fowler-robson1998',
		authors: ['David Fowler', 'Eleanor Robson'],
		year: 1998,
		title: 'Square root approximations in Old Babylonian mathematics: YBC 7289 in context',
		venue: 'Historia Mathematica 25 (4), 366–378',
		doi: '10.1006/hmat.1998.2209',
		kind: 'paper'
	},
	{
		key: 'mactutor-trigonometric',
		authors: ['J. J. O’Connor', 'E. F. Robertson'],
		label: 'O’Connor & Robertson',
		year: 1996,
		title: 'The trigonometric functions',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews',
		url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Trigonometric_functions/',
		free: true,
		kind: 'web'
	}
];
