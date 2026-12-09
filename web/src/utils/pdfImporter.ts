import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export interface ExtractedPdfPage {
  pageNumber: number;
  text: string;
}

export interface DetectedPdfSection {
  id: string;
  title: string;
  startPage: number;
  endPage: number;
  body: string;
  wordCount: number;
}

export interface PdfExtractOptions {
  /** Join wrapped visual lines inside the same paragraph using a single space (fixes mid-sentence newlines). */
  joinParagraphLines?: boolean;
  /** Fix common Persian PDF font-extraction artifacts (Arabic ي/ك, inverted لا->ال ligatures, punctuation spacing). */
  cleanPersianArtifacts?: boolean;
}

interface TextItemLike {
  str: string;
  transform: number[];
  width?: number;
  height?: number;
  hasEOL?: boolean;
}

interface VisualLine {
  y: number;
  minX: number;
  maxX: number;
  height: number;
  chunks: Array<{ x: number; str: string }>;
}

const STANDALONE_PAGE_NUMBER_RE = /^[0-9۰-۹]{1,4}$|^[أابپتثجحخدذرزسشصضطظعغفقکلمنوهی]{1,2}$/;
const TOC_LEADER_RE = /[.\-ـ…]{6,}/;
const LIST_ITEM_START_RE = /^(?:[•▪▫➢➤►\-*]|\d+[.)]|[۰-۹]+[.)])\s+/;
const CHAPTER_HEADING_RE =
  /^(?:[-–]?\s*[0-9۰-۹]+\s*[-–.]?\s*فصل\s+(?:اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|[۰-۹0-9]+)|فصل\s+(?:اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|[۰-۹0-9]+)|Chapter\s+[0-9]+|چکیده|پیشگفتار|سپاسگزاری|مقدمه|فهرست\s+منابع|منابع\s+و\s+مآخذ|منابع|مراجع|پیوست(?:\s+[آابپتث0-9۰-۹A-Z]+)?|Abstract|References|Appendix\s+[A-Z0-9])/i;
const SUB_HEADING_RE =
  /^(?:[-–.]?[0-9۰-۹]+[-–.][0-9۰-۹]+(?:[-–.][0-9۰-۹]+)?)\s+\S+/;

/**
 * Cleans common Persian PDF text-extraction artifacts without touching valid words.
 */
export function cleanExtractedPdfPersianText(text: string): string {
  let out = text
    .replace(/\u064A/g, 'ی') // Arabic Yeh -> Persian Yeh
    .replace(/\u0643/g, 'ک') // Arabic Kaf -> Persian Kaf
    .replace(/\u200B/g, '') // Zero-width space
    .replace(/[ \t]{2,}/g, ' ');

  // Common inverted لا -> ال ligature artifacts from old Persian PDF fonts (e.g. B Nazanin / Zar / Mitra)
  const ligatureFixes: Array<[RegExp, string]> = [
    [/اطالعات/g, 'اطلاعات'],
    [/اطالع/g, 'اطلاع'],
    [/اسالمی/g, 'اسلامی'],
    [/اسالم/g, 'اسلام'],
    [/مقاالت/g, 'مقالات'],
    [/انقالب/g, 'انقلاب'],
    [/اختالف/g, 'اختلاف'],
    [/سالمت/g, 'سلامت'],
    [/سالم/g, 'سلام'],
    [/باال/g, 'بالا'],
    [/اعالم/g, 'اعلام'],
    [/تالش/g, 'تلاش'],
    [/کالسیک/g, 'کلاسیک'],
    [/کالس/g, 'کلاس'],
    [/حاال/g, 'حالا'],
    [/سواالت/g, 'سوالات'],
    [/اصالح/g, 'اصلاح'],
    [/معادالت/g, 'معادلات'],
    [/احتماالت/g, 'احتمالات'],
    [/مالحظات/g, 'ملاحظات'],
    [/مالحظه/g, 'ملاحظه'],
    [/عالو[هۀ]/g, 'علاوه'],
    [/عالیق/g, 'علایق'],
    [/باالفاصله/g, 'بلافاصله'],
    [/استدالل/g, 'استدلال'],
    [/استقالل/g, 'استقلال'],
    [/اختالل/g, 'اختلال'],
    [/مبتال/g, 'مبتلا'],
    [/متالشی/g, 'متلاشی'],
    [/بالفعل/g, 'بالفعل'],
    [/بالخره/g, 'بالاخره'],
    [/الزم/g, 'لازم'],
    [/الیه/g, 'لایه'],
  ];
  for (const [pattern, replacement] of ligatureFixes) {
    out = out.replace(pattern, replacement);
  }

  // Fix spaces before Persian/English punctuation
  out = out.replace(/\s+([،؛؟.!:,])/g, '$1');
  return out;
}

