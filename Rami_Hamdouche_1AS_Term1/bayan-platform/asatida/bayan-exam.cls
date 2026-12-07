%% =====================================================================
%%  bayan-exam.cls — صنف مواضيع الرياضيات وفق النماذج الجزائرية
%%  مكتبة البيان للمواضيع · v2.0 (2026-11-14)
%%
%%  المحرّك: XeLaTeX (TeX Live 2026 / Overleaf)
%%  الخيارات:
%%    ar        (افتراضي) موضوع بالعربية، اتجاه RTL
%%    fr        sujet en français, LTR
%%    solution  يُظهر الحلول وسلّم التنقيط (يُستعمل من corrige.tex)
%%  التصميم (اختر واحداً):
%%    classique (افتراضي) جدول رسمي بالأبيض والأسود
%%    couleur   ترويسة ملونة وتمارين داخل بطاقات ملونة
%%    cadre     تمارين مؤطّرة، مناسب للطباعة بالأبيض والأسود
%%    colonnes  عمودان (يُفتح بعد \entete ويُغلق في \finsujet)
%%    bac       ورقة على نمط البكالوريا: إطار، ترويسة، موضوعان للاختيار، ترويسة جارية من الصفحة 2
%%    moderne   شريط علوي ملوّن، عنوان التمرين في قرص وشارة للنقاط، ترويسة جارية
%%  النوع:
%%    serie     سلسلة تمارين (دون مدة، ترقيم 1، 2، 3…)
%%    fiche     ملخص درس (صناديق: definition, propriete, theoreme, exemple, methode, remarque)
%%    livret    كتيّب أو بحث (\couverture ، \sommaire ، \partie)
%%
%%  الأوامر: \etablissement \enseignant \anneescolaire \niveau \duree
%%           \axe \titre \theme{HEX} \entete \finsujet
%%  البكالوريا: \session{…} \sujetbac{الأول} \finsujetbac{الأول} \sujetunique
%%  الورقة الذكية: \waraqa{رابط}{رمز} — رمز QR في آخر الموضوع للتصحيح الذاتي وتقرير القسم
%%  التمارين: \begin{exercice}[نقاط][عنوان] ، questions ، solution ، \pts{0.5}
%%  في آخر الملف طبقة توافق مع كتب «البيان» (\nuqta ، \khatwa ، hall ، masyada …)
%%  الرخصة: LPPL 1.3c — يمكنك تعديله وتوزيعه بحرية.
%% =====================================================================
\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{bayan-exam}[2026/11/14 v2.0 Algerian math exams (AR/FR)]

\newif\ifbx@fr
\newif\ifbx@sol
\newif\ifbx@couleur
\newif\ifbx@cadre
\newif\ifbx@serie
\DeclareOption{fr}{\bx@frtrue}
\DeclareOption{ar}{\bx@frfalse}
\DeclareOption{solution}{\bx@soltrue}
\DeclareOption{classique}{\bx@couleurfalse\bx@cadrefalse}
\DeclareOption{couleur}{\bx@couleurtrue\bx@cadrefalse}
\DeclareOption{cadre}{\bx@cadretrue\bx@couleurfalse}
\DeclareOption{serie}{\bx@serietrue}
% تصميم بعمودين، وأنواع الوثائق: ملخص درس، كتيّب/بحث (بغلاف وفهرس)
\newif\ifbx@colonnes
\newif\ifbx@fiche
\newif\ifbx@livret
\DeclareOption{colonnes}{\bx@colonnestrue\bx@couleurfalse\bx@cadrefalse}
\DeclareOption{fiche}{\bx@fichetrue\bx@serietrue}
\DeclareOption{livret}{\bx@livrettrue\bx@serietrue}
% تخطيط على نمط أوراق البكالوريا الجزائرية: إطار الصفحة، ترويسة، موضوعان
\newif\ifbx@bac
\DeclareOption{bac}{\bx@bactrue\bx@couleurfalse\bx@cadrefalse}
% تصميم عصري خفيف: شريط علوي، عناوين تمارين على شكل «أقراص» وشارة النقاط، ترويسة جارية
\newif\ifbx@moderne
\DeclareOption{moderne}{\bx@modernetrue\bx@couleurfalse\bx@cadrefalse}
% موضوع مُركَّب من تمارين وثائق مختلفة (يضيفه المُركِّب تلقائياً): فراغ أوضح بين التمارين،
% لا يبدأ تمرين في ذيل صفحة، ولا يبقى عنوانه وحيداً
\newif\ifbx@murakkab
\DeclareOption{murakkab}{\bx@murakkabtrue}
\DeclareOption*{\PassOptionsToClass{\CurrentOption}{article}}
\ProcessOptions\relax

\LoadClass[11pt,a4paper]{article}

\RequirePackage{iftex}
\ifXeTeX\else
  \ClassError{bayan-exam}{Compile with XeLaTeX / يجب التصريف بـ XeLaTeX}
    {In Overleaf: Menu > Compiler > XeLaTeX}
\fi

%% ----------------------------------------------------------- الحزم
\RequirePackage[a4paper,top=1.1cm,bottom=1.5cm,left=1.3cm,right=1.3cm,
  footskip=0.75cm,headheight=0pt,headsep=0pt]{geometry}
\RequirePackage{amsmath,amssymb,mathtools}
\RequirePackage[table]{xcolor}
\RequirePackage{array,tabularx,multicol,booktabs}
\RequirePackage{enumitem}
\RequirePackage{environ}
\RequirePackage{xstring}
\RequirePackage{lastpage,refcount}
\RequirePackage{fancyhdr}
\RequirePackage{tikz}
\usetikzlibrary{calc,arrows.meta,patterns,intersections,shapes.geometric,
  decorations.pathreplacing,shadows,positioning,backgrounds}
\RequirePackage{tkz-tab}
\RequirePackage[skins,breakable]{tcolorbox}
\RequirePackage{pgfplots}            % منحنيات بمحاور جاهزة (axis)
\pgfplotsset{compat=1.18}
\usepgfplotslibrary{fillbetween}     % تلوين حيّز بين منحنيين
\RequirePackage{needspace}           % \needspace{4cm}: تجنّب بتر تمرين في آخر الصفحة
\RequirePackage{fontspec}
% bidi (TeX Live 2026) يستعمل هذا الأمر دون تعريفه بعد تحديث array
\providecommand\UseMathForPositioningText{}
\RequirePackage{polyglossia}   % يُحمَّل أخيراً لأنه يستدعي bidi

%% ----------------------------------------------------------- اللغات والخطوط
\ifbx@fr
  \setmainlanguage{french}
  \setotherlanguage[locale=algeria,numerals=maghrib]{arabic}
  \setotherlanguage{english}
\else
  \setmainlanguage[locale=algeria,numerals=maghrib]{arabic}
  \setotherlanguages{french,english}
