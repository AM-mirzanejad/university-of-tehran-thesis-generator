import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { getDegreeProfile, UNIVERSITY_CONFIG, type ThesisFormInput } from '@generator/index';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface ConfigStepProps {
  form: ThesisFormInput;
  uiLang: UiLanguage;
  onChange: <K extends keyof ThesisFormInput>(key: K, value: ThesisFormInput[K]) => void;
  onBack: () => void;
  onNext: () => void;
}

export function ConfigStep({ form, uiLang, onChange, onBack, onNext }: ConfigStepProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const degree = getDegreeProfile(form.degree);

  const selectCls =
    'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10';
  const inputCls =
    'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {uiLang === 'fa' ? 'تنظیمات سند' : 'Document Configuration'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {uiLang === 'fa'
            ? 'گزینه‌های پیش‌فرض بر اساس پروفیل دانشگاه تهران و دانشکده شما تنظیم شده‌اند؛ تنها در صورت نیاز تغییرشان دهید.'
            : 'Sensible defaults are pre-selected for your faculty and degree.'}
        </p>
      </div>

      {/* Essential Settings */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">سبک ارجاع‌دهی و مراجع</label>
          <select
            value={form.citationStyle}
            onChange={(e) => onChange('citationStyle', e.target.value as ThesisFormInput['citationStyle'])}
            className={selectCls}
          >
            {UNIVERSITY_CONFIG.citationStyles.map((style) => (
              <option key={style.id} value={style.id}>
                {style.nameFa}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-500">
            {UNIVERSITY_CONFIG.citationStyles.find((c) => c.id === form.citationStyle)?.descriptionFa}
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">پروفیل فونت</label>
          <select
            value={form.fontProfile}
            onChange={(e) => onChange('fontProfile', e.target.value as ThesisFormInput['fontProfile'])}
            className={selectCls}
          >
            {UNIVERSITY_CONFIG.fontProfiles.map((fp) => (
              <option key={fp.id} value={fp.id}>
                {fp.nameFa}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-500">
            {UNIVERSITY_CONFIG.fontProfiles.find((f) => f.id === form.fontProfile)?.descriptionFa}
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">نوع چاپ و حاشیه‌های زوج/فرد</label>
          <select
            value={form.duplexMode}
            onChange={(e) => onChange('duplexMode', e.target.value as ThesisFormInput['duplexMode'])}
            className={selectCls}
          >
            <option value="twoside">چاپ دو رو (پشت‌ورو — مطابق استاندارد دانشگاه تهران)</option>
            <option value="oneside">چاپ یک‌رو (حاشیه‌های یکسان)</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">پروفیل حاشیه صفحه</label>
          <select
            value={form.marginProfile}
            onChange={(e) => onChange('marginProfile', e.target.value as ThesisFormInput['marginProfile'])}
            className={selectCls}
          >
            {UNIVERSITY_CONFIG.marginProfiles.map((mp) => (
              <option key={mp.id} value={mp.id}>
                {mp.nameFa}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-500">
            {UNIVERSITY_CONFIG.marginProfiles.find((m) => m.id === form.marginProfile)?.descriptionFa}
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">برچسب رسمی اثر</label>
          <input
            type="text"
            value={form.thesisTypeFa}
            onChange={(e) => onChange('thesisTypeFa', e.target.value)}
            placeholder={degree.projectLabelFa}
            className={inputCls}
          />
          <p className="mt-1 text-[11px] text-slate-500">
            پیش‌فرض مقطع {degree.labelFa}: «{degree.projectLabelFa}»
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">عنوان انگلیسی درجه علمی</label>
          <select
            value={form.latinDegreeText}
            onChange={(e) => onChange('latinDegreeText', e.target.value)}
            dir="ltr"
            className={selectCls}
          >
            <option value="Bachelor of Science">Bachelor of Science (B.Sc.)</option>
            <option value="Bachelor of Arts">Bachelor of Arts (B.A.)</option>
            <option value="Bachelor of Laws">Bachelor of Laws (LL.B.)</option>
            <option value="Bachelor of Architecture">Bachelor of Architecture (B.Arch.)</option>
            <option value="Master of Science">Master of Science (M.Sc.)</option>
            <option value="Master of Arts">Master of Arts (M.A.)</option>
            <option value="Master of Laws">Master of Laws (LL.M.)</option>
            <option value="Master of Architecture">Master of Architecture (M.Arch.)</option>
            <option value="Doctor of Philosophy">Doctor of Philosophy (Ph.D.)</option>
            <option value="Doctor of Veterinary Medicine">Doctor of Veterinary Medicine (D.V.M.)</option>
          </select>
          <p className="mt-1 text-[11px] text-slate-500">به‌طور خودکار متناسب با دانشکده و مقطع انتخاب می‌شود.</p>
        </div>

        <div className="flex items-center pt-5">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800">
            <input
              type="checkbox"
              checked={form.persianMathDigits}
              onChange={(e) => onChange('persianMathDigits', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <span>نمایش فارسی ارقام در فرمول‌های ریاضی</span>
          </label>
        </div>
      </div>

      {/* Collapsible Advanced Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex w-full items-center justify-between bg-slate-50 px-5 py-3.5 text-sm font-bold text-slate-800 hover:bg-slate-100 transition"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-600" />
            <span>تنظیمات پیشرفته (اختیاری — هیأت داوران، چکیده و بخش‌های اضافی)</span>
          </span>
          {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showAdvanced && (
          <div className="space-y-6 p-5 border-t border-slate-200">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">نام انگلیسی استاد راهنما</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.firstSupervisorEn}
                  onChange={(e) => onChange('firstSupervisorEn', e.target.value)}
                  placeholder="Dr. ..."
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">استاد راهنمای دوم (فارسی)</label>
                <input
                  type="text"
                  value={form.secondSupervisorFa}
                  onChange={(e) => onChange('secondSupervisorFa', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">استاد مشاور دوم (فارسی)</label>
                <input
                  type="text"
                  value={form.secondAdvisorFa}
                  onChange={(e) => onChange('secondAdvisorFa', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">داور داخلی</label>
                <input
                  type="text"
                  value={form.internalJudgeFa}
                  onChange={(e) => onChange('internalJudgeFa', e.target.value)}
                  className={inputCls}
                />
              </div>
              {degree.features.hasExternalJudge && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">داور مدعو (خارج از دانشگاه)</label>
                  <input
                    type="text"
                    value={form.externalJudgeFa}
                    onChange={(e) => onChange('externalJudgeFa', e.target.value)}
                    className={inputCls}
                  />
                </div>
              )}
              {degree.features.hasGraduateDeputy && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">نماینده تحصیلات تکمیلی</label>
                  <input
                    type="text"
                    value={form.graduateDeputyFa}
                    onChange={(e) => onChange('graduateDeputyFa', e.target.value)}
                    className={inputCls}
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">رشته به انگلیسی</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.subjectEn}
                  onChange={(e) => onChange('subjectEn', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">تاریخ دفاع به انگلیسی</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.defenseDateEn}
                  onChange={(e) => onChange('defenseDateEn', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">چکیده فارسی</label>
                <textarea
                  rows={4}
                  value={form.abstractFa}
                  onChange={(e) => onChange('abstractFa', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Abstract (English)</label>
                <textarea
                  rows={4}
                  dir="ltr"
                  value={form.abstractEn}
                  onChange={(e) => onChange('abstractEn', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold text-slate-700">بخش‌های اختیاری داخل فایل تولیدشده:</p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                {[
                  ['includeDedication', 'صفحه تقدیم'],
                  ['includeAcknowledgement', 'صفحه قدردانی'],
                  ['includeGlossaries', 'واژه‌نامه‌ها (فارسی/انگلیسی)'],
                  ['includeAcronyms', 'فهرست اختصارات'],
                  ['includeIndex', 'نمایه (Index)'],
                  ['includeAlgorithms', 'فهرست الگوریتم‌ها'],
                  ['includeCodeListings', 'فهرست کدهای نمونه'],
                  ['includeAppendices', 'فایل‌های پیوست نمونه'],
                  ['draftMode', 'حالت پیش‌نویس (واترمارک و TODO)'],
                ].map(([key, label]) => (
                  <label key={key} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={Boolean(form[key as keyof ThesisFormInput])}
                      onChange={(e) => onChange(key as keyof ThesisFormInput, e.target.checked as never)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span>{label}</span>
                  </label>
                ))}
                {degree.features.hasPublicationsPage && (
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-sky-200 bg-sky-50/50 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={form.includePublicationsPage}
                      onChange={(e) => onChange('includePublicationsPage', e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span>صفحه مقالات مستخرج (دکتری)</span>
                  </label>
                )}
              </div>
            </div>
          </div>
        )}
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
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
        >
          <span>{uiLang === 'fa' ? 'پیش‌نمایش و بازبینی' : 'Preview'}</span>
          {uiLang === 'fa' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
