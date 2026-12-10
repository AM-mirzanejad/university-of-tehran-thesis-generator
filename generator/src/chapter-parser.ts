import { escapeLatex } from './latex-escape.js';
import { getChaptersForProfile, getFacultyProfile } from './profiles.js';
import type {
  CitationStyleId,
  CustomReferenceItem,
  DegreeId,
  DegreeTrack,
  DocumentLanguage,
  GlossaryTermItem,
  SymbolAbbreviationItem,
  ThesisChapterDraft,
  ThesisFormInput,
  ThesisMediaAsset,
} from './types.js';

export type CalloutKind = 'theorem' | 'definition' | 'lemma' | 'example' | 'remark';
export type BlockAlign = 'right' | 'center' | 'left' | 'justify';
export type BlockDir = 'rtl' | 'ltr';

export type ChapterBlock =
  | { type: 'heading2'; text: string }
  | { type: 'heading3'; text: string }
  | { type: 'math'; tex: string }
  | { type: 'figure'; mediaId: string; caption: string }
  | { type: 'subfigures'; caption: string; items: Array<{ mediaId: string; caption: string }> }
  | { type: 'table'; caption: string; rows: string[][] }
  | { type: 'callout'; kind: CalloutKind; title: string; body: string }
  | { type: 'poem'; couplets: Array<[string, string]> }
  | { type: 'algorithm'; title: string; steps: string[] }
  | { type: 'source'; title: string; body: string }
  | { type: 'quote'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'orderedList'; items: string[] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'pagebreak' }
  | { type: 'paragraph'; text: string; align?: BlockAlign; dir?: BlockDir };

export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'math'; tex: string }
  | { type: 'cite'; key: string }
  | { type: 'gls'; key: string }
  | { type: 'ref'; target: string }
  | { type: 'fn'; text: string };

export interface CrossReferenceTarget {
  key: string;
  label: string;
  latexLabel: string;
  kind: 'figure' | 'table' | 'equation' | 'chapter';
  caption: string;
}

export interface DocumentOutline {
  toc: Array<{ level: 1 | 2 | 3; title: string; chapterIndex: number }>;
  figures: Array<{ number: string; caption: string; mediaId: string }>;
  tables: Array<{ number: string; caption: string }>;
  equations: Array<{ number: string }>;
}

/**
 * Parses a student-editable chapter string into structured blocks for
 * live HTML/PDF preview, Word (.docx) export, and LaTeX (.tex) generation.
 */