\fi
% Amiri: يأتي مع TeX Live و Overleaf
\IfFontExistsTF{Amiri-Regular.ttf}
  {\newfontfamily\arabicfont[Script=Arabic,Scale=1.08,Extension=.ttf,
     UprightFont=*-Regular,BoldFont=*-Bold,
     ItalicFont=*-Regular,BoldItalicFont=*-Bold]{Amiri}}
  {\newfontfamily\arabicfont[Script=Arabic,Scale=1.08]{Amiri}}
% \texttt داخل نص عربي: نستعمل Amiri بدل خط أحادي المسافة لا يدعم العربية
\let\arabicfonttt\arabicfont
\let\arabicfontsf\arabicfont

%% ----------------------------------------------------------- الألوان
\definecolor{bxmain}{HTML}{14365D}
\definecolor{bxaccent}{HTML}{C8892B}
\definecolor{bxsol}{HTML}{1E6B3A}
\definecolor{bxpts}{HTML}{B3261E}
\definecolor{bxgrid}{HTML}{BFC8D2}
% \theme{0E7C86} يغيّر اللون الرئيسي، و \theme[C8892B]{0E7C86} اللون الثانوي أيضاً
\newcommand\theme[2][]{\definecolor{bxmain}{HTML}{#2}%
  \if\relax\detokenize{#1}\relax\else\definecolor{bxaccent}{HTML}{#1}\fi}

%% ----------------------------------------------------------- مصطلحات
\ifbx@fr
  \def\bx@republique{République Algérienne Démocratique et Populaire}
  \def\bx@ministere{Ministère de l'Éducation Nationale}
  \def\bx@lbletab{Établissement}
  \def\bx@lblens{Enseignant(e)}
  \def\bx@lblannee{Année scolaire}
  \def\bx@lblniveau{Niveau}
  \def\bx@lblduree{Durée}
  \def\bx@lblaxe{Chapitre}
  \def\bx@lbldate{Date}
  \def\bx@lblexo{Exercice}
  \def\bx@lblsol{Corrigé}
  \def\bx@lblcorrige{Corrigé type et barème}
  \def\bx@lblcorrserie{Éléments de correction}
  \def\bx@lblpage{Page}
  \def\bx@lblof{/}
  \def\bx@lblturn{Tournez la page \(\rightarrow\)}
  \def\bx@lblfin{Fin du sujet — Bon courage}
  \def\bx@lblfinserie{Bon travail}
\else
  \def\bx@republique{الجمهورية الجزائرية الديمقراطية الشعبية}
  \def\bx@ministere{وزارة التربية الوطنية}
  \def\bx@lbletab{المؤسسة}
  \def\bx@lblens{الأستاذ(ة)}
  \def\bx@lblannee{السنة الدراسية}
  \def\bx@lblniveau{المستوى}
  \def\bx@lblduree{المدة}
  \def\bx@lblaxe{المحور}
  \def\bx@lbldate{التاريخ}
  \def\bx@lblexo{التمرين}
  \def\bx@lblsol{الحل}
  \def\bx@lblcorrige{التصحيح النموذجي وسلّم التنقيط}
  \def\bx@lblcorrserie{عناصر الحل}
  \def\bx@lblpage{الصفحة}
  \def\bx@lblof{من}
  \def\bx@lblturn{اقلب الصفحة}
  \def\bx@lblfin{انتهى الموضوع — بالتوفيق}
  \def\bx@lblfinserie{بالتوفيق في العمل}
\fi

%% ----------------------------------------------------------- بيانات الموضوع
\def\bx@dots{\makebox[3cm]{\dotfill}}
\def\bx@etab{\bx@dots}
\def\bx@ens{\bx@dots}
\def\bx@annee{2026/2025}
\def\bx@niveau{}
\def\bx@duree{}
\def\bx@axe{}
\def\bx@titre{}
\newcommand\etablissement[1]{\def\bx@etab{#1}}
\newcommand\enseignant[1]{\def\bx@ens{#1}}
\newcommand\anneescolaire[1]{\def\bx@annee{#1}}
\newcommand\niveau[1]{\def\bx@niveau{#1}}
\newcommand\duree[1]{\def\bx@duree{#1}}
\newcommand\axe[1]{\def\bx@axe{#1}}
\newcommand\titre[1]{\def\bx@titre{#1}}

% الخانة الثانية من السطر الثاني: المدة في الموضوع، المحور في السلسلة
\def\bx@cellB{\ifbx@serie\textbf{\bx@lblaxe:} \bx@axe\else\textbf{\bx@lblduree:} \bx@duree\fi}
\def\bx@fulltitle{\bx@titre\ifbx@sol\ — \ifbx@serie\bx@lblcorrserie\else\bx@lblcorrige\fi\fi}
\def\bx@inforows#1{%  #1 = فاصل الأسطر (\hline أو لا شيء)
    \textbf{\bx@lbletab:} \bx@etab & \textbf{\bx@lblens:} \bx@ens & \textbf{\bx@lblannee:} \bx@annee\\#1
    \textbf{\bx@lblniveau:} \bx@niveau & \bx@cellB & \textbf{\bx@lbldate:} \makebox[1.8cm]{\dotfill}\\#1}
% أعمدة الترويسة (عريض / عادي / ضيق) تُكتب صراحة لتفادي تعارض أسماء الأعمدة مع حزم أخرى

%% --- ترويسة: كلاسيكية
\def\bx@entete@classique{%
  \begin{center}
    {\bfseries\bx@republique}\\[1pt]
    {\small\bx@ministere}
  \end{center}\vspace{-6pt}
  \renewcommand\arraystretch{1.35}%
  \begin{tabularx}{\linewidth}{|>{\hsize=1.25\hsize}X|X|>{\hsize=.75\hsize}X|}\hline
    \bx@inforows{\hline}
  \end{tabularx}\par\vspace{5pt}
  {\centering\color{bxmain}\large\bfseries\bx@fulltitle\par}
  \vspace{2pt}{\color{bxmain}\rule{\linewidth}{1.2pt}}\par\vspace{3pt}}

%% --- ترويسة: ملونة
\def\bx@entete@couleur{%
  \begin{tcolorbox}[enhanced,colback=bxmain,colframe=bxmain,coltext=white,arc=3mm,
      boxrule=0pt,left=4mm,right=4mm,top=1.5mm,bottom=2mm,halign=center,
      underlay={\fill[bxaccent] ([yshift=-0.9mm]frame.south west) rectangle ([yshift=0.0mm]frame.south east);}]
    {\footnotesize\bx@republique\ — \bx@ministere}\par\vspace{2pt}
    {\Large\bfseries\bx@fulltitle}
  \end{tcolorbox}\vspace{-1mm}
  \begin{tcolorbox}[enhanced,colback=bxmain!6,frame hidden,arc=2mm,left=1mm,right=1mm,top=0.5mm,bottom=0.5mm]
    \renewcommand\arraystretch{1.25}\small
    \begin{tabularx}{\linewidth}{>{\hsize=1.25\hsize}XX>{\hsize=.75\hsize}X}
      \bx@inforows{}
    \end{tabularx}
  \end{tcolorbox}\vspace{2pt}}

%% --- ترويسة: مؤطّرة
\def\bx@entete@cadre{%
  \begin{tcolorbox}[enhanced,sharp corners,colback=white,colframe=black,boxrule=1.2pt,
      left=2mm,right=2mm,top=1mm,bottom=1mm,
      borderline={0.4pt}{1.4pt}{black}]
    \centering{\bfseries\bx@republique}\ — {\small\bx@ministere}\par\vspace{2pt}
    \renewcommand\arraystretch{1.3}\small
    \begin{tabularx}{\linewidth}{>{\hsize=1.25\hsize}XX>{\hsize=.75\hsize}X}\toprule
      \bx@inforows{}\bottomrule
    \end{tabularx}\par\vspace{3pt}
    {\large\bfseries\bx@fulltitle\par}
  \end{tcolorbox}\vspace{2pt}}

%% --- ترويسة: ملخص درس
\def\bx@entete@fiche{%
  \begin{tcolorbox}[enhanced,colback=bxmain,colframe=bxmain,coltext=white,arc=3mm,boxrule=0pt,
      left=5mm,right=5mm,top=2mm,bottom=2.5mm,
      underlay={\fill[bxaccent] ([yshift=-1mm]frame.south west) rectangle (frame.south east);}]
    {\small\bfseries\bx@lblfiche\ — \bx@niveau}\hfill{\small\bx@lblens: \bx@ens}\par\vspace{3pt}
    {\centering\LARGE\bfseries\bx@titre\par}
    \ifx\bx@axe\@empty\else{\centering\normalsize\bx@axe\par}\fi
  \end{tcolorbox}\vspace{3pt}}

%% --- ترويسة: نمط البكالوريا
\def\bx@session{جوان 2026}
\newcommand\session[1]{\def\bx@session{#1}}
\def\bx@bacline#1#2{\makebox[\linewidth]{#1\hfill#2}\par}
\def\bx@entete@bac{%
  {\centering\large\bfseries\bx@republique\par}\vspace{3pt}
  \bx@bacline{\bfseries\bx@ministere}{\bfseries\bx@lbletab: \bx@etab}
  \bx@bacline{\bfseries امتحان البكالوريا التجريبي}{\bfseries دورة: \bx@session}
  \bx@bacline{\bfseries الشعبة: \bx@niveau}{\bfseries\bx@lblduree: \bx@duree}
  \bx@bacline{\bfseries\bx@lblens: \bx@ens}{}
  \vspace{2pt}\hrule height 1.2pt\vspace{1.2pt}\hrule height 0.4pt\vspace{5pt}
  {\centering\Large\bfseries\bx@titre\ifbx@sol\ — الإجابة النموذجية وسلّم التنقيط\fi\par}
  \vspace{4pt}\hrule height 0.4pt\vspace{1.2pt}\hrule height 1.2pt\vspace{6pt}
  \ifbx@unique\else{\centering\bfseries على المترشح أن يختار أحد الموضوعين الآتيين:\par}\vspace{4pt}\fi}
% \sujetbac{الأول} يبدأ موضوعاً ويعيد ترقيم التمارين ؛ \finsujetbac{الأول} ينهيه
\newcommand\sujetbac[1]{\par\setcounter{bxexo}{0}\vspace{4pt}
  {\centering\tikz\node[draw,line width=0.9pt,double,double distance=1.2pt,inner xsep=14pt,inner ysep=5pt,
    font=\large\bfseries]{\bx@RL{الموضوع #1}};\par}\vspace{4pt}}
\newcommand\finsujetbac[2][\newpage]{\par\nopagebreak\vspace{2pt plus 6pt}
  {\centering\bfseries انتهى الموضوع #2\par}%
  \if\relax\detokenize{#1}\relax\bx@waraqa\fi#1}% رمز الورقة الذكية مرة واحدة: بعد آخر موضوع
\ifbx@bac
  \geometry{top=1.6cm,bottom=2.1cm,left=1.7cm,right=1.7cm,footskip=0.85cm}
  \AddToHook{shipout/background}{\put(0,0){\begin{tikzpicture}[remember picture,overlay]
    \draw[line width=0.9pt] ([xshift=1cm,yshift=-1cm]current page.north west)
      rectangle ([xshift=-1cm,yshift=0.75cm]current page.south east);\end{tikzpicture}}}
\fi

%% --- ترويسة: عصرية (moderne)
\def\bx@entete@moderne{%
  \begin{tcolorbox}[enhanced,colback=white,frame hidden,boxrule=0pt,sharp corners,
      left=1mm,right=1mm,top=1.5mm,bottom=1.5mm,
      borderline north={3pt}{0pt}{bxmain},borderline south={1pt}{0pt}{bxaccent}]
    {\footnotesize\color{bxmain!75!black}\bx@republique\hfill\bx@ministere}\par\vspace{4pt}
    {\centering\color{bxmain}\LARGE\bfseries\bx@fulltitle\par}\vspace{4pt}
    \renewcommand\arraystretch{1.2}\small
    \begin{tabularx}{\linewidth}{>{\hsize=1.25\hsize}XX>{\hsize=.75\hsize}X}
      \bx@inforows{}
    \end{tabularx}
  \end{tcolorbox}\vspace{2pt}}

\newcommand\entete{%
  \begingroup\setlength\parindent{0pt}%
  \ifbx@moderne\bx@entete@moderne\else
  \ifbx@bac\bx@entete@bac\else
  \ifbx@fiche\bx@entete@fiche\else
  \ifbx@couleur\bx@entete@couleur\else\ifbx@cadre\bx@entete@cadre\else\bx@entete@classique\fi\fi\fi\fi\fi
  \endgroup
  \ifbx@colonnes\begin{multicols}{2}\fi}
\setlength\columnsep{7mm}
\setlength\columnseprule{0.4pt}
\def\columnseprulecolor{\color{bxmain!50}}
\AtBeginDocument{\ifbx@fr\else\RTLmulticolcolumns\fi}

%% ----------------------------------------------------------- التمارين
\newcounter{bxexo}
\ifbx@fr
  \def\bx@ordinal#1{\number#1}
  \def\bx@pts#1{\IfStrEqCase{#1}{{1}{1 point}{0.5}{0,5 point}}[#1 points]}
  \def\bx@side{left}\def\bx@far{right}
\else
  \def\bx@ordinal#1{\ifbx@serie\number#1\else\ifcase#1\or الأول\or الثاني\or الثالث\or الرابع\or
     الخامس\or السادس\or السابع\or الثامن\else\number#1\fi\fi}
  \def\bx@pts#1{\IfStrEqCase{#1}{{1}{نقطة واحدة}{2}{نقطتان}{11}{11 نقطة}{12}{12 نقطة}%
    {13}{13 نقطة}{14}{14 نقطة}{15}{15 نقطة}{16}{16 نقطة}{20}{20 نقطة}}[\LR{#1} نقاط]}% \LR: «3.5» لا تنقلب «5.3»
  \def\bx@side{right}\def\bx@far{left}
\fi
% عنوان التمرين: «التمرين الأول (5 نقاط)» أو «التمرين 3: عنوان»
\def\bx@exotitle#1#2{\bx@lblexo\ \bx@ordinal{\value{bxexo}}%
  \ifbx@bac:\IfValueT{#1}{\ (\ifbx@fr\IfInteger{#1}{\ifnum#1<10 0\fi}{}#1\else\LR{\IfInteger{#1}{\ifnum#1<10 0\fi}{}#1}\fi\ نقاط)}%
  \else\IfValueT{#1}{\IfStrEq{#1}{}{}{\ (\bx@pts{#1})}}\IfValueT{#2}{: #2}\fi}

\tcbset{bx@exo couleur/.style={enhanced,breakable,colback=bxmain!3,colframe=bxmain,
    boxrule=0pt,frame hidden,arc=0pt,
    borderline \ifbx@fr west\else east\fi={2.5pt}{0pt}{bxmain},
    left=3mm,right=3mm,top=4.5mm,bottom=2mm,before skip=9pt,after skip=5pt,
    attach boxed title to top \bx@side={xshift=0mm,yshift=-2.6mm},
    boxed title style={colback=bxmain,colframe=bxmain,boxrule=0pt,arc=1.2mm,
      left=2.5mm,right=2.5mm,top=0.6mm,bottom=0.6mm},
    coltitle=white,fonttitle=\bfseries},
  bx@exo cadre/.style={enhanced,breakable,interior hidden,boxrule=0pt,frame hidden,
    borderline={0.5pt}{0pt}{black!80},sharp corners,left=3mm,right=3mm,top=4.5mm,bottom=2mm,before skip=10pt,after skip=4pt,
    attach boxed title to top \bx@side={xshift=\ifbx@fr 5mm\else -5mm\fi,yshift=-2.6mm},
    boxed title style={colback=white,boxrule=0pt,frame hidden,
      borderline={0.5pt}{0pt}{black!80},sharp corners,
      left=2mm,right=2mm,top=0.5mm,bottom=0.5mm},
    coltitle=black,fonttitle=\bfseries}}

% سطر الختام في التصميمين المؤطَّرين (الموضوع المركّب): يُرسم تحت إطار آخر تمرين دون أن يحجز مكاناً،
% فلا ينتقل وحده إلى صفحة فارغة حين ينتهي الإطار في أسفل الصفحة. رقم آخر تمرين يُحفظ في ملف aux
% (تصريف ثانٍ، كما في «الصفحة 1 من 3»). مع إطار الورقة الذكية نعود إلى السطر العادي.
\def\bx@lastexo{0}
\ifbx@fr\def\bx@compass{west}\else\def\bx@compass{east}\fi
\newif\ifbx@finaldrawn
\tcbset{bx@mk/.style={},
  % في جهة بداية السطر (يمين العربية) حتى لا يلامس رقم الصفحة في وسط التذييل
  bx@final/.style={underlay unbroken and last={\node[anchor=north \bx@compass,inner sep=0pt,text=bxmain,font=\small\bfseries]
    at ([yshift=-5pt]frame.south \bx@compass) {\bx@RL{\ifbx@serie\bx@lblfinserie\else\bx@lblfin\fi}};}}}
\def\bx@mkstyle{\ifbx@murakkab\ifx\bx@waraqa\@empty\ifnum\value{bxexo}=\bx@lastexo\relax
  \global\bx@finaldrawntrue\tcbset{bx@mk/.style={bx@final}}\fi\fi\fi}
% \begin{exercice}[5]  أو  \begin{exercice}[5][عنوان]  أو  \begin{exercice}[][عنوان]
% الفراغ قبل التمرين: 7pt عادةً، وأوسع في الموضوع المُركَّب (التمرين الأول يلي الترويسة مباشرة)
\def\bx@exogap#1{\ifbx@murakkab\ifnum\value{bxexo}>1 \par\addvspace{15pt plus 5pt minus 3pt}\else\par\addvspace{#1}\fi
  \needspace{6\baselineskip}\else\par\addvspace{#1}\fi}
\NewDocumentEnvironment{exercice}{oo}
  {\stepcounter{bxexo}%
   \def\bx@tt{\bx@exotitle{#1}{#2}}%
   \ifbx@couleur
     \ifbx@murakkab\bx@exogap{0pt}\fi\bx@mkstyle
     \tcolorbox[bx@exo couleur,bx@mk,title={\bx@tt}]%
   \else\ifbx@cadre
     \ifbx@murakkab\bx@exogap{0pt}\fi\bx@mkstyle
     \tcolorbox[bx@exo cadre,bx@mk,title={\bx@tt}]%
   \else\ifbx@moderne
     \bx@exogap{9pt}\needspace{3\baselineskip}\noindent\bx@modtitle{#1}{#2}\par\nobreak\vspace{3pt}%
   \else
     \bx@exogap{7pt}\noindent
     \ifbx@bac{\bfseries\large\bx@tt}\else{\color{bxmain}\bfseries\bx@tt}\fi\par\nobreak\vspace{2pt}%
   \fi\fi\fi}
  {\ifbx@couleur\endtcolorbox\else\ifbx@cadre\endtcolorbox\else\par\fi\fi}

% عنوان التمرين في التصميم العصري: [قرص «التمرين الأول»] [شارة النقاط] العنوان ———
% (عُقد TikZ تُنضَّد LTR، لذا يُلفّ النص العربي بـ \bx@RL)
\def\bx@modtitle#1#2{%
  \tikz[baseline=(t.base)]\node[fill=bxmain,text=white,rounded corners=1.8mm,inner xsep=7pt,
    inner ysep=2.6pt,font=\bfseries](t){\bx@RL{\bx@lblexo\ \bx@ordinal{\value{bxexo}}}};%
  \IfValueT{#1}{\IfStrEq{#1}{}{}{\ \tikz[baseline=(p.base)]\node[draw=bxaccent,line width=0.8pt,
    text=bxaccent!75!black,rounded corners=1.8mm,inner xsep=5pt,inner ysep=2pt,
    font=\small\bfseries](p){\bx@RL{\bx@pts{#1}}};}}%
  \IfValueT{#2}{\ {\color{bxmain}\bfseries #2}}%
  \ {\color{bxmain!25}\leaders\hrule height 0.8pt\hfill\kern0pt}}

% الأسئلة: 1) 2) …  ثم أ) ب) ج) …
\ifbx@fr
  \newlist{questions}{enumerate}{2}
  \setlist[questions,1]{label=\textbf{\arabic*)},leftmargin=*,itemsep=2pt,topsep=2pt}
  \setlist[questions,2]{label=\alph*),leftmargin=*,itemsep=1pt,topsep=1pt}
\else
  \def\bx@harf#1{\ifcase#1\or أ\or ب\or ج\or د\or هـ\or و\or ز\or ح\fi}
  \def\bxharf#1{\expandafter\bx@harf\csname c@#1\endcsname}
  \AddEnumerateCounter{\bxharf}{\bx@harf}{هـ}
  \newlist{questions}{enumerate}{2}
  \setlist[questions,1]{label=\textbf{\arabic*)},leftmargin=*,itemsep=2pt,topsep=2pt}
  \setlist[questions,2]{label=\bxharf*),leftmargin=*,itemsep=1pt,topsep=1pt}
\fi
% أسئلة فرعية مستقلة: أ) ب) ج) … (Fr: a) b) c)) — يستعملها مُوحِّد المُركِّب بدل الترقيم اليدوي
\newlist{harfs}{enumerate}{2}
\ifbx@fr\setlist[harfs]{label=\alph*),leftmargin=*,itemsep=1pt,topsep=1pt}
\else\setlist[harfs]{label=\bxharf*),leftmargin=*,itemsep=1pt,topsep=1pt}\fi
% bxfit: شكل لا يتجاوز عرض السطر أو العمود (يُصغَّر عند الحاجة فقط)
\RequirePackage{adjustbox}
\newenvironment{bxfit}{\adjustbox{max width=\linewidth}\bgroup}{\egroup}

%% ----------------------------------------------------------- الحلول
% \begin{solution} ... \end{solution}  : لا تظهر إلا في corrige.tex
% \pts{0.5} : علامة سلّم التنقيط في آخر السطر
\NewEnviron{solution}{%
  \ifbx@sol
    \par\vspace{2pt}\noindent
    {\color{bxsol}\bfseries\small\bx@lblsol:}\par\nobreak
    {\small\setlength\parskip{2pt}\BODY\par}%
    \vspace{3pt}{\color{bxsol!40}\rule{\linewidth}{0.4pt}}\par
  \fi}
% (يُرسم بـ TikZ لأن تلوين النص داخل فقرة RTL يتسرّب إلى بقية السطر)
% ينتهي السطر بالعلامة؛ إن لم يتسع لها تنتقل إلى سطر جديد. يبتلع \\ الذي يليه.
\newcommand\pts[1]{\ifbx@sol
  {\unskip\nobreak\hfil\penalty50\hskip1.5em\hbox{}\nobreak\hfil
   \tikz[baseline=(bxp.base)]\node[inner sep=0pt,text=bxpts,font=\small](bxp){$\mathbf{[#1]}$};%
   \parfillskip=0pt\finalhyphendemerits=0\par}%
  \expandafter\bx@eatnl\fi}
\def\bx@eatnl{\@ifnextchar\\{\@gobble}{}}

%% ----------------------------------------------------------- مساعدات
% الأشكال والجداول الرياضية تُرسم من اليسار إلى اليمين دائماً
\ifbx@fr
  \newenvironment{figltr}{\begin{center}}{\end{center}}
  \newcommand\ltr[1]{#1}
\else
  \newenvironment{figltr}{\begin{center}\begin{LTR}}{\end{LTR}\end{center}}
  \newcommand\ltr[1]{\LR{#1}}
\fi
% شكل بجانب نص: \begin{cotecote}{0.55}{نص}{شكل}
\newcommand\cotecote[3]{\par\noindent
  \begin{minipage}[t]{#1\linewidth}\vspace{0pt}#2\end{minipage}\hfill
  \begin{minipage}[t]{\dimexpr\linewidth-#1\linewidth-4mm\relax}\vspace{0pt}\centering#3\end{minipage}\par}
% إطار لمعطيات أو تذكير
\newtcolorbox{encadre}[1][]{enhanced,colback=bxmain!5,colframe=bxmain!60,boxrule=0.4pt,arc=1.5mm,
  left=2mm,right=2mm,top=1mm,bottom=1mm,before skip=4pt,after skip=4pt,#1}

% أنماط TikZ مشتركة
\tikzset{
  bx axes/.style={->,>={Stealth[length=2mm]},thick},
  bx grid/.style={bxgrid,very thin},
  bx curve/.style={very thick,bxmain,smooth},
  bx curve2/.style={very thick,bxaccent,smooth},
  bx point/.style={circle,fill=bxmain,inner sep=1.4pt},
  bx ball/.style={circle,shading=ball,minimum size=6.5mm,inner sep=0pt,font=\footnotesize\bfseries,text=white},
}
% شبكة ومحوران: \bxrepere{xmin}{xmax}{ymin}{ymax}
\newcommand\bxrepere[4]{%
  \draw[bx grid] (#1,#3) grid (#2,#4);
  \draw[bx axes] (#1,0)--(#2+0.4,0) node[below left,font=\scriptsize]{$x$};
  \draw[bx axes] (0,#3)--(0,#4+0.4) node[below left,font=\scriptsize]{$y$};
  \foreach \bxk in {#1,...,#2}{\ifnum\bxk=0\else\node[below,font=\tiny,fill=white,inner sep=1pt] at (\bxk,-0.05){$\bxk$};\fi}
  \foreach \bxk in {#3,...,#4}{\ifnum\bxk=0\else\node[left,font=\tiny,fill=white,inner sep=1pt] at (-0.05,\bxk){$\bxk$};\fi}
  \node[below left,font=\tiny] at (0,0){$O$};}

\newcommand\R{\mathbb{R}}
\newcommand\N{\mathbb{N}}
\newcommand\Z{\mathbb{Z}}
\newcommand\Q{\mathbb{Q}}
\newcommand\C{\mathbb{C}}
\newcommand\D{\mathbb{D}}
\newcommand\vect[1]{\overrightarrow{#1}}
\newcommand\repere{\left(O;\vec{\imath},\vec{\jmath}\right)}
\newcommand\repereortho{\left(O;\vec{u},\vec{v}\right)}
\newcommand\e{\mathrm{e}}
\newcommand\im{\mathrm{i}}
\newcommand\dx{\,\mathrm{d}x}
% القوس \wideparen{AB} (من yhmath/fourier): يكتبه المؤلفون كثيراً في الهندسة
\providecommand\wideparen[1]{\overset{\frown}{#1}}

%% ----------------------------------------------------------- الورقة الذكية (منصة البيان)
% \waraqa{رابط}{رمز} في رأس الملف: يطبع في آخر الموضوع إطاراً صغيراً فيه رمز QR خاص بالقسم.
% بعد الامتحان يمسحه التلميذ فيصحّح ورقته بنفسه بسلّم التنقيط، ويستلم الأستاذ تقريراً مجهول الهوية.
% لا يظهر في التصحيح (corrige). يولّده زر «ورقة ذكية» في المكتبة أو المُركِّب.
\RequirePackage{qrcode}
\def\bx@waraqa{}
\newcommand\waraqa[2]{\gdef\bx@waraqa{\bx@waraqabox{#1}{#2}}}
\def\bx@waraqabox#1#2{\ifbx@sol\else\par\nopagebreak\vspace{6pt}\noindent
  \begin{tcolorbox}[enhanced,colback=white,colframe=bxmain!55,boxrule=0.6pt,arc=2mm,
      left=2.5mm,right=2.5mm,top=1.2mm,bottom=1.2mm,before skip=0pt,after skip=2pt]
    \begin{minipage}[c]{\dimexpr\linewidth-2.1cm\relax}\small
      \ifbx@fr
        \textbf{Après l'épreuve :} scanne ce code pour corriger ta copie toi-même avec le barème,
        et aider ton professeur à voir ce qui est à revoir. Code : \textbf{#2}
      \else
        \textbf{بعد الامتحان:} امسح الرمز لتصحّح ورقتك بنفسك بسلّم التنقيط، فيعرف أستاذك ما يحتاج القسم إلى مراجعته.
        رمز الورقة: \textbf{\LR{#2}}
      \fi
    \end{minipage}\hfill
    \begin{minipage}[c]{1.8cm}\centering
      \ifbx@fr\qrcode[height=1.75cm,level=M]{#1}\else\LR{\qrcode[height=1.75cm,level=M]{#1}}\fi
    \end{minipage}
  \end{tcolorbox}\fi}

% سطر واحد دون فراغات بيئة center، حتى لا ينتقل وحده إلى صفحة جديدة
% الملخصات والكتيّبات والبحوث لا تحتاج سطر الختام
\newcommand\finsujet{\par\ifbx@colonnes\end{multicols}\fi
  \immediate\write\@auxout{\gdef\string\bx@lastexo{\the\value{bxexo}}}%
  \ifbx@fiche\else\ifbx@livret\else\ifbx@finaldrawn\else
  % سطر الختام لا ينتقل وحده إلى صفحة جديدة (إطار الورقة الذكية، إن وُجد، يمكنه أن ينتقل معه)
  \ifx\bx@waraqa\@empty\nopagebreak[4]\fi\vspace{4pt plus 1fill}
  \bx@waraqa\nopagebreak[4]
  {\centering\color{bxmain}\bfseries\ifbx@serie\bx@lblfinserie\else\bx@lblfin\fi\par}\fi\fi\fi}

%% ----------------------------------------------------------- الدروس والكتيّبات والبحوث
% اتجاه النص داخل عُقد TikZ: \bx@RL لسطر واحد، والنمط bx rtl لعقدة متعددة الأسطر
\def\bx@RL#1{\ifbx@fr#1\else\RL{#1}\fi}
\def\bx@setrtl{\ifbx@fr\else\setRTL\fi}
\tikzset{bx rtl/.style={execute at begin node=\bx@setrtl}}

% صناديق مرقّمة: تعريف، خاصية، مبرهنة، مثال، طريقة، ملاحظة
\def\bx@boxtitle#1#2{#1~\thetcbcounter\if\relax\detokenize{#2}\relax\else: #2\fi}
\tcbset{bx@env/.style={enhanced,arc=1.5mm,boxrule=0pt,frame hidden,
    left=3mm,right=3mm,top=1.2mm,bottom=1.2mm,before skip=6pt,after skip=6pt,
    fonttitle=\bfseries,coltitle=#1,colback=#1!5,
    borderline \ifbx@fr west\else east\fi={3pt}{0pt}{#1},
    title style={fill=#1!14},toptitle=0.6mm,bottomtitle=0.6mm}}
\colorlet{bxdef}{bxmain}
\colorlet{bxprop}{bxsol}
\definecolor{bxthm}{HTML}{8E2B2B}
\definecolor{bxex}{HTML}{55606E}
\colorlet{bxmeth}{bxaccent!85!black}
\newtcolorbox[auto counter]{definition}[1][]{bx@env=bxdef,title={\bx@boxtitle{\bx@lbldef}{#1}}}
\newtcolorbox[auto counter]{propriete}[1][]{bx@env=bxprop,title={\bx@boxtitle{\bx@lblprop}{#1}}}
\newtcolorbox[auto counter]{theoreme}[1][]{bx@env=bxthm,title={\bx@boxtitle{\bx@lblthm}{#1}}}
\newtcolorbox[auto counter]{exemple}[1][]{bx@env=bxex,title={\bx@boxtitle{\bx@lblex}{#1}}}
\newtcolorbox[auto counter]{methode}[1][]{bx@env=bxmeth,title={\bx@boxtitle{\bx@lblmeth}{#1}}}
\newtcolorbox{remarque}{enhanced,colback=bxaccent!8,frame hidden,boxrule=0pt,arc=1.5mm,
  left=3mm,right=3mm,top=1mm,bottom=1mm,before skip=5pt,after skip=5pt,
  fontupper=\small,before upper={\textbf{\bx@lblrem:}\ }}
\ifbx@fr
  \def\bx@lbldef{Définition}\def\bx@lblprop{Propriété}\def\bx@lblthm{Théorème}
  \def\bx@lblex{Exemple}\def\bx@lblmeth{Méthode}\def\bx@lblrem{Remarque}
  \def\bx@lblfiche{Fiche de cours}\def\bx@lblsommaire{Sommaire}\def\bx@lblrefs{Références}
\else
  \def\bx@lbldef{تعريف}\def\bx@lblprop{خاصية}\def\bx@lblthm{مبرهنة}
  \def\bx@lblex{مثال}\def\bx@lblmeth{طريقة}\def\bx@lblrem{ملاحظة}
  \def\bx@lblfiche{ملخص الدرس}\def\bx@lblsommaire{المحتويات}\def\bx@lblrefs{المراجع}
\fi

% عنوان قسم مرقّم يُضاف إلى الفهرس: \partie{العنوان}
\newcounter{bxpartie}
\newcommand\partie[1]{\par\addvspace{10pt}\refstepcounter{bxpartie}%
  \addcontentsline{toc}{section}{\protect\numberline{\thebxpartie}#1}%
  \begin{tcolorbox}[enhanced,colback=bxmain!8,frame hidden,boxrule=0pt,arc=2mm,
      left=2mm,right=2mm,top=1.2mm,bottom=1.2mm,before skip=4pt,after skip=6pt,
      borderline south={1.2pt}{0pt}{bxmain}]
    \Large\bfseries\color{bxmain}\leavevmode % تبدأ الفقرة قبل tikz وإلا صار السطر من اليسار إلى اليمين
    \tikz[baseline=(n.base)]\node[circle,fill=bxmain,text=white,inner sep=2.5pt,minimum size=7mm,font=\normalsize\bfseries](n){\thebxpartie};%
    \ #1
  \end{tcolorbox}\nobreak}
\newcommand\souspartie[1]{\par\addvspace{6pt}{\large\bfseries\color{bxmain}#1}\par\nobreak\vspace{2pt}}

% فهرس المحتويات
\newcommand\sommaire{%
  \begin{tcolorbox}[enhanced,colback=bxmain!4,colframe=bxmain!40,boxrule=0.5pt,arc=2mm,
      title={\bx@lblsommaire},fonttitle=\bfseries\large,colbacktitle=bxmain,coltitle=white]
    \@starttoc{toc}
  \end{tcolorbox}}

% غلاف كتيّب أو بحث: \couverture[رسم TikZ زخرفي (اختياري)]
\newcommand\couverture[1][]{%
  \thispagestyle{empty}%
  \begin{tikzpicture}[remember picture,overlay]
    \fill[bxmain] (current page.north west) rectangle ([yshift=-12.5cm]current page.north east);
    \fill[bxaccent] ([yshift=-12.5cm]current page.north west) rectangle ([yshift=-12.9cm]current page.north east);
    \begin{scope}[white,opacity=.10,line width=1.2pt]
      \foreach \r in {1.5,3,...,12}\draw ([xshift=3cm,yshift=-12.5cm]current page.north west) circle (\r);
      \draw[shift={([yshift=-4.4cm]current page.north west)},domain=0:21,samples=160,smooth]
        plot (\x,{0.7*sin(1.5*\x r)});
      \draw[shift={([yshift=-10.6cm]current page.north west)},domain=0:21,samples=160,smooth]
        plot (\x,{0.5*cos(2*\x r)});
    \end{scope}
    % عُقد TikZ تُنضَّد من اليسار إلى اليمين: نفرض اتجاه RTL على كل نص عربي فيها
    \node[text=bxaccent!60!white,font=\large\bfseries] at ([yshift=-2.2cm]current page.north) {\bx@RL{\bx@republique}};
    \node[text=white,font=\small] at ([yshift=-2.9cm]current page.north) {\bx@RL{\bx@ministere}};
    \node[bx rtl,text=white,font=\fontsize{30}{40}\selectfont\bfseries,align=center,text width=16cm]
      at ([yshift=-6.6cm]current page.north) {\bx@titre};
    \node[bx rtl,text=white,font=\Large,align=center,text width=15cm]
      at ([yshift=-9.4cm]current page.north) {\bx@axe};
    \node[fill=white,text=bxmain,rounded corners=4pt,inner sep=6pt,font=\large\bfseries]
      at ([yshift=-11.2cm]current page.north) {\bx@RL{\bx@niveau}};
    \node[font=\large,text=bxmain] at ([yshift=3.7cm]current page.south) {\bx@RL{\bfseries\bx@ens}};
    \node[font=\normalsize,text=bxmain] at ([yshift=3.0cm]current page.south) {\bx@RL{\bx@etab\ — \bx@annee}};
    \begin{scope}[shift={([yshift=-19.2cm]current page.north)}]#1\end{scope}
  \end{tikzpicture}%
  \null\newpage}

% قائمة مراجع بسيطة
\newenvironment{references}{\partie{\bx@lblrefs}\begin{enumerate}[label={[\arabic*]},leftmargin=*,itemsep=2pt]\small}{\end{enumerate}}

%% ----------------------------------------------------------- التذييل
\pagestyle{fancy}\fancyhf{}
\renewcommand\headrulewidth{0pt}
\fancyfoot[C]{\small\bx@lblpage\ \thepage\ \bx@lblof\ \pageref{LastPage}}
\fancyfoot[R]{\small\ifbx@fr\else\bx@turnmark\fi}
\fancyfoot[L]{\small\ifbx@fr\bx@turnmark\fi}
\def\bx@turnmark{\ifnum\getpagerefnumber{LastPage}>\value{page}%
  \textit{\bx@lblturn}\fi}
\fancypagestyle{plain}{}
% ترويسة جارية ابتداءً من الصفحة الثانية (bac و moderne)، كما في أوراق البكالوريا:
% «اختبار في مادة: الرياضيات / الشعبة: … / دورة …»
\newif\ifbx@runhead
\ifbx@bac\bx@runheadtrue\fi
\ifbx@moderne\bx@runheadtrue\fi
\ifbx@runhead
  \geometry{headheight=14pt,headsep=9pt}
  \ifbx@bac\geometry{top=2.05cm,bottom=1.85cm,footskip=0.7cm}\else\geometry{top=1.7cm}\fi
  \fancyhead[C]{\ifnum\value{page}>1 \small\bfseries\ifbx@bac\color{black}\else\color{bxmain}\fi
    \ifbx@bac\bx@titre\ / الشعبة: \bx@niveau\ / البكالوريا التجريبية: \bx@session
    \else\bx@titre\ — \bx@niveau\fi\fi}
  \renewcommand\headrule{\ifnum\value{page}>1 \hrule height 0.5pt\fi}
\fi

\setlength\parindent{0pt}
\setlength\parskip{2pt}
\linespread{1.02}
\g@addto@macro\normalsize{\setlength\abovedisplayskip{4pt plus 2pt}%
  \setlength\belowdisplayskip{4pt plus 2pt}%
  \setlength\abovedisplayshortskip{2pt}\setlength\belowdisplayshortskip{2pt}}

%% =====================================================================
%%  طبقة التوافق مع كتب «البيان» (1AS و BAC)
%%  تسمح بنقل تمارين الكتب وحلولها كما هي إلى المكتبة دون إعادة كتابة.
%%  كل أمر هنا مُعرَّف بـ \providecommand حتى لا يتعارض مع تعريف في الوثيقة.
%% =====================================================================
% --- ألوان الكتب
\definecolor{ramiNavy}{HTML}{0B2545}\definecolor{ramiBlue}{HTML}{13315C}
\definecolor{ramiTeal}{HTML}{0E7C86}\definecolor{ramiOrange}{HTML}{D9622B}
\definecolor{ramiGreen}{HTML}{2A9D8F}\definecolor{ramiRed}{HTML}{B5303A}
\definecolor{ramiGold}{HTML}{E9A93B}\definecolor{ramiPurple}{HTML}{5E548E}
\definecolor{ramiGray}{HTML}{5C677D}
% --- اختصارات رياضية
\providecommand\CC{\mathbb{C}}
\providecommand\ii{\mathrm{i}}
\providecommand\dd{\,\mathrm{d}}
\providecommand\vi{\vec{\imath}}
\providecommand\vj{\vec{\jmath}}
\providecommand\vzero{\vec{0}}
\providecommand\xy[2]{(#1\,;\,#2)}                 % إحداثيات نقطة: \xy{2}{-1}
\providecommand\dist{\operatorname{d}}
\providecommand\Cnp[2]{C_{#1}^{#2}}
\providecommand\Anp[2]{A_{#1}^{#2}}
\providecommand\abs[1]{\left|#1\right|}
\providecommand\norm[1]{\left\Vert#1\right\Vert}
\providecommand\limx[1]{\lim\limits_{x\to #1}}
\providecommand\hd[1]{\textcolor{white}{\bfseries #1}}
\providecommand\PGCD{\operatorname{PGCD}}
\providecommand\PPCM{\operatorname{PPCM}}
% --- أدوات TikZ
\providecommand\rAxes[4]{%  معلم بشبكة: \rAxes{xmin}{xmax}{ymin}{ymax}
  \draw[gray!30,very thin] (#1,#3) grid (#2,#4);
  \draw[->,ramiGray,line width=0.8pt] (#1,0)--({#2+0.4},0) node[right] {$x$};
  \draw[->,ramiGray,line width=0.8pt] (0,#3)--(0,{#4+0.4}) node[above] {$y$};}
\providecommand\rAxesNoGrid[4]{%
  \draw[->,ramiGray,line width=0.8pt] (#1,0)--({#2+0.4},0) node[right] {$x$};
  \draw[->,ramiGray,line width=0.8pt] (0,#3)--(0,{#4+0.4}) node[above] {$y$};}
\providecommand\rPt[4][ramiNavy]{\fill[#1] (#2) circle (2.4pt) node[#3] {$#4$};}
\providecommand\rRight[3]{\draw[ramiNavy,line width=0.6pt] ($(#2)!0.28cm!(#1)$) --
  ($($(#2)!0.28cm!(#1)$)+($(#2)!0.28cm!(#3)$)-(#2)$) -- ($(#2)!0.28cm!(#3)$);}
\newenvironment{shakl}{\par\medskip\begin{LTR}\centering}{\end{LTR}\par\medskip}
% --- أنماط TikZ للكتب
\tikzset{
  rvec/.style={-{Stealth[length=2.7mm]},line width=1.6pt},
  rcurve/.style={line width=1.7pt,smooth,samples=90},
  rline/.style={line width=1.5pt},
  rdash/.style={dashed,ramiGray,line width=0.8pt},
  rlabel/.style={font=\footnotesize\bfseries},
}
% --- علامات النقاط: تظهر في التصحيح فقط (مثل \pts). داخل صيغة رياضية تُكتب في السطر نفسه.
\newcommand\bx@ptsinline[1]{\ifbx@sol\qquad\textcolor{bxpts}{\mathbf{[#1]}}\fi}
\providecommand\nuqta[1]{\ifmmode\bx@ptsinline{#1}\else\pts{#1}\fi}
\providecommand\radarnuqta[1]{\ifmmode\bx@ptsinline{#1}\else\pts{#1}\fi}
% --- صناديق الإرشاد داخل الحلول
\newcommand\bx@sidebox[3]{\begin{tcolorbox}[enhanced,frame hidden,boxrule=0pt,sharp corners,
  colback=#1!5,borderline \ifbx@fr west\else east\fi={2.2pt}{0pt}{#1},
  left=6pt,right=8pt,top=3pt,bottom=3pt,before skip=4pt,after skip=4pt]%
  \textcolor{#1}{\bfseries #2}\ #3\end{tcolorbox}}
\providecommand\tadhkir[1]{\bx@sidebox{ramiTeal}{تذكير:}{#1}}
\providecommand\limadha[1]{\bx@sidebox{ramiBlue}{لماذا هذه الطريقة؟}{#1}}
\providecommand\tariqaukhra[1]{\bx@sidebox{ramiPurple}{طريقة أخرى:}{#1}}
\providecommand\tahaqquq[1]{\bx@sidebox{ramiGreen!70!black}{تحقّق سريع:}{#1}}
\providecommand\fakh[1]{\bx@sidebox{ramiRed}{فخّ شائع:}{#1}}
\providecommand\vstep[1]{\par\smallskip\textcolor{ramiTeal}{\bfseries$\blacktriangleleft$\ #1}\par\nopagebreak[4]}
\providecommand\khatwa[1]{\par\smallskip\textcolor{ramiTeal}{\bfseries$\blacktriangleleft$\ #1}\par\nopagebreak[4]}
\newtcolorbox{masyada}[1][]{enhanced,breakable,arc=3pt,boxrule=0.8pt,colframe=ramiRed,colback=ramiRed!4,
  left=8pt,right=8pt,top=6pt,bottom=5pt,before skip=5pt,after skip=5pt,
  fonttitle=\bfseries\small,title={مصيدة\if\relax\detokenize{#1}\relax\else: #1\fi},
  colbacktitle=ramiRed,coltitle=white}
% «هل تعلم؟» و«نصيحة» من صناديق الكتب
\newtcolorbox{maaloma}[1][]{enhanced,breakable,arc=3pt,boxrule=0.6pt,colframe=ramiTeal,colback=ramiTeal!5,
  left=8pt,right=8pt,top=5pt,bottom=5pt,before skip=5pt,after skip=5pt,fonttitle=\bfseries\small,
  colbacktitle=ramiTeal,coltitle=white,title={هل تعلم؟\if\relax\detokenize{#1}\relax\else\ #1\fi}}
\newtcolorbox{nasiha}[1][]{enhanced,breakable,arc=3pt,boxrule=0.6pt,colframe=ramiGreen!80!black,colback=ramiGreen!6,
  left=8pt,right=8pt,top=5pt,bottom=5pt,before skip=5pt,after skip=5pt,fonttitle=\bfseries\small,
  colbacktitle=ramiGreen!80!black,coltitle=white,title={نصيحة\if\relax\detokenize{#1}\relax\else\ #1\fi}}
% --- الحل المفصّل لموضوع كامل: لا يظهر إلا في corrige.tex
\NewEnviron{hall}[1][]{\ifbx@sol
  \begin{tcolorbox}[enhanced,breakable,colframe=bxsol,colback=bxsol!3,boxrule=0.8pt,arc=2mm,
      fonttitle=\bfseries,colbacktitle=bxsol,coltitle=white,
      title={الحل المفصّل\if\relax\detokenize{#1}\relax\else: #1\fi}]
    \BODY
  \end{tcolorbox}\fi}
% --- أوامر تنسيق الكتب التي لا معنى لها هنا
\providecommand\rneedspace[1]{\needspace{#1}}
\providecommand\trackRescue{}\providecommand\trackMastery{}\providecommand\trackElite{}
\providecommand\bacendofsubject{}\providecommand\bacinteha{}
\providecommand\bacturnpage{}\providecommand\baciqlib{}
\providecommand\topictag[1]{}\providecommand\bacbadge[1]{}
% بكالوريا بموضوع واحد: يحذف سطر «على المترشح أن يختار…»
\newif\ifbx@unique
\newcommand\sujetunique{\bx@uniquetrue}
\endinput
