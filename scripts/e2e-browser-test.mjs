import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('docs/screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const userDataDir = '/tmp/chrome-e2e-profile';
fs.rmSync(userDataDir, { recursive: true, force: true });
fs.mkdirSync(userDataDir, { recursive: true });

const chrome = spawn(
  'google-chrome',
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9229',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1280,900',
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

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.consoleErrors.push(JSON.stringify(msg.params.args));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.pageErrors.push(JSON.stringify(msg.params.exceptionDetails));
      }
    });
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('DOM.enable');
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval exception: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  async screenshot(filename) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, filename), Buffer.from(data, 'base64'));
  }

  close() {
    this.ws.close();
  }
}

try {
  const targets = await waitForCdp('http://127.0.0.1:9229/json');
  const pageTarget = targets.find((t) => t.type === 'page') ?? targets[0];
  const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
  await cdp.connect();

  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });

  await cdp.send('Page.navigate', { url: 'http://127.0.0.1:4173/' });
  await new Promise((r) => setTimeout(r, 1200));

  // Step 1: Verify first-visit TutorialModal auto-opens, close it, then verify Welcome
  const dir = await cdp.eval('document.documentElement.dir');
  assert.equal(dir, 'rtl', 'Expected dir="rtl" by default');
  const tutorialBody = await cdp.eval('document.body.innerText');
  assert.ok(tutorialBody.includes('راهنمای سریع استفاده از سامانهٔ تهران تز'), 'First visit should open TutorialModal');
  await cdp.eval(`(() => {
    const closeTut = document.querySelector('button[aria-label="بستن آموزش"]');
    if (closeTut) closeTut.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));

  const body1 = await cdp.eval('document.body.innerText');
  assert.ok(body1.includes('Tehran Thesis'), 'Welcome should show Tehran Thesis');
  assert.ok(body1.includes('سامانه و استودیوی هوشمند پایان‌نامه دانشگاه تهران'), 'Welcome should show Persian subtitle');
  assert.ok(body1.includes('شروع ساخت پایان‌نامه'), 'Welcome should show start button');
  assert.ok(body1.includes('بارگذاری فایل Word (.docx)'), 'Welcome should surface Word import');
  await cdp.screenshot('01-welcome-desktop.png');
  console.log('Step 1 Welcome & Onboarding Tutorial verified.');

  // Click start
  await cdp.eval(`(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('شروع ساخت پایان‌نامه'));
    btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));

  // Step 2: Select Degree
  const body2 = await cdp.eval('document.body.innerText');
  assert.ok(body2.includes('کارشناسی') && body2.includes('کارشناسی ارشد') && body2.includes('دکتری'), 'All 3 degrees visible');
  await cdp.screenshot('02-degree-desktop.png');
  await cdp.eval(`(() => {
    const mscBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('کارشناسی ارشد'));
    mscBtn.click();
    const nextBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('ادامه و ورود مشخصات'));
    nextBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));
  console.log('Step 2 Degree selection verified.');

  // Step 3: Trigger validation error first, then fill form
  await cdp.eval(`(() => {
    const nextBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('ادامه و تنظیمات سند'));
    nextBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  const valErrText = await cdp.eval('document.body.innerText');
  assert.ok(valErrText.includes('نام دانشجو به فارسی الزامی است'), 'Expected Persian required validation message');

  // Fill fields via React-compatible native setter
  await cdp.eval(`(() => {
    const setVal = (placeholder, value) => {
      const el = document.querySelector(\`input[placeholder="\${placeholder}"]\`);
      if (!el) throw new Error('Missing input: ' + placeholder);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    setVal('مثال: سارا', 'سارا');
    setVal('مثال: احمدی', 'احمدی');
    setVal('810101234', '810199123');
    setVal('Sara', 'Sara');
    setVal('Ahmadi', 'Ahmadi');
    setVal('عنوان کامل پایان‌نامه یا پروژه به فارسی', 'تحلیل هوشمند داده‌های علمی در زبان فارسی');
    setVal('Full English Title of Your Thesis', 'Intelligent Analysis of Persian Scientific Data');
    setVal('مثال: دکتر حانیه نادری', 'دکتر علی رضایی');
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  await cdp.screenshot('03-info-desktop.png');

  await cdp.eval(`(() => {
    const nextBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('ادامه و تنظیمات سند'));
    nextBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));
  console.log('Step 3 Info & validation verified.');

  // Step 4: Config + verify live font preview + toggle Advanced + test beginner reference builder
  const body4Init = await cdp.eval('document.body.innerText');
  assert.ok(body4Init.includes('پیش‌نمایش زندهٔ قلم'), 'Live font preview visible on Step 4');
  await cdp.eval(`(() => {
    const advBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('تنظیمات پیشرفته'));
    advBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  const body4 = await cdp.eval('document.body.innerText');
  assert.ok(body4.includes('داور مدعو'), 'Advanced settings expanded');
  assert.ok(body4.includes('کد اخلاق در پژوهش'), 'Research ethics code field visible');
  assert.ok(body4.includes('واژه'), 'Abstract word counter visible');
  await cdp.eval(`(() => {
    const setVal = (placeholder, value) => {
      const el = document.querySelector(\`input[placeholder="\${placeholder}"]\`);
      if (!el) throw new Error('Missing input: ' + placeholder);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    setVal('نام نویسنده(ها)', 'دکتر احمدی');
    setVal('عنوان منبع', 'مبانی پژوهش در علوم');
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  await cdp.eval(`(() => {
    const addBtn = [...document.querySelectorAll('main button')].find(b => b.innerText.trim() === 'افزودن');
    addBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  const body4AfterRef = await cdp.eval('document.body.innerText');
  assert.ok(body4AfterRef.includes('مبانی پژوهش در علوم'), 'Custom reference added cleanly');
  await cdp.eval(`(() => {
    const nextBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('پیش‌نمایش و بازبینی'));
    nextBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));
  console.log('Step 4 Config verified.');

  // Step 5: Preview
  const body5 = await cdp.eval('document.body.innerText');
  assert.ok(body5.includes('تمام اطلاعات ضروری کامل است'), 'Validation assistant should show success');
  assert.ok(body5.includes('سارا احمدی'), 'Summary should show student name');
  await cdp.screenshot('04-preview-desktop.png');
  await cdp.eval(`(() => {
    const enTab = [...document.querySelectorAll('button')].find(b => b.innerText.includes('English Title Page'));
    enTab.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  const previewEnText = await cdp.eval('document.body.innerText');
  assert.ok(previewEnText.includes('Intelligent Analysis of Persian Scientific Data'), 'English title preview rendered');

  await cdp.eval(`(() => {
    const nextBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('تأیید و رفتن به ساخت پروژه'));
    nextBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));
  console.log('Step 5 Preview verified.');

  // Step 6: Verify Word (.docx), ZIP (.zip), and Online Studio entry buttons, then generate ZIP & test Studio
  const body6Init = await cdp.eval('document.body.innerText');
  assert.ok(body6Init.includes('دانلود فایل Word (.docx)'), 'Step 6 shows Word (.docx) export option');
  assert.ok(body6Init.includes('ساخت قالب پایان‌نامه (.zip)'), 'Step 6 shows ZIP export option');
  assert.ok(body6Init.includes('ورود به ویرایشگر آنلاین و PDF'), 'Step 6 shows Online Studio option');

  await cdp.eval(`(() => {
    const genBtn = [...document.querySelectorAll('main button')].find(b => b.innerText.includes('ساخت قالب پایان‌نامه (.zip)'));
    if (!genBtn) throw new Error('Missing ZIP generate button');
    genBtn.click();
  })()`);

  let generatedOk = false;
  for (let i = 0; i < 40; i++) {
    const body6 = await cdp.eval('document.body.innerText');
    if (body6.includes('فهرست فایل‌های بسته‌بندی‌شده')) {
      assert.ok(body6.includes('main.tex'), 'ZIP list contains main.tex');
      assert.ok(body6.includes('tex/tehran-thesis.cls'), 'ZIP list contains tehran-thesis.cls');
      assert.ok(body6.includes('font/IRLotusICEE.ttf'), 'ZIP list contains bundled Persian font');
      generatedOk = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!generatedOk) {
    console.error('Step 6 body text:', await cdp.eval('document.body.innerText'));
    console.error('Console errors:', cdp.consoleErrors, 'Page errors:', cdp.pageErrors);
  }
  assert.ok(generatedOk, 'ZIP generation did not complete in time');
  await cdp.screenshot('05-generate-desktop.png');
  console.log('Step 6 ZIP + Word options verified.');

  // Enter Online Thesis Studio, insert Math + Chart + Table, verify KaTeX, UT logo & live ToC/LoF/LoT
  await cdp.eval(`(() => {
    const studioBtn = [...document.querySelectorAll('main button')].find(b => b.innerText.includes('ورود به ویرایشگر آنلاین و PDF'));
    if (!studioBtn) throw new Error('Missing Studio button');
    studioBtn.click();
  })()`);

  let studioReady = false;
  for (let i = 0; i < 40; i++) {
    const t = await cdp.eval('document.body.innerText');
    if (t.includes('استودیو نگارش آنلاین پایان‌نامه')) {
      studioReady = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  assert.ok(studioReady, 'Online Thesis Studio should load');

  // Open MathModal and insert formula
  await cdp.eval(`(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'فرمول');
    if (!btn) throw new Error('Missing Math button');
    btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.eval(`(() => {
    const insertBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'درج فرمول در متن');
    if (!insertBtn) throw new Error('Missing Math insert button');
    insertBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));

  // Open ChartModal and insert chart
  await cdp.eval(`(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'نمودار');
    if (!btn) throw new Error('Missing Chart button');
    btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));
  await cdp.eval(`(() => {
    const insertBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'تبدیل به تصویر و درج در فصل');
    if (!insertBtn) throw new Error('Missing Chart insert button');
    insertBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));

  // Open TableModal and insert table
  await cdp.eval(`(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'جدول');
    if (!btn) throw new Error('Missing Table button');
    btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  await cdp.eval(`(() => {
    const insertBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'درج جدول در فصل');
    if (!insertBtn) throw new Error('Missing Table insert button');
    insertBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));

  // Open FootnoteModal and insert footnote
  await cdp.eval(`(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'پانویس');
    if (!btn) throw new Error('Missing Footnote button');
    btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  await cdp.eval(`(() => {
    const ta = [...document.querySelectorAll('textarea')].find(t => t.placeholder.includes('Deep Learning'));
    if (!ta) throw new Error('Missing Footnote textarea');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, 'پانویس آزمایشی استودیو');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await new Promise((r) => setTimeout(r, 100));
  await cdp.eval(`(() => {
    const insertBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'درج پانویس در متن');
    if (!insertBtn) throw new Error('Missing Footnote insert button');
    insertBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));

  const openMoreAndClick = async (labelPart) => {
    await cdp.eval(`(() => {
      const moreBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('ابزارهای تخصصی'));
      if (!moreBtn) throw new Error('Missing ابزارهای تخصصی dropdown button');
      moreBtn.click();
    })()`);
    await new Promise((r) => setTimeout(r, 150));
    await cdp.eval(`(() => {
      const item = [...document.querySelectorAll('button')].find(b => b.innerText.includes(${JSON.stringify(labelPart)}));
      if (!item) throw new Error('Missing dropdown item: ' + ${JSON.stringify(labelPart)});
      item.click();
    })()`);
    await new Promise((r) => setTimeout(r, 200));
  };

  // Open CiteGlossaryModal via dropdown and insert citation
  await openMoreAndClick('منبع و واژه‌نامه');
  await cdp.eval(`(() => {
    const refBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('Khalighi87xepersian'));
    if (!refBtn) throw new Error('Missing builtin citation item');
    refBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));

  // Test Pie Chart in ChartModal
  await cdp.eval(`(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'نمودار');
    btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  await cdp.eval(`(() => {
    const sel = document.querySelector('select');
    if (sel) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(sel, 'pie');
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.eval(`(() => {
    const insertBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'تبدیل به تصویر و درج در فصل');
    insertBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));

  // Open CalloutModal via dropdown and insert theorem
  await openMoreAndClick('قضیه / تعریف');
  await cdp.eval(`(() => {
    const ta = [...document.querySelectorAll('textarea')].find(t => t.placeholder.includes('متن کامل را بنویسید'));
    if (!ta) throw new Error('Missing Callout textarea');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, 'قضیه همگرایی سیستم آزمایشی برقرار است.');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await new Promise((r) => setTimeout(r, 100));
  await cdp.eval(`(() => {
    const insertBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'درج در فصل');
    if (!insertBtn) throw new Error('Missing Callout insert button');
    insertBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));

  // Open CrossRefModal via dropdown and insert first reference
  await openMoreAndClick('ارجاع متقابل');
  await cdp.eval(`(() => {
    const targetBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('شکل 1-1'));
    if (!targetBtn) throw new Error('Missing CrossRef figure 1-1 item');
    targetBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));

  // Open AcademicBlocksModal via dropdown and insert poem
  await openMoreAndClick('شعر / الگوریتم / چندتصویری');
  await cdp.eval(`(() => {
    const insertBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'درج شعر در متن');
    if (!insertBtn) throw new Error('Missing Poem insert button');
    insertBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));

  // Open TemplateBankModal and insert first template
  await cdp.eval(`(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('الگوهای آماده رشته‌ای'));
    if (!btn) throw new Error('Missing TemplateBank button');
    btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  await cdp.eval(`(() => {
    const insertBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'درج الگو');
    if (!insertBtn) throw new Error('Missing Template insert button');
    insertBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));

  // Click Persian Typography Fixer
  await cdp.eval(`(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('ویراستاری فارسی'));
    if (!btn) throw new Error('Missing Persian Fix button');
    btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));

  // Open AI Assistant Modal & verify Standard ChatGPT Prompt Pack tab
  await cdp.eval(`(() => {
    const aiBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'دستیار هوش مصنوعی');
    if (!aiBtn) throw new Error('Missing AI Assistant button');
    aiBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  await cdp.eval(`(() => {
    const stdTab = [...document.querySelectorAll('button')].find(b => b.innerText.includes('پرامپت و فایل استاندارد ChatGPT'));
    if (!stdTab) throw new Error('Missing Standard AI Prompt tab');
    stdTab.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  const aiPackText = await cdp.eval(`(() => {
    const ta = [...document.querySelectorAll('textarea')].find(t => t.readOnly);
    return ta ? ta.value : '';
  })()`);
  assert.ok(
    aiPackText.includes('قواعد قطعی نشانه‌گذاری') &&
      aiPackText.includes('کارهایی که هرگز نباید انجام دهید') &&
      aiPackText.includes('نمونهٔ کامل یک خروجی استاندارد'),
    'Standard AI Prompt Pack should render comprehensive formatting spec and examples',
  );
  await cdp.eval(`(() => {
    const closeBtn = document.querySelector('button[aria-label="بستن"]');
    if (!closeBtn) throw new Error('Missing AI modal close button');
    closeBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));

  // Open PdfImportModal via فایل dropdown & test extracting sections from samples/msc-sample.pdf
  await cdp.eval(`(() => {
    const fileBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'فایل');
    if (!fileBtn) throw new Error('Missing فایل menu button');
    fileBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  await cdp.eval(`(() => {
    const pdfBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('استخراج بخش از PDF'));
    if (!pdfBtn) throw new Error('Missing استخراج بخش از PDF menu item');
    pdfBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 400));

  const docNode = await cdp.send('DOM.getDocument', { depth: 1 });
  const inputRes = await cdp.send('DOM.querySelector', {
    nodeId: docNode.root.nodeId,
    selector: 'input[type="file"][accept*="pdf"]',
  });
  assert.ok(inputRes.nodeId > 0, 'PdfImportModal file input should exist');
  await cdp.send('DOM.setFileInputFiles', {
    nodeId: inputRes.nodeId,
    files: [path.resolve('samples/msc-sample.pdf')],
  });

  let pdfPagesReady = false;
  for (let i = 0; i < 30; i++) {
    const t = await cdp.eval('document.body.innerText');
    if (t.includes('47 صفحه')) {
      pdfPagesReady = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  assert.ok(pdfPagesReady, 'PdfImportModal should read 47 pages from msc-sample.pdf');

  // Set page range to 1..15 for fast E2E extraction & click extract
  await cdp.eval(`(() => {
    const nums = [...document.querySelectorAll('input[type="number"]')];
    if (nums[1]) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(nums[1], '15');
      nums[1].dispatchEvent(new Event('input', { bubbles: true }));
      nums[1].dispatchEvent(new Event('change', { bubbles: true }));
    }
  })()`);
  await new Promise((r) => setTimeout(r, 100));
  await cdp.eval(`(() => {
    const extractBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('پردازش و تفکیک بخش‌های PDF'));
    if (!extractBtn) throw new Error('Missing PDF extract button');
    extractBtn.click();
  })()`);

  let pdfSectionsReady = false;
  for (let i = 0; i < 50; i++) {
    const t = await cdp.eval('document.body.innerText');
    if (t.includes('بخش شناسایی شد')) {
      pdfSectionsReady = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  assert.ok(pdfSectionsReady, 'PdfImportModal should extract and detect sections from msc-sample.pdf');
  const pdfPreviewCheck = await cdp.eval(`(() => {
    const pre = document.querySelector('pre');
    const txt = pre ? pre.innerText : '';
    const lines = txt.split('\\n').filter(l => l.trim().length > 0);
    const avgLen = lines.length ? lines.reduce((s, l) => s + l.length, 0) / lines.length : 0;
    return { lineCount: lines.length, avgLen };
  })()`);
  assert.ok(pdfPreviewCheck.lineCount > 0, 'PDF preview should have extracted text');
  await cdp.eval(`(() => {
    const closeBtn = document.querySelector('button[aria-label="بستن"]');
    if (closeBtn) closeBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  console.log('PDF Importer (pdfjs-dist + section splitter on msc-sample.pdf) verified.');

  // Test Direct Inline Editing inside Live Preview
  await cdp.eval(`(() => {
    const p = document.querySelector('.print-document-root section p.leading-8.cursor-text');
    if (!p) throw new Error('Missing editable paragraph in Live Preview');
    p.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  await cdp.eval(`(() => {
    const centerBtn = document.querySelector('.print-document-root button[title="وسط‌چین"]');
    if (!centerBtn) throw new Error('Missing center align button in Live Preview inline editor');
    centerBtn.click();
    const ta = document.querySelector('.print-document-root textarea');
    if (!ta) throw new Error('Missing inline textarea in Live Preview');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, ta.value + ' [ویرایش مستقیم پیش‌نمایش]');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    const saveBtn = [...document.querySelectorAll('.print-document-root button')].find(b => b.innerText.includes('ذخیره تغییرات'));
    if (!saveBtn) throw new Error('Missing Save button in Live Preview inline editor');
    saveBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  const previewEdited = await cdp.eval(`document.querySelector('.print-document-root').innerText.includes('[ویرایش مستقیم پیش‌نمایش]')`);
  assert.ok(previewEdited, 'Direct inline edit in Live Preview should sync back to chapter');
  console.log('Direct Inline Editing in Live Preview verified.');

  // Verify A4 Page Guides & Pagebreak button
  await cdp.eval(`(() => {
    const pbBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('صفحه‌شکن'));
    if (!pbBtn) throw new Error('Missing صفحه‌شکن button');
    pbBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  const a4Check = await cdp.eval(`(() => {
    const txt = document.querySelector('.print-document-root').innerText;
    return {
      hasPageEstimate: txt.includes('صفحه A4'),
      hasPageBreakMarker: txt.includes('شکست صفحه A4'),
    };
  })()`);
  assert.ok(a4Check.hasPageEstimate && a4Check.hasPageBreakMarker, 'A4 Page Guides and manual pagebreak must render in Preview');
  console.log('A4 Page Guides and Pagebreak UI verified.');

  // Verify inline table editing in Live Preview
  await cdp.eval(`(() => {
    const tblWrap = [...document.querySelectorAll('.print-document-root div.cursor-pointer')].find(d => d.querySelector('table'));
    if (!tblWrap) throw new Error('Missing editable table in Live Preview');
    tblWrap.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  await cdp.eval(`(() => {
    const cellInputs = document.querySelectorAll('.print-document-root table input[type="text"]');
    if (!cellInputs.length) throw new Error('Missing inline table cell inputs in Live Preview');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(cellInputs[cellInputs.length - 1], '۹۹.۹');
    cellInputs[cellInputs.length - 1].dispatchEvent(new Event('input', { bubbles: true }));
    const saveBtn = [...document.querySelectorAll('.print-document-root button')].find(b => b.innerText.includes('ذخیره تغییرات'));
    saveBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  const tblUpdated = await cdp.eval(`document.querySelector('.print-document-root').innerText.includes('۹۹.۹')`);
  assert.ok(tblUpdated, 'Inline table cell edit in Live Preview should save');
  console.log('Inline Table Editing in Live Preview verified.');

  // Verify AcademicHubModal (Irandoc, Symbols & Abbreviations, Defense Slides, Advisor Review Comments) & Research Notes
  await cdp.eval(`(() => {
    const hubBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('همانندجو، علائم و اسلاید دفاع'));
    if (!hubBtn) throw new Error('Missing AcademicHubModal button');
    hubBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  const irandocVisible = await cdp.eval(`document.body.innerText.includes('امتیاز آمادگی تحویل')`);
  assert.ok(irandocVisible, 'Irandoc audit tab should display readiness score');

  // Add Symbol & Abbreviation
  await cdp.eval(`(() => {
    const symTab = [...document.querySelectorAll('button')].find(b => b.innerText.includes('علائم و اختصارات'));
    symTab.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  await cdp.eval(`(() => {
    const setVal = (ph, val) => {
      const el = document.querySelector(\`input[placeholder*="\${ph}"]\`);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    setVal('علامت / اختصار', 'SNR');
    setVal('توضیح فارسی', 'نسبت سیگنال به نویز');
    const addBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'افزودن');
    addBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));

  // Switch to Defense Slides tab & verify generated slides
  await cdp.eval(`(() => {
    const defTab = [...document.querySelectorAll('button')].find(b => b.innerText.includes('اسلاید جلسه دفاع'));
    defTab.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  const defenseOk = await cdp.eval(`document.body.innerText.includes('اسلاید 1') && document.body.innerText.includes('دانلود ارائه جلسه دفاع')`);
  assert.ok(defenseOk, 'Defense slides tab should preview generated slides');

  // Switch to Advisor Review tab & add a comment
  await cdp.eval(`(() => {
    const revTab = [...document.querySelectorAll('button')].find(b => b.innerText.includes('بازبینی و کامنت استاد'));
    revTab.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  await cdp.eval(`(() => {
    const el = document.querySelector('input[placeholder*="متن نظر یا اصلاحیه"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(el, 'لطفاً دقت مدل را با روش پایه مقایسه کنید.');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    const addRev = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'ثبت نظر');
    addRev.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));

  await cdp.eval(`(() => {
    const closeBtn = document.querySelector('button[aria-label="بستن"]');
    if (closeBtn) closeBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  const hubPreviewSynced = await cdp.eval(`(() => {
    const txt = document.querySelector('.print-document-root').innerText;
    return txt.includes('فهرست علائم و اختصارات') && txt.includes('نسبت سیگنال به نویز') && txt.includes('لطفاً دقت مدل را با روش پایه مقایسه کنید');
  })()`);
  assert.ok(hubPreviewSynced, 'Symbols list and Advisor review comment must render in Live Preview');

  // Verify Scrivener-style chapter research notes do not leak into Preview
  await cdp.eval(`(() => {
    const noteToggle = [...document.querySelectorAll('button')].find(b => b.innerText.includes('یادداشت‌ها و فیش‌های پژوهشی این فصل'));
    noteToggle.click();
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  await cdp.eval(`(() => {
    const ta = document.querySelector('textarea[placeholder*="فیش‌ها، نقل‌قول‌های خام"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, 'یادداشت محرمانه فصل اول');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await new Promise((r) => setTimeout(r, 150));
  const notesHiddenFromPreview = await cdp.eval(`!document.querySelector('.print-document-root').innerText.includes('یادداشت محرمانه فصل اول')`);
  assert.ok(notesHiddenFromPreview, 'Chapter research notes must stay private and never render in Preview');
  console.log('AcademicHubModal (Irandoc, Symbols, Defense Slides, Advisor Review) & Research Notes verified.');

  // Verify Immediate PDF button calls window.print() synchronously AND Page.printToPDF produces multi-page PDF
  const printBtnTriggered = await cdp.eval(`(() => {
    let called = false;
    const orig = window.print;
    window.print = () => { called = true; };
    const btn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('PDF فوری'));
    if (!btn) throw new Error('Missing PDF فوری button');
    btn.click();
    window.print = orig;
    return called;
  })()`);
  assert.ok(printBtnTriggered, 'Clicking PDF فوری must invoke window.print() synchronously');

  const printPdfRes = await cdp.send('Page.printToPDF', {
    printBackground: true,
    preferCSSPageSize: true,
  });
  const printPdfBytes = Buffer.from(printPdfRes.data, 'base64');
  assert.ok(printPdfBytes.subarray(0, 4).toString() === '%PDF', 'Immediate PDF output must be valid %PDF');
  assert.ok(printPdfBytes.length > 50_000, `Expected multi-page PDF > 50KB, got ${printPdfBytes.length} bytes`);
  const pageCountMatches = printPdfBytes.toString('latin1').match(/\/Type\s*\/Page\b/g) || [];
  assert.ok(pageCountMatches.length >= 5, `Expected >= 5 pages in Immediate PDF, got ${pageCountMatches.length}`);
  console.log(`Immediate PDF (printToPDF) verified: ${pageCountMatches.length} pages, ${printPdfBytes.length} bytes.`);

  // Toggle Outline & Quality Checklist
  await cdp.eval(`(() => {
    const qaBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('ساختار و چک کیفیت'));
    if (!qaBtn) throw new Error('Missing QA checklist button');
    qaBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));

  // Test adding a new chapter
  await cdp.eval(`(() => {
    const addChBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('فصل جدید'));
    if (!addChBtn) throw new Error('Missing Add Chapter button');
    addChBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  // Switch back to chapter 1 for screenshot & assertions
  await cdp.eval(`(() => {
    const ch1Btn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'فصل 1');
    if (ch1Btn) ch1Btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));

  const studioAssertions = await cdp.eval(`(() => {
    const text = document.body.innerText;
    const hasLogo = [...document.querySelectorAll('img')].some(img => img.src.includes('logo.png') && img.complete && img.naturalWidth > 0);
    const hasBrandLogo = [...document.querySelectorAll('img')].some(img => img.src.includes('logo-horizontal.png') && img.complete && img.naturalWidth > 0);
    const hasKatex = document.querySelectorAll('.katex').length > 0;
    return {
      hasLogo,
      hasBrandLogo,
      hasKatex,
      hasToc: text.includes('فهرست مطالب'),
      hasLof: text.includes('فهرست اشکال'),
      hasLot: text.includes('فهرست جداول'),
      hasFootnotes: text.includes('پانویس‌ها') && text.includes('پانویس آزمایشی استودیو'),
      hasTheorem: text.includes('قضیه همگرایی سیستم آزمایشی برقرار است'),
      hasPoem: text.includes('توانا بود هر که دانا بود'),
      hasTemplate: text.includes('تشریح و بیان مسئله'),
      hasQaChecklist: text.includes('چک‌لیست کیفیت پیش از تحویل'),
      hasWordCount: text.includes('واژه •'),
      hasChapter6: text.includes('فصل 6'),
    };
  })()`);
  assert.ok(studioAssertions.hasLogo, 'Live Studio preview should display loaded UT logo');
  assert.ok(studioAssertions.hasBrandLogo, 'Footer should display loaded Amirhosein Mirzanejad brand logo');
  assert.ok(studioAssertions.hasKatex, 'Live Studio preview should render KaTeX formulas');
  assert.ok(studioAssertions.hasToc && studioAssertions.hasLof && studioAssertions.hasLot, 'Live Studio preview should generate ToC/LoF/LoT');
  assert.ok(studioAssertions.hasFootnotes, 'Live Studio preview should render numbered footnotes');
  assert.ok(studioAssertions.hasTheorem, 'Live Studio preview should render theorem callout');
  assert.ok(studioAssertions.hasPoem, 'Live Studio preview should render two-column poem');
  assert.ok(studioAssertions.hasTemplate, 'Live Studio preview should render inserted discipline template');
  assert.ok(studioAssertions.hasQaChecklist, 'Studio should render QA checklist');
  assert.ok(studioAssertions.hasWordCount, 'Live Studio should show live word counter');
  assert.ok(studioAssertions.hasChapter6, 'Add Chapter should create فصل 6');
  await cdp.screenshot('09-online-studio.png');
  console.log('Online Thesis Studio (Math, Charts, Table Grid, Footnotes, Cite/Glossary, Callouts, CrossRef, QA, Brand Logo, UT logo) verified.');

  // Return to Step 6 and go to Step 7 Getting Started
  await cdp.eval(`(() => {
    const backBtn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'بازگشت');
    if (!backBtn) throw new Error('Missing back to wizard button');
    backBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));

  // Step 7: Getting Started
  await cdp.eval(`(() => {
    const nextBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('مشاهده راهنمای شروع کار'));
    nextBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));
  const body7 = await cdp.eval('document.body.innerText');
  assert.ok(body7.includes('Overleaf'), 'Getting Started should explain Overleaf workflow');
  console.log('Step 7 Getting Started verified.');

  // Mobile layout check (390x844)
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await new Promise((r) => setTimeout(r, 300));
  const overflow = await cdp.eval('document.documentElement.scrollWidth > document.documentElement.clientWidth');
  assert.equal(overflow, false, 'Mobile viewport should have zero horizontal overflow');
  await cdp.screenshot('06-mobile-guide.png');

  // Also capture mobile Welcome screen
  await cdp.eval(`(() => {
    const btn = document.querySelector('header button');
    btn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));
  const overflowWelcome = await cdp.eval('document.documentElement.scrollWidth > document.documentElement.clientWidth');
  assert.equal(overflowWelcome, false, 'Mobile welcome should have zero horizontal overflow');
  await cdp.screenshot('07-welcome-mobile.png');

  // Test Student Tools Modal (15-page splitter & Excel-to-LaTeX table)
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await cdp.eval(`(() => {
    const toolsBtn = [...document.querySelectorAll('header button')].find(b => b.innerText.includes('ابزارهای کمکی'));
    toolsBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 400));
  const modalText = await cdp.eval('document.body.innerText');
  assert.ok(modalText.includes('برش ۱۵ صفحه اول PDF'), 'StudentToolsModal opened with 15-page splitter tab');
  await cdp.eval(`(() => {
    const tableTab = [...document.querySelectorAll('[role="dialog"] button')].find(b => b.innerText.includes('تبدیل اکسل به جدول'));
    tableTab.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  const tableText = await cdp.eval('document.body.innerText');
  assert.ok(tableText.includes('\\begin{tabular}'), 'Excel-to-LaTeX table generator rendered output');
  await cdp.screenshot('08-student-tools-modal.png');

  assert.equal(cdp.consoleErrors.length, 0, `Unexpected console errors: ${cdp.consoleErrors.join('; ')}`);
  assert.equal(cdp.pageErrors.length, 0, `Unexpected page errors: ${cdp.pageErrors.join('; ')}`);
  console.log('ALL BROWSER E2E & RESPONSIVE CHECKS PASSED WITH 0 CONSOLE ERRORS!');
  cdp.close();
} finally {
  chrome.kill('SIGTERM');
}
