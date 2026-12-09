\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{tehran-thesis}
              [2026/12/10 v2.0
 Persian & Bilingual thesis document class in XeLaTeX for University of Tehran (Community Edition)]
%%
%% Modified By: Tehran Thesis — Community Edition (2026 Modernization)
%%   - Added full support for BSc, MSc, and PhD degree profiles
%%   - Fixed advisor display on inner Persian titlePage
%%   - Added gender-neutral / configurable student honorific and dynamic college/faculty titles
%%   - Added support for multiple internal/external judges and PhD publications page
%%   - Added English-primary thesis mode (enmain) and optional page toggles
%%
%% Upstream Modified By: Matin Moradi (CVL-UT/Tehran-Thesis-FNST)
%% Author: Sina Momken
%% Base author: M.Amintoosi
%%
%% Copyright © 2026      Tehran Thesis — Community Edition contributors
%% Copyright © 2026      by Matin Moradi (customization for FNST)
%% Copyright © 2019-     by Hadi Safari (tehran-thesis)
%% Copyright © 2017-     by Sina Momken (tehran-thesis)
%% Copyright © 2012-2012 by Mahmood Amintoosi (IUST-Thesis)
%% Copyright © 2011-2012 by Vahid Damanafshan (Tabriz_thesis)
%% Copyright © 2008-2011 by Vafa Khalighi (xepersian-thesis.cls)
%%
%% Distributable under GNU GENERAL PUBLIC LICENSE Version 3.
%%

\newif\if@bscthesis
\@bscthesisfalse
\DeclareOption{bsc}{\@bscthesistrue}

\newif\if@mscthesis
\@mscthesisfalse
\DeclareOption{msc}{\@mscthesistrue}

\newif\if@phdthesis
\@phdthesisfalse
\DeclareOption{phd}{\@phdthesistrue}

\newif\if@irfonts
\@irfontsfalse
\DeclareOption{irfonts}{\@irfontstrue}

\newif\if@enmain
\@enmainfalse
\DeclareOption{enmain}{\@enmaintrue}

\DeclareOption*{\PassOptionsToClass{\CurrentOption}{book}}
\ProcessOptions\relax
\LoadClass[a4paper,12pt]{book}

% Default to PhD if neither bsc nor msc nor phd was explicitly passed (preserves upstream fallback)
\if@bscthesis\else
  \if@mscthesis\else
    \@phdthesistrue
  \fi
\fi

% Core metadata macros
\def\university#1{\gdef\@university{#1}}
\def\college#1{\gdef\@college{#1}}
\def\faculty#1{\gdef\@faculty{#1}}
\def\department#1{\gdef\@department{#1}}
\def\degree#1{\gdef\@degree{#1}}
\def\thesisdate#1{\gdef\@thesisdate{#1}}
\def\honorific#1{\gdef\@honorific{#1}}
\def\projectLabel#1{\gdef\@projectLabel{#1}}
\def\studentID#1{\gdef\@studentID{#1}}
\def\ethicscode#1{\gdef\@ethicscode{#1}}
\def\subject#1{\gdef\@subject{#1}}
\def\field#1{\gdef\@field{#1}}
\def\name#1{\gdef\@name{#1}}
\def\surname#1{\gdef\@surname{#1}}
\def\dedication#1{\gdef\@dedication{#1}}
\long\def\acknowledgement#1{\gdef\@acknowledgement{#1}}
\long\def\publicationslist#1{\gdef\@publicationslist{#1}}
\def\keywords#1{\gdef\@keywords{#1}}
\long\def\fa@abstracttext#1{\gdef\@faabstracttext{#1}}
\long\def\en@abstracttext#1{\gdef\@enabstracttext{#1}}
% Preserve upstream hyphenated macro names for backward compatibility
\long\def\fa-abstract#1{\gdef\@faabstracttext{#1}}
\long\def\en-abstract#1{\gdef\@enabstracttext{#1}}

