import { useState } from 'react';
import { getDegreeProfile, getFacultyProfile, type ThesisFormInput } from '@generator/index';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface TitlePagePreviewProps {
  form: ThesisFormInput;
  uiLang: UiLanguage;
}

export function TitlePagePreview({ form, uiLang }: TitlePagePreviewProps) {
  const [tab, setTab] = useState<'fa' | 'en'>(form.mainLanguage);
  const degree = getDegreeProfile(form.degree);
  const faculty = form.facultyId === 'custom' ? null : getFacultyProfile(form.facultyId);

  const facultyFa = (form.customFacultyFa || faculty?.displayNameFa || 'دانشکده مربوطه').trim();
  const facultyEn = (form.customFacultyEn || faculty?.nameEn || 'Faculty').trim();
  const projectLabel = form.thesisTypeFa.trim() || degree.projectLabelFa;
  const fullNameFa = [form.firstNameFa, form.lastNameFa].filter(Boolean).join(' ') || 'نام و نام خانوادگی دانشجو';
  const fullNameEn = [form.firstNameEn, form.lastNameEn].filter(Boolean).join(' ') || 'Student Full Name';

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-100/80 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-800">
          {uiLang === 'fa' ? 'پیش‌نمایش تقریبی صفحه عنوان' : 'Approximate Title Page Preview'}
        </h3>
        <div className="inline-flex rounded-lg bg-white p-1 shadow-xs ring-1 ring-slate-200">
          <button
            type="button"
            onClick={() => setTab('fa')}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
              tab === 'fa' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            صفحه عنوان فارسی
          </button>
          <button
            type="button"
            onClick={() => setTab('en')}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
              tab === 'en' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            English Title Page
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-md rounded-xl border border-slate-300 bg-white p-6 shadow-sm a4-preview-sheet flex flex-col justify-between">
        {tab === 'fa' ? (
          <div dir="rtl" className="flex h-full flex-col justify-between text-center text-slate-900">
            <div className="space-y-1.5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-[10px] text-slate-500">
                آرم دانشگاه در LaTeX
              </div>
              <div className="text-xs font-bold">دانشگاه تهران</div>
              {form.collegeFa && <div className="text-[11px] font-semibold text-slate-700">{form.collegeFa}</div>}
              <div className="text-xs font-bold">{facultyFa}</div>
              {form.departmentFa && <div className="text-[11px] text-slate-600">{form.departmentFa}</div>}
            </div>

            <div className="space-y-1 text-xs font-bold text-slate-800">
              {form.degree === 'bsc' ? (
                <p>
                  {projectLabel}ٔ {degree.labelFa} در رشتهٔ {form.subjectFa || '---'}
                  {form.fieldFa ? ` گرایش ${form.fieldFa}` : ''}
                </p>
              ) : (
                <>
                  <p>
                    {projectLabel} برای دریافت درجهٔ {degree.labelFa}
                  </p>
                  <p>
                    در رشتهٔ {form.subjectFa || '---'}
                    {form.fieldFa ? ` گرایش ${form.fieldFa}` : ''}
                  </p>
                </>
              )}
            </div>

            <div className="px-2">
              <p className="text-base font-extrabold leading-relaxed text-slate-950">
                {form.titleFa || 'عنوان فارسی پایان‌نامه / رساله'}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] text-slate-500">نگارنده</p>
              <p className="text-sm font-bold">{fullNameFa}</p>
              {form.studentId && <p className="text-[11px] text-slate-600">شماره دانشجویی: {form.studentId}</p>}
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <p className="text-[11px] text-slate-500">
                  {form.secondSupervisorFa ? 'اساتید راهنما' : 'استاد راهنما'}
                </p>
                <p className="font-bold">{form.firstSupervisorFa || '---'}</p>
                {form.secondSupervisorFa && <p className="font-bold">{form.secondSupervisorFa}</p>}
              </div>

              {(form.firstAdvisorFa || form.secondAdvisorFa) && (
                <div>
                  <p className="text-[11px] text-slate-500">
                    {form.secondAdvisorFa ? 'اساتید مشاور' : 'استاد مشاور'}
                  </p>
                  {form.firstAdvisorFa && <p className="font-semibold">{form.firstAdvisorFa}</p>}
                  {form.secondAdvisorFa && <p className="font-semibold">{form.secondAdvisorFa}</p>}
                </div>
              )}
            </div>

            <div className="pt-2 text-xs font-semibold text-slate-700">{form.defenseDateFa || 'تاریخ دفاع'}</div>
          </div>
        ) : (
          <div dir="ltr" className="flex h-full flex-col justify-between text-center text-slate-900">
            <div className="space-y-1">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-[10px] text-slate-500">
                UT Logo in LaTeX
              </div>
              <div className="text-xs font-bold">University of Tehran</div>
              {form.collegeEn && <div className="text-[11px] font-semibold text-slate-700">{form.collegeEn}</div>}
              <div className="text-xs font-bold">{facultyEn}</div>
              {form.departmentEn && <div className="text-[11px] text-slate-600">{form.departmentEn}</div>}
            </div>

            <div className="px-2 text-xs text-slate-700">
              A {degree.latinWorkType} Submitted for the Degree of {form.latinDegreeText || degree.latinDegreeText} in{' '}
              {form.subjectEn || form.subjectFa || '---'}
              {form.fieldEn ? ` (${form.fieldEn})` : ''}
            </div>

            <div className="px-2">
              <p className="text-base font-extrabold leading-snug text-slate-950">
                {form.titleEn || 'English Thesis Title'}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] text-slate-500">by</p>
              <p className="text-sm font-bold">{fullNameEn}</p>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <p className="text-[11px] text-slate-500">
                  {form.secondSupervisorEn ? 'Supervisors:' : 'Supervisor:'}
                </p>
                <p className="font-bold">{form.firstSupervisorEn || '---'}</p>
                {form.secondSupervisorEn && <p className="font-bold">{form.secondSupervisorEn}</p>}
              </div>

              {(form.firstAdvisorEn || form.secondAdvisorEn) && (
                <div>
                  <p className="text-[11px] text-slate-500">
                    {form.secondAdvisorEn ? 'Advisors:' : 'Advisor:'}
                  </p>
                  {form.firstAdvisorEn && <p className="font-semibold">{form.firstAdvisorEn}</p>}
                  {form.secondAdvisorEn && <p className="font-semibold">{form.secondAdvisorEn}</p>}
                </div>
              )}
            </div>

            <div className="pt-2 text-xs font-semibold text-slate-700">{form.defenseDateEn || '2027'}</div>
          </div>
        )}
      </div>

      <p className="mt-2.5 text-center text-[11px] text-slate-500">
        {uiLang === 'fa'
          ? 'این پیش‌نمایش برای بررسی صحت اطلاعات است؛ خروجی نهایی توسط موتور XeLaTeX صفحه‌بندی می‌شود.'
          : 'This preview validates metadata placement; final typesetting is performed by XeLaTeX.'}
      </p>
    </div>
  );
}
