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
  abstractFa:
    'تشخیص خودکار و دقیق آریتمی‌های قلبی از روی سیگنال الکتروکاردیوگرام (ECG) نقش حیاتی در پیشگیری از حوادث قلبی-عروقی ایفا می‌کند. در این پایان‌نامه، یک معماری ترکیبی مبتنی بر شبکه‌های عصبی کانولوشنی یک‌بعدی (1D-CNN) و مکانیزم توجه برای استخراج خودکار ویژگی‌های زمانی-مکانی از سیگنال‌های قلبی بدون نیاز به استخراج دستی ویژگی پیشنهاد شده است. ارزیابی آزمایش‌ها روی مجموعه‌دادهٔ استاندارد MIT-BIH نشان داد که مدل پیشنهادی با دقت ۹۷.۴ درصد و امتیاز F1 برابر با ۹۶.۸ درصد، نسبت به روش‌های پایه بهبود معناداری ایجاد می‌کند.',
  abstractEn:
    'Automated and accurate detection of cardiac arrhythmias from electrocardiogram (ECG) signals plays a vital role in preventing cardiovascular events. This thesis proposes a hybrid architecture combining 1D Convolutional Neural Networks (1D-CNN) with an attention mechanism for automatic spatio-temporal feature extraction. Experimental evaluation on the MIT-BIH benchmark demonstrates 97.4% accuracy and 96.8% F1-score, significantly outperforming baseline classifiers.',
  keywordsFa: 'آریتمی قلبی، الکتروکاردیوگرام، یادگیری عمیق، شبکه عصبی کانولوشنی، مکانیزم توجه',
  keywordsEn: 'Cardiac Arrhythmia, Electrocardiogram, Deep Learning, Convolutional Neural Network, Attention Mechanism',
  citationStyle: 'ieeetr-fa',
  symbolAbbreviations: [
    { id: 's1', symbol: 'ECG', meaning: 'الکتروکاردیوگرام (Electrocardiogram)' },
    { id: 's2', symbol: 'CNN', meaning: 'شبکه عصبی کانولوشنی (Convolutional Neural Network)' },
    { id: 's3', symbol: 'MLP', meaning: 'پرسپترون چندلایه (Multi-Layer Perceptron)' },
    { id: 's4', symbol: 'SNR', meaning: 'نسبت سیگنال به نویز (Signal-to-Noise Ratio)' },
  ],
  glossaryTerms: [
    { id: 'g1', key: 'Electrocardiogram', fa: 'الکتروکاردیوگرام', en: 'Electrocardiogram' },
    { id: 'g2', key: 'Backpropagation', fa: 'پس‌انتشار خطا', en: 'Backpropagation' },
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
  ],
  chapterDrafts: [
    {
      id: 'chapter1',
      titleFa: 'کلیات پژوهش',
      titleEn: 'Introduction',
      body: `## مقدمه و بیان مسئله
بیماری‌های قلبی-عروقی یکی از اصلی‌ترین علل مرگ‌ومیر در جهان به شمار می‌روند و پایش مداوم سیگنال @gls[Electrocardiogram] ابزار اصلی تشخیص زودهنگام آریتمی‌ها است @fn[Electrocardiogram (ECG)]. روش‌های کلاسیک تحلیل سیگنال به دلیل وابستگی شدید به ویژگی‌های دستی و حساسیت بالا به نویز پایه و تداخل عضلانی، در داده‌های بالینی واقعی با افت عملکرد مواجه می‌شوند @cite[Moody01mitbih].

## اهمیت، اهداف و فرضیهٔ پژوهش
- **هدف اصلی:** طراحی سامانهٔ هوشمند تشخیص خودکار آریتمی‌های قلبی با دقت بالا و پیچیدگی محاسباتی مناسب.
- **فرضیه:** ترکیب لایه‌های کانولوشنی یک‌بعدی با مکانیزم توجه می‌تواند دقت و امتیاز $F_1$ طبقه‌بندی را نسبت به مدل‌های مرسوم MLP و SVM بهبود بخشد @cite[Hannun19cardiologist].

## ساختار پایان‌نامه
در فصل دوم مبانی نظری و پیشینهٔ پژوهش بررسی می‌شود؛ فصل سوم معماری پیشنهادی را تشریح می‌کند؛ فصل چهارم به تحلیل نتایج عددی و ماتریس درهم‌ریختگی اختصاص دارد و فصل پنجم نتیجه‌گیری و پیشنهادهای آتی را ارائه می‌دهد.`,
    },
    {
      id: 'chapter2',
      titleFa: 'مبانی نظری و پیشینهٔ پژوهش',
      titleEn: 'Literature Review',
      body: `## مروری بر روش‌های تشخیص آریتمی
در دهه‌های گذشته، الگوریتم‌های یادگیری ماشین کلاسیک مانند ماشین بردار پشتیبان (SVM) و پرسپترون چندلایه (MLP) برای طبقه‌بندی ضربان‌های قلبی به کار رفته‌اند. با ظهور یادگیری عمیق، استخراج خودکار ویژگی‌ها جایگزین روش‌های دستی شده است @cite[Hannun19cardiologist].

[[table:مقایسهٔ رویکردهای پیشین در طبقه‌بندی سیگنال‌های قلبی]]
رویکرد\tنوع ویژگی\tنقاط قوت\tمحدودیت اصلی
روش‌های کلاسیک (SVM)\tویژگی‌های دستی موجک\tسرعت آموزش بالا\tحساسیت به نویز و افت تعمیم‌پذیری
شبکه عصبی MLP\tبردار ویژگی آماری\tپیاده‌سازی ساده\tعدم مدل‌سازی وابستگی زمانی محلی
معماری عمیق پیشنهادی\tاستخراج خودکار سلسله‌مراتبی\tدقت و پایداری بالا\tنیاز به دادهٔ برچسب‌دار کافی
[[/table]]`,
    },
    {
      id: 'chapter3',
      titleFa: 'روش‌شناسی و معماری پیشنهادی',
      titleEn: 'Methodology',
      body: `## پیش‌پردازش و نرمال‌سازی سیگنال
برای حذف نویز فرکانس بالا و رانش خط پایه از فیلتر میان‌گذر باترورث و نرمال‌سازی $z$-score استفاده شده است:

$$
\\hat{x}_i = \\frac{x_i - \\mu}{\\sigma + \\epsilon}
$$

## الگوریتم آموزش مدل پیشنهادی
:::algorithm الگوریتم آموزش شبکهٔ کانولوشنی همراه با مکانیزم توجه
ورودی: پنجره‌های سیگنال نرمال‌شده $X$ و برچسب‌های کلاس $Y$
تقسیم داده‌ها به بخش‌های آموزش (۷۰٪)، اعتبارسنجی (۱۵٪) و آزمون (۱۵٪)
استخراج ویژگی‌های محلی توسط بلوک‌های کانولوشن یک‌بعدی
محاسبهٔ وزن‌های توجه و به‌روزرسانی پارامترها با بهینه‌ساز Adam و پس‌انتشار خطا @gls[Backpropagation]
خروجی: مدل آموزش‌دیدهٔ طبقه‌بندی آریتمی
:::

:::ltr
Architecture Summary: 1D-CNN Backbone (3 residual blocks) -> Multi-Head Temporal Attention -> Softmax Output Layer.
:::`,
    },
    {
      id: 'chapter4',
      titleFa: 'پیاده‌سازی و ارزیابی نتایج',
      titleEn: 'Results and Evaluation',
      body: `## معیارهای ارزیابی کمی
برای سنجش عملکرد مدل، از معیارهای دقت کل (Accuracy) و امتیاز $F_1$ استفاده شده است:

$$
\\text{Accuracy} = \\frac{TP + TN}{TP + TN + FP + FN}, \\quad F_1 = \\frac{2 \\times \\text{Precision} \\times \\text{Recall}}{\\text{Precision} + \\text{Recall}}
$$

[[table:ماتریس درهم‌ریختگی مدل پیشنهادی روی داده‌های آزمون]]
کلاس واقعی / پیش‌بینی\tضربان نرمال (پیش‌بینی)\tآریتمی (پیش‌بینی)
ضربان نرمال (واقعی)\tTP = ۴۸۲۰\tFN = ۸۵
آریتمی (واقعی)\tFP = ۴۵\tTN = ۴۹۵۰
[[/table]]

[[table:مقایسهٔ عملکرد مدل پیشنهادی با روش‌های مرجع روی MIT-BIH]]
مدل\tAccuracy (%)\tPrecision (%)\tRecall (%)\tF1-Score (%)
ماشین بردار پشتیبان (SVM)\t۹۱.۴\t۹۰.۲\t۸۹.۸\t۹۰.۰
شبکه عصبی MLP\t۹۳.۸\t۹۳.۱\t۹۲.۵\t۹۲.۸
مدل پیشنهادی (1D-CNN + Attention)\t۹۷.۴\t۹۷.۶\t۹۶.۱\t۹۶.۸
[[/table]]`,
    },
    {
      id: 'chapter5',
      titleFa: 'نتیجه‌گیری و پیشنهادها',
      titleEn: 'Conclusion and Future Work',
      body: `## جمع‌بندی یافته‌ها
نتایج آزمایش‌های تجربی نشان داد که معماری ترکیبی پیشنهادی در تشخیص آریتمی‌های قلبی به دقت ۹۷.۴ درصد دست می‌یابد و نسبت به روش‌های پایه خطای کمتری در شرایط نویزی دارد.

## پیشنهادها برای پژوهش‌های آینده
1. بررسی پیاده‌سازی مدل سبک‌شده روی سخت‌افزارهای پوشیدنی و نهفته (Edge AI).
2. استفاده از یادگیری فدرال برای آموزش توزیع‌شده با حفظ محرمانگی داده‌های بیماران.`,
    },
  ],
};

// 1. Export Word (.docx)
const docxBytes = await createThesisDocxBytes(input, assets);
fs.writeFileSync(path.resolve('samples/ecg-msc-sample.docx'), docxBytes);
console.log('SAMPLE_DOCX_BUILT:', docxBytes.length, 'bytes');

// 2. Build LaTeX project & compile PDF via XeLaTeX
const files = buildThesisProject(input, assets);
const tmpDir = '/tmp/ut-ecg-msc-sample';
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
fs.writeFileSync(path.resolve('samples/ecg-msc-sample.pdf'), pdfBytes);
console.log('SAMPLE_PDF_BUILT:', pdfBytes.length, 'bytes');
