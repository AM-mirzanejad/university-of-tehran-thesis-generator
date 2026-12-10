import katex from 'katex';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Check,
  Copy,
  Italic,
  Plus,
  SeparatorHorizontal,
  Sigma,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  extractCrossReferenceTargets,
  extractDocumentOutline,
  formatInlineCitation,
  formatReferenceEntry,
  getDegreeProfile,
  getFacultyProfile,
  parseChapterBody,
  parseInlineTokens,
  resolveAppendixDrafts,
  resolveChapterDrafts,
  serializeChapterBlocks,
  type BlockAlign,
  type BlockDir,
  type CalloutKind,
  type ChapterBlock,
  type CitationStyleId,
  type CrossReferenceTarget,
  type CustomReferenceItem,
  type ThesisFormInput,
} from '@generator/index';

interface ThesisDocumentViewProps {
  form: ThesisFormInput;
  fontLoaded?: boolean;
  editable?: boolean;
  onUpdateChapterBody?: (chapterId: string, nextBody: string) => void;
  onUpdateFormField?: <K extends keyof ThesisFormInput>(key: K, value: ThesisFormInput[K]) => void;
}

type EditingTarget =
  | {
      kind: 'block';
      chapterId: string;
      blockIndex: number;
      text: string;
      align?: BlockAlign;
      dir?: BlockDir;
      tableCaption?: string;
      tableRows?: string[][];
    }
  | {
      kind: 'meta';
      field:
        | 'titleFa'
        | 'abstractFa'
        | 'abstractEn'
        | 'acknowledgementFa'
        | 'dedicationFa'
        | 'firstSupervisorFa'
        | 'defenseDateFa';
      value: string;
    };

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function calloutHeading(kind: CalloutKind, isEn: boolean): string {
  const map: Record<CalloutKind, [string, string]> = {
    theorem: ['قضیه', 'Theorem'],
    definition: ['تعریف', 'Definition'],
    lemma: ['لم', 'Lemma'],
    example: ['مثال', 'Example'],
    remark: ['ملاحظه', 'Remark'],
  };
  return isEn ? map[kind][1] : map[kind][0];
}

function renderInlineText(
  text: string,
  footnotesBucket: string[],
  crossRefs: Record<string, CrossReferenceTarget>,
  citationStyle?: CitationStyleId,
  references?: CustomReferenceItem[],
): string {
  return parseInlineTokens(text)
    .map((tok) => {
      if (tok.type === 'text') return escapeHtml(tok.value);
      if (tok.type === 'bold') return `<strong>${escapeHtml(tok.value)}</strong>`;
      if (tok.type === 'italic') return `<em>${escapeHtml(tok.value)}</em>`;
      if (tok.type === 'cite') {
        const citeLabel = formatInlineCitation(tok.key, citationStyle, references);
        return `<span class="text-sky-700 font-semibold">${escapeHtml(citeLabel)}</span>`;
      }
      if (tok.type === 'gls') return `<span class="underline decoration-dotted">${escapeHtml(tok.key)}</span>`;
      if (tok.type === 'ref') {
        const label = crossRefs[tok.target]?.label ?? tok.target;
        return `<span class="font-bold text-indigo-700">${escapeHtml(label)}</span>`;
      }
      if (tok.type === 'fn') {
        footnotesBucket.push(tok.text);
        const num = footnotesBucket.length;
        return `<sup class="text-sky-700 font-bold px-0.5">[${num}]</sup>`;
      }
      if (tok.type === 'math') {
        try {
          return `<span dir="ltr" class="inline-block px-0.5">${katex.renderToString(tok.tex, {
            displayMode: false,
            throwOnError: false,
          })}</span>`;
        } catch {
          return escapeHtml(tok.tex);
        }
      }
      return '';
    })
    .join('');
}

const A4_PAGE_CONTENT_HEIGHT_PX = 940;

function A4ChapterSection({
  dir,
  showGuides,
  label,
  children,
}: {
  dir: 'ltr' | 'rtl';
  showGuides: boolean;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setHeight(el.scrollHeight);
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [children]);

  const pageCount = Math.max(1, Math.ceil(height / A4_PAGE_CONTENT_HEIGHT_PX));
  const markers: number[] = [];
  if (showGuides && height > A4_PAGE_CONTENT_HEIGHT_PX + 60) {
    for (let p = 1; p * A4_PAGE_CONTENT_HEIGHT_PX < height - 40; p++) {
      markers.push(p);
    }
  }

  return (
    <section
      ref={ref}
      dir={dir}
      className="print-page-break relative rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-4"
    >
      {showGuides && (
        <div className="no-print mb-2 flex items-center justify-between text-[10px] font-bold text-slate-400">
          <span>شروع صفحه جدید A4 — {label}</span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-600">
            تخمین طول: {pageCount} صفحه A4
          </span>
        </div>
      )}
      {markers.map((p) => (
        <div
          key={p}
          style={{ top: `${p * A4_PAGE_CONTENT_HEIGHT_PX}px` }}
          className="no-print pointer-events-none absolute inset-x-0 z-10 flex items-center border-t-2 border-dashed border-amber-400/90"
        >
          <span className="mx-auto -translate-y-1/2 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-800 shadow-xs">
            پایان صفحه A4 شماره {p} — ادامه در صفحه بعد
          </span>
        </div>
      ))}
      {children}
    </section>
  );
}