export function parseChapterBody(body: string): ChapterBlock[] {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const blocks: ChapterBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Display math block: $$ ... $$
    if (trimmed.startsWith('$$')) {
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        blocks.push({ type: 'math', tex: trimmed.slice(2, -2).trim() });
        i += 1;
        continue;
      }
      const mathLines: string[] = [trimmed.slice(2)];
      i += 1;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        mathLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        mathLines.push(lines[i].trim().slice(0, -2));
        i += 1;
      }
      blocks.push({ type: 'math', tex: mathLines.join('\n').trim() });
      continue;
    }

    // Code block: ```lang ... ```
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || 'text';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Table block: [[table:Caption]] ... [[/table]]
    if (trimmed.startsWith('[[table:') && trimmed.endsWith(']]')) {
      const caption = trimmed.slice('[[table:'.length, -2).trim() || 'جدول';
      const tableLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('[[/table]]')) {
        if (lines[i].trim()) tableLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        const rest = lines[i].trim().slice('[[/table]]'.length).trim();
        if (rest) {
          lines[i] = rest;
        } else {
          i += 1;
        }
      }
      const delimiter = tableLines.some((l) => l.includes('\t')) ? '\t' : '|';
      const rows = tableLines.map((l) =>
        l
          .split(delimiter)
          .map((c) => c.trim())
          .filter((c, idx, arr) => !(delimiter === '|' && (idx === 0 || idx === arr.length - 1) && c === '')),
      );
      if (rows.length > 0) {
        blocks.push({ type: 'table', caption, rows });
      }
      continue;
    }

    // Figure line: ![caption](media:id)
    const figMatch = trimmed.match(/^!\[(.*?)\]\(media:([a-zA-Z0-9_.-]+)\)$/);
    if (figMatch) {
      blocks.push({ type: 'figure', caption: figMatch[1] || 'شکل', mediaId: figMatch[2] });
      i += 1;
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'heading3', text: trimmed.slice(4).trim() });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'heading2', text: trimmed.slice(3).trim() });
      i += 1;
      continue;
    }

    // Quote block
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push({ type: 'quote', text: quoteLines.join('\n') });
      continue;
    }

    // Bullet list
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items: string[] = [];
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        items.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    // Ordered list: 1. item / 2) item
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'orderedList', items });
      continue;
    }

    // Manual page break: :::pagebreak or ---
    if (trimmed === ':::pagebreak' || trimmed === '---') {
      blocks.push({ type: 'pagebreak' });
      i += 1;
      continue;
    }

    // Aligned or directional paragraph block: :::align left|center|right|justify [rtl|ltr] or :::ltr
    const alignMatch = trimmed.match(/^:::(?:align\s+(right|center|left|justify)(?:\s+(rtl|ltr))?|(ltr))$/);
    if (alignMatch) {
      const isLtrShort = alignMatch[3] === 'ltr';
      const align = (isLtrShort ? 'left' : alignMatch[1]) as BlockAlign;
      const dir = (isLtrShort ? 'ltr' : alignMatch[2]) as BlockDir | undefined;
      const bodyLines: string[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') {
        bodyLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const paras = bodyLines
        .join('\n')
        .split(/\n\s*\n+/)
        .map((p) => p.replace(/\n+/g, ' ').trim())
        .filter(Boolean);
      for (const p of paras) {
        blocks.push({ type: 'paragraph', text: p, align, ...(dir ? { dir } : {}) });
      }
      continue;
    }

    // Callout / Poem / Algorithm / Subfigures / Source blocks: :::kind [title] ... :::
    const specialMatch = trimmed.match(
      /^:::(theorem|definition|lemma|example|remark|poem|algorithm|figures|source)(?:\s+(.*))?$/,
    );
    if (specialMatch) {
      const kind = specialMatch[1];
      const title = (specialMatch[2] ?? '').trim();
      const bodyLines: string[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') {
        bodyLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;

      if (kind === 'poem') {
        const couplets: Array<[string, string]> = bodyLines
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => {
            const parts = l.split('|').map((s) => s.trim());
            return [parts[0] ?? '', parts[1] ?? ''] as [string, string];
          });
        blocks.push({ type: 'poem', couplets });
      } else if (kind === 'algorithm') {
        blocks.push({
          type: 'algorithm',
          title: title || 'الگوریتم پیشنهادی',
          steps: bodyLines.map((l) => l.trimEnd()).filter((l) => l.trim().length > 0),
        });
      } else if (kind === 'figures') {
        const items: Array<{ mediaId: string; caption: string }> = [];
        for (const l of bodyLines) {
          const fm = l.trim().match(/^!\[(.*?)\]\(media:([a-zA-Z0-9_.-]+)\)$/);
          if (fm) items.push({ caption: fm[1] || '', mediaId: fm[2] });
        }
        if (items.length > 0) {
          blocks.push({ type: 'subfigures', caption: title || 'مقایسه تصاویر', items });
        }
      } else if (kind === 'source') {
        blocks.push({ type: 'source', title: title || 'متن مرجع', body: bodyLines.join('\n').trim() });
      } else {
        blocks.push({ type: 'callout', kind: kind as CalloutKind, title, body: bodyLines.join('\n').trim() });
      }
      continue;
    }

    // Normal paragraph (collect until blank line or block starter)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next.startsWith('## ') ||
        next.startsWith('### ') ||
        next.startsWith('$$') ||
        next.startsWith('```') ||
        next.startsWith('[[table:') ||
        next.startsWith(':::') ||
        next.startsWith('![') ||
        next === '---' ||
        next.startsWith('> ') ||
        next.startsWith('- ') ||
        next.startsWith('* ') ||
        /^\d+[.)]\s+/.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  return blocks;
}

