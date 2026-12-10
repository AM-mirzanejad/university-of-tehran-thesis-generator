import { BookOpen, CheckCircle2, FileText, FileUp, MousePointerClick, Printer, Sparkles, X } from 'lucide-react';
import { useState } from 'react';

interface TutorialModalProps {
  open: boolean;
  onClose: () => void;
  onStartWizard?: () => void;
  onOpenStudio?: () => void;
}

const TUTORIAL_STEPS = [
  {
    title: '۱. مسیر شروع را انتخاب کنید (ساخت جدید یا بارگذاری فایل آماده)',
    icon: FileUp,
    color: 'bg-sky-50 text-sky-700 border-sky-200',
    desc: 'می‌توانید از صفر با مسیر ۷ مرحله‌ای اطلاعات پایان‌نامه را پر کنید، یا اگر از قبل فایل Word (.docx) یا PDF دارید، مستقیم بارگذاری کرده و ویرایش را ادامه دهید.',
    tips: [
      'مسیر ۷ مرحله‌ای برای تنظیم خودکار جلد، دانشکده، تاییدیه داوران و فونت استاندارد دانشگاه تهران عالی است.',
      'با بارگذاری Word یا PDF، فصل‌ها، جدول‌ها، پانویس‌ها و تصاویر به صورت خودکار تفکیک می‌شوند.',
    ],
  },
  {
    title: '۲. ویرایش دوطرفه: ویرایشگر متنی + ویرایش مستقیم روی پیش‌نمایش A4',
    icon: MousePointerClick,
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    desc: 'در «ویرایشگر آنلاین»، صفحه به دو بخش تقسیم می‌شود: سمت راست ویرایشگر سریع فصل‌ها و سمت چپ پیش‌نمایش زندهٔ صفحات A4.',
    tips: [
      'روی هر عنوان، چکیده، بند، جدول، لیست یا فرمول در پیش‌نمایش کلیک کنید تا مستقیماً همان‌جا ویرایش، تراز یا جابه‌جا شود.',
      'خطوط نقطه‌چین زردرنگ به شما نشان می‌دهند هر صفحهٔ A4 دقیقاً کجا تمام می‌شود تا جای جدول و شکل را تنظیم کنید.',
    ],
  },
  {
    title: '۳. ابزارهای تخصصی، الگوهای رشته‌ای و دستیار هوش مصنوعی',
    icon: Sparkles,
    color: 'bg-violet-50 text-violet-700 border-violet-200',
    desc: 'تمام ابزارهای مورد نیاز دانشگاهی بدون نیاز به کدنویسی لاتک در دسترس شماست:',
    tips: [
      'الگوهای آمادهٔ رشته‌ای (مهندسی، علوم انسانی، مدیریت، هنر، علوم پایه) ساختار کامل فصول و ماتریس‌ها را آماده می‌سازند.',
      'در بخش «دستیار هوش مصنوعی»، هم با API شخصی کمک بگیرید و هم پرامپت استاندارد را برای ChatGPT/Gemini کپی کنید.',
    ],
  },
  {
    title: '۴. دریافت خروجی نهایی (PDF فوری، Word یا LaTeX)',
    icon: Printer,
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    desc: 'در هر لحظه با یک کلیک یکی از سه خروجی کامل را دریافت کنید:',
    tips: [
      'PDF فوری: چاپ مستقیم پیش‌نمایش A4 با حفظ کامل فرمول‌ها و فونت فارسی.',
      'Word (.docx): خروجی استاندارد همراه با آرم دانشگاه تهران، جدول‌ها و پانویس واقعی ورد.',
      'LaTeX (.zip): پکیج کامل آمادهٔ آپلود در Overleaf یا کامپایل با XeLaTeX.',
    ],
  },
];

export function TutorialModal({ open, onClose, onStartWizard, onOpenStudio }: TutorialModalProps) {
  const [stepIdx, setStepIdx] = useState(0);

  if (!open) return null;

  const cur = TUTORIAL_STEPS[stepIdx];
  const Icon = cur.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-gradient-to-r from-[#0B1D3A] to-[#1E3A8A] px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2.5 text-sm font-bold">
            <img
              src="./brand/logo-circle.png"
              alt="Amirhosein Mirzanejad"
              className="h-10 w-10 rounded-full bg-white p-0.5 shadow-xs"
            />
            <BookOpen className="h-4 w-4 text-sky-300" />
            <span>راهنمای سریع استفاده از سامانهٔ تهران تز</span>
          </span>
          <button
            type="button"
            aria-label="بستن آموزش"
            onClick={onClose}
            className="rounded-lg p-1 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Progress tabs */}
          <div className="grid grid-cols-4 gap-2">
            {TUTORIAL_STEPS.map((st, idx) => (
              <button
                key={st.title}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`rounded-xl border px-2 py-2 text-[11px] font-bold transition ${
                  idx === stepIdx
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                گام {idx + 1}
              </button>
            ))}
          </div>

          <div className={`rounded-2xl border p-5 space-y-3 ${cur.color}`}>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-extrabold text-slate-950">{cur.title}</h3>
            </div>
            <p className="text-xs leading-7 text-slate-800 sm:text-sm">{cur.desc}</p>
            <ul className="space-y-2 pt-1">
              {cur.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-xs leading-6 text-slate-800">
                  <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                قبلی
              </button>
              {stepIdx < TUTORIAL_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.min(TUTORIAL_STEPS.length - 1, i + 1))}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  گام بعدی
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  متوجه شدم، شروع کنیم!
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {onStartWizard && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartWizard();
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>شروع فرم ۷ مرحله‌ای</span>
                </button>
              )}
              {onOpenStudio && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStudio();
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-700"
                >
                  <span>ورود به ویرایشگر آنلاین</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