export function ThesisDocumentView({
  form,
  fontLoaded,
  editable = false,
  onUpdateChapterBody,
  onUpdateFormField,
}: ThesisDocumentViewProps) {
  const [editing, setEditing] = useState<EditingTarget | null>(null);
  const [showA4Guides, setShowA4Guides] = useState(true);
  const degree = getDegreeProfile(form.degree);
  const faculty = form.facultyId === 'custom' ? null : getFacultyProfile(form.facultyId);
  const facultyFa = (form.customFacultyFa || faculty?.displayNameFa || 'دانشکده مربوطه').trim();
  const facultyEn = (form.customFacultyEn || faculty?.nameEn || 'Faculty').trim();
  const projectLabel = (form.thesisTypeFa || degree.projectLabelFa).trim();
  const fullNameFa = [form.firstNameFa, form.lastNameFa].filter(Boolean).join(' ') || 'نام و نام خانوادگی دانشجو';
  const fullNameEn = [form.firstNameEn, form.lastNameEn].filter(Boolean).join(' ') || 'Student Name';
  const chapters = useMemo(() => resolveChapterDrafts(form), [form]);
  const appendices = useMemo(() => resolveAppendixDrafts(form), [form]);
  const outline = useMemo(() => extractDocumentOutline(chapters, form.mainLanguage), [chapters, form.mainLanguage]);
  const crossRefs = useMemo(
    () => extractCrossReferenceTargets(chapters, form.mainLanguage),
    [chapters, form.mainLanguage],
  );
  const mediaById = useMemo(
    () => new Map((form.mediaAssets ?? []).map((m) => [m.id, m])),
    [form.mediaAssets],
  );

  const docFont = fontLoaded
    ? form.fontProfile === 'irfonts'
      ? '"ThesisIRLotus", "Vazirmatn", serif'
      : '"ThesisXBNiloofar", "Vazirmatn", serif'
    : '"Vazirmatn", serif';

  const isEnMain = form.mainLanguage === 'en';

  const commitBlockEdit = (
    chapterId: string,
    blocks: ChapterBlock[],
    blockIndex: number,
    target: Extract<EditingTarget, { kind: 'block' }>,
  ) => {
    if (!onUpdateChapterBody) return;
    const next = blocks.map((b, idx) => {
      if (idx !== blockIndex) return b;
      if (b.type === 'paragraph') {
        return { ...b, text: target.text.trim(), align: target.align, dir: target.dir };
      }
      if (b.type === 'heading2' || b.type === 'heading3' || b.type === 'quote') {
        return { ...b, text: target.text.trim() };
      }
      if (b.type === 'callout' || b.type === 'source') {
        return { ...b, body: target.text.trim() };
      }
      if (b.type === 'math') {
        return { ...b, tex: target.text.trim() };
      }
      if (b.type === 'code') {
        return { ...b, code: target.text };
      }
      if (b.type === 'list' || b.type === 'orderedList') {
        const items = target.text
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        return { ...b, items: items.length > 0 ? items : b.items };
      }
      if (b.type === 'table' && target.tableRows) {
        return {
          ...b,
          caption: (target.tableCaption ?? b.caption).trim() || b.caption,
          rows: target.tableRows,
        };
      }
      return b;
    });
    onUpdateChapterBody(chapterId, serializeChapterBlocks(next));
    setEditing(null);
  };

  const duplicateBlock = (chapterId: string, blocks: ChapterBlock[], blockIndex: number) => {
    if (!onUpdateChapterBody) return;
    const copy = [...blocks];
    copy.splice(blockIndex + 1, 0, blocks[blockIndex]);
    onUpdateChapterBody(chapterId, serializeChapterBlocks(copy));
    setEditing(null);
  };

  const insertBlockBelow = (chapterId: string, blocks: ChapterBlock[], blockIndex: number, newBlk: ChapterBlock) => {
    if (!onUpdateChapterBody) return;
    const copy = [...blocks];
    copy.splice(blockIndex + 1, 0, newBlk);
    onUpdateChapterBody(chapterId, serializeChapterBlocks(copy));
    if (newBlk.type === 'paragraph' || newBlk.type === 'heading2') {
      setEditing({
        kind: 'block',
        chapterId,
        blockIndex: blockIndex + 1,
        text: newBlk.text,
      });
    } else {
      setEditing(null);
    }
  };

  const moveBlock = (chapterId: string, blocks: ChapterBlock[], blockIndex: number, delta: -1 | 1) => {
    if (!onUpdateChapterBody) return;
    const targetIdx = blockIndex + delta;
    if (targetIdx < 0 || targetIdx >= blocks.length) return;
    const copy = [...blocks];
    const [moved] = copy.splice(blockIndex, 1);
    copy.splice(targetIdx, 0, moved);
    onUpdateChapterBody(chapterId, serializeChapterBlocks(copy));
    setEditing(null);
  };

  const deleteBlock = (chapterId: string, blocks: ChapterBlock[], blockIndex: number) => {
    if (!onUpdateChapterBody) return;
    const copy = blocks.filter((_, idx) => idx !== blockIndex);
    onUpdateChapterBody(chapterId, serializeChapterBlocks(copy));
    setEditing(null);
  };

  const insertParagraphBelow = (chapterId: string, blocks: ChapterBlock[], blockIndex: number) => {
    if (!onUpdateChapterBody) return;
    const newPara: ChapterBlock = { type: 'paragraph', text: 'بند جدید — برای ویرایش روی این متن کلیک کنید.' };
    const copy = [...blocks];
    copy.splice(blockIndex + 1, 0, newPara);
    onUpdateChapterBody(chapterId, serializeChapterBlocks(copy));
    setEditing({
      kind: 'block',
      chapterId,
      blockIndex: blockIndex + 1,
      text: newPara.text,
    });
  };

  return (
    <div
      className="print-document-root mx-auto max-w-3xl space-y-6 text-slate-900"
      style={{ fontFamily: docFont }}
    >
      {editable && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs text-sky-900">
          <span>
            <strong>ویرایش مستقیم در پیش‌نمایش فعال است:</strong> روی عنوان یا هر بند کلیک کنید تا مستقیماً ویرایش/تراز شود.
          </span>
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-bold text-amber-900">
            <input
              type="checkbox"
              checked={showA4Guides}
              onChange={(e) => setShowA4Guides(e.target.checked)}
              className="rounded"
            />
            <span>خط‌کش صفحات A4</span>
          </label>
        </div>
      )}
      {/* 1. Cover / Title Page */}
      <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs text-center space-y-6">
        <img src="./assets/img/logo.png" alt="آرم دانشگاه تهران" className="mx-auto h-20 w-auto object-contain" />
        <div className="space-y-1">
          <div className="text-base font-bold">دانشگاه تهران</div>
          {form.collegeFa && <div className="text-sm font-semibold text-slate-700">{form.collegeFa}</div>}
          <div className="text-base font-bold">{facultyFa}</div>
          {form.departmentFa && <div className="text-sm text-slate-600">{form.departmentFa}</div>}
        </div>

        <div className="text-sm font-bold text-slate-800">
          {form.degree === 'bsc'
            ? `${projectLabel}ٔ ${degree.labelFa} در رشتهٔ ${form.subjectFa || '---'}${form.fieldFa ? ` گرایش ${form.fieldFa}` : ''}`
            : `${projectLabel} برای دریافت درجهٔ ${degree.labelFa} در رشتهٔ ${form.subjectFa || '---'}${form.fieldFa ? ` گرایش ${form.fieldFa}` : ''}`}
        </div>

        {editable && editing?.kind === 'meta' && editing.field === 'titleFa' ? (
          <div className="no-print mx-auto max-w-xl space-y-2 rounded-xl border border-sky-300 bg-sky-50/70 p-3">
            <input
              type="text"
              autoFocus
              value={editing.value}
              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-lg font-bold"
            />
            <div className="flex justify-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  onUpdateFormField?.('titleFa', editing.value);
                  setEditing(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 font-bold text-white"
              >
                <Check className="h-3.5 w-3.5" /> ذخیره عنوان
              </button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-slate-300 bg-white px-3 py-1">
                لغو
              </button>
            </div>
          </div>
        ) : (
          <h1
            onClick={() => editable && onUpdateFormField && setEditing({ kind: 'meta', field: 'titleFa', value: form.titleFa })}
            title={editable ? 'کلیک برای ویرایش مستقیم عنوان' : undefined}
            className={`py-4 text-2xl font-extrabold leading-relaxed text-slate-950 ${editable && onUpdateFormField ? 'cursor-text rounded-xl hover:bg-sky-50/60 hover:ring-1 hover:ring-sky-300' : ''}`}
          >
            {form.titleFa || 'عنوان پایان‌نامه / رساله'}
          </h1>
        )}

        <div className="space-y-1">
          <p className="text-xs text-slate-500">نگارنده</p>
          <p className="text-base font-bold">{fullNameFa}</p>
          {form.studentId && <p className="text-xs text-slate-600">شماره دانشجویی: {form.studentId}</p>}
        </div>

        <div className="space-y-2 text-sm">
          <div>
            <p className="text-xs text-slate-500">{form.secondSupervisorFa ? 'اساتید راهنما' : 'استاد راهنما'}</p>
            <p className="font-bold">{form.firstSupervisorFa || '---'}</p>
            {form.secondSupervisorFa && <p className="font-bold">{form.secondSupervisorFa}</p>}
          </div>
          {form.firstAdvisorFa && (
            <div>
              <p className="text-xs text-slate-500">استاد مشاور</p>
              <p className="font-bold">{form.firstAdvisorFa}</p>
            </div>
          )}
        </div>

        <div className="pt-4 text-sm font-bold">{form.defenseDateFa || '۱۴۰۵'}</div>
      </section>

      {/* 2. Approval & Originality */}
      <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-5">
        <h2 className="text-center text-lg font-extrabold">{degree.features.approvalTitleFa}</h2>
        <p className="text-sm leading-7 text-justify">
          {projectLabel}ٔ {degree.labelFa} {form.honorificFa} <strong>{fullNameFa}</strong> به شماره دانشجویی{' '}
          {form.studentId || '---'} در رشتهٔ {form.subjectFa} با عنوان «{form.titleFa || '---'}» توسط هیأت داوران بررسی و ارزیابی گردید.
        </p>

        <div className="border-t border-slate-200 pt-4 space-y-2">
          <h3 className="text-center text-base font-bold">تعهدنامهٔ اصالت اثر</h3>
          <p className="text-sm leading-7 text-justify">
            اینجانب {fullNameFa} گواهی و تعهد می‌دهم که مطالب مندرج در این {projectLabel}ٔ {degree.labelFa} حاصل کار پژوهشی اینجانب است و به دستاوردهای پژوهشی دیگران مطابق مقررات ارجاع داده‌ام.
          </p>
          {form.ethicsCodeFa && (
            <p className="text-xs font-bold text-slate-700">شناسهٔ کد اخلاق در پژوهش: {form.ethicsCodeFa}</p>
          )}
        </div>
      </section>

      {/* 3. Dedication, Acknowledgement, Abstract & Auto-Generated TOC / LoF / LoT */}
      {form.includeDedication && form.dedicationFa.trim() && (
        <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-3">
          <h2 className="text-base font-extrabold">تقدیم به:</h2>
          <p className="text-sm leading-7 text-left">{form.dedicationFa}</p>
        </section>
      )}

      {form.includeAcknowledgement && form.acknowledgementFa.trim() && (
        <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-3">
          <h2 className="text-center text-lg font-extrabold">قدردانی</h2>
          <p className="text-sm leading-7 text-justify">{form.acknowledgementFa}</p>
        </section>
      )}

      <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
        <div className="space-y-2">
          <h2 className="text-lg font-extrabold">{isEnMain ? 'Abstract' : 'چکیده'}</h2>
          {editable &&
          editing?.kind === 'meta' &&
          (editing.field === 'abstractFa' || editing.field === 'abstractEn') ? (
            <div className="no-print space-y-2 rounded-xl border border-sky-300 bg-sky-50/70 p-3">
              <textarea
                rows={4}
                autoFocus
                dir={editing.field === 'abstractEn' ? 'ltr' : 'rtl'}
                value={editing.value}
                onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm leading-7"
              />
              <div className="flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1"
                >
                  لغو
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateFormField?.(editing.field, editing.value);
                    setEditing(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 font-bold text-white"
                >
                  <Check className="h-3.5 w-3.5" /> ذخیره چکیده
                </button>
              </div>
            </div>
          ) : (
            <p
              onClick={() =>
                editable &&
                onUpdateFormField &&
                setEditing({
                  kind: 'meta',
                  field: isEnMain ? 'abstractEn' : 'abstractFa',
                  value: isEnMain ? form.abstractEn : form.abstractFa,
                })
              }
              title={editable ? 'کلیک برای ویرایش مستقیم چکیده' : undefined}
              className={`text-sm leading-7 text-justify ${editable && onUpdateFormField ? 'cursor-text rounded-lg p-1.5 -m-1.5 hover:bg-sky-50/60 hover:ring-1 hover:ring-sky-300' : ''}`}
            >
              {isEnMain ? form.abstractEn : form.abstractFa}
            </p>
          )}
          <p className="text-xs font-bold text-slate-700">
            {isEnMain ? `Keywords: ${form.keywordsEn}` : `واژگان کلیدی: ${form.keywordsFa}`}
          </p>
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-2">
          <h2 className="text-lg font-extrabold">{isEnMain ? 'Table of Contents' : 'فهرست مطالب (تولید خودکار)'}</h2>
          <ul className="space-y-1 text-sm">
            {outline.toc.map((item, idx) => (
              <li
                key={idx}
                className={
                  item.level === 1
                    ? 'font-bold text-slate-900 pt-1'
                    : item.level === 2
                      ? isEnMain
                        ? 'pl-5 text-slate-700'
                        : 'pr-5 text-slate-700'
                      : isEnMain
                        ? 'pl-9 text-xs text-slate-600'
                        : 'pr-9 text-xs text-slate-600'
                }
              >
                {item.level === 1 ? (isEnMain ? `Chapter ${item.chapterIndex}: ` : `فصل ${item.chapterIndex}: `) : ''}
                {item.title}
              </li>
            ))}
          </ul>
        </div>

        {outline.figures.length > 0 && (
          <div className="border-t border-slate-200 pt-4 space-y-1.5">
            <h3 className="text-base font-bold">{isEnMain ? 'List of Figures' : 'فهرست اشکال و نمودارها'}</h3>
            <ul className="space-y-1 text-xs text-slate-700">
              {outline.figures.map((f, idx) => (
                <li key={idx}>
                  {isEnMain ? `Figure ${f.number}: ` : `شکل ${f.number}: `}
                  {f.caption}
                </li>
              ))}
            </ul>
          </div>
        )}

        {outline.tables.length > 0 && (
          <div className="border-t border-slate-200 pt-4 space-y-1.5">
            <h3 className="text-base font-bold">{isEnMain ? 'List of Tables' : 'فهرست جداول'}</h3>
            <ul className="space-y-1 text-xs text-slate-700">
              {outline.tables.map((t, idx) => (
                <li key={idx}>
                  {isEnMain ? `Table ${t.number}: ` : `جدول ${t.number}: `}
                  {t.caption}
                </li>
              ))}
            </ul>
          </div>
        )}

        {(form.symbolAbbreviations?.length ?? 0) > 0 && (
          <div className="border-t border-slate-200 pt-4 space-y-2">
            <h3 className="text-base font-bold">
              {isEnMain ? 'List of Symbols and Abbreviations' : 'فهرست علائم و اختصارات'}
            </h3>
            <table className="w-full border-collapse text-xs">
              <tbody>
                <tr className="bg-slate-100 font-bold">
                  <td className="border border-slate-300 px-3 py-1.5 text-center w-32">
                    {isEnMain ? 'Symbol' : 'علامت / اختصار'}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5">
                    {isEnMain ? 'Meaning' : 'توضیح / معادل'}
                  </td>
                </tr>
                {(form.symbolAbbreviations ?? []).map((sym) => (
                  <tr key={sym.id}>
                    <td className="border border-slate-300 px-3 py-1.5 text-center font-mono font-bold" dir="ltr">
                      {sym.symbol}
                    </td>
                    <td className="border border-slate-300 px-3 py-1.5">{sym.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4. Chapters */}
      {chapters.map((ch, chIdx) => {
        const chNum = chIdx + 1;
        const chTitle = isEnMain ? ch.titleEn || ch.titleFa : ch.titleFa || ch.titleEn;
        const blocks = parseChapterBody(ch.body);
        let figNum = 0;
        let tabNum = 0;
        let eqNum = 0;
        const chapterFootnotes: string[] = [];

        return (
          <A4ChapterSection
            key={ch.id}
            dir={isEnMain ? 'ltr' : 'rtl'}
            showGuides={showA4Guides}
            label={isEnMain ? `Chapter ${chNum}` : `فصل ${chNum}`}
          >
            <h2 className="border-b border-slate-200 pb-2 text-xl font-extrabold text-slate-950">
              {isEnMain ? `Chapter ${chNum}: ${chTitle}` : `فصل ${chNum}: ${chTitle}`}
            </h2>

            {blocks.map((block, bIdx) => {
              const isEditingThisBlock =
                editable && editing?.kind === 'block' && editing.chapterId === ch.id && editing.blockIndex === bIdx;

              if (isEditingThisBlock) {
                const isPara = block.type === 'paragraph';
                const isTableEdit = block.type === 'table' && editing.tableRows;
                return (
                  <div
                    key={bIdx}
                    className="no-print my-2 rounded-xl border-2 border-sky-400 bg-sky-50/50 p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-sky-200 pb-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1">
                        {isPara && (
                          <>
                            {(
                              [
                                { id: 'right', label: 'راست‌چین', icon: AlignRight },
                                { id: 'center', label: 'وسط‌چین', icon: AlignCenter },
                                { id: 'left', label: 'چپ‌چین', icon: AlignLeft },
                                { id: 'justify', label: 'تراز دوطرفه', icon: AlignJustify },
                              ] as const
                            ).map((al) => {
                              const Icon = al.icon;
                              const active = (editing.align ?? 'justify') === al.id;
                              return (
                                <button
                                  key={al.id}
                                  type="button"
                                  onClick={() => setEditing({ ...editing, align: al.id })}
                                  className={`inline-flex items-center gap-1 rounded px-2 py-1 font-semibold ${active ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'}`}
                                  title={al.label}
                                >
                                  <Icon className="h-3 w-3" />
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() =>
                                setEditing({
                                  ...editing,
                                  dir: (editing.dir ?? (isEnMain ? 'ltr' : 'rtl')) === 'rtl' ? 'ltr' : 'rtl',
                                })
                              }
                              className="rounded border border-slate-300 bg-white px-2 py-1 font-mono font-bold text-slate-800 hover:bg-slate-100"
                              title="تغییر جهت متن RTL / LTR"
                            >
                              {(editing.dir ?? (isEnMain ? 'ltr' : 'rtl')).toUpperCase()}
                            </button>
                            <span className="mx-0.5 h-4 w-px bg-sky-200" />
                            <button
                              type="button"
                              onClick={() => setEditing({ ...editing, text: `${editing.text} **متن پررنگ**` })}
                              className="rounded bg-white p-1 text-slate-700 hover:bg-slate-100"
                              title="افزودن متن پررنگ (**...**)"
                            >
                              <Bold className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditing({ ...editing, text: `${editing.text} *متن مورب*` })}
                              className="rounded bg-white p-1 text-slate-700 hover:bg-slate-100"
                              title="افزودن متن مورب (*...*)"
                            >
                              <Italic className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditing({ ...editing, text: `${editing.text} $x^2$` })}
                              className="rounded bg-white p-1 text-slate-700 hover:bg-slate-100"
                              title="افزودن فرمول درون‌متنی"
                            >
                              <Sigma className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditing({ ...editing, text: `${editing.text}@fn[توضیح پانویس]` })}
                              className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-cyan-800 hover:bg-cyan-50"
                              title="افزودن پانویس (@fn[...])"
                            >
                              +پانویس
                            </button>
                          </>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(ch.id, blocks, bIdx, -1)}
                          disabled={bIdx === 0}
                          className="rounded bg-white p-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                          title="انتقال این بخش به بالا"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(ch.id, blocks, bIdx, 1)}
                          disabled={bIdx === blocks.length - 1}
                          className="rounded bg-white p-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                          title="انتقال این بخش به پایین"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateBlock(ch.id, blocks, bIdx)}
                          className="rounded bg-white p-1 text-slate-700 hover:bg-slate-100"
                          title="کپی / تکرار این بخش"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertParagraphBelow(ch.id, blocks, bIdx)}
                          className="inline-flex items-center gap-0.5 rounded bg-white px-2 py-1 font-semibold text-emerald-700 hover:bg-emerald-50"
                          title="افزودن بند جدید زیر این بخش"
                        >
                          <Plus className="h-3 w-3" /> بند
                        </button>
                        <button
                          type="button"
                          onClick={() => insertBlockBelow(ch.id, blocks, bIdx, { type: 'heading2', text: 'عنوان بخش جدید' })}
                          className="rounded bg-white px-1.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-50"
                          title="افزودن تیتر بخش جدید زیر این بخش"
                        >
                          +تیتر
                        </button>
                        <button
                          type="button"
                          onClick={() => insertBlockBelow(ch.id, blocks, bIdx, { type: 'pagebreak' })}
                          className="rounded bg-white p-1 text-amber-700 hover:bg-amber-50"
                          title="افزودن شکست صفحه A4 زیر این بخش"
                        >
                          <SeparatorHorizontal className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBlock(ch.id, blocks, bIdx)}
                          className="rounded bg-white p-1 text-rose-600 hover:bg-rose-50"
                          title="حذف کامل این بخش"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isTableEdit ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editing.tableCaption ?? ''}
                          onChange={(e) => setEditing({ ...editing, tableCaption: e.target.value })}
                          placeholder="عنوان جدول"
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                        <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
                          <table className="w-full border-collapse text-xs">
                            <tbody>
                              {editing.tableRows!.map((row, rIdx) => (
                                <tr key={rIdx} className={rIdx === 0 ? 'bg-slate-100' : ''}>
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="border border-slate-200 p-0.5">
                                      <input
                                        type="text"
                                        value={cell}
                                        onChange={(e) => {
                                          const nextRows = editing.tableRows!.map((r, ri) =>
                                            ri === rIdx ? r.map((c, ci) => (ci === cIdx ? e.target.value : c)) : r,
                                          );
                                          setEditing({ ...editing, tableRows: nextRows });
                                        }}
                                        className="w-full px-1.5 py-1 text-center text-xs focus:bg-sky-50 focus:outline-none"
                                      />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="flex gap-1.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                tableRows: [...editing.tableRows!, Array(editing.tableRows![0]?.length ?? 2).fill('')],
                              })
                            }
                            className="rounded bg-white px-2 py-1 font-bold text-slate-700 border border-slate-200"
                          >
                            + سطر
                          </button>
                          {editing.tableRows!.length > 2 && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditing({ ...editing, tableRows: editing.tableRows!.slice(0, -1) })
                              }
                              className="rounded bg-rose-50 px-2 py-1 font-bold text-rose-700 border border-rose-200"
                            >
                              - حذف سطر آخر
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <textarea
                        rows={Math.min(10, Math.max(2, Math.ceil(editing.text.length / 75) + editing.text.split('\n').length - 1))}
                        autoFocus
                        dir={block.type === 'math' || block.type === 'code' ? 'ltr' : editing.dir ?? (isEnMain ? 'ltr' : 'rtl')}
                        value={editing.text}
                        onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                        className={`w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm leading-7 focus:border-sky-500 focus:outline-none ${block.type === 'math' || block.type === 'code' ? 'font-mono text-xs' : ''}`}
                      />
                    )}

                    <div className="flex justify-end gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setEditing(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" /> لغو
                      </button>
                      <button
                        type="button"
                        onClick={() => commitBlockEdit(ch.id, blocks, bIdx, editing)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1 font-bold text-white hover:bg-slate-800"
                      >
                        <Check className="h-3.5 w-3.5" /> ذخیره تغییرات
                      </button>
                    </div>
                  </div>
                );
              }

              if (block.type === 'heading2') {
                return (
                  <h3
                    key={bIdx}
                    onClick={() =>
                      editable &&
                      onUpdateChapterBody &&
                      setEditing({ kind: 'block', chapterId: ch.id, blockIndex: bIdx, text: block.text })
                    }
                    className={`pt-2 text-lg font-bold text-slate-900 ${editable ? 'cursor-text rounded-lg px-1.5 -mx-1.5 hover:bg-sky-50/60 hover:ring-1 hover:ring-sky-300' : ''}`}
                  >
                    {block.text}
                  </h3>
                );
              }
              if (block.type === 'heading3') {
                return (
                  <h4
                    key={bIdx}
                    onClick={() =>
                      editable &&
                      onUpdateChapterBody &&
                      setEditing({ kind: 'block', chapterId: ch.id, blockIndex: bIdx, text: block.text })
                    }
                    className={`pt-1 text-base font-bold text-slate-800 ${editable ? 'cursor-text rounded-lg px-1.5 -mx-1.5 hover:bg-sky-50/60 hover:ring-1 hover:ring-sky-300' : ''}`}
                  >
                    {block.text}
                  </h4>
                );
              }
              if (block.type === 'paragraph') {
                const paraDir = block.dir ?? (isEnMain ? 'ltr' : 'rtl');
                const alignClass =
                  block.align === 'center'
                    ? 'text-center'
                    : block.align === 'left'
                      ? 'text-left'
                      : block.align === 'right'
                        ? 'text-right'
                        : 'text-justify';
                return (
                  <p
                    key={bIdx}
                    dir={paraDir}
                    onClick={() =>
                      editable &&
                      onUpdateChapterBody &&
                      setEditing({
                        kind: 'block',
                        chapterId: ch.id,
                        blockIndex: bIdx,
                        text: block.text,
                        align: block.align,
                        dir: block.dir,
                      })
                    }
                    className={`text-sm leading-8 text-slate-800 ${alignClass} ${editable ? 'cursor-text rounded-lg px-2 py-0.5 -mx-2 hover:bg-sky-50/60 hover:ring-1 hover:ring-sky-300' : ''}`}
                    dangerouslySetInnerHTML={{
              __html: renderInlineText(block.text, chapterFootnotes, crossRefs, form.citationStyle, form.customReferences),
            }}
                  />
                );
              }
              if (block.type === 'callout') {
                return (
                  <div
                    key={bIdx}
                    onClick={() =>
                      editable &&
                      onUpdateChapterBody &&
                      setEditing({ kind: 'block', chapterId: ch.id, blockIndex: bIdx, text: block.body })
                    }
                    className={`my-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-1 ${editable ? 'cursor-text hover:ring-1 hover:ring-sky-400' : ''}`}
                  >
                    <p className="text-xs font-extrabold text-indigo-900">
                      {calloutHeading(block.kind, isEnMain)}
                      {block.title ? ` (${block.title})` : ''}
                    </p>
                    <p
                      className="text-sm leading-7 text-slate-800"
                      dangerouslySetInnerHTML={{ __html: renderInlineText(block.body, chapterFootnotes, crossRefs) }}
                    />
                  </div>
                );
              }
              if (block.type === 'poem') {
                return (
                  <div key={bIdx} className="my-4 space-y-2 py-2">
                    {block.couplets.map(([m1, m2], cIdx) => (
                      <div key={cIdx} className="grid grid-cols-2 gap-6 text-center text-sm font-medium text-slate-900">
                        <span>{m1}</span>
                        <span>{m2}</span>
                      </div>
                    ))}
                  </div>
                );
              }
              if (block.type === 'algorithm') {
                return (
                  <div key={bIdx} className="my-4 border-y-2 border-slate-900 bg-slate-50/60 px-4 py-3 space-y-2">
                    <p className="border-b border-slate-300 pb-1.5 text-xs font-extrabold text-slate-900">{block.title}</p>
                    <ol className={`list-decimal space-y-1 text-xs leading-6 text-slate-800 ${isEnMain ? 'pl-5' : 'pr-5'}`}>
                      {block.steps.map((st, sIdx) => (
                        <li key={sIdx} dangerouslySetInnerHTML={{ __html: renderInlineText(st, chapterFootnotes, crossRefs) }} />
                      ))}
                    </ol>
                  </div>
                );
              }
              if (block.type === 'source') {
                return (
                  <div key={bIdx} className="my-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-1">
                    <p className="text-xs font-extrabold text-amber-900">{block.title}</p>
                    <p
                      className="text-sm leading-7 text-slate-800"
                      dangerouslySetInnerHTML={{ __html: renderInlineText(block.body, chapterFootnotes, crossRefs) }}
                    />
                  </div>
                );
              }
              if (block.type === 'subfigures') {
                figNum += 1;
                return (
                  <figure key={bIdx} className="my-4 space-y-2">
                    <div className={`grid gap-3 ${block.items.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                      {block.items.map((item, idx) => {
                        const asset = mediaById.get(item.mediaId);
                        const src = asset ? asset.dataBase64 : './assets/img/lion.jpg';
                        return (
                          <div key={idx} className="rounded-lg border border-slate-100 bg-slate-50/40 p-2 text-center space-y-1">
                            <img src={src} alt={item.caption} className="mx-auto max-h-48 object-contain" />
                            {item.caption && <p className="text-[11px] font-semibold text-slate-600">{item.caption}</p>}
                          </div>
                        );
                      })}
                    </div>
                    <figcaption className="text-center text-xs font-bold text-slate-700">
                      {isEnMain ? `Figure ${chNum}-${figNum}: ` : `شکل ${chNum}-${figNum}: `}
                      {block.caption}
                    </figcaption>
                  </figure>
                );
              }
              if (block.type === 'quote') {
                return (
                  <blockquote
                    key={bIdx}
                    className="border-r-4 border-sky-600 bg-slate-50 px-4 py-2 text-sm italic text-slate-700"
                    dangerouslySetInnerHTML={{
              __html: renderInlineText(block.text, chapterFootnotes, crossRefs, form.citationStyle, form.customReferences),
            }}
                  />
                );
              }
              if (block.type === 'list') {
                return (
                  <ul
                    key={bIdx}
                    onClick={() =>
                      editable &&
                      onUpdateChapterBody &&
                      setEditing({ kind: 'block', chapterId: ch.id, blockIndex: bIdx, text: block.items.join('\n') })
                    }
                    title={editable ? 'کلیک برای ویرایش لیست' : undefined}
                    className={`list-disc space-y-1 text-sm text-slate-800 ${isEnMain ? 'pl-6' : 'pr-6'} ${editable ? 'cursor-text rounded-lg py-1 hover:bg-sky-50/60 hover:ring-1 hover:ring-sky-300' : ''}`}
                  >
                    {block.items.map((item, i) => (
                      <li key={i} dangerouslySetInnerHTML={{ __html: renderInlineText(item, chapterFootnotes, crossRefs) }} />
                    ))}
                  </ul>
                );
              }
              if (block.type === 'orderedList') {
                return (
                  <ol
                    key={bIdx}
                    onClick={() =>
                      editable &&
                      onUpdateChapterBody &&
                      setEditing({ kind: 'block', chapterId: ch.id, blockIndex: bIdx, text: block.items.join('\n') })
                    }
                    title={editable ? 'کلیک برای ویرایش لیست شماره‌دار' : undefined}
                    className={`list-decimal space-y-1 text-sm text-slate-800 ${isEnMain ? 'pl-6' : 'pr-6'} ${editable ? 'cursor-text rounded-lg py-1 hover:bg-sky-50/60 hover:ring-1 hover:ring-sky-300' : ''}`}
                  >
                    {block.items.map((item, i) => (
                      <li key={i} dangerouslySetInnerHTML={{ __html: renderInlineText(item, chapterFootnotes, crossRefs) }} />
                    ))}
                  </ol>
                );
              }
              if (block.type === 'math') {
                eqNum += 1;
                let html = '';
                try {
                  html = katex.renderToString(block.tex, { displayMode: true, throwOnError: false });
                } catch {
                  html = block.tex;
                }
                return (
                  <div
                    key={bIdx}
                    dir="ltr"
                    onClick={() =>
                      editable &&
                      onUpdateChapterBody &&
                      setEditing({ kind: 'block', chapterId: ch.id, blockIndex: bIdx, text: block.tex })
                    }
                    title={editable ? 'کلیک برای ویرایش فرمول ریاضی' : undefined}
                    className={`my-3 flex items-center justify-between gap-3 overflow-x-auto rounded-xl bg-slate-50/70 px-4 py-2 ${editable ? 'cursor-text hover:ring-1 hover:ring-sky-400' : ''}`}
                  >
                    <div className="flex-1 text-center" dangerouslySetInnerHTML={{ __html: html }} />
                    <span className="shrink-0 text-xs font-semibold text-slate-500">
                      ({chNum}-{eqNum})
                    </span>
                  </div>
                );
              }
              if (block.type === 'code') {
                return (
                  <pre
                    key={bIdx}
                    dir="ltr"
                    onClick={() =>
                      editable &&
                      onUpdateChapterBody &&
                      setEditing({ kind: 'block', chapterId: ch.id, blockIndex: bIdx, text: block.code })
                    }
                    title={editable ? 'کلیک برای ویرایش کد' : undefined}
                    className={`overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs text-slate-100 ${editable ? 'cursor-text hover:ring-2 hover:ring-sky-400' : ''}`}
                  >
                    {block.code}
                  </pre>
                );
              }
              if (block.type === 'pagebreak') {
                return (
                  <div key={bIdx} className="print-page-break my-4 flex items-center border-t-2 border-dashed border-sky-400 pt-1">
                    <span className="no-print mx-auto -mt-4 rounded-full border border-sky-300 bg-sky-50 px-3 py-0.5 text-[10px] font-bold text-sky-800">
                      شکست صفحه A4 (شروع صفحه جدید از اینجا)
                    </span>
                  </div>
                );
              }
              if (block.type === 'figure') {
                figNum += 1;
                const asset = mediaById.get(block.mediaId);
                const src = asset ? asset.dataBase64 : './assets/img/lion.jpg';
                return (
                  <figure key={bIdx} className="my-4 text-center space-y-2">
                    <img src={src} alt={block.caption} className="mx-auto max-h-72 rounded-lg object-contain" />
                    <figcaption className="text-xs font-bold text-slate-700">
                      {isEnMain ? `Figure ${chNum}-${figNum}: ` : `شکل ${chNum}-${figNum}: `}
                      {block.caption}
                    </figcaption>
                  </figure>
                );
              }
              if (block.type === 'table') {
                tabNum += 1;
                return (
                  <div
                    key={bIdx}
                    onClick={() =>
                      editable &&
                      onUpdateChapterBody &&
                      setEditing({
                        kind: 'block',
                        chapterId: ch.id,
                        blockIndex: bIdx,
                        text: '',
                        tableCaption: block.caption,
                        tableRows: block.rows.map((r) => [...r]),
                      })
                    }
                    title={editable ? 'کلیک برای ویرایش مستقیم سلول‌های جدول' : undefined}
                    className={`my-4 space-y-2 overflow-x-auto ${editable ? 'cursor-pointer rounded-xl p-1.5 -m-1.5 hover:bg-sky-50/50 hover:ring-1 hover:ring-sky-300' : ''}`}
                  >
                    <p className="text-center text-xs font-bold text-slate-700">
                      {isEnMain ? `Table ${chNum}-${tabNum}: ` : `جدول ${chNum}-${tabNum}: `}
                      {block.caption}
                    </p>
                    <table className="w-full border-collapse text-xs">
                      <tbody>
                        {block.rows.map((row, rIdx) => (
                          <tr key={rIdx} className={rIdx === 0 ? 'bg-slate-100 font-bold' : ''}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="border border-slate-300 px-3 py-2 text-center">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }
              return null;
            })}

            {chapterFootnotes.length > 0 && (
              <div className="mt-6 border-t border-slate-300 pt-3 space-y-1">
                <p className="text-[11px] font-bold text-slate-500">
                  {isEnMain ? 'Footnotes' : 'پانویس‌ها'}
                </p>
                <ol className="space-y-1 text-xs text-slate-700">
                  {chapterFootnotes.map((fnText, fIdx) => {
                    const isAscii = /^[\x00-\x7F]+$/.test(fnText.trim());
                    return (
                      <li key={fIdx} dir={isAscii ? 'ltr' : undefined} className={isAscii ? 'text-left font-sans' : ''}>
                        <span className="font-bold text-sky-700">[{fIdx + 1}]</span> {fnText}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
            {(form.reviewComments ?? []).filter((c) => c.chapterId === ch.id && !c.resolved).length > 0 && (
              <div className="no-print mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-1.5 text-xs">
                <p className="font-extrabold text-amber-900">یادداشت‌های بازبینی استاد برای این فصل:</p>
                {(form.reviewComments ?? [])
                  .filter((c) => c.chapterId === ch.id && !c.resolved)
                  .map((c) => (
                    <div key={c.id} className="rounded-lg bg-white/80 px-2.5 py-1.5 border border-amber-200">
                      <span className="font-bold text-slate-900">{c.author}: </span>
                      <span className="text-slate-700">{c.comment}</span>
                    </div>
                  ))}
              </div>
            )}
          </A4ChapterSection>
        );
      })}

      {/* 5. References, Appendices, Glossary & English Abstract */}
      {(form.customReferences?.length ?? 0) > 0 && (
        <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-3">
          <h2 className="text-lg font-extrabold">{isEnMain ? 'References' : 'فهرست منابع و مآخذ'}</h2>
          <ol className={`space-y-2 text-sm ${isEnMain ? 'pl-2' : 'pr-2'}`}>
            {form.customReferences.map((ref, rIdx) => (
              <li key={ref.id}>{formatReferenceEntry(ref, rIdx, form.citationStyle)}</li>
            ))}
          </ol>
        </section>
      )}

      {appendices.map((app, aIdx) => {
        const appLettersFa = ['الف', 'ب', 'پ', 'ت', 'ث', 'ج'];
        const appTitle = isEnMain ? app.titleEn || app.titleFa : app.titleFa || app.titleEn;
        const appLabel = isEnMain ? `Appendix ${String.fromCharCode(65 + aIdx)}` : `پیوست ${appLettersFa[aIdx] ?? aIdx + 1}`;
        const appBlocks = parseChapterBody(app.body);
        return (
          <section
            key={app.id}
            dir={isEnMain ? 'ltr' : 'rtl'}
            className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-3"
          >
            <h2 className="border-b border-slate-200 pb-2 text-lg font-extrabold text-slate-950">
              {appLabel}: {appTitle}
            </h2>
            {appBlocks.map((b, i) => {
              if (b.type === 'heading2') return <h3 key={i} className="text-base font-bold">{b.text}</h3>;
              if (b.type === 'paragraph') return <p key={i} className="text-sm leading-7 text-justify">{b.text}</p>;
              if (b.type === 'code') return <pre key={i} dir="ltr" className="overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs text-slate-100">{b.code}</pre>;
              return null;
            })}
          </section>
        );
      })}

      {(form.glossaryTerms?.length ?? 0) > 0 && (
        <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-3">
          <h2 className="text-lg font-extrabold">{isEnMain ? 'Glossary' : 'واژه‌نامه فارسی به انگلیسی'}</h2>
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 font-bold">
                <th className="border border-slate-300 px-3 py-2">{isEnMain ? 'Term' : 'واژه فارسی'}</th>
                <th className="border border-slate-300 px-3 py-2">{isEnMain ? 'Description' : 'معادل انگلیسی'}</th>
              </tr>
            </thead>
            <tbody>
              {(form.glossaryTerms ?? []).map((g) => (
                <tr key={g.id}>
                  <td className="border border-slate-300 px-3 py-1.5 text-center font-semibold">{g.fa}</td>
                  <td className="border border-slate-300 px-3 py-1.5 text-center" dir="ltr">{g.en}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section dir="ltr" className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-3">
        <h2 className="text-lg font-extrabold">Abstract</h2>
        <p className="text-sm leading-7 text-justify">{form.abstractEn}</p>
        <p className="text-xs font-bold text-slate-700">Keywords: {form.keywordsEn}</p>
      </section>

      <section dir="ltr" className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs text-center space-y-5">
        <img src="./assets/img/logo-en.png" alt="University of Tehran Logo" className="mx-auto h-16 w-auto object-contain" />
        <div className="space-y-1">
          <div className="text-sm font-bold">University of Tehran</div>
          <div className="text-sm font-bold">{facultyEn}</div>
        </div>
        <p className="text-xs text-slate-700">
          A {degree.latinWorkType} Submitted for the Degree of {form.latinDegreeText || degree.latinDegreeText} in{' '}
          {form.subjectEn || form.subjectFa}
        </p>
        <h2 className="py-3 text-xl font-extrabold text-slate-950">{form.titleEn || 'English Thesis Title'}</h2>
        <p className="text-sm font-bold">by {fullNameEn}</p>
        {form.firstSupervisorEn && <p className="text-xs">Supervisor: {form.firstSupervisorEn}</p>}
        <p className="pt-2 text-xs font-semibold">{form.defenseDateEn || '2027'}</p>
      </section>
    </div>
  );
}