export function extractDocumentOutline(chapters: ThesisChapterDraft[], lang: DocumentLanguage = 'fa'): DocumentOutline {
  const toc: DocumentOutline['toc'] = [];
  const figures: DocumentOutline['figures'] = [];
  const tables: DocumentOutline['tables'] = [];
  const equations: DocumentOutline['equations'] = [];

  chapters.forEach((ch, idx) => {
    const chNum = idx + 1;
    const chTitle = lang === 'en' ? ch.titleEn || ch.titleFa : ch.titleFa || ch.titleEn;
    toc.push({ level: 1, title: chTitle, chapterIndex: chNum });

    let figCount = 0;
    let tabCount = 0;
    let eqCount = 0;
    for (const block of parseChapterBody(ch.body)) {
      if (block.type === 'heading2') {
        toc.push({ level: 2, title: block.text, chapterIndex: chNum });
      } else if (block.type === 'heading3') {
        toc.push({ level: 3, title: block.text, chapterIndex: chNum });
      } else if (block.type === 'figure') {
        figCount += 1;
        figures.push({ number: `${chNum}-${figCount}`, caption: block.caption, mediaId: block.mediaId });
      } else if (block.type === 'subfigures') {
        figCount += 1;
        figures.push({ number: `${chNum}-${figCount}`, caption: block.caption, mediaId: block.items[0]?.mediaId ?? '' });
      } else if (block.type === 'table') {
        tabCount += 1;
        tables.push({ number: `${chNum}-${tabCount}`, caption: block.caption });
      } else if (block.type === 'math') {
        eqCount += 1;
        equations.push({ number: `${chNum}-${eqCount}` });
      }
    }
  });

  return { toc, figures, tables, equations };
}

export function extractCrossReferenceTargets(
  chapters: ThesisChapterDraft[],
  lang: DocumentLanguage = 'fa',
): Record<string, CrossReferenceTarget> {
  const targets: Record<string, CrossReferenceTarget> = {};
  const isEn = lang === 'en';

  chapters.forEach((ch, idx) => {
    const chNum = idx + 1;
    const chTitle = isEn ? ch.titleEn || ch.titleFa : ch.titleFa || ch.titleEn;
    const chKey = `ch:${chNum}`;
    targets[chKey] = {
      key: chKey,
      label: isEn ? `Chapter ${chNum}` : `فصل ${chNum}`,
      latexLabel: `chap:${ch.id}`,
      kind: 'chapter',
      caption: chTitle,
    };

    let figCount = 0;
    let tabCount = 0;
    let eqCount = 0;
    for (const block of parseChapterBody(ch.body)) {
      if (block.type === 'figure' || block.type === 'subfigures') {
        figCount += 1;
        const k = `fig:${chNum}-${figCount}`;
        targets[k] = {
          key: k,
          label: isEn ? `Figure ${chNum}-${figCount}` : `شکل ${chNum}-${figCount}`,
          latexLabel: `fig:${ch.id}-${figCount}`,
          kind: 'figure',
          caption: block.caption,
        };
      } else if (block.type === 'table') {
        tabCount += 1;
        const k = `tab:${chNum}-${tabCount}`;
        targets[k] = {
          key: k,
          label: isEn ? `Table ${chNum}-${tabCount}` : `جدول ${chNum}-${tabCount}`,
          latexLabel: `tab:${ch.id}-${tabCount}`,
          kind: 'table',
          caption: block.caption,
        };
      } else if (block.type === 'math') {
        eqCount += 1;
        const k = `eq:${chNum}-${eqCount}`;
        targets[k] = {
          key: k,
          label: isEn ? `Equation (${chNum}-${eqCount})` : `رابطه (${chNum}-${eqCount})`,
          latexLabel: `eq:${ch.id}-${eqCount}`,
          kind: 'equation',
          caption: block.tex.slice(0, 40),
        };
      }
    }
  });

  return targets;
}

export function parseInlineTokens(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern =
    /@cite\[([a-zA-Z0-9_:.-]+)\]|@gls\[([a-zA-Z0-9_:.-]+)\]|@ref\[([a-zA-Z0-9_:.-]+)\]|@fn\[([^\]]+)\]|(?<!\$)\$([^$\n]+)\$(?!\$)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ type: 'cite', key: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: 'gls', key: match[2] });
    } else if (match[3] !== undefined) {
      tokens.push({ type: 'ref', target: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'fn', text: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ type: 'math', tex: match[5] });
    } else if (match[6] !== undefined) {
      tokens.push({ type: 'bold', value: match[6] });
    } else if (match[7] !== undefined) {
      tokens.push({ type: 'italic', value: match[7] });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }
  return tokens;
}

function isPureLatinText(s: string): boolean {
  return /^[\x00-\x7F]+$/.test(s.trim());
}

