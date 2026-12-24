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
	<meta name="description" content={t('The key definitions, theorems and computations of homology and cohomology on one page.', 'مهم‌ترین تعریف‌ها، قضیه‌ها و محاسبه‌های همولوژی و کوهمولوژی در یک صفحه.')} />
</svelte:head>

<main class="wrap">
	<header class="head">
		<p class="eyebrow">{t('Reference', 'مرجع')}</p>
		<h1 class="gold-text">{t('The Whole Story on One Page', 'همهٔ داستان در یک صفحه')}</h1>
		<p class="sub">{t('The key definitions, theorems and computations of Parts III to V, in the order they appear — each with a link back to its chapter.', 'مهم‌ترین تعریف‌ها، قضیه‌ها و محاسبه‌های بخش‌های سوم تا پنجم، به ترتیبی که در کتاب می‌آیند، هر یک با پیوندی به فصل خودش.')}</p>
		<Ornament width={200} />
	</header>

	<div class="grid">
		<section class="card panel">
			<h2>{t('Chains and boundaries', 'زنجیرها و مرزها')}</h2>
			<p>{#if isFa()}یک \(k\)-سادکِ جهت‌دار به شکل \([v_0,\dots,v_k]\) نوشته می‌شود. یک \(k\)-زنجیر جمعی صوری از \(k\)-سادک‌ها با ضرایبی از \(G\) است:{:else}An oriented \(k\)-simplex \([v_0,\dots,v_k]\). A \(k\)-chain is a formal sum of \(k\)-simplices with coefficients in \(G\):{/if}</p>
			\[ C_k(K;G) = \Big\{ \textstyle\sum_i g_i \sigma_i \Big\}. \]
			<p>{#if isFa()}عملگر مرزی:{:else}The boundary operator:{/if}</p>
			\[ \begin{gathered} \partial\,[v_0,\dots,v_k] = \sum_{i=0}^{k} (-1)^i\,[v_0,\dots,\hat v_i,\dots,v_k], \\[8pt] \partial\circ\partial = 0. \end{gathered} \]
			{@render go('homology/chains')}
		</section>

		<section class="card panel">
			<h2>{t('Homology', 'همولوژی')}</h2>
			<p>{#if isFa()}دورها زنجیرهایی هستند که مرز ندارند؛ مرزها زنجیرهایی هستند که خود مرزِ چیزی از یک بُعد بالاترند:{:else}Cycles are chains with no boundary; boundaries are boundaries of something one dimension up:{/if}</p>
			\[ \begin{aligned} Z_k &= \ker\partial_k, \\ B_k &= \im\partial_{k+1} \subseteq Z_k, \\ H_k &= Z_k / B_k. \end{aligned} \]
			<p>{#if isFa()}عددهای بتی (روی میدان \(\F\))، که در آن \(n_k\) تعداد \(k\)-سادک‌هاست:{:else}Betti numbers (over a field \(\F\)), with \(n_k\) the number of \(k\)-simplices:{/if}</p>
			\[ \begin{aligned} b_k &= \dim H_k \\ &= n_k - \rank\partial_k - \rank\partial_{k+1}. \end{aligned} \]
			{@render go('homology/homology-groups')}
		</section>

		<section class="card panel">
			<h2>{t('Euler–Poincaré', 'اویلر–پوانکاره')}</h2>
			<p>{#if isFa()}شمارشِ یک‌درمیان مثبت و منفیِ سلول‌ها با جمعِ یک‌درمیان مثبت و منفیِ عددهای بتی برابر است:{:else}The alternating count of cells equals the alternating sum of Betti numbers:{/if}</p>
			\[ \chi(X) = \sum_k (-1)^k n_k = \sum_k (-1)^k b_k. \]
			<p>{#if isFa()}برای رویه‌های بسته: \(\chi(\Sigma_g) = 2 - 2g\) (جهت‌پذیر، از گونهٔ \(g\))؛ و \(\chi = 2 - k\) برای جمع همبندِ \(k\) صفحهٔ تصویری.{:else}For closed surfaces: \(\chi(\Sigma_g) = 2 - 2g\) (orientable, genus \(g\)); \(\chi = 2 - k\) for a sum of \(k\) projective planes.{/if}</p>
			{@render go('homology/homology-groups', 'euler-poincare')}
		</section>

		<section class="card panel">
			<h2>{t('Torsion', 'تاب')}</h2>
			<p>{#if isFa()}هر گروه آبلیِ متناهی‌مولد به این شکل است، که در آن هر \(d_i\) عدد بعدی را می‌شمارد:{:else}Every finitely generated abelian group has this form, each \(d_i\) dividing the next:{/if}</p>
			\[ \begin{gathered} \Z^{r} \oplus \Z/d_1 \oplus \cdots \oplus \Z/d_m, \\ d_1 \mid d_2 \mid \cdots \mid d_m . \end{gathered} \]
			<p>{#if isFa()}رتبهٔ بخش آزاد از رتبهٔ ماتریس‌های مرزی به دست می‌آید؛ و تابِ \(\Z/d_i\) در \(H_k\) از فرم نرمال اسمیتِ \(\partial_{k+1}\) (درایه‌های قطریِ \(d_i > 1\)).{:else}The free rank is read from ranks of boundary matrices; the torsion \(\Z/d_i\) of \(H_k\) from the Smith normal form of \(\partial_{k+1}\) (diagonal entries \(d_i > 1\)).{/if}</p>
			{@render go('homology/computing')}
		</section>

		<section class="card panel">
			<h2>{t('Invariance and functoriality', 'ناوردایی و تابعگون بودن')}</h2>
			<p>{#if isFa()}هر نگاشت پیوستهٔ \(f\colon X\to Y\) یک هم‌ریختیِ \(f_*\colon H_k(X)\to H_k(Y)\) القا می‌کند، به‌طوری که{:else}A continuous map \(f\colon X\to Y\) induces \(f_*\colon H_k(X)\to H_k(Y)\), with{/if}</p>
			\[ \begin{gathered} (g\circ f)_* = g_*\circ f_*, \qquad (\id_X)_* = \id, \\ f\simeq g \;\Rightarrow\; f_* = g_*. \end{gathered} \]
			<p>{#if isFa()}پس فضاهایی که هم‌ارز هموتوپی‌اند همولوژیِ یک‌ریخت دارند. ثمره‌ها: قضیهٔ نقطهٔ ثابت براوئر، قضیهٔ توپ مودار، ناوردایی بُعد.{:else}So homotopy-equivalent spaces have isomorphic homology. Payoffs: Brouwer’s fixed point theorem, the hairy ball theorem, invariance of dimension.{/if}</p>
			{@render go('homology/invariance')}
		</section>

		<section class="card panel">
			<h2>{t('Exact sequences', 'دنباله‌های دقیق')}</h2>
			<p>{#if isFa()}دنبالهٔ مایر–ویتوریس، برای \(X = U\cup V\) که در آن \(U\) و \(V\) بازند:{:else}Mayer–Vietoris, for \(X = U\cup V\) with \(U, V\) open:{/if}</p>
			\[ \begin{aligned} \cdots &\to H_k(U\cap V) \to H_k(U)\oplus H_k(V) \\ &\to H_k(X) \xrightarrow{\;\partial_*\;} H_{k-1}(U\cap V) \to \cdots \end{aligned} \]
			<p>{#if isFa()}نگارهٔ هر نگاشت دقیقاً هستهٔ نگاشت بعدی است.{:else}Every map’s image is exactly the next map’s kernel.{/if}</p>
			{@render go('homology/exact-sequences')}
		</section>

		<section class="card panel">
			<h2>{t('Knots', 'گره‌ها')}</h2>
			<p>{#if isFa()}برای هر گرهٔ \(K\)، دنبالهٔ مایر–ویتوریس نتیجه می‌دهد که \(H_1(S^3\setminus K)\cong\Z\) و مولد آن نصف‌النهارِ \(\mu\) است؛ ردهٔ هر طوقه همان عدد پیوندیِ آن با \(K\) است:{:else}For every knot \(K\), Mayer–Vietoris gives \(H_1(S^3\setminus K)\cong\Z\), generated by the meridian \(\mu\); the class of a loop is its linking number with \(K\):{/if}</p>
			\[ [\gamma] = \operatorname{lk}(\gamma, K)\,[\mu]. \]
			<p>{#if isFa()}ناورداهای ظریف‌تر: چندجمله‌ای الکساندر از روی ماتریس زایفرتِ \(V\)، چندجمله‌ای جونز از روی کروشهٔ کافمنِ نمودارِ \(D\)، و همولوژی خووانوف که مشخصهٔ اویلرِ مدرج آن همان چندجمله‌ای جونز است:{:else}Finer invariants: the Alexander polynomial from a Seifert matrix \(V\), the Jones polynomial from the Kauffman bracket of a diagram \(D\), and Khovanov homology, whose graded Euler characteristic is the Jones polynomial:{/if}</p>
			\[ \begin{gathered} \Delta_K(t) \doteq \det\big(V - tV^{\mathsf T}\big), \\[4pt] V_K(t) = \bigl(-A^3\bigr)^{-w(D)}\langle D\rangle, \quad A = t^{-1/4}, \\[4pt] \textstyle\sum_{i,j}(-1)^i q^j \dim \mathit{Kh}^{i,j}(K) = (q+q^{-1})\,V_K(q^2). \end{gathered} \]
			{@render go('homology/knots')}
		</section>

		<section class="card panel">
			<h2>{t('Persistence', 'پایایی')}</h2>
			<p>{#if isFa()}گردِ نقطه‌های ابرِ \(P\) گوی‌هایی به شعاع \(r\) بزرگ کنید. همبافت چِک عصبِ این گوی‌هاست و همولوژیِ اجتماع آن‌ها، \(U_r\)، را دارد؛ همبافت ویتوریس–ریپس فقط می‌خواهد که گوی‌ها دوبه‌دو به هم برسند:{:else}Grow balls of radius \(r\) around the points of a cloud \(P\). The Čech complex is their nerve and has the homology of their union \(U_r\); the Vietoris–Rips complex only asks the balls to meet in pairs:{/if}</p>
			\[ \check C_r(P) \subseteq \mathrm{VR}_r(P) \subseteq \check C_{\sqrt2\,r}(P). \]
			<p>{#if isFa()}با بزرگ شدنِ \(r\)، هر رده زمانی متولد می‌شود و زمانی می‌میرد؛ بازه‌های \([b, d)\) بارکد را می‌سازند. پایداری: اگر هر نقطه حداکثر به اندازهٔ \(\delta\) جابه‌جا شود، نمودارها هم حداکثر به اندازهٔ \(\delta\) جابه‌جا می‌شوند:{:else}As \(r\) grows, each class is born and dies; the intervals \([b, d)\) form the barcode. Stability: moving every point by at most \(\delta\) moves the diagrams by at most \(\delta\),{/if}</p>
			\[ d_B\big(\mathcal D_k(P), \mathcal D_k(P')\big) \le \delta. \]
			{@render go('homology/persistence')}
		</section>

		<section class="card panel">
			<h2>{t('Cohomology', 'کوهمولوژی')}</h2>
			<p>{#if isFa()}هم‌زنجیرها زنجیرها را اندازه می‌گیرند؛ عملگر هم‌مرزی ترانهادهٔ عملگر مرزی است:{:else}Cochains measure chains; the coboundary is the transpose of the boundary:{/if}</p>
			\[ \begin{gathered} C^k(K;G) = \Hom(C_k(K), G), \\ (\delta\varphi)(\sigma) = \varphi(\partial\sigma), \qquad \delta\circ\delta = 0, \\[2pt] H^k = \ker\delta^k \big/ \im\delta^{k-1}. \end{gathered} \]
			<p>{#if isFa()}نگاشت‌ها این بار پس می‌کشند: \(f\colon X\to Y\) نگاشتِ \(f^*\colon H^k(Y)\to H^k(X)\) را می‌دهد.{:else}Maps pull back: \(f\colon X\to Y\) gives \(f^*\colon H^k(Y)\to H^k(X)\).{/if}</p>
			{@render go('cohomology/cohomology-groups')}
		</section>

		<section class="card panel">
			<h2>{t('Universal coefficients', 'ضرایب جهانی')}</h2>
			<p>{#if isFa()}همولوژی کوهمولوژی را تعیین می‌کند، اما تاب یک درجه بالا می‌رود:{:else}Cohomology is determined by homology, but torsion moves up one degree:{/if}</p>
			\[ \begin{aligned} H^k(X;\Z) &\cong \Hom\big(H_k(X),\Z\big) \\ &\quad \oplus\, \Ext\big(H_{k-1}(X),\Z\big). \end{aligned} \]
			<p>{#if isFa()}مثال: \({H_1(\RP^2) = \Z/2}\) و \({H_2(\RP^2) = 0}\)، ولی \({H^2(\RP^2;\Z) = \Z/2}\).{:else}Example: \({H_1(\RP^2) = \Z/2}\) and \({H_2(\RP^2) = 0}\), yet \({H^2(\RP^2;\Z) = \Z/2}\).{/if}</p>
			{@render go('cohomology/cohomology-groups', 'universal-coefficients')}
		</section>

		<section class="card panel">
			<h2>{t('de Rham and Stokes', 'دِرام و استوکس')}</h2>
			{#if isFa()}
				\[ \begin{gathered} \int_{\partial M}\omega = \int_M d\omega, \qquad d\circ d = 0, \\[6pt] \begin{aligned} H^k_{\dR}(M) &= \frac{\{\text{فرم‌های بسته}\}}{\{\text{فرم‌های دقیق}\}} \\[2pt] &\cong H^k(M;\R). \end{aligned} \end{gathered} \]
			{:else}
				\[ \begin{gathered} \int_{\partial M}\omega = \int_M d\omega, \qquad d\circ d = 0, \\[6pt] \begin{aligned} H^k_{\dR}(M) &= \frac{\{\text{closed } k\text{-forms}\}}{\{\text{exact } k\text{-forms}\}} \\[2pt] &\cong H^k(M;\R). \end{aligned} \end{gathered} \]
			{/if}
			<p>{#if isFa()}در صفحهٔ سوراخ‌دار، \(d\theta = (-y\,dx + x\,dy)/(x^2+y^2)\) بسته است اما دقیق نیست: \(\oint_\gamma d\theta = 2\pi\, w(\gamma)\)، که \(w(\gamma)\) عدد پیچشِ \(\gamma\) است.{:else}On the punctured plane, \(d\theta = (-y\,dx + x\,dy)/(x^2+y^2)\) is closed but not exact: \(\oint_\gamma d\theta = {2\pi\cdot(\text{winding number of }\gamma)}\).{/if}</p>
			{@render go('cohomology/de-rham')}
		</section>

		<section class="card panel">
			<h2>{t('Cup product', 'ضرب کاپ')}</h2>
			\[ \begin{aligned} (\alpha\smile\beta)(\sigma) &= \alpha\big(\sigma|_{[v_0,\dots,v_p]}\big) \\ &\quad \cdot \beta\big(\sigma|_{[v_p,\dots,v_{p+q}]}\big), \\[4pt] \alpha\smile\beta &= (-1)^{pq}\,\beta\smile\alpha. \end{aligned} \]
			<p>{#if isFa()}گروه‌های \(T^2\) و \(S^1\vee S^1\vee S^2\) یکی هستند؛ اما در \(T^2\) حاصل‌ضربِ \(\alpha\smile\beta\) مولدِ \(H^2\) است و در جمع گوه‌ای هر حاصل‌ضربی از این دست \(0\) است.{:else}\(T^2\) and \(S^1\vee S^1\vee S^2\) have the same groups; on \(T^2\), \(\alpha\smile\beta\) generates \(H^2\), on the wedge every such product is \(0\).{/if}</p>
			{@render go('cohomology/cup-product')}
		</section>

		<section class="card panel">
			<h2>{t('Poincaré duality', 'دوگانی پوانکاره')}</h2>
			<p>{#if isFa()}برای هر \(n\)-خمینهٔ بسته و جهت‌دارِ \(M\):{:else}For a closed, oriented \(n\)-manifold \(M\):{/if}</p>
			\[ \begin{gathered} H^k(M;\Z) \;\cong\; H_{n-k}(M;\Z), \\ b_k = b_{n-k}. \end{gathered} \]
			<p>{#if isFa()}با ضرایب \(\Z/2\) این حکم برای هر خمینهٔ بسته، چه جهت‌پذیر و چه جهت‌ناپذیر، برقرار است.{:else}With \(\Z/2\) coefficients it holds for every closed manifold, orientable or not.{/if}</p>
			{@render go('cohomology/poincare-duality')}
		</section>

		<section class="card panel">
			<h2>{t('Sheaves and Čech cohomology', 'بافه‌ها و کوهمولوژی چِک')}</h2>
			<p>{#if isFa()}فضای \(X\) را با مجموعه‌های بازِ \(\mathcal U\) بپوشانید و روی هم‌پوشانی‌ها کوهمولوژی حساب کنید. اگر پوشش خوب باشد، عصبِ آن با \(X\) هم‌ارز هموتوپی است، پس{:else}Cover \(X\) by open sets \(\mathcal U\) and do cohomology on the overlaps. For a good cover the nerve has the homotopy type of \(X\), so{/if}</p>
			\[ \check H^p(\mathcal U; G) \cong H^p(X; G). \]
			<p>{#if isFa()}برای بافهٔ \(F\) از داده‌های موضعی، \(\check H^0 = F(X)\) همان مقطع‌های سراسری است: جواب‌های موضعی‌ای که روی هم‌پوشانی‌ها با هم می‌خوانند. \(\check H^1\) اندازه می‌گیرد که جواب‌های موضعی چگونه از چسبیدن به هم بازمی‌مانند.{:else}For a sheaf \(F\) of local data, \(\check H^0 = F(X)\) is the global sections: local solutions that agree on overlaps. \(\check H^1\) measures how local solutions fail to glue.{/if}</p>
			{@render go('cohomology/sheaves')}
		</section>

		<section class="card panel">
			<h2>{t('Gauss–Bonnet', 'گاوس–بونه')}</h2>
			<p>{#if isFa()}انحنای کلِ یک رویهٔ بسته از جنس توپولوژی است:{:else}Total curvature of a closed surface is topology:{/if}</p>
			\[ \int_M K\, dA = 2\pi\,\chi(M). \]
			<p>{#if isFa()}کره: \(4\pi\). چنبره: \(0\). قضیهٔ توپ مودار: روی کره هیچ میدان برداریِ مماسی نیست که هیچ‌جا صفر نشود، زیرا \(\chi(S^2) = 2 \neq 0\).{:else}Sphere: \(4\pi\). Torus: \(0\). The hairy ball theorem: a sphere has no nowhere-zero tangent vector field, because \(\chi(S^2) = 2 \neq 0\).{/if}</p>
			{@render go('cohomology/characteristic-classes')}
		</section>

		<section class="card panel">
			<h2>{t('Categories and functors', 'رسته‌ها و تابعگون‌ها')}</h2>
			<p>{#if isFa()}تابعگونِ \(F\colon\mathcal C\to\mathcal D\) شیءها را به شیءها و پیکان‌ها را به پیکان‌ها می‌برد و همانی‌ها و ترکیب را نگه می‌دارد؛ همولوژی \(H_n\colon\Top\to\Ab\) یکی از آن‌هاست. تبدیل طبیعیِ \(\eta\colon F\Rightarrow G\) از مؤلفه‌های \(\eta_X\colon F(X)\to G(X)\) ساخته شده است، با این ویژگی که{:else}A functor \(F\colon\mathcal C\to\mathcal D\) sends objects to objects and arrows to arrows, keeping identities and composition; homology \(H_n\colon\Top\to\Ab\) is one. A natural transformation \(\eta\colon F\Rightarrow G\) has components \(\eta_X\colon F(X)\to G(X)\) with{/if}</p>
			\[ G(f)\circ\eta_X = \eta_Y\circ F(f) \]
			<p>{#if isFa()}برای هر پیکانِ \(f\colon X\to Y\) برقرار باشد: یعنی مربع طبیعی‌بودن جابه‌جایی باشد.{:else}for every arrow \(f\colon X\to Y\): the naturality square commutes.{/if}</p>
			{@render go('big-picture/categories')}
		</section>

		<section class="card panel">
			<h2>{t('The axioms', 'اصول موضوع')}</h2>
			<p>{#if isFa()}آیلنبرگ و استینرود: نظریهٔ همولوژی تابعگونی است روی زوج‌ها، همراه با نگاشت‌های رابطِ \(\partial\)، که در اصل‌های هموتوپی، دقیق‌بودن، برش، بُعد و جمع‌پذیری صدق می‌کند. اگر گروهِ یک نقطه را بدانیم، این پنج اصل آن را روی همبافت‌های متناهی یکتا تعیین می‌کنند؛ با \(H_0(\mathrm{pt}) = \Z\) داریم{:else}Eilenberg and Steenrod: a homology theory is a functor on pairs with connecting maps \(\partial\), satisfying homotopy, exactness, excision, dimension and additivity. Given the group of a point, these five axioms determine it on finite complexes; with \(H_0(\mathrm{pt}) = \Z\),{/if}</p>
			{#if isFa()}
				\[ H_n(S^k) \cong \begin{cases} \Z & n \in \{0, k\}, \\ 0 & n \notin \{0, k\} \end{cases} \quad (k \ge 1). \]
			{:else}
				\[ H_n(S^k) \cong \begin{cases} \Z & n = 0 \text{ or } n = k, \\ 0 & \text{otherwise} \end{cases} \quad (k \ge 1). \]
			{/if}
			<p>{#if isFa()}اصل بُعد را کنار بگذارید تا به نظریه‌های تعمیم‌یافته برسید، مانند بوردیسم و K-نظریه.{:else}Drop the dimension axiom and you get the generalized theories, such as bordism and K-theory.{/if}</p>
			{@render go('big-picture/homological-algebra')}
		</section>

		<section class="card panel">
			<h2>{t('Hodge decomposition', 'تجزیهٔ هاج')}</h2>
			<p>{#if isFa()}هر جریانِ \(f\) روی یال‌های یک همبافت به سه پارهٔ عمود بر هم تجزیه می‌شود: گرادیان، کرل و همساز:{:else}Every flow \(f\) on the edges of a complex splits, perpendicularly, into a gradient, a curl and a harmonic part:{/if}</p>
			\[ \begin{gathered} f = \delta_0 s + \delta_1^{\mathsf T}\varphi + h, \\[4pt] \|f\|^2 = \|\delta_0 s\|^2 + \|\delta_1^{\mathsf T}\varphi\|^2 + \|h\|^2. \end{gathered} \]
			<p>{#if isFa()}هر ردهٔ \(H^1(K;\R)\) دقیقاً یک جریان همساز دارد، پس این جریان‌ها فضایی از بُعد \(b_1\) می‌سازند. برای فرم‌ها روی یک خمینهٔ بسته، \(\Omega^k = d\,\Omega^{k-1}\oplus d^*\Omega^{k+1}\oplus\mathcal H^k\) و \(\dim\mathcal H^k = b_k\).{:else}Each class of \(H^1(K;\R)\) contains exactly one harmonic flow, so they form a space of dimension \(b_1\). For forms on a closed manifold, \(\Omega^k = d\,\Omega^{k-1}\oplus d^*\Omega^{k+1}\oplus\mathcal H^k\) with \(\dim\mathcal H^k = b_k\).{/if}</p>
			{@render go('big-picture/horizons')}
		</section>
	</div>

	<section class="table-card panel">
		<h2>{t('Homology of famous spaces (integer coefficients)', 'همولوژی فضاهای مشهور (با ضرایب صحیح)')}</h2>
		<div class="table-wrap">
			<table>
				<thead>
					<tr><th>{t('Space', 'فضا')}</th><th>\(H_0\)</th><th>\(H_1\)</th><th>\(H_2\)</th><th>{t('higher', 'بالاتر')}</th><th>\(\chi\)</th></tr>
				</thead>
				<tbody>
					<tr><td>{#if isFa()}نقطه{:else}point{/if}</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td><td>\(1\)</td></tr>
					<tr><td>{#if isFa()}دایرهٔ \(S^1\){:else}circle \(S^1\){/if}</td><td>\(\Z\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td></tr>
					<tr><td>{#if isFa()}جمع گوه‌ایِ \(n\) دایره{:else}wedge of \(n\) circles{/if}</td><td>\(\Z\)</td><td>\(\Z^n\)</td><td>\(0\)</td><td>\(0\)</td><td>\(1-n\)</td></tr>
					<tr><td>{#if isFa()}کرهٔ \(S^2\){:else}sphere \(S^2\){/if}</td><td>\(\Z\)</td><td>\(0\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(2\)</td></tr>
					<tr><td>{#if isFa()}کرهٔ \(S^n\)، \(n\ge 1\){:else}sphere \(S^n\), \(n\ge 1\){/if}</td><td>\(\Z\)</td><td colspan="3">{#if isFa()}\(\Z\) در درجهٔ \(n\) و \(0\) در بقیه{:else}\(\Z\) in degree \(n\), \(0\) otherwise{/if}</td><td>\(1+(-1)^n\)</td></tr>
					<tr><td>{#if isFa()}چنبرهٔ \(T^2\){:else}torus \(T^2\){/if}</td><td>\(\Z\)</td><td>\(\Z^2\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td></tr>
					<tr><td>{#if isFa()}رویهٔ گونهٔ \(g\)، \(\Sigma_g\){:else}genus-\(g\) surface \(\Sigma_g\){/if}</td><td>\(\Z\)</td><td>\(\Z^{2g}\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(2-2g\)</td></tr>
					<tr><td>{#if isFa()}بطری کلاین \(K\){:else}Klein bottle \(K\){/if}</td><td>\(\Z\)</td><td>\(\Z\oplus\Z/2\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td></tr>
					<tr><td>{#if isFa()}صفحهٔ تصویری \(\RP^2\){:else}projective plane \(\RP^2\){/if}</td><td>\(\Z\)</td><td>\(\Z/2\)</td><td>\(0\)</td><td>\(0\)</td><td>\(1\)</td></tr>
					<tr><td>{#if isFa()}نوار موبیوس{:else}Möbius band{/if}</td><td>\(\Z\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(0\)</td><td>\(0\)</td></tr>
					<tr><td>{#if isFa()}\(n\)-چنبرهٔ \(T^n\){:else}\(n\)-torus \(T^n\){/if}</td><td>\(\Z\)</td><td>\(\Z^n\)</td><td>\(\Z^{\binom n2}\)</td><td>\(H_k = \Z^{\binom nk}\)</td><td>\(0\)</td></tr>
					<tr><td>\(\CP^n\)</td><td>\(\Z\)</td><td>\(0\)</td><td>\(\Z\)</td><td>{#if isFa()}\(\Z\) در درجه‌های زوج، تا \(2n\){:else}\(\Z\) in even degrees, up to \(2n\){/if}</td><td>\(n+1\)</td></tr>
				</tbody>
			</table>
		</div>
		<p class="note">
			{#if isFa()}
				با ضرایب \(\Z/2\) عددهای بتیِ بطری کلاین \(1, 2, 1\) است، درست مانند چنبره، و عددهای بتیِ \(\RP^2\) برابر
				\(1, 1, 1\): این ضرایب \(\Z/2\) را از \(\Z\) تشخیص نمی‌دهند. با ضرایب \(\Q\) همین عددها \(1, 1, 0\) و
				\(1, 0, 0\) می‌شوند: تاب به‌کلی ناپدید می‌شود. ضرایب صحیح هر دو را نگه می‌دارند.
			{:else}
				With \(\Z/2\) coefficients the Klein bottle has Betti numbers \(1, 2, 1\) — the same as the torus — and
				\(\RP^2\) has \(1, 1, 1\): such coefficients cannot tell \(\Z/2\) from \(\Z\). With \(\Q\) coefficients they are
				\(1, 1, 0\) and \(1, 0, 0\): the torsion vanishes. Integer coefficients keep both.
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
