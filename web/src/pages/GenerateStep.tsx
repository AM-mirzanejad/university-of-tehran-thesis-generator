import { ArrowLeft, ArrowRight, CheckCircle2, FileCode2, FolderArchive, Loader2 } from 'lucide-react';
import { useState } from 'react';
import {
  buildThesisProject,
  createProjectZipBlob,
  getDegreeProfile,
  type ThesisFormInput,
} from '@generator/index';
import type { UiLanguage } from '../hooks/useThesisWizard';
import { loadBrowserAssets } from '../utils/assetLoader';

interface GenerateStepProps {
  form: ThesisFormInput;
  uiLang: UiLanguage;
  onGenerated: (fileNames: string[], zipBlob: Blob, zipFileName: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function GenerateStep({ form, uiLang, onGenerated, onBack, onNext }: GenerateStepProps) {
  const [status, setStatus] = useState<'idle' | 'building' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState<{ loaded: number; total: number }>({ loaded: 0, total: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedFiles, setGeneratedFiles] = useState<string[]>([]);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [zipFileName, setZipFileName] = useState<string>('tehran-thesis-project.zip');

  const degree = getDegreeProfile(form.degree);

  const handleGenerate = async () => {
    setStatus('building');
    setErrorMsg(null);
    try {
      const assets = await loadBrowserAssets(form.fontProfile, (loaded, total) => {
        setProgress({ loaded, total });
      });
      const files = buildThesisProject(form, assets);
      const slug = `tehran-thesis-${form.degree}-${(form.studentId || 'project').replace(/[^a-zA-Z0-9]/g, '')}`;
      const zipBlob = await createProjectZipBlob(files, slug);
      const fileName = `${slug}.zip`;

      const url = URL.createObjectURL(zipBlob);
      setDownloadUrl(url);
      setZipFileName(fileName);
      setGeneratedFiles(Object.keys(files).sort());
      setStatus('done');

      // Trigger automatic download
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {uiLang === 'fa' ? 'ساخت و دریافت پروژه پایان‌نامه' : 'Generate Thesis Project'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {uiLang === 'fa'
            ? 'با کلیک روی دکمه زیر، کل پروژه شامل کدهای LaTeX، فونت‌ها، فصل‌های نمونه، مراجع و اسکریپت‌های اجرا به‌صورت یک فایل ZIP ساخته و دانلود می‌شود.'
            : 'Click below to assemble the complete LaTeX project, fonts, and sample chapters into a downloadable ZIP.'}
        </p>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
          {status === 'building' ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : status === 'done' ? (
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          ) : (
            <FolderArchive className="h-8 w-8" />
          )}
        </div>

        <h3 className="text-lg font-extrabold text-slate-900">
          {degree.fullWorkTitleFa} — {form.firstNameFa} {form.lastNameFa}
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          {form.titleFa}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            disabled={status === 'building'}
            onClick={handleGenerate}
            className="inline-flex items-center gap-2.5 rounded-xl bg-sky-600 px-7 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-sky-700 disabled:opacity-60 sm:text-base"
          >
            <FolderArchive className="h-5 w-5" />
            <span>
              {status === 'building'
                ? `در حال آماده‌سازی فایل‌ها (${progress.loaded}/${progress.total || '...'})`
                : status === 'done'
                  ? 'ساخت مجدد قالب پایان‌نامه'
                  : 'ساخت قالب پایان‌نامه'}
            </span>
          </button>

          {status === 'done' && downloadUrl && (
            <a
              href={downloadUrl}
              download={zipFileName}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100"
            >
              <span>دانلود فایل ZIP ({zipFileName})</span>
            </a>
          )}
        </div>

        {status === 'error' && errorMsg && (
          <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">{errorMsg}</p>
        )}

        {status === 'done' && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-start">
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

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-6 text-amber-900">
        <strong>نکته شفاف درباره خروجی:</strong> این ابزار فایل پروژه کامل LaTeX (ZIP) را در مرورگر تولید می‌کند. برای تولید فایل نهایی PDF، پروژه را در Overleaf یا ویرایشگر XeLaTeX روی کامپیوتر خود کامپایل کنید (راهنمای گام‌به‌گام در مرحله بعد).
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