function inlineTextToLatex(
  text: string,
  crossRefs: Record<string, CrossReferenceTarget> = {},
): string {
  return parseInlineTokens(text)
    .map((tok) => {
      if (tok.type === 'text') return escapeLatex(tok.value);
      if (tok.type === 'bold') return `\\textbf{${escapeLatex(tok.value)}}`;
      if (tok.type === 'italic') return `\\textit{${escapeLatex(tok.value)}}`;
      if (tok.type === 'math') return `$${tok.tex}$`;
      if (tok.type === 'cite') return `\\cite{${tok.key}}`;
      if (tok.type === 'gls') return `\\gls{${tok.key}}`;
      if (tok.type === 'ref') {
        const target = crossRefs[tok.target];
        return target ? `\\ref{${target.latexLabel}}` : `\\ref{${tok.target}}`;
      }
      if (tok.type === 'fn') {
        const escaped = escapeLatex(tok.text);
        return isPureLatinText(tok.text) ? `\\LTRfootnote{${escaped}}` : `\\footnote{${escaped}}`;
      }
      return '';
    })
    .join('');
}

export function countChapterWords(body: string): number {
  const cleaned = body
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[.*?\]\(media:[^)]+\)/g, ' ')
    .replace(/\[\[\/?table(?::[^\]]*)?\]\]/g, ' ')
    .replace(/:::(?:theorem|definition|lemma|example|remark|align|ltr|pagebreak)?[^\n]*/g, ' ')
    .replace(/@(?:cite|gls|ref)\[[^\]]+\]/g, ' ')
    .replace(/@fn\[([^\]]+)\]/g, ' $1 ')
    .replace(/[#>*_`|\-]/g, ' ');
  return cleaned.trim().split(/\s+/).filter(Boolean).length;
}

export function renderChapterDraftToLatex(
  draft: ThesisChapterDraft,
  input: ThesisFormInput,
  mediaAssets: ThesisMediaAsset[] = [],
  crossRefs: Record<string, CrossReferenceTarget> = {},
): string {
  const isEn = input.mainLanguage === 'en';
  const chapterTitle = isEn ? draft.titleEn || draft.titleFa : draft.titleFa || draft.titleEn;
  const blocks = parseChapterBody(draft.body);
  const mediaById = new Map(mediaAssets.map((m) => [m.id, m]));

  const out: string[] = [
    `% !TeX root=../main.tex`,
    `\\chapter{${escapeLatex(chapterTitle)}}\\label{chap:${draft.id}}`,
    '',
  ];

  let eqCount = 0;
  let figCount = 0;
  let tabCount = 0;

  for (const block of blocks) {
    if (block.type === 'heading2') {
      out.push(`\\section{${escapeLatex(block.text)}}`, '');
    } else if (block.type === 'heading3') {
      out.push(`\\subsection{${escapeLatex(block.text)}}`, '');
    } else if (block.type === 'paragraph') {
      let texBody = inlineTextToLatex(block.text, crossRefs);
      if (block.dir === 'ltr' && !isEn) {
        texBody = `\\begin{latin}\n${texBody}\n\\end{latin}`;
      }
      if (block.align === 'center') {
        out.push(`\\begin{center}`, texBody, `\\end{center}`, '');
      } else if (block.align === 'left') {
        out.push(`\\begin{flushleft}`, texBody, `\\end{flushleft}`, '');
      } else if (block.align === 'right') {
        out.push(`\\begin{flushright}`, texBody, `\\end{flushright}`, '');
      } else {
        out.push(texBody, '');
      }
    } else if (block.type === 'quote') {
      out.push(`\\begin{quote}`, inlineTextToLatex(block.text, crossRefs), `\\end{quote}`, '');
    } else if (block.type === 'callout') {
      const titleOpt = block.title ? `[${escapeLatex(block.title)}]` : '';
      out.push(`\\begin{${block.kind}}${titleOpt}`, inlineTextToLatex(block.body, crossRefs), `\\end{${block.kind}}`, '');
    } else if (block.type === 'poem') {
      out.push(`\\begin{center}`, `\\begin{tabular}{cc}`);
      for (const [m1, m2] of block.couplets) {
        out.push(`\t${escapeLatex(m1)} & \\quad ${escapeLatex(m2)} \\\\`);
      }
      out.push(`\\end{tabular}`, `\\end{center}`, '');
    } else if (block.type === 'algorithm') {
      out.push(
        `\\begin{framed}`,
        `\\noindent\\textbf{${escapeLatex(block.title)}}\\\\[4pt]`,
        `\\begin{enumerate}`,
      );
      for (const step of block.steps) {
        out.push(`\t\\item ${inlineTextToLatex(step, crossRefs)}`);
      }
      out.push(`\\end{enumerate}`, `\\end{framed}`, '');
    } else if (block.type === 'source') {
      out.push(
        `\\begin{quote}`,
        `\\textbf{${escapeLatex(block.title)}:} ${inlineTextToLatex(block.body, crossRefs)}`,
        `\\end{quote}`,
        '',
      );
    } else if (block.type === 'subfigures') {
      figCount += 1;
      const frac = block.items.length >= 3 ? '0.31' : '0.46';
      out.push(`\\begin{figure}[htbp]`, `\t\\centering`);
      block.items.forEach((item, idx) => {
        const asset = mediaById.get(item.mediaId);
        const imageRef = asset ? asset.filename.replace(/\.[^.]+$/, '') : 'lion';
        out.push(
          `\t\\begin{minipage}{${frac}\\textwidth}`,
          `\t\t\\centering`,
          `\t\t\\includegraphics[width=\\textwidth]{${imageRef}}`,
          ...(item.caption ? [`\t\t\\\\{\\small ${escapeLatex(item.caption)}}`] : []),
          `\t\\end{minipage}${idx < block.items.length - 1 ? '\\hfill' : ''}`,
        );
      });
      out.push(`\t\\caption{${escapeLatex(block.caption)}}`, `\t\\label{fig:${draft.id}-${figCount}}`, `\\end{figure}`, '');
    } else if (block.type === 'list') {
      out.push(`\\begin{itemize}`);
      for (const item of block.items) {
        out.push(`\t\\item ${inlineTextToLatex(item, crossRefs)}`);
      }
      out.push(`\\end{itemize}`, '');
    } else if (block.type === 'orderedList') {
      out.push(`\\begin{enumerate}`);
      for (const item of block.items) {
        out.push(`\t\\item ${inlineTextToLatex(item, crossRefs)}`);
      }
      out.push(`\\end{enumerate}`, '');
    } else if (block.type === 'math') {
      eqCount += 1;
      out.push(
        `\\begin{equation}`,
        `\t${block.tex}`,
        `\t\\label{eq:${draft.id}-${eqCount}}`,
        `\\end{equation}`,
        '',
      );
    } else if (block.type === 'figure') {
      figCount += 1;
      const asset = mediaById.get(block.mediaId);
      const imageRef = asset ? asset.filename.replace(/\.[^.]+$/, '') : block.mediaId === 'sample-lion' ? 'lion' : 'lion';
      out.push(
        `\\begin{figure}[htbp]`,
        `\t\\centering`,
        `\t\\includegraphics[width=0.65\\textwidth]{${imageRef}}`,
        `\t\\caption{${escapeLatex(block.caption)}}`,
        `\t\\label{fig:${draft.id}-${figCount}}`,
        `\\end{figure}`,
        '',
      );
    } else if (block.type === 'table') {
      tabCount += 1;
      const colCount = Math.max(...block.rows.map((r) => r.length));
      const colSpec = `|${Array(colCount).fill('>{\\centering\\arraybackslash}X').join('|')}|`;
      out.push(
        `\\begin{table}[htbp]`,
        `\t\\centering`,
        `\t\\renewcommand{\\arraystretch}{1.35}`,
        `\t\\caption{${escapeLatex(block.caption)}}`,
        `\t\\label{tab:${draft.id}-${tabCount}}`,
        `\t\\begin{tabularx}{\\textwidth}{${colSpec}}`,
        `\t\t\\hline`,
      );
      block.rows.forEach((row, rIdx) => {
        const padded = Array.from({ length: colCount }, (_, cIdx) => inlineTextToLatex(row[cIdx] ?? '', crossRefs));
        const line = rIdx === 0 ? padded.map((c) => `\\textbf{${c}}`).join(' & ') : padded.join(' & ');
        out.push(`\t\t${line} \\\\`, `\t\t\\hline`);
      });
      out.push(`\t\\end{tabularx}`, `\\end{table}`, '');
    } else if (block.type === 'code') {
      out.push(`\\begin{lstlisting}[language=${block.lang}]`, block.code, `\\end{lstlisting}`, '');
    } else if (block.type === 'pagebreak') {
      out.push(`\\clearpage`, '');
    }
  }

  return out.join('\n');
}

/**
 * Serializes structured ChapterBlock[] back into canonical Studio Markdown.
 * Enables lossless round-tripping when editing blocks directly inside Live Preview.
 */
export function serializeChapterBlocks(blocks: ChapterBlock[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'heading2':
          return `## ${block.text}`;
        case 'heading3':
          return `### ${block.text}`;
        case 'math':
          return `$$\n${block.tex}\n$$`;
        case 'figure':
          return `![${block.caption}](media:${block.mediaId})`;
        case 'subfigures':
          return [
            `:::figures ${block.caption}`,
            ...block.items.map((item) => `![${item.caption}](media:${item.mediaId})`),
            ':::',
          ].join('\n');
        case 'table':
          return [
            `[[table:${block.caption}]]`,
            ...block.rows.map((r) => r.join('\t')),
            '[[/table]]',
          ].join('\n');
        case 'callout':
          return [
            `:::${block.kind}${block.title ? ` ${block.title}` : ''}`,
            block.body,
            ':::',
          ].join('\n');
        case 'poem':
          return [
            ':::poem',
            ...block.couplets.map(([m1, m2]) => `${m1} | ${m2}`),
            ':::',
          ].join('\n');
        case 'algorithm':
          return [
            `:::algorithm ${block.title}`,
            ...block.steps,
            ':::',
          ].join('\n');
        case 'source':
          return [
            `:::source ${block.title}`,
            block.body,
            ':::',
          ].join('\n');
        case 'quote':
          return block.text
            .split('\n')
            .map((l) => `> ${l}`)
            .join('\n');
        case 'list':
          return block.items.map((item) => `- ${item}`).join('\n');
        case 'orderedList':
          return block.items.map((item, idx) => `${idx + 1}. ${item}`).join('\n');
        case 'code':
          return `\`\`\`${block.lang}\n${block.code}\n\`\`\``;
        case 'pagebreak':
          return ':::pagebreak';
        case 'paragraph':
          if (block.dir === 'ltr' && (!block.align || block.align === 'left')) {
            return `:::ltr\n${block.text}\n:::`;
          }
          if (block.align || block.dir) {
            return `:::align ${block.align ?? 'right'}${block.dir ? ` ${block.dir}` : ''}\n${block.text}\n:::`;
          }
          return block.text;
      }
    })
    .join('\n\n');
}

