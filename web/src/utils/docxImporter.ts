import JSZip from 'jszip';

export interface ImportedDocxResult {
  suggestedTitleFa: string;
  body: string;
  stats: {
    paragraphs: number;
    headings: number;
    tables: number;
  };
}

function extractParagraphText(pEl: Element): string {
  const texts = Array.from(pEl.getElementsByTagNameNS('*', 't')).map((t) => t.textContent ?? '');
  return texts.join('').trim();
}

/**
 * Parses a Microsoft Word (.docx) file completely client-side using JSZip and DOMParser,
 * converting headings, paragraphs, and tables into Thesis Studio chapter syntax.
 */
export async function importDocxFileToStudio(file: File): Promise<ImportedDocxResult> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('فایل انتخاب‌شده یک سند معتبر Word (.docx) نیست.');
  }

  const xmlText = await docFile.async('string');
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const bodyEl = doc.getElementsByTagNameNS('*', 'body')[0];
  if (!bodyEl) {
    throw new Error('محتوای قابل خواندن در فایل Word یافت نشد.');
  }

  const out: string[] = [];
  let paragraphs = 0;
  let headings = 0;
  let tables = 0;

  for (const child of Array.from(bodyEl.children)) {
    const localName = child.localName;

    if (localName === 'p') {
      const text = extractParagraphText(child);
      if (!text) continue;

      const pStyle = child.getElementsByTagNameNS('*', 'pStyle')[0];
      const styleVal = (pStyle?.getAttribute('w:val') ?? pStyle?.getAttribute('val') ?? '').toLowerCase();

      if (styleVal.includes('heading1') || styleVal === '1' || styleVal.includes('title')) {
        headings += 1;
        out.push(`## ${text}`);
      } else if (styleVal.includes('heading2') || styleVal.includes('heading3') || styleVal === '2' || styleVal === '3') {
        headings += 1;
        out.push(`### ${text}`);
      } else {
        paragraphs += 1;
        out.push(text);
      }
    } else if (localName === 'tbl') {
      const rows: string[][] = [];
      for (const tr of Array.from(child.getElementsByTagNameNS('*', 'tr'))) {
        const cells = Array.from(tr.getElementsByTagNameNS('*', 'tc')).map((tc) => {
          const cellPs = Array.from(tc.getElementsByTagNameNS('*', 'p')).map(extractParagraphText).filter(Boolean);
          return cellPs.join(' ').replace(/\t/g, ' ') || '-';
        });
        if (cells.length > 0) rows.push(cells);
      }
      if (rows.length > 0) {
        tables += 1;
        out.push(`[[table:جدول واردشده ${tables}]]\n${rows.map((r) => r.join('\t')).join('\n')}\n[[/table]]`);
      }
    }
  }

  return {
    suggestedTitleFa: file.name.replace(/\.docx$/i, '').slice(0, 80) || 'فصل واردشده از Word',
    body: out.join('\n\n'),
    stats: { paragraphs, headings, tables },
  };
}