function isSentenceEnding(line: string): boolean {
  const t = line.trim();
  return /[.؟!؛:»)]$/.test(t);
}

function isHeadingCandidate(line: string): boolean {
  const t = line.trim();
  if (t.length < 2 || t.length > 100) return false;
  return CHAPTER_HEADING_RE.test(t) || SUB_HEADING_RE.test(t);
}

function reconstructPageLines(items: TextItemLike[], options: PdfExtractOptions = {}): string {
  if (!items.length) return '';
  const joinLines = options.joinParagraphLines !== false;
  const cleanPersian = options.cleanPersianArtifacts !== false;

  const lines: VisualLine[] = [];
  for (const item of items) {
    const str = item.str;
    if (!str && !item.hasEOL) continue;
    const x = item.transform?.[4] ?? 0;
    const y = item.transform?.[5] ?? 0;
    const w = Math.abs(item.width ?? str.length * 4);
    const h = Math.abs(item.height || item.transform?.[0] || 11);

    const existing = lines.find((l) => Math.abs(l.y - y) < Math.max(3.2, h * 0.32));
    if (existing) {
      if (str) {
        existing.chunks.push({ x, str });
        existing.minX = Math.min(existing.minX, x);
        existing.maxX = Math.max(existing.maxX, x + w);
        existing.height = Math.max(existing.height, h);
      }
    } else {
      lines.push({
        y,
        minX: x,
        maxX: x + w,
        height: h,
        chunks: str ? [{ x, str }] : [],
      });
    }
  }

  lines.sort((a, b) => b.y - a.y);

  // Build normalized text per line
  const renderedLines = lines
    .map((line) => {
      // Detect whether line is mostly RTL Persian/Arabic or LTR Latin
      const rawJoined = line.chunks.map((c) => c.str).join(' ');
      const hasRtl = /[\u0600-\u06FF]/.test(rawJoined);
      const sortedChunks = [...line.chunks].sort((a, b) => (hasRtl ? b.x - a.x : a.x - b.x));
      let text = sortedChunks.map((c) => c.str).join(' ').replace(/\s+/g, ' ').trim();
      if (cleanPersian) {
        text = cleanExtractedPdfPersianText(text);
      }
      return {
        y: line.y,
        width: Math.max(1, line.maxX - line.minX),
        height: line.height,
        text,
      };
    })
    .filter((l) => l.text.length > 0);

  if (renderedLines.length === 0) return '';

  // Strip top/bottom standalone page numbers and ToC dotted/dashed lines
  const filteredLines = renderedLines.filter((l, idx) => {
    const isEdge = idx <= 1 || idx >= renderedLines.length - 2;
    if (isEdge && STANDALONE_PAGE_NUMBER_RE.test(l.text)) return false;
    if (TOC_LEADER_RE.test(l.text)) return false;
    return true;
  });

  if (filteredLines.length === 0) return '';

  // Compute median line Y-gap and typical full-line width
  const gaps: number[] = [];
  for (let i = 1; i < filteredLines.length; i++) {
    const g = Math.abs(filteredLines[i - 1].y - filteredLines[i].y);
    if (g > 4 && g < 45) gaps.push(g);
  }
  gaps.sort((a, b) => a - b);
  const medianGap = gaps.length > 0 ? gaps[Math.floor(gaps.length / 2)] : 15;
  const maxWidth = Math.max(...filteredLines.map((l) => l.width), 200);

  const paragraphs: string[] = [];
  let currentPara: string[] = [];
  let prevLine: (typeof filteredLines)[number] | null = null;

  const flushPara = () => {
    if (currentPara.length === 0) return;
    if (joinLines) {
      // Join wrapped lines with space, removing soft hyphenation at line ends
      let merged = '';
      for (const part of currentPara) {
        if (!merged) {
          merged = part;
        } else if (merged.endsWith('-') && /^[a-zA-Z]/.test(part)) {
          merged = merged.slice(0, -1) + part;
        } else {
          merged = `${merged} ${part}`;
        }
      }
      paragraphs.push(merged.replace(/\s{2,}/g, ' ').trim());
    } else {
      paragraphs.push(currentPara.join('\n'));
    }
    currentPara = [];
  };

  for (const line of filteredLines) {
    const isBullet = LIST_ITEM_START_RE.test(line.text);
    const isHeading = isHeadingCandidate(line.text);
    const gap = prevLine ? Math.abs(prevLine.y - line.y) : 0;
    const largeVerticalGap = prevLine !== null && gap > Math.max(medianGap * 1.42, 20);
    const prevWasShortSentenceEnd =
      prevLine !== null &&
      isSentenceEnding(prevLine.text) &&
      prevLine.width < maxWidth * 0.78;
    const prevWasHeading = prevLine !== null && isHeadingCandidate(prevLine.text);

    if (
      currentPara.length > 0 &&
      (largeVerticalGap || isBullet || isHeading || prevWasHeading || prevWasShortSentenceEnd)
    ) {
      flushPara();
    }

    // Normalize bullet character to Markdown `- `
    const normalizedText = isBullet
      ? line.text.replace(/^[•▪▫➢➤►]\s*/, '- ')
      : line.text;

    currentPara.push(normalizedText);
    prevLine = line;
  }

  flushPara();
  return paragraphs.join('\n\n');
}

