// Asking like a child, from “a sphere is not a torus” down to the rules for adding, and then to what lies under the floor (the end of the
// eighth film). Every step of the staircase has its real formula on its front; here are the formulas and what is said about them.
import { t } from '$lib/i18n';

export interface Step {
	/** the formula on the front of the step; the last one is the ground, which has none */
	tex?: string;
	/** what the child asks */
	ask?: string;
	kind: string;
	/** may contain \( \) math */
	says: string;
	where?: string;
}

export const steps = (): Step[] => [
	{
		tex: 'S^2\\;\\not\\simeq\\;T^2',
		kind: t('What we claim', 'ادعای ما'),
		says: t('A sphere is not a torus. However one bends and stretches it, it never becomes one.', 'کره چنبره نیست. هر قدر هم خمش کنیم و بکشیمش، چنبره نمی‌شود.')
	},
	{
		tex: 'H_1(S^2)=0\\,,\\qquad H_1(T^2)=\\mathbb{Z}^2',
		ask: t('Why isn’t a sphere a torus?', 'چرا کره چنبره نیست؟'),
		kind: t('Corollary', 'نتیجه'),
		says: t(
			'Because their homology is different. On a sphere every closed walk is the edge of a patch, and on a torus two of them are left over.',
			'چون همولوژی‌شان فرق دارد. روی کره هر راهِ بسته‌ای لبهٔ یک تکه است، ولی روی چنبره دو تا می‌ماند که لبهٔ هیچ تکه‌ای نیستند.'
		),
		where: 'homology/homology-groups'
	},
	{
		tex: 'X\\simeq Y\\;\\Longrightarrow\\;H_n(X)\\cong H_n(Y)',
		ask: t('And why is that enough?', 'خب چرا همین کافی است؟'),
		kind: t('Theorem', 'قضیه'),
		says: t(
			'Because shapes that can be bent into each other have the same homology. We read that from the other end: different homology, different shapes.',
			'چون شکل‌هایی که بشود یکی را خم کرد و از آن دیگری را ساخت همولوژیِ یکسانی دارند. این را از آن سر می‌خوانیم: اگر همولوژی فرق کند، شکل‌ها هم فرق دارند.'
		),
		where: 'homology/invariance'
	},
	{
		tex: 'f\\simeq g\\;\\Longrightarrow\\;f_*=g_*',
		ask: t('And why is it the same?', 'چرا همولوژی‌شان یکی است؟'),
		kind: t('Theorem', 'قضیه'),
		says: t(
			'Because one may bend a map as one likes, and it still does the same to the homology. So whoever goes over to the other shape and back again has lost nothing on the way.',
			'چون نگاشت را هر طور خم کنیم، کاری که با همولوژی می‌کند همان می‌ماند. پس اگر به شکلِ دیگر برویم و برگردیم، سرِ راه چیزی از همولوژی کم نمی‌شود.'
		),
		where: 'homology/invariance'
	},
	{
		tex: '\\partial P+P\\,\\partial\\;=\\;g_\\#-f_\\#',
		ask: t('And why does bending change nothing?', 'چرا با خم کردن چیزی عوض نمی‌شود؟'),
		kind: t('Lemma', 'لم'),
		says: t(
			'Because a walk that is bent sweeps over a patch. The old walk and the new one are together the edge of that patch, and edges of patches do not count.',
			'چون راه وقتی خم می‌شود از روی یک تکه می‌گذرد. راهِ قبلی و راهِ تازه با هم لبهٔ همان تکه‌اند، و لبهٔ تکه‌ها به حساب نمی‌آید.'
		),
		where: 'homology/invariance'
	},
	{
		tex: 'f_\\#\\,\\partial\\;=\\;\\partial f_\\#',
		ask: t('And why does a bent walk still come back to where it started?', 'راهِ خم‌شده چرا هنوز به جای اولش برمی‌گردد؟'),
		kind: t('Lemma', 'لم'),
		says: t(
			'Because the edges bend along. The edge of a patch turns into the edge of the bent patch: \\(f(\\partial c)=\\partial f(c)\\).',
			'چون لبه‌ها هم با شکل خم می‌شوند. لبهٔ هر تکه می‌شود لبهٔ همان تکه بعد از خم شدن: \\(f(\\partial c)=\\partial f(c)\\).'
		),
		where: 'homology/invariance'
	},
	{
		tex: 'H_n\\;=\\;\\ker\\partial_n\\,/\\,\\operatorname{im}\\partial_{n+1}',
		ask: t('And what is homology in the first place?', 'اصلاً همولوژی چیست؟'),
		kind: t('Definition', 'تعریف'),
		says: t(
			'All the walks that come back to where they started, and edges of patches do not count: \\(H_n=\\ker\\partial_n/\\im\\partial_{n+1}\\).',
			'همهٔ راه‌هایی که به جای اولشان برمی‌گردند، با این قرار که لبهٔ تکه‌ها به حساب نمی‌آید: \\(H_n=\\ker\\partial_n/\\im\\partial_{n+1}\\).'
		),
		where: 'homology/homology-groups'
	},
	{
		tex: '\\partial\\,\\partial\\;=\\;0',
		ask: t('And does the edge of a patch always come back?', 'از کجا معلوم که لبهٔ تکه همیشه برمی‌گردد؟'),
		kind: t('Lemma', 'لم'),
		says: t('It does, because the edge of an edge is nothing: \\(\\partial\\partial=0\\).', 'چون لبهٔ لبه هیچ است: \\(\\partial\\partial=0\\).'),
		where: 'homology/chains'
	},
	{
		tex: '\\partial[v_0,\\ldots,v_n]=\\sum_i(-1)^i\\,[v_0,\\ldots,\\widehat{v_i},\\ldots,v_n]',
		ask: t('And why is it nothing?', 'چرا هیچ است؟'),
		kind: t('Its proof', 'اثباتش'),
		says: t(
			'Because every corner is once the end of a side and once the beginning of the next one. One of each: \\(v-v=0\\).',
			'چون هر گوشه یک بار آخرِ یک ضلع است و یک بار اولِ ضلعِ بعدی. از هر کدام یکی: \\(v-v=0\\).'
		),
		where: 'homology/chains'
	},
	{
		tex: 'a+(-a)=0',
		ask: t('And why does that cancel out?', 'چرا این دو همدیگر را خنثی می‌کنند؟'),
		kind: t('Axioms', 'اصل‌ها'),
		says: t('Because there are rules for adding things up, and one of them says so: \\(v+(-v)=0\\).', 'چون برای جمع کردن قاعده‌هایی داریم، و یکی‌شان همین را می‌گوید: \\(v+(-v)=0\\).'),
		where: 'foundations/groups'
	},
	{
		tex: 'a+b=b+a\\,,\\qquad (a+b)+c=a+(b+c)',
		ask: t('And if other things stand between the two?', 'اگر چیزهای دیگری بینشان باشد چه؟'),
		kind: t('Axioms', 'اصل‌ها'),
		says: t(
			'Then one may move them out of the way. When we add, neither the order matters nor the brackets, and that is what the other two rules say.',
			'کنارشان می‌زنیم. در جمع نه ترتیب مهم است و نه پرانتزها، و دو قاعدهٔ دیگر همین را می‌گویند.'
		),
		where: 'foundations/groups'
	},
	{
		ask: t('And why those rules?', 'چرا این قاعده‌ها؟'),
		kind: t('The ground', 'زمین'),
		says: t(
			'This is the ground. Every bill, every clock and every bridge in the world has tested these rules, and they have always held.',
			'اینجا دیگر زمین است. هر صورت‌حساب و هر ساعت و هر پلی در دنیا این قاعده‌ها را امتحان کرده، و همیشه درست از آب درآمده‌اند.'
		),
		where: 'foundations/sets-and-functions'
	}
];