export function createDefaultChapterDrafts(
  degree: DegreeId,
  track: DegreeTrack = 'science',
  lang: DocumentLanguage = 'fa',
  subjectFa = '',
  titleFa = '',
): ThesisChapterDraft[] {
  const specs = getChaptersForProfile(degree, track);
  return specs.map((spec, idx) => {
    if (lang === 'en') {
      if (idx === 0) {
        return {
          ...spec,
          body: `## Problem Statement\nThis chapter introduces the research problem and motivation in ${subjectFa || 'the target domain'}.\n\n## Sample Equation\n$$\n\\mathcal{L}(\\theta) = \\frac{1}{N} \\sum_{i=1}^{N} \\ell(f_{\\theta}(x_i), y_i) + \\lambda \\|\\theta\\|_2^2\n$$\n\n## Objectives\n- Define a clear methodology and baseline.\n- Evaluate results quantitatively and qualitatively @cite[Amintoosi09precise].`,
        };
      }
      if (idx === 1) {
        return {
          ...spec,
          body: `## Related Work\nSummarize prior literature and compare key approaches in Table 2-1 @cite[Gonzalez02book].\n\n[[table:Comparison of Baseline and Proposed Methods]]\nMethod\tAccuracy (%)\tComplexity\nBaseline Model\t86.4\tO(n log n)\nProposed Method\t92.1\tO(n)\n[[/table]]`,
        };
      }
      if (idx === 2) {
        return {
          ...spec,
          body: `## Methodology and Architecture\nDescribe your system design or experimental setup here.\n\n![Sample System Diagram](media:sample-lion)`,
        };
      }
      return {
        ...spec,
        body: `## Findings and Discussion\nWrite your evaluation, discussion, and future directions for this chapter.`,
      };
    }

    if (idx === 0) {
      return {
        ...spec,
        body: `## مقدمه و بیان مسئله\nاین پژوهش در رشتهٔ ${subjectFa || 'مربوطه'} با موضوع «${titleFa || 'عنوان پایان‌نامه'}» تدوین شده است. تمامی بخش‌ها، فرمول‌ها، جدول‌ها و تصاویر این فصل مستقیماً از ویرایشگر آنلاین به فایل نهایی Word و LaTeX منتقل می‌شوند @cite[Khalighi87xepersian].\n\n## اهمیت و اهداف پژوهش\n- تبیین دقیق مسئله و شناسایی خلأهای پژوهشی موجود.\n- ارائهٔ روش‌شناسی یا الگوی پیشنهادی قابل ارزیابی.\n- بررسی و تحلیل نتایج به دست آمده در مقایسه با روش‌های مرجع @cite[Amintoosi09precise].\n\n## نمونه فرمول ریاضی و واژه‌نامه\nبرای درج اصطلاح تخصصی در واژه‌نامه انتهای پایان‌نامه می‌توانید از واژهٔ @gls[Optimization] استفاده کنید. یک نمونه رابطهٔ ریاضی در زیر آمده است:\n\n$$\n\\mathcal{L}(\\theta) = \\frac{1}{N} \\sum_{i=1}^{N} \\ell\\left(f_{\\theta}(x_i), y_i\\right) + \\lambda \\|\\theta\\|_2^2\n$$`,
      };
    }
    if (idx === 1) {
      return {
        ...spec,
        body: `## پیشینهٔ پژوهش و مبانی نظری\nدر این فصل پژوهش‌های پیشین بررسی و مقایسه می‌شوند @cite[Baker02limits]. نمونه‌ای از درج جدول خودکار در زیر قرار دارد:\n\n[[table:مقایسهٔ عملکرد روش‌های مرجع و پیشنهادی]]\nروش\tدقت (درصد)\tزمان اجرا\nروش پایه\t۸۶.۴\t۱۲.۳ ثانیه\nروش پیشنهادی\t۹۲.۱\t۷.۸ ثانیه\n[[/table]]`,
      };
    }
    if (idx === 2) {
      return {
        ...spec,
        body: `## طراحی و پیاده‌سازی\nدر این بخش می‌توانید تصاویر، نمودارها و معماری پژوهش خود را با یک کلیک اضافه کنید:\n\n![نمونهٔ تصویر و نمودار پژوهشی](media:sample-lion)`,
      };
    }
    return {
      ...spec,
      body: `## تحلیل نتایج و جمع‌بندی\nیافته‌های کلیدی، محدودیت‌ها و پیشنهادها برای پژوهش‌های آینده را در این فصل بنویسید @cite[Gonzalez02book].`,
    };
  });
}

