import {
  ArrowRight,
  BarChart3,
  BookOpen,
  FileArchive,
  FileText,
  ImagePlus,
  List,
  Loader2,
  Plus,
  Printer,
  Quote,
  Sigma,
  Table2,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildThesisProject,
  createProjectZipBlob,
  createThesisDocxBlob,
  resolveChapterDrafts,
  type ThesisChapterDraft,
  type ThesisFormInput,
  type ThesisMediaAsset,
} from '@generator/index';
import { ChartModal, MathModal, TableModal } from '../components/StudioDialogs';
import { ThesisDocumentView } from '../components/ThesisDocumentView';
import { loadBrowserAssets } from '../utils/assetLoader';

interface ThesisStudioProps {
  form: ThesisFormInput;
  onChange: <K extends keyof ThesisFormInput>(key: K, value: ThesisFormInput[K]) => void;
  onBackToWizard: () => void;
}

export function ThesisStudio({ form, onChange, onBackToWizard }: ThesisStudioProps) {
  const chapters = useMemo(() => resolveChapterDrafts(form), [form]);
  const [activeChapterId, setActiveChapterId] = useState<string>(chapters[0]?.id ?? 'chapter1');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [exporting, setExporting] = useState<'docx' | 'zip' | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const [mathOpen, setMathOpen] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Initialize chapterDrafts in form state if not yet customized
  useEffect(() => {
    if (!form.chapterDrafts || form.chapterDrafts.length === 0) {
      onChange('chapterDrafts', chapters);
    }
  }, [form.chapterDrafts, chapters, onChange]);

  useEffect(() => {
    let active = true;
    async function loadFonts() {
      try {
        const f1 = new FontFace('ThesisIRLotus', 'url(./assets/font/IRLotusICEE.ttf)');
        const f2 = new FontFace('ThesisXBNiloofar', 'url(./assets/font/XB%20Niloofar.ttf)');
        await Promise.all([f1.load(), f2.load()]);
        document.fonts.add(f1);
        document.fonts.add(f2);
        if (active) setFontsLoaded(true);
      } catch {
        // Fallback gracefully
      }
    }
    loadFonts();
    return () => {
      active = false;
    };
  }, []);

  const currentChapter = chapters.find((c) => c.id === activeChapterId) ?? chapters[0];

  const updateChapter = (id: string, patch: Partial<ThesisChapterDraft>) => {
    const next = chapters.map((c) => (c.id === id ? { ...c, ...patch } : c));
    onChange('chapterDrafts', next);
  };

  const addChapter = () => {
    const num = chapters.length + 1;
    const nextCh: ThesisChapterDraft = {
      id: `chapter${num}`,
      titleFa: `فصل ${num}`,
      titleEn: `Chapter ${num}`,
      body: `## بخش اول\nمتن علمی این فصل را اینجا بنویسید.`,
    };
    onChange('chapterDrafts', [...chapters, nextCh]);
    setActiveChapterId(nextCh.id);
  };

  const removeChapter = (id: string) => {
    if (chapters.length <= 1) return;
    const filtered = chapters.filter((c) => c.id !== id);
    onChange('chapterDrafts', filtered);
    if (activeChapterId === id) {
      setActiveChapterId(filtered[0].id);
    }
  };

  const insertAtCursor = (snippet: string) => {
    if (!currentChapter) return;
    const el = textareaRef.current;
    if (!el) {
      updateChapter(currentChapter.id, { body: `${currentChapter.body}\n\n${snippet}` });
      return;
    }
    const start = el.selectionStart ?? currentChapter.body.length;
    const end = el.selectionEnd ?? currentChapter.body.length;
    const before = currentChapter.body.slice(0, start);
    const after = currentChapter.body.slice(end);
    const prefix = before && !before.endsWith('\n') ? '\n\n' : '';
    const suffix = after && !after.startsWith('\n') ? '\n\n' : '';
    const nextBody = `${before}${prefix}${snippet}${suffix}${after}`;
    updateChapter(currentChapter.id, { body: nextBody });
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const id = `fig-${Date.now()}`;
      const ext = file.name.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
      const asset: ThesisMediaAsset = {
        id,
        filename: `${id}.${ext}`,
        mimeType: file.type || (ext === 'png' ? 'image/png' : 'image/jpeg'),
        dataBase64: dataUrl,
        width: 440,
        height: 280,
      };
      onChange('mediaAssets', [...(form.mediaAssets ?? []), asset]);
      insertAtCursor(`![${file.name.replace(/\.[^.]+$/, '')}](media:${id})`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportDocx = async () => {
    setExporting('docx');
    setExportError(null);
    try {
      const assets = await loadBrowserAssets(form.fontProfile);
      const blob = await createThesisDocxBlob(form, assets);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tehran-thesis-${form.degree}.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'خطا در ساخت فایل Word');
    } finally {
      setExporting(null);
    }
  };

  const handleExportZip = async () => {
    setExporting('zip');
    setExportError(null);
    try {
      const assets = await loadBrowserAssets(form.fontProfile);
      const files = buildThesisProject(form, assets);
      const blob = await createProjectZipBlob(files, `tehran-thesis-${form.degree}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tehran-thesis-${form.degree}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'خطا در ساخت فایل ZIP');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Studio Top Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToWizard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت به مشخصات</span>
          </button>
          <div>
            <h1 className="text-sm font-extrabold text-slate-900 sm:text-base">استودیو نگارش آنلاین پایان‌نامه</h1>
            <p className="text-[11px] text-slate-500">تمام فصل‌ها، فرمول‌ها، تصاویر و فهرست‌ها خودکار به Word، PDF و LaTeX تبدیل می‌شوند</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportDocx}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-sky-700 disabled:opacity-60"
          >
            {exporting === 'docx' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            <span>دانلود Word (.docx)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700"
          >
            <Printer className="h-4 w-4" />
            <span>ذخیره / چاپ PDF فوری</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportZip}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-slate-800 disabled:opacity-60"
          >
            {exporting === 'zip' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileArchive className="h-4 w-4" />}
            <span>دانلود LaTeX (.zip)</span>
          </button>
        </div>
      </div>

      {exportError && (
        <div className="no-print rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{exportError}</div>
      )}

      {/* Mobile switcher */}
      <div className="no-print flex rounded-xl bg-slate-200/70 p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView('edit')}
          className={`flex-1 rounded-lg py-2 text-xs font-bold ${mobileView === 'edit' ? 'bg-white shadow-xs' : 'text-slate-600'}`}
        >
          ویرایشگر متن و ابزارها
        </button>
        <button
          type="button"
          onClick={() => setMobileView('preview')}
          className={`flex-1 rounded-lg py-2 text-xs font-bold ${mobileView === 'preview' ? 'bg-white shadow-xs' : 'text-slate-600'}`}
        >
          پیش‌نمایش زنده سند و فهرست‌ها
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Editor Column */}
        <div className={`no-print lg:col-span-6 space-y-3 ${mobileView === 'preview' ? 'hidden lg:block' : ''}`}>
          {/* Chapter Tabs */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {chapters.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChapterId(ch.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    currentChapter?.id === ch.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  فصل {idx + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={addChapter}
                className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>فصل جدید</span>
              </button>
            </div>

            {currentChapter && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={currentChapter.titleFa}
                  onChange={(e) => updateChapter(currentChapter.id, { titleFa: e.target.value })}
                  placeholder="عنوان فارسی فصل"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                />
                {chapters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeChapter(currentChapter.id)}
                    className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                    title="حذف فصل"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Visual Writing Toolbar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs space-y-3">
            <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-2.5">
              <button
                type="button"
                onClick={() => insertAtCursor('## عنوان بخش جدید')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>بخش</span>
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('### عنوان زیربخش')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <span>زیربخش</span>
              </button>
              <button
                type="button"
                onClick={() => setMathOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
              >
                <Sigma className="h-3.5 w-3.5" />
                <span>فرمول ریاضی</span>
              </button>
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>درج تصویر</span>
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                className="hidden"
                onChange={handleUploadImage}
              />
              <button
                type="button"
                onClick={() => setChartOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>ساخت نمودار</span>
              </button>
              <button
                type="button"
                onClick={() => setTableOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-bold text-violet-900 hover:bg-violet-100"
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>درج جدول</span>
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('- مورد اول\n- مورد دوم')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <List className="h-3.5 w-3.5" />
                <span>لیست</span>
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('> متن نقل‌قول علمی')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <Quote className="h-3.5 w-3.5" />
                <span>نقل‌قول</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  insertAtCursor(
                    form.customReferences?.[0]
                      ? `@cite[${form.customReferences[0].key}]`
                      : '@cite[Khalighi87xepersian]',
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <span>ارجاع به منبع</span>
              </button>
            </div>

            <textarea
              ref={textareaRef}
              rows={20}
              dir={form.mainLanguage === 'en' ? 'ltr' : 'rtl'}
              value={currentChapter?.body ?? ''}
              onChange={(e) => currentChapter && updateChapter(currentChapter.id, { body: e.target.value })}
              placeholder="متن فصل خود را اینجا بنویسید یا از دکمه‌های بالای کادر استفاده کنید..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-7 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Live Preview Column (Also Printable Area) */}
        <div
          className={`lg:col-span-6 ${mobileView === 'edit' ? 'hidden lg:block' : ''} lg:max-h-[82vh] lg:overflow-y-auto print-document-root`}
        >
          <ThesisDocumentView form={form} fontLoaded={fontsLoaded} />
        </div>
      </div>

      {/* Interactive Modals */}
      <MathModal
        open={mathOpen}
        onClose={() => setMathOpen(false)}
        onInsert={(tex) => insertAtCursor(`$$\n${tex}\n$$`)}
      />
      <ChartModal
        open={chartOpen}
        onClose={() => setChartOpen(false)}
        onInsertChart={(asset, caption) => {
          onChange('mediaAssets', [...(form.mediaAssets ?? []), asset]);
          insertAtCursor(`![${caption}](media:${asset.id})`);
        }}
      />
      <TableModal
        open={tableOpen}
        onClose={() => setTableOpen(false)}
        onInsertTable={(caption, rawData) => {
          const normalized = rawData
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
            .join('\n');
          insertAtCursor(`[[table:${caption}]]\n${normalized}\n[[/table]]`);
        }}
      />
    </div>
  );
}