% Supervisors, advisors, judges, deputy
\newcommand{\firstsupervisor}[1]{\def\@firstsupervisor{#1}}
\newcommand{\firstsupervisorrank}[1]{\def\@firstsupervisorrank{#1}}
\newcommand{\secondsupervisor}[1]{\def\@secondsupervisor{#1}}
\newcommand{\secondsupervisorrank}[1]{\def\@secondsupervisorrank{#1}}
\newcommand{\firstadvisor}[1]{\def\@firstadvisor{#1}}
\newcommand{\firstadvisorrank}[1]{\def\@firstadvisorrank{#1}}
\newcommand{\secondadvisor}[1]{\def\@secondadvisor{#1}}
\newcommand{\secondadvisorrank}[1]{\def\@secondadvisorrank{#1}}
\newcommand{\internaljudge}[1]{\def\@internaljudge{#1}}
\newcommand{\internaljudgerank}[1]{\def\@internaljudgerank{#1}}
\newcommand{\secondinternaljudge}[1]{\def\@secondinternaljudge{#1}}
\newcommand{\secondinternaljudgerank}[1]{\def\@secondinternaljudgerank{#1}}
\newcommand{\externaljudge}[1]{\def\@externaljudge{#1}}
\newcommand{\externaljudgerank}[1]{\def\@externaljudgerank{#1}}
\newcommand{\externaljudgeuniversity}[1]{\def\@externaljudgeuniversity{#1}}
\newcommand{\secondexternaljudge}[1]{\def\@secondexternaljudge{#1}}
\newcommand{\secondexternaljudgerank}[1]{\def\@secondexternaljudgerank{#1}}
\newcommand{\secondexternaljudgeuniversity}[1]{\def\@secondexternaljudgeuniversity{#1}}
\newcommand{\graduatedeputy}[1]{\def\@graduatedeputy{#1}}
\newcommand{\graduatedeputyrank}[1]{\def\@graduatedeputyrank{#1}}

% Latin metadata macros
\def\latintitle#1{\gdef\@latintitle{#1}}
\def\latinauthor#1{\gdef\@latinauthor{#1}}
\def\latindegree#1{\gdef\@latindegree{#1}}
\def\latinworktype#1{\gdef\@latinworktype{#1}}
\def\latinuniversity#1{\gdef\@latinuniversity{#1}}
\def\latincollege#1{\gdef\@latincollege{#1}}
\def\latinfaculty#1{\gdef\@latinfaculty{#1}}
\def\latindepartment#1{\gdef\@latindepartment{#1}}
\def\latinthesisdate#1{\gdef\@latinthesisdate{#1}}
\def\latinsubject#1{\gdef\@latinsubject{#1}}
\def\latinfield#1{\gdef\@latinfield{#1}}
\def\firstlatinsupervisor#1{\gdef\@firstlatinsupervisor{#1}}
\def\secondlatinsupervisor#1{\gdef\@secondlatinsupervisor{#1}}
\def\firstlatinadvisor#1{\gdef\@firstlatinadvisor{#1}}
\def\secondlatinadvisor#1{\gdef\@secondlatinadvisor{#1}}
\def\latinname#1{\gdef\@latinname{#1}}
\def\latinsurname#1{\gdef\@latinsurname{#1}}
\def\latinkeywords#1{\gdef\@latinkeywords{#1}}

% Defaults for optional strings
\def\@university{دانشگاه تهران}
\def\@latinuniversity{University of Tehran}
\def\@honorific{پژوهشگر}

\RequirePackage{etoolbox}

% Helper macro to check if macro is defined and non-empty
\newcommand{\ifnonempty}[3]{%
  \ifdefvoid{#1}{#3}{#2}%
}

% Degree-dependent defaults
\AtBeginDocument{%
  \ifx\@projectLabel\undefined
    \if@mscthesis
      \projectLabel{پایان‌نامه}
    \else\if@bscthesis
      \projectLabel{پروژه}
    \else
      \projectLabel{رساله}
    \fi\fi
  \fi
  \ifx\@degree\undefined
    \if@mscthesis
      \degree{کارشناسی ارشد}
    \else\if@bscthesis
      \degree{کارشناسی}
    \else
      \degree{دکتری}
    \fi\fi
  \fi
  \ifx\@latindegree\undefined
    \if@mscthesis
      \latindegree{Master of Science}
    \else\if@bscthesis
      \latindegree{Bachelor of Science}
    \else
      \latindegree{Doctor of Philosophy}
    \fi\fi
  \fi
  \ifx\@latinworktype\undefined
    \if@phdthesis
      \latinworktype{Dissertation}
    \else
      \latinworktype{Thesis}
    \fi
  \fi
}

\def\onvan{عنوان}
\def\writtenfor{برای دریافت درجهٔ}
\def\by{پژوهشگر}
\def\latinby{By:}

\def\cleardoublepage{\clearpage\if@twoside \ifodd\c@page\else
\hbox{}
\thispagestyle{empty}
\newpage
\if@twocolumn\hbox{}\newpage\fi\fi\fi}

\def\titlepage{\if@RTL\cleardoublepage\else\clearpage\fi
  \thispagestyle{empty}
  \parindent 0pt \parskip 10pt plus 1fil minus 1fil
  \def\baselinestretch{1}\@normalsize\vbox to \vsize\bgroup\vbox to 9in\bgroup}
\def\endtitlepage{\par\kern 0pt\egroup\vss\egroup}

\def\signature{\vspace{1cm}
\begin{flushleft}
{\@name\ \@surname \\
\@thesisdate}
\end{flushleft}}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
%% روی جلد زرکوب به فارسی (بدون اساتید مشاور)
\newcommand{\coverPage}{\begin{titlepage}
\vspace{-10mm}
\centering

\begin{center}
    \includegraphics[height=3.2cm]{logo}
    \par\vskip 0.35cm
    {\large\bfseries \@university \par}
    \ifnonempty{\@college}{\vskip 0.15cm {\normalsize\bfseries \@college \par}}{}
    \vskip 0.15cm
    {\large\bfseries \@faculty \par}
\end{center}

\vskip 1.2cm

\begin{center}
\if@bscthesis
    {\large\bfseries \@projectLabel{}ٔ \@degree{} در رشتهٔ \@subject
    \ifnonempty{\@field}{\ \ گرایش \@field}{}\par}
\else
    {\large\bfseries \@projectLabel\ \writtenfor\ \@degree \par}
    \vskip 0.25cm
    {\large\bfseries در رشتهٔ \@subject\ \ifnonempty{\@field}{گرایش \@field}{}\par}
\fi
\end{center}

\vskip 1.5cm

\begin{center}
    {\huge\titlefont\bfseries \@title \par}
\end{center}

\vskip 1.5cm

{\large نگارنده \par}
\vskip 0.2cm
{\Large\bfseries \@name\ \@surname \par}

\vskip 1.2cm

\large
\ifnonempty{\@firstsupervisor}{%
  \ifnonempty{\@secondsupervisor}{%
    اساتید راهنما
    \par\vskip 0.25cm
    {\Large\bfseries \@firstsupervisor \par\vskip 0.2cm \@secondsupervisor \par}
  }{%
    استاد راهنما
    \par\vskip 0.25cm
    {\Large\bfseries \@firstsupervisor \par}
  }%
}{}

\vfill
\vskip 0.6cm
{\large \@thesisdate \par}
\end{titlepage}%
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
\newcommand{\besmPage}{%
\cleardoublepage
\thispagestyle{empty}
\vspace*{\fill}
\begin{center}
\includegraphics[width=10cm]{besm}
\end{center}
\vspace*{\fill}
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
%% صفحه عنوان داخلی به فارسی (شامل اساتید راهنما و مشاور)
\newcommand{\titlePage}{\begin{titlepage}
\vspace{-10mm}
\centering

\begin{center}
    \includegraphics[height=3.0cm]{logo}
    \par\vskip 0.3cm
    {\large\bfseries \@university \par}
    \ifnonempty{\@college}{\vskip 0.1cm {\normalsize\bfseries \@college \par}}{}
    \vskip 0.1cm
    {\large\bfseries \@faculty \par}
    \ifnonempty{\@department}{\vskip 0.1cm {\normalsize \@department \par}}{}
\end{center}

\vskip 1.0cm

\begin{center}
\if@bscthesis
    {\large\bfseries \@projectLabel{}ٔ \@degree{} در رشتهٔ \@subject
    \ifnonempty{\@field}{\ \ گرایش \@field}{}\par}
\else
    {\large\bfseries \@projectLabel\ \writtenfor\ \@degree \par}
    \vskip 0.25cm
    {\large\bfseries در رشتهٔ \@subject\ \ifnonempty{\@field}{گرایش \@field}{}\par}
\fi
\end{center}

\vskip 1.2cm

\begin{center}
    {\huge\titlefont\bfseries \@title \par}
\end{center}

\vskip 1.2cm

{\large نگارنده \par}
\vskip 0.15cm
{\Large\bfseries \@name\ \@surname \par}
\ifnonempty{\@studentID}{\vskip 0.1cm {\normalsize شمارهٔ دانشجویی: \@studentID \par}}{}

\vskip 1.0cm

\large
\ifnonempty{\@firstsupervisor}{%
  \ifnonempty{\@secondsupervisor}{%
    اساتید راهنما
    \par\vskip 0.2cm
    {\Large\bfseries \@firstsupervisor \par\vskip 0.15cm \@secondsupervisor \par}
  }{%
    استاد راهنما
    \par\vskip 0.2cm
    {\Large\bfseries \@firstsupervisor \par}
  }%
}{}

\ifnonempty{\@firstadvisor}{%
  \vskip 0.6cm
  \ifnonempty{\@secondadvisor}{%
    اساتید مشاور
    \par\vskip 0.2cm
    {\large\bfseries \@firstadvisor \par\vskip 0.15cm \@secondadvisor \par}
  }{%
    استاد مشاور
    \par\vskip 0.2cm
    {\large\bfseries \@firstadvisor \par}
  }%
}{}

\vfill
\vskip 0.6cm
{\large \@thesisdate \par}
\end{titlepage}%
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
%% صفحه تاییدیه هیات داوران (متناسب با هر مقطع)
\newcommand{\davaranPage}{%
\cleardoublepage
\thispagestyle{empty}

\begin{minipage}{3.5cm}
	\raggedleft
	\includegraphics[height=2.8cm]{logo}
\end{minipage}
\begin{minipage}{\textwidth - 4.5cm}
	\begin{center}
		\begin{onehalfspacing}
		{\normalsize \bfseries \@university \\}
		\ifnonempty{\@college}{{\normalsize \bfseries \@college \\}}{}
		{\large\bfseries \@faculty \\}
		\ifnonempty{\@department}{{\small \@department}}{}
		\end{onehalfspacing}
	\end{center}
\end{minipage}

\vspace{0.4cm}

\begin{center}
{\Large\bfseries
\if@bscthesis
	تأییدیهٔ \@projectLabel{}ٔ \@degree{}
\else
	گواهی دفاع از \@projectLabel{}ٔ \@degree{}
\fi
}
\end{center}

\vspace{0.3cm}
\noindent
\if@bscthesis
  \@projectLabel{}ٔ \@degree{} \@honorific{} \@name{} \@surname{} به شمارهٔ دانشجویی \@studentID{} در رشتهٔ \@subject{}%
  \ifnonempty{\@field}{~-~گرایش \@field}{}%
  \ با عنوان «\@title{}» در تاریخ \@thesisdate{} بررسی و ارزیابی گردید.
\else
  هیأت داوران \@projectLabel{}ٔ \@degree{} \@honorific{} \@name{} \@surname{} به شمارهٔ دانشجویی \@studentID{} در رشتهٔ \@subject{}%
  \ifnonempty{\@field}{~-~گرایش \@field}{}%
  \ را در تاریخ ............ با عنوان «\@title{}»\\
  \makebox[\textwidth][l]{%
  \parbox{0.72\textwidth}{%
  \makebox[2.2cm]{}\hspace{1ex}\makebox[2cm]{به عدد}\makebox[5cm]{به حروف}\\
  \makebox[2.2cm][l]{با نمرهٔ نهایی}\hspace{1ex}\framebox[2cm]{\strut}\framebox[5cm]{\strut}
  \\[0.3cm]
  \makebox[2.2cm][l]{و درجهٔ}\hspace{1ex}\framebox[3cm]{\strut}\hspace{1ex}
  ارزیابی کرد.
  }}
\fi

\newcounter{davaranCounter}
\setcounter{davaranCounter}{0}
\begin{table}[h]
\centering
\small
\begin{onehalfspacing}
\begin{tabular}{| >{\centering\arraybackslash}m{0.04\textwidth} | >{\centering\arraybackslash}m{.18\textwidth} | >{\centering\arraybackslash}m{.18\textwidth} |>{\centering\arraybackslash}m{.12\textwidth}|>{\centering\arraybackslash}m{.18\textwidth}|>{\centering\arraybackslash}m{.15\textwidth}|}
\hline
{\bfseries ردیف} & {\bfseries سمت در هیأت} & {\bfseries نام و نام خانوادگی} & {\bfseries مرتبهٔ علمی} & {\bfseries دانشگاه یا مؤسسه} & {\bfseries امضا} \\
\hline
\ifnonempty{\@firstsupervisor}{\stepcounter{davaranCounter}\arabic{davaranCounter} & استاد راهنما & \@firstsupervisor & \ifnonempty{\@firstsupervisorrank}{\@firstsupervisorrank}{--} & \@university & \rule[-.3\baselineskip]{0pt}{2\normalbaselineskip} \\ \hline}{}
\ifnonempty{\@secondsupervisor}{\stepcounter{davaranCounter}\arabic{davaranCounter} & استاد راهنمای دوم & \@secondsupervisor & \ifnonempty{\@secondsupervisorrank}{\@secondsupervisorrank}{--} & \@university & \rule[-.3\baselineskip]{0pt}{2\normalbaselineskip} \\ \hline}{}
\ifnonempty{\@firstadvisor}{\stepcounter{davaranCounter}\arabic{davaranCounter} & استاد مشاور & \@firstadvisor & \ifnonempty{\@firstadvisorrank}{\@firstadvisorrank}{--} & \@university & \rule[-.3\baselineskip]{0pt}{2\normalbaselineskip} \\ \hline}{}
\ifnonempty{\@secondadvisor}{\stepcounter{davaranCounter}\arabic{davaranCounter} & استاد مشاور دوم & \@secondadvisor & \ifnonempty{\@secondadvisorrank}{\@secondadvisorrank}{--} & \@university & \rule[-.3\baselineskip]{0pt}{2\normalbaselineskip} \\ \hline}{}
\ifnonempty{\@internaljudge}{\stepcounter{davaranCounter}\arabic{davaranCounter} & داور داخلی & \@internaljudge & \ifnonempty{\@internaljudgerank}{\@internaljudgerank}{--} & \@university & \rule[-.3\baselineskip]{0pt}{2\normalbaselineskip} \\ \hline}{}
\ifnonempty{\@secondinternaljudge}{\stepcounter{davaranCounter}\arabic{davaranCounter} & داور داخلی دوم & \@secondinternaljudge & \ifnonempty{\@secondinternaljudgerank}{\@secondinternaljudgerank}{--} & \@university & \rule[-.3\baselineskip]{0pt}{2\normalbaselineskip} \\ \hline}{}
\if@bscthesis\else
  \ifnonempty{\@externaljudge}{\stepcounter{davaranCounter}\arabic{davaranCounter} & داور مدعو & \@externaljudge & \ifnonempty{\@externaljudgerank}{\@externaljudgerank}{--} & \ifnonempty{\@externaljudgeuniversity}{\@externaljudgeuniversity}{--} & \rule[-.3\baselineskip]{0pt}{2\normalbaselineskip} \\ \hline}{}
  \ifnonempty{\@secondexternaljudge}{\stepcounter{davaranCounter}\arabic{davaranCounter} & داور مدعو دوم & \@secondexternaljudge & \ifnonempty{\@secondexternaljudgerank}{\@secondexternaljudgerank}{--} & \ifnonempty{\@secondexternaljudgeuniversity}{\@secondexternaljudgeuniversity}{--} & \rule[-.3\baselineskip]{0pt}{2\normalbaselineskip} \\ \hline}{}
  \ifnonempty{\@graduatedeputy}{\stepcounter{davaranCounter}\arabic{davaranCounter} & نمایندهٔ تحصیلات تکمیلی & \@graduatedeputy & \ifnonempty{\@graduatedeputyrank}{\@graduatedeputyrank}{--} & \@university & \rule[-.3\baselineskip]{0pt}{2\normalbaselineskip} \\ \hline}{}
\fi
\end{tabular}
\end{onehalfspacing}
\end{table}

\vspace{0.5cm}
\if@bscthesis
\begin{center}
	نام و نام خانوادگی مدیر گروه آموزشی: \\[0.3cm]
	تاریخ و امضا:
\end{center}
\else
\begin{center}
\noindent
	\begin{minipage}{0.45\textwidth}
		\begin{center}
			معاون پژوهشی و تحصیلات تکمیلی \@faculty:\\
			تاریخ و امضا:
		\end{center}
	\end{minipage}
	\hspace{0.08\textwidth}
	\begin{minipage}{0.45\textwidth}
		\begin{center}
			معاون آموزشی و تحصیلات تکمیلی \ifnonempty{\@college}{\@college}{\@faculty}:\\
			تاریخ و امضا:
		\end{center}
	\end{minipage}
\end{center}
\fi
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
%% تعهدنامه اصالت اثر
\newcommand{\esalatPage}{%
\cleardoublepage
\thispagestyle{empty}

\begin{center}
    \includegraphics[height=2.6cm]{logo}
    \par\vskip .4cm
    {\large\bfseries باسمه تعالی}
    \par\vskip .4cm
    {\Large\bfseries تعهدنامهٔ اصالت اثر}
\end{center}

\vskip 1.0cm

\noindent
اینجانب \@name{} \@surname{} به شمارهٔ دانشجویی \@studentID{} در رشتهٔ \@subject{}%
\ifnonempty{\@field}{~-~گرایش \@field}{}%
\ گواهی و تعهد می‌دهم که مطالب مندرج در این \@projectLabel{}ٔ \@degree{}، حاصل کار پژوهشی اینجانب است و به دستاوردهای پژوهشی دیگران که در این پژوهش از آنها استفاده شده، مطابق مقررات و اصول مرتبط با درج منابع و مآخذ، ارجاع داده‌ام. این \@projectLabel{}ٔ \@degree{} قبلاً برای دریافت هیچ مدرک تحصیلی دیگری ارائه نشده است. ضمن پایبندی به رعایت مقررات و اصول اخلاق در پژوهش، می‌پذیرم که در هر زمانی، خلاف این گواهی اثبات شود، \@university{} حق دارد مدرک تحصیلی صادرشده را از درجه اعتبار ساقط نماید.

\par\vskip 0.8cm
\ifnonempty{\@ethicscode}{شناسهٔ کد اخلاق در پژوهش: \@ethicscode\par\vskip 0.4cm}{}
\if@bscthesis\else
کلیه حقوق مادی و معنوی این اثر متعلق به \@university{} است.
\fi

\vspace{1.8cm}

\begin{flushleft}
\parbox{6.5cm}{
    نام و نام خانوادگی دانشجو: \@name{} \@surname \\ [0.4cm]
    امضاء: \\ [0.4cm]
    تاریخ:
}
\end{flushleft}
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
%% مجوز بهره‌برداری و مالکیت معنوی
\newcommand{\mojavezPage}{%
\cleardoublepage
\thispagestyle{empty}
\vspace*{\fill}
\tikzstyle{tmpvip}=%
[ultra thick,rectangle,draw=black!72,rounded corners=2mm,%
inner xsep=1.0cm,inner ysep=0.6cm]
\begin{center}
\begin{tikzpicture}
\node[tmpvip](mainbox){%
\begin{minipage}{0.72\textwidth}
\begin{center}
\textbf{کلیهٔ حقوق مادی و معنوی این اثر}\\[0.3cm]
\textbf{متعلّق به \@university{} است.}
\end{center}
\end{minipage}};
\end{tikzpicture}
\end{center}
\vspace*{\fill}
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
%% صفحه مقالات مستخرج از رساله (ویژه دکتری)
\newcommand{\publicationsPage}{%
\ifnonempty{\@publicationslist}{%
\cleardoublepage
\thispagestyle{empty}
\begin{center}
{\Large\bfseries فهرست دستاوردها و مقالات مستخرج از \@projectLabel}
\end{center}
\vspace{0.8cm}
\@publicationslist
}{}
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
%% تقدیم و قدردانی
\newcommand{\taghdimPage}{%
\ifnonempty{\@dedication}{%
    \cleardoublepage
    \thispagestyle{empty}
    \@dedication
}{}
}

\newcommand{\ghadrdaniPage}{%
\ifnonempty{\@acknowledgement}{%
	\cleardoublepage
	\thispagestyle{empty}
	\centerline{\Large \bfseries قدردانی}
	\vspace{1cm}
	\par\noindent
	\@acknowledgement
	\signature
}{}
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
%% چکیده فارسی و انگلیسی
\newcommand{\abstractPage}{%
	\cleardoublepage
	\thispagestyle{empty}
	\section*{چکیده}
	\@faabstracttext
	\par\vspace{0.5cm}\noindent
	\textbf{واژگان کلیدی:} \@keywords
}

\def\latinabstract{%
\cleardoublepage
\thispagestyle{empty}
\section*{Abstract}
\@enabstracttext
\par\vspace{0.5cm}\noindent
\textbf{Keywords:} \@latinkeywords
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%
%% صفحه عنوان انگلیسی
\newcommand{\latinTitlePage}{%
\clearpage
\thispagestyle{empty}
\begin{titlepage}
\vspace{-10mm}
\centering

\begin{center}
    \includegraphics[height=3.0cm]{logo-en}
    \par\vskip 0.35cm
    {\large\bfseries \@latinuniversity \par}
    \ifnonempty{\@latincollege}{\vskip 0.15cm {\normalsize\bfseries \@latincollege \par}}{}
    \vskip 0.15cm
    {\large\bfseries \@latinfaculty \par}
    \ifnonempty{\@latindepartment}{\vskip 0.1cm {\normalsize \@latindepartment \par}}{}
\end{center}

\vskip 1.2cm

{\large
\if@bscthesis
    A Project \@latinworktype{} Submitted for the Degree of \@latindegree{} in \@latinsubject
\else
    A \@latinworktype{} Submitted for the Degree of \@latindegree{} in \@latinsubject
\fi
\ifnonempty{\@latinfield}{\ (\@latinfield)}{}
\par}

\vskip 1.5cm

{\Huge\latintitlefont\bfseries \@latintitle \par}

\vskip 1.5cm

{\large by \par}
\vskip 0.25cm
{\Large\bfseries \@latinname\ \@latinsurname \par}

\vskip 1.2cm

\ifnonempty{\@firstlatinsupervisor}{%
  \ifnonempty{\@secondlatinsupervisor}{%
    {\large Supervisors: \par}
    \vskip 0.2cm
    {\Large\bfseries \@firstlatinsupervisor \par\vskip 0.2cm \@secondlatinsupervisor \par}
  }{%
    {\large Supervisor: \par}
    \vskip 0.2cm
    {\Large\bfseries \@firstlatinsupervisor \par}
  }%
}{}

\ifnonempty{\@firstlatinadvisor}{%
  \vskip 0.8cm
  \ifnonempty{\@secondlatinadvisor}{%
    {\large Advisors: \par}
    \vskip 0.2cm
    {\large\bfseries \@firstlatinadvisor \par\vskip 0.15cm \@secondlatinadvisor \par}
  }{%
    {\large Advisor: \par}
    \vskip 0.2cm
    {\large\bfseries \@firstlatinadvisor \par}
  }%
}{}

\vfill
\vskip 0.6cm
{\large \@latinthesisdate \par}
\end{titlepage}
}

\AtBeginDocument{%
\makeatletter
\if@enmain
  \hypersetup{
    pdftitle={\@latintitle},
    pdfauthor={\@latinname\ \@latinsurname},
    pdfsubject={\@latinworktype\ in \@latinsubject},
    pdfkeywords={\@latinkeywords},
    pdfdirection={L2R}
  }
\else
  \hypersetup{
    pdftitle={\@latintitle},
    pdfauthor={\@latinname\ \@latinsurname},
    pdfsubject={\@latinworktype\ in \@latinsubject},
    pdfkeywords={\@latinkeywords},
    pdfdirection={R2L}
  }
\fi
\makeatother
}

%% End of file `tehran-thesis.cls'.
