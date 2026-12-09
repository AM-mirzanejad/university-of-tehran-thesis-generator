import * as pdfjsLib from 'pdfjs-dist';
import type { ThesisMediaAsset } from '@generator/index';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export interface ExtractedPdfPage {
  pageNumber: number;
  text: string;
  mediaAssets: ThesisMediaAsset[];
  tableCount: number;
}

export interface DetectedPdfSection {
  id: string;
  title: string;
  startPage: number;
  endPage: number;
  body: string;
  wordCount: number;
  mediaAssets: ThesisMediaAsset[];
  tableCount: number;
}

export interface PdfExtractOptions {
  /** Join wrapped visual lines inside the same paragraph using a single space (fixes mid-sentence newlines). */
  joinParagraphLines?: boolean;
  /** Fix common Persian PDF font-extraction artifacts (Arabic ي/ك, inverted لا->ال ligatures, punctuation spacing). */
  cleanPersianArtifacts?: boolean;
  /** Extract embedded figures, vector chart regions, and multi-column tables from PDF pages. */
  extractMediaAndTables?: boolean;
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
  chunks: Array<{ x: number; w: number; str: string }>;
}

const STANDALONE_PAGE_NUMBER_RE = /^[0-9۰-۹]{1,4}$|^[أابپتثجحخدذرزسشصضطظعغفقکلمنوهی]{1,2}$/;
const TOC_LEADER_RE = /[.\-ـ…]{6,}/;
const LIST_ITEM_START_RE = /^(?:[•▪▫➢➤►\-*]|\d+[.)]|[۰-۹]+[.)])\s+/;
const FIGURE_CAPTION_RE = /^(?:شکل|نمودار|تصویر|Figure|Fig\.|Chart)\s+[0-9۰-۹]+(?:[-–.][0-9۰-۹]+)?(?:\s*[:：\-–]|\s+)/i;
const TABLE_CAPTION_RE = /^(?:جدول|Table)\s+[0-9۰-۹]+(?:[-–.][0-9۰-۹]+)?(?:\s*[:：\-–]|\s+)/i;
const CHAPTER_HEADING_RE =
  /^(?:[-–]?\s*[0-9۰-۹]+\s*[-–.]\s*فصل\s+(?:اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|[۰-۹0-9]+)|فصل\s+(?:اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|[۰-۹0-9]+)|Chapter\s+[0-9]+|چکیده|پیشگفتار|سپاسگزاری|مقدمه|فهرست\s+منابع|منابع\s+و\s+مآخذ|منابع|مراجع|پیوست(?:\s+[آابپتث0-9۰-۹A-Z]+)?|Abstract|References|Appendix\s+[A-Z0-9])/i;
const SUB_HEADING_RE =
  /^(?:[-–.]?\s*[0-9۰-۹]+\s*[-–.]\s*[0-9۰-۹]+(?:\s*[-–.]\s*[0-9۰-۹]+)?)\s+[-–.]?\s*\S+/;

/**
 * Cleans common Persian PDF text-extraction artifacts without touching valid words.
 */