export async function getPdfPageCount(file: File): Promise<number> {
  const buffer = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const count = pdf.numPages;
  await pdf.cleanup();
  return count;
}

export async function extractPdfPages(
  file: File,
  startPage: number,
  endPage: number,
  onProgress?: (current: number, total: number) => void,
  options: PdfExtractOptions = {},
): Promise<ExtractedPdfPage[]> {
  const buffer = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const from = Math.max(1, startPage);
  const to = Math.min(pdf.numPages, Math.max(from, endPage));
  const total = to - from + 1;
  const pages: ExtractedPdfPage[] = [];

  try {
    for (let p = from; p <= to; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const text = reconstructPageLines(content.items as unknown as TextItemLike[], options);
      pages.push({ pageNumber: p, text });
      onProgress?.(p - from + 1, total);
    }
  } finally {
    await pdf.cleanup();
  }

  return pages;
}

function formatSubheading(line: string): string {
  const clean = line.replace(/^[-–.]\s*/, '').trim();
  const depth = (clean.match(/[-.]/g) ?? []).length;
  return depth >= 2 ? `### ${clean}` : `## ${clean}`;
}

export function detectSectionsFromPages(pages: ExtractedPdfPage[]): DetectedPdfSection[] {
  const sections: DetectedPdfSection[] = [];
  let currentTitle = pages.length > 0 ? `بخش آغازین (صفحه ${pages[0].pageNumber})` : 'متن استخراج‌شده';
  let currentStart = pages[0]?.pageNumber ?? 1;
  let currentEnd = currentStart;
  let currentBlocks: string[] = [];

  const flush = () => {
    const body = currentBlocks.join('\n\n').trim();
    if (!body) return;
    const wordCount = body.split(/\s+/).filter(Boolean).length;
    sections.push({
      id: `sec_${sections.length + 1}`,
      title: currentTitle,
      startPage: currentStart,
      endPage: currentEnd,
      body,
      wordCount,
    });
  };

  for (const page of pages) {
    if (!page.text.trim()) continue;
    const blocks = page.text.split(/\n{2,}/);
    for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
      const blk = blocks[bIdx].trim();
      if (!blk) continue;
      const firstLine = blk.split('\n')[0]?.trim() ?? '';

      if (firstLine.length > 2 && firstLine.length < 100 && CHAPTER_HEADING_RE.test(firstLine)) {
        if (currentBlocks.length > 0) {
          flush();
          currentBlocks = [];
        }
        currentTitle = firstLine.replace(/^[-–]\s*/, '').trim();
        currentStart = page.pageNumber;
        currentEnd = page.pageNumber;
        const rest = blk.split('\n').slice(1).join(' ').trim();
        if (rest) currentBlocks.push(rest);
        continue;
      }

      if (firstLine.length > 2 && firstLine.length < 100 && SUB_HEADING_RE.test(firstLine)) {
        currentEnd = page.pageNumber;
        currentBlocks.push(formatSubheading(firstLine));
        const rest = blk.split('\n').slice(1).join(' ').trim();
        if (rest) currentBlocks.push(rest);
        continue;
      }

      // If first block of a new page continues a sentence from the previous page's last block, merge seamlessly
      if (
        bIdx === 0 &&
        currentBlocks.length > 0 &&
        !LIST_ITEM_START_RE.test(blk) &&
        !blk.startsWith('#') &&
        !/[.؟!؛:]$/.test(currentBlocks[currentBlocks.length - 1])
      ) {
        currentBlocks[currentBlocks.length - 1] = `${currentBlocks[currentBlocks.length - 1]} ${blk}`;
        currentEnd = page.pageNumber;
        continue;
      }

      currentEnd = page.pageNumber;
      currentBlocks.push(blk);
    }
  }

  flush();

  if (sections.length === 0) {
    const combined = pages.map((p) => p.text).filter(Boolean).join('\n\n');
    return combined
      ? [
          {
            id: 'sec_1',
            title: `متن استخراج‌شده (صفحه ${pages[0]?.pageNumber ?? 1} تا ${pages[pages.length - 1]?.pageNumber ?? 1})`,
            startPage: pages[0]?.pageNumber ?? 1,
            endPage: pages[pages.length - 1]?.pageNumber ?? 1,
            body: combined,
            wordCount: combined.split(/\s+/).filter(Boolean).length,
          },
        ]
      : [];
  }

  return sections;
}