export function resolveChapterDrafts(input: ThesisFormInput): ThesisChapterDraft[] {
  if (input.chapterDrafts && input.chapterDrafts.length > 0) {
    return input.chapterDrafts;
  }
  const faculty = getFacultyProfile(input.facultyId);
  return createDefaultChapterDrafts(
    input.degree,
    faculty?.degreeTrack ?? 'science',
    input.mainLanguage,
    input.subjectFa,
    input.titleFa,
  );
}

export function createDefaultAppendixDrafts(lang: DocumentLanguage = 'fa'): ThesisChapterDraft[] {
  if (lang === 'en') {
    return [
      {
        id: 'appendix1',
        titleFa: 'پیوست اول',
        titleEn: 'Supplementary Proofs and Data',
        body: '## Additional Experimental Details\nInclude supplementary tables, proofs, questionnaires, or source code listings here.',
      },
    ];
  }
  return [
    {
      id: 'appendix1',
      titleFa: 'داده‌ها و کدهای تکمیلی پژوهش',
      titleEn: 'Supplementary Data and Code',
      body: '## جزئیات پیاده‌سازی و پرسشنامه‌ها\nدر این پیوست می‌توانید کدهای طولانی، جداول داده‌های خام، یا اثبات‌های ریاضی تکمیلی را قرار دهید.',
    },
  ];
}

