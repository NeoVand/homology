// Two family trees of statements (Figure 0.8.3): what stands on what. The first one is the angle sum of a triangle, proved as in Euclid but with
// half-turns; the second is how this book tells a sphere from a torus. Every arrow is a real use in a real proof.
import { t } from '$lib/i18n';

export type Kind = 'axiom' | 'definition' | 'lemma' | 'proposition' | 'theorem' | 'corollary';
export interface Node {
	id: string;
	kind: Kind;
	/** where it stands in its row, 0 left, 1 right: chosen so that no line runs behind a box that it has nothing to do with */
	x: number;
	/** a few words, for the box */
	name: string;
	/** the whole statement; may contain \( \) math */
	says: string;
	/** what its proof, or its wording, uses, and how */
	on: string[];
	why: string;
	/** chapter where it is done properly */
	where?: string;
}
export interface Tree {
	id: 'angles' | 'torus';
	label: string;
	/** from the bottom to the top */
	rows: Node[][];
}

export const trees = (): Tree[] => [
	{
		id: 'angles',
		label: t('A triangle', 'یک مثلث'),
		rows: [
			[
				{ id: 'line', kind: 'axiom', x: 0.625, name: t('one line', 'یک خط'), says: t('Through two different points there is exactly one straight line.', 'از هر دو نقطهٔ متفاوت دقیقاً یک خطِ راست می‌گذرد.'), on: [], why: '' },
				{ id: 'motion', kind: 'axiom', x: 0.875, name: t('turning', 'چرخاندن'), says: t('You may shift, turn and flip a figure, and its lengths and angles stay the same.', 'می‌شود شکل را جابه‌جا کرد، چرخاند یا پشت‌ورو کرد، و طول‌ها و زاویه‌هایش همان می‌ماند.'), on: [], why: '' },
				{ id: 'fifth', kind: 'axiom', x: 0.125, name: t('one parallel', 'یک موازی'), says: t('Through a point beside a line there is exactly one line that never meets it. (The fifth postulate, in Playfair’s words.)', 'از نقطه‌ای که روی یک خط نیست دقیقاً یک خط می‌گذرد که هیچ‌وقت به آن نمی‌رسد. (اصلِ پنجم، به بیانِ پلی‌فر.)'), on: [], why: '' },
				{ id: 'parallel', kind: 'definition', x: 0.375, name: t('parallel', 'موازی'), says: t('Two lines in the plane are called parallel if they never meet.', 'به دو خطِ صفحه موازی می‌گوییم اگر هیچ‌وقت به هم نرسند.'), on: [], why: '' }
			],
			[
				{ id: 'lemA', kind: 'lemma', x: 0.5, name: t('equal, so parallel', 'برابر، پس موازی'), says: t('If a line crosses two others at the same slant, then these two are parallel.', 'اگر خطی دو خطِ دیگر را با یک کجی قطع کند، آن دو خط موازی‌اند.'), on: ['line', 'motion', 'parallel'], why: t('Turn the figure halfway round, about the middle between the two crossings. The two lines change places. So if they met on one side, they would meet on the other side too, and two different lines would share two points.', 'شکل را دورِ وسطِ دو تقاطع نیم‌دور بچرخانید. جای دو خط با هم عوض می‌شود. پس اگر یک طرف به هم می‌رسیدند، آن طرف هم می‌رسیدند، و دو خطِ متفاوت دو نقطهٔ مشترک پیدا می‌کردند.') },
				{ id: 'iso', kind: 'proposition', x: 0.875, name: t('equal sides', 'ضلع‌های برابر'), says: t('If two sides of a triangle are equally long, then the angles opposite them are equal.', 'اگر دو ضلعِ مثلثی برابر باشند، زاویه‌های روبه‌رویشان هم برابرند.'), on: ['motion'], why: t('Flip the triangle over. The two sides change places, and the triangle lies on itself.', 'مثلث را پشت‌ورو کنید. دو ضلع جایشان را عوض می‌کنند و مثلث درست روی خودش می‌افتد.') }
			],
			[
				{ id: 'lemB', kind: 'lemma', x: 0.27, name: t('parallel, so equal', 'موازی، پس برابر'), says: t('A line crosses two parallel lines at the same slant.', 'هر خطی دو خطِ موازی را با یک کجی قطع می‌کند.'), on: ['lemA', 'fifth'], why: t('Draw the line that has the same slant. By the lemma below, it is parallel. But there is only one parallel through that point, so it is the one we had.', 'خطی بکشید که همان کجی را داشته باشد. طبقِ لمِ پایینی موازی است. ولی از آن نقطه فقط یک موازی می‌گذرد، پس همان خطی است که داشتیم.') },
				{ id: 'straight', kind: 'definition', x: 0.6, name: t('straight angle', 'زاویهٔ نیم‌صفحه'), says: t('Half a turn is called \\(180°\\).', 'به نصفِ یک دور می‌گوییم \\(180°\\).'), on: [], why: '' }
			],
			[
				{ id: 'sum', kind: 'theorem', x: 0.42, name: t('angle sum', 'جمعِ زاویه‌ها'), says: t('The three angles of a triangle add up to \\(180°\\).', 'جمعِ سه زاویهٔ مثلث \\(180°\\) است.'), on: ['lemB', 'straight'], why: t('Draw the parallel to one side through the corner opposite. By the lemma, the two other angles turn up again there, left and right of the third one. Together they make half a turn.', 'از رأسِ روبه‌روی یک ضلع خطی موازیِ آن بکشید. طبقِ لم، دو زاویهٔ دیگر هم دوباره آنجا پیدا می‌شوند، دو طرفِ زاویهٔ سوم. هر سه با هم نیم‌دور می‌سازند.'), where: 'prelude/addresses' }
			],
			[
				{ id: 'four', kind: 'corollary', x: 0.27, name: t('four corners', 'چهار گوشه'), says: t('The four angles of a quadrilateral add up to \\(360°\\).', 'جمعِ چهار زاویهٔ چهارضلعی \\(360°\\) است.'), on: ['sum'], why: t('Cut it into two triangles.', 'آن را به دو مثلث ببُرید.') },
				{ id: 'sixty', kind: 'corollary', x: 0.875, name: t('sixty degrees', 'شصت درجه'), says: t('In a triangle with three equal sides, every angle is \\(60°\\).', 'در مثلثی که سه ضلعش برابرند هر زاویه \\(60°\\) است.'), on: ['sum', 'iso'], why: t('The three angles are equal, and together they are \\(180°\\).', 'سه زاویه با هم برابرند و روی هم \\(180°\\) می‌شوند.') }
			]
		]
	},
	{
		id: 'torus',
		label: t('A sphere and a torus', 'کره و چنبره'),
		rows: [
			[{ id: 'sets', kind: 'axiom', x: 0.5, name: t('rules for sets', 'قاعده‌های مجموعه‌ها'), says: t('The ground rules for sets: which collections there are, and what one may do with them. Nearly all of mathematics stands on them.', 'قاعده‌های پایه‌ایِ مجموعه‌ها: چه مجموعه‌هایی داریم و با آن‌ها چه‌کار می‌شود کرد. تقریباً همهٔ ریاضیات روی همین‌ها ایستاده است.'), on: [], why: '', where: 'foundations/sets-and-functions' }],
			[
				{ id: 'boundary', kind: 'definition', x: 0.45, name: t('boundary', 'مرز'), says: t('The boundary \\(\\partial\\) of a piece: its edge, with directions.', 'مرزِ یک تکه، \\(\\partial\\): لبه‌اش، همراه با جهت.'), on: ['sets'], why: t('A piece is a set of points, and \\(\\partial\\) is a rule between sets.', 'هر تکه یک مجموعه از نقطه‌هاست، و \\(\\partial\\) قاعده‌ای است که از یک مجموعه به مجموعهٔ دیگر می‌رود.'), where: 'homology/chains' },
				{ id: 'same', kind: 'definition', x: 0.83, name: t('same shape', 'هم‌شکل'), says: t('Two shapes are the same if one can be matched with the other, point by point, without tearing in either direction.', 'دو شکل یکی‌اند اگر بشود نقطه‌هایشان را یکی‌یکی با هم جفت کرد، بی‌آنکه در رفت یا برگشت چیزی پاره شود.'), on: ['sets'], why: t('A shape is a set of points, and so is a matching.', 'هر شکل مجموعه‌ای از نقطه‌هاست، و هر جفت کردنی هم یک مجموعه است.'), where: 'topology/spaces' }
			],
			[{ id: 'dd', kind: 'lemma', x: 0.16, name: t('no edge of an edge', 'لبهٔ لبه، هیچ'), says: t('The boundary of a boundary is nothing: \\(\\partial\\partial = 0\\).', 'مرزِ مرز هیچ است: \\(\\partial\\partial = 0\\).'), on: ['boundary'], why: t('Every corner is counted twice, once with plus and once with minus. For a triangle we read this proof at the end of the next chapter.', 'هر گوشه دو بار حساب می‌شود، یک بار با مثبت و یک بار با منفی. این اثبات را برای مثلث آخرِ فصلِ بعد می‌خوانیم.'), where: 'homology/chains' }],
			[{ id: 'homology', kind: 'definition', x: 0.45, name: t('homology', 'همولوژی'), says: t('\\(H_n(X) = \\ker\\partial_n/\\im\\partial_{n+1}\\): the cycles, counted as one when they differ by a boundary.', '\\(H_n(X) = \\ker\\partial_n/\\im\\partial_{n+1}\\): دورها، با این قرار که اگر فرقشان یک مرز باشد یکی حساب شوند.'), on: ['boundary', 'dd'], why: t('Even a definition can lean on a lemma. The line only makes sense if every boundary is a cycle, and that is what the lemma says.', 'تعریف هم ممکن است به یک لم تکیه کند. این خط فقط وقتی معنی دارد که هر مرزی خودش دور باشد، و لم همین را می‌گوید.'), where: 'homology/homology-groups' }],
			[
				{ id: 'inv', kind: 'theorem', x: 0.83, name: t('same homology', 'همولوژیِ یکسان'), says: t('Two shapes that are the same have the same homology.', 'شکل‌هایی که یکی باشند همولوژیِ یکسانی دارند.'), on: ['same', 'homology'], why: t('The matching carries cycles to cycles and boundaries to boundaries, there and back.', 'آن جفت کردن دورها را به دور می‌برد و مرزها را به مرز، هم در رفت و هم در برگشت.'), where: 'homology/invariance' },
				{ id: 's2', kind: 'proposition', x: 0.17, name: t('sphere: none', 'کره: هیچ'), says: t('On a sphere every closed walk is the edge of something: \\(H_1 = 0\\).', 'روی کره هر راهِ بسته‌ای لبهٔ چیزی است: \\(H_1 = 0\\).'), on: ['homology'], why: t('It is worked out from the definition.', 'مستقیم از روی تعریف حسابش می‌کنیم.'), where: 'homology/homology-groups' },
				{ id: 't2', kind: 'proposition', x: 0.5, name: t('torus: two', 'چنبره: دو'), says: t('On a torus two closed walks are left, and all the others are made of them: \\(H_1 \\cong \\Z^2\\).', 'روی چنبره دو راهِ بسته می‌ماند و بقیه از همین دو ساخته می‌شوند: \\(H_1 \\cong \\Z^2\\).'), on: ['homology'], why: t('It is worked out from the definition.', 'مستقیم از روی تعریف حسابش می‌کنیم.'), where: 'homology/homology-groups' }
			],
			[{ id: 'differ', kind: 'corollary', x: 0.5, name: t('not the same', 'یکی نیستند'), says: t('No bending and stretching turns a sphere into a torus.', 'کره را هر قدر خم کنیم و بکشیم چنبره نمی‌شود.'), on: ['inv', 's2', 't2'], why: t('If they were the same, their homology would be the same. It is not.', 'اگر یکی بودند، همولوژی‌شان هم یکی بود. نیست.'), where: 'homology/invariance' }]
		]
	}
];

/** everything that a statement stands on, down to the ground */
export function below(nodes: Node[], id: string): Set<string> {
	const out = new Set<string>();
	const go = (x: string) => nodes.find((n) => n.id === x)!.on.forEach((y) => !out.has(y) && (out.add(y), go(y)));
	go(id);
	return out;
}
/** everything that falls when a statement is taken away */
export const above = (nodes: Node[], id: string) => new Set(nodes.filter((n) => below(nodes, n.id).has(id)).map((n) => n.id));
