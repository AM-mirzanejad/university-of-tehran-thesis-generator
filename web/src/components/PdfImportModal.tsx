import { CheckSquare, FileText, FileUp, Loader2, Square, X } from 'lucide-react';
import { useState } from 'react';
import { persianTypographyFix, type ThesisChapterDraft, type ThesisMediaAsset } from '@generator/index';
import {
  detectSectionsFromPages,
  extractPdfPages,
  getPdfPageCount,
  type DetectedPdfSection,
} from '../utils/pdfImporter';

interface PdfImportModalProps {
  open: boolean;
  onClose: () => void;
  onInsertIntoCurrent: (text: string) => void;
  onCreateChapters: (chapters: ThesisChapterDraft[]) => void;
  onAddMediaAssets?: (assets: ThesisMediaAsset[]) => void;
}

export function PdfImportModal({
  open,
  onClose,
  onInsertIntoCurrent,
  onCreateChapters,
  onAddMediaAssets,
}: PdfImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [startPage, setStartPage] = useState<number>(1);
  const [endPage, setEndPage] = useState<number>(1);
  const [autoFixPersian, setAutoFixPersian] = useState<boolean>(true);
  const [joinParagraphLines, setJoinParagraphLines] = useState<boolean>(true);
  const [extractMediaAndTables, setExtractMediaAndTables] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ current: number; total: number }>({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  const [sections, setSections] = useState<DetectedPdfSection[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [previewSectionId, setPreviewSectionId] = useState<string | null>(null);

  if (!open) return null;

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    setError(null);
    setSections([]);
    setSelectedIds(new Set());
    setFile(picked);
    try {
      const count = await getPdfPageCount(picked);
      setTotalPages(count);
      setStartPage(1);
      setEndPage(count);
    } catch {
      setError('فایل PDF قابل خواندن نیست یا رمزگذاری شده است.');
      setFile(null);
    }
  };

  const handleExtract = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setProgress({ current: 0, total: Math.max(1, endPage - startPage + 1) });
    try {
      const pages = await extractPdfPages(
        file,
        startPage,
        endPage,
        (current, total) => {
          setProgress({ current, total });
        },
        { joinParagraphLines, cleanPersianArtifacts: autoFixPersian, extractMediaAndTables },
      );
      const detected = detectSectionsFromPages(pages).map((sec) => ({
        ...sec,
        body: autoFixPersian ? persianTypographyFix(sec.body, false) : sec.body,
      }));
      if (detected.length === 0) {
        setError(
          'متن قابل استخراجی در این صفحات پیدا نشد (اگر فایل PDF اسکن‌شده/تصویری است، ابتدا باید OCR شود).',
        );
      } else {
        setSections(detected);
        setSelectedIds(new Set(detected.map((s) => s.id)));
        setPreviewSectionId(detected[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در استخراج متن از PDF');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedSections = sections.filter((s) => selectedIds.has(s.id));
  const previewSection = sections.find((s) => s.id === previewSectionId) ?? sections[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <FileText className="h-4 w-4 text-sky-300" />
            <span>استخراج و پردازش پایان‌نامه یا مقاله از PDF (کل سند یا بخش‌های انتخابی)</span>
          </span>
          <button type="button" aria-label="بستن" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800">
                <FileUp className="h-4 w-4" />
                <span>{file ? 'تغییر فایل PDF' : 'انتخاب فایل PDF پایان‌نامه / مقاله'}</span>
                <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={handleFilePick} />
              </label>
              {file && (
                <span className="text-xs font-semibold text-slate-700">
                  {file.name} — <strong>{totalPages} صفحه</strong>
                </span>
              )}
            </div>

            {file && totalPages > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                <div className="flex items-center gap-1.5">
                  <label className="font-semibold text-slate-700">از صفحه:</label>
                  <input
                    type="number"
                    min={1}
                    max={totalPages}
                    value={startPage}
                    onChange={(e) => setStartPage(Math.max(1, Number(e.target.value) || 1))}
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <label className="font-semibold text-slate-700">تا صفحه:</label>
                  <input
                    type="number"
                    min={startPage}
                    max={totalPages}
                    value={endPage}
                    onChange={(e) => setEndPage(Math.min(totalPages, Math.max(startPage, Number(e.target.value) || totalPages)))}
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center"
                  />
                </div>
                <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={joinParagraphLines}
                    onChange={(e) => setJoinParagraphLines(e.target.checked)}
                    className="rounded"
                  />
                  <span>اتصال هوشمند خطوط پاراگراف (حذف Enterهای اضافه)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoFixPersian}
                    onChange={(e) => setAutoFixPersian(e.target.checked)}
                    className="rounded"
                  />
                  <span>اصلاح نیم‌فاصله و حروف PDF فارسی</span>
                </label>
                <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extractMediaAndTables}
                    onChange={(e) => setExtractMediaAndTables(e.target.checked)}
                    className="rounded"
                  />
                  <span>استخراج تصویر، نمودار و جدول‌ها</span>
                </label>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleExtract}
                  className="mr-auto inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 font-bold text-white hover:bg-sky-700 disabled:opacity-60"
                >
                  {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {loading
                      ? `در حال پردازش (${progress.current}/${progress.total})...`
                      : 'پردازش و تفکیک بخش‌های PDF'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</div>}

          {sections.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900">
                  {sections.length} بخش شناسایی شد ({selectedSections.length} مورد انتخاب‌شده):
                </span>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set(sections.map((s) => s.id)))}
                    className="font-bold text-sky-700 hover:underline"
                  >
                    انتخاب همه
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="font-bold text-slate-500 hover:underline"
                  >
                    لغو انتخاب
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5 max-h-60 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2">
                  {sections.map((sec) => {
                    const checked = selectedIds.has(sec.id);
                    return (
                      <div
                        key={sec.id}
                        className={`flex items-center gap-2 rounded-lg p-2 text-xs transition ${
                          previewSectionId === sec.id ? 'bg-sky-50 border border-sky-200' : 'hover:bg-slate-50'
                        }`}
                      >
                        <button type="button" onClick={() => toggleSelect(sec.id)} className="shrink-0 text-sky-700">
                          {checked ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4 text-slate-400" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewSectionId(sec.id)}
                          className="flex-1 text-right min-w-0"
                        >
                          <span className="block truncate font-bold text-slate-900">{sec.title}</span>
                          <span className="block text-[10px] text-slate-500">
                            صفحه {sec.startPage} تا {sec.endPage} • {sec.wordCount} واژه
                            {sec.mediaAssets.length > 0 ? ` • ${sec.mediaAssets.length} تصویر/نمودار` : ''}
                            {sec.tableCount > 0 ? ` • ${sec.tableCount} جدول` : ''}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="sm:col-span-7 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="mb-1.5 text-[11px] font-bold text-slate-500">
                    پیش‌نمایش متن «{previewSection?.title}»:
                  </p>
                  <pre className="max-h-52 overflow-y-auto whitespace-pre-wrap text-xs leading-6 text-slate-800">
                    {previewSection?.body.slice(0, 2500)}
                  </pre>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={selectedSections.length === 0}
                  onClick={() => {
                    const mediaToAdd = selectedSections.flatMap((s) => s.mediaAssets);
                    if (mediaToAdd.length > 0) onAddMediaAssets?.(mediaToAdd);
                    const combined = selectedSections
                      .map((s) => `## ${s.title}\n\n${s.body}`)
                      .join('\n\n');
                    onInsertIntoCurrent(combined);
                    onClose();
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                >
                  درج انتخاب‌شده‌ها در فصل جاری
                </button>
                <button
                  type="button"
                  disabled={selectedSections.length === 0}
                  onClick={() => {
                    const mediaToAdd = selectedSections.flatMap((s) => s.mediaAssets);
                    if (mediaToAdd.length > 0) onAddMediaAssets?.(mediaToAdd);
                    const newChapters: ThesisChapterDraft[] = selectedSections.map((s, idx) => ({
                      id: `pdf_${Date.now().toString(36)}_${idx}`,
                      titleFa: s.title,
                      titleEn: s.title,
                      body: s.body,
                    }));
                    onCreateChapters(newChapters);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  ایجاد فصل‌های مجزا از بخش‌های انتخاب‌شده ({selectedSections.length})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
