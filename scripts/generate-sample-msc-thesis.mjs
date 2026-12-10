import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildThesisProject,
  createDefaultFormInput,
  createThesisDocxBytes,
} from '../generator/dist/index.js';

const readText = (rel) => fs.readFileSync(path.resolve(rel), 'utf8');
const readBin = (rel) => new Uint8Array(fs.readFileSync(path.resolve(rel)));

const assets = {
  coreClassText: readText('templates/core/tehran-thesis.cls'),
  glossariesSettingsText: readText('templates/core/glossaries-settings.tex'),
  latexmkrcText: readText('templates/core/latexmkrc'),
  buildShText: readText('templates/core/build.sh'),
  buildBatText: readText('templates/core/build.bat'),
  referencesBibText: readText('templates/shared/MyReferences.bib'),
  wordsTexText: readText('templates/shared/words.tex'),
  acronymsTexText: readText('templates/shared/acronyms.tex'),
  matlabExampleText: readText('code/MatlabExample.m'),
  binaryFiles: {},
};

for (const dir of ['font', 'img']) {
  const srcDir = path.resolve('web/public/assets', dir);
  for (const f of fs.readdirSync(srcDir)) {
    assets.binaryFiles[`${dir}/${f}`] = readBin(path.join('web/public/assets', dir, f));
  }
}

