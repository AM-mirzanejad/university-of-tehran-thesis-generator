import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';

function normalizePersianPdfText(raw) {
  return raw
    .normalize('NFKC')
    .replace(/[\u200c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\s+/g, ' ');
}

const checks = [
  ['samples/bsc-sample.pdf', 43, ['سارا احمدی', '۸۱۰۱۹۹۱۲۳', 'دکتر علی رضایی', 'پروژه', 'کارشناسی']],
  ['samples/msc-sample.pdf', 47, ['متین مرادی', '۱۵۹۴۰۴۰۲۲', 'دکتر حانیه نادری', 'کارشناسی ارشد', 'گواهی دفاع']],
  ['samples/phd-sample.pdf', 51, ['امیرحسین', '۸۱۰۱۰۰۴۵۶', 'دکتر رضا محمدی', 'رساله', 'دکتری', 'مقالات مستخرج']],
];

for (const [pdf, expectedPages, needles] of checks) {
  const info = execSync(`pdfinfo "${pdf}"`).toString();
  const pages = Number(info.match(/Pages:\s+(\d+)/)?.[1] ?? 0);
  assert.equal(pages, expectedPages, `Expected ${expectedPages} pages in ${pdf}, got ${pages}`);

  const rawText = execSync(`pdftotext "${pdf}" -`).toString();
  const normalized = normalizePersianPdfText(rawText);
  for (const needle of needles) {
    const normNeedle = normalizePersianPdfText(needle);
    assert.ok(normalized.includes(normNeedle), `Expected "${needle}" in ${pdf}`);
  }
  console.log(`PASS ${pdf}: ${pages} pages, all ${needles.length} markers verified.`);
}
