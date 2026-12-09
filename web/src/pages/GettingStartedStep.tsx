import { ArrowRight, BookOpenCheck, CloudUpload, Download, RotateCcw, Terminal } from 'lucide-react';
import type { ThesisFormInput } from '@generator/index';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface GettingStartedStepProps {
  form: ThesisFormInput;
  uiLang: UiLanguage;
  zipBlob: Blob | null;
  zipFileName: string;
  onExportJson: () => void;
  onReset: () => void;
  onBack: () => void;
}

export function GettingStartedStep({
  form,
  uiLang,
  zipBlob,
  zipFileName,
  onExportJson,
  onReset,
  onBack,
}: GettingStartedStepProps) {
  const handleRedownload = () => {
    if (!zipBlob) return;
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = zipFileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {uiLang === 'fa' ? 'راهنمای شروع کار با پروژه پایان‌نامه' : 'Getting Started Guide'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {uiLang === 'fa'
            ? 'پروژه شما آماده است. کافی است ۵ قدم ساده زیر را دنبال کنید:'
            : 'Your thesis project is ready. Follow these 5 simple steps:'}
        </p>
      </div>

      {/* 5-step guide */}
      <ol className="grid gap-3 sm:grid-cols-5">
        {[
          ['۱. دریافت فایل ZIP', 'فایل ZIP تولیدشده در مرحله قبل را روی دستگاه خود ذخیره کنید.'],
          ['۲. استخراج یا آپلود', 'فایل ZIP را استخراج کنید یا مستقیم به Overleaf بدهید.'],
          ['۳. انتخاب موتور XeLaTeX', 'در Overleaf یا ویرایشگر محلی موتور کامپایل را XeLaTeX بگذارید.'],
          ['۴. نگارش فصل‌ها', 'متن علمی خود را فقط در فایل‌های tex/chapter*.tex بنویسید.'],
          ['۵. ساخت PDF نهایی', 'فایل را کامپایل کنید و خروجی آماده چاپ را دریافت نمایید.'],
        ].map(([title, desc]) => (
          <li key={title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-extrabold text-slate-900">{title}</p>
            <p className="mt-1.5 text-xs leading-5 text-slate-600">{desc}</p>
          </li>
        ))}
      </ol>

      {/* Beginner Overleaf vs Local Pro guide */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
            <CloudUpload className="h-5 w-5 text-emerald-700" />
            <span>روش پیشنهادی (بدون نصب هیچ برنامه‌ای — Overleaf)</span>
          </div>
          <ol className="list-decimal pr-5 text-xs leading-6 text-slate-700 space-y-1">
            <li>وارد وب‌سایت Overleaf شوید و دکمه <strong>New Project ➔ Upload Project</strong> را بزنید.</li>
            <li>فایل <code dir="ltr" className="rounded bg-white px-1 py-0.5">{zipFileName}</code> را بدون نیاز به اکسترکت بارگذاری کنید.</li>
            <li>از منوی سمت چپ (Menu)، گزینه <strong>Compiler</strong> را به <strong>XeLaTeX</strong> تغییر دهید.</li>
            <li>دکمه <strong>Recompile</strong> را بزنید؛ فونت‌ها و تصاویر از پیش در پروژه قرار دارند.</li>
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Terminal className="h-5 w-5 text-slate-700" />
            <span>روش حرفه‌ای (کامپایل محلی روی لینوکس، ویندوز و مک)</span>
          </div>
          <ul className="list-disc pr-5 text-xs leading-6 text-slate-700 space-y-1">
            <li><strong>اوبونتو/لینوکس:</strong> نصب <code dir="ltr">texlive-full</code> (شامل xepersian و xindy) و اجرای <code dir="ltr">bash build.sh</code></li>
            <li><strong>ویندوز:</strong> نصب TeX Live یا MiKTeX و اجرای فایل <code dir="ltr">build.bat</code> یا دستور <code dir="ltr">latexmk -bibtex -pdf main.tex</code></li>
            <li><strong>مک (macOS):</strong> نصب MacTeX و اجرا در TeXShop یا ترمینال با <code dir="ltr">bash build.sh</code></li>
            <li>فونت‌های آزاد ({form.fontProfile === 'irfonts' ? 'IRLotusICEE, IRTitr, Liberation' : 'XB Niloofar, XB Titre, Junicode'}) همراه پروژه در پوشه <code dir="ltr">font/</code> هستند.</li>
          </ul>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-2.5">
          {zipBlob && (
            <button
              type="button"
              onClick={handleRedownload}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              <span>دانلود مجدد فایل ZIP</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <BookOpenCheck className="h-4 w-4" />
            <span>ذخیره تنظیمات فرم (JSON) برای مراجعات بعدی</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>مرحله قبل</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>شروع پروژه جدید</span>
          </button>
        </div>
      </div>
    </div>
  );
}