export function cleanExtractedPdfPersianText(text: string): string {
  let out = text
    .replace(/[\u064A\u0649]/g, 'ی') // Arabic Yeh / Alef Maksura -> Persian Yeh
    .replace(/\u0643/g, 'ک') // Arabic Kaf -> Persian Kaf
    .replace(/\u200B/g, '') // Zero-width space
    .replace(/[ \t]{2,}/g, ' ');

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

function joinChunksWithGap(chunks: Array<{ x: number; w: number; str: string }>, hasRtl: boolean): string {
  const sorted = [...chunks].sort((a, b) => (hasRtl ? b.x - a.x : a.x - b.x));
  let joined = '';
  for (let idx = 0; idx < sorted.length; idx++) {
    const cur = sorted[idx];
    if (idx === 0) {
      joined = cur.str;
      continue;
    }
    const prev = sorted[idx - 1];
    const gap = hasRtl ? prev.x - (cur.x + cur.w) : cur.x - (prev.x + prev.w);
    const alreadySpaced = /\s$/.test(joined) || /^\s/.test(cur.str);
    joined += !alreadySpaced && gap > 1.8 ? ` ${cur.str}` : cur.str;
  }
  return joined.replace(/\s+/g, ' ').trim();
}

function splitLineIntoTableCells(
  chunks: Array<{ x: number; w: number; str: string }>,
  hasRtl: boolean,
  cleanPersian: boolean,
): string[] {
  const sorted = [...chunks].sort((a, b) => (hasRtl ? b.x - a.x : a.x - b.x));
  const cells: Array<Array<{ x: number; w: number; str: string }>> = [];
  let current: Array<{ x: number; w: number; str: string }> = [];

  for (const cur of sorted) {
    if (current.length === 0) {
      current.push(cur);
      continue;
    }
    const prev = current[current.length - 1];
    const gap = hasRtl ? prev.x - (cur.x + cur.w) : cur.x - (prev.x + prev.w);
    if (gap > 16) {
      cells.push(current);
      current = [cur];
    } else {
      current.push(cur);
    }
  }
  if (current.length > 0) cells.push(current);

  return cells
    .map((group) => {
      const raw = joinChunksWithGap(group, hasRtl);
      return cleanPersian ? cleanExtractedPdfPersianText(raw) : raw;
    })
    .filter(Boolean);
}

function reconstructPageLines(
  items: TextItemLike[],
  options: PdfExtractOptions = {},
): { text: string; figureCaptions: string[]; tableCount: number } {
  if (!items.length) return { text: '', figureCaptions: [], tableCount: 0 };
  const joinLines = options.joinParagraphLines !== false;
  const cleanPersian = options.cleanPersianArtifacts !== false;
  const detectTables = options.extractMediaAndTables !== false;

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
        existing.chunks.push({ x, w, str });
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
        chunks: str ? [{ x, w, str }] : [],
      });
    }
  }

  lines.sort((a, b) => b.y - a.y);

  const renderedLines = lines
    .map((line) => {
      const rawJoined = line.chunks.map((c) => c.str).join(' ');
      const hasRtl = /[\u0600-\u06FF]/.test(rawJoined);
      let text = joinChunksWithGap(line.chunks, hasRtl);
      if (cleanPersian) {
        text = cleanExtractedPdfPersianText(text);
      }
      const cells = detectTables ? splitLineIntoTableCells(line.chunks, hasRtl, cleanPersian) : [text];
      return {
        y: line.y,
        width: Math.max(1, line.maxX - line.minX),
        height: line.height,
        text,
        cells,
      };
    })
    .filter((l) => l.text.length > 0);

  if (renderedLines.length === 0) return { text: '', figureCaptions: [], tableCount: 0 };

  const filteredLines = renderedLines.filter((l, idx) => {
    const isEdge = idx <= 2 || idx >= renderedLines.length - 3;
    if (isEdge && STANDALONE_PAGE_NUMBER_RE.test(l.text)) return false;
    if (TOC_LEADER_RE.test(l.text)) return false;
    return true;
  });

  if (filteredLines.length === 0) return { text: '', figureCaptions: [], tableCount: 0 };

  const figureCaptions: string[] = [];
  let tableCount = 0;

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
  let pendingTableCaption: string | null = null;

  const flushPara = () => {
    if (currentPara.length === 0) return;
    if (joinLines) {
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

  let idx = 0;
  while (idx < filteredLines.length) {
    const line = filteredLines[idx];

    if (FIGURE_CAPTION_RE.test(line.text)) {
      figureCaptions.push(line.text);
    }

    if (TABLE_CAPTION_RE.test(line.text)) {
      pendingTableCaption = line.text;
    }

    // Detect multi-row table (2+ consecutive lines with >= 2 separated columns)
    if (detectTables && line.cells.length >= 2 && line.cells.length <= 8) {
      let endIdx = idx + 1;
      while (
        endIdx < filteredLines.length &&
        filteredLines[endIdx].cells.length >= 2 &&
        filteredLines[endIdx].cells.length <= 8 &&
        Math.abs(filteredLines[endIdx - 1].y - filteredLines[endIdx].y) < 36
      ) {
        endIdx++;
      }
      if (endIdx - idx >= 2) {
        flushPara();
        const tableRows = filteredLines.slice(idx, endIdx).map((r) => r.cells);
        const colCount = Math.max(...tableRows.map((r) => r.length));
        const normalizedRows = tableRows.map((r) =>
          Array.from({ length: colCount }, (_, c) => r[c] ?? ''),
        );
        const caption = pendingTableCaption || `جدول استخراج‌شده (${tableCount + 1})`;
        pendingTableCaption = null;
        tableCount += 1;
        paragraphs.push(
          `[[table:${caption}]]\n${normalizedRows.map((r) => r.join('\t')).join('\n')}\n[[/table]]`,
        );
        prevLine = filteredLines[endIdx - 1];
        idx = endIdx;
        continue;
      }
    }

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

    const normalizedText = isBullet
      ? line.text.replace(/^[•▪▫➢➤►]\s*/, '- ')
      : line.text;

    currentPara.push(normalizedText);
    prevLine = line;
    idx += 1;
  }

  flushPara();
  return { text: paragraphs.join('\n\n'), figureCaptions, tableCount };
}

function imageObjectToPngDataUrl(imgObj: any): { dataUrl: string; width: number; height: number } | null {
  if (typeof document === 'undefined' || !imgObj) return null;
  const width = Number(imgObj.width || imgObj.bitmap?.width || 0);
  const height = Number(imgObj.height || imgObj.bitmap?.height || 0);
  if (width < 65 || height < 65) return null;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  try {
    if (imgObj.bitmap) {
      ctx.drawImage(imgObj.bitmap, 0, 0, width, height);
      return { dataUrl: canvas.toDataURL('image/png'), width, height };
    }
    if (imgObj.data && imgObj.data.length > 0) {
      const src: Uint8ClampedArray | Uint8Array = imgObj.data;
      const rgba = new Uint8ClampedArray(width * height * 4);
      const pixelCount = width * height;
      if (src.length === pixelCount * 4) {
        rgba.set(src);
      } else if (src.length === pixelCount * 3) {
        for (let i = 0, j = 0; i < pixelCount; i++, j += 3) {
          rgba[i * 4] = src[j];
          rgba[i * 4 + 1] = src[j + 1];
          rgba[i * 4 + 2] = src[j + 2];
          rgba[i * 4 + 3] = 255;
        }
      } else if (src.length === pixelCount) {
        for (let i = 0; i < pixelCount; i++) {
          rgba[i * 4] = src[i];
          rgba[i * 4 + 1] = src[i];
          rgba[i * 4 + 2] = src[i];
          rgba[i * 4 + 3] = 255;
        }
      } else {
        return null;
      }
      ctx.putImageData(new ImageData(rgba, width, height), 0, 0);
      return { dataUrl: canvas.toDataURL('image/png'), width, height };
    }
  } catch {
    return null;
  }
  return null;
}

async function extractPageVisualAssets(
  page: pdfjsLib.PDFPageProxy,
  pageNumber: number,
  figureCaptions: string[],
): Promise<ThesisMediaAsset[]> {
  if (typeof document === 'undefined') return [];
  const assets: ThesisMediaAsset[] = [];

  try {
    const ops = await page.getOperatorList();
    const seen = new Set<string>();
    for (let i = 0; i < ops.fnArray.length && assets.length < 3; i++) {
      const fn = ops.fnArray[i];
      if (fn === pdfjsLib.OPS.paintImageXObject || fn === pdfjsLib.OPS.paintImageMaskXObject) {
        const objName = String(ops.argsArray[i]?.[0] ?? '');
        if (!objName || seen.has(objName)) continue;
        seen.add(objName);
        try {
          const imgObj = page.objs.has(objName) ? page.objs.get(objName) : null;
          const converted = imageObjectToPngDataUrl(imgObj);
          if (converted) {
            assets.push({
              id: `pdf_p${pageNumber}_img${assets.length + 1}`,
              filename: `pdf-page-${pageNumber}-img-${assets.length + 1}.png`,
              mimeType: 'image/png',
              dataBase64: converted.dataUrl,
              width: converted.width,
              height: converted.height,
            });
          }
        } catch {
          // Skip unreadable image object
        }
      }
    }
  } catch {
    // Ignore operator list errors
  }

  // Fallback for vector charts/diagrams: if the page has a Figure/Chart caption but no raster image was found
  if (assets.length === 0 && figureCaptions.length > 0) {
    try {
      const viewport = page.getViewport({ scale: 1.35 });
      const fullCanvas = document.createElement('canvas');
      fullCanvas.width = Math.floor(viewport.width);
      fullCanvas.height = Math.floor(viewport.height);
      const fullCtx = fullCanvas.getContext('2d');
      if (fullCtx) {
        await page.render({ canvasContext: fullCtx, viewport, canvas: fullCanvas }).promise;
        // Crop center figure/chart band (20%..72% vertical) to avoid header/footer clutter
        const cropY = Math.floor(fullCanvas.height * 0.18);
        const cropH = Math.floor(fullCanvas.height * 0.56);
        const cropCanvas = document.createElement('canvas');
        cropCanvas.width = fullCanvas.width;
        cropCanvas.height = cropH;
        const cropCtx = cropCanvas.getContext('2d');
        if (cropCtx) {
          cropCtx.drawImage(fullCanvas, 0, cropY, fullCanvas.width, cropH, 0, 0, fullCanvas.width, cropH);
          assets.push({
            id: `pdf_p${pageNumber}_chart1`,
            filename: `pdf-page-${pageNumber}-chart-1.png`,
            mimeType: 'image/png',
            dataBase64: cropCanvas.toDataURL('image/png'),
            width: cropCanvas.width,
            height: cropCanvas.height,
          });
        }
      }
    } catch {
      // Ignore canvas render errors
    }
  }

  return assets;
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
  const extractMedia = options.extractMediaAndTables !== false;

  try {
    for (let p = from; p <= to; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const { text, figureCaptions, tableCount } = reconstructPageLines(
        content.items as unknown as TextItemLike[],
        options,
      );
      const mediaAssets = extractMedia
        ? await extractPageVisualAssets(page, p, figureCaptions)
        : [];

      let enrichedText = text;
      if (mediaAssets.length > 0) {
        const figMarkdown = mediaAssets
          .map((asset, idx) => `![${figureCaptions[idx] || `تصویر صفحه ${p}`}](media:${asset.id})`)
          .join('\n\n');
        enrichedText = enrichedText ? `${enrichedText}\n\n${figMarkdown}` : figMarkdown;
      }

      pages.push({ pageNumber: p, text: enrichedText, mediaAssets, tableCount });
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
  let currentMedia: ThesisMediaAsset[] = [];
  let currentTableCount = 0;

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
      mediaAssets: currentMedia,
      tableCount: currentTableCount,
    });
  };

  for (const page of pages) {
    if (!page.text.trim()) continue;
    const blocks = page.text.split(/\n{2,}/);
    let pageMediaAttached = false;

    for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
      const blk = blocks[bIdx].trim();
      if (!blk) continue;
      const firstLine = blk.split('\n')[0]?.trim() ?? '';

      if (firstLine.length > 2 && firstLine.length < 100 && CHAPTER_HEADING_RE.test(firstLine)) {
        if (currentBlocks.length > 0) {
          flush();
          currentBlocks = [];
          currentMedia = [];
          currentTableCount = 0;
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

      if (
        bIdx === 0 &&
        currentBlocks.length > 0 &&
        !LIST_ITEM_START_RE.test(blk) &&
        !blk.startsWith('#') &&
        !blk.startsWith('[[table:') &&
        !blk.startsWith('![') &&
        !/[.؟!؛:]$/.test(currentBlocks[currentBlocks.length - 1])
      ) {
        currentBlocks[currentBlocks.length - 1] = `${currentBlocks[currentBlocks.length - 1]} ${blk}`;
        currentEnd = page.pageNumber;
        continue;
      }

      currentEnd = page.pageNumber;
      currentBlocks.push(blk);
    }

    if (!pageMediaAttached) {
      currentMedia.push(...page.mediaAssets);
      currentTableCount += page.tableCount;
      pageMediaAttached = true;
    }
  }

  flush();

  if (sections.length === 0) {
    const combined = pages.map((p) => p.text).filter(Boolean).join('\n\n');
    const allMedia = pages.flatMap((p) => p.mediaAssets);
    const totalTables = pages.reduce((s, p) => s + p.tableCount, 0);
    return combined
      ? [
          {
            id: 'sec_1',
            title: `متن استخراج‌شده (صفحه ${pages[0]?.pageNumber ?? 1} تا ${pages[pages.length - 1]?.pageNumber ?? 1})`,
            startPage: pages[0]?.pageNumber ?? 1,
            endPage: pages[pages.length - 1]?.pageNumber ?? 1,
            body: combined,
            wordCount: combined.split(/\s+/).filter(Boolean).length,
            mediaAssets: allMedia,
            tableCount: totalTables,
          },
        ]
      : [];
  }

  return sections;
}
