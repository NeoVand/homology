// Works cited in 0.7 “How to Read Mathematics”, 0.8 “What the Text Says” and 0.9 “How a Proof Works”.
import type { Work } from '../index';

export const works: Work[] = [
	{
		key: 'aristotle-prior-analytics',
		authors: ['Aristotle'],
		year: 'c. 350 BC',
		title: 'Prior Analytics',
		venue: 'translated by A. J. Jenkinson',
		url: 'https://www.ellopos.net/elpenor/greek-texts/ancient-greece/aristotle/prior-analytics.asp?pg=41',
		free: true,
		kind: 'book'
	},
	{
		key: 'lean-rh2026',
		authors: ['Lean FRO', 'Mathlib Initiative'],
		label: 'Lean FRO & Mathlib Initiative',
		year: 2026,
		title: 'Lean verification of the Riemann Hypothesis',
		venue: 'joint statement, Lean community blog, 21 November 2026',
		url: 'https://leanprover-community.github.io/blog/posts/riemann-hypothesis/',
		free: true,
		kind: 'web'
	},
	{
		key: 'recorde1557',
		authors: ['Robert Recorde'],
		year: 1557,
		title: 'The Whetstone of Witte',
		venue: 'John Kyngstone, London',
		url: 'https://archive.org/details/TheWhetstoneOfWitte',
		free: true,
		kind: 'book'
	},
	{
		key: 'viete1591',
		authors: ['François Viète'],
		year: 1591,
		title: 'In artem analyticem isagoge',
		venue: 'Jamet Mettayer, Tours',
		url: 'https://archive.org/details/bub_gb_BWTyywN39KEC',
		free: true,
		kind: 'book'
	},
	{
		key: 'viete1646',
		authors: ['François Viète'],
		year: 1646,
		title: 'Opera mathematica',
		venue: 'edited by Frans van Schooten, Elzevir, Leiden',
		url: 'https://archive.org/details/bub_gb_25iHrtJpy9oC',
		free: true,
		kind: 'book'
	},
	{
		key: 'oconnor-robertson-viete',
		authors: ['John J. O’Connor', 'Edmund F. Robertson'],
		label: 'O’Connor & Robertson',
		year: 2000,
		title: 'François Viète',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews',
		url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Viete/',
		free: true,
		kind: 'web'
	},
	{
		key: 'descartes1637',
		authors: ['René Descartes'],
		year: 1637,
		title: 'La Géométrie',
		venue: 'appendix to the Discours de la méthode, Jan Maire, Leiden',
		url: 'https://www.gutenberg.org/ebooks/26400',
		free: true,
		kind: 'book'
	},
	{
		key: 'cajori1928',
		authors: ['Florian Cajori'],
		year: 1928,
		title: 'A History of Mathematical Notations, volume I',
		venue: 'Open Court, Chicago',
		url: 'https://archive.org/details/historyofmathema031756mbp',
		free: true,
		kind: 'book'
	},
	{
		key: 'miller-earliest',
		authors: ['Jeff Miller'],
		year: 2026,
		title: 'Earliest Uses of Various Mathematical Symbols, and Earliest Known Uses of Some of the Words of Mathematics',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews (accessed December 2026)',
		url: 'https://mathshistory.st-andrews.ac.uk/Miller/mathsym/',
		free: true,
		kind: 'web'
	},
	{
		key: 'oconnor-robertson-recorde',
		authors: ['John J. O’Connor', 'Edmund F. Robertson'],
		label: 'O’Connor & Robertson',
		year: 2002,
		title: 'Robert Recorde',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews',
		url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Recorde/',
		free: true,
		kind: 'web'
	},
	{
		key: 'hobbes1656',
		authors: ['Thomas Hobbes'],
		year: 1656,
		title: 'Six Lessons to the Professors of the Mathematics',
		venue: 'in The English Works of Thomas Hobbes, volume VII, edited by William Molesworth (Longman, 1845)',
		url: 'https://www.gutenberg.org/ebooks/78674',
		free: true,
		kind: 'book'
	},
	{
		key: 'cajori1890',
		authors: ['Florian Cajori'],
		year: 1890,
		title: 'The Teaching and History of Mathematics in the United States',
		venue: 'Bureau of Education, Washington',
		url: 'https://archive.org/details/teachinghistoryo00cajorich',
		free: true,
		kind: 'book'
	},
	{
		key: 'oconnor-robertson-bowditch',
		authors: ['John J. O’Connor', 'Edmund F. Robertson'],
		label: 'O’Connor & Robertson',
		year: 2000,
		title: 'Nathaniel Bowditch',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews',
		url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Bowditch/',
		free: true,
		kind: 'web'
	},
	{
		key: 'whitehead-russell1910',
		authors: ['Alfred North Whitehead', 'Bertrand Russell'],
		year: 1910,
		title: 'Principia Mathematica, volume I',
		venue: 'Cambridge University Press',
		kind: 'book'
	},
	{
		key: 'whitehead-russell1912',
		authors: ['Alfred North Whitehead', 'Bertrand Russell'],
		year: 1912,
		title: 'Principia Mathematica, volume II',
		venue: 'Cambridge University Press',
		kind: 'book'
	},
	{
		key: 'inglis-alcock2012',
		authors: ['Matthew Inglis', 'Lara Alcock'],
		year: 2012,
		title: 'Expert and novice approaches to reading mathematical proofs',
		venue: 'Journal for Research in Mathematics Education 43(4), 358–390',
		doi: '10.5951/jresematheduc.43.4.0358',
		kind: 'paper'
	},
	{
		key: 'lichtenberg1972',
		authors: ['Betty Plunkett Lichtenberg'],
		year: 1972,
		title: 'Zero is an even number',
		venue: 'The Arithmetic Teacher 19(7), 535–538',
		doi: '10.5951/AT.19.7.0535',
		kind: 'paper'
	},
	{
		key: 'goldbach1742',
		authors: ['Christian Goldbach', 'Leonhard Euler'],
		year: 1742,
		title: 'Letters of 7 and 30 June 1742',
		venue: 'nos. XLIII and XLIV in P.-H. Fuss (ed.), Correspondance mathématique et physique de quelques célèbres géomètres du XVIIIème siècle, volume I (St Petersburg, 1843)',
		url: 'http://eulerarchive.maa.org/correspondence/letters/OO0765.pdf',
		free: true,
		kind: 'letter'
	},
	{
		key: 'pontrjagin1931',
		authors: ['Lev Pontryagin'],
		year: 1931,
		title: 'Über den algebraischen Inhalt topologischer Dualitätssätze',
		venue: 'Mathematische Annalen 105, 165–205',
		doi: '10.1007/BF01455814',
		kind: 'paper'
	},
	{
		key: 'fermat1670',
		authors: ['Diophantus of Alexandria', 'Pierre de Fermat'],
		label: 'Diophantus, with Fermat’s notes',
		year: 1670,
		title: 'Arithmeticorum libri sex, et de numeris multangulis liber unus, cum observationibus D. P. de Fermat',
		venue: 'edited by Samuel de Fermat, Toulouse',
		url: 'https://archive.org/details/bub_gb_yx9VIgeaCEYC',
		free: true,
		kind: 'book'
	},
	{
		key: 'horizon1996',
		authors: ['Simon Singh', 'John Lynch'],
		year: 1996,
		title: 'Fermat’s Last Theorem',
		venue: 'a film in the BBC series Horizon; shown in the United States as The Proof (Nova, 1997), whose transcript is online',
		url: 'https://www.pbs.org/wgbh/nova/transcripts/2414proof.html',
		free: true,
		kind: 'video'
	},
	{
		key: 'oconnor-robertson-wiles',
		authors: ['John J. O’Connor', 'Edmund F. Robertson'],
		label: 'O’Connor & Robertson',
		year: 2023,
		title: 'Andrew John Wiles',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews',
		url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Wiles/',
		free: true,
		kind: 'web'
	},
	{
		key: 'hilbert1901',
		authors: ['David Hilbert'],
		year: 1901,
		title: 'Ueber Flächen von constanter Gaussscher Krümmung',
		venue: 'Transactions of the American Mathematical Society 2, 87–99',
		doi: '10.1090/S0002-9947-1901-1500557-5',
		free: true,
		kind: 'paper'
	},
	{
		key: 'dyson1920',
		authors: ['Frank W. Dyson', 'Arthur S. Eddington', 'Charles Davidson'],
		year: 1920,
		title: 'A determination of the deflection of light by the sun’s gravitational field, from observations made at the total eclipse of May 29, 1919',
		venue: 'Philosophical Transactions of the Royal Society A 220, 291–333',
		doi: '10.1098/rsta.1920.0009',
		free: true,
		kind: 'paper'
	},
	{
		key: 'euclid-elements-1',
		authors: ['Euclid'],
		year: 'c. 300 BC',
		title: 'Elements, Book I',
		venue: 'edited with commentary by David E. Joyce, Clark University',
		url: 'https://mathcs.clarku.edu/~djoyce/elements/bookI/bookI.html',
		free: true,
		kind: 'web'
	},
	{
		key: 'oconnor-robertson-noneuclidean',
		authors: ['John J. O’Connor', 'Edmund F. Robertson'],
		label: 'O’Connor & Robertson',
		year: 1996,
		title: 'Non-Euclidean geometry',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews',
		url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Non-Euclidean_geometry/',
		free: true,
		kind: 'web'
	},
	{
		key: 'lamb2014',
		authors: ['Evelyn Lamb'],
		year: 2014,
		title: 'Hyperbolic Quotes about Hyperbolic Geometry',
		venue: 'Scientific American, Roots of Unity, 12 February 2014',
		url: 'https://www.scientificamerican.com/blog/roots-of-unity/hyperbolic-quotes-about-hyperbolic-geometry/',
		free: true,
		kind: 'web'
	},
	{
		key: 'hamming1950',
		authors: ['Richard W. Hamming'],
		year: 1950,
		title: 'Error detecting and error correcting codes',
		venue: 'Bell System Technical Journal 29(2), 147–160',
		doi: '10.1002/j.1538-7305.1950.tb00463.x',
		kind: 'paper'
	},
	{
		key: 'hott2013',
		authors: ['The Univalent Foundations Program'],
		label: 'Univalent Foundations Program',
		year: 2013,
		title: 'Homotopy Type Theory: Univalent Foundations of Mathematics',
		venue: 'Institute for Advanced Study, Princeton',
		url: 'https://homotopytypetheory.org/book/',
		free: true,
		kind: 'book'
	},
	{
		key: 'miller-logic',
		authors: ['Jeff Miller'],
		year: 2026,
		title: 'Earliest Uses of Symbols of Set Theory and Logic',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews (accessed December 2026)',
		url: 'https://mathshistory.st-andrews.ac.uk/Miller/mathsym/set/',
		free: true,
		kind: 'web'
	},
	{
		key: 'khayyam1077',
		authors: ['Omar Khayyam'],
		year: 1077,
		title: 'Commentary on the difficulties in the postulates of Euclid',
		venue: 'described in the article on Khayyam in the Encyclopaedia Iranica',
		url: 'https://www.iranicaonline.org/?p=10914',
		free: true,
		kind: 'web'
	},
	{
		key: 'blumenthal1935',
		authors: ['Otto Blumenthal'],
		year: 1935,
		title: 'Lebensgeschichte',
		venue: 'in David Hilbert, Gesammelte Abhandlungen, volume 3, p. 403; quoted in the Internet Encyclopedia of Philosophy',
		url: 'https://iep.utm.edu/m-struct/',
		free: true,
		kind: 'web'
	},
	{
		key: 'russell1901',
		authors: ['Bertrand Russell'],
		year: 1901,
		title: 'Recent Work on the Principles of Mathematics',
		venue: 'International Monthly 4, pp. 83–101; reprinted in Mysticism and Logic',
		url: 'https://old.maa.org/press/periodicals/convergence/quotations-in-context-russell',
		free: true,
		kind: 'web'
	},
	{
		key: 'oconnor-robertson-khayyam',
		authors: ['John J. O’Connor', 'Edmund F. Robertson'],
		label: 'O’Connor & Robertson',
		year: 1999,
		title: 'Omar Khayyam',
		venue: 'MacTutor History of Mathematics Archive, University of St Andrews',
		url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Khayyam/',
		free: true,
		kind: 'web'
	}
];