export function resolveAppendixDrafts(input: ThesisFormInput): ThesisChapterDraft[] {
  if (!input.includeAppendices) return [];
  if (input.appendixDrafts && input.appendixDrafts.length > 0) {
    return input.appendixDrafts;
  }
  return createDefaultAppendixDrafts(input.mainLanguage);
}

export function formatInlineCitation(
  key: string,
  style: CitationStyleId = 'ieeetr-fa',
  references: CustomReferenceItem[] = [],
): string {
  const idx = references.findIndex((r) => r.key === key);
  const ref = idx >= 0 ? references[idx] : undefined;
  if ((style === 'plainnat-fa' || style === 'asa-fa' || style === 'chicago-fa') && ref) {
    const shortAuthor = ref.author.split(/[،,;&]/)[0]?.trim() || ref.author;
    return `(${shortAuthor}، ${ref.year})`;
  }
  if (idx >= 0) {
    return `[${idx + 1}]`;
  }
  return `[${key}]`;
}

export function formatReferenceEntry(
  ref: CustomReferenceItem,
  index: number,
  style: CitationStyleId = 'ieeetr-fa',
): string {
  if (style === 'plainnat-fa' || style === 'asa-fa') {
    return `${ref.author} (${ref.year}). ${ref.title}. ${ref.venue}.`;
  }
  if (style === 'chicago-fa') {
    return `${index + 1}. ${ref.author}. «${ref.title}». ${ref.venue} (${ref.year}).`;
  }
  if (style === 'ieeetr-fa') {
    return `[${index + 1}] ${ref.author}, "${ref.title}," ${ref.venue}, ${ref.year}.`;
  }
  return `[${index + 1}] ${ref.author} (${ref.year}). ${ref.title}. ${ref.venue}.`;
}

