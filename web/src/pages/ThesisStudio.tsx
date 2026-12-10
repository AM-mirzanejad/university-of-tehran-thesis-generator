import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Bold,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  Code2,
  Download,
  FileArchive,
  FileText,
  FileUp,
  FolderOpen,
  ImagePlus,
  Italic,
  Layers,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Maximize2,
  MessageSquareQuote,
  Minimize2,
  Plus,
  Printer,
  Quote,
  Search,
  SeparatorHorizontal,
  Sigma,
  Sparkles,
  Table2,
  Trash2,
  Undo2,
  Wand2,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildThesisProject,
  countChapterWords,
  createProjectZipBlob,
  createThesisDocxBlob,
  extractCrossReferenceTargets,
  extractDocumentOutline,
  persianTypographyFix,
  resolveAppendixDrafts,
  resolveChapterDrafts,
  type ThesisChapterDraft,
  type ThesisFormInput,
  type ThesisMediaAsset,
} from '@generator/index';
import { AcademicHubModal } from '../components/AcademicHubModal';
import { AiAssistantModal } from '../components/AiAssistantModal';
import { AcademicBlocksModal, TemplateBankModal } from '../components/DisciplineToolsModal';
import { cleanIrandocHiddenChars } from '../utils/irandocChecker';
import {
  CalloutModal,
  ChartModal,
  CiteGlossaryModal,
  CrossRefModal,
  FootnoteModal,
  MathModal,
  MediaManagerModal,
  TableModal,
} from '../components/StudioDialogs';
import { ThesisDocumentView } from '../components/ThesisDocumentView';
import { loadBrowserAssets } from '../utils/assetLoader';
import { importDocxFileToStudio } from '../utils/docxImporter';

const PdfImportModal = lazy(() =>
  import('../components/PdfImportModal').then((m) => ({ default: m.PdfImportModal })),
);

interface ThesisStudioProps {
  form: ThesisFormInput;
  onChange: <K extends keyof ThesisFormInput>(key: K, value: ThesisFormInput[K]) => void;
  onBackToWizard: () => void;
  initialImportAction?: 'docx' | 'pdf' | null;
  onClearInitialImport?: () => void;
}

