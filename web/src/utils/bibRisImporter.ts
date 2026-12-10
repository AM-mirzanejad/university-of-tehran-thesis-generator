import type { CustomReferenceItem } from '@generator/index';

/**
 * Parses BibTeX (.bib) or RIS (.ris) bibliography text from Zotero, Mendeley,
 * EndNote, or Google Scholar into CustomReferenceItem[].
 */
export function parseBibOrRisText(raw: string): CustomReferenceItem[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (/^TY\s{1,2}-/m.test(trimmed)) {
    return parseRis(trimmed);
  }
  return parseBibtex(trimmed);
}

function parseBibtex(raw: string): CustomReferenceItem[] {
  const items: CustomReferenceItem[] = [];
  const entryRe = /@(\w+)\s*\{\s*([^,\s]+)\s*,([\s\S]*?)\n\s*\}/g;
  let match: RegExpExecArray | null;

  const extractField = (body: string, name: string): string => {
    const re = new RegExp(`${name}\\s*=\\s*(?:\\{([\\s\\S]*?)\\}|"([\\s\\S]*?)"|([0-9]{4}))`, 'i');
    const m = body.match(re);
    return (m?.[1] ?? m?.[2] ?? m?.[3] ?? '').replace(/\s+/g, ' ').trim();
  };

  while ((match = entryRe.exec(raw)) !== null) {
    const rawType = match[1].toLowerCase();
    const key = match[2].trim();
    const body = match[3];

    const type: CustomReferenceItem['type'] =
      rawType === 'article'
        ? 'article'
        : rawType === 'book'
          ? 'book'
          : rawType === 'inproceedings' || rawType === 'conference'
            ? 'inproceedings'
            : 'misc';

    const author = extractField(body, 'author') || 'نویسنده نامشخص';
    const title = extractField(body, 'title') || key;
    const venue =
      extractField(body, 'journal') ||
      extractField(body, 'booktitle') ||
      extractField(body, 'publisher') ||
      'نشریه علمی';
    const year = extractField(body, 'year') || '2025';
    const url = extractField(body, 'url') || undefined;

    items.push({
      id: `bib_${Date.now().toString(36)}_${items.length + 1}`,
      key,
      type,
      author,
      title,
      venue,
      year,
      ...(url ? { url } : {}),
    });
  }

  return items;
}

function parseRis(raw: string): CustomReferenceItem[] {
  const records = raw.split(/\nER\s{1,2}-/).filter((r) => /TY\s{1,2}-/.test(r));
  const items: CustomReferenceItem[] = [];

  for (const rec of records) {
    const lines = rec.split(/\r?\n/);
    let ty = 'JOUR';
    const authors: string[] = [];
    let title = '';
    let venue = '';
    let year = '';
    let url = '';

    for (const line of lines) {
      const m = line.match(/^([A-Z0-9]{2})\s{1,2}-\s*(.*)$/);
      if (!m) continue;
      const tag = m[1];
      const val = m[2].trim();
      if (tag === 'TY') ty = val.toUpperCase();
      else if (tag === 'AU' || tag === 'A1') authors.push(val);
      else if (tag === 'TI' || tag === 'T1') title = title || val;
      else if (tag === 'JO' || tag === 'JF' || tag === 'T2' || tag === 'PB') venue = venue || val;
      else if (tag === 'PY' || tag === 'Y1') {
        const ym = val.match(/\d{4}/);
        if (ym) year = ym[0];
      } else if (tag === 'UR') url = url || val;
    }

    if (!title && authors.length === 0) continue;
    const firstAuthorLast = (authors[0] || 'Ref').split(/[, ]+/)[0]?.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '') || 'Ref';
    const key = `${firstAuthorLast}${year || '2025'}_${items.length + 1}`;
    const type: CustomReferenceItem['type'] =
      ty === 'BOOK' ? 'book' : ty === 'CONF' || ty === 'CPAPER' ? 'inproceedings' : ty === 'JOUR' ? 'article' : 'misc';

    items.push({
      id: `ris_${Date.now().toString(36)}_${items.length + 1}`,
      key,
      type,
      author: authors.join('، ') || 'نویسنده نامشخص',
      title: title || key,
      venue: venue || 'نشریه علمی',
      year: year || '2025',
      ...(url ? { url } : {}),
    });
  }

  return items;
}
