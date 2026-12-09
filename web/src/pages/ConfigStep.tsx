import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getDegreeProfile, UNIVERSITY_CONFIG, type CustomReferenceItem, type ThesisFormInput } from '@generator/index';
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
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadPreviewFonts() {
      try {
        const f1 = new FontFace('ThesisIRLotus', 'url(./assets/font/IRLotusICEE.ttf)');
        const f2 = new FontFace('ThesisXBNiloofar', 'url(./assets/font/XB%20Niloofar.ttf)');
        await Promise.all([f1.load(), f2.load()]);
        document.fonts.add(f1);
        document.fonts.add(f2);
        if (active) setFontsLoaded(true);
      } catch {
        // Fallback gracefully to system serif if font fetch fails
      }
    }
    loadPreviewFonts();
    return () => {
      active = false;
    };
  }, []);

  const countWords = (text: string) => {
    const t = text.trim();
    return t ? t.split(/\s+/).length : 0;
  };
  const faAbstractCount = countWords(form.abstractFa);
  const enAbstractCount = countWords(form.abstractEn);
  const maxAbstractWords = getDegreeProfile(form.degree).features.recommendedAbstractWordsMax;
  const [refDraft, setRefDraft] = useState<{
    type: CustomReferenceItem['type'];
    author: string;
    title: string;
    venue: string;
    year: string;
    key: string;
  }>({
    type: 'article',
    author: '',
    title: '',
    venue: '',
    year: '۱۴۰۴',
    key: '',
  });
  const degree = getDegreeProfile(form.degree);

  const handleAddReference = () => {
    if (!refDraft.author.trim() || !refDraft.title.trim()) return;
    const nextIdx = (form.customReferences?.length ?? 0) + 1;
    const safeKey =
      refDraft.key.trim().replace(/[^a-zA-Z0-9_-]/g, '') || `source${nextIdx}`;
    const nextItem: CustomReferenceItem = {
      id: `${Date.now()}-${nextIdx}`,
      key: safeKey,
      type: refDraft.type,
      author: refDraft.author.trim(),
      title: refDraft.title.trim(),
      venue: refDraft.venue.trim(),
      year: refDraft.year.trim(),
    };
    onChange('customReferences', [...(form.customReferences ?? []), nextItem]);
    setRefDraft({ type: 'article', author: '', title: '', venue: '', year: '۱۴۰۴', key: '' });
  };

  const handleRemoveReference = (id: string) => {
    onChange(
      'customReferences',
      (form.customReferences ?? []).filter((r) => r.id !== id),
    );
  };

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
          <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <span className="block text-[10px] font-semibold text-slate-500">
              پیش‌نمایش زندهٔ قلم ({form.fontProfile === 'irfonts' ? 'IRLotusICEE' : 'XB Niloofar'}):
            </span>
            <p
              className="mt-1 text-base text-slate-900 leading-7"
              style={{
                fontFamily: fontsLoaded
                  ? form.fontProfile === 'irfonts'
                    ? '"ThesisIRLotus", serif'
                    : '"ThesisXBNiloofar", serif'
                  : 'serif',
              }}
            >
              نمونه متن پایان‌نامه دانشگاه تهران — پژوهش علمی در سال ۱۴۰۵ (University of Tehran, 2026)
            </p>
          </div>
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
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">کد اخلاق در پژوهش (اختیاری)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.ethicsCodeFa ?? ''}
                  onChange={(e) => onChange('ethicsCodeFa', e.target.value)}
                  placeholder="IR.UT.PSYEDU.REC.1404.001"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label className="font-semibold text-slate-700">چکیده فارسی</label>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                      faAbstractCount > maxAbstractWords
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {faAbstractCount} / {maxAbstractWords} واژه
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={form.abstractFa}
                  onChange={(e) => onChange('abstractFa', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label className="font-semibold text-slate-700">Abstract (English)</label>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                      enAbstractCount > maxAbstractWords
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {enAbstractCount} / {maxAbstractWords} words
                  </span>
                </div>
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

            {/* Optional Beginner-Friendly Reference Builder */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div>
                <p className="text-xs font-bold text-slate-900">
                  افزودن سادهٔ منابع اولیه به کتاب‌نامه (اختیاری — بدون نیاز به دانستن BibTeX)
                </p>
                <p className="text-[11px] text-slate-500">
                  منابعی که اینجا اضافه کنید به‌طور خودکار در فایل <code dir="ltr">tex/MyReferences.bib</code> ذخیره می‌شوند.
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
                <select
                  value={refDraft.type}
                  onChange={(e) => setRefDraft((p) => ({ ...p, type: e.target.value as CustomReferenceItem['type'] }))}
                  className={inputCls}
                >
                  <option value="article">مقاله</option>
                  <option value="book">کتاب</option>
                  <option value="inproceedings">مقاله کنفرانس</option>
                  <option value="misc">سایر / وب</option>
                </select>
                <input
                  type="text"
                  value={refDraft.author}
                  onChange={(e) => setRefDraft((p) => ({ ...p, author: e.target.value }))}
                  placeholder="نام نویسنده(ها)"
                  className={inputCls}
                />
                <input
                  type="text"
                  value={refDraft.title}
                  onChange={(e) => setRefDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="عنوان منبع"
                  className={`${inputCls} lg:col-span-2`}
                />
                <input
                  type="text"
                  value={refDraft.venue}
                  onChange={(e) => setRefDraft((p) => ({ ...p, venue: e.target.value }))}
                  placeholder="نام مجله / ناشر"
                  className={inputCls}
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={refDraft.year}
                    onChange={(e) => setRefDraft((p) => ({ ...p, year: e.target.value }))}
                    placeholder="سال"
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={handleAddReference}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                    title="افزودن به کتاب‌نامه"
                  >
                    <Plus className="h-4 w-4" />
                    <span>افزودن</span>
                  </button>
                </div>
              </div>

              {(form.customReferences?.length ?? 0) > 0 && (
                <ul className="space-y-1.5 text-xs">
                  {form.customReferences.map((ref) => (
                    <li
                      key={ref.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2"
                    >
                      <span>
                        <strong>{ref.author}</strong> — {ref.title} ({ref.year}) | دستور ارجاع:{' '}
                        <code dir="ltr" className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">
                          \cite&#123;{ref.key}&#125;
                        </code>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveReference(ref.id)}
                        className="text-rose-600 hover:text-rose-800"
                        title="حذف منبع"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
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
