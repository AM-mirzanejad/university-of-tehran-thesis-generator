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
  <title>راهنمای جامع ۰ تا ۱۰۰ ساخت و نگارش پایان‌نامه ارشد — تهران تز</title>
  <style>
    @page { size: A4; margin: 14mm 15mm; }
    * { box-sizing: border-box; font-family: Vazirmatn, Tahoma, sans-serif; }
    body { margin: 0; color: #0f172a; line-height: 1.85; font-size: 12.5px; background: #fff; }
    .cover {
      min-height: 255mm; display: flex; flex-direction: column; justify-content: center; align-items: center;
      text-align: center; padding: 28px; border-radius: 18px;
      background: linear-gradient(145deg, #081428 0%, #0f294a 55%, #1e3a8a 100%);
      color: #fff; page-break-after: always; break-after: page;
    }
    .cover img { width: 105px; margin-bottom: 18px; background: #fff; border-radius: 50%; padding: 6px; }
    .cover .badge { background: rgba(56,189,248,0.2); color: #7dd3fc; padding: 5px 16px; border-radius: 999px; font-size: 11px; font-weight: 700; margin-bottom: 14px; }
    .cover h1 { font-size: 26px; margin: 10px 0; line-height: 1.5; }
    .cover p { max-width: 460px; font-size: 13.5px; color: #cbd5e1; }
    .cover .meta { margin-top: 28px; font-size: 12px; color: #94a3b8; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 14px; width: 80%; }
    .section { page-break-after: always; break-after: page; padding-top: 4px; }
    .section:last-child { page-break-after: auto; break-after: auto; }
    h2 {
      font-size: 17px; color: #0b1d3a; border-right: 4px solid #1e3a8a;
      padding-right: 10px; margin: 0 0 10px;
    }
    .tip {
      background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 10px;
      padding: 10px 14px; margin: 10px 0; font-size: 11.5px; color: #0c4a6e;
    }
    .shot {
      width: 100%; max-height: 108mm; object-fit: contain;
      border: 1px solid #cbd5e1; border-radius: 12px; margin: 10px 0;
      box-shadow: 0 4px 16px rgba(15,23,42,0.08);
    }
    ul { margin: 6px 0 12px; padding-right: 20px; }
    li { margin-bottom: 4px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .grid2 .shot { max-height: 82mm; }
  </style>
</head>
<body>
  <div class="cover">
    <img src="${imgBase64('docs/brand/logo-circle.png')}" alt="Brand Logo" />
    <span class="badge">راهنمای گام‌به‌گام و مصور دانشجویی (نسخهٔ ۱۴۰۵)</span>
    <h1>راهنمای ۰ تا ۱۰۰ نگارش و آماده‌سازی پایان‌نامه کارشناسی ارشد با «تهران تز»</h1>
    <p>
      مطالعهٔ موردی واقعی از ورود مشخصات و تنظیم ساختار دانشگاه تهران تا نگارش فصول، فرمول‌ها، جداول،
      ویرایش مستقیم روی صفحات A4، بررسی همانندجو ایرانداک، ساخت اسلاید دفاع و خروجی نهایی Word / PDF / LaTeX
    </p>
    <div class="meta">
      سناریوی نمونه: «طراحی و ارزیابی سامانهٔ هوشمند طبقه‌بندی سیگنال‌های قلبی با شبکه‌های عصبی عمیق»<br/>
      آدرس سامانه: https://am-mirzanejad.github.io/university-of-tehran-thesis-generator/
    </div>
  </div>

  <div class="section">
    <h2>گام ۱ و ۲: ورود به سامانه، آموزش اولیه و انتخاب مقطع تحصیلی</h2>
    <p>
      در اولین ورود به سامانه، پنجرهٔ <strong>«آموزش سریع ۴مرحله‌ای»</strong> به صورت خودکار نمایش داده می‌شود و هر زمان از دکمهٔ «آموزش» در بالای صفحه در دسترس است. در صفحهٔ خوش‌آمد می‌توانید یکی از سه مسیر زیر را انتخاب کنید:
    </p>
    <ul>
      <li><strong>شروع ساخت پایان‌نامه:</strong> مسیر ۷ مرحله‌ای برای پایان‌نامه‌های جدید؛</li>
      <li><strong>ویرایشگر آنلاین:</strong> ورود مستقیم به استودیوی نگارش و پیش‌نمایش زنده A4؛</li>
      <li><strong>شروع با فایل آماده:</strong> بارگذاری مستقیم فایل <code>Word (.docx)</code> یا <code>PDF</code> قبلی برای ویرایش و خروجی مجدد.</li>
    </ul>
    <img class="shot" src="${imgBase64('docs/screenshots/01-welcome-desktop.png')}" />
    <p>در گام دوم، مقطع <strong>«کارشناسی ارشد»</strong> را انتخاب می‌کنیم تا ساختار ۵ فصلی، گواهی داوران و استاندارد کتابخانه مرکزی فعال شود:</p>
    <img class="shot" src="${imgBase64('docs/screenshots/02-degree-desktop.png')}" />
  </div>

  <div class="section">
    <h2>گام ۳ تا ۶: ورود مشخصات، پیش‌نمایش و دریافت پروژه اولیه</h2>
    <p>
      در مرحلهٔ سوم، نام دانشجو، شماره دانشجویی، عنوان فارسی و انگلیسی، دانشکدگان/دانشکده از میان ۲۹ واحد دانشگاه تهران، و اساتید راهنما و مشاور وارد می‌شوند:
    </p>
    <img class="shot" src="${imgBase64('docs/screenshots/03-info-desktop.png')}" />
    <p>
      پس از تنظیم فونت و حاشیه در گام ۴، در گام ۵ پیش‌نمایش زندهٔ صفحه عنوان و فرم‌های داوری را بررسی می‌کنیم و در گام ۶ می‌توانیم فایل <code>.zip</code> یا <code>Word (.docx)</code> را دانلود کنیم یا وارد <strong>ویرایشگر آنلاین</strong> شویم:
    </p>
    <div class="grid2">
      <img class="shot" src="${imgBase64('docs/screenshots/04-preview-desktop.png')}" />
      <img class="shot" src="${imgBase64('docs/screenshots/05-generate-desktop.png')}" />
    </div>
  </div>

  <div class="section">
    <h2>گام ۷: نگارش در استودیو آنلاین + ویرایش مستقیم روی صفحات A4</h2>
    <p>
      در استودیو آنلاین، در سمت راست ویرایشگر فصول (همراه با دکمه‌های بخش، فرمول، تصویر، نمودار، جدول، پانویس، ترازبندی، <code>LTR</code> و <strong>صفحه‌شکن A4</strong>) و در سمت چپ پیش‌نمایش زنده با <strong>خط‌کش صفحات A4</strong> قرار دارد:
    </p>
    <img class="shot" src="${imgBase64('docs/screenshots/09-online-studio.png')}" />
    <div class="tip">
      <strong>ویرایش مستقیم در پیش‌نمایش:</strong> کافی است روی عنوان، چکیده، هر پاراگراف یا حتی سلول‌های یک جدول در پیش‌نمایش کلیک کنید تا ابزار کامل ویرایش، ترازبندی، فرمول، پانویس و جابه‌جایی همان‌جا باز شود:
    </div>
    <img class="shot" src="${imgBase64('docs/screenshots/12-inline-preview-edit.png')}" />
  </div>

  <div class="section">
    <h2>گام ۸: آماده‌سازی همانندجو ایرانداک، علائم، اسلاید دفاع و خروجی نهایی</h2>
    <p>
      از نوار ابزار استودیو روی دکمهٔ <strong>«همانندجو، علائم و اسلاید دفاع»</strong> کلیک می‌کنیم:
    </p>
    <ul>
      <li>در تب <strong>همانندجو ایرانداک</strong>، امتیاز آمادگی، حجم چکیده (سقف ۳۰۰ واژه)، کاراکترهای مخفی، کیفیت تصاویر و فایل Word تمیز ویژهٔ ایرانداک آماده است؛</li>
      <li>در تب <strong>علائم و اختصارات</strong>، نمادهایی مانند <code>SNR</code> و <code>MLP</code> را ثبت می‌کنیم تا در صفحات مقدماتی چاپ شوند؛</li>
      <li>در تب <strong>اسلاید جلسه دفاع</strong>، فایل ارائهٔ دفاع آمادهٔ چاپ با لوگوی دانشگاه تهران ساخته می‌شود.</li>
    </ul>
    <img class="shot" src="${imgBase64('docs/screenshots/10-academic-hub-irandoc.png')}" />
    <img class="shot" src="${imgBase64('docs/screenshots/11-defense-slides.png')}" />
  </div>
</body>
</html>`;

const tmpHtml = '/tmp/tehran-thesis-guide.html';
fs.writeFileSync(tmpHtml, html, 'utf8');

const userDataDir = '/tmp/chrome-pdf-guide-profile';
fs.rmSync(userDataDir, { recursive: true, force: true });
fs.mkdirSync(userDataDir, { recursive: true });

const chrome = spawn(
  'google-chrome',
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9232',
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
  const targets = await waitForCdp('http://127.0.0.1:9232/json/list');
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
