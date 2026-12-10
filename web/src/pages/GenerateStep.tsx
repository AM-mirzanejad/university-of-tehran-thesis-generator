import { ArrowLeft, ArrowRight, CheckCircle2, FileCode2, FileText, FolderArchive, Loader2, PenTool } from 'lucide-react';
import { useState } from 'react';
import {
  buildThesisProject,
  createProjectZipBlob,
  createThesisDocxBlob,
  getDegreeProfile,
  type ThesisFormInput,
} from '@generator/index';
import type { UiLanguage } from '../hooks/useThesisWizard';
import { loadBrowserAssets } from '../utils/assetLoader';

interface GenerateStepProps {
  form: ThesisFormInput;
  uiLang: UiLanguage;
  onGenerated: (fileNames: string[], zipBlob: Blob, zipFileName: string) => void;
  onOpenStudio: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function GenerateStep({ form, uiLang, onGenerated, onOpenStudio, onBack, onNext }: GenerateStepProps) {
  const [status, setStatus] = useState<'idle' | 'building-zip' | 'building-docx' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState<{ loaded: number; total: number }>({ loaded: 0, total: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedFiles, setGeneratedFiles] = useState<string[]>([]);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [docxDownloadUrl, setDocxDownloadUrl] = useState<string | null>(null);
  const [zipFileName, setZipFileName] = useState<string>('tehran-thesis-project.zip');

  const degree = getDegreeProfile(form.degree);
  const slug = `tehran-thesis-${form.degree}-${(form.studentId || 'project').replace(/[^a-zA-Z0-9]/g, '')}`;

  const handleGenerateZip = async () => {
    setStatus('building-zip');
    setErrorMsg(null);
    try {
      const assets = await loadBrowserAssets(form.fontProfile, (loaded, total) => {
        setProgress({ loaded, total });
      });
      const files = buildThesisProject(form, assets);
      const zipBlob = await createProjectZipBlob(files, slug);
      const fileName = `${slug}.zip`;

      const url = URL.createObjectURL(zipBlob);
      setDownloadUrl(url);
      setZipFileName(fileName);
      setGeneratedFiles(Object.keys(files).sort());
      setStatus('done');

      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();

      onGenerated(Object.keys(files).sort(), zipBlob, fileName);
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'خطای غیرمنتظره در ساخت فایل ZIP');
    }
  };

  const handleGenerateDocx = async () => {
    setStatus('building-docx');
    setErrorMsg(null);
    try {
      const assets = await loadBrowserAssets(form.fontProfile, (loaded, total) => {
        setProgress({ loaded, total });
      });
      const docxBlob = await createThesisDocxBlob(form, assets);
      const url = URL.createObjectURL(docxBlob);
      setDocxDownloadUrl(url);
      setStatus('done');

      const link = document.createElement('a');
      link.href = url;
      link.download = `${slug}.docx`;
      link.click();
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'خطای غیرمنتظره در ساخت فایل Word');
    }
  };

