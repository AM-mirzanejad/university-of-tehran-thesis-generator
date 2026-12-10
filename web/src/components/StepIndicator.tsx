import { Check } from 'lucide-react';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface StepIndicatorProps {
  currentStep: number;
  maxVisitedStep: number;
  uiLang: UiLanguage;
  onSelectStep: (step: number) => void;
}

const STEPS = [
  { id: 1, fa: 'خوش‌آمد', en: 'Welcome' },
  { id: 2, fa: 'مقطع تحصیلی', en: 'Degree' },
  { id: 3, fa: 'مشخصات', en: 'Details' },
  { id: 4, fa: 'تنظیمات سند', en: 'Settings' },
  { id: 5, fa: 'پیش‌نمایش', en: 'Preview' },
  { id: 6, fa: 'ساخت فایل', en: 'Generate' },
  { id: 7, fa: 'راهنمای شروع', en: 'Guide' },
];

export function StepIndicator({ currentStep, maxVisitedStep, uiLang, onSelectStep }: StepIndicatorProps) {
  return (
    <nav aria-label={uiLang === 'fa' ? 'مراحل ساخت پایان‌نامه' : 'Thesis generation steps'} className="w-full">
      <div className="mb-3 flex items-center justify-between text-xs text-slate-500 sm:hidden">
        <span>
          {uiLang === 'fa' ? `مرحله ${currentStep} از ${STEPS.length}` : `Step ${currentStep} of ${STEPS.length}`}
        </span>
        <span className="font-semibold text-slate-800">
          {uiLang === 'fa' ? STEPS[currentStep - 1]?.fa : STEPS[currentStep - 1]?.en}
        </span>
      </div>

      <ol className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {STEPS.map((s) => {
          const isActive = s.id === currentStep;
          const isCompleted = s.id < currentStep;
          const isClickable = s.id <= maxVisitedStep && s.id !== currentStep;

          return (
            <li key={s.id} className="flex flex-col items-center">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onSelectStep(s.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`group flex w-full flex-col items-center rounded-xl border px-1 py-2 text-center transition-all ${
                  isActive
                    ? 'border-[#1E3A8A] bg-gradient-to-r from-[#0B1D3A] to-[#1E3A8A] text-white shadow-md shadow-indigo-950/15'
                    : isCompleted
                      ? 'border-emerald-200/80 bg-emerald-50/90 text-emerald-800 hover:bg-emerald-100'
                      : isClickable
                        ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        : 'cursor-default border-slate-200/60 bg-white/60 text-slate-400'
                }`}
              >
                <span
                  className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                    isActive
                      ? 'bg-sky-400 text-slate-950'
                      : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : s.id}
                </span>
                <span className="hidden text-[11px] font-medium leading-tight sm:block">
                  {uiLang === 'fa' ? s.fa : s.en}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
