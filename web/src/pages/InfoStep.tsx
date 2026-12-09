import { AlertCircle, ArrowLeft, ArrowRight, ExternalLink, Info } from 'lucide-react';
import { useState } from 'react';
import { FACULTY_PROFILES, getFacultyProfile, validateThesisInput, type ThesisFormInput } from '@generator/index';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface InfoStepProps {
  form: ThesisFormInput;
  uiLang: UiLanguage;
  onChange: <K extends keyof ThesisFormInput>(key: K, value: ThesisFormInput[K]) => void;
  onSelectFaculty: (facultyId: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function InfoStep({ form, uiLang, onChange, onSelectFaculty, onBack, onNext }: InfoStepProps) {
  const [showValidation, setShowValidation] = useState(false);
  const validation = validateThesisInput(form);

  const fieldError = (key: string) =>
    showValidation ? validation.errors.find((e) => e.field === key)?.messageFa : undefined;

  const handleNext = () => {
    setShowValidation(true);
    if (validation.valid) {
      onNext();
    }
  };

  const selectedFaculty = form.facultyId === 'custom' ? undefined : getFacultyProfile(form.facultyId);
  const colleges = FACULTY_PROFILES.filter((f) => f.category === 'college');
  const faculties = FACULTY_PROFILES.filter((f) => f.category === 'faculty');
  const campuses = FACULTY_PROFILES.filter((f) => f.category === 'campus');
  const inputCls = (hasError?: string) =>
    `w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
        : 'border-slate-300 bg-white focus:border-slate-900 focus:ring-slate-900/10'
    }`;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {uiLang === 'fa' ? 'ورود اطلاعات دانشجو و پایان‌نامه' : 'Academic and Thesis Information'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {uiLang === 'fa'
            ? 'فیلدهای ستاره‌دار (*) برای ساخت صفحات عنوان الزامی هستند؛ موارد اختیاری را می‌توانید همین الان یا بعداً تکمیل کنید.'
            : 'Fields marked with * are required for generating title pages; optional fields can be completed later.'}
        </p>
      </div>

      {/* Section A: Personal & Academic */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="border-b border-slate-100 pb-2.5 text-base font-bold text-slate-900">
          {uiLang === 'fa' ? '۱. اطلاعات فردی و آموزشی' : '1. Personal & Academic Details'}
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">نام دانشجو *</label>
            <input
              type="text"
              value={form.firstNameFa}
              onChange={(e) => onChange('firstNameFa', e.target.value)}
              placeholder="مثال: سارا"
              className={inputCls(fieldError('firstNameFa'))}
            />
            {fieldError('firstNameFa') && <p className="mt-1 text-xs text-rose-600">{fieldError('firstNameFa')}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">نام خانوادگی *</label>
            <input
              type="text"
              value={form.lastNameFa}
              onChange={(e) => onChange('lastNameFa', e.target.value)}
              placeholder="مثال: احمدی"
              className={inputCls(fieldError('lastNameFa'))}
            />
            {fieldError('lastNameFa') && <p className="mt-1 text-xs text-rose-600">{fieldError('lastNameFa')}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">شماره دانشجویی *</label>
            <input
              type="text"
              dir="ltr"
              value={form.studentId}
              onChange={(e) => onChange('studentId', e.target.value)}
              placeholder="810101234"
              className={inputCls(fieldError('studentId'))}
            />
            {fieldError('studentId') && <p className="mt-1 text-xs text-rose-600">{fieldError('studentId')}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">نام به انگلیسی (اختیاری)</label>
            <input
              type="text"
              dir="ltr"
              value={form.firstNameEn}
              onChange={(e) => onChange('firstNameEn', e.target.value)}
              placeholder="Sara"
              className={inputCls(fieldError('firstNameEn'))}
            />
            {fieldError('firstNameEn') && <p className="mt-1 text-xs text-rose-600">{fieldError('firstNameEn')}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">نام خانوادگی به انگلیسی (اختیاری)</label>
            <input
              type="text"
              dir="ltr"
              value={form.lastNameEn}
              onChange={(e) => onChange('lastNameEn', e.target.value)}
              placeholder="Ahmadi"
              className={inputCls(fieldError('lastNameEn'))}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">عنوان خطاب در برگه داوری</label>
            <select
              value={form.honorificFa}
              onChange={(e) => onChange('honorificFa', e.target.value as ThesisFormInput['honorificFa'])}
              className={inputCls()}
            >
              <option value="پژوهشگر">پژوهشگر (خنثی — پیشنهادی)</option>
              <option value="سرکار خانم">سرکار خانم</option>
              <option value="جناب آقای">جناب آقای</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">دانشکدگان / دانشکده / پردیس *</label>
            <select
              value={form.facultyId}
              onChange={(e) => onSelectFaculty(e.target.value)}
              className={inputCls()}
            >
              <optgroup label="دانشکدگان دانشگاه تهران">
                {colleges.map((fac) => (
                  <option key={fac.id} value={fac.id}>
                    {fac.displayNameFa}
                  </option>
                ))}
              </optgroup>
              <optgroup label="دانشکده‌های مستقل">
                {faculties.map((fac) => (
                  <option key={fac.id} value={fac.id}>
                    {fac.displayNameFa}
                  </option>
                ))}
              </optgroup>
              <optgroup label="پردیس‌های منطقه‌ای و بین‌المللی">
                {campuses.map((fac) => (
                  <option key={fac.id} value={fac.id}>
                    {fac.displayNameFa}
                  </option>
                ))}
              </optgroup>
              <option value="custom">سایر واحدها / ورود دستی</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">پردیس دانشگاهی (اختیاری)</label>
            <input
              type="text"
              value={form.collegeFa}
              onChange={(e) => onChange('collegeFa', e.target.value)}
              placeholder="مثال: دانشکدگان علوم و فناوری‌های میان‌رشته‌ای"
              className={inputCls()}
            />
          </div>

          {form.facultyId === 'custom' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">نام دانشکده (دستی) *</label>
              <input
                type="text"
                value={form.customFacultyFa}
                onChange={(e) => onChange('customFacultyFa', e.target.value)}
                placeholder="نام دانشکده خود را وارد کنید"
                className={inputCls(fieldError('customFacultyFa'))}
              />
              {fieldError('customFacultyFa') && (
                <p className="mt-1 text-xs text-rose-600">{fieldError('customFacultyFa')}</p>
              )}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">رشته تحصیلی *</label>
            <input
              type="text"
              value={form.subjectFa}
              onChange={(e) => onChange('subjectFa', e.target.value)}
              placeholder="مثال: مهندسی و علم کامپیوتر"
              className={inputCls(fieldError('subjectFa'))}
            />
            {fieldError('subjectFa') && <p className="mt-1 text-xs text-rose-600">{fieldError('subjectFa')}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">گرایش (اختیاری)</label>
            <input
              type="text"
              value={form.fieldFa}
              onChange={(e) => onChange('fieldFa', e.target.value)}
              placeholder="مثال: هوش مصنوعی"
              className={inputCls()}
            />
          </div>
        </div>

        {selectedFaculty && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
              <div className="space-y-0.5">
                <p>{selectedFaculty.notesFa}</p>
                <p className="text-[11px] text-slate-500">
                  وضعیت راستی‌آزمایی واحد:{' '}
                  <strong>
                    {selectedFaculty.verificationStatus === 'verified'
                      ? 'تأییدشده'
                      : selectedFaculty.verificationStatus === 'verified_with_faculty_notes'
                        ? 'تأییدشده با نکات دانشکده‌ای'
                        : 'مبتنی بر شیوه‌نامه جامع دانشگاه تهران (نیازمند بررسی داخلی دانشکده)'}
                  </strong>
                </p>
              </div>
            </div>
            <a
              href={selectedFaculty.officialUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline shrink-0"
            >
              <span>وبگاه رسمی دانشکده</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </section>

      {/* Section B: Thesis Info */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="border-b border-slate-100 pb-2.5 text-base font-bold text-slate-900">
          {uiLang === 'fa' ? '۲. اطلاعات پایان‌نامه / پژوهش' : '2. Thesis Details'}
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">عنوان فارسی *</label>
            <input
              type="text"
              value={form.titleFa}
              onChange={(e) => onChange('titleFa', e.target.value)}
              placeholder="عنوان کامل پایان‌نامه یا پروژه به فارسی"
              className={inputCls(fieldError('titleFa'))}
            />
            {fieldError('titleFa') && <p className="mt-1 text-xs text-rose-600">{fieldError('titleFa')}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              عنوان انگلیسی {form.mainLanguage === 'en' ? '*' : '(اختیاری)'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.titleEn}
              onChange={(e) => onChange('titleEn', e.target.value)}
              placeholder="Full English Title of Your Thesis"
              className={inputCls(fieldError('titleEn'))}
            />
            {fieldError('titleEn') && <p className="mt-1 text-xs text-rose-600">{fieldError('titleEn')}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">نام استاد راهنما *</label>
            <input
              type="text"
              value={form.firstSupervisorFa}
              onChange={(e) => onChange('firstSupervisorFa', e.target.value)}
              placeholder="مثال: دکتر حانیه نادری"
              className={inputCls(fieldError('firstSupervisorFa'))}
            />
            {fieldError('firstSupervisorFa') && (
              <p className="mt-1 text-xs text-rose-600">{fieldError('firstSupervisorFa')}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">نام استاد مشاور (اختیاری)</label>
            <input
              type="text"
              value={form.firstAdvisorFa}
              onChange={(e) => onChange('firstAdvisorFa', e.target.value)}
              placeholder="در صورت نداشتن مشاور خالی بگذارید"
              className={inputCls()}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">تاریخ دفاع / ارائه *</label>
            <input
              type="text"
              value={form.defenseDateFa}
              onChange={(e) => onChange('defenseDateFa', e.target.value)}
              placeholder="مثال: بهمن ۱۴۰۵"
              className={inputCls(fieldError('defenseDateFa'))}
            />
            {fieldError('defenseDateFa') && (
              <p className="mt-1 text-xs text-rose-600">{fieldError('defenseDateFa')}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">زبان اصلی پایان‌نامه</label>
            <select
              value={form.mainLanguage}
              onChange={(e) => onChange('mainLanguage', e.target.value as ThesisFormInput['mainLanguage'])}
              className={inputCls()}
            >
              <option value="fa">فارسی (راست‌به‌چپ — استاندارد)</option>
              <option value="en">انگلیسی (چپ‌به‌راست + صفحات رسمی فارسی)</option>
            </select>
          </div>
        </div>
      </section>

      {showValidation && !validation.valid && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>لطفاً فیلدهای الزامی مشخص‌شده با رنگ قرمز را تکمیل کنید تا به مرحله بعد برویم.</span>
        </div>
      )}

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
          onClick={handleNext}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
        >
          <span>{uiLang === 'fa' ? 'ادامه و تنظیمات سند' : 'Continue'}</span>
          {uiLang === 'fa' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
