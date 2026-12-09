import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Download, Edit3, ShieldAlert } from 'lucide-react';
import {
  getDegreeProfile,
  getFacultyProfile,
  UNIVERSITY_CONFIG,
  validateThesisInput,
  type ThesisFormInput,
} from '@generator/index';
import { TitlePagePreview } from '../components/TitlePagePreview';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface PreviewStepProps {
  form: ThesisFormInput;
  uiLang: UiLanguage;
  onEditStep: (step: number) => void;
  onExportJson: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function PreviewStep({ form, uiLang, onEditStep, onExportJson, onBack, onNext }: PreviewStepProps) {
  const validation = validateThesisInput(form);
  const degree = getDegreeProfile(form.degree);
  const faculty = form.facultyId === 'custom' ? null : getFacultyProfile(form.facultyId);
  const citation = UNIVERSITY_CONFIG.citationStyles.find((c) => c.id === form.citationStyle);
  const font = UNIVERSITY_CONFIG.fontProfiles.find((f) => f.id === form.fontProfile);

  const summaryRows = [
    ['مقطع تحصیلی', `${degree.labelFa} (${degree.labelEn})`],
    ['نام و نام خانوادگی', `${form.firstNameFa} ${form.lastNameFa}`.trim() || '---'],
    ['شماره دانشجویی', form.studentId || '---'],
    ['دانشکده / دانشکدگان', form.customFacultyFa || faculty?.displayNameFa || '---'],
    ['رشته و گرایش', form.fieldFa ? `${form.subjectFa} — ${form.fieldFa}` : form.subjectFa],
    ['عنوان فارسی', form.titleFa || '---'],
    ['عنوان انگلیسی', form.titleEn || 'تکمیل نشده (مقدار پیش‌فرض درج می‌شود)'],
    ['استاد راهنما', form.firstSupervisorFa || '---'],
    ['استاد مشاور', form.firstAdvisorFa || 'ندارد'],
    ['تاریخ دفاع', form.defenseDateFa || '---'],
    ['زبان اصلی سند', form.mainLanguage === 'fa' ? 'فارسی (RTL)' : 'انگلیسی (LTR)'],
    ['سبک ارجاع‌دهی', citation?.nameFa ?? form.citationStyle],
    ['پروفیل فونت', font?.nameFa ?? form.fontProfile],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            {uiLang === 'fa' ? 'پیش‌نمایش و بررسی نهایی' : 'Preview and Validation'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {uiLang === 'fa'
              ? 'پیش از ساخت فایل پروژه، خلاصه اطلاعات و چیدمان صفحه عنوان را بررسی کنید.'
              : 'Review your academic information and title page layout before generating the project.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onExportJson}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>ذخیره تنظیمات (JSON)</span>
        </button>
      </div>

      {/* Validation Assistant */}
      {validation.errors.length > 0 ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-rose-800">
            <ShieldAlert className="h-4 w-4" />
            <span>خطاهای نیازمند اصلاح پیش از تولید:</span>
          </div>
          <ul className="list-disc pr-5 space-y-1">
            {validation.errors.map((err, idx) => (
              <li key={idx}>{err.messageFa}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => onEditStep(3)}
            className="mt-2 inline-flex items-center gap-1 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>بازگشت به ویرایش مشخصات</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>تمام اطلاعات ضروری کامل است و پروژه آمادهٔ ساخت می‌باشد.</span>
        </div>
      )}

      {validation.warnings.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 space-y-1.5">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>پیشنهادهای دستیار اعتبارسنجی (اختیاری):</span>
          </div>
          <ul className="list-disc pr-5 space-y-1">
            {validation.warnings.map((w, idx) => (
              <li key={idx}>{w.messageFa}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-bold text-slate-900">خلاصه اطلاعات ثبت‌شده</h3>
              <button
                type="button"
                onClick={() => onEditStep(3)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>ویرایش</span>
              </button>
            </div>

            <dl className="divide-y divide-slate-100 text-xs">
              {summaryRows.map(([label, val]) => (
                <div key={label} className="grid grid-cols-3 gap-2 py-2.5">
                  <dt className="font-semibold text-slate-500">{label}</dt>
                  <dd className="col-span-2 font-medium text-slate-900 break-words">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="lg:col-span-6">
          <TitlePagePreview form={form} uiLang={uiLang} />
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          {uiLang === 'fa' ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
          <span>{uiLang === 'fa' ? 'مرحله قبل' : 'Back'}</span>
        </button>

        <button
          type="button"
          disabled={!validation.valid}
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>{uiLang === 'fa' ? 'تأیید و رفتن به ساخت پروژه' : 'Proceed to Generate'}</span>
          {uiLang === 'fa' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
