import { PDFDocument } from 'pdf-lib';
import { escapeLatex } from '@generator/index';

export interface SplitPdfResult {
  bytes: Uint8Array;
  originalPageCount: number;
  extractedPageCount: number;
}

/**
 * Extracts pages 1..maxPages directly in the browser using pdf-lib.
 * Ideal for University of Tehran Central Library's mandatory "First 15 Pages" submission.
 */
export async function extractFirstPagesFromPdf(pdfBytes: Uint8Array, maxPages = 15): Promise<SplitPdfResult> {
  const srcDoc = await PDFDocument.load(pdfBytes);
  const originalPageCount = srcDoc.getPageCount();
  if (originalPageCount === 0) {
    throw new Error('فایل PDF انتخاب‌شده هیچ صفحه‌ای ندارد.');
  }

  const targetCount = Math.min(maxPages, originalPageCount);
  const outDoc = await PDFDocument.create();
  const indices = Array.from({ length: targetCount }, (_, i) => i);
  const copiedPages = await outDoc.copyPages(srcDoc, indices);
  for (const page of copiedPages) {
    outDoc.addPage(page);
  }

  const bytes = await outDoc.save();
  return {
    bytes,
    originalPageCount,
    extractedPageCount: targetCount,
  };
}

/**
 * Converts pasted Excel/Word/Google Sheets (tab-separated) or CSV text
 * into a ready-to-paste Persian RTL LaTeX table block.
 */
export function tabularTextToLatex(rawText: string, caption = 'عنوان جدول', label = 'tab:custom'): string {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) {
    return '';
  }

  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const rows = lines.map((line) => line.split(delimiter).map((cell) => escapeLatex(cell.trim())));
  const colCount = Math.max(...rows.map((r) => r.length));
  const colSpec = `|${Array(colCount).fill('c').join('|')}|`;

  const formattedRows = rows.map((row, idx) => {
    const padded = Array.from({ length: colCount }, (_, i) => row[i] ?? '');
    const lineContent = idx === 0 ? padded.map((c) => `\\textbf{${c}}`).join(' & ') : padded.join(' & ');
    return `\t\t${lineContent} \\\\\n\t\t\\hline`;
  });

  return `\\begin{table}[htbp]
\t\\centering
\t\\caption{${escapeLatex(caption.trim() || 'عنوان جدول')}}
\t\\label{${label.replace(/[^a-zA-Z0-9:_-]/g, '') || 'tab:custom'}}
\t\\begin{tabular}{${colSpec}}
\t\t\\hline
${formattedRows.join('\n')}
\t\\end{tabular}
\\end{table}`;
}

export interface DoiBibResult {
  key: string;
  bibtex: string;
}

/**
 * Resolves a DOI using the public CrossRef API (CORS-enabled) into clean BibTeX.
 */
export async function fetchBibtexFromDoi(rawDoi: string): Promise<DoiBibResult> {
  const cleaned = rawDoi
    .trim()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')
    .trim();
  if (!cleaned || !cleaned.includes('/')) {
    throw new Error('فرمت DOI معتبر نیست (مثال: 10.1038/nature12373).');
  }

  const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(cleaned)}`);
  if (!res.ok) {
    throw new Error(`اطلاعات این DOI پیدا نشد (کد خطا: ${res.status}).`);
  }

  const json = (await res.json()) as {
    message?: {
      type?: string;
      title?: string[];
      author?: Array<{ given?: string; family?: string }>;
      'container-title'?: string[];
      publisher?: string;
      volume?: string;
      issue?: string;
      page?: string;
      issued?: { 'date-parts'?: number[][] };
      URL?: string;
    };
  };

  const work = json.message;
  if (!work) {
    throw new Error('پاسخ معتبری از CrossRef دریافت نشد.');
  }

  const authors = (work.author ?? [])
    .map((a) => [a.family, a.given].filter(Boolean).join(', '))
    .filter(Boolean);
  const firstAuthor = (work.author?.[0]?.family ?? 'ref').replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'ref';
  const year = String(work.issued?.['date-parts']?.[0]?.[0] ?? '2026');
  const title = work.title?.[0] ?? 'Untitled';
  const venue = work['container-title']?.[0] ?? work.publisher ?? '';
  const key = `${firstAuthor}${year}`;

  const entryType =
    work.type === 'proceedings-article'
      ? 'inproceedings'
      : work.type === 'book' || work.type === 'monograph'
        ? 'book'
        : 'article';

  const lines = [`@${entryType}{${key},`];
  if (authors.length) lines.push(`  author = {${authors.join(' and ')}},`);
  lines.push(`  title = {${title}},`);
  if (venue) {
    const field = entryType === 'inproceedings' ? 'booktitle' : entryType === 'book' ? 'publisher' : 'journal';
    lines.push(`  ${field} = {${venue}},`);
  }
  lines.push(`  year = {${year}},`);
  if (work.volume) lines.push(`  volume = {${work.volume}},`);
  if (work.issue) lines.push(`  number = {${work.issue}},`);
  if (work.page) lines.push(`  pages = {${work.page}},`);
  lines.push(`  doi = {${cleaned}},`);
  lines.push('}');

  return { key, bibtex: lines.join('\n') };
}
