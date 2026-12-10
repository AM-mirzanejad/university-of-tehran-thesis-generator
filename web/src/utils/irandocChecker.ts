import { countChapterWords, type ThesisChapterDraft, type ThesisFormInput } from '@generator/index';

export interface IrandocAuditReport {
  abstractWords: number;
  abstractOverLimit: boolean;
  totalBodyWords: number;
  hiddenCharCount: number;
  arabicCharCount: number;
  longSentences: Array<{ chapterTitle: string; sentence: string; wordCount: number }>;
  lowResImages: Array<{ filename: string; width: number; height: number }>;
  readinessScore: number;
}

const HIDDEN_CHAR_RE = /[\u200B\uFEFF\u200E\u200F\u00AD]/g;
const ARABIC_ALT_RE = /[\u064A\u0643\u0649]/g;

export function cleanIrandocHiddenChars(text: string): string {
  return text
    .replace(HIDDEN_CHAR_RE, '')
    .replace(/[\u064A\u0649]/g, 'ی')
    .replace(/\u0643/g, 'ک')
    .replace(/[ \t]{2,}/g, ' ');
}

export function analyzeThesisForIrandoc(
  form: ThesisFormInput,
  chapters: ThesisChapterDraft[],
): IrandocAuditReport {
  const abstractWords = form.abstractFa.trim().split(/\s+/).filter(Boolean).length;
  const abstractOverLimit = abstractWords > 300;
  let totalBodyWords = 0;
  let hiddenCharCount = 0;
  let arabicCharCount = 0;
  const longSentences: IrandocAuditReport['longSentences'] = [];

  for (const ch of chapters) {
    totalBodyWords += countChapterWords(ch.body);
    hiddenCharCount += (ch.body.match(HIDDEN_CHAR_RE) ?? []).length;
    arabicCharCount += (ch.body.match(ARABIC_ALT_RE) ?? []).length;

    const cleanBody = ch.body
      .replace(/\$\$[\s\S]*?\$\$/g, ' ')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/\[\[table:[\s\S]*?\[\[\/table\]\]/g, ' ')
      .replace(/:::[a-z]+[^\n]*\n[\s\S]*?:::/g, ' ');

    const sentences = cleanBody.split(/[.؟!\n]+/);
    for (const s of sentences) {
      const trimmed = s.replace(/^[#>*\-\d.]+\s*/, '').trim();
      const wc = trimmed.split(/\s+/).filter(Boolean).length;
      if (wc >= 32 && longSentences.length < 8) {
        longSentences.push({
          chapterTitle: ch.titleFa,
          sentence: trimmed.length > 140 ? `${trimmed.slice(0, 140)}...` : trimmed,
          wordCount: wc,
        });
      }
    }
  }

  const lowResImages = (form.mediaAssets ?? [])
    .filter((m) => (m.width && m.width < 400) || (m.height && m.height < 250))
    .map((m) => ({
      filename: m.filename,
      width: m.width ?? 0,
      height: m.height ?? 0,
    }));

  let score = 100;
  if (abstractOverLimit || abstractWords < 50) score -= 15;
  if (hiddenCharCount > 0) score -= 20;
  if (arabicCharCount > 0) score -= 15;
  if (longSentences.length > 3) score -= 15;
  if (lowResImages.length > 0) score -= 10;

  return {
    abstractWords,
    abstractOverLimit,
    totalBodyWords,
    hiddenCharCount,
    arabicCharCount,
    longSentences,
    lowResImages,
    readinessScore: Math.max(20, score),
  };
}
