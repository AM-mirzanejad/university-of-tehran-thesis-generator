import { ArrowLeft, ArrowRight, FileCheck2, FileText, FileUp, FolderArchive, HelpCircle, PenTool, Sparkles, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface WelcomeStepProps {
  uiLang: UiLanguage;
  onStart: () => void;
  onOpenStudio: (initialAction?: 'docx' | 'pdf') => void;
  onImportJson: (jsonText: string) => void;
  onOpenTutorial?: () => void;
}

export function WelcomeStep({ uiLang, onStart, onOpenStudio, onImportJson, onOpenTutorial }: WelcomeStepProps) {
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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081428] via-[#0F294A] to-[#1E3A8A] p-7 text-white shadow-2xl shadow-indigo-950/20 sm:p-10">
        {/* Ambient Decorative Glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex flex-col-reverse gap-6 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 flex-1">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-sky-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>{uiLang === 'fa' ? 'تهران تز — نسخهٔ جامعه کاربری (متن‌باز GPL-3.0)' : 'Tehran Thesis — Community Edition'}</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Tehran Thesis</h1>
              <p className="mt-2 text-lg font-semibold text-sky-200">
                {uiLang === 'fa'
                  ? 'سامانه و استودیوی هوشمند پایان‌نامه دانشگاه تهران'
                  : 'Automated Thesis Template Platform for University of Tehran'}
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200/95 sm:text-base">
                {uiLang === 'fa'
                  ? 'بدون نیاز به دانش لاتک یا تنظیم دستی فونت و جلد؛ پایان‌نامه خود را از صفر بسازید، یا فایل Word و PDF قبلی را بارگذاری کرده و مستقیماً روی صفحات A4 ویرایش و خروجی بگیرید.'
                  : 'Create a ready-to-compile University of Tehran thesis project in minutes without any prior LaTeX or programming knowledge.'}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-center self-center md:self-auto">
              <img
                src="./brand/logo-circle.png"
                alt="Amirhosein Mirzanejad — AI Engineer"
                title="Amirhosein Mirzanejad — AI Engineer"
                className="h-36 w-36 sm:h-40 sm:w-40 md:h-44 md:w-44 rounded-full bg-white p-1.5 shadow-2xl shadow-sky-950/60 ring-4 ring-sky-300/60"
              />
            </div>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStart}
              title="شروع مسیر گام‌به‌گام تنظیم مشخصات جلد، دانشکده، اساتید و دریافت قالب"
              className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-sky-500/25 transition hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-sky-200 sm:text-base"
            >
              <span>{uiLang === 'fa' ? 'شروع ساخت پایان‌نامه' : 'Start Building Thesis'}</span>
              {uiLang === 'fa' ? <ArrowLeft className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => onOpenStudio()}
              title="ورود مستقیم به ویرایشگر آنلاین، فرمول‌ساز، نمودار و پیش‌نمایش زنده A4"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/12 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <PenTool className="h-4 w-4 text-sky-300" />
              <span>{uiLang === 'fa' ? 'ویرایشگر آنلاین و خروجی Word/PDF' : 'Online Editor & Word/PDF'}</span>
            </button>
          </div>

          {/* Organized Quick Import & Tutorial Strip */}
          <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-white/8 p-2.5 backdrop-blur-md">
            <span className="px-2 text-[11px] font-bold text-sky-200/90">
              {uiLang === 'fa' ? 'شروع با فایل آماده:' : 'Import existing:'}
            </span>
            <button
              type="button"
              onClick={() => onOpenStudio('docx')}
              title="بارگذاری فایل Word (.docx) پایان‌نامه موجود برای اصلاح و خروجی مجدد"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/35 bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-100 transition hover:bg-emerald-500/30"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{uiLang === 'fa' ? 'بارگذاری فایل Word (.docx)' : 'Import Word (.docx)'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenStudio('pdf')}
              title="استخراج متن، جدول، تصویر و نمودار از PDF پایان‌نامه برای ویرایش"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/35 bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-100 transition hover:bg-amber-500/30"
            >
              <FileUp className="h-3.5 w-3.5" />
              <span>{uiLang === 'fa' ? 'بارگذاری فایل PDF' : 'Import PDF'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="بازیابی فایل تنظیمات ذخیره‌شده (.json) از جلسات قبلی"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uiLang === 'fa' ? 'بازیابی تنظیمات (JSON)' : 'Load Config (JSON)'}</span>
            </button>

            {onOpenTutorial && (
              <button
                type="button"
                onClick={onOpenTutorial}
                title="مشاهده راهنمای سریع استفاده از تمام امکانات سامانه"
                className="mr-auto inline-flex items-center gap-1.5 rounded-xl border border-sky-300/30 bg-sky-400/15 px-3 py-2 text-xs font-bold text-sky-100 transition hover:bg-sky-400/25"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{uiLang === 'fa' ? 'آموزش کار با سامانه' : 'Quick Guide'}</span>
              </button>
            )}
            <input ref={fileInputRef} type="file" accept=".json,application/json" className="hidden" onChange={handleFileChange} />
          </div>

          {importError && <p className="mt-3 text-xs font-medium text-rose-300">{importError}</p>}
        </div>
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