const input = {
  ...createDefaultFormInput('msc', 'fnst'),
  firstNameFa: 'امیرحسین',
  lastNameFa: 'میرزانژاد',
  studentId: '810101542',
  firstNameEn: 'Amirhosein',
  lastNameEn: 'Mirzanejad',
  subjectFa: 'مهندسی فناوری اطلاعات',
  subjectEn: 'Information Technology Engineering',
  fieldFa: 'سیستم‌های هوشمند',
  fieldEn: 'Intelligent Systems',
  titleFa: 'طراحی و ارزیابی سامانهٔ هوشمند طبقه‌بندی سیگنال‌های قلبی با شبکه‌های عصبی عمیق',
  titleEn: 'Design and Evaluation of an Intelligent ECG Signal Classification System Using Deep Neural Networks',
  firstSupervisorFa: 'دکتر علی رضایی',
  firstSupervisorEn: 'Dr. Ali Rezaei',
  firstAdvisorFa: 'دکتر حانیه نادری',
  firstAdvisorEn: 'Dr. Hanieh Naderi',
  defenseDateFa: 'بهمن ۱۴۰۵',
  defenseDateEn: 'February 2027',
  includePublicationsPage: true,
  publicationsFa:
    '۱. امیرحسین میرزانژاد، علی رضایی، «تشخیص خودکار آریتمی‌های قلبی با ترکیب شبکه کانولوشنی یک‌بعدی و مکانیزم توجه»، کنفرانس بین‌المللی هوش مصنوعی و پردازش سیگنال‌های پزشکی، ۱۴۰۵.',
  abstractFa:
    'تشخیص خودکار و دقیق آریتمی‌های قلبی از روی سیگنال الکتروکاردیوگرام (ECG) نقش حیاتی در پیشگیری از حوادث قلبی-عروقی ایفا می‌کند. روش‌های سنتی تحلیل سیگنال معمولاً نیازمند استخراج دستی ویژگی‌های زمانی و فرکانسی هستند که در مواجهه با نویزهای محیطی و تفاوت‌های فیزیولوژیکی میان بیماران دچار افت دقت می‌شوند. در این پایان‌نامه، یک معماری ترکیبی مبتنی بر شبکه‌های عصبی کانولوشنی یک‌بعدی (1D-CNN) و مکانیزم توجه چندسر برای استخراج خودکار ویژگی‌های زمانی-مکانی از سیگنال‌های قلبی پیشنهاد شده است. پس از حذف رانش خط پایه و نرمال‌سازی سیگنال، داده‌های مجموعه‌دادهٔ استاندارد MIT-BIH به صورت بدون نشت داده به بخش‌های آموزش، اعتبارسنجی و آزمون تقسیم شدند. نتایج آزمایش‌ها نشان داد که مدل پیشنهادی با دقت ۹۷.۴ درصد، صحت ۹۷.۶ درصد و امتیاز F1 برابر با ۹۶.۸ درصد، نسبت به روش‌های پایه بهبود معناداری ایجاد می‌کند.',
  abstractEn:
    'Automated and accurate detection of cardiac arrhythmias from electrocardiogram (ECG) signals plays a vital role in preventing cardiovascular events. Traditional signal processing approaches rely on handcrafted time-frequency features that degrade under physiological variability and clinical noise. This thesis proposes a hybrid architecture combining 1D Convolutional Neural Networks (1D-CNN) with multi-head temporal attention for automatic feature extraction. After baseline wander removal and z-score normalization, the MIT-BIH Arrhythmia Database is partitioned strictly without patient-level data leakage. Experimental results demonstrate 97.4% accuracy, 97.6% precision, and 96.8% F1-score, outperforming baseline classifiers.',
  keywordsFa: 'آریتمی قلبی، الکتروکاردیوگرام، یادگیری عمیق، شبکه عصبی کانولوشنی، مکانیزم توجه',
  keywordsEn: 'Cardiac Arrhythmia, Electrocardiogram, Deep Learning, Convolutional Neural Network, Attention Mechanism',
  citationStyle: 'ieeetr-fa',
  symbolAbbreviations: [
    { id: 's1', symbol: 'ECG', meaning: 'الکتروکاردیوگرام (Electrocardiogram)' },
    { id: 's2', symbol: 'CNN', meaning: 'شبکه عصبی کانولوشنی (Convolutional Neural Network)' },
    { id: 's3', symbol: 'MLP', meaning: 'پرسپترون چندلایه (Multi-Layer Perceptron)' },
    { id: 's4', symbol: 'SVM', meaning: 'ماشین بردار پشتیبان (Support Vector Machine)' },
    { id: 's5', symbol: 'SNR', meaning: 'نسبت سیگنال به نویز (Signal-to-Noise Ratio)' },
  ],
  glossaryTerms: [
    { id: 'g1', key: 'Electrocardiogram', fa: 'الکتروکاردیوگرام', en: 'Electrocardiogram' },
    { id: 'g2', key: 'Backpropagation', fa: 'پس‌انتشار خطا', en: 'Backpropagation' },
    { id: 'g3', key: 'AttentionMechanism', fa: 'مکانیزم توجه', en: 'Attention Mechanism' },
  ],
  customReferences: [
    {
      id: 'r1',
      key: 'Moody01mitbih',
      type: 'article',
      author: 'George B. Moody and Roger G. Mark',
      title: 'The impact of the MIT-BIH Arrhythmia Database',
      venue: 'IEEE Engineering in Medicine and Biology Magazine',
      year: '2001',
    },
    {
      id: 'r2',
      key: 'Hannun19cardiologist',
      type: 'article',
      author: 'Awni Y. Hannun et al.',
      title: 'Cardiologist-level arrhythmia detection and classification in ambulatory electrocardiograms using a deep neural network',
      venue: 'Nature Medicine',
      year: '2019',
    },
    {
      id: 'r3',
      key: 'Kiranyaz16ecg',
      type: 'article',
      author: 'Serkan Kiranyaz, Turker Ince, and Moncef Gabbouj',
      title: 'Real-Time Patient-Specific ECG Classification by 1-D Convolutional Neural Networks',
      venue: 'IEEE Transactions on Biomedical Engineering',
      year: '2016',
    },
  ],
  chapterDrafts: [
    {
      id: 'chapter1',
      titleFa: 'کلیات پژوهش',
      titleEn: 'Introduction',
      body: `## مقدمه و پیشینهٔ موضوع
بیماری‌های قلبی-عروقی بر اساس گزارش‌های سازمان بهداشت جهانی، نخستین عامل مرگ‌ومیر در جوامع شهری به شمار می‌روند و تشخیص زودهنگام اختلالات ریتم قلب نقش تعیین‌کننده‌ای در کاهش خطرات بالینی دارد. ثبت فعالیت الکتریکی قلب از طریق سیگنال @gls[Electrocardiogram] غیرتهاجمی‌ترین و در دسترس‌ترین روش پایش وضعیت قلبی است @fn[Electrocardiogram (ECG)]. با وجود این، بررسی دستی نوارهای طولانی‌مدت هولتر توسط متخصصان نیازمند صرف زمان فراوان بوده و احتمال خطای انسانی ناشی از خستگی در تشخیص آریتمی‌های نادر را افزایش می‌دهد.

## تشریح و بیان مسئله
در سامانه‌های تشخیص خودکار سنتی، فرآیند تحلیل سیگنال به دو مرحلهٔ مجزای «استخراج دستی ویژگی» و «طبقه‌بندی آماری» تقسیم می‌شود. در این رویکرد، پژوهشگر ناچار است شاخص‌هایی نظیر فاصلهٔ میان قله‌های R-R، پهنای کمپلکس QRS و ضرایب تبدیل موجک را به‌صورت دستی تعریف کند @cite[Moody01mitbih]. مشکل اصلی این روش‌ها آن است که سیگنال ECG در شرایط واقعی دستخوش تداخل‌های گوناگونی مانند نویز عضلانی (EMG)، تداخل برق شهر و رانش خط پایه ناشی از تنفس بیمار است. علاوه بر این، شکل موج نرمال یک بیمار ممکن است با بیمار دیگر تفاوت ساختاری داشته باشد که همین امر تعمیم‌پذیری مدل‌های دستی را به‌شدت کاهش می‌دهد.

## اهمیت، ضرورت و اهداف پژوهش
توسعهٔ سامانه‌های پوشیدنی پایش سلامت و کلینیک‌های تله‌مدیسین مستلزم الگوریتم‌هایی است که بتوانند بدون دخالت کارشناس انسانی و با حداقل تأخیر، ضربان‌های غیرطبیعی را شناسایی کنند. بر این اساس، اهداف اصلی این پژوهش عبارت‌اند از:
- طراحی و پیاده‌سازی یک چارچوب یادگیری عمیق پایان-به-پایان بدون نیاز به استخراج دستی ویژگی‌های هندسی.
- کاهش اثر نامتوازنی کلاس‌های آریتمی و افزایش حساسیت تشخیص در کلاس‌های نادر بالینی.
- ارزیابی جامع مدل پیشنهادی از نظر دقت، پایداری در برابر نویز و هزینهٔ محاسباتی در مقایسه با روش‌های مرجع @cite[Hannun19cardiologist].

## فرضیهٔ پژوهش
فرضیهٔ محوری این پایان‌نامه آن است که ترکیب بلوک‌های کانولوشنی یک‌بعدی با اتصالات باقی‌مانده و مکانیزم توجه زمانی (@gls[AttentionMechanism]) می‌تواند بازنمایی‌های چندمقیاسه و مقاومی از ریخت‌شناسی موج ECG استخراج کرده و امتیاز $F_1$ طبقه‌بندی را نسبت به شبکه‌های MLP و SVM بهبود بخشد @cite[Kiranyaz16ecg].

## ساختار پایان‌نامه
در فصل دوم مبانی نظری فیزیولوژی سیگنال قلبی، مفاهیم یادگیری عمیق و پژوهش‌های پیشین مرور می‌شوند. فصل سوم به تشریح کامل خط لولهٔ پیش‌پردازش، معماری پیشنهادی و تابع هزینه اختصاص دارد. در فصل چهارم جزئیات پیاده‌سازی، ماتریس درهم‌ریختگی و مقایسهٔ کمی با روش‌های مرجع گزارش شده و در نهایت فصل پنجم به جمع‌بندی یافته‌ها و پیشنهادهای پژوهشی آینده می‌پردازد.`,
    },
    {
      id: 'chapter2',
      titleFa: 'مبانی نظری و پیشینهٔ پژوهش',
      titleEn: 'Literature Review',
      body: `## مبانی فیزیولوژیکی سیگنال الکتروکاردیوگرام
هر چرخهٔ قلبی در سیگنال ECG از توالی امواج مشخصی شامل موج P (دپلاریزاسیون دهلیزها)، کمپلکس QRS (دپلاریزاسیون بطن‌ها) و موج T (رپلاریزاسیون بطن‌ها) تشکیل شده است. تغییر در دامنه، مدت‌زمان یا نظم تکرار این امواج، نشانهٔ بروز آریتمی‌هایی نظیر انقباض زودرس بطنی (PVC)، فیبریلاسیون دهلیزی یا بلوک شاخه‌ای است.

## مروری بر روش‌های کلاسیک و مبتنی بر یادگیری ماشین
در پژوهش‌های اولیه، از فیلترهای تطبیقی، تحلیل مؤلفه‌های اصلی (PCA) و تبدیل موجک گسسته برای استخراج بردار ویژگی و سپس از طبقه‌بندهایی مانند ماشین بردار پشتیبان (SVM)، نزدیک‌ترین همسایه (KNN) و پرسپترون چندلایه (MLP) استفاده می‌شد. اگرچه این روش‌ها بر روی داده‌های تمیز آزمایشگاهی عملکرد قابل قبولی نشان دادند، اما تنظیم دستی آستانه‌ها و وابستگی شدید به کیفیت قله‌یابی باعث افت عملکرد در داده‌های کلینیکی واقعی می‌شد.

## رویکردهای نوین یادگیری عمیق در تحلیل ECG
با پیشرفت شبکه‌های عصبی عمیق، کیرانیاز و همکاران @cite[Kiranyaz16ecg] استفاده از شبکه‌های کانولوشنی یک‌بعدی (1D-CNN) را برای پردازش مستقیم سیگنال خام قلبی معرفی کردند. پس از آن، هانون و همکاران @cite[Hannun19cardiologist] نشان دادند که یک شبکهٔ باقی‌ماندهٔ ۳۴ لایه می‌تواند عملکردی هم‌سطح متخصصان قلب در تشخیص ۱۲ نوع آریتمی ارائه دهد. با این حال، بسیاری از معماری‌های عمیق همچنان وزن یکسانی به تمام نقاط پنجرهٔ زمانی اختصاص می‌دهند و بخش‌های کلیدی موج QRS را با پس‌زمینهٔ کم‌اهمیت یکسان پردازش می‌کنند.

[[table:مقایسهٔ تطبیقی رویکردهای پیشین با معماری پیشنهادی در طبقه‌بندی سیگنال‌های قلبی]]
رویکرد پژوهشی\tنوع استخراج ویژگی\tنقاط قوت کلیدی\tمحدودیت اصلی
تبدیل موجک + SVM\tمهندسی دستی ویژگی\tحجم محاسبات پایین و تفسیرپذیری\tافت شدید دقت در حضور نویز عضلانی
پرسپترون چندلایه (MLP)\tبردار آماری و R-R\tساختار ساده و آموزش سریع\tنادیده گرفتن ساختار محلی شکل موج
شبکه 1D-CNN استاندارد\tخودکار (کانولوشن محلی)\tمقاوم به تغییرات فاز و جابه‌جایی\tوزن‌دهی یکسان به تمام بازه‌های زمانی
معماری پیشنهادی (ResCNN + Attention)\tخودکار چندمقیاسه + توجه\tتمرکز دقیق بر کمپلکس QRS و دقت بالا\tنیاز به تنظیم دقیق ابرپارامترهای توجه
[[/table]]`,
    },
    {
      id: 'chapter3',
      titleFa: 'روش‌شناسی و معماری پیشنهادی',
      titleEn: 'Methodology',
      body: `## مجموعه‌داده و پروتکل تقسیم‌بندی بدون نشت داده
در این پژوهش از مجموعه‌دادهٔ مرجع آریتمی MIT-BIH شامل ۴۸ نوار نیم‌ساعتهٔ ثبت‌شده با نرخ نمونه‌برداری ۳۶۰ هرتز استفاده شده است @cite[Moody01mitbih]. بر اساس استاندارد AAMI، ضربان‌ها در پنج گروه اصلی نرمال (N)، فوق‌بطنی (S)، بطنی (V)، ترکیبی (F) و ناشناخته (Q) دسته‌بندی می‌شوند. برای جلوگیری کامل از نشت اطلاعات بیمار بین داده‌های آموزش و آزمون، تقسیم‌بندی در سطح شناسهٔ رکورد بیماران (Patient-wise Split) به نسبت ۷۰٪ آموزش، ۱۵٪ اعتبارسنجی و ۱۵٪ آزمون انجام شده است.

## پیش‌پردازش، حذف نویز و نرمال‌سازی سیگنال
در گام نخست، رانش خط پایه با یک فیلتر میان‌گذر باترورث مرتبهٔ ۴ در بازهٔ فرکانسی $0.5\\,\\text{Hz}$ تا $45\\,\\text{Hz}$ حذف می‌شود. سپس برای یکسان‌سازی مقیاس دامنه میان بیماران مختلف، هر پنجرهٔ ضربان به طول ۳۶۰ نمونه با رابطهٔ نرمال‌سازی استاندارد $z$-score تبدیل می‌گردد:

$$
\\hat{x}_i = \\frac{x_i - \\mu}{\\sigma + \\epsilon}
$$

که در آن $\\mu$ میانگین دامنهٔ پنجره، $\\sigma$ انحراف معیار آن و $\\epsilon = 10^{-6}$ ثابت پایدارساز عددی است.

## معماری شبکهٔ کانولوشنی باقی‌مانده و مکانیزم توجه
معماری پیشنهادی شامل سه بلوک کانولوشنی یک‌بعدی با اندازه‌های هستهٔ کاهنده ($k \\in \\{7, 5, 3\\}$) و اتصالات میان‌بر (Residual Connections) است که ویژگی‌های سلسله‌مراتبی سیگنال را در مقیاس‌های زمانی مختلف استخراج می‌کنند. در ادامه، یک لایهٔ توجه چندسر زمانی اهمیت هر گام زمانی را با محاسبهٔ امتیاز شباهت میان بردارهای پرس‌وجو ($Q$) و کلید ($K$) تعیین می‌کند:

$$
\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right) V
$$

:::algorithm الگوریتم آموزش و بهینه‌سازی مدل پیشنهادی
ورودی: پنجره‌های نرمال‌شدهٔ سیگنال قلبی $X$ و برچسب‌های کلاس $Y$
اعمال وزن‌دهی معکوس فراوانی کلاس در تابع خطای آنتروپی متقاطع برای رفع نامتوازنی داده
استخراج نقشه‌های ویژگی چندمقیاسه توسط سه بلوک ResCNN-1D همراه با Batch Normalization
محاسبهٔ بردار زمینهٔ وزنی با مکانیزم توجه چندسر زمانی
به‌روزرسانی وزن‌ها با الگوریتم پس‌انتشار خطا (@gls[Backpropagation]) و بهینه‌ساز Adam با نرخ یادگیری $10^{-3}$
توقف زودهنگام (Early Stopping) بر اساس بیشینهٔ امتیاز F1 روی دادهٔ اعتبارسنجی
خروجی: مدل بهینهٔ طبقه‌بندی آریتمی‌های قلبی
:::

:::ltr
Architecture Pipeline: Input (1x360) -> ResBlock1D(64, k=7) -> ResBlock1D(128, k=5) -> ResBlock1D(256, k=3) -> MultiHeadAttention(heads=4) -> GlobalAvgPool -> Dense(5, Softmax).
:::`,
    },
    {
      id: 'chapter4',
      titleFa: 'پیاده‌سازی و ارزیابی نتایج',
      titleEn: 'Results and Evaluation',
      body: `## محیط پیاده‌سازی و تنظیمات ابرپارامترها
تمامی آزمایش‌ها در محیط Python 3.12 با چارچوب PyTorch و شتاب‌دهندهٔ گرافیکی پیاده‌سازی شدند. اندازهٔ دسته (Batch Size) برابر ۶۴، نرخ یادگیری اولیه $0.001$ با زمان‌بندی کاهش کسینوسی و نرخ Dropout برابر $0.25$ جهت جلوگیری از بیش‌برازش تنظیم گردید.

## معیارهای ارزیابی کمی
به دلیل نامتوازن بودن توزیع ضربان‌های قلبی، اکتفا به معیار دقت کل (Accuracy) گمراه‌کننده است. از این رو، معیارهای صحت (Precision)، حساسیت (Recall) و میانگین همساز $F_1$ به‌صورت زیر محاسبه شده‌اند:

$$
\\text{Accuracy} = \\frac{TP + TN}{TP + TN + FP + FN}, \\quad F_1 = \\frac{2 \\times \\text{Precision} \\times \\text{Recall}}{\\text{Precision} + \\text{Recall}}
$$

## تحلیل ماتریس درهم‌ریختگی و مقایسه با روش‌های مرجع
جدول ۴-۱ ماتریس درهم‌ریختگی تجمیعی مدل پیشنهادی را در تفکیک ضربان‌های نرمال و آریتمی‌های بالینی نشان می‌دهد. همان‌گونه که مشاهده می‌شود، نرخ خطای منفی کاذب (FN) به کمتر از ۱.۸ درصد کاهش یافته است که از نظر ایمنی بالینی اهمیت بالایی دارد.

[[table:ماتریس درهم‌ریختگی مدل پیشنهادی روی داده‌های آزمون MIT-BIH]]
کلاس واقعی / پیش‌بینی\tضربان نرمال (پیش‌بینی)\tآریتمی (پیش‌بینی)
ضربان نرمال (واقعی)\tTP = ۴۸۲۰\tFN = ۸۵
آریتمی (واقعی)\tFP = ۴۵\tTN = ۴۹۵۰
[[/table]]

در جدول ۴-۲ عملکرد معماری پیشنهادی با سه مدل مرجع پرکاربرد مقایسه شده است. افزودن مکانیزم توجه چندسر به بلوک‌های 1D-CNN باعث افزایش ۳.۶ درصدی امتیاز $F_1$ نسبت به شبکهٔ کانولوشنی ساده و بهبود ۶.۸ درصدی نسبت به SVM گردیده است.

[[table:مقایسهٔ عملکرد مدل پیشنهادی با روش‌های مرجع روی مجموعه‌دادهٔ MIT-BIH]]
مدل\tAccuracy (%)\tPrecision (%)\tRecall (%)\tF1-Score (%)
ماشین بردار پشتیبان (SVM)\t۹۱.۴\t۹۰.۲\t۸۹.۸\t۹۰.۰
شبکه عصبی MLP\t۹۳.۸\t۹۳.۱\t۹۲.۵\t۹۲.۸
شبکه 1D-CNN بدون توجه\t۹۵.۱\t۹۴.۶\t۹۳.۹\t۹۴.۲
مدل پیشنهادی (ResCNN + Attention)\t۹۷.۴\t۹۷.۶\t۹۶.۱\t۹۶.۸
[[/table]]`,
    },
    {
      id: 'chapter5',
      titleFa: 'نتیجه‌گیری و پیشنهادها',
      titleEn: 'Conclusion and Future Work',
      body: `## جمع‌بندی و نتیجه‌گیری کلی
در این پایان‌نامه سامانهٔ هوشمندی برای تشخیص خودکار آریتمی‌های قلبی بر پایهٔ ترکیب شبکه‌های عصبی کانولوشنی یک‌بعدی و مکانیزم توجه زمانی طراحی و ارزیابی شد. یافته‌های تجربی نشان داد که:
- حذف نیاز به استخراج دستی ویژگی‌ها با تکیه بر لایه‌های کانولوشنی باقی‌مانده، مقاومت سامانه را در برابر نویز پایه و تفاوت‌های بین‌فردی بیماران به‌طور محسوسی افزایش می‌دهد.
- بهره‌گیری از مکانیزم توجه باعث تمرکز مدل بر کمپلکس QRS و امواج کلیدی P و T شده و دقت طبقه‌بندی را به ۹۷.۴ درصد و امتیاز $F_1$ را به ۹۶.۸ درصد می‌رساند.
- ساختار سبک‌شدهٔ شبکه امکان اجرای برخط مدل را در کم‌تر از ۴ میلی‌ثانیه به ازای هر ضربان قلبی فراهم می‌کند.

## محدودیت‌ها و پیشنهادها برای پژوهش‌های آینده
با وجود نتایج مطلوب، این پژوهش بر داده‌های تک‌کانالهٔ مجموعه‌دادهٔ MIT-BIH متمرکز بوده است. برای توسعهٔ کار در پژوهش‌های آتی موارد زیر پیشنهاد می‌شوند:
1. تعمیم معماری پیشنهادی به نوارهای قلب ۱۲ اشتقاقه (12-Lead ECG) و ترکیب اطلاعات فضایی بین اشتقاق‌ها.
2. استفاده از روش‌های یادگیری فدرال (Federated Learning) برای آموزش مشارکتی مدل میان بیمارستان‌های مختلف بدون انتقال داده‌های خام بیماران.
3. کمی‌سازی وزن‌ها (Quantization) و پیاده‌سازی مدل روی میکروکنترلرها و ساعت‌های هوشمند پایش قلب (Edge AI).`,
    },
  ],
};