  const isBusy = status === 'building-zip' || status === 'building-docx';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {uiLang === 'fa' ? 'دریافت خروجی یا ورود به ویرایشگر آنلاین' : 'Export Project or Open Online Studio'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {uiLang === 'fa'
            ? 'همین حالا می‌توانید فایل آماده Word (.docx)، پکیج کامل LaTeX (.zip) را دریافت کنید یا وارد ویرایشگر آنلاین شوید تا فصل‌ها، شکل‌ها، نمودارها و فرمول‌هایتان را بنویسید و PDF بگیرید.'
            : 'Download ready-to-edit Word (.docx), LaTeX (.zip), or open the Online Thesis Studio to write chapters and export PDF.'}
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8 space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
          {isBusy ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : status === 'done' ? (
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          ) : (
            <FolderArchive className="h-8 w-8" />
          )}
        </div>

        <div>
          <h3 className="text-lg font-extrabold text-slate-900">
            {degree.fullWorkTitleFa} — {form.firstNameFa} {form.lastNameFa}
          </h3>
          <p className="mt-1 text-xs text-slate-500">{form.titleFa}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            disabled={isBusy}
            onClick={handleGenerateDocx}
            className="inline-flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-sky-600 px-5 py-4 text-sm font-extrabold text-white shadow-md transition hover:bg-sky-700 disabled:opacity-60"
          >
            <FileText className="h-5 w-5" />
            <span>{status === 'building-docx' ? 'در حال ساخت Word...' : 'دانلود فایل Word (.docx)'}</span>
            <span className="text-[11px] font-normal text-sky-100">آماده ویرایش با لوگو و فهرست</span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={handleGenerateZip}
            className="inline-flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-5 py-4 text-sm font-extrabold text-white shadow-md transition hover:bg-slate-800 disabled:opacity-60"
          >
            <FolderArchive className="h-5 w-5" />
            <span>
              {status === 'building-zip'
                ? `در حال ساخت ZIP (${progress.loaded}/${progress.total || '...'})`
                : 'ساخت قالب پایان‌نامه (.zip)'}
            </span>
            <span className="text-[11px] font-normal text-slate-300">پکیج کامل LaTeX / Overleaf</span>
          </button>

          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-emerald-600 bg-emerald-50 px-5 py-4 text-sm font-extrabold text-emerald-900 transition hover:bg-emerald-100"
          >
            <PenTool className="h-5 w-5 text-emerald-700" />
            <span>ورود به ویرایشگر آنلاین و PDF</span>
            <span className="text-[11px] font-normal text-emerald-700">نوشتن متن، نمودار، شکل و فرمول</span>
          </button>
        </div>

        {(downloadUrl || docxDownloadUrl) && (
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {docxDownloadUrl && (
              <a
                href={docxDownloadUrl}
                download={`${slug}.docx`}
                className="inline-flex items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100"
              >
                <span>دانلود مجدد Word ({slug}.docx)</span>
              </a>
            )}
            {downloadUrl && (
              <a
                href={downloadUrl}
                download={zipFileName}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                <span>دانلود مجدد ZIP ({zipFileName})</span>
              </a>
            )}
          </div>
        )}

        {status === 'error' && errorMsg && (
          <p className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">{errorMsg}</p>
        )}

        {generatedFiles.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-start">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <FileCode2 className="h-4 w-4 text-sky-700" />
                <span>فهرست فایل‌های بسته‌بندی‌شده ({generatedFiles.length} فایل):</span>
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold">دانلود آماده است</span>
            </div>
            <div className="max-h-44 overflow-y-auto rounded-lg bg-white p-3 text-xs text-slate-700 font-mono" dir="ltr">
              {generatedFiles.map((f) => (
                <div key={f} className="py-0.5">
                  {f}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-6 text-amber-900">
        <div className="flex-1 min-w-[240px]">
          <strong>راهنمای انتخاب خروجی:</strong> اگر با <strong>Microsoft Word</strong> راحت‌تر هستید، فایل <code>.docx</code> را مستقیم دانلود کنید. اگر می‌خواهید همه‌چیز را آنلاین بنویسید، شکل و نمودار بگذارید و PDF فوری بگیرید، وارد <strong>ویرایشگر آنلاین</strong> شوید. برای استاندارد دقیق تایپوگرافی <code>XePersian</code> نیز پکیج <code>.zip</code> آمادهٔ آپلود در Overleaf است.
        </div>
        <img
          src="./brand/logo-horizontal.png"
          alt="Amirhosein Mirzanejad — AI Engineer"
          className="h-7 w-auto shrink-0 object-contain opacity-90"
        />
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          {uiLang === 'fa' ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
          <span>{uiLang === 'fa' ? 'بازگشت به پیش‌نمایش' : 'Back'}</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
        >
          <span>{uiLang === 'fa' ? 'مشاهده راهنمای شروع کار' : 'Getting Started Guide'}</span>
          {uiLang === 'fa' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
