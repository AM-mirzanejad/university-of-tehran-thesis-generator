import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Bold,
  BookMarked,
  BookOpen,
  Code2,
  Download,
  FileArchive,
  FileText,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Loader2,
  MessageSquareQuote,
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
  countChapterWords,
  createProjectZipBlob,
  createThesisDocxBlob,
  extractDocumentOutline,
  resolveChapterDrafts,
  type ThesisChapterDraft,
  type ThesisFormInput,
  type ThesisMediaAsset,
} from '@generator/index';
import { ChartModal, CiteGlossaryModal, FootnoteModal, MathModal, TableModal } from '../components/StudioDialogs';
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
  const [footnoteOpen, setFootnoteOpen] = useState(false);
  const [citeOpen, setCiteOpen] = useState(false);
  const [frontmatterOpen, setFrontmatterOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const totalWords = chapters.reduce((acc, ch) => acc + countChapterWords(ch.body), 0);
    const outline = extractDocumentOutline(chapters, form.mainLanguage);
    return {
      totalWords,
      figures: outline.figures.length,
      tables: outline.tables.length,
    };
  }, [chapters, form.mainLanguage]);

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
      id: `chapter_${Date.now().toString(36)}`,
      titleFa: `فصل ${num}`,
      titleEn: `Chapter ${num}`,
      body: `## بخش اول\nمتن علمی این فصل را اینجا بنویسید.`,
    };
    onChange('chapterDrafts', [...chapters, nextCh]);
    setActiveChapterId(nextCh.id);
  };

  const moveChapter = (id: string, delta: -1 | 1) => {
    const idx = chapters.findIndex((c) => c.id === id);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= chapters.length) return;
    const copy = [...chapters];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange('chapterDrafts', copy);
  };

  const removeChapter = (id: string) => {
    if (chapters.length <= 1) return;
    const filtered = chapters.filter((c) => c.id !== id);
    onChange('chapterDrafts', filtered);
    if (activeChapterId === id) {
      setActiveChapterId(filtered[0].id);
    }
  };

  const insertAtCursor = (snippet: string, mode: 'block' | 'inline' = 'block') => {
    if (!currentChapter) return;
    const el = textareaRef.current;
    if (!el) {
      const sep = mode === 'block' ? '\n\n' : ' ';
      updateChapter(currentChapter.id, { body: `${currentChapter.body}${sep}${snippet}` });
      return;
    }
    const start = el.selectionStart ?? currentChapter.body.length;
    const end = el.selectionEnd ?? currentChapter.body.length;
    const before = currentChapter.body.slice(0, start);
    const after = currentChapter.body.slice(end);
    const endsWithBlockClose = /\[\[(?:\/table)\]\]\s*$/.test(before) || /\$\$\s*$/.test(before) || /```\s*$/.test(before);
    const needsNewlineBefore = (mode === 'block' || endsWithBlockClose) && before && !before.endsWith('\n');
    const prefix = needsNewlineBefore ? '\n\n' : '';
    const suffix = mode === 'block' && after && !after.startsWith('\n') ? '\n\n' : '';
    const nextBody = `${before}${prefix}${snippet}${suffix}${after}`;
    updateChapter(currentChapter.id, { body: nextBody });
  };

  const wrapSelectionWith = (left: string, right: string, placeholder: string) => {
    if (!currentChapter) return;
    const el = textareaRef.current;
    if (!el) {
      insertAtCursor(`${left}${placeholder}${right}`, 'inline');
      return;
    }
    const start = el.selectionStart ?? currentChapter.body.length;
    const end = el.selectionEnd ?? currentChapter.body.length;
    const selected = currentChapter.body.slice(start, end) || placeholder;
    const nextBody = `${currentChapter.body.slice(0, start)}${left}${selected}${right}${currentChapter.body.slice(end)}`;
    updateChapter(currentChapter.id, { body: nextBody });
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = String(reader.result ?? '');
      const img = new Image();
      img.onload = () => {
        const maxW = 1400;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        const targetW = Math.max(1, Math.round((img.naturalWidth || 440) * scale));
        const targetH = Math.max(1, Math.round((img.naturalHeight || 280) * scale));

        let finalDataUrl = rawDataUrl;
        const isPng = file.name.toLowerCase().endsWith('.png');
        if (scale < 1) {
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, targetW, targetH);
            finalDataUrl = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.88);
          }
        }

        const id = `fig-${Date.now()}`;
        const ext = isPng ? 'png' : 'jpg';
        const asset: ThesisMediaAsset = {
          id,
          filename: `${id}.${ext}`,
          mimeType: isPng ? 'image/png' : 'image/jpeg',
          dataBase64: finalDataUrl,
          width: targetW,
          height: targetH,
        };
        onChange('mediaAssets', [...(form.mediaAssets ?? []), asset]);
        insertAtCursor(`![${file.name.replace(/\.[^.]+$/, '')}](media:${id})`, 'block');
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadBackupJson = () => {
    const blob = new Blob([JSON.stringify(form, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tehran-thesis-backup-${form.degree}.json`;
    a.click();
    URL.revokeObjectURL(url);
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

          <button
            type="button"
            onClick={handleDownloadBackupJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            title="ذخیره نسخه پشتیبان پروژه روی سیستم"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">پشتیبان</span>
          </button>
        </div>
      </div>

      {/* Live Stats & Quick Frontmatter Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            تعداد کل واژه‌ها: <strong className="text-slate-900">{stats.totalWords.toLocaleString('fa-IR')}</strong>
          </span>
          <span>•</span>
          <span>
            فصل جاری: <strong className="text-slate-900">{currentChapter ? countChapterWords(currentChapter.body).toLocaleString('fa-IR') : '۰'} واژه</strong>
          </span>
          <span>•</span>
          <span>
            شکل‌ها: <strong className="text-slate-900">{stats.figures}</strong> | جداول:{' '}
            <strong className="text-slate-900">{stats.tables}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setFrontmatterOpen((v) => !v)}
          className="font-bold text-sky-700 hover:underline"
        >
          {frontmatterOpen ? 'بستن ویرایش چکیده و صفحات آغازین' : 'ویرایش سریع چکیده، تقدیم و قدردانی'}
        </button>
      </div>

      {frontmatterOpen && (
        <div className="no-print grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">چکیده فارسی</label>
            <textarea
              rows={3}
              value={form.abstractFa}
              onChange={(e) => onChange('abstractFa', e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">واژگان کلیدی فارسی</label>
            <input
              type="text"
              value={form.keywordsFa}
              onChange={(e) => onChange('keywordsFa', e.target.value)}
              className="mb-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <label className="mb-1 block text-xs font-bold text-slate-700">متن تقدیم</label>
            <input
              type="text"
              value={form.dedicationFa}
              onChange={(e) => onChange('dedicationFa', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-700">متن قدردانی</label>
            <textarea
              rows={2}
              value={form.acknowledgementFa}
              onChange={(e) => onChange('acknowledgementFa', e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
            />
          </div>
        </div>
      )}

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
              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={currentChapter.titleFa}
                    onChange={(e) => updateChapter(currentChapter.id, { titleFa: e.target.value })}
                    placeholder="عنوان فارسی فصل"
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => moveChapter(currentChapter.id, -1)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                    title="انتقال فصل به قبل"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveChapter(currentChapter.id, 1)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                    title="انتقال فصل به بعد"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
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
                {form.mainLanguage === 'en' && (
                  <input
                    type="text"
                    dir="ltr"
                    value={currentChapter.titleEn}
                    onChange={(e) => updateChapter(currentChapter.id, { titleEn: e.target.value })}
                    placeholder="Chapter English Title"
                    className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                  />
                )}
              </div>
            )}
          </div>

          {/* Visual Writing Toolbar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs space-y-3">
            <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-2.5">
              <button
                type="button"
                onClick={() => insertAtCursor('## عنوان بخش جدید', 'block')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>بخش</span>
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('### عنوان زیربخش', 'block')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <span>زیربخش</span>
              </button>
              <button
                type="button"
                onClick={() => wrapSelectionWith('**', '**', 'متن پررنگ')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
                title="متن پررنگ (Bold)"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => wrapSelectionWith('*', '*', 'متن مورب')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
                title="متن مورب (Italic)"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFootnoteOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-50 px-2.5 py-1.5 text-xs font-bold text-cyan-900 hover:bg-cyan-100"
              >
                <MessageSquareQuote className="h-3.5 w-3.5" />
                <span>پانویس</span>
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
                onClick={() => wrapSelectionWith('$', '$', 'x^2 + y^2')}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2 py-1.5 text-xs font-semibold text-sky-900 hover:bg-sky-100"
                title="فرمول درون‌خطی"
              >
                <span>$x$</span>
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
                onClick={() => insertAtCursor('- مورد اول\n- مورد دوم', 'block')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <List className="h-3.5 w-3.5" />
                <span>لیست</span>
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('1. گام اول\n2. گام دوم', 'block')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <ListOrdered className="h-3.5 w-3.5" />
                <span>شماره‌دار</span>
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('> متن نقل‌قول علمی', 'block')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <Quote className="h-3.5 w-3.5" />
                <span>نقل‌قول</span>
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('```python\ndef solve(x):\n    return x * 2\n```', 'block')}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>کد / الگوریتم</span>
              </button>
              <button
                type="button"
                onClick={() => setCiteOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-900 hover:bg-rose-100"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>منبع و واژه‌نامه</span>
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
        onInsert={(tex) => insertAtCursor(`$$\n${tex}\n$$`, 'block')}
      />
      <FootnoteModal
        open={footnoteOpen}
        onClose={() => setFootnoteOpen(false)}
        onInsertFootnote={(txt) => insertAtCursor(`@fn[${txt}]`, 'inline')}
      />
      <CiteGlossaryModal
        open={citeOpen}
        onClose={() => setCiteOpen(false)}
        references={form.customReferences ?? []}
        onAddReference={(ref) => onChange('customReferences', [...(form.customReferences ?? []), ref])}
        onInsertCite={(key) => insertAtCursor(`@cite[${key}]`, 'inline')}
        onInsertGlossary={(term) => insertAtCursor(`@gls[${term}]`, 'inline')}
      />
      <ChartModal
        open={chartOpen}
        onClose={() => setChartOpen(false)}
        onInsertChart={(asset, caption) => {
          onChange('mediaAssets', [...(form.mediaAssets ?? []), asset]);
          insertAtCursor(`![${caption}](media:${asset.id})`, 'block');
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
          insertAtCursor(`[[table:${caption}]]\n${normalized}\n[[/table]]`, 'block');
        }}
      />
    </div>
  );
}
