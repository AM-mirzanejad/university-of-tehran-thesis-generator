import { BookOpenCheck, Columns2, Cpu, Feather, Scale, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import type { ThesisMediaAsset } from '@generator/index';

interface TemplateBankModalProps {
  open: boolean;
  onClose: () => void;
  onInsertSnippet: (snippet: string) => void;
}

type DisciplineTab = 'engineering' | 'humanities' | 'management' | 'arts' | 'science';

const TEMPLATES: Record<DisciplineTab, { label: string; items: Array<{ title: string; desc: string; body: string }> }> = {
  engineering: {
    label: 'فنی و مهندسی',
    items: [
      {
        title: 'کلیات پژوهش ۵بخشی (ساختار استاندارد UT)',
        desc: 'تشریح مسئله، اهمیت و ضرورت، فرضیه‌ها، اهداف، روش پژوهش و ساختار فصول پایان‌نامه',
        body: `## مقدمه\nدر سال‌های اخیر با گسترش سامانه‌های هوشمند و حجم بالای داده‌های ناهمگن، طراحی روش‌های دقیق و مقیاس‌پذیر به یکی از چالش‌های اصلی مهندسی تبدیل شده است.\n\n## تشریح و بیان مسئله\nروش‌های کلاسیک به دلیل اتکا به ویژگی‌های دستی و فرض خطی بودن داده‌ها، در شرایط نویز محیطی و داده‌های نامتوازن دچار افت شدید دقت می‌شوند. مسئلهٔ اصلی این پژوهش، ارائهٔ چارچوبی است که ضمن حفظ پیچیدگی محاسباتی پایین، دقت تعمیم‌پذیری را در داده‌های واقعی بهبود بخشد.\n\n## اهداف و فرضیه‌های پژوهش\n- **هدف اصلی:** طراحی و پیاده‌سازی معماری بهینه با قابلیت تعمیم بالا در داده‌های آزمایشگاهی و میدانی.\n- **فرضیه:** ترکیب استخراج ویژگی چندمقیاسه با مکانیزم توجه می‌تواند معیار F1-Score را نسبت به روش‌های پایه بهبود دهد.\n\n## ساختار پایان‌نامه\nدر فصل دوم مبانی نظری و پیشینهٔ پژوهش مرور می‌شود؛ فصل سوم به تشریح روش پیشنهادی اختصاص دارد؛ در فصل چهارم نتایج پیاده‌سازی و ارزیابی عددی گزارش شده و فصل پنجم شامل نتیجه‌گیری و پیشنهادهای آتی است.`,
      },
      {
        title: 'معرفی مجموعه‌داده و پیش‌پردازش',
        desc: 'تشریح تقسیم داده‌های آموزش/ارزیابی/آزمون و جدول مشخصات دیتاست',
        body: `## مجموعه‌داده و پیش‌پردازش\nبرای ارزیابی روش پیشنهادی از داده‌های استاندارد در سه بخش آموزش (۷۰٪)، اعتبارسنجی (۱۵٪) و آزمون (۱۵٪) استفاده شده است. پیش از ورود داده‌ها به مدل، مراحل حذف نویز، نرمال‌سازی $z$-score و موازنه‌سازی کلاس‌ها اعمال شد.\n\n[[table:مشخصات مجموعه‌داده و توزیع نمونه‌ها]]\nبخش داده\tتعداد نمونه\tدرصد\tتوضیحات\nآموزش (Train)\t۷۰۰۰\t۷۰٪\tشامل داده‌های نرمال و غیرنرمال\nاعتبارسنجی (Validation)\t۱۵۰۰\t۱۵٪\tتنظیم ابرپارامترها و توقف زودهنگام\nآزمون (Test)\t۱۵۰۰\t۱۵٪\tارزیابی نهایی بدون نشت داده\n[[/table]]`,
      },
      {
        title: 'الگوریتم پیشنهادی و تحلیل پیچیدگی',
        desc: 'قالب آماده الگوریتم شماره‌دار همراه با بلوک انگلیسی (LTR) و تحلیل مرتبه زمانی',
        body: `:::algorithm الگوریتم آموزش و بهینه‌سازی مدل پیشنهادی\nورودی: مجموعه‌دادهٔ آموزشی $D = \\{(x_i, y_i)\\}_{i=1}^N$ و نرخ یادگیری $\\eta$\nپیش‌پردازش و استانداردسازی بردارهای ویژگی\nمقداردهی اولیهٔ وزن‌ها $\\theta_0$ با توزیع Xavier\nبرای هر دوره $t = 1 \\dots T$: محاسبهٔ تابع خطا و به‌روزرسانی $\\theta_{t+1} = \\theta_t - \\eta \\nabla \\mathcal{L}(\\theta_t)$\nخروجی: پارامترهای بهینهٔ $\\theta^*$ و مدل آموزش‌دیده\n:::\n\nتحلیل پیچیدگی زمانی نشان می‌دهد الگوریتم پیشنهادی در مرحلهٔ استنتاج با پیچیدگی $O(N \\log N)$ اجرا می‌شود.\n\n:::ltr\nAlgorithm Complexity: Time = O(N log N), Space = O(B * d) per mini-batch.\n:::`,
      },
      {
        title: 'ماتریس درهم‌ریختگی و فرمول‌های ارزیابی',
        desc: 'فرمول‌های Accuracy، Sensitivity، Precision، F1-Score و ماتریس Confusion Matrix',
        body: `## معیارهای ارزیابی کمی\nبرای سنجش دقیق عملکرد طبقه‌بندی، علاوه بر دقت کل، از معیارهای حساسیت (Recall)، صحت (Precision) و امتیاز $F_1$ استفاده شده است:\n\n$$\n\\text{Accuracy} = \\frac{TP + TN}{TP + TN + FP + FN}, \\quad F_1 = \\frac{2 \\times \\text{Precision} \\times \\text{Recall}}{\\text{Precision} + \\text{Recall}}\n$$\n\n[[table:ماتریس درهم‌ریختگی (Confusion Matrix) مدل پیشنهادی روی داده‌های آزمون]]\nکلاس واقعی / پیش‌بینی\tکلاس مثبت (پیش‌بینی)\tکلاس منفی (پیش‌بینی)\nکلاس مثبت (واقعی)\tTP = ۲۸۴\tFN = ۱۴\nکلاس منفی (واقعی)\tFP = ۹\tTN = ۲۹۳\n[[/table]]\n\n[[table:مقایسهٔ عملکرد مدل پیشنهادی با روش‌های مرجع]]\nمدل\tAccuracy (%)\tPrecision (%)\tRecall (%)\tF1-Score (%)\nروش پایه (SVM)\t۸۶.۴\t۸۵.۱\t۸۴.۷\t۸۴.۹\nشبکه عصبی MLP\t۹۱.۲\t۹۰.۶\t۸۹.۸\t۹۰.۲\nمدل پیشنهادی\t۹۶.۲\t۹۶.۹\t۹۵.۳\t۹۶.۱\n[[/table]]`,
      },
      {
        title: 'نتیجه‌گیری و پیشنهادهای پژوهش آتی',
        desc: 'جمع‌بندی یافته‌ها، محدودیت‌های پژوهش و مسیرهای توسعهٔ آینده',
        body: `## جمع‌بندی و نتیجه‌گیری\nنتایج آزمایش‌های تجربی نشان داد که مدل پیشنهادی در مقایسه با روش‌های مرجع، ضمن کاهش خطای طبقه‌بندی، پایداری بیشتری در برابر نویز داده‌ها دارد.\n\n## پیشنهادها برای پژوهش‌های آینده\n1. بررسی تعمیم‌پذیری معماری پیشنهادی در داده‌های چندوجهی و بلادرنگ.\n2. استفاده از روش‌های یادگیری فدرال برای حفظ حریم خصوصی داده‌های توزیع‌شده.\n3. فشرده‌سازی مدل (Pruning و Quantization) جهت اجرا روی سامانه‌های نهفته.`,
      },
    ],
  },
  humanities: {
    label: 'علوم انسانی و حقوق',
    items: [
      {
        title: 'طرح پژوهش کامل (مسئله، پرسش، فرضیه، روش)',
        desc: 'ساختار استاندارد فصل اول پایان‌نامه‌های حقوق، ادبیات، تاریخ، فلسفه و الهیات',
        body: `## بیان مسئله\nمسئلهٔ محوری این پژوهش بررسی مبانی نظری و کارکردهای عملی موضوع مورد مطالعه در بستر متون مرجع و رویه‌های جاری است؛ موضوعی که با وجود پیشینهٔ غنی، در پژوهش‌های متأخر کمتر به صورت نظام‌مند و تطبیقی واکاوی شده است.\n\n## پرسش‌های پژوهش\n- **پرسش اصلی:** مهم‌ترین مؤلفه‌ها و مبانی حاکم بر موضوع پژوهش کدام‌اند و چه نسبتی با چارچوب نظری منتخب دارند؟\n- **پرسش فرعی نخست:** رویکرد مکاتب یا نظام‌های پیشین در تبیین این مسئله چه نقاط اشتراک و افتراقی دارد؟\n- **پرسش فرعی دوم:** پیامدهای عملی یا حقوقی پذیرش هر یک از دیدگاه‌ها چیست؟\n\n## فرضیهٔ پژوهش\nبه نظر می‌رسد میان مبانی نظری و کاربست عملی موضوع رابطه‌ای معنادار و نظام‌مند وجود دارد که با بازخوانی انتقادی منابع دست‌اول قابل تبیین است.\n\n## روش پژوهش\nاین پژوهش از نظر هدف **بنیادی–کاربردی** و از حیث شیوهٔ گردآوری داده‌ها **کتابخانه‌ای–اسنادی** با رویکرد **توصیفی–تحلیلی و تطبیقی** است.`,
      },
      {
        title: 'جدول تحلیل تطبیقی مکاتب / نظام‌های حقوقی',
        desc: 'مقایسهٔ ساختاریافتهٔ دو یا سه دیدگاه فقهی، حقوقی یا فلسفی',
        body: `[[table:مقایسهٔ تطبیقی دیدگاه‌ها و مبانی نظری پژوهش]]\nمحور مقایسه\tدیدگاه اول (مشهور / سنتی)\tدیدگاه دوم (نوین / تطبیقی)\tجمع‌بندی نگارنده\nمبنای استدلال\tنصوص صریح و رویهٔ مستقر\tتحلیل غایی و مصلحت‌سنجی\tتلفیق نص و مصلحت عقلایی\nقلمرو شمول\tتفسیر مضیق در موارد منصوص\tتفسیر موسع بر پایهٔ قواعد عام\tتفسیر متوازن در چارچوب قانون\nضمانت اجرا\tبطلان یا عدم نفوذ\tمسئولیت مدنی و جبران خسارت\tتفکیک میان حکم تکلیفی و وضعی\n[[/table]]`,
      },
      {
        title: 'استناد به ماده قانونی، رأی وحدت رویه یا متن مرجع',
        desc: 'کادر مجزا برای مواد قانونی، آرای قضایی، آیات، احادیث یا اسناد تاریخی',
        body: `:::source ماده ۱۰ قانون مدنی\nقراردادهای خصوصی نسبت به کسانی که آن را منعقد نموده‌اند، در صورتی که مخالف صریح قانون نباشد، نافذ است.\n:::\n\nچنان‌که از مفاد این ماده برمی‌آید، اصل حاکمیت اراده تا جایی معتبر است که با قواعد آمره و نظم عمومی در تعارض نباشد.`,
      },
      {
        title: 'درج بیت شعر دو‌مصراعی و تحلیل ادبی',
        desc: 'قالب استاندارد تراز‌شده برای ابیات فارسی و عربی همراه با تحلیل بلاغی',
        body: `:::poem\nتوانا بود هر که دانا بود | ز دانش دل پیر برنا بود\nز گهواره تا گور دانش بجوی | که از دانش آید به جان آبروی\n:::\n\nدر ابیات فوق، پیوند میان «دانایی» و «توانایی» به صورت متقارن و با تکیه بر جناس و تناسب معنایی برجسته شده است.`,
      },
    ],
  },
  management: {
    label: 'مدیریت، اقتصاد و علوم اجتماعی',
    items: [
      {
        title: 'جامعه آماری و فرمول حجم نمونه کوکران',
        desc: 'تشریح روش نمونه‌گیری همراه با رابطهٔ ریاضی کوکران',
        body: `## جامعهٔ آماری و حجم نمونه\nجامعهٔ آماری این پژوهش شامل تمامی خبرگان و کارشناسان سازمان مورد مطالعه به تعداد $N = 1200$ نفر است. برای تعیین حداقل حجم نمونهٔ آماری از فرمول کوکران در سطح خطای $d = 0.05$ استفاده شد:\n\n$$\nn = \\frac{\\frac{z^2 p q}{d^2}}{1 + \\frac{1}{N}\\left(\\frac{z^2 p q}{d^2} - 1\\right)} = \\frac{384.16}{1 + \\frac{383.16}{1200}} \\approx 291\n$$`,
      },
      {
        title: 'فرضیه‌های پژوهش و مدل مفهومی',
        desc: 'فرمول‌بندی استاندارد فرضیهٔ اصلی، فرعی، میانجی و جدول متغیرها',
        body: `## فرضیه‌های پژوهش\n- **فرضیهٔ اصلی:** متغیر مستقل تأثیر مثبت و معناداری بر متغیر وابسته دارد ($p < 0.05$).\n- **فرضیهٔ فرعی ۱:** متغیر میانجی نقش واسطه‌ای معناداری در رابطهٔ میان متغیر مستقل و وابسته ایفا می‌کند.\n- **فرضیهٔ فرعی ۲:** متغیر تعدیل‌گر شدت این رابطه را در سطح اطمینان ۹۵٪ تغییر می‌دهد.`,
      },
      {
        title: 'جدول شاخص‌های توصیفی، پایایی و روایی (APA)',
        desc: 'گزارش میانگین، انحراف معیار، آلفای کرونباخ، پایایی ترکیبی (CR) و AVE',
        body: `[[table:شاخص‌های توصیفی، پایایی و روایی همگرا (AVE)]]\nمتغیر پژوهش\tمیانگین\tانحراف معیار\tآلفای کرونباخ\tپایایی ترکیبی (CR)\tAVE\nمتغیر مستقل\t۳.۸۴\t۰.۶۲\t۰.۸۷\t۰.۹۱\t۰.۶۶\nمتغیر میانجی\t۳.۷۲\t۰.۵۹\t۰.۸۴\t۰.۸۸\t۰.۶۲\nمتغیر وابسته\t۳.۹۱\t۰.۵۸\t۰.۸۹\t۰.۹۲\t۰.۶۹\n[[/table]]`,
      },
      {
        title: 'جدول آزمون فرضیه‌ها و ضرایب مسیر (SEM)',
        desc: 'گزارش ضریب مسیر (β)، آماره t، سطح معناداری و نتیجه فرضیه',
        body: `[[table:نتایج آزمون فرضیه‌های پژوهش در مدل معادلات ساختاری]]\nمسیر فرضیه\tضریب مسیر ($\\beta$)\tآماره $t$\tسطح معناداری ($p$)\tنتیجه\nمستقل $\\rightarrow$ وابسته\t۰.۴۸\t۶.۴۲\t$p < 0.001$\tتأیید\nمستقل $\\rightarrow$ میانجی\t۰.۵۳\t۷.۱۵\t$p < 0.001$\tتأیید\nمیانجی $\\rightarrow$ وابسته\t۰.۳۹\t۴.۸۶\t$p < 0.001$\tتأیید\n[[/table]]`,
      },
    ],
  },
  arts: {
    label: 'هنر و معماری',
    items: [
      {
        title: 'بیانیهٔ کانسپت و مبانی نظری طراحی',
        desc: 'ساختار تشریح ایدهٔ محوری، هندسه، نورپردازی، مصالح و سیرکولاسیون فضایی',
        body: `## تحلیل مبانی نظری و کانسپت طراحی\nایدهٔ محوری طرح بر پایهٔ **تعامل فضای درونی و بیرونی**، بهره‌گیری از **نور طبیعی کنترل‌شده** و تناسبات هندسی بومی شکل گرفته است. سلسله‌مراتب دسترسی‌ها به گونه‌ای طراحی شده که ضمن حفظ آرامش فضاهای خصوصی، عرصه‌های جمعی با شفافیت بصری بالا به هم پیوند بخورند.\n\n### اصول راهبردی فرم و فضا\n- انعطاف‌پذیری فضاهای چندعملکردی با قابلیت تغییر کاربری.\n- استفاده از مصالح بوم‌آورد و همساز با اقلیم منطقه.`,
      },
      {
        title: 'تحلیل سایت، اقلیم و جدول SWOT',
        desc: 'ارزیابی نقاط قوت، ضعف، فرصت‌ها و تهدیدهای بستر طرح',
        body: `[[table:تحلیل SWOT بستر و سایت پروژه]]\nعامل\tنکات کلیدی\nنقاط قوت (Strengths)\tدسترسی مستقیم به محور اصلی و دید بصری مطلوب به فضای سبز\nنقاط ضعف (Weaknesses)\tترافیک سواره در ضلع جنوبی و شیب تند در بخش شمالی سایت\nفرصت‌ها (Opportunities)\tامکان ایجاد پیوند پیاده‌محور با بافت فرهنگی پیرامون\nتهدیدها (Threats)\tآلودگی صوتی ناشی از بزرگراه مجاور و نیاز به عایق‌سازی آکوستیک\n[[/table]]`,
      },
      {
        title: 'برنامهٔ فیزیکی و جدول ریزفضاها',
        desc: 'جدول مساحت، تعداد، سرانه و روابط عملکردی فضاهای پروژه',
        body: `[[table:برنامهٔ فیزیکی و جدول ریزفضاهای پیشنهادی]]\nعرصه / فضا\tتعداد\tمساحت واحد (مترمربع)\tمساحت کل (مترمربع)\tملاحظات عملکردی\nفضای ورودی و لابی\t۱\t۲۲۰\t۲۲۰\tدسترسی مستقیم و کنترل تردد\nگالری و فضای نمایش\t۳\t۱۸۰\t۵۴۰\tنورپردازی سقفی کنترل‌شده\nکارگاه‌های تخصصی\t۴\t۱۲۰\t۴۸۰\tتهویه مستقل و نور شمالی\n[[/table]]`,
      },
      {
        title: 'شناسنامهٔ فنی اثر یا نمونهٔ موردی',
        desc: 'جدول مشخصات اثر، طراح، دورهٔ تاریخی، مصالح و موقعیت جغرافیایی',
        body: `[[table:شناسنامهٔ فنی نمونهٔ موردی]]\nمشخصه\tتوضیحات\nعنوان اثر / بنا\tنام اثر یا پروژه\nطراح / معمار\tنام طراح یا معمار\nسال احداث / خلق\tدورهٔ تاریخی یا سال ساخت\nمصالح و سیستم سازه\tآجر، سنگ، بتنی یا سیستم سازه فضاکار\nویژگی شاخص\tاستفاده از حیاط مرکزی و تهویهٔ طبیعی\n[[/table]]`,
      },
    ],
  },
  science: {
    label: 'علوم پایه، زیستی و کشاورزی',
    items: [
      {
        title: 'مواد، تجهیزات و پروتکل آزمایش',
        desc: 'ساختار گزارش دقیق مواد مصرفی، تیمارها، تکرارها و شرایط کنترل‌شده',
        body: `## مواد و روش کار\nاین آزمایش در قالب **طرح کاملاً تصادفی (CRD)** با ۴ تیمار و ۳ تکرار (جمعاً ۱۲ واحد آزمایشی) انجام شد. تمامی نمونه‌ها پیش از اندازه‌گیری در دمای استاندارد $25 \\pm 1^\\circ\\text{C}$ و رطوبت نسبی ۶۰٪ نگهداری شدند.\n\n### تجهیزات و معرف‌های مورد استفاده\n- دستگاه طیف‌سنج (Spectrophotometer) با دقت قرائت $\\pm 0.5\\,\\text{nm}$.\n- معرف‌های آزمایشگاهی با خلوص تحلیلی (Analytical Grade).`,
      },
      {
        title: 'جدول تجزیه واریانس (ANOVA)',
        desc: 'جدول استاندارد گزارش درجات آزادی، میانگین مربعات، آماره F و سطح احتمال',
        body: `[[table:نتایج تجزیه واریانس (ANOVA) برای صفت مورد بررسی]]\nمنبع تغییرات (S.O.V)\tدرجه آزادی (df)\tمجموع مربعات (SS)\tمیانگین مربعات (MS)\tآماره F\tسطح احتمال (P-value)\nتیمار (Treatment)\t۳\t۴۲.۱۸\t۱۴.۰۶\t۸.۹۴**\t۰.۰۰۲\nخطای آزمایشی (Error)\t۸\t۱۲.۵۸\t۱.۵۷\t-\t-\nکل (Total)\t۱۱\t۵۴.۷۶\t-\t-\t-\n[[/table]]`,
      },
      {
        title: 'مقایسهٔ میانگین تیمارها (آزمون دانکن / توکی)',
        desc: 'جدول گزارش میانگین ± خطای معیار همراه با حروف آماری هم‌گروهی',
        body: `[[table:مقایسهٔ میانگین تیمارها بر اساس آزمون چنددامنه‌ای دانکن در سطح ۵٪]]\nتیمار\tمیانگین $\\pm$ خطای معیار ($\\text{Mean} \\pm \\text{SE}$)\tگروه آماری\nشاهد (Control)\t$12.40 \\pm 0.35$\tc\nتیمار اول\t$16.85 \\pm 0.42$\tb\nتیمار دوم\t$21.30 \\pm 0.38$\ta\n[[/table]]`,
      },
    ],
  },
};

export function TemplateBankModal({ open, onClose, onInsertSnippet }: TemplateBankModalProps) {
  const [tab, setTab] = useState<DisciplineTab>('engineering');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <BookOpenCheck className="h-4 w-4 text-sky-300" />
            <span>بانک الگوهای تخصصی نگارش پایان‌نامه (بر اساس رشته)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-4 pt-2 gap-1.5">
          {(Object.keys(TEMPLATES) as DisciplineTab[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-t-lg px-3 py-2 text-xs font-bold ${
                tab === k ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {TEMPLATES[k].label}
            </button>
          ))}
        </div>

        <div className="p-5 space-y-3 overflow-y-auto">
          {TEMPLATES[tab].items.map((item) => (
            <div key={item.title} className="rounded-xl border border-slate-200 p-4 space-y-2 hover:border-sky-300">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">{item.title}</h4>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onInsertSnippet(item.body);
                    onClose();
                  }}
                  className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  درج الگو
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface AcademicBlocksModalProps {
  open: boolean;
  onClose: () => void;
  mediaAssets: ThesisMediaAsset[];
  onInsertBlock: (snippet: string) => void;
}

export function AcademicBlocksModal({ open, onClose, mediaAssets, onInsertBlock }: AcademicBlocksModalProps) {
  const [tab, setTab] = useState<'poem' | 'algorithm' | 'figures' | 'source'>('poem');
  const [poemText, setPoemText] = useState('توانا بود هر که دانا بود | ز دانش دل پیر برنا بود');
  const [algoTitle, setAlgoTitle] = useState('الگوریتم پیشنهادی پژوهش');
  const [algoSteps, setAlgoSteps] = useState(
    'ورودی: داده‌های خام $X$\nپیش‌پردازش و نرمال‌سازی داده‌ها\nاجرای مدل و محاسبهٔ خروجی بهینه\nخروجی: مقادیر پیش‌بینی‌شده',
  );
  const [sourceTitle, setSourceTitle] = useState('ماده ۱۰ قانون مدنی');
  const [sourceBody, setSourceBody] = useState('متن قانون، آیه، حدیث یا سند تاریخی را اینجا وارد کنید...');

  const [figCaption, setFigCaption] = useState('مقایسهٔ تصویری خروجی‌ها');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  if (!open) return null;

  const toggleMediaId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev,
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <Sparkles className="h-4 w-4 text-sky-300" />
            <span>ابزارهای تخصصی رشته‌ای (شعر، الگوریتم، چندتصویری، متن مرجع)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-4 pt-2 gap-1.5">
          <button
            type="button"
            onClick={() => setTab('poem')}
            className={`inline-flex items-center gap-1 rounded-t-lg px-3 py-2 text-xs font-bold ${
              tab === 'poem' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'
            }`}
          >
            <Feather className="h-3.5 w-3.5" />
            <span>بیت شعر دو‌مصراعی</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('algorithm')}
            className={`inline-flex items-center gap-1 rounded-t-lg px-3 py-2 text-xs font-bold ${
              tab === 'algorithm' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>الگوریتم شماره‌دار</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('figures')}
            className={`inline-flex items-center gap-1 rounded-t-lg px-3 py-2 text-xs font-bold ${
              tab === 'figures' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>مقایسه تصاویر کنار هم</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('source')}
            className={`inline-flex items-center gap-1 rounded-t-lg px-3 py-2 text-xs font-bold ${
              tab === 'source' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            <span>ماده قانونی / آیه / سند</span>
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {tab === 'poem' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  ابیات را بنویسید (بین مصراع اول و دوم علامت <code className="rounded bg-slate-100 px-1">|</code> بگذارید):
                </label>
                <textarea
                  rows={4}
                  value={poemText}
                  onChange={(e) => setPoemText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInsertBlock(`:::poem\n${poemText.trim()}\n:::`);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white"
                >
                  درج شعر در متن
                </button>
              </div>
            </>
          )}

          {tab === 'algorithm' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان الگوریتم</label>
                <input
                  type="text"
                  value={algoTitle}
                  onChange={(e) => setAlgoTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">مراحل الگوریتم (هر خط یک گام؛ پشتیبانی از فرمول $...$):</label>
                <textarea
                  rows={5}
                  value={algoSteps}
                  onChange={(e) => setAlgoSteps(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInsertBlock(`:::algorithm ${algoTitle.trim()}\n${algoSteps.trim()}\n:::`);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white"
                >
                  درج الگوریتم در فصل
                </button>
              </div>
            </>
          )}

          {tab === 'figures' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان کلی شکل ترکیبی</label>
                <input
                  type="text"
                  value={figCaption}
                  onChange={(e) => setFigCaption(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              {mediaAssets.length === 0 ? (
                <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                  ابتدا از دکمه‌های «درج تصویر» یا «ساخت نمودار» حداقل ۲ تصویر به پروژه اضافه کنید تا بتوانید کنار هم قرارشان دهید.
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-3">
                  {mediaAssets.map((m) => {
                    const active = selectedIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMediaId(m.id)}
                        className={`rounded-xl border p-2 text-center transition ${
                          active ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-200' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <img src={m.dataBase64} alt={m.filename} className="h-20 w-full object-contain" />
                        <span className="mt-1 block truncate text-[11px] font-semibold">{m.filename}</span>
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                  انصراف
                </button>
                <button
                  type="button"
                  disabled={selectedIds.length < 2}
                  onClick={() => {
                    const lines = selectedIds.map((id, i) => `![(${['الف', 'ب', 'پ'][i] ?? i + 1})](media:${id})`).join('\n');
                    onInsertBlock(`:::figures ${figCaption.trim()}\n${lines}\n:::`);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
                >
                  درج تصاویر کنار هم
                </button>
              </div>
            </>
          )}

          {tab === 'source' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان مرجع (مثال: ماده ۱۰ قانون مدنی / سوره علق)</label>
                <input
                  type="text"
                  value={sourceTitle}
                  onChange={(e) => setSourceTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">متن مرجع:</label>
                <textarea
                  rows={4}
                  value={sourceBody}
                  onChange={(e) => setSourceBody(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInsertBlock(`:::source ${sourceTitle.trim()}\n${sourceBody.trim()}\n:::`);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white"
                >
                  درج متن مرجع
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