/** under the floor: the rules for counting (Peano), and under them the rules for sets (Zermelo and Fraenkel, with the axiom of choice) */
export const COUNTING = [
	'0\\in\\mathbb{N}\\,,\\qquad n\\in\\mathbb{N}\\Rightarrow n+1\\in\\mathbb{N}',
	'm+1=n+1\\Rightarrow m=n\\,,\\qquad n+1\\neq 0',
	'\\varphi(0)\\wedge\\forall n\\,(\\varphi(n)\\Rightarrow\\varphi(n+1))\\;\\Rightarrow\\;\\forall n\\;\\varphi(n)'
];
export const SETS = [
	'\\forall z\\,(z\\in x\\Leftrightarrow z\\in y)\\;\\Rightarrow\\;x=y',
	'\\exists z\\;(x\\in z\\wedge y\\in z)',
	'\\exists u\\;\\forall y\\in x\\;\\forall z\\in y\\;\\;z\\in u',
	'\\exists z\\;\\forall y\\;(y\\subseteq x\\Rightarrow y\\in z)',
	'\\exists y\\;\\forall z\\;(z\\in y\\Leftrightarrow z\\in x\\wedge\\varphi(z))',
	'\\exists x\\;(\\varnothing\\in x\\,\\wedge\\,\\forall y\\in x\\;\\;y\\cup\\{y\\}\\in x)',
	'\\forall y\\in x\\;\\exists!\\,z\\;\\varphi(y,z)\\;\\Rightarrow\\;\\exists w\\;\\forall y\\in x\\;\\exists z\\in w\\;\\varphi(y,z)',
	'x\\neq\\varnothing\\;\\Rightarrow\\;\\exists y\\in x\\;\\;y\\cap x=\\varnothing',
	'\\varnothing\\notin x\\;\\Rightarrow\\;\\exists f\\colon x\\to\\textstyle\\bigcup x\\;\\;\\forall y\\in x\\;\\;f(y)\\in y'
];
export const basement = (): Step[] => [
	{
		ask: t('Is that the bottom?', 'یعنی از این پایین‌تر نیست؟'),
		kind: t('Counting', 'شمردن'),
		says: t(
			'Under the rules for adding lie the rules for counting. There is a first number, and every number has a next one. And what is true for the first one, and passes from each number on to the next, is true for all of them.',
			'زیرِ قاعده‌های جمع، قاعده‌های شمردن است. یک عددِ اول داریم، و بعد از هر عددی عددِ دیگری می‌آید. و هر حرفی که دربارهٔ عددِ اول درست باشد و از هر عدد به عددِ بعدی هم برسد، دربارهٔ همهٔ عددها درست است.'
		),
		where: 'prelude/proofs'
	},
	{
		ask: t('And under that?', 'زیرِ آن‌ها چیست؟'),
		kind: t('Sets', 'مجموعه‌ها'),
		says: t(
			'Nine rules for sets, by Zermelo and Fraenkel. They are enough for nearly all of today’s mathematics, and you need not understand them yet. And under the sets there are people who are still digging.',
			'نُه قاعده برای مجموعه‌ها، از تسرملو و فرنکل. برای تقریباً همهٔ ریاضیاتِ امروز کافی‌اند، و لازم نیست الان سر دربیاورید. زیرِ مجموعه‌ها هم کسانی هستند که هنوز دارند می‌کَنند.'
		),
		where: 'foundations/sets-and-functions'
	}
];
