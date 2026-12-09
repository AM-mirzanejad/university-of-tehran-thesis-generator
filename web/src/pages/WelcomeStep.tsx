import { ArrowLeft, ArrowRight, FileCheck2, FolderArchive, PenTool, Sparkles, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface WelcomeStepProps {
  uiLang: UiLanguage;
  onStart: () => void;
  onOpenStudio: () => void;
  onImportJson: (jsonText: string) => void;
}

export function WelcomeStep({ uiLang, onStart, onOpenStudio, onImportJson }: WelcomeStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportJson(text);
      setImportError(null);
      onStart();
    } catch {
      setImportError(
        uiLang === 'fa'
          ? 'فایل انتخاب‌شده معتبر نیست. لطفاً فایل JSON خروجی همین سامانه را انتخاب کنید.'
          : 'Invalid configuration JSON file.',
      );
    }
  };

  return (
    <div className="space-y-8 py-4">
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 p-7 text-white shadow-xl sm:p-10">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-sky-200 backdrop-blur-xs">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{uiLang === 'fa' ? 'تهران تز — نسخهٔ جامعه کاربری (متن‌باز GPL-3.0)' : 'Tehran Thesis — Community Edition'}</span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Tehran Thesis</h1>
        <p className="mt-2 text-lg font-semibold text-sky-200">
          {uiLang === 'fa'
            ? 'سامانه ساخت قالب پایان‌نامه دانشگاه تهران'
            : 'Automated Thesis Template Platform for University of Tehran'}
        </p>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
          {uiLang === 'fa'
            ? 'بدون نیاز به دانش لاتک، تنظیم دستی کدها یا نصب ابزارهای پیچیده؛ تنها در چند دقیقه مقطع تحصیلی خود را انتخاب کنید، مشخصات علمی را وارد نمایید و فایل کامل پروژه پایان‌نامه آمادهٔ کامپایل در Overleaf یا کامپیوتر شخصی را دریافت کنید.'
            : 'Create a ready-to-compile University of Tehran thesis project in minutes without any prior LaTeX or programming knowledge.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2.5 rounded-xl bg-sky-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-200 sm:text-base"
          >
            <span>{uiLang === 'fa' ? 'شروع ساخت پایان‌نامه' : 'Start Building Thesis'}</span>
            {uiLang === 'fa' ? <ArrowLeft className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-300/40 bg-sky-500/20 px-4 py-3.5 text-sm font-bold text-sky-100 transition hover:bg-sky-500/30"
          >
            <PenTool className="h-4 w-4" />
            <span>{uiLang === 'fa' ? 'ویرایشگر آنلاین و خروجی Word/PDF' : 'Online Editor & Word/PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <Upload className="h-4 w-4" />
            <span>{uiLang === 'fa' ? 'بازیابی تنظیمات ذخیره‌شده (JSON)' : 'Load Saved Config (JSON)'}</span>
          </button>
          <input ref={fileInputRef} type="file" accept=".json,application/json" className="hidden" onChange={handleFileChange} />
        </div>

        {importError && <p className="mt-3 text-xs font-medium text-rose-300">{importError}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">
            {uiLang === 'fa' ? 'پشتیبانی کامل از سه مقطع' : 'Three Degree Profiles'}
          </h2>
          <p className="mt-1.5 text-xs leading-6 text-slate-600">
            {uiLang === 'fa'
              ? 'پروفیل مجزا و مستند برای کارشناسی، کارشناسی ارشد و دکتری با صفحات عنوان و داوری متناسب.'
              : 'Dedicated profiles for BSc, MSc, and PhD with appropriate frontmatter and chapter structures.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <FolderArchive className="h-5 w-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">
            {uiLang === 'fa' ? 'ساخت آنی در مرورگر (بدون سرور)' : '100% Client-Side ZIP'}
          </h2>
          <p className="mt-1.5 text-xs leading-6 text-slate-600">
            {uiLang === 'fa'
              ? 'اطلاعات شما به هیچ سروری ارسال نمی‌شود و فایل ZIP شامل فونت‌ها و فصل‌های نمونه مستقیماً ساخته می‌شود.'
              : 'Your academic data stays private in your browser; the complete ZIP archive is packaged locally.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">
            {uiLang === 'fa' ? 'سازگار با Overleaf و سیستم شخصی' : 'Overleaf & Local Ready'}
          </h2>
          <p className="mt-1.5 text-xs leading-6 text-slate-600">
            {uiLang === 'fa'
              ? 'فقط ZIP را در Overleaf بارگذاری کنید یا روی ویندوز، لینوکس و مک با یک کلیک کامپایل نمایید.'
              : 'Upload directly to Overleaf with XeLaTeX or compile locally via included scripts.'}
          </p>
        </div>
      </div>
    </div>
  );
}
