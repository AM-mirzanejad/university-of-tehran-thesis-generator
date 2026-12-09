import { BookMarked, Check, Copy, FileSpreadsheet, Loader2, Scissors, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { extractFirstPagesFromPdf, fetchBibtexFromDoi, tabularTextToLatex } from '../utils/studentTools';

interface StudentToolsModalProps {
  open: boolean;
  initialTab?: 'pdf15' | 'table' | 'doi' | 'glossary';
  onClose: () => void;
}

export function StudentToolsModal({ open, initialTab = 'pdf15', onClose }: StudentToolsModalProps) {
  const [tab, setTab] = useState<'pdf15' | 'table' | 'doi' | 'glossary'>(initialTab);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 1. First 15 Pages PDF Splitter state
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'working' | 'done' | 'error'>('idle');
  const [pdfMessage, setPdfMessage] = useState<string>('');
  const [pdfDownloadUrl, setPdfDownloadUrl] = useState<string | null>(null);

  // 2. Excel/Word to LaTeX Table state
  const [rawTable, setRawTable] = useState<string>('روش\tدقت (%)\tزمان (ثانیه)\nروش پایه\t۸۴.۲\t۱۲.۵\nروش پیشنهادی\t۹۳.۷\t۸.۱');
  const [tableCaption, setTableCaption] = useState<string>('مقایسهٔ عملکرد روش پیشنهادی');
  const [tableLabel, setTableLabel] = useState<string>('tab:results');

  // 3. DOI to BibTeX state
  const [doiInput, setDoiInput] = useState<string>('');
  const [doiLoading, setDoiLoading] = useState<boolean>(false);
  const [doiError, setDoiError] = useState<string | null>(null);
  const [doiResult, setDoiResult] = useState<{ key: string; bibtex: string } | null>(null);

  // 4. Glossary item builder state
  const [glossKey, setGlossKey] = useState<string>('DeepLearning');
  const [glossEn, setGlossEn] = useState<string>('Deep Learning');
  const [glossFa, setGlossFa] = useState<string>('یادگیری عمیق');
  const [glossPlural, setGlossPlural] = useState<string>('');

  if (!open) return null;

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfStatus('working');
    setPdfMessage('');
    if (pdfDownloadUrl) URL.revokeObjectURL(pdfDownloadUrl);
    setPdfDownloadUrl(null);

    try {
      const buf = await file.arrayBuffer();
      const result = await extractFirstPagesFromPdf(new Uint8Array(buf), 15);
      const copy = new Uint8Array(result.bytes.byteLength);
      copy.set(result.bytes);
      const blob = new Blob([copy.buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfDownloadUrl(url);
      setPdfStatus('done');
      setPdfMessage(
        result.originalPageCount < 15
          ? `توجه: فایل اصلی شما ${result.originalPageCount} صفحه داشت؛ کل ${result.extractedPageCount} صفحه استخراج شد.`
          : `فایل ${result.originalPageCount} صفحه‌ای پردازش شد و دقیقاً ۱۵ صفحهٔ اول استخراج گردید.`,
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = 'first-15-pages.pdf';
      link.click();
    } catch (err) {
      setPdfStatus('error');
      setPdfMessage(err instanceof Error ? err.message : 'خطا در خواندن فایل PDF.');
    }
  };

  const handleFetchDoi = async () => {
    setDoiLoading(true);
    setDoiError(null);
    setDoiResult(null);
    try {
      const res = await fetchBibtexFromDoi(doiInput);
      setDoiResult(res);
    } catch (err) {
      setDoiError(err instanceof Error ? err.message : 'خطا در دریافت اطلاعات DOI.');
    } finally {
      setDoiLoading(false);
    }
  };

  const generatedTableLatex = tabularTextToLatex(rawTable, tableCaption, tableLabel);
  const safeGlossKey = glossKey.trim().replace(/[^a-zA-Z0-9_-]/g, '') || 'Term';
  const generatedGlossaryLine = `\\newword{${safeGlossKey}}{${glossEn.trim()}}{${glossFa.trim()}}{${glossPlural.trim()}}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="ابزارهای کمکی دانشجو"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-sky-300" />
            <div>
              <h2 className="text-sm font-extrabold sm:text-base">ابزارهای کمکی دانشجو (بدون نیاز به دانش فنی)</h2>
              <p className="text-[11px] text-slate-300">همه پردازش‌ها امن و مستقیم در مرورگر شما انجام می‌شود</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="بستن"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1.5 border-b border-slate-200 bg-slate-50 p-2.5 sm:grid-cols-4">
          {[
            ['pdf15', 'برش ۱۵ صفحه اول PDF', Scissors],
            ['table', 'تبدیل اکسل به جدول', FileSpreadsheet],
            ['doi', 'تبدیل DOI به منبع', BookMarked],
            ['glossary', 'ساخت واژه‌نامه', Sparkles],
          ].map(([id, label, Icon]) => {
            const TabIcon = Icon as typeof Scissors;
            const active = tab === id;
            return (
              <button
                key={id as string}
                type="button"
                onClick={() => setTab(id as typeof tab)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                  active ? 'bg-slate-900 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <TabIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{label as string}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'pdf15' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs leading-6 text-slate-700">
                <strong>کاربرد برای تسویه کتابخانه مرکزی دانشگاه تهران:</strong> فایل کامل PDF پایان‌نامه (مثلاً خروجی Overleaf) را انتخاب کنید تا دقیقاً <strong>۱۵ صفحهٔ اول</strong> به‌صورت یک فایل مجزا و بدون ارسال به هیچ سروری ساخته و دانلود شود.
              </div>

              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-sky-500 hover:bg-sky-50/30">
                <Scissors className="h-8 w-8 text-sky-600" />
                <span className="text-sm font-bold text-slate-900">انتخاب فایل PDF پایان‌نامه برای برش ۱۵ صفحهٔ اول</span>
                <span className="text-xs text-slate-500">فایل انتخابی از کامپیوتر شما خارج نمی‌شود</span>
                <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={handlePdfUpload} />
              </label>

              {pdfStatus === 'working' && (
                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-sky-700">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>در حال استخراج ۱۵ صفحهٔ اول...</span>
                </div>
              )}

              {pdfStatus === 'done' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-3">
                  <span>{pdfMessage}</span>
                  {pdfDownloadUrl && (
                    <a
                      href={pdfDownloadUrl}
                      download="first-15-pages.pdf"
                      className="rounded-lg bg-emerald-700 px-3.5 py-2 font-bold text-white hover:bg-emerald-800"
                    >
                      دانلود مجدد first-15-pages.pdf
                    </a>
                  )}
                </div>
              )}

              {pdfStatus === 'error' && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{pdfMessage}</div>
              )}
            </div>
          )}

          {tab === 'table' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-6">
                جدول خود را از <strong>Excel، Word یا Google Sheets</strong> کپی و در کادر زیر جای‌گذاری (Paste) کنید؛ سطر اول به‌عنوان سرستون ضخیم در نظر گرفته می‌شود.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان جدول (Caption)</label>
                  <input
                    type="text"
                    value={tableCaption}
                    onChange={(e) => setTableCaption(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">برچسب ارجاع (Label)</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={tableLabel}
                    onChange={(e) => setTableLabel(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">داده‌های جدول (جداشده با Tab یا کاما)</label>
                <textarea
                  rows={4}
                  value={rawTable}
                  onChange={(e) => setRawTable(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">کد آماده برای قرار دادن در فایل فصل:</span>
                  <button
                    type="button"
                    onClick={() => copyText('table', generatedTableLatex)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    {copiedId === 'table' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedId === 'table' ? 'کپی شد!' : 'کپی کد جدول'}</span>
                  </button>
                </div>
                <pre dir="ltr" className="max-h-48 overflow-auto rounded-xl bg-slate-900 p-3.5 text-xs text-slate-100">
                  {generatedTableLatex}
                </pre>
              </div>
            </div>
          )}

          {tab === 'doi' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-6">
                شناسهٔ <strong>DOI</strong> مقاله را وارد کنید (مثلاً <code dir="ltr">10.1109/TPAMI.2002.1033210</code>) تا اطلاعات کتاب‌شناختی آن از CrossRef دریافت و به فرمت <code dir="ltr">BibTeX</code> تبدیل شود.
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={doiInput}
                  onChange={(e) => setDoiInput(e.target.value)}
                  placeholder="10.1038/nature12373 یا https://doi.org/..."
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="button"
                  disabled={doiLoading || !doiInput.trim()}
                  onClick={handleFetchDoi}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {doiLoading ? 'در حال دریافت...' : 'تبدیل به BibTeX'}
                </button>
              </div>

              {doiError && <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{doiError}</p>}

              {doiResult && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span>
                      دستور ارجاع در متن:{' '}
                      <code dir="ltr" className="rounded bg-slate-100 px-2 py-1 font-bold">
                        \cite&#123;{doiResult.key}&#125;
                      </code>
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText('doi', doiResult.bibtex)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 font-bold text-white hover:bg-slate-800"
                    >
                      {copiedId === 'doi' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedId === 'doi' ? 'کپی شد!' : 'کپی برای MyReferences.bib'}</span>
                    </button>
                  </div>
                  <pre dir="ltr" className="overflow-auto rounded-xl bg-slate-900 p-3.5 text-xs text-slate-100">
                    {doiResult.bibtex}
                  </pre>
                </div>
              )}
            </div>
          )}

          {tab === 'glossary' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-6">
                واژهٔ تخصصی را وارد کنید و خط تولیدشده را به فایل <code dir="ltr">tex/words.tex</code> اضافه کنید؛ سپس در متن فصل با دستور زیر از آن استفاده کنید تا پاورقی انگلیسی و واژه‌نامه خودکار ساخته شود.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">کلید کوتاه انگلیسی</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={glossKey}
                    onChange={(e) => setGlossKey(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">اصطلاح انگلیسی</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={glossEn}
                    onChange={(e) => setGlossEn(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">معادل فارسی</label>
                  <input
                    type="text"
                    value={glossFa}
                    onChange={(e) => setGlossFa(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">حالت جمع فارسی (اختیاری)</label>
                  <input
                    type="text"
                    value={glossPlural}
                    onChange={(e) => setGlossPlural(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">۱. افزودن به <code dir="ltr">tex/words.tex</code>:</span>
                  <button
                    type="button"
                    onClick={() => copyText('gloss', generatedGlossaryLine)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 font-bold text-white"
                  >
                    {copiedId === 'gloss' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedId === 'gloss' ? 'کپی شد!' : 'کپی خط'}</span>
                  </button>
                </div>
                <pre dir="ltr" className="overflow-x-auto rounded-lg bg-slate-900 p-2.5 text-slate-100">
                  {generatedGlossaryLine}
                </pre>
                <p>
                  ۲. استفاده در متن فصل:{' '}
                  <code dir="ltr" className="rounded bg-white px-2 py-0.5 font-bold">
                    \gls&#123;{safeGlossKey}&#125;
                  </code>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
