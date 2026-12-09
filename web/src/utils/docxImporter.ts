import JSZip from 'jszip';
import type { ThesisChapterDraft, ThesisMediaAsset } from '@generator/index';

export interface ImportedDocxResult {
  suggestedTitleFa: string;
  suggestedAbstractFa?: string;
  body: string;
  chapters: ThesisChapterDraft[];
  mediaAssets: ThesisMediaAsset[];
  stats: {
    chapters: number;
    paragraphs: number;
    headings: number;
    tables: number;
    images: number;
    footnotes: number;
  };
}

const CHAPTER_START_RE =
  /^(?:[-–]?\s*[0-9۰-۹]+\s*[-–.]?\s*)?(?:فصل\s+(?:اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|[۰-۹0-9]+)|Chapter\s+[0-9]+|مقدمه|کلیات|مبانی\s+نظری|پیشینه|روش\s+پژوهش|یافته|نتیجه‌گیری|منابع|مراجع|پیوست)/i;

function extractParagraphText(
  pEl: Element,
  footnotesMap: Map<string, string>,
  relImageMap: Map<string, ThesisMediaAsset>,
): { text: string; footnoteCount: number; images: string[] } {
  const parts: string[] = [];
  let footnoteCount = 0;
  const images: string[] = [];

  const walk = (node: Element) => {
    const name = node.localName;
    if (name === 't') {
      parts.push(node.textContent ?? '');
      return;
    }
    if (name === 'tab') {
      parts.push(' ');
      return;
    }
    if (name === 'br') {
      parts.push('\n');
      return;
    }
    if (name === 'footnoteReference') {
      const fnId = node.getAttribute('w:id') ?? node.getAttribute('id') ?? '';
      const fnText = footnotesMap.get(fnId);
      if (fnText) {
        footnoteCount += 1;
        parts.push(`@fn[${fnText}]`);
      }
      return;
    }
    if (name === 'blip') {
      const embedId =
        node.getAttribute('r:embed') ??
        node.getAttribute('embed') ??
        '';
      const asset = relImageMap.get(embedId);
      if (asset) {
        images.push(`![${asset.filename}](media:${asset.id})`);
      }
      return;
    }
    for (const child of Array.from(node.children)) {
      walk(child);
    }
  };

  walk(pEl);
  return {
    text: parts.join('').replace(/[ \t]{2,}/g, ' ').trim(),
    footnoteCount,
    images,
  };
}

async function extractDocxFootnotes(zip: JSZip): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const fnFile = zip.file('word/footnotes.xml');
  if (!fnFile) return map;

  try {
    const xml = await fnFile.async('string');
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    for (const fnEl of Array.from(doc.getElementsByTagNameNS('*', 'footnote'))) {
      const id = fnEl.getAttribute('w:id') ?? fnEl.getAttribute('id') ?? '';
      if (!id || Number(id) <= 0) continue;
      const texts = Array.from(fnEl.getElementsByTagNameNS('*', 't')).map((t) => t.textContent ?? '');
      const joined = texts.join('').replace(/\s+/g, ' ').trim();
      if (joined) map.set(id, joined);
    }
  } catch {
    // Ignore malformed footnotes.xml
  }
  return map;
}

async function extractDocxImages(zip: JSZip): Promise<{
  relImageMap: Map<string, ThesisMediaAsset>;
  assets: ThesisMediaAsset[];
}> {
  const relImageMap = new Map<string, ThesisMediaAsset>();
  const assets: ThesisMediaAsset[] = [];

  const relsFile = zip.file('word/_rels/document.xml.rels');
  if (!relsFile) return { relImageMap, assets };

  try {
    const relsXml = await relsFile.async('string');
    const doc = new DOMParser().parseFromString(relsXml, 'application/xml');
    let imgIdx = 0;

    for (const rel of Array.from(doc.getElementsByTagNameNS('*', 'Relationship'))) {
      const id = rel.getAttribute('Id') ?? '';
      const target = rel.getAttribute('Target') ?? '';
      if (!id || !target || !/\.(png|jpe?g|webp|gif)$/i.test(target)) continue;

      const normalizedPath = target.startsWith('/') ? target.slice(1) : `word/${target.replace(/^\.\//, '')}`;
      const mediaFile = zip.file(normalizedPath);
      if (!mediaFile) continue;

      const base64 = await mediaFile.async('base64');
      const ext = normalizedPath.split('.').pop()?.toLowerCase() ?? 'png';
      const mimeType = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'webp' ? 'image/webp' : 'image/png';
      imgIdx += 1;
      const asset: ThesisMediaAsset = {
        id: `docx_img_${Date.now().toString(36)}_${imgIdx}`,
        filename: normalizedPath.split('/').pop() || `word-image-${imgIdx}.${ext}`,
        mimeType,
        dataBase64: `data:${mimeType};base64,${base64}`,
      };
      relImageMap.set(id, asset);
      assets.push(asset);
    }
  } catch {
    // Ignore malformed rels
  }

  return { relImageMap, assets };
}

