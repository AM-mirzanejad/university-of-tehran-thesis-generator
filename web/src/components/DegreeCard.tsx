import { BookOpen, CheckCircle2, GraduationCap, ScrollText } from 'lucide-react';
import type { DegreeProfile } from '@generator/index';
import type { UiLanguage } from '../hooks/useThesisWizard';

interface DegreeCardProps {
  profile: DegreeProfile;
  selected: boolean;
  uiLang: UiLanguage;
  onSelect: () => void;
}

const ICONS = {
  bsc: BookOpen,
  msc: GraduationCap,
  phd: ScrollText,
};

const BADGES: Record<string, { fa: string; en: string; cls: string }> = {
  verified: {
    fa: 'منطبق با شیوه‌نامه پارسا',
    en: 'Verified (Parsa Guidelines)',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  verified_with_faculty_notes: {
    fa: 'تأییدشده (با نکات دانشکده‌ای)',
    en: 'Verified (Faculty Notes)',
    cls: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  faculty_dependent: {
    fa: 'وابسته به ضوابط گروه/دانشکده',
    en: 'Faculty Dependent',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

export function DegreeCard({ profile, selected, uiLang, onSelect }: DegreeCardProps) {
  const Icon = ICONS[profile.id];
  const badge = BADGES[profile.verificationStatus] ?? BADGES.faculty_dependent;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`relative flex h-full flex-col justify-between rounded-2xl border-2 p-5 text-start transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
        selected
          ? 'border-[#1E3A8A] bg-gradient-to-b from-white to-indigo-50/35 shadow-lg ring-4 ring-indigo-600/10'
          : 'border-slate-200/90 bg-white hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md'
      }`}
    >
      <div>
        <div className="mb-4 flex items-start justify-between gap-2">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl transition ${
              selected
                ? 'bg-gradient-to-br from-[#0B1D3A] to-[#1E3A8A] text-sky-300 shadow-sm'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Icon className="h-6 w-6" />
          </div>
          {selected && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#0B1D3A] to-[#1E3A8A] px-2.5 py-1 text-xs font-semibold text-white shadow-2xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-300" />
              {uiLang === 'fa' ? 'انتخاب‌شده' : 'Selected'}
            </span>
          )}
        </div>

        <h3 className="text-lg font-extrabold text-slate-900">{profile.labelFa}</h3>
        <p className="mb-3 text-xs font-medium text-slate-500" dir="ltr">
          {profile.labelEn}
        </p>

        <p className="mb-4 text-sm leading-6 text-slate-600">{profile.descriptionFa}</p>
      </div>

      <div className="space-y-2.5 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            {uiLang === 'fa' ? 'نوع اثر:' : 'Work type:'}{' '}
            <strong className="text-slate-900">{profile.projectLabelFa}</strong>
          </span>
          <span>
            {uiLang === 'fa' ? 'فصل‌های نمونه:' : 'Sample chapters:'}{' '}
            <strong className="text-slate-900">{profile.features.defaultChapterCount}</strong>
          </span>
        </div>

        <span className={`inline-block rounded-lg border px-2.5 py-1 text-[11px] font-medium ${badge.cls}`}>
          {uiLang === 'fa' ? badge.fa : badge.en}
        </span>
      </div>
    </button>
  );
}
