import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve('docs/screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const userDataDir = '/tmp/chrome-walkthrough-profile';
fs.rmSync(userDataDir, { recursive: true, force: true });
fs.mkdirSync(userDataDir, { recursive: true });

const chrome = spawn(
  'google-chrome',
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9231',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1360,920',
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
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  async open() {
    if (this.ws.readyState === WebSocket.OPEN) return;
    await new Promise((resolve) => this.ws.addEventListener('open', resolve, { once: true }));
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
    return res.result?.value;
  }
  async screenshot(name) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, name), Buffer.from(data, 'base64'));
  }
  close() {
    this.ws.close();
  }
}

async function run() {
  const targets = await waitForCdp('http://127.0.0.1:9231/json/list');
  const pageTarget = targets.find((t) => t.type === 'page') ?? targets[0];
  const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
  await cdp.open();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1360, height: 920, deviceScaleFactor: 1, mobile: false });

  await cdp.send('Page.navigate', { url: 'http://127.0.0.1:4173/' });
  await new Promise((r) => setTimeout(r, 1000));

  // Close first-visit tutorial after capturing it if open, then capture Welcome
  await cdp.eval(`(() => {
    const closeTut = document.querySelector('button[aria-label="بستن آموزش"]');
    if (closeTut) closeTut.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.screenshot('01-welcome-desktop.png');

  // Step 2: Degree
  await cdp.eval(`(() => { [...document.querySelectorAll('button')].find(b => b.innerText.includes('شروع ساخت پایان‌نامه')).click(); })()`);
  await new Promise((r) => setTimeout(r, 300));
  await cdp.eval(`(() => { [...document.querySelectorAll('button')].find(b => b.innerText.includes('کارشناسی ارشد')).click(); })()`);
  await new Promise((r) => setTimeout(r, 200));
  await cdp.screenshot('02-degree-desktop.png');

  // Step 3: Fill realistic MSc Thesis Details
  await cdp.eval(`(() => { [...document.querySelectorAll('button')].find(b => b.innerText.includes('ادامه و ورود مشخصات')).click(); })()`);
  await new Promise((r) => setTimeout(r, 300));
  await cdp.eval(`(() => {
    const setVal = (placeholder, value) => {
      const el = document.querySelector(\`input[placeholder="\${placeholder}"]\`);
      if (!el) return;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    setVal('مثال: سارا', 'امیرحسین');
    setVal('مثال: احمدی', 'میرزانژاد');
    setVal('810101234', '810101542');
    setVal('Sara', 'Amirhosein');
    setVal('Ahmadi', 'Mirzanejad');
    setVal('عنوان کامل پایان‌نامه یا پروژه به فارسی', 'طراحی و ارزیابی سامانهٔ هوشمند طبقه‌بندی سیگنال‌های قلبی با شبکه‌های عصبی عمیق');
    setVal('Full English Title of Your Thesis', 'Design and Evaluation of an Intelligent ECG Signal Classification System Using Deep Neural Networks');
    setVal('مثال: دکتر حانیه نادری', 'دکتر علی رضایی');
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.screenshot('03-info-desktop.png');

  // Step 4 -> Step 5 -> Step 6
  await cdp.eval(`(() => { [...document.querySelectorAll('button')].find(b => b.innerText.includes('ادامه و تنظیمات سند')).click(); })()`);
  await new Promise((r) => setTimeout(r, 300));
  await cdp.eval(`(() => { [...document.querySelectorAll('button')].find(b => b.innerText.includes('پیش‌نمایش و بازبینی')).click(); })()`);
  await new Promise((r) => setTimeout(r, 300));
  await cdp.screenshot('04-preview-desktop.png');

  await cdp.eval(`(() => { [...document.querySelectorAll('button')].find(b => b.innerText.includes('تأیید و رفتن به ساخت پروژه')).click(); })()`);
  await new Promise((r) => setTimeout(r, 300));
  await cdp.screenshot('05-generate-desktop.png');

  // Open Online Studio
  await cdp.eval(`(() => { [...document.querySelectorAll('main button')].find(b => b.innerText.includes('ورود به ویرایشگر آنلاین و PDF')).click(); })()`);
  await new Promise((r) => setTimeout(r, 700));

  // Insert discipline template & click inline preview edit to capture Studio
  await cdp.eval(`(() => {
    const tplBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('الگوهای آماده رشته‌ای'));
    if (tplBtn) tplBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.eval(`(() => {
    const ins = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'درج الگو');
    if (ins) ins.click();
  })()`);
  await new Promise((r) => setTimeout(r, 300));
  await cdp.screenshot('09-online-studio.png');

  // Open AcademicHubModal -> Irandoc tab screenshot
  await cdp.eval(`(() => {
    const hubBtn = [...document.querySelectorAll('button')].find(b => b.innerText.includes('همانندجو، علائم و اسلاید دفاع'));
    hubBtn.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.screenshot('10-academic-hub-irandoc.png');

  // Switch to Defense Slides tab -> screenshot
  await cdp.eval(`(() => {
    const defTab = [...document.querySelectorAll('button')].find(b => b.innerText.includes('اسلاید جلسه دفاع'));
    defTab.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.screenshot('11-defense-slides.png');

  await cdp.eval(`(() => { document.querySelector('button[aria-label="بستن"]').click(); })()`);
  await new Promise((r) => setTimeout(r, 200));

  // Click inline paragraph editor in Preview -> screenshot
  await cdp.eval(`(() => {
    const p = document.querySelector('.print-document-root section p.leading-8.cursor-text');
    if (p) p.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.screenshot('12-inline-preview-edit.png');

  console.log('Walkthrough 0-to-100 screenshots captured successfully.');
  cdp.close();
}

try {
  await run();
} finally {
  chrome.kill('SIGKILL');
  fs.rmSync(userDataDir, { recursive: true, force: true });
}
