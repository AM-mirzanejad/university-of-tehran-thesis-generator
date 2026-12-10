import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_PDF = path.resolve('docs/fa/tehran-thesis-step-by-step-guide.pdf');
fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });

function imgBase64(relPath) {
  const buf = fs.readFileSync(path.resolve(relPath));
  return `data:image/png;base64,${buf.toString('base64')}`;
}

const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>راهنمای جامع و تخصصی ۰ تا ۱۰۰ ساخت پایان‌نامه ارشد — تهران تز</title>
  <style>
    @page { size: A4; margin: 13mm 15mm; }
    * { box-sizing: border-box; font-family: Vazirmatn, Tahoma, sans-serif; }
    body { margin: 0; color: #0f172a; line-height: 1.82; font-size: 12px; background: #fff; }
    .cover {
      min-height: 260mm; display: flex; flex-direction: column; justify-content: center; align-items: center;
      text-align: center; padding: 30px; border-radius: 18px;
      background: linear-gradient(145deg, #081428 0%, #0f294a 55%, #1e3a8a 100%);
      color: #fff; page-break-after: always; break-after: page;
    }
    .cover img { width: 108px; margin-bottom: 18px; background: #fff; border-radius: 50%; padding: 6px; }
    .cover .badge { background: rgba(56,189,248,0.2); color: #7dd3fc; padding: 5px 16px; border-radius: 999px; font-size: 11px; font-weight: 700; margin-bottom: 14px; }
    .cover h1 { font-size: 25px; margin: 10px 0; line-height: 1.5; }
    .cover p { max-width: 480px; font-size: 13px; color: #cbd5e1; }
    .cover .meta { margin-top: 28px; font-size: 11.5px; color: #94a3b8; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 14px; width: 85%; line-height: 1.9; }
    .section { page-break-after: always; break-after: page; padding-top: 2px; }
    .section:last-child { page-break-after: auto; break-after: auto; }
    h2 { font-size: 16.5px; color: #0b1d3a; border-right: 4px solid #1e3a8a; padding-right: 10px; margin: 0 0 10px; }
    h3 { font-size: 13.5px; color: #1e3a8a; margin: 12px 0 6px; }
    .tip { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 10px; padding: 9px 13px; margin: 8px 0; font-size: 11.5px; color: #0c4a6e; }
    .warn { background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 9px 13px; margin: 8px 0; font-size: 11.5px; color: #78350f; }
    .shot { width: 100%; max-height: 98mm; object-fit: contain; border: 1px solid #cbd5e1; border-radius: 10px; margin: 8px 0; box-shadow: 0 4px 14px rgba(15,23,42,0.07); }
    ul, ol { margin: 5px 0 10px; padding-right: 20px; }
    li { margin-bottom: 3px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; margin: 8px 0 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: right; }
    th { background: #f1f5f9; color: #0b1d3a; font-weight: 800; }
    code { background: #f1f5f9; padding: 1px 5px; border-radius: 4px; font-family: monospace; font-size: 11px; direction: ltr; display: inline-block; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .grid2 .shot { max-height: 76mm; }
  </style>
</head>
<body>
  <div class="cover">
    <img src="${imgBase64('docs/brand/logo-circle.png')}" alt="Brand Logo" />
    <span class="badge">کتابچهٔ مرجع و راهنمای جامع ۰ تا ۱۰۰ (نسخهٔ ۱۴۰۵)</span>
    <h1>آموزش کامل و گام‌به‌گام ساخت، نگارش و تحویل پایان‌نامه کارشناسی ارشد با «تهران تز»</h1>
    <p>
      راهنمای جامع همراه با اجرای عملی یک پایان‌نامهٔ کامل کارشناسی ارشد از صفر تا دریافت خروجی‌های نهایی
      Word، PDF فوری، LaTeX، بررسی همانندجو ایرانداک و ساخت اسلایدهای جلسهٔ دفاع
    </p>
    <div class="meta">
      <strong>سناریوی عملی مستندشده در این راهنما:</strong><br/>
      عنوان: «طراحی و ارزیابی سامانهٔ هوشمند طبقه‌بندی سیگنال‌های قلبی با شبکه‌های عصبی عمیق»<br/>
      مقطع: کارشناسی ارشد | دانشکدگان علوم و فنون نوین دانشگاه تهران | فایل خروجی نمونه: <code>samples/ecg-msc-sample.pdf</code> &amp; <code>.docx</code><br/>
      آدرس سامانه: https://am-mirzanejad.github.io/university-of-tehran-thesis-generator/
    </div>
  </div>

  <!-- Page 2: Overview & 3 Entry Paths -->
  <div class="section">
    <h2>۱. آشنایی با سامانه، حریم خصوصی و انتخاب مسیر شروع</h2>
    <p>
      سامانهٔ <strong>تهران تز</strong> یک محیط ۱۰۰٪ تحت وب و بدون نیاز به سرور است؛ یعنی تمامی اطلاعات هویتی، متن فصل‌ها، فایل‌های PDF و Word و تصاویر شما صرفاً داخل حافظهٔ مرورگر خودتان پردازش می‌شوند و هیچ داده‌ای به اینترنت ارسال نمی‌گردد.
    </p>
    <h3>۳ مسیر شروع در صفحهٔ اول (خوش‌آمد)</h3>
    <table>
      <thead>
        <tr><th>مسیر</th><th>مناسب چه زمانی است؟</th><th>نتیجه</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>۱. شروع ساخت پایان‌نامه</strong></td><td>شروع از صفر و تنظیم دقیق جلد، دانشکده، اساتید و فونت‌ها</td><td>ساختار استاندارد ۷ مرحله‌ای آمادهٔ نگارش</td></tr>
        <tr><td><strong>۲. ویرایشگر آنلاین</strong></td><td>نوشتن مستقیم فصل‌ها، فرمول‌ها، جداول و دریافت سریع خروجی</td><td>محیط دو‌ستونه همراه با پیش‌نمایش زنده A4</td></tr>
        <tr><td><strong>۳. بارگذاری Word یا PDF</strong></td><td>فایل پایان‌نامهٔ قبلی دارید و می‌خواهید اصلاح و خروجی مجدد بگیرید</td><td>تفکیک خودکار فصول، جداول، تصاویر و پانویس‌ها</td></tr>
      </tbody>
    </table>
    <img class="shot" src="${imgBase64('docs/screenshots/01-welcome-desktop.png')}" />
    <div class="tip">
      <strong>نکتهٔ شروع:</strong> در اولین بازدید، پنجرهٔ <strong>«آموزش سریع ۴مرحله‌ای»</strong> خودکار باز می‌شود. هر زمان که به آن نیاز داشتید، از دکمهٔ <strong>«آموزش»</strong> در نوار بالای سایت دوباره قابل باز کردن است. همچنین با دکمهٔ <strong>«بازیابی تنظیمات (JSON)»</strong> می‌توانید پروژهٔ ذخیره‌شدهٔ جلسات قبل را فوراً ادامه دهید.
    </div>
  </div>

  <!-- Page 3: Step 2 Degree & Step 3 Details -->
  <div class="section">
    <h2>۲. انتخاب مقطع تحصیلی و ورود دقیق مشخصات دانشگاه تهران</h2>
    <p>
      در مرحلهٔ دوم، پروفیل مقطع تحصیلی را انتخاب می‌کنیم. برای سناریوی نمونه، <strong>«کارشناسی ارشد (MSc)»</strong> انتخاب شده است که به‌صورت خودکار ترتیب صفحات مقدماتی (بسمله، صفحه عنوان، برگه داوران، تعهدنامه اصالت اثر، تقدیم، قدردانی، چکیده و فهرست‌ها) و ۵ فصل استاندارد را تنظیم می‌کند.
    </p>
    <img class="shot" src="${imgBase64('docs/screenshots/02-degree-desktop.png')}" />
    <h3>تکمیل اطلاعات هویتی، دانشکده و اساتید (مرحلهٔ سوم)</h3>
    <p>
      در این مرحله نام و نام خانوادگی فارسی و انگلیسی، شماره دانشجویی، عنوان کامل فارسی و انگلیسی، دانشکده (از بین <strong>۲۹ دانشکدگان، دانشکده و پردیس دانشگاه تهران</strong> یا گزینهٔ نام دلخواه)، اساتید راهنما (اول و دوم)، اساتید مشاور و در صورت نیاز <strong>شناسهٔ کد اخلاق در پژوهش</strong> وارد می‌شوند.
    </p>
    <img class="shot" src="${imgBase64('docs/screenshots/03-info-desktop.png')}" />
  </div>

  <!-- Page 4: Step 4 Config, Step 5 Preview, Step 6 Generate -->
  <div class="section">
    <h2>۳. تنظیمات چاپ و استناددهی، پیش‌نمایش و دریافت خروجی اولیه</h2>
    <p>
      در مرحلهٔ چهارم می‌توانید تنظیمات تخصصی سند را مشخص کنید:
    </p>
    <ul>
      <li><strong>فونت بدنه:</strong> انتخاب بین <code>IRLotusICEE</code> (استاندارد رایج پایان‌نامه) و <code>XB Niloofar</code> همراه با پیش‌نمایش زنده؛</li>
      <li><strong>حاشیهٔ صحافی:</strong> انتخاب بین الگوی کتابخانه مرکزی/پارسا یا الگوی دانشکدگان علوم و فنون نوین؛</li>
      <li><strong>سبک استناددهی:</strong> انتخاب بین <code>IEEE / ونکوور ([1])</code>، <code>APA (نویسنده، سال)</code>، <code>Chicago</code> و <code>plain-fa</code>؛</li>
      <li><strong>چاپ دورو / یک‌رو</strong> و فعال/غیرفعال‌سازی صفحات تقدیم، قدردانی، واژه‌نامه، اختصارات و پیوست‌ها.</li>
    </ul>
    <div class="grid2">
      <img class="shot" src="${imgBase64('docs/screenshots/04-preview-desktop.png')}" />
      <img class="shot" src="${imgBase64('docs/screenshots/05-generate-desktop.png')}" />
    </div>
    <div class="tip">
      <strong>سه خروجی هم‌زمان در مرحلهٔ ششم و استودیو:</strong><br/>
      ۱) <strong>PDF فوری (A4):</strong> چاپ مستقیم از مرورگر با حفظ کامل فونت و فرمول‌های KaTeX.<br/>
      ۲) <strong>Word (.docx):</strong> سند واقعی ورد با لوگوی دانشگاه تهران، جداول و پاورقی بومی (Footnotes).<br/>
      ۳) <strong>LaTeX (.zip):</strong> پکیج کامل آمادهٔ آپلود در Overleaf (با انتخاب کامپایلر <code>XeLaTeX</code>).
    </div>
  </div>

  <!-- Page 5: Online Studio & Toolbar Deep Dive -->
  <div class="section">
    <h2>۴. استودیو نگارش آنلاین: معرفی دقیق ابزارها و الگوهای رشته‌ای</h2>
    <p>
      با کلیک روی <strong>«ورود به ویرایشگر آنلاین و PDF»</strong> وارد محیط اصلی نگارش می‌شوید. در سمت راست، پنل مدیریت فصول و نوار ابزار کامل قرار دارد و در سمت چپ، پیش‌نمایش زندهٔ صفحات A4 دیده می‌شود:
    </p>
    <img class="shot" src="${imgBase64('docs/screenshots/09-online-studio.png')}" />
    <table>
      <thead>
        <tr><th>ابزار / دکمه</th><th>کاربرد دقیق</th><th>خروجی در Word و LaTeX</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>بخش / زیربخش</strong></td><td>ایجاد تیتر سطح ۲ (<code>##</code>) و سطح ۳ (<code>###</code>) و ثبت خودکار در فهرست مطالب</td><td>Heading 2/3 در ورد و <code>\section</code> در لاتک</td></tr>
        <tr><td><strong>ترازبندی و LTR</strong></td><td>راست‌چین، وسط‌چین، چپ‌چین، هم‌تراز و بلوک چپ‌به‌راست (<code>:::ltr</code>) برای متن انگلیسی</td><td><code>\begin{latin}</code> و جهت پاراگراف در ورد</td></tr>
        <tr><td><strong>صفحه‌شکن A4</strong></td><td>درج شکست صفحهٔ دستی (<code>:::pagebreak</code>) پیش از جداول یا شکل‌های بزرگ</td><td><code>\clearpage</code> و <code>PageBreak</code> در ورد</td></tr>
        <tr><td><strong>پانویس (@fn)</strong></td><td>ثبت توضیح یا معادل لاتین در پاورقی صفحه با شماره‌گذاری خودکار</td><td>پاورقی بومی ورد و <code>\LTRfootnote</code></td></tr>
        <tr><td><strong>فرمول‌ساز (KaTeX)</strong></td><td>درج معادلات شماره دار همراه با پیش‌نمایش زنده و نوار نمادهای یونانی/ریاضی</td><td><code>equation</code> شماره‌دار و معادله در فهرست</td></tr>
        <tr><td><strong>جدول و نمودارساز</strong></td><td>ویرایشگر صفحه‌گسترده، Paste مستقیم از اکسل، قالب ماتریس درهم‌ریختگی/APA و رسم نمودار PNG</td><td>جدول کادربندی‌شده و ثبت در فهرست جداول/اشکال</td></tr>
        <tr><td><strong>الگوهای رشته‌ای</strong></td><td>درج ساختار آمادهٔ ۵ حوزه (مهندسی، علوم انسانی، مدیریت، هنر، علوم پایه)</td><td>متن کامل فصل همراه با جداول و فرمول‌های استاندارد</td></tr>
      </tbody>
    </table>
  </div>

  <!-- Page 6: Direct Inline Preview Editing + A4 Page Guides -->
  <div class="section">
    <h2>۵. ویرایش مستقیم در پیش‌نمایش زنده و خط‌کش صفحات A4</h2>
    <p>
      برای راحتی بیشتر، نیازی نیست برای هر تغییر کوچک به کد متنی سمت راست برگردید. در حالت پیش‌نمایش زنده:
    </p>
    <ul>
      <li><strong>خط‌کش صفحات A4:</strong> در بالای هر فصل، تخمین طول آن (مثلاً «۲ صفحه A4») نمایش داده می‌شود و خطوط نقطه‌چین زردرنگ مرز دقیق پایان هر صفحهٔ A4 را نشان می‌دهند تا پیش از چاپ جای جداول و شکل‌ها را با دکمهٔ <strong>«صفحه‌شکن»</strong> تنظیم کنید.</li>
      <li><strong>ویرایش همه‌چیز با یک کلیک:</strong> روی <strong>عنوان پایان‌نامه، چکیده، پاراگراف‌ها، تیترها، فرمول‌ها، لیست‌ها، کد و حتی سلول‌های جدول</strong> کلیک کنید تا کادر ویرایش مستقیم همان‌جا باز شود!</li>
      <li><strong>ابزارهای داخل کادر ویرایش پیش‌نمایش:</strong> تغییر تراز (راست/وسط/چپ/هم‌تراز)، تغییر جهت (RTL/LTR)، درج پررنگ/مورب/فرمول/پانویس، جابه‌جایی بند به بالا یا پایین، کپی بند، افزودن بند یا تیتر جدید و افزودن شکست صفحه A4.</li>
    </ul>
    <img class="shot" src="${imgBase64('docs/screenshots/12-inline-preview-edit.png')}" />
    <div class="tip">
      <strong>یادداشت‌ها و فیش‌های پژوهشی (الهام از Scrivener):</strong> در زیر کادر ویرایش هر فصل، بخش <strong>«یادداشت‌ها و فیش‌های پژوهشی این فصل»</strong> قرار دارد. این یادداشت‌ها در فایل پشتیبان (<code>.json</code>) ذخیره می‌شوند اما هرگز در خروجی‌های Word، PDF و LaTeX چاپ نمی‌گردند.
    </div>
  </div>

  <!-- Page 7: Word/PDF Import, Bib/RIS & AI Assistant -->
  <div class="section">
    <h2>۶. ورود فایل Word و PDF قبلی، مدیریت مراجع و دستیار هوش مصنوعی</h2>
    <h3>الف) بارگذاری کامل فایل Word (<code>.docx</code>) و PDF</h3>
    <ul>
      <li><strong>بارگذاری Word (.docx):</strong> فایل ورد پایان‌نامه را انتخاب کنید تا سامانه به‌صورت خودکار فصل‌ها، چکیده، جداول، <strong>تصاویر داخلی</strong> و <strong>پانویس‌های ورد</strong> را استخراج کرده و آمادهٔ ویرایش و خروجی مجدد کند.</li>
      <li><strong>استخراج هوشمند از PDF:</strong> با انتخاب بازهٔ صفحات، خطوط شکسته‌شدهٔ یک پاراگراف به هم متصل می‌شوند (بدون اینترهای اضافه)، حروف بهم‌ریختهٔ فونت‌های فارسی اصلاح می‌گردند و <strong>تصاویر، نمودارها و جداول</strong> نیز از دل PDF استخراج می‌شوند.</li>
    </ul>
    <h3>ب) ورود دسته‌ای مراجع از Zotero / Mendeley / EndNote</h3>
    <p>
      در پنجرهٔ «منبع و واژه‌نامه»، می‌توانید فایل <code>.bib</code> یا <code>.ris</code> خروجی نرم‌افزارهای مدیریت مراجع را یک‌جا آپلود کنید و سبک ارجاع‌دهی را بین <strong>IEEE، APA، ونکوور و شیکاگو</strong> تغییر دهید.
    </p>
    <h3>ج) دستیار هوش مصنوعی و پرامپت استاندارد ChatGPT / Gemini</h3>
    <p>
      هم می‌توانید کلید API شخصی (OpenAI، Gemini یا OpenRouter) را برای ویراستاری و تولید متن وارد کنید، و هم با یک کلیک <strong>پرامپت استاندارد کامل</strong> را کپی کرده و به ChatGPT/Gemini بدهید تا خروجی دقیقاً سازگار با فرمول‌ها و جداول همین سامانه تولید کند.
    </p>
    <img class="shot" src="${imgBase64('docs/screenshots/08-student-tools-modal.png')}" />
  </div>

  <!-- Page 8: Irandoc, Symbols, Defense Slides & Sample Output -->
  <div class="section">
    <h2>۷. دستیار همانندجو ایرانداک، علائم، بازبینی استاد و اسلاید دفاع</h2>
    <p>
      در پایان نگارش و پیش از تحویل به دانشکده و کتابخانه مرکزی، پنجرهٔ <strong>«همانندجو، علائم و اسلاید دفاع»</strong> کارهای نهایی را برایتان انجام می‌دهد:
    </p>
    <ul>
      <li><strong>آماده‌سازی همانندجو ایرانداک:</strong> محاسبهٔ امتیاز آمادگی، بررسی سقف ۳۰۰ واژهٔ چکیده، شمارش و حذف یک‌کلیک کاراکترهای مخفی، هشدار تصاویر کم‌کیفیت (زیر ۴۰۰ پیکسل)، نمایش جملات طولانی نیازمند بازنویسی علمی، و <strong>دانلود فایل Word تمیز ویژهٔ ایرانداک</strong> (بدون صفحات آغازین و فهرست منابع).</li>
      <li><strong>فهرست علائم و اختصارات:</strong> ثبت نمادهایی مانند <code>ECG</code>، <code>CNN</code> و <code>SNR</code> جهت چاپ خودکار در صفحات مقدماتی.</li>
      <li><strong>بازبینی و کامنت‌گذاری استاد راهنما:</strong> ثبت نظرات اصلاحی روی هر فصل، خروجی/ورود فایل بازبینی و تیک زدن موارد حل‌شده.</li>
      <li><strong>ساخت خودکار اسلایدهای جلسهٔ دفاع:</strong> تولید اسلایدهای آمادهٔ چاپ A4 افقی با لوگوی دانشگاه تهران از روی عنوان، چکیده، فصول، جداول و تصاویر همین پایان‌نامه.</li>
    </ul>
    <div class="grid2">
      <img class="shot" src="${imgBase64('docs/screenshots/10-academic-hub-irandoc.png')}" />
      <img class="shot" src="${imgBase64('docs/screenshots/11-defense-slides.png')}" />
    </div>
    <div class="warn">
      <strong>نتیجهٔ واقعی این راهنما:</strong> پایان‌نامهٔ فرضی کارشناسی ارشد استفاده‌شده در این راهنما با همین سامانه تولید و با <code>XeLaTeX</code> کامپایل شده است و در مسیر <code>samples/ecg-msc-sample.pdf</code> و <code>samples/ecg-msc-sample.docx</code> در مخزن گیت‌هاب قابل دانلود و بررسی است.
    </div>
  </div>
</body>
</html>`;

const tmpHtml = '/tmp/tehran-thesis-guide-full.html';
fs.writeFileSync(tmpHtml, html, 'utf8');

const userDataDir = '/tmp/chrome-pdf-guide-full-profile';
fs.rmSync(userDataDir, { recursive: true, force: true });
fs.mkdirSync(userDataDir, { recursive: true });

const chrome = spawn(
  'google-chrome',
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9233',
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

async function waitForCdp(url, retries = 30) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return res.json();
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw new Error('Chrome CDP did not become ready');
}

try {
  const targets = await waitForCdp('http://127.0.0.1:9233/json/list');
  const pageTarget = targets.find((t) => t.type === 'page') ?? targets[0];
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve, { once: true }));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  const send = (method, params = {}) => {
    const cur = ++id;
    ws.send(JSON.stringify({ id: cur, method, params }));
    return new Promise((resolve, reject) => pending.set(cur, { resolve, reject }));
  };

  await send('Page.enable');
  await send('Page.navigate', { url: `file://${tmpHtml}` });
  await new Promise((r) => setTimeout(r, 1200));

  const { data } = await send('Page.printToPDF', {
    printBackground: true,
    preferCSSPageSize: true,
  });
  const pdfBuf = Buffer.from(data, 'base64');
  assert.equal(pdfBuf.subarray(0, 4).toString(), '%PDF', 'Must produce valid PDF');
  const pages = (pdfBuf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
  fs.writeFileSync(OUT_PDF, pdfBuf);
  console.log(`EDUCATIONAL_PDF_BUILT: ${OUT_PDF} (${pages} pages, ${pdfBuf.length} bytes)`);
  ws.close();
} finally {
  chrome.kill('SIGKILL');
  fs.rmSync(userDataDir, { recursive: true, force: true });
}