export function ThesisStudio({
  form,
  onChange,
  onBackToWizard,
  initialImportAction,
  onClearInitialImport,
}: ThesisStudioProps) {
  const chapters = useMemo(() => resolveChapterDrafts(form), [form]);
  const appendices = useMemo(
    () =>
      form.appendixDrafts && form.appendixDrafts.length > 0
        ? form.appendixDrafts
        : resolveAppendixDrafts({ ...form, includeAppendices: true }),
    [form],
  );
  const [editMode, setEditMode] = useState<'chapters' | 'appendices'>('chapters');
  const [activeChapterId, setActiveChapterId] = useState<string>(chapters[0]?.id ?? 'chapter1');
  const [activeAppendixId, setActiveAppendixId] = useState<string>(appendices[0]?.id ?? 'appendix1');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [exporting, setExporting] = useState<'docx' | 'zip' | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const [mathOpen, setMathOpen] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [footnoteOpen, setFootnoteOpen] = useState(false);
  const [citeOpen, setCiteOpen] = useState(false);
  const [calloutOpen, setCalloutOpen] = useState(false);
  const [crossRefOpen, setCrossRefOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [academicOpen, setAcademicOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [pdfImportOpen, setPdfImportOpen] = useState(false);
  const [docxPromptBanner, setDocxPromptBanner] = useState(false);

  useEffect(() => {
    if (initialImportAction === 'pdf') {
      setPdfImportOpen(true);
      onClearInitialImport?.();
    } else if (initialImportAction === 'docx') {
      setDocxPromptBanner(true);
      onClearInitialImport?.();
    }
  }, [initialImportAction, onClearInitialImport]);

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [frontmatterOpen, setFrontmatterOpen] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [fullPreview, setFullPreview] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [undoStack, setUndoStack] = useState<Record<string, string[]>>({});
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docxImportInputRef = useRef<HTMLInputElement>(null);
  const jsonImportInputRef = useRef<HTMLInputElement>(null);

  const outline = useMemo(() => extractDocumentOutline(chapters, form.mainLanguage), [chapters, form.mainLanguage]);
  const crossRefTargets = useMemo(
    () => Object.values(extractCrossReferenceTargets(chapters, form.mainLanguage)),
    [chapters, form.mainLanguage],
  );

  const stats = useMemo(() => {
    const totalWords = chapters.reduce((acc, ch) => acc + countChapterWords(ch.body), 0);
    const abstractWords = form.abstractFa.trim().split(/\s+/).filter(Boolean).length;
    const emptyChapters = chapters.filter((c) => countChapterWords(c.body) < 10).length;
    return {
      totalWords,
      abstractWords,
      emptyChapters,
      figures: outline.figures.length,
      tables: outline.tables.length,
      equations: outline.equations.length,
    };
  }, [chapters, outline, form.abstractFa]);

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

  const activeList = editMode === 'chapters' ? chapters : appendices;
  const activeId = editMode === 'chapters' ? activeChapterId : activeAppendixId;
  const currentChapter = activeList.find((c) => c.id === activeId) ?? activeList[0];

  const updateChapter = (id: string, patch: Partial<ThesisChapterDraft>) => {
    if (patch.body !== undefined && currentChapter && currentChapter.id === id && patch.body !== currentChapter.body) {
      setUndoStack((prev) => ({
        ...prev,
        [id]: [...(prev[id] ?? []).slice(-19), currentChapter.body],
      }));
    }
    if (editMode === 'chapters') {
      onChange(
        'chapterDrafts',
        chapters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      );
    } else {
      onChange('includeAppendices', true);
      onChange(
        'appendixDrafts',
        appendices.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      );
    }
  };

  const handleUndo = () => {
    if (!currentChapter) return;
    const history = undoStack[currentChapter.id];
    if (!history || history.length === 0) return;
    const previousBody = history[history.length - 1];
    setUndoStack((prev) => ({ ...prev, [currentChapter.id]: history.slice(0, -1) }));
    if (editMode === 'chapters') {
      onChange('chapterDrafts', chapters.map((c) => (c.id === currentChapter.id ? { ...c, body: previousBody } : c)));
    } else {
      onChange('appendixDrafts', appendices.map((a) => (a.id === currentChapter.id ? { ...a, body: previousBody } : a)));
    }
  };

  const addChapter = () => {
    const num = activeList.length + 1;
    if (editMode === 'chapters') {
      const nextCh: ThesisChapterDraft = {
        id: `chapter_${Date.now().toString(36)}`,
        titleFa: `فصل ${num}`,
        titleEn: `Chapter ${num}`,
        body: `## بخش اول\nمتن علمی این فصل را اینجا بنویسید.`,
      };
      onChange('chapterDrafts', [...chapters, nextCh]);
      setActiveChapterId(nextCh.id);
    } else {
      const nextApp: ThesisChapterDraft = {
        id: `appendix_${Date.now().toString(36)}`,
        titleFa: `پیوست ${num}`,
        titleEn: `Appendix ${num}`,
        body: `## بخش تکمیلی\nمحتوای پیوست را اینجا بنویسید.`,
      };
      onChange('includeAppendices', true);
      onChange('appendixDrafts', [...appendices, nextApp]);
      setActiveAppendixId(nextApp.id);
    }
  };

  const moveChapter = (id: string, delta: -1 | 1) => {
    const idx = activeList.findIndex((c) => c.id === id);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= activeList.length) return;
    const copy = [...activeList];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange(editMode === 'chapters' ? 'chapterDrafts' : 'appendixDrafts', copy);
  };

  const removeChapter = (id: string) => {
    if (activeList.length <= 1) return;
    const filtered = activeList.filter((c) => c.id !== id);
    if (editMode === 'chapters') {
      onChange('chapterDrafts', filtered);
      if (activeChapterId === id) setActiveChapterId(filtered[0].id);
    } else {
      onChange('appendixDrafts', filtered);
      if (activeAppendixId === id) setActiveAppendixId(filtered[0].id);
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

  const handleImportDocx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setDocxPromptBanner(false);
    try {
      const imported = await importDocxFileToStudio(file);
      if (imported.mediaAssets.length > 0) {
        onChange('mediaAssets', [...(form.mediaAssets ?? []), ...imported.mediaAssets]);
      }
      if (imported.suggestedAbstractFa && !form.abstractFa.trim()) {
        onChange('abstractFa', imported.suggestedAbstractFa);
      }

      if (imported.chapters.length > 1) {
        onChange('chapterDrafts', [...chapters, ...imported.chapters]);
        setEditMode('chapters');
        setActiveChapterId(imported.chapters[0].id);
      } else {
        const single = imported.chapters[0] ?? {
          id: `chapter_${Date.now().toString(36)}`,
          titleFa: imported.suggestedTitleFa,
          titleEn: imported.suggestedTitleFa,
          body: imported.body || '## بخش واردشده\nمتن سند ورد اینجا قرار گرفت.',
        };
        onChange('chapterDrafts', [...chapters, single]);
        setEditMode('chapters');
        setActiveChapterId(single.id);
      }

      setStatusNotice(
        `فایل Word با موفقیت وارد شد (${imported.stats.chapters} فصل، ${imported.stats.headings} تیتر، ${imported.stats.paragraphs} پاراگراف، ${imported.stats.tables} جدول، ${imported.stats.images} تصویر، ${imported.stats.footnotes} پانویس).`,
      );
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'خطا در خواندن فایل Word');
    }
  };

  const handleImportBackupJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Partial<ThesisFormInput>;
      (Object.keys(parsed) as Array<keyof ThesisFormInput>).forEach((k) => {
        if (parsed[k] !== undefined) {
          onChange(k, parsed[k] as ThesisFormInput[typeof k]);
        }
      });
      setStatusNotice('نسخهٔ پشتیبان پروژه (.json) با موفقیت بازیابی شد.');
    } catch {
      setExportError('فایل پشتیبان JSON معتبر نیست.');
    }
  };

  const handlePersianFix = () => {
    if (!currentChapter) return;
    const fixed = persianTypographyFix(currentChapter.body, false);
    if (fixed !== currentChapter.body) {
      updateChapter(currentChapter.id, { body: fixed });
      setStatusNotice('ویراستاری خودکار فارسی (نیم‌فاصله، ی/ک استاندارد و فاصلهٔ علائم نگارشی) انجام شد.');
    } else {
      setStatusNotice('متن این فصل از نظر نیم‌فاصله و علائم نگارشی استاندارد است.');
    }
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
    <div className="space-y-3.5">
      {/* Hidden File Inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,.png,.jpg,.jpeg"
        className="hidden"
        onChange={handleUploadImage}
      />
      <input
        ref={docxImportInputRef}
        type="file"
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={handleImportDocx}
      />
      <input
        ref={jsonImportInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleImportBackupJson}
      />

      {/* Clean Unified Top Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToWizard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت</span>
          </button>
          <div className="flex items-center gap-2.5">
            <img
              src="./brand/logo-circle.png"
              alt="Amirhosein Mirzanejad"
              className="hidden sm:block h-11 w-11 rounded-full border border-slate-200 bg-white p-0.5 shadow-xs"
            />
            <div>
              <h1 className="text-sm font-extrabold text-slate-900 sm:text-base">استودیو نگارش آنلاین پایان‌نامه</h1>
              <p className="text-[11px] text-slate-500">
                {stats.totalWords.toLocaleString('fa-IR')} واژه • {stats.figures} شکل • {stats.tables} جدول • ذخیره خودکار فعال
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAiOpen(true)}
            title="کمک نگارش با هوش مصنوعی یا دریافت پرامپت استاندارد ChatGPT/Gemini"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm shadow-indigo-500/20 transition hover:brightness-110"
          >
            <Sparkles className="h-4 w-4" />
            <span>دستیار هوش مصنوعی</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportDocx}
            title="دانلود فایل استاندارد Word (.docx) همراه با لوگوی دانشگاه و پاورقی بومی"
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-60"
          >
            {exporting === 'docx' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            <span>Word (.docx)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const prevTitle = document.title;
              if (form.titleFa.trim()) {
                document.title = form.titleFa.trim();
              }
              const restoreTitle = () => {
                document.title = prevTitle;
              };
              window.addEventListener('afterprint', restoreTitle, { once: true });
              window.print();
              setTimeout(restoreTitle, 1500);
            }}
            title="چاپ مستقیم یا ذخیره فوری فایل PDF با فرمت A4 و فونت فارسی"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Printer className="h-4 w-4" />
            <span>PDF فوری</span>
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleExportZip}
            title="دانلود پکیج کامل LaTeX (.zip) آماده آپلود در Overleaf"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B1D3A] to-[#1E3A8A] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
          >
            {exporting === 'zip' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileArchive className="h-4 w-4" />}
            <span>LaTeX (.zip)</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setFileMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <span>فایل</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {fileMenuOpen && (
              <div className="absolute left-0 top-full z-30 mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setFileMenuOpen(false);
                    setPdfImportOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FileText className="h-3.5 w-3.5 text-rose-600" />
                  <span>استخراج بخش از PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFileMenuOpen(false);
                    docxImportInputRef.current?.click();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FileUp className="h-3.5 w-3.5 text-sky-600" />
                  <span>ورود فایل Word (.docx)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFileMenuOpen(false);
                    handleDownloadBackupJson();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-600" />
                  <span>ذخیره پشتیبان (.json)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFileMenuOpen(false);
                    jsonImportInputRef.current?.click();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FolderOpen className="h-3.5 w-3.5 text-amber-600" />
                  <span>بازیابی پشتیبان (.json)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Secondary Strip */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setOutlineOpen((v) => !v)}
            title="مشاهده درخت ساختار فصول و بررسی چک‌لیست کیفیت پیش از تحویل"
            className="font-bold text-emerald-700 hover:underline"
          >
            {outlineOpen ? 'بستن ساختار و چک کیفیت' : 'ساختار و چک کیفیت'}
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => setFrontmatterOpen((v) => !v)}
            title="ویرایش سریع چکیده فارسی/انگلیسی، تقدیم و قدردانی"
            className="font-bold text-sky-700 hover:underline"
          >
            {frontmatterOpen ? 'بستن چکیده و صفحات آغازین' : 'چکیده و صفحات آغازین'}
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => setTemplatesOpen(true)}
            title="درج ساختار کامل فصول و جداول تخصصی متناسب با رشته تحصیلی"
            className="inline-flex items-center gap-1 font-bold text-slate-700 hover:text-slate-950"
          >
            <BookOpenCheck className="h-3.5 w-3.5 text-sky-600" />
            <span>الگوهای آماده رشته‌ای</span>
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => docxImportInputRef.current?.click()}
            title="بارگذاری فایل Word (.docx) پایان‌نامه موجود برای ویرایش فصول، جداول و تصاویر"
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800 hover:bg-emerald-100"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>بارگذاری Word (.docx)</span>
          </button>
          <button
            type="button"
            onClick={() => setPdfImportOpen(true)}
            title="استخراج فصول، متن، جدول و نمودار از فایل PDF پایان‌نامه"
            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-bold text-amber-900 hover:bg-amber-100"
          >
            <FileUp className="h-3.5 w-3.5" />
            <span>استخراج از PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setHubOpen(true)}
            title="چک همانندجو ایرانداک، فهرست علائم و اختصارات، ساخت اسلاید دفاع و کامنت استاد"
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-bold text-indigo-900 hover:bg-indigo-100"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-700" />
            <span>همانندجو، علائم و اسلاید دفاع</span>
          </button>
        </div>
        <button
          type="button"
          onClick={() => setFullPreview((v) => !v)}
          title="بزرگ‌نمایی پیش‌نمایش سند A4 در تمام عرض صفحه"
          className="hidden lg:inline-flex items-center gap-1 font-bold text-slate-700 hover:text-slate-950"
        >
          {fullPreview ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          <span>{fullPreview ? 'نمای دو ستونه' : 'پیش‌نمایش تمام‌صفحه'}</span>
        </button>
      </div>

      {docxPromptBanner && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-950">
          <span>
            <strong>بارگذاری پایان‌نامه Word (.docx):</strong> فایل ورد خود را انتخاب کنید تا فصل‌ها، جداول، پانویس‌ها و تصاویر آن مستقیماً وارد ویرایشگر شوند.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => docxImportInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-800"
            >
              <FileUp className="h-3.5 w-3.5" />
              <span>انتخاب فایل Word (.docx)</span>
            </button>
            <button
              type="button"
              onClick={() => setDocxPromptBanner(false)}
              className="font-bold text-emerald-800 hover:underline"
            >
              بستن
            </button>
          </div>
        </div>
      )}

      {showOnboarding && (
        <div className="no-print flex items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2 text-xs text-sky-950">
          <span>
            💡 <strong>راهنمای سریع:</strong> متن خود را در کادر بنویسید، از نوار ابزار فرمول/جدول/نمودار/پانویس اضافه کنید، یا از{' '}
            <button type="button" onClick={() => setAiOpen(true)} className="font-extrabold underline">
              دستیار هوش مصنوعی و پرامپت استاندارد ChatGPT
            </button>{' '}
            کمک بگیرید؛ پیش‌نمایش آماده چاپ هم‌زمان نمایش داده می‌شود.
          </span>
          <button
            type="button"
            onClick={() => setShowOnboarding(false)}
            className="shrink-0 font-bold text-sky-700 hover:underline"
          >
            بستن
          </button>
        </div>
      )}

      {exportError && (
        <div className="no-print rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{exportError}</div>
      )}
      {statusNotice && (
        <div className="no-print flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-900">
          <span>{statusNotice}</span>
          <button type="button" onClick={() => setStatusNotice(null)} className="font-bold text-emerald-700 hover:underline">
            بستن
          </button>
        </div>
      )}

      {outlineOpen && (
        <div className="no-print grid gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 sm:grid-cols-2">
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold text-slate-900">درخت ساختار فصول (برای رفتن به فصل کلیک کنید):</h3>
            <div className="max-h-40 space-y-1 overflow-y-auto text-xs">
              {outline.toc.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setEditMode('chapters');
                    const ch = chapters[item.chapterIndex - 1];
                    if (ch) setActiveChapterId(ch.id);
                  }}
                  className={`block w-full text-right hover:text-sky-700 ${
                    item.level === 1 ? 'font-bold text-slate-900' : item.level === 2 ? 'pr-4 text-slate-700' : 'pr-8 text-slate-500'
                  }`}
                >
                  {item.level === 1 ? `فصل ${item.chapterIndex}: ` : '• '}
                  {item.title}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold text-slate-900">چک‌لیست کیفیت پیش از تحویل به دانشگاه:</h3>
            <ul className="space-y-1.5 text-xs">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className={`h-4 w-4 ${stats.abstractWords <= 300 ? 'text-emerald-600' : 'text-amber-500'}`} />
                <span>
                  طول چکیده فارسی: <strong>{stats.abstractWords}</strong> از حداکثر ۳۰۰ واژه
                </span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className={`h-4 w-4 ${stats.emptyChapters === 0 ? 'text-emerald-600' : 'text-amber-500'}`} />
                <span>
                  {stats.emptyChapters === 0
                    ? 'همهٔ فصل‌ها دارای محتوای پژوهشی هستند'
                    : `${stats.emptyChapters} فصل هنوز محتوای بسیار کوتاه دارد`}
                </span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className={`h-4 w-4 ${(form.customReferences?.length ?? 0) > 0 ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>تعداد منابع ثبت‌شدهٔ دانشجو: {form.customReferences?.length ?? 0} مورد</span>
              </li>
            </ul>
          </div>
        </div>
      )}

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

      <div className="print-grid-parent grid gap-5 lg:grid-cols-12">
        {/* Editor Column */}
        {!fullPreview && (
          <div className={`no-print lg:col-span-6 space-y-3 ${mobileView === 'preview' ? 'hidden lg:block' : ''}`}>
            {/* Chapter / Appendix Navigation Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setEditMode('chapters')}
                    className={`rounded-md px-3 py-1 font-bold ${editMode === 'chapters' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                  >
                    فصل‌ها ({chapters.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMode('appendices')}
                    className={`rounded-md px-3 py-1 font-bold ${editMode === 'appendices' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                  >
                    پیوست‌ها ({appendices.length})
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePersianFix}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                    title="اصلاح خودکار نیم‌فاصله‌ها و علائم نگارشی فارسی"
                  >
                    <Wand2 className="h-3.5 w-3.5 text-teal-700" />
                    <span>ویراستاری فارسی</span>
                  </button>
                  <button
                    type="button"
                    disabled={!currentChapter || !(undoStack[currentChapter.id]?.length)}
                    onClick={handleUndo}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    title="بازگشت آخرین تغییر (Ctrl+Z)"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFindOpen((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    title="جستجو و جایگزینی"
                  >
                    <Search className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {findOpen && currentChapter && (
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-50 p-2 text-xs">
                  <input
                    type="text"
                    value={findQuery}
                    onChange={(e) => setFindQuery(e.target.value)}
                    placeholder="عبارت جستجو..."
                    className="flex-1 min-w-[110px] rounded-lg border border-slate-300 bg-white px-2.5 py-1"
                  />
                  <input
                    type="text"
                    value={replaceQuery}
                    onChange={(e) => setReplaceQuery(e.target.value)}
                    placeholder="جایگزینی با..."
                    className="flex-1 min-w-[110px] rounded-lg border border-slate-300 bg-white px-2.5 py-1"
                  />
                  <button
                    type="button"
                    disabled={!findQuery}
                    onClick={() => {
                      if (!findQuery) return;
                      updateChapter(currentChapter.id, {
                        body: currentChapter.body.split(findQuery).join(replaceQuery),
                      });
                    }}
                    className="rounded-lg bg-slate-900 px-2.5 py-1 font-bold text-white disabled:opacity-40"
                  >
                    جایگزینی همه
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                {activeList.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => (editMode === 'chapters' ? setActiveChapterId(ch.id) : setActiveAppendixId(ch.id))}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      currentChapter?.id === ch.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {editMode === 'chapters' ? `فصل ${idx + 1}` : `پیوست ${idx + 1}`}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={addChapter}
                  className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{editMode === 'chapters' ? 'فصل جدید' : 'پیوست جدید'}</span>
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
                      title="انتقال به قبل"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveChapter(currentChapter.id, 1)}
                      className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                      title="انتقال به بعد"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    {activeList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeChapter(currentChapter.id)}
                        className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                        title="حذف"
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

            {/* Grouped Clean Writing Toolbar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-2.5">
                {/* Text Structure Group */}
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
                  className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
                >
                  زیربخش
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelectionWith('**', '**', 'متن پررنگ')}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-800 hover:bg-slate-200"
                  title="پررنگ (Ctrl+B)"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelectionWith('*', '*', 'متن مورب')}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-800 hover:bg-slate-200"
                  title="مورب (Ctrl+I)"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor('- مورد اول\n- مورد دوم', 'block')}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-800 hover:bg-slate-200"
                  title="لیست نقطه‌ای"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor('1. گام اول\n2. گام دوم', 'block')}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-800 hover:bg-slate-200"
                  title="لیست شماره‌دار"
                >
                  <ListOrdered className="h-3.5 w-3.5" />
                </button>
                <span className="mx-0.5 h-5 w-px bg-slate-200" />
                <button
                  type="button"
                  onClick={() => wrapSelectionWith(':::align right\n', '\n:::', 'متن راست‌چین')}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-800 hover:bg-slate-200"
                  title="راست‌چین"
                >
                  <AlignRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelectionWith(':::align center\n', '\n:::', 'متن وسط‌چین')}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-800 hover:bg-slate-200"
                  title="وسط‌چین"
                >
                  <AlignCenter className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelectionWith(':::align left\n', '\n:::', 'متن چپ‌چین')}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-800 hover:bg-slate-200"
                  title="چپ‌چین"
                >
                  <AlignLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelectionWith(':::align justify\n', '\n:::', 'متن هم‌تراز')}
                  className="rounded-lg bg-slate-100 p-1.5 text-slate-800 hover:bg-slate-200"
                  title="تراز دوطرفه (Justify)"
                >
                  <AlignJustify className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelectionWith(':::ltr\n', '\n:::', 'English LTR paragraph')}
                  className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-mono font-bold text-slate-800 hover:bg-slate-200"
                  title="بلوک چپ‌به‌راست (انگلیسی / کد)"
                >
                  LTR
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor(':::pagebreak', 'block')}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                  title="درج شکست صفحه A4 (شروع جدول یا شکل از صفحه جدید)"
                >
                  <SeparatorHorizontal className="h-3.5 w-3.5" />
                  <span>صفحه‌شکن</span>
                </button>

                <span className="mx-0.5 h-5 w-px bg-slate-200" />

                {/* Core Academic Insert Group */}
                <button
                  type="button"
                  onClick={() => setFootnoteOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
                >
                  <MessageSquareQuote className="h-3.5 w-3.5 text-cyan-700" />
                  <span>پانویس</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMathOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
                >
                  <Sigma className="h-3.5 w-3.5 text-sky-700" />
                  <span>فرمول</span>
                </button>
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-emerald-700" />
                  <span>تصویر</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-amber-700" />
                  <span>نمودار</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTableOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
                >
                  <Table2 className="h-3.5 w-3.5 text-violet-700" />
                  <span>جدول</span>
                </button>

                {/* Grouped Advanced Academic Menu */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMoreMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    <span>ابزارهای تخصصی</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {moreMenuOpen && (
                    <div className="absolute left-0 top-full z-30 mt-1.5 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl text-xs space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          setCiteOpen(true);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <BookMarked className="h-3.5 w-3.5 text-rose-600" />
                        <span>منبع و واژه‌نامه (@cite / @gls)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          setCrossRefOpen(true);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Link2 className="h-3.5 w-3.5 text-indigo-600" />
                        <span>ارجاع متقابل (شکل، جدول، معادله)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          setCalloutOpen(true);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                        <span>قضیه / تعریف / لم / مثال</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          setAcademicOpen(true);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Layers className="h-3.5 w-3.5 text-amber-600" />
                        <span>شعر / الگوریتم / چندتصویری / قانون</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          setTemplatesOpen(true);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <BookOpenCheck className="h-3.5 w-3.5 text-sky-600" />
                        <span>الگوهای آماده بر اساس رشته</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          setMediaOpen(true);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <FolderOpen className="h-3.5 w-3.5 text-emerald-600" />
                        <span>گالری تصاویر ({form.mediaAssets?.length ?? 0})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          insertAtCursor('> متن نقل‌قول علمی', 'block');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Quote className="h-3.5 w-3.5 text-slate-600" />
                        <span>نقل‌قول علمی</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          insertAtCursor('```python\ndef solve(x):\n    return x * 2\n```', 'block');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Code2 className="h-3.5 w-3.5 text-slate-600" />
                        <span>کد / شبه‌کد</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreMenuOpen(false);
                          wrapSelectionWith('$', '$', 'x^2 + y^2');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Sigma className="h-3.5 w-3.5 text-slate-600" />
                        <span>فرمول درون‌خطی ($x$)</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <textarea
                ref={textareaRef}
                rows={20}
                dir={form.mainLanguage === 'en' ? 'ltr' : 'rtl'}
                value={currentChapter?.body ?? ''}
                onChange={(e) => currentChapter && updateChapter(currentChapter.id, { body: e.target.value })}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
                    e.preventDefault();
                    wrapSelectionWith('**', '**', 'متن پررنگ');
                  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
                    e.preventDefault();
                    wrapSelectionWith('*', '*', 'متن مورب');
                  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
                    if (currentChapter && undoStack[currentChapter.id]?.length) {
                      e.preventDefault();
                      handleUndo();
                    }
                  }
                }}
                placeholder="متن خود را اینجا بنویسید یا از نوار ابزار بالای کادر استفاده کنید..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/40 p-4 text-sm leading-8 focus:border-slate-900 focus:bg-white focus:outline-none"
              />

              {/* Scrivener-style Research Notes per chapter (never exported to final thesis) */}
              <div className="border-t border-slate-100 pt-2">
                <button
                  type="button"
                  onClick={() => setNotesOpen((v) => !v)}
                  className="text-[11px] font-bold text-slate-600 hover:text-indigo-700"
                  title="فیش‌برداری و یادداشت‌های موقت این فصل (در خروجی نهایی چاپ نمی‌شود)"
                >
                  {notesOpen ? '▼ بستن یادداشت‌ها و فیش‌های فصل' : '◀ یادداشت‌ها و فیش‌های پژوهشی این فصل (چاپ نمی‌شود)'}
                  {currentChapter?.notes?.trim() ? ' • (دارای یادداشت)' : ''}
                </button>
                {notesOpen && (
                  <textarea
                    rows={3}
                    value={currentChapter?.notes ?? ''}
                    onChange={(e) => currentChapter && updateChapter(currentChapter.id, { notes: e.target.value })}
                    placeholder="فیش‌ها، نقل‌قول‌های خام یا کارهای باقی‌ماندهٔ این فصل را اینجا بنویسید (در Word/PDF/LaTeX چاپ نمی‌شود)..."
                    className="mt-2 w-full rounded-xl border border-amber-200 bg-amber-50/40 p-3 text-xs leading-6 text-slate-800 focus:border-amber-400 focus:outline-none"
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Live Preview Column (Also Printable Area) */}
        <div
          className={`${fullPreview ? 'lg:col-span-12' : 'lg:col-span-6'} ${mobileView === 'edit' && !fullPreview ? 'hidden lg:block' : ''} lg:max-h-[82vh] lg:overflow-y-auto print-document-root`}
        >
          <ThesisDocumentView
            form={form}
            fontLoaded={fontsLoaded}
            editable={true}
            onUpdateChapterBody={(chId, nextBody) => updateChapter(chId, { body: nextBody })}
            onUpdateFormField={onChange}
          />
        </div>
      </div>

      {/* Modals */}
      <AiAssistantModal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        form={form}
        activeChapterTitle={currentChapter?.titleFa || 'فصل'}
        activeChapterBody={currentChapter?.body || ''}
        onInsertIntoChapter={(txt) => insertAtCursor(txt, 'block')}
        onReplaceChapter={(txt) => currentChapter && updateChapter(currentChapter.id, { body: txt })}
      />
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
        glossaryTerms={form.glossaryTerms ?? []}
        citationStyle={form.citationStyle}
        onChangeCitationStyle={(st) => onChange('citationStyle', st)}
        onAddReference={(ref) => onChange('customReferences', [...(form.customReferences ?? []), ref])}
        onImportBatchReferences={(refs) => {
          const existingKeys = new Set((form.customReferences ?? []).map((r) => r.key));
          const merged = [...(form.customReferences ?? []), ...refs.filter((r) => !existingKeys.has(r.key))];
          onChange('customReferences', merged);
        }}
        onAddGlossaryTerm={(term) =>
          onChange('glossaryTerms', [...(form.glossaryTerms ?? []).filter((g) => g.key !== term.key), term])
        }
        onInsertCite={(key) => insertAtCursor(`@cite[${key}]`, 'inline')}
        onInsertGlossary={(term) => insertAtCursor(`@gls[${term}]`, 'inline')}
      />
      <AcademicHubModal
        open={hubOpen}
        onClose={() => setHubOpen(false)}
        form={form}
        chapters={chapters}
        onUpdateSymbols={(items) => onChange('symbolAbbreviations', items)}
        onUpdateReviewComments={(comments) => onChange('reviewComments', comments)}
        onCleanAllChaptersForIrandoc={() => {
          onChange(
            'chapterDrafts',
            chapters.map((ch) => ({ ...ch, body: cleanIrandocHiddenChars(ch.body) })),
          );
          if (form.abstractFa) onChange('abstractFa', cleanIrandocHiddenChars(form.abstractFa));
          setStatusNotice('پاک‌سازی کاراکترهای مخفی و عربی برای سامانه همانندجو انجام شد.');
        }}
        onDownloadIrandocDocx={async () => {
          try {
            const assets = await loadBrowserAssets(form.fontProfile);
            const blob = await createThesisDocxBlob(form, assets, { irandocClean: true });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `irandoc-clean-${form.degree}.docx`;
            a.click();
            URL.revokeObjectURL(url);
          } catch (err) {
            setExportError(err instanceof Error ? err.message : 'خطا در ساخت فایل ورد ایرانداک');
          }
        }}
      />
      <CalloutModal
        open={calloutOpen}
        onClose={() => setCalloutOpen(false)}
        onInsertCallout={(kind, title, body) =>
          insertAtCursor(`:::${kind}${title ? ` ${title}` : ''}\n${body}\n:::`, 'block')
        }
      />
      <CrossRefModal
        open={crossRefOpen}
        onClose={() => setCrossRefOpen(false)}
        targets={crossRefTargets}
        onInsertRef={(targetKey) => insertAtCursor(`@ref[${targetKey}]`, 'inline')}
      />
      <MediaManagerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        mediaAssets={form.mediaAssets ?? []}
        onInsertMedia={(asset) => insertAtCursor(`![${asset.filename.replace(/\.[^.]+$/, '')}](media:${asset.id})`, 'block')}
        onDeleteMedia={(id) =>
          onChange('mediaAssets', (form.mediaAssets ?? []).filter((m) => m.id !== id))
        }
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
      <TemplateBankModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onInsertSnippet={(snippet) => insertAtCursor(snippet, 'block')}
      />
      <AcademicBlocksModal
        open={academicOpen}
        onClose={() => setAcademicOpen(false)}
        mediaAssets={form.mediaAssets ?? []}
        onInsertBlock={(snippet) => insertAtCursor(snippet, 'block')}
      />
      {pdfImportOpen && (
        <Suspense fallback={null}>
          <PdfImportModal
            open={pdfImportOpen}
            onClose={() => setPdfImportOpen(false)}
            onInsertIntoCurrent={(txt) => insertAtCursor(txt, 'block')}
            onAddMediaAssets={(assets) =>
              onChange('mediaAssets', [...(form.mediaAssets ?? []), ...assets])
            }
            onCreateChapters={(newChs) => {
              onChange('chapterDrafts', [...chapters, ...newChs]);
              if (newChs[0]) {
                setEditMode('chapters');
                setActiveChapterId(newChs[0].id);
              }
              setStatusNotice(`${newChs.length} فصل جدید از فایل PDF با موفقیت به پایان‌نامه اضافه شد.`);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
