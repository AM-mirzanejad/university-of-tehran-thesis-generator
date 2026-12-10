import { Globe, GraduationCap, HelpCircle, PenTool, Wrench } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { UNIVERSITY_CONFIG } from '@generator/index';
import { StepIndicator } from './components/StepIndicator';
import { TutorialModal } from './components/TutorialModal';
import { useThesisWizard } from './hooks/useThesisWizard';
import { ConfigStep } from './pages/ConfigStep';
import { DegreeStep } from './pages/DegreeStep';
import { GenerateStep } from './pages/GenerateStep';
import { GettingStartedStep } from './pages/GettingStartedStep';
import { InfoStep } from './pages/InfoStep';
import { PreviewStep } from './pages/PreviewStep';
import { WelcomeStep } from './pages/WelcomeStep';

const StudentToolsModal = lazy(() =>
  import('./components/StudentToolsModal').then((m) => ({ default: m.StudentToolsModal })),
);
const ThesisStudio = lazy(() =>
  import('./pages/ThesisStudio').then((m) => ({ default: m.ThesisStudio })),
);

export function App() {
  const {
    step,
    setStep,
    uiLang,
    setUiLang,
    form,
    updateField,
    selectDegree,
    selectFaculty,
    resetForm,
    importJsonConfig,
    exportJsonConfig,
  } = useThesisWizard();

  const [maxVisitedStep, setMaxVisitedStep] = useState<number>(1);
  const [lastZipBlob, setLastZipBlob] = useState<Blob | null>(null);
  const [lastZipName, setLastZipName] = useState<string>('tehran-thesis-project.zip');
  const [studioOpen, setStudioOpen] = useState<boolean>(false);
  const [studioInitialImport, setStudioInitialImport] = useState<'docx' | 'pdf' | null>(null);
  const [toolsOpen, setToolsOpen] = useState<boolean>(false);
  const [toolsTab, setToolsTab] = useState<'pdf15' | 'table' | 'doi' | 'glossary'>('pdf15');
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tehran_thesis_tutorial_seen_v1') !== '1';
    } catch {
      return false;
    }
  });

  const closeTutorial = () => {
    setTutorialOpen(false);
    try {
      localStorage.setItem('tehran_thesis_tutorial_seen_v1', '1');
    } catch {
      // Ignore storage errors
    }
  };

  const openTools = (tab: 'pdf15' | 'table' | 'doi' | 'glossary' = 'pdf15') => {
    setToolsTab(tab);
    setToolsOpen(true);
  };

  const goToStep = (next: number) => {
    setStudioOpen(false);
    setStep(next);
    setMaxVisitedStep((prev) => Math.max(prev, next));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="print-flex-root min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-[#F8FAFC] to-indigo-50/35 text-slate-900 selection:bg-indigo-100 selection:text-indigo-950">
      {/* Header */}
      <header className="no-print sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl shadow-[0_1px_12px_-4px_rgba(15,23,42,0.06)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => goToStep(1)}
            className="flex items-center gap-2.5 text-start focus:outline-none group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1D3A] to-[#1E3A8A] text-sky-300 shadow-sm ring-1 ring-amber-400/30 transition group-hover:scale-105">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-extrabold text-slate-900 sm:text-base">
                {uiLang === 'fa' ? 'تهران تز — نسخهٔ جامعه کاربری' : 'Tehran Thesis — Community Edition'}
              </span>
              <span className="block text-[11px] text-slate-500">
                {uiLang === 'fa' ? 'سامانه ساخت و نگارش آنلاین پایان‌نامه دانشگاه تهران' : 'UT Thesis Studio & Generator'}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStudioOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition shadow-2xs ${
                studioOpen
                  ? 'bg-gradient-to-r from-[#0B1D3A] to-[#1E3A8A] text-white'
                  : 'border border-indigo-200 bg-indigo-50/80 text-indigo-950 hover:bg-indigo-100'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>{studioOpen ? 'بازگشت به مراحل' : 'ویرایشگر آنلاین'}</span>
            </button>

            <button
              type="button"
              onClick={() => openTools('pdf15')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
              title="برش ۱۵ صفحه اول PDF، ساخت جدول و تبدیل DOI"
            >
              <Wrench className="h-3.5 w-3.5 text-sky-700" />
              <span className="hidden sm:inline">{uiLang === 'fa' ? 'ابزارهای کمکی' : 'Tools'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTutorialOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              title="راهنمای سریع استفاده از سامانه"
            >
              <HelpCircle className="h-3.5 w-3.5 text-indigo-600" />
              <span className="hidden sm:inline">{uiLang === 'fa' ? 'آموزش' : 'Guide'}</span>
            </button>

            <button
              type="button"
              onClick={() => setUiLang((l) => (l === 'fa' ? 'en' : 'fa'))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              title="تغییر زبان رابط کاربری"
            >
              <Globe className="h-3.5 w-3.5 text-slate-500" />
              <span>{uiLang === 'fa' ? 'EN' : 'فا'}</span>
            </button>

            <a
              href="https://github.com/AM-mirzanejad/university-of-tehran-thesis-generator"
              target="_blank"
              rel="noreferrer"
              title="Amirhosein Mirzanejad — AI Engineer"
              className="hidden sm:inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-0.5 shadow-2xs transition hover:scale-105"
            >
              <img src="./brand/logo-circle.png" alt="Amirhosein Mirzanejad" className="h-10 w-10 rounded-full object-contain" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`print-main mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 space-y-6 ${studioOpen ? 'max-w-7xl' : 'max-w-5xl'}`}>
        {studioOpen ? (
          <Suspense fallback={<div className="py-12 text-center text-sm text-slate-500">در حال بارگذاری ویرایشگر آنلاین...</div>}>
            <ThesisStudio
              form={form}
              onChange={updateField}
              initialImportAction={studioInitialImport}
              onClearInitialImport={() => setStudioInitialImport(null)}
              onBackToWizard={() => setStudioOpen(false)}
            />
          </Suspense>
        ) : (
          <>
            <StepIndicator
              currentStep={step}
              maxVisitedStep={maxVisitedStep}
              uiLang={uiLang}
              onSelectStep={(s) => goToStep(s)}
            />

            {step === 1 && (
              <WelcomeStep
                uiLang={uiLang}
                onStart={() => goToStep(2)}
                onOpenStudio={(action) => {
                  setStudioInitialImport(action ?? null);
                  setStudioOpen(true);
                }}
                onImportJson={(txt) => importJsonConfig(txt)}
                onOpenTutorial={() => setTutorialOpen(true)}
              />
            )}

            {step === 2 && (
              <DegreeStep
                selectedDegree={form.degree}
                uiLang={uiLang}
                onSelect={selectDegree}
                onBack={() => goToStep(1)}
                onNext={() => goToStep(3)}
              />
            )}

            {step === 3 && (
              <InfoStep
                form={form}
                uiLang={uiLang}
                onChange={updateField}
                onSelectFaculty={selectFaculty}
                onBack={() => goToStep(2)}
                onNext={() => goToStep(4)}
              />
            )}

            {step === 4 && (
              <ConfigStep
                form={form}
                uiLang={uiLang}
                onChange={updateField}
                onBack={() => goToStep(3)}
                onNext={() => goToStep(5)}
              />
            )}

            {step === 5 && (
              <PreviewStep
                form={form}
                uiLang={uiLang}
                onEditStep={(s) => goToStep(s)}
                onExportJson={exportJsonConfig}
                onBack={() => goToStep(4)}
                onNext={() => goToStep(6)}
              />
            )}

            {step === 6 && (
              <GenerateStep
                form={form}
                uiLang={uiLang}
                onGenerated={(_files, blob, name) => {
                  setLastZipBlob(blob);
                  setLastZipName(name);
                }}
                onOpenStudio={() => setStudioOpen(true)}
                onBack={() => goToStep(5)}
                onNext={() => goToStep(7)}
              />
            )}

            {step === 7 && (
              <GettingStartedStep
                form={form}
                uiLang={uiLang}
                zipBlob={lastZipBlob}
                zipFileName={lastZipName}
                onOpenTools={openTools}
                onExportJson={exportJsonConfig}
                onReset={() => {
                  resetForm();
                  setMaxVisitedStep(1);
                  goToStep(1);
                }}
                onBack={() => goToStep(6)}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white py-5 text-xs text-slate-600">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <p className="leading-5">{uiLang === 'fa' ? UNIVERSITY_CONFIG.disclaimerFa : UNIVERSITY_CONFIG.disclaimerEn}</p>
            <p className="text-[11px] text-slate-500">
              مجوز نرم‌افزار: GNU GPL-3.0 | مبتنی بر مخزن بالادستی{' '}
              <a
                href="https://github.com/CVL-UT/Tehran-Thesis-FNST"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-slate-800"
              >
                CVL-UT/Tehran-Thesis-FNST
              </a>
            </p>
          </div>
          <a
            href="https://github.com/AM-mirzanejad/university-of-tehran-thesis-generator"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 self-start sm:self-center rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 transition hover:bg-slate-100"
            title="Amirhosein Mirzanejad — AI Engineer"
          >
            <img
              src="./brand/logo-horizontal.png"
              alt="Amirhosein Mirzanejad — AI Engineer"
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </a>
        </div>
      </footer>

      <TutorialModal
        open={tutorialOpen}
        onClose={closeTutorial}
        onStartWizard={() => goToStep(2)}
        onOpenStudio={() => setStudioOpen(true)}
      />

      {toolsOpen && (
        <Suspense fallback={null}>
          <StudentToolsModal open={toolsOpen} initialTab={toolsTab} onClose={() => setToolsOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
export default App;
