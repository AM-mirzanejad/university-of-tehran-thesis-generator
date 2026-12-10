import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { DEGREE_PROFILES, type DegreeId } from '@generator/index';
import { DegreeCard } from '../components/DegreeCard';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface DegreeStepProps {
  selectedDegree: DegreeId;
  uiLang: UiLanguage;
  onSelect: (degree: DegreeId) => void;
  onBack: () => void;
  onNext: () => void;
}

export function DegreeStep({ selectedDegree, uiLang, onSelect, onBack, onNext }: DegreeStepProps) {
  const degrees = [DEGREE_PROFILES.bsc, DEGREE_PROFILES.msc, DEGREE_PROFILES.phd];
  const activeProfile = DEGREE_PROFILES[selectedDegree];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {uiLang === 'fa' ? 'انتخاب مقطع تحصیلی' : 'Select Academic Degree'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {uiLang === 'fa'
            ? 'هر مقطع پروفیل ساختاری، صفحه داوری و فصول نمونهٔ مخصوص به خود را دارد.'
            : 'Each degree applies its own title pages, approval sheet, and sample chapter structure.'}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {degrees.map((profile) => (
          <DegreeCard
            key={profile.id}
            profile={profile}
            selected={selectedDegree === profile.id}
            uiLang={uiLang}
            onSelect={() => onSelect(profile.id)}
          />
        ))}
      </div>

      <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs leading-6 text-slate-700">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
          <div className="space-y-1">
            <p className="font-bold text-slate-900">
              {uiLang === 'fa' ? `جزئیات پروفیل ${activeProfile.labelFa}:` : `${activeProfile.labelEn} Profile Details:`}
            </p>
            <p>{activeProfile.verificationNoteFa}</p>
            <p>
              <strong>{uiLang === 'fa' ? 'رنگ جلد پیشنهادی:' : 'Cover recommendation:'}</strong>{' '}
              {activeProfile.coverColorRecommendationFa}
            </p>
          </div>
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
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1D3A] to-[#1E3A8A] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-950/15 transition hover:brightness-110"
        >
          <span>{uiLang === 'fa' ? 'ادامه و ورود مشخصات' : 'Continue'}</span>
          {uiLang === 'fa' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
