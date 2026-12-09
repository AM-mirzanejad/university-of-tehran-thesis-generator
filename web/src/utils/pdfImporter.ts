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

interface TextItemLike {
  str: string;
  transform: number[];
  hasEOL?: boolean;
}

function reconstructPageLines(items: TextItemLike[]): string {
  if (!items.length) return '';

  const lines: Array<{ y: number; chunks: string[] }> = [];
  for (const item of items) {
    const str = item.str;
    if (!str && !item.hasEOL) continue;
    const y = item.transform?.[5] ?? 0;
    const existing = lines.find((l) => Math.abs(l.y - y) < 3.5);
    if (existing) {
      if (str) existing.chunks.push(str);
    } else {
      lines.push({ y, chunks: str ? [str] : [] });
    }
  }

  lines.sort((a, b) => b.y - a.y);

  const paragraphs: string[] = [];
  let currentPara: string[] = [];
  let prevY: number | null = null;

  for (const line of lines) {
    const lineText = line.chunks.join(' ').replace(/\s+/g, ' ').trim();
    if (!lineText) continue;

    if (prevY !== null && Math.abs(prevY - line.y) > 18 && currentPara.length > 0) {
      paragraphs.push(currentPara.join('\n'));
      currentPara = [];
    }
    currentPara.push(lineText);
    prevY = line.y;
  }

  if (currentPara.length > 0) {
    paragraphs.push(currentPara.join('\n'));
  }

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
      const text = reconstructPageLines(content.items as unknown as TextItemLike[]);
      pages.push({ pageNumber: p, text });
      onProgress?.(p - from + 1, total);
    }
  } finally {
    await pdf.cleanup();
  }

  return pages;
}

const SECTION_HEADING_REGEX =
  /^(?:فصل\s+(?:اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|[۰-۹0-9]+)|Chapter\s+[0-9]+|چکیده|پیشگفتار|مقدمه|فهرست\s+منابع|منابع\s+و\s+مآخذ|پیوست\s+[آابپتث]|[0-9۰-۹]+[-–.][0-9۰-۹]+\s+.+|Abstract|References|Appendix\s+[A-Z0-9])/i;

export function detectSectionsFromPages(pages: ExtractedPdfPage[]): DetectedPdfSection[] {
  const sections: DetectedPdfSection[] = [];
  let currentTitle = pages.length > 0 ? `بخش آغازین (صفحه ${pages[0].pageNumber})` : 'متن استخراج‌شده';
  let currentStart = pages[0]?.pageNumber ?? 1;
  let currentEnd = currentStart;
  let currentLines: string[] = [];

  const flush = () => {
    const body = currentLines.join('\n\n').trim();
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
    for (const blk of blocks) {
      const firstLine = blk.split('\n')[0]?.trim() ?? '';
      if (firstLine.length > 2 && firstLine.length < 90 && SECTION_HEADING_REGEX.test(firstLine)) {
        if (currentLines.length > 0) {
          flush();
          currentLines = [];
        }
        currentTitle = firstLine;
        currentStart = page.pageNumber;
        currentEnd = page.pageNumber;
        const rest = blk.split('\n').slice(1).join('\n').trim();
        if (rest) currentLines.push(rest);
      } else {
        currentEnd = page.pageNumber;
        currentLines.push(blk);
      }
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