export function renderCustomAcronymsTex(items: SymbolAbbreviationItem[]): string {
  if (!items || items.length === 0) return '';
  return items
    .map((item, idx) => {
      const safeKey = item.symbol.replace(/[^a-zA-Z0-9]/g, '') || `sym${idx + 1}`;
      return `\\newacronym{${safeKey}}{${escapeLatex(item.symbol)}}{${escapeLatex(item.meaning)}}`;
    })
    .join('\n');
}

export function renderCustomGlossaryTex(terms: GlossaryTermItem[]): string {
  if (!terms.length) return '';
  return terms
    .map((t) => {
      const safeKey = t.key.replace(/[^a-zA-Z0-9_:-]/g, '') || 'Term';
      return `\\newglossaryentry{${safeKey}}{name={${escapeLatex(t.fa)}},description={${escapeLatex(t.en)}}}`;
    })
    .join('\n');
}

/**
 * Fixes common Persian typography issues (missing ZWNJ / half-space in می/نمی/ها/های/تر/ترین,
 * Arabic ي/ك -> Persian ی/ک, extra spaces before punctuation, and optional Persian digits)
 * while preserving math blocks, code blocks, media IDs, and citation/reference tags intact.
 */
export function persianTypographyFix(text: string, convertDigits = false): string {
  const tokens: Array<{ ph: string; val: string }> = [];
  let idx = 0;
  const hold = (val: string) => {
    const ph = `@@KEEP${idx++}@@`;
    tokens.push({ ph, val });
    return ph;
  };

  let out = text
    .replace(/```[\s\S]*?```/g, hold)
    .replace(/\$\$[\s\S]*?\$\$/g, hold)
    .replace(/\$[^$\n]+\$/g, hold)
    .replace(/!\[[^\]]*\]\(media:[^)]+\)/g, hold)
    .replace(/@(?:cite|gls|ref)\[[^\]]+\]/g, hold);

  out = out
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/(^|[\s،؛.؟!«(])(می|نمی)\s+([\u0600-\u06FF]+)/g, '$1$2\u200c$3')
    .replace(
      /([\u0600-\u06FF]+)\s+(ها|های|هایی|هایم|هایت|هایش|هایمان|هایتان|هایشان|تر|ترین)(?=[\s،؛.؟!»),]|$)/g,
      '$1\u200c$2',
    )
    .replace(/([\u0600-\u06FF]+ه)\s+(ام|ای|است|ایم|اید|اند)(?=[\s،؛.؟!»),]|$)/g, '$1\u200c$2')
    .replace(/\s+([،؛.؟!])/g, '$1')
    .replace(/([،؛])([^\s\n])/g, '$1 $2');

  if (convertDigits) {
    const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    out = out.replace(/[0-9]/g, (d) => faDigits[Number(d)]);
  }

  for (const t of tokens) {
    out = out.replace(t.ph, t.val);
  }
  return out;
}