const docxBytes = await createThesisDocxBytes(input, assets);
fs.writeFileSync(path.resolve('samples/ecg-msc-sample.docx'), docxBytes);
console.log('SAMPLE_DOCX_BUILT:', docxBytes.length, 'bytes');

const files = buildThesisProject(input, assets);
const tmpDir = '/tmp/ut-ecg-msc-sample-full';
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });
for (const [rel, content] of Object.entries(files)) {
  const out = path.join(tmpDir, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, content);
}

const envPath = `/home/amirhosein/.TinyTeX/bin/x86_64-linux:${process.env.PATH}`;
execSync('xelatex -interaction=nonstopmode main.tex', { cwd: tmpDir, env: { ...process.env, PATH: envPath }, stdio: 'pipe' });
execSync('bibtex main || true', { cwd: tmpDir, env: { ...process.env, PATH: envPath }, stdio: 'pipe' });
execSync('xelatex -interaction=nonstopmode main.tex', { cwd: tmpDir, env: { ...process.env, PATH: envPath }, stdio: 'pipe' });
execSync('xelatex -interaction=nonstopmode main.tex', { cwd: tmpDir, env: { ...process.env, PATH: envPath }, stdio: 'pipe' });

const pdfBytes = fs.readFileSync(path.join(tmpDir, 'main.pdf'));
const pages = (pdfBytes.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
fs.writeFileSync(path.resolve('samples/ecg-msc-sample.pdf'), pdfBytes);
console.log(`SAMPLE_PDF_BUILT: ${pdfBytes.length} bytes, ${pages} pages`);
