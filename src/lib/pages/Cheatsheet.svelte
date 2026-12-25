<script lang="ts">
	import { isFa, num, t } from '$lib/i18n';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { ArrowRightIcon } from '$lib/icons';
	import Ornament from '$lib/components/layout/Ornament.svelte';
	import { chapterHref } from '$lib/util/paths';
	import { chapterById } from '$lib/content/toc';

	const chapter = (id: string) => chapterById.get(id)!;
</script>

{#snippet go(id: string, hash?: string)}
	<a class="go ui" href={chapterHref(id, hash)}>§{num(chapter(id).num)} {chapter(id).title}<Icon icon={ArrowRightIcon} size={14} stroke={1.8} /></a>
{/snippet}

<svelte:head>
	<title>{t('Cheat sheet · Homology & Cohomology', 'خلاصهٔ یک‌صفحه‌ای · همولوژی و کوهمولوژی')}</title>
	<meta name="description" content={t('The key definitions, theorems and computations of homology and cohomology on one page.', 'مهم‌ترین تعریف‌ها و قضیه‌ها و محاسبه‌های همولوژی و کوهمولوژی، همه در یک صفحه.')} />
</svelte:head>

<main class="wrap">
	<header class="head">
		<p class="eyebrow">{t('Reference', 'مرجع')}</p>
		<h1 class="gold-text">{t('The Whole Story on One Page', 'همهٔ داستان در یک صفحه')}</h1>
		<p class="sub">{t('The key definitions, theorems and computations of Parts III to V, in the order of the book, each with a link back to its chapter.', 'مهم‌ترین تعریف‌ها و قضیه‌ها و محاسبه‌های بخش‌های سوم تا پنجم، به ترتیبِ کتاب. از هر کدام می‌توانید به فصل خودش بروید.')}</p>
		<Ornament width={200} />
	</header>

	<div class="grid">
		<section class="card panel">
			<h2>{t('Chains and boundaries', 'زنجیرها و مرزها')}</h2>
			<p>{#if isFa()}\(k\)-سادکِ جهت‌دار را به شکل \([v_0,\dots,v_k]\) می‌نویسیم. \(k\)-زنجیر یعنی جمعِ صوریِ چند \(k\)-سادک با ضرایبی از \(G\):{:else}An oriented \(k\)-simplex is written \([v_0,\dots,v_k]\). A \(k\)-chain is a formal sum of \(k\)-simplices with coefficients in \(G\):{/if}</p>
			\[ C_k(K;G) = \Big\{ \textstyle\sum_i g_i \sigma_i \Big\}. \]
			<p>{#if isFa()}عملگر مرزی، و برابری‌ای که همه‌چیز روی آن بنا شده است:{:else}The boundary operator, and the identity everything rests on:{/if}</p>
			\[ \begin{gathered} \partial\,[v_0,\dots,v_k] = \sum_{i=0}^{k} (-1)^i\,[v_0,\dots,\hat v_i,\dots,v_k], \\[8pt] \partial\circ\partial = 0. \end{gathered} \]
			{@render go('homology/chains')}
		</section>

		<section class="card panel">
			<h2>{t('Homology', 'همولوژی')}</h2>
			<p>{#if isFa()}دور زنجیری است که مرز ندارد. مرز زنجیری است که خودش مرزِ چیزی با یک بُعدِ بیشتر است. همولوژی یعنی آنچه از دورها می‌ماند، وقتی مرزها را هیچ حساب کنیم:{:else}Cycles are the chains without a boundary; boundaries are the chains that bound something one dimension up. Homology is what is left of the cycles when boundaries count as nothing:{/if}</p>
			\[ \begin{aligned} Z_k &= \ker\partial_k, \\ B_k &= \im\partial_{k+1} \subseteq Z_k, \\ H_k &= Z_k / B_k. \end{aligned} \]
			<p>{#if isFa()}عددهای بتی (روی میدان \(\F\))؛ \(n_k\) تعداد \(k\)-سادک‌هاست:{:else}Betti numbers (over a field \(\F\)), where \(n_k\) is the number of \(k\)-simplices:{/if}</p>
			\[ \begin{aligned} b_k &= \dim H_k \\ &= n_k - \rank\partial_k - \rank\partial_{k+1}. \end{aligned} \]
			{@render go('homology/homology-groups')}
		</section>

		<section class="card panel">
			<h2>{t('Euler–Poincaré', 'اویلر–پوانکاره')}</h2>
			<p>{#if isFa()}تعداد سلول‌ها را یک‌درمیان با علامت مثبت و منفی جمع بزنید، یا عددهای بتی را؛ جواب یکی است:{:else}Add up the cells with alternating signs, or the Betti numbers with alternating signs: the result is the same.{/if}</p>
			\[ \chi(X) = \sum_k (-1)^k n_k = \sum_k (-1)^k b_k. \]
			<p>{#if isFa()}برای سطح‌های بسته: \(\chi(\Sigma_g) = 2 - 2g\) (جهت‌پذیر، از گونهٔ \(g\))، و برای جمع همبندِ \(k\) صفحهٔ تصویری \(\chi = 2 - k\).{:else}For closed surfaces: \(\chi(\Sigma_g) = 2 - 2g\) (orientable, genus \(g\)); \(\chi = 2 - k\) for a connected sum of \(k\) projective planes.{/if}</p>
			{@render go('homology/homology-groups', 'euler-poincare')}
		</section>

		<section class="card panel">
			<h2>{t('Torsion', 'تاب')}</h2>
			<p>{#if isFa()}هر گروه آبلیِ متناهی‌مولد همین شکل را دارد و هر \(d_i\) عددِ بعدی را عاد می‌کند:{:else}Every finitely generated abelian group has this form, each \(d_i\) dividing the next:{/if}</p>
			\[ \begin{gathered} \Z^{r} \oplus \Z/d_1 \oplus \cdots \oplus \Z/d_m, \\ d_1 \mid d_2 \mid \cdots \mid d_m . \end{gathered} \]
			<p>{#if isFa()}در \(H_k\)، رتبهٔ قسمتِ آزاد، یعنی \(r\)، از رتبهٔ ماتریس‌های مرزی درمی‌آید و تابِ \(\Z/d_i\) از فرم نرمال اسمیتِ \(\partial_{k+1}\) (از درایه‌های قطریِ \(d_i > 1\)).{:else}In \(H_k\), the rank \(r\) of the free part comes from the ranks of the boundary matrices, and the torsion \(\Z/d_i\) from the Smith normal form of \(\partial_{k+1}\) (its diagonal entries \(d_i > 1\)).{/if}</p>
			{@render go('homology/computing')}
		</section>

		<section class="card panel">
			<h2>{t('Invariance and functoriality', 'ناوردایی و تابعگونی بودن')}</h2>
			<p>{#if isFa()}هر نگاشت پیوستهٔ \(f\colon X\to Y\) هم‌ریختیِ \(f_*\colon H_k(X)\to H_k(Y)\) را القا می‌کند، و داریم{:else}A continuous map \(f\colon X\to Y\) induces a homomorphism \(f_*\colon H_k(X)\to H_k(Y)\), and{/if}</p>
			\[ \begin{gathered} (g\circ f)_* = g_*\circ f_*, \qquad (\id_X)_* = \id, \\ f\simeq g \;\Rightarrow\; f_* = g_*. \end{gathered} \]
			<p>{#if isFa()}پس فضاهای هم‌ارز هموتوپی همولوژیِ یک‌ریخت دارند. از همین‌ها قضیهٔ نقطهٔ ثابت براوئر، قضیهٔ توپ مودار و ناورداییِ بُعد نتیجه می‌شود.{:else}So homotopy-equivalent spaces have isomorphic homology. Among the consequences: Brouwer’s fixed point theorem, the hairy ball theorem, invariance of dimension.{/if}</p>
			{@render go('homology/invariance')}
		</section>

		<section class="card panel">
			<h2>{t('Exact sequences', 'دنباله‌های دقیق')}</h2>
			<p>{#if isFa()}دنباله وقتی دقیق است که نگارهٔ هر نگاشت همان هستهٔ نگاشتِ بعدی باشد. دنبالهٔ مایر–ویتوریس، وقتی \(X = U\cup V\) و \(U\) و \(V\) بازند:{:else}In an exact sequence the image of every map is exactly the kernel of the next. Mayer–Vietoris, for \(X = U\cup V\) with \(U, V\) open:{/if}</p>
			\[ \begin{aligned} \cdots &\to H_k(U\cap V) \to H_k(U)\oplus H_k(V) \\ &\to H_k(X) \xrightarrow{\;\partial_*\;} H_{k-1}(U\cap V) \to \cdots \end{aligned} \]
			<p>{#if isFa()}اگر همولوژیِ تکه‌ها و همولوژیِ اشتراکشان را بدانید، برای رسیدن به همولوژیِ \(X\) چیزِ زیادی نمانده است.{:else}Know the homology of the pieces and of their overlap, and the sequence all but gives you that of \(X\).{/if}</p>
			{@render go('homology/exact-sequences')}
		</section>

		<section class="card panel">
			<h2>{t('Knots', 'گره‌ها')}</h2>
			<p>{#if isFa()}برای هر گرهِ \(K\)، از دنبالهٔ مایر–ویتوریس به دست می‌آید که \(H_1(S^3\setminus K)\cong\Z\) و مولدش نصف‌النهارِ \(\mu\) است. این گروه از هر حلقه فقط یک چیز را می‌بیند، عدد پیوندی‌اش با \(K\):{:else}For every knot \(K\), Mayer–Vietoris gives \(H_1(S^3\setminus K)\cong\Z\), generated by the meridian \(\mu\). All that this group sees of a loop is its linking number with \(K\):{/if}</p>
			\[ [\gamma] = \operatorname{lk}(\gamma, K)\,[\mu]. \]
			<p>{#if isFa()}ناورداهای ظریف‌تر: چندجمله‌ای الکساندر، از روی ماتریس زایفرتِ \(V\)؛ چندجمله‌ای جونز، از روی کروشهٔ کافمنِ نمودارِ \(D\)؛ و همولوژی خووانوف، که مشخصهٔ اویلرِ مدرجش (با یک ضریب) همان چندجمله‌ای جونز است:{:else}Finer invariants: the Alexander polynomial, from a Seifert matrix \(V\); the Jones polynomial, from the Kauffman bracket of a diagram \(D\); and Khovanov homology, whose graded Euler characteristic is the Jones polynomial (up to a factor):{/if}</p>
			\[ \begin{gathered} \Delta_K(t) \doteq \det\big(V - tV^{\mathsf T}\big), \\[4pt] V_K(t) = \bigl(-A^3\bigr)^{-w(D)}\langle D\rangle, \quad A = t^{-1/4}, \\[4pt] \textstyle\sum_{i,j}(-1)^i q^j \dim \mathit{Kh}^{i,j}(K) = (q+q^{-1})\,V_K(q^2). \end{gathered} \]
			{@render go('homology/knots')}
		</section>

		<section class="card panel">
			<h2>{t('Persistence', 'پایایی')}</h2>
			<p>{#if isFa()}دورِ هر نقطه از ابرِ \(P\) یک گوی بگذارید و شعاعِ \(r\) را کم‌کم زیاد کنید. همبافت چِک عصبِ این گوی‌هاست و همولوژی‌اش همان همولوژیِ اجتماعشان، \(U_r\)، است. برای همبافت ویتوریس–ریپس کافی است گوی‌ها دوبه‌دو به هم بخورند:{:else}Grow balls of radius \(r\) around the points of a cloud \(P\). The Čech complex is their nerve and has the homology of their union \(U_r\); the Vietoris–Rips complex only asks the balls to meet in pairs:{/if}</p>
			\[ \check C_r(P) \subseteq \mathrm{VR}_r(P) \subseteq \check C_{\sqrt2\,r}(P). \]
			<p>{#if isFa()}با زیاد شدنِ \(r\)، هر رده در یک \(b\) متولد می‌شود و در یک \(d\) می‌میرد؛ بازه‌های \([b, d)\) روی هم بارکد را می‌سازند. پایداری: اگر هر نقطه حداکثر به اندازهٔ \(\delta\) تکان بخورد، نمودارها هم بیشتر از \(\delta\) تکان نمی‌خورند:{:else}As \(r\) grows, each class is born at some \(b\) and dies at some \(d\); the intervals \([b, d)\) form the barcode. Stability: if every point moves by at most \(\delta\), so do the diagrams:{/if}</p>
			\[ d_B\big(\mathcal D_k(P), \mathcal D_k(P')\big) \le \delta. \]
			{@render go('homology/persistence')}
		</section>

		<section class="card panel">
			<h2>{t('Cohomology', 'کوهمولوژی')}</h2>
			<p>{#if isFa()}هم‌زنجیرها زنجیرها را اندازه می‌گیرند، و عملگر هم‌مرزی ترانهادهٔ عملگر مرزی است:{:else}Cochains measure chains, and the coboundary is the transpose of the boundary:{/if}</p>
			\[ \begin{gathered} C^k(K;G) = \Hom(C_k(K), G), \\ (\delta\varphi)(\sigma) = \varphi(\partial\sigma), \qquad \delta\circ\delta = 0, \\[2pt] H^k = \ker\delta^k \big/ \im\delta^{k-1}. \end{gathered} \]
			<p>{#if isFa()}این بار جهت برعکس می‌شود: از \(f\colon X\to Y\) نگاشتِ پس‌کشیِ \(f^*\colon H^k(Y)\to H^k(X)\) به دست می‌آید.{:else}Maps now go backwards, pulling classes back: \(f\colon X\to Y\) gives \(f^*\colon H^k(Y)\to H^k(X)\).{/if}</p>
			{@render go('cohomology/cohomology-groups')}
		</section>

		<section class="card panel">
			<h2>{t('Universal coefficients', 'ضرایب جهانی')}</h2>
			<p>{#if isFa()}گروه‌های همولوژی را که داشته باشیم، گروه‌های کوهمولوژی هم معلوم‌اند؛ فقط تاب یک درجه بالا می‌رود:{:else}The homology groups determine the cohomology groups, but torsion moves up one degree:{/if}</p>
			\[ \begin{aligned} H^k(X;\Z) &\cong \Hom\big(H_k(X),\Z\big) \\ &\quad \oplus\, \Ext\big(H_{k-1}(X),\Z\big). \end{aligned} \]
			<p>{#if isFa()}مثلاً \({H_1(\RP^2) = \Z/2}\) و \({H_2(\RP^2) = 0}\) است، ولی \({H^2(\RP^2;\Z) = \Z/2}\).{:else}Example: \({H_1(\RP^2) = \Z/2}\) and \({H_2(\RP^2) = 0}\), yet \({H^2(\RP^2;\Z) = \Z/2}\).{/if}</p>
			{@render go('cohomology/cohomology-groups', 'universal-coefficients')}
		</section>

		<section class="card panel">
			<h2>{t('de Rham and Stokes', 'دِرام و استوکس')}</h2>
			{#if isFa()}
				\[ \begin{gathered} \int_{\partial M}\omega = \int_M d\omega, \qquad d\circ d = 0, \\[6pt] \begin{aligned} H^k_{\dR}(M) &= \frac{\{\text{$k$-فرم‌های بسته}\}}{\{\text{$k$-فرم‌های دقیق}\}} \\[2pt] &\cong H^k(M;\R). \end{aligned} \end{gathered} \]
			{:else}
				\[ \begin{gathered} \int_{\partial M}\omega = \int_M d\omega, \qquad d\circ d = 0, \\[6pt] \begin{aligned} H^k_{\dR}(M) &= \frac{\{\text{closed } k\text{-forms}\}}{\{\text{exact } k\text{-forms}\}} \\[2pt] &\cong H^k(M;\R). \end{aligned} \end{gathered} \]
			{/if}
			<p>{#if isFa()}روی صفحهٔ سوراخ‌دار، \(d\theta = (-y\,dx + x\,dy)/(x^2+y^2)\) بسته است ولی دقیق نیست: \(\oint_\gamma d\theta = 2\pi\, w(\gamma)\)، که \(w(\gamma)\) عدد پیچشِ \(\gamma\) است.{:else}On the punctured plane, \(d\theta = (-y\,dx + x\,dy)/(x^2+y^2)\) is closed but not exact: \(\oint_\gamma d\theta = {2\pi\cdot(\text{winding number of }\gamma)}\).{/if}</p>
			{@render go('cohomology/de-rham')}
		</section>

		<section class="card panel">
			<h2>{t('Cup product', 'ضرب کاپ')}</h2>
			\[ \begin{aligned} (\alpha\smile\beta)(\sigma) &= \alpha\big(\sigma|_{[v_0,\dots,v_p]}\big) \\ &\quad \cdot \beta\big(\sigma|_{[v_p,\dots,v_{p+q}]}\big), \\[4pt] \alpha\smile\beta &= (-1)^{pq}\,\beta\smile\alpha. \end{aligned} \]
			<p>{#if isFa()}گروه‌های چنبرهٔ \(T^2\) و جمع گوه‌ایِ \(S^1\vee S^1\vee S^2\) یکی است، ولی ضرب از هم تشخیصشان می‌دهد. اگر \(\alpha\) و \(\beta\) مولدهای \(H^1\) باشند، روی \(T^2\) حاصلِ \(\alpha\smile\beta\) مولدِ \(H^2\) است و روی جمع گوه‌ای \(0\).{:else}The torus \(T^2\) and the wedge \(S^1\vee S^1\vee S^2\) have the same groups, but the product tells them apart. If \(\alpha\) and \(\beta\) generate \(H^1\), then \(\alpha\smile\beta\) generates \(H^2\) on the torus but is \(0\) on the wedge.{/if}</p>
			{@render go('cohomology/cup-product')}
		</section>

		<section class="card panel">
			<h2>{t('Poincaré duality', 'دوگانی پوانکاره')}</h2>
			<p>{#if isFa()}برای هر \(n\)-خمینهٔ بسته و جهت‌دارِ \(M\):{:else}For a closed, oriented \(n\)-manifold \(M\):{/if}</p>
			\[ \begin{gathered} H^k(M;\Z) \;\cong\; H_{n-k}(M;\Z), \\ b_k = b_{n-k}. \end{gathered} \]
			<p>{#if isFa()}با ضرایب \(\Z/2\) همین حکم برای هر خمینهٔ بسته‌ای درست است، چه جهت‌پذیر باشد چه نباشد.{:else}With \(\Z/2\) coefficients it holds for every closed manifold, orientable or not.{/if}</p>
			{@render go('cohomology/poincare-duality')}
		</section>

		<section class="card panel">
			<h2>{t('Sheaves and Čech cohomology', 'بافه‌ها و کوهمولوژی چِک')}</h2>
			<p>{#if isFa()}\(X\) را با خانوادهٔ \(\mathcal U\) از مجموعه‌های باز بپوشانید و کوهمولوژی را روی هم‌پوشانی‌ها حساب کنید. اگر پوشش خوب باشد، عصبش با \(X\) هم‌ارز هموتوپی است، پس{:else}Cover \(X\) with a family \(\mathcal U\) of open sets and do cohomology on the overlaps. For a good cover the nerve has the homotopy type of \(X\), so{/if}</p>
			\[ \check H^p(\mathcal U; G) \cong H^p(X; G). \]
			<p>{#if isFa()}وقتی \(F\) بافه‌ای از داده‌های موضعی باشد، \(\check H^0 = F(X)\) از مقطع‌های سراسری تشکیل می‌شود: جواب‌های موضعی‌ای که روی هم‌پوشانی‌ها با هم جورند. \(\check H^1\) هم اندازه می‌گیرد که چه چیزی نمی‌گذارد جواب‌های موضعی به هم بچسبند.{:else}For a sheaf \(F\) of local data, \(\check H^0 = F(X)\) consists of the global sections: local solutions that agree on the overlaps. \(\check H^1\) measures what keeps local solutions from gluing together.{/if}</p>
			{@render go('cohomology/sheaves')}
		</section>

		<section class="card panel">
			<h2>{t('Gauss–Bonnet', 'گاوس–بونه')}</h2>
			<p>{#if isFa()}سطح بسته را هر جور که دوست دارید خم کنید؛ انحنای کلش فقط به توپولوژی‌اش بستگی دارد:{:else}Bend a closed surface as you like: its total curvature depends only on its topology.{/if}</p>
			\[ \int_M K\, dA = 2\pi\,\chi(M). \]
			<p>{#if isFa()}برای کره \(4\pi\) و برای چنبره \(0\) می‌شود. قضیهٔ توپ مودار: هر میدان برداریِ مماس روی کره بالاخره جایی صفر می‌شود، چون \(\chi(S^2) = 2 \neq 0\) است.{:else}Sphere: \(4\pi\). Torus: \(0\). The hairy ball theorem: every tangent vector field on the sphere vanishes somewhere, because \(\chi(S^2) = 2 \neq 0\).{/if}</p>
			{@render go('cohomology/characteristic-classes')}
		</section>

		<section class="card panel">
			<h2>{t('Categories and functors', 'رسته‌ها و تابعگون‌ها')}</h2>
			<p>{#if isFa()}تابعگونِ \(F\colon\mathcal C\to\mathcal D\) هر شیء را به یک شیء و هر پیکان را به یک پیکان می‌برد و همانی‌ها و ترکیب را به هم نمی‌زند؛ همولوژی، یعنی \(H_n\colon\Top\to\Ab\)، یکی از همین‌هاست. تبدیل طبیعیِ \(\eta\colon F\Rightarrow G\) برای هر شیء یک مؤلفهٔ \(\eta_X\colon F(X)\to G(X)\) دارد، طوری که{:else}A functor \(F\colon\mathcal C\to\mathcal D\) sends objects to objects and arrows to arrows, and respects identities and composition; homology \(H_n\colon\Top\to\Ab\) is one. A natural transformation \(\eta\colon F\Rightarrow G\) has one component \(\eta_X\colon F(X)\to G(X)\) for each object, with{/if}</p>
			\[ G(f)\circ\eta_X = \eta_Y\circ F(f) \]
			<p>{#if isFa()}برای هر پیکانِ \(f\colon X\to Y\)؛ یعنی در مربعِ طبیعی بودن از هر دو راه که بروید به یک جا می‌رسید.{:else}for every arrow \(f\colon X\to Y\): both ways round the naturality square agree.{/if}</p>
			{@render go('big-picture/categories')}
		</section>

		<section class="card panel">
			<h2>{t('The axioms', 'اصل‌های موضوع')}</h2>
			<p>{#if isFa()}به گفتهٔ آیلنبرگ و استینرود، نظریهٔ همولوژی تابعگونی است روی زوج‌ها، همراه با هم‌ریختی‌های رابطِ \(\partial\)، که پنج اصل را رعایت کند: هموتوپی، دقیق بودن، برش، بُعد و جمع‌پذیری. کافی است گروهِ یک نقطه را هم بدانیم تا نظریه روی همبافت‌های متناهی کاملاً مشخص شود. با \(H_0(\mathrm{pt}) = \Z\) داریم{:else}Eilenberg and Steenrod: a homology theory is a functor on pairs with connecting maps \(\partial\) that satisfies five axioms: homotopy, exactness, excision, dimension and additivity. Once the group of a point is given, they determine the theory on finite complexes. With \(H_0(\mathrm{pt}) = \Z\),{/if}</p>
			{#if isFa()}
				\[ H_n(S^k) \cong \begin{cases} \Z & n \in \{0, k\}, \\ 0 & n \notin \{0, k\} \end{cases} \quad (k \ge 1). \]
			{:else}
				\[ H_n(S^k) \cong \begin{cases} \Z & n = 0 \text{ or } n = k, \\ 0 & \text{otherwise} \end{cases} \quad (k \ge 1). \]
			{/if}
			<p>{#if isFa()}اصل بُعد را که کنار بگذارید، به نظریه‌های تعمیم‌یافته می‌رسید، مثل بوردیسم و K-نظریه.{:else}Drop the dimension axiom and you get the generalized theories, such as bordism and K-theory.{/if}</p>
			{@render go('big-picture/homological-algebra')}
		</section>

		<section class="card panel">
			<h2>{t('Hodge decomposition', 'تجزیهٔ هاج')}</h2>
			<p>{#if isFa()}هر جریانِ \(f\) روی یال‌های یک همبافت سه قسمت دارد که دوبه‌دو بر هم عمودند: گرادیان، کرل و همساز:{:else}Every flow \(f\) on the edges of a complex splits into three mutually perpendicular parts, a gradient, a curl and a harmonic one:{/if}</p>
			\[ \begin{gathered} f = \delta_0 s + \delta_1^{\mathsf T}\varphi + h, \\[4pt] \|f\|^2 = \|\delta_0 s\|^2 + \|\delta_1^{\mathsf T}\varphi\|^2 + \|h\|^2. \end{gathered} \]
			<p>{#if isFa()}در هر رده از \(H^1(K;\R)\) دقیقاً یک جریان همساز هست، پس جریان‌های همساز فضایی با بُعد \(b_1\) می‌سازند. برای فرم‌ها روی خمینهٔ بسته هم همین‌طور است: \(\Omega^k = d\,\Omega^{k-1}\oplus d^*\Omega^{k+1}\oplus\mathcal H^k\) و \(\dim\mathcal H^k = b_k\).{:else}Each class of \(H^1(K;\R)\) contains exactly one harmonic flow, so the harmonic flows form a space of dimension \(b_1\). The same holds for forms on a closed manifold: \(\Omega^k = d\,\Omega^{k-1}\oplus d^*\Omega^{k+1}\oplus\mathcal H^k\) with \(\dim\mathcal H^k = b_k\).{/if}</p>
			{@render go('big-picture/horizons')}
		</section>
	</div>

	<section class="table-card panel">
		<h2>{t('Homology of some famous spaces (integer coefficients)', 'همولوژیِ چند فضای معروف (با ضرایب صحیح)')}</h2>
		<div class="table-wrap">
			<table>
				<thead>
					<tr><th>{t('Space', 'فضا')}</th><th>\(H_0\)</th><th>\(H_1\)</th><th>\(H_2\)</th><th>{t('higher', 'درجه‌های بالاتر')}</th><th>\(\chi\)</th></tr>
				</thead>
				<tbody>
					<tr><td>{#if isFa()}نقطه{:else}point{/if}</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td><td>\(1\)</td></tr>
					<tr><td>{#if isFa()}دایرهٔ \(S^1\){:else}circle \(S^1\){/if}</td><td>\(\Z\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td></tr>
					<tr><td>{#if isFa()}جمع گوه‌ایِ \(n\) دایره{:else}wedge of \(n\) circles{/if}</td><td>\(\Z\)</td><td>\(\Z^n\)</td><td>\(0\)</td><td>\(0\)</td><td>\(1-n\)</td></tr>
					<tr><td>{#if isFa()}کرهٔ \(S^2\){:else}sphere \(S^2\){/if}</td><td>\(\Z\)</td><td>\(0\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(2\)</td></tr>
					<tr><td>{#if isFa()}کرهٔ \(S^n\)، \(n\ge 1\){:else}sphere \(S^n\), \(n\ge 1\){/if}</td><td>\(\Z\)</td><td colspan="3">{#if isFa()}در درجهٔ \(n\) گروهِ \(\Z\)، در بقیه \(0\){:else}\(\Z\) in degree \(n\), \(0\) otherwise{/if}</td><td>\(1+(-1)^n\)</td></tr>
					<tr><td>{#if isFa()}چنبرهٔ \(T^2\){:else}torus \(T^2\){/if}</td><td>\(\Z\)</td><td>\(\Z^2\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td></tr>
					<tr><td>{#if isFa()}سطح \(\Sigma_g\) از گونهٔ \(g\){:else}genus-\(g\) surface \(\Sigma_g\){/if}</td><td>\(\Z\)</td><td>\(\Z^{2g}\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(2-2g\)</td></tr>
					<tr><td>{#if isFa()}بطری کلاین \(K\){:else}Klein bottle \(K\){/if}</td><td>\(\Z\)</td><td>\(\Z\oplus\Z/2\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td></tr>
					<tr><td>{#if isFa()}صفحهٔ تصویری \(\RP^2\){:else}projective plane \(\RP^2\){/if}</td><td>\(\Z\)</td><td>\(\Z/2\)</td><td>\(0\)</td><td>\(0\)</td><td>\(1\)</td></tr>
					<tr><td>{#if isFa()}نوار موبیوس{:else}Möbius band{/if}</td><td>\(\Z\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td></tr>
					<tr><td>{#if isFa()}\(n\)-چنبرهٔ \(T^n\){:else}\(n\)-torus \(T^n\){/if}</td><td>\(\Z\)</td><td>\(\Z^n\)</td><td>\(\Z^{\binom n2}\)</td><td>\(H_k = \Z^{\binom nk}\)</td><td>\(0\)</td></tr>
					<tr><td>\(\CP^n\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(\Z\)</td><td>{#if isFa()}در درجه‌های زوج تا \(2n\) گروهِ \(\Z\){:else}\(\Z\) in even degrees, up to \(2n\){/if}</td><td>\(n+1\)</td></tr>
				</tbody>
			</table>
		</div>
		<p class="note">
			{#if isFa()}
				با ضرایب \(\Z/2\) عددهای بتیِ بطری کلاین \(1, 2, 1\) است، مثل چنبره، و عددهای بتیِ \(\RP^2\) برابر \(1, 1, 1\)؛
				پشت این عینک \(\Z/2\) و \(\Z\) مثل هم‌اند. با ضرایب \(\Q\) همین عددها می‌شوند \(1, 1, 0\) و \(1, 0, 0\)، چون آنجا
				تاب اصلاً دیده نمی‌شود. ضرایب صحیح هر دو را نشان می‌دهند.
			{:else}
				With \(\Z/2\) coefficients the Klein bottle has Betti numbers \(1, 2, 1\), the same as the torus, and
				\(\RP^2\) has \(1, 1, 1\): through this lens \(\Z/2\) and \(\Z\) look alike. With \(\Q\) coefficients the numbers are
				\(1, 1, 0\) and \(1, 0, 0\): the torsion disappears. Integer coefficients show both.
			{/if}
		</p>
	</section>
</main>

<style>
	.wrap {
		max-width: 76rem;
		margin: 0 auto;
		padding: 0 1.25rem 5rem;
	}
	.head {
		text-align: center;
		padding: 3.5rem 0 1.5rem;
	}
	.head h1 {
		font-family: var(--font-display);
		font-size: clamp(2rem, 1.3rem + 2.8vw, 3.2rem);
		letter-spacing: 0.04em;
		margin: 0.6rem 0;
	}
	.sub {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 1.25rem;
		color: var(--ink-dim);
		max-width: 42rem;
		margin: 0 auto 1.4rem;
	}
	.head :global(.ornament) {
		margin: 0 auto;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
		gap: 1.1rem;
		margin-top: 2rem;
	}
	.card {
		padding: 1.2rem 1.3rem 1rem;
		display: flex;
		flex-direction: column;
		font-size: 0.98rem;
	}
	.card h2,
	.table-card h2 {
		font-family: var(--font-display);
		font-size: 1.15rem;
		letter-spacing: 0.06em;
		color: var(--gold-bright);
		margin: 0 0 0.6rem;
	}
	.card p {
		margin: 0 0 0.6rem;
		color: var(--ink);
		line-height: 1.6;
	}
	/* reference cards are narrow: formulas are set a touch smaller and stacked */
	.card :global(.math-block) {
		--math-scale: 1.04;
		margin: 0.4rem 0 0.8rem;
	}
	@media (max-width: 30rem) {
		.wrap {
			padding-inline: 1rem;
		}
		.card {
			padding-inline: 1rem;
		}
		.card :global(.math-block) {
			--math-scale: 1;
		}
	}
	.go {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		align-self: flex-start;
		margin-top: auto;
		padding-top: 0.6rem;
		font-size: 0.76rem;
		color: var(--gold);
		text-decoration: none;
	}
	.go:hover {
		color: var(--gold-pale);
	}
	.table-card {
		margin-top: 1.4rem;
		padding: 1.3rem 1.3rem 1rem;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.95rem;
	}
	th {
		font-family: var(--font-ui);
		font-size: 0.72rem;
		letter-spacing: 0.1em;
		color: var(--gold);
		text-align: start;
		padding: 0.55rem 0.7rem;
		border-bottom: 1px solid var(--line);
		font-weight: 600;
	}
	td {
		padding: 0.5rem 0.7rem;
		border-bottom: 1px solid var(--line-faint);
		white-space: nowrap;
	}
	tbody tr:hover {
		background: rgba(216, 178, 110, 0.04);
	}
	.note {
		color: var(--ink-dim);
		font-size: 0.92rem;
		margin: 0.9rem 0 0;
	}
</style>