/**
 * Parses a Microsoft Word (.docx) thesis or chapter completely client-side,
 * extracting chapters, headings, paragraphs, footnotes, tables, and embedded images.
 */
export async function importDocxFileToStudio(file: File): Promise<ImportedDocxResult> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('فایل انتخاب‌شده یک سند معتبر Word (.docx) نیست.');
  }

  const footnotesMap = await extractDocxFootnotes(zip);
  const { relImageMap, assets } = await extractDocxImages(zip);

  const xmlText = await docFile.async('string');
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const bodyEl = doc.getElementsByTagNameNS('*', 'body')[0];
  if (!bodyEl) {
    throw new Error('محتوای قابل خواندن در فایل Word یافت نشد.');
  }

  const allBlocks: string[] = [];
  const chapters: Array<{ title: string; blocks: string[] }> = [];
  let currentChapter: { title: string; blocks: string[] } | null = null;
  let suggestedAbstractFa = '';
  let inAbstract = false;

  let paragraphs = 0;
  let headings = 0;
  let tables = 0;
  let footnotes = 0;

  const pushBlock = (blk: string) => {
    allBlocks.push(blk);
    if (!currentChapter) {
      currentChapter = { title: file.name.replace(/\.docx$/i, '').slice(0, 70) || 'فصل واردشده از Word', blocks: [] };
    }
    currentChapter.blocks.push(blk);
  };

  for (const child of Array.from(bodyEl.children)) {
    const localName = child.localName;

    if (localName === 'p') {
      const { text, footnoteCount, images } = extractParagraphText(child, footnotesMap, relImageMap);
      footnotes += footnoteCount;

      for (const imgMd of images) {
        pushBlock(imgMd);
      }

      if (!text) continue;

      const pStyle = child.getElementsByTagNameNS('*', 'pStyle')[0];
      const styleVal = (pStyle?.getAttribute('w:val') ?? pStyle?.getAttribute('val') ?? '').toLowerCase();

      if (/^چکیده$|^abstract$/i.test(text.trim())) {
        inAbstract = true;
        continue;
      }

      const isH1 =
        styleVal.includes('heading1') ||
        styleVal === '1' ||
        styleVal.includes('title') ||
        (text.length < 85 && CHAPTER_START_RE.test(text));

      if (isH1) {
        inAbstract = false;
        headings += 1;
        if (currentChapter && currentChapter.blocks.length > 0) {
          chapters.push(currentChapter);
        }
        currentChapter = { title: text.replace(/^[-–]\s*/, '').trim(), blocks: [] };
        allBlocks.push(`## ${text}`);
      } else if (styleVal.includes('heading2') || styleVal.includes('heading3') || styleVal === '2' || styleVal === '3') {
        inAbstract = false;
        headings += 1;
        pushBlock(styleVal.includes('3') ? `### ${text}` : `## ${text}`);
      } else if (inAbstract && text.length > 30) {
        suggestedAbstractFa = suggestedAbstractFa ? `${suggestedAbstractFa}\n${text}` : text;
        paragraphs += 1;
      } else {
        paragraphs += 1;
        pushBlock(text);
      }
    } else if (localName === 'tbl') {
      inAbstract = false;
      const rows: string[][] = [];
      for (const tr of Array.from(child.getElementsByTagNameNS('*', 'tr'))) {
        const cells = Array.from(tr.getElementsByTagNameNS('*', 'tc')).map((tc) => {
          const cellPs = Array.from(tc.getElementsByTagNameNS('*', 'p'))
            .map((p) => extractParagraphText(p, footnotesMap, relImageMap).text)
            .filter(Boolean);
          return cellPs.join(' ').replace(/\t/g, ' ') || '-';
        });
        if (cells.length > 0) rows.push(cells);
      }
      if (rows.length > 0) {
        tables += 1;
        pushBlock(`[[table:جدول واردشده ${tables}]]\n${rows.map((r) => r.join('\t')).join('\n')}\n[[/table]]`);
      }
    }
  }

  if (currentChapter && currentChapter.blocks.length > 0) {
    chapters.push(currentChapter);
  }

  const normalizedChapters: ThesisChapterDraft[] = chapters.map((ch, idx) => ({
    id: `docx_${Date.now().toString(36)}_${idx + 1}`,
    titleFa: ch.title,
    titleEn: ch.title,
    body: ch.blocks.join('\n\n'),
  }));

  return {
    suggestedTitleFa: file.name.replace(/\.docx$/i, '').slice(0, 80) || 'فصل واردشده از Word',
    ...(suggestedAbstractFa ? { suggestedAbstractFa } : {}),
    body: allBlocks.join('\n\n'),
    chapters: normalizedChapters,
    mediaAssets: assets,
    stats: {
      chapters: normalizedChapters.length,
      paragraphs,
      headings,
      tables,
      images: assets.length,
      footnotes,
    },
  };
}
