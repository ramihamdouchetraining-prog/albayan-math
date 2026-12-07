/* منصة البيان — محتوى الجولات التعريفية (المحرّك في js/tour.js)
   كل جولة: { page, who, offer, steps: [ { sel, who, mood, title, text, action:'click', then, cta, when, before, silent, wait } ] }
   - sel: محدِّد CSS أو قائمة محدِّدات (يؤخذ أول عنصر ظاهر). إن لم يظهر العنصر تُتجاوز الخطوة بهدوء.
   - action:'click' : «جرّب بنفسك»؛ ضغط المشترك على العنصر يكفي للمرور. then: جولة تُكمَل في الصفحة التالية.
   - silent + wait: انتظار صامت (مثلاً حتى يملأ المشترك ملفه).
   الأرقام هنا من marketing/facts.md فقط. */
(function () {
  const T = (window.BAYAN_TOURS = window.BAYAN_TOURS || {});
  // getClientRects لا offsetParent: الأخير null للعناصر الثابتة (position:fixed) مثل شريط الهاتف
  const shown = (s) => { const e = document.querySelector(s); return !!(e && e.getClientRects().length && getComputedStyle(e).display !== 'none'); };
  const tap = (s) => { if (shown(s)) document.querySelector(s).click(); };

  /* ================= الصفحة الرئيسية: الخطوة الأولى لكل دور ================= */
  T['hub-bac'] = { page: 'home', who: 'zaid', steps: [
    { sel: '#goBac', mood: 'happy', title: 'هذا فضاؤك', text: 'أنا زيد، باك هذا العام 🎓 هنا تشخيص حسب شعبتك، ورحلة البكالوريا، ومحاكي الامتحان، وكتاب البيان مجاناً.',
      action: 'click', then: 'bac', cta: 'لندخل ←', doText: '👆 اضغط على البطاقة لندخل معاً' },
  ] };
  T['hub-teacher'] = { page: 'home', who: 'idris', steps: [
    { sel: '#goAsatida', mood: 'happy', title: 'فضاء الأساتذة', text: 'مرحباً زميلي 👋 هنا مكتبة مواضيع بمصدر LaTeX وتصحيح وسلّم تنقيط، ومُركِّب للفروض، والورقة الذكية لقسمك.',
      action: 'click', then: 'asatida', cta: 'لندخل ←', doText: '👆 اضغط على البطاقة لندخل معاً' },
  ] };
  T['hub-1as'] = { page: 'home', who: 'reem', steps: [
    { sel: '#go1as', mood: 'happy', title: 'السنة الأولى ثانوي', text: 'خطة مراجعة تدلّك على صفحات كتابك، ورحلة تفاعلية للفصل الأول، وسباق الـ10 دقائق مع زملائك.',
      action: 'click', then: '1as', cta: 'لندخل ←', doText: '👆 اضغط على البطاقة لتبدأ' },
  ] };
  T['hub-4am'] = { page: 'home', who: 'idris', steps: [
    { sel: '#go4am', mood: 'happy', title: 'الرابعة متوسط', text: 'لعبة «رحلة البيان إلى الشهادة»: سلاسل وتحدّيات بشرح كل إجابة، وأبطال يساعدونك حين تتعثّر، وفي النهاية «قلعة الشهادة» 🏰',
      action: 'click', then: '4am', cta: 'لندخل ←', doText: '👆 اضغط على البطاقة لتبدأ' },
  ] };

  /* ================= فضاء السنة الأولى ثانوي ================= */
  T['1as'] = { page: '1as', who: 'reem', offer: 'أول مرة في فضاء الأولى ثانوي؟ أريك ما فيه في أقل من دقيقة.', steps: [
    { sel: '[data-act=start][data-quiz=u1]', mood: 'happy', title: 'شخّص وحدتك', text: 'أنا ريم 👋 لكل وحدة من الفصل الأول اختبار قصير يكيّف صعوبته معك، وبعده خطة مراجعة تدلّك على صفحات كتابك.' },
    { sel: 'a.card[href="rihla-1as.html"]', who: 'zaid', mood: 'happy', title: 'رحلة الأولى ثانوي', text: 'لعبة تفاعلية بالوحدات الثلاث: تحدّيات متدرجة وفخاخ شائعة وكنوز من الكتاب، ومبارزة مع أصدقائك 🧭' },
    { sel: '[data-act=start][data-quiz=speed]', who: 'idris', mood: 'idle', title: 'سباق الـ10 دقائق', text: 'جاهزية ليلة الفرض: 10 أسئلة سريعة تقيس بها نفسك قبل الامتحان ⚡' },
    { sel: '[data-act=clinic]', mood: 'think', title: 'عيادة الأخطاء', text: 'أسئلتك الخاطئة تُجمع هنا لتعيد حلّها حتى تتقنها.' },
    { sel: '[data-act=key]', who: 'idris', mood: 'happy', title: 'مفتاح البيان', text: 'الكتاب بين يديك؟ أثبت ذلك لتفتح العيادة والشارة الموثّقة ✓' },
    { sel: '[data-act=board]', who: 'zaid', mood: 'happy', title: 'الأوائل ودوري الولايات', text: 'محاولتك الأولى في كل تشخيص تدخل الترتيب: بين الأفراد وبين الولايات 🏅' },
    { sel: '[data-act=profile]', mood: 'happy', title: 'ملفك', text: 'اختر اسماً مستعاراً وولايتك لتظهر في الترتيب. لا هاتف ولا بريد.', final: true },
  ] };

  /* ================= الرابعة متوسط: يروي الأبطال ================= */
  // اللعبة تعرض نافذة «مرحباً بك في الرحلة» في أول زيارة: ننتظر إغلاقها قبل أن نبدأ
  const amReady = () => !document.querySelector('.overlay') && !!document.querySelector('.am-hero');
  T['4am'] = { page: '4am', who: 'labib', offer: 'أول مرة في رحلة الشهادة؟ نحن الأبطال الثلاثة نريك الطريق في أقل من دقيقة.', steps: [
    { silent: true, until: amReady },
    { sel: ['.am-heroes', '.am-hero'], mood: 'happy', title: 'نحن أبطالك', text: 'أنا لَبيب، ومعي نُهى وذَكي. لك 3 قلوب في كل مهمة، وحين تتعثّر استعن بأحدنا: عدستي تضيّق الخيارات، وخطة نُهى تذكّرك بالطريقة، ودرع ذَكي يحمي قلبك.' },
    { sel: ['a.node-s[href="#q=s01"]', 'a.node-s'], who: 'nuha', mood: 'happy', title: 'خريطة من 14 سلسلة', text: 'كل محطة سلسلة من كتابك، وكل إجابة بشرحها. تقدّم محطة بعد محطة واجمع النجوم ★' },
    { sel: 'a.node-g', who: 'dhaki', mood: 'happy', title: 'استراحات', text: 'بين المحطات ألعاب تفهم بها الفكرة بطريقة أخرى 🎲' },
    { sel: 'a.castle', who: 'dhaki', mood: 'think', title: 'قلعة الشهادة 🏰', text: 'في نهاية الرحلة: 20 تحدياً من السلاسل الـ14، امتحان كامل علامته من 20.' },
    { sel: '.tool-b.daily', who: 'nuha', mood: 'happy', title: 'تحدي اليوم', text: 'تحدٍّ واحد كل يوم يُبقي ذهنك حاضراً ☀️' },
    { sel: '[data-act=clinic]', who: 'nuha', mood: 'think', title: 'كرّاس الأخطاء', text: 'كل خطأ يُسجَّل هنا لتعيد حلّه حتى تتقنه.' },
    { sel: 'a.am-go', mood: 'happy', title: 'هيا نبدأ!', text: 'ابدأ أول محطة الآن. ونصيحة: رموز QR في كتاب الرابعة متوسط تفتح التحدي المناسب مباشرة 📱',
      action: 'click', cta: 'ابدأ المحطة ←', doText: '👆 اضغط لتبدأ أول محطة', final: true },
  ] };

  /* ================= فضاء البكالوريا ================= */
  T.bac = { page: 'bac', who: 'zaid', offer: 'أول مرة في فضاء البكالوريا؟ أريك ما فيه في أقل من دقيقة.', steps: [
    { sel: ['div:has(> [data-act=setStream])', '[data-act=setStream]'], when: () => !!document.querySelector('[data-act=setStream]') && !document.querySelector('.bac-hero'),
      title: 'اختر شعبتك', text: 'كل شيء هنا يتبع شعبتك: الوحدات، والمحاكي، والترتيب بين الأوائل.', action: 'click', manual: true, doText: '👆 اضغط على شعبتك، ثم أكمل ملفك (اسم مستعار وولاية فقط)' },
    { silent: true, wait: '.bac-hero .countdown' },
    { sel: '.bac-hero .countdown', mood: 'happy', title: 'عدّادك حتى البكالوريا', text: 'كم يوماً بقي، وبجانبه تقدّم البرنامج حسب التدرج الفصلي لشعبتك.' },
    { sel: '.panel.ready', who: 'idris', mood: 'idle', title: 'مؤشر جاهزيتك', text: 'علامة تقديرية من 20 تظهر بعد تشخيص الوحدات التي درستها، مع أولوياتك ورقم الصفحة التي تعالجها في الكتاب.' },
    { sel: 'a.card[href="rihla.html"]', mood: 'happy', title: 'رحلة البكالوريا', text: 'دروس من 5 دقائق، وتحدّيات بمستوى الامتحان، ومبارزة الشبح ترسلها لصديقك 👻' },
    { sel: '[data-act=start][data-quiz=sim]', who: 'idris', mood: 'idle', title: 'محاكي البكالوريا', text: 'أسئلة من الوحدات التي درستها فقط، مرجّحة بأوزان البكالوريا وبوقت محدود. محاولتك الأولى تدخل الترتيب.' },
    { sel: '[data-act=clinic]', who: 'reem', mood: 'think', title: 'عيادة الأخطاء', text: 'كل سؤال أخطأت فيه يعود إليك حتى تتقنه. لا عقاب… بل علاج.' },
    { sel: '[data-act=daily]', who: 'reem', mood: 'happy', title: 'سؤال اليوم', text: 'سؤال واحد كل يوم لشعبتك، بحلّه المفصّل ☀️ دقيقتان تصنعان الفرق.' },
    { sel: '[data-freebook]', who: 'idris', mood: 'happy', title: 'كتاب البيان مجاناً', text: 'كتاب البيان للبكالوريا (602 صفحة) مجاناً بصيغة PDF، وكل رقم صفحة في المنصة يفتح الكتاب عليها.' },
    { sel: '.urow .uacts [data-act=start]', mood: 'happy', title: 'جرّب الآن', text: 'اختر وحدة درستها واضغط «تشخيص»: في دقائق تعرف أين تقف، وتحصل على خطة مراجعة 💪', final: true },
  ] };

  /* ================= فضاء الأساتذة: المكتبة ================= */
  const closeViewer = () => { const d = document.querySelector('dialog[open]'); if (d) tap('#ax-v-close'); };
  T.asatida = { page: 'asatida', who: 'idris', offer: 'أول مرة في فضاء الأساتذة؟ جولة في أقل من دقيقة: المكتبة، Overleaf، والورقة الذكية.', steps: [
    { sel: '.ax-tools', before: closeViewer, title: 'ابحث وصفِّ', text: 'ابحث بالموضوع، أو صفِّ حسب المستوى والنوع والشعبة والفصل والتصميم.' },
    { sel: '#ax-grid .ax-card', before: closeViewer, mood: 'happy', title: 'كل بطاقة موضوع كامل', text: 'مصدر LaTeX وتصحيح نموذجي وسلّم تنقيط. افتحه لتعاينه صفحة صفحة قبل التحميل.',
      action: 'click', doText: '👆 جرّب: اضغط على الموضوع لنفتحه معاً', cta: 'افتحه ←', delay: 700 },
    { sel: '#ax-v-overleaf', timeout: 6000, mood: 'happy', title: 'فتح في Overleaf', text: 'أهم زر: يفتح الموضوع بملفاته في Overleaf، فتعدّله وتصرّفه دون أي تثبيت.' },
    { sel: '#ax-v-zip', title: 'ملف ZIP', text: 'أو حمّل المصدر كاملاً مع التصحيح، واعمل على جهازك.' },
    { sel: '#ax-v-waraqa', title: 'ورقة ذكية لقسمك', text: 'رمز QR يُضاف آخر الموضوع: يصحّح تلاميذك أوراقهم بسلّم التنقيط، ويصلك تقرير القسم مجهول الهوية.' },
    { sel: '#ax-v-practice', who: 'reem', mood: 'happy', title: 'وضع التدرّب', text: 'ولتلاميذك: يخفي التصحيح ويشغّل مؤقتاً بمدة الموضوع.' },
    { sel: '.ax-hero-actions a[href="asatida-murakkib.html"]', before: closeViewer, mood: 'happy', title: 'مُركِّب المواضيع', text: 'تريد فرضاً خاصاً بقسمك؟ المُركِّب يبنيه من بنك تمارين محلولة، بالتصميم الذي تختاره.',
      action: 'click', then: 'murakkib', cta: 'لنجرّبه ←', doText: '👆 اضغط لنكمل الجولة في المُركِّب' },
  ] };

  /* ================= فضاء الأساتذة: المُركِّب ================= */
  T.murakkib = { page: 'murakkib', who: 'idris', offer: 'أول مرة في المُركِّب؟ أريك كيف تبني فرضك في أقل من دقيقة.', steps: [
    { sel: '#mk-tpl', before: () => tap('.mk2-mob [data-mob=bank]'), title: 'القالب والتصميم', text: 'اختر نوع الورقة وتصميمها، أو انطلق من موضوع جاهز من المكتبة ثم عدّله كما تشاء.' },
    { sel: ['#mk-filters', '#mk-ffab'], title: 'صفِّ بنك التمارين', text: 'حسب المستوى والشعبة والفصل والمحور والنوع والصعوبة.' },
    { sel: '#mk-list .mk2-card .mk2-add', mood: 'happy', title: 'أضف تمريناً', text: 'كل تمرين بمعاينة حقيقية وحلّه. جرّب: أضف هذا التمرين إلى موضوعك.',
      action: 'click', doText: '👆 اضغط «＋ أضف»', cta: 'أضفه ←' },
    { sel: '#mk-suggest', before: () => tap('.mk2-mob [data-mob=bank]'), who: 'reem', mood: 'happy', title: 'مستعجل؟', text: '«اقترح موضوعاً» يختار تمارين متنوعة مجموعها 20 من نتائج تصفيتك.' },
    { sel: '#mk-paper', before: () => { if (shown('.mk2-mob')) tap('.mk2-mob [data-mob=sheet]'); }, title: 'ورقتك تُبنى أمامك', text: 'معاينة حية بالتصميم الذي اخترته، ومجموع النقاط يُحسب تلقائياً.' },
    { sel: '#mk-export', before: () => { if (shown('.mk2-mob')) tap('.mk2-mob [data-mob=sheet]'); }, title: 'صدّر بضغطة', text: 'حمّل ZIP، أو افتح في Overleaf، أو أضف الورقة الذكية لقسمك.' },
    { title: 'هذا كل شيء 🎉', mood: 'happy', text: 'فضاء الأساتذة مجاني ودون تسجيل. وإن كانت عندك مواضيع جيدة، شاركها باسمك من صفحة «شارك موضوعك». جهد متواضع، وملاحظاتك تزيده جودة.', final: true, cta: 'فهمت، شكراً!' },
  ] };
})();
