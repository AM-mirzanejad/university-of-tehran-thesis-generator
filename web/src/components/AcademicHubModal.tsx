import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCheck2,
  MessageSquarePlus,
  Plus,
  Presentation,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type {
  ReviewCommentItem,
  SymbolAbbreviationItem,
  ThesisChapterDraft,
  ThesisFormInput,
} from '@generator/index';
import { buildDefenseDeckHtml, buildDefenseSlides } from '../utils/defenseDeckBuilder';
import { analyzeThesisForIrandoc } from '../utils/irandocChecker';

export type AcademicHubTab = 'symbols' | 'irandoc' | 'defense' | 'review';

interface AcademicHubModalProps {
  open: boolean;
  initialTab?: AcademicHubTab;
  onClose: () => void;
  form: ThesisFormInput;
  chapters: ThesisChapterDraft[];
  onUpdateSymbols: (items: SymbolAbbreviationItem[]) => void;
  onCleanAllChaptersForIrandoc: () => void;
  onDownloadIrandocDocx: () => void;
  onUpdateReviewComments: (comments: ReviewCommentItem[]) => void;
}

export function AcademicHubModal({
  open,
  initialTab = 'irandoc',
  onClose,
  form,
  chapters,
  onUpdateSymbols,
  onCleanAllChaptersForIrandoc,
  onDownloadIrandocDocx,
  onUpdateReviewComments,
}: AcademicHubModalProps) {
  const [tab, setTab] = useState<AcademicHubTab>(initialTab);
  const [symInput, setSymInput] = useState('');
  const [meaningInput, setMeaningInput] = useState('');
  const [deckTheme, setDeckTheme] = useState<'navy' | 'light'>('navy');
  const [commentChapterId, setCommentChapterId] = useState(chapters[0]?.id ?? 'ch1');
  const [commentAuthor, setCommentAuthor] = useState('استاد راهنما');
  const [commentExcerpt, setCommentExcerpt] = useState('');
  const [commentText, setCommentText] = useState('');
  const reviewFileRef = useRef<HTMLInputElement>(null);

  const symbols = form.symbolAbbreviations ?? [];
  const comments = form.reviewComments ?? [];
  const irandocReport = useMemo(() => analyzeThesisForIrandoc(form, chapters), [form, chapters]);
  const defenseSlides = useMemo(() => buildDefenseSlides(form), [form]);

  if (!open) return null;

  const handleAddSymbol = () => {
    if (!symInput.trim() || !meaningInput.trim()) return;
    onUpdateSymbols([
      ...symbols,
      { id: `sym_${Date.now().toString(36)}`, symbol: symInput.trim(), meaning: meaningInput.trim() },
    ]);
    setSymInput('');
    setMeaningInput('');
  };

  const handleDownloadDeck = () => {
    const html = buildDefenseDeckHtml(form, deckTheme);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `defense-slides-${form.degree}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    onUpdateReviewComments([
      ...comments,
      {
        id: `rev_${Date.now().toString(36)}`,
        chapterId: commentChapterId,
        author: commentAuthor.trim() || 'بازبین',
        excerpt: commentExcerpt.trim(),
        comment: commentText.trim(),
        resolved: false,
        createdAt: new Date().toLocaleDateString('fa-IR'),
      },
    ]);
    setCommentExcerpt('');
    setCommentText('');
  };

  const handleExportReviews = () => {
    const blob = new Blob([JSON.stringify(comments, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thesis-review-comments.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportReviews = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (Array.isArray(parsed)) {
        onUpdateReviewComments(parsed);
      }
    } catch {
      // Ignore invalid JSON
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-4xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between bg-gradient-to-r from-[#0B1D3A] to-[#1E3A8A] px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <img src="./brand/logo-circle.png" alt="Amirhosein Mirzanejad" className="h-10 w-10 rounded-full bg-white p-0.5" />
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>ابزارهای پژوهشی، همانندجو ایرانداک و ارائه دفاع</span>
          </span>
          <button type="button" aria-label="بستن" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50 px-5 py-2.5 text-xs">
          {(
            [
              { id: 'irandoc', label: 'همانندجو ایرانداک و کیفیت چاپ', icon: ShieldCheck },
              { id: 'symbols', label: `علائم و اختصارات (${symbols.length})`, icon: FileCheck2 },
              { id: 'defense', label: `اسلاید جلسه دفاع (${defenseSlides.length})`, icon: Presentation },
              { id: 'review', label: `بازبینی و کامنت استاد (${comments.length})`, icon: MessageSquarePlus },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-bold transition ${
                  tab === t.id
                    ? 'bg-[#0B1D3A] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {tab === 'irandoc' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                  <span className="block text-[11px] text-slate-500">امتیاز آمادگی تحویل</span>
                  <strong className={`text-xl font-extrabold ${irandocReport.readinessScore >= 85 ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {irandocReport.readinessScore}%
                  </strong>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                  <span className="block text-[11px] text-slate-500">حجم چکیده (سقف ۳۰۰)</span>
                  <strong className={`text-xl font-extrabold ${irandocReport.abstractOverLimit ? 'text-rose-700' : 'text-slate-900'}`}>
                    {irandocReport.abstractWords} واژه
                  </strong>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                  <span className="block text-[11px] text-slate-500">کاراکتر مخفی / عربی</span>
                  <strong className={`text-xl font-extrabold ${irandocReport.hiddenCharCount + irandocReport.arabicCharCount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {irandocReport.hiddenCharCount + irandocReport.arabicCharCount}
                  </strong>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                  <span className="block text-[11px] text-slate-500">مجموع واژگان بدنه</span>
                  <strong className="text-xl font-extrabold text-slate-900">
                    {irandocReport.totalBodyWords.toLocaleString('fa-IR')}
                  </strong>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onCleanAllChaptersForIrandoc}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>پاک‌سازی کاراکترهای مخفی و عربی کل فصول</span>
                </button>
                <button
                  type="button"
                  onClick={onDownloadIrandocDocx}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  <span>دانلود فایل Word تمیز ویژهٔ سامانه همانندجو (بدون فهرست منابع)</span>
                </button>
              </div>

              {irandocReport.lowResImages.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 space-y-1">
                  <p className="font-bold inline-flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-amber-700" />
                    <span>هشدار کیفیت چاپ تصاویر (کمتر از ۴۰۰ پیکسل عرض):</span>
                  </p>
                  <ul className="list-disc pr-5">
                    {irandocReport.lowResImages.map((img) => (
                      <li key={img.filename}>
                        {img.filename} ({img.width}×{img.height})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {irandocReport.longSentences.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    جملات طولانی پیشنهادی برای بازنویسی علمی (کاهش ریسک همانندجویی):
                  </p>
                  <div className="max-h-44 overflow-y-auto space-y-1.5">
                    {irandocReport.longSentences.map((item, idx) => (
                      <div key={idx} className="rounded-lg border border-slate-200 bg-white p-2 text-xs">
                        <span className="font-bold text-sky-700">{item.chapterTitle} ({item.wordCount} واژه): </span>
                        <span className="text-slate-700">{item.sentence}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'symbols' && (
            <div className="space-y-4">
              <p className="text-xs leading-6 text-slate-600">
                مطابق شیوه‌نامهٔ کتابخانه مرکزی دانشگاه تهران، فهرست علائم و اختصارات در صفحات مقدماتی (پس از فهرست جداول) چاپ می‌شود و به فایل Word و LaTeX منتقل می‌گردد.
              </p>
              <div className="grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  dir="ltr"
                  value={symInput}
                  onChange={(e) => setSymInput(e.target.value)}
                  placeholder="علامت / اختصار (مثلاً MLP یا α)"
                  className="sm:col-span-4 rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
                <input
                  type="text"
                  value={meaningInput}
                  onChange={(e) => setMeaningInput(e.target.value)}
                  placeholder="توضیح فارسی / معادل کامل"
                  className="sm:col-span-6 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddSymbol}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl bg-[#0B1D3A] px-3 py-2 text-xs font-bold text-white hover:bg-[#173863]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>افزودن</span>
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                {symbols.length === 0 ? (
                  <p className="p-4 text-center text-xs text-slate-500">هنوز علامت یا اختصاری ثبت نشده است.</p>
                ) : (
                  symbols.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-900" dir="ltr">
                          {s.symbol}
                        </span>
                        <span className="text-slate-700">{s.meaning}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUpdateSymbols(symbols.filter((x) => x.id !== s.id))}
                        className="text-rose-600 hover:text-rose-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'defense' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-slate-700">قالب رنگی اسلایدها:</span>
                  <button
                    type="button"
                    onClick={() => setDeckTheme('navy')}
                    className={`rounded-lg px-3 py-1 font-bold ${deckTheme === 'navy' ? 'bg-[#0B1D3A] text-white' : 'bg-slate-100 text-slate-700'}`}
                  >
                    سرمه‌ای دانشگاه تهران
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeckTheme('light')}
                    className={`rounded-lg px-3 py-1 font-bold ${deckTheme === 'light' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                  >
                    روشن کلاسیک
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadDeck}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  <span>دانلود ارائه جلسه دفاع (HTML + چاپ PDF)</span>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 max-h-80 overflow-y-auto">
                {defenseSlides.map((sl, idx) => (
                  <div
                    key={sl.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      deckTheme === 'navy'
                        ? 'border-indigo-900 bg-gradient-to-br from-[#081428] to-[#1E3A8A] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="rounded-full bg-sky-400/20 px-2 py-0.5 font-bold text-sky-300">
                        {sl.badge}
                      </span>
                      <span className="opacity-70">اسلاید {idx + 1}</span>
                    </div>
                    <h4 className="text-sm font-extrabold">{sl.title}</h4>
                    <ul className="list-disc pr-4 space-y-1 text-[11px] opacity-90">
                      {sl.bullets.slice(0, 3).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'review' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-600">
                  یادداشت‌ها و نظرات اصلاحی استاد راهنما را روی هر فصل ثبت یا از فایل بازبینی (`.json`) بارگذاری کنید.
                </p>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={handleExportReviews}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" /> خروجی فایل بازبینی
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewFileRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 font-bold text-sky-900 hover:bg-sky-100"
                  >
                    <Upload className="h-3.5 w-3.5" /> ورود فایل بازبینی
                  </button>
                  <input ref={reviewFileRef} type="file" accept=".json" className="hidden" onChange={handleImportReviews} />
                </div>
              </div>

              <div className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 text-xs">
                <select
                  value={commentChapterId}
                  onChange={(e) => setCommentChapterId(e.target.value)}
                  className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                >
                  {chapters.map((ch, idx) => (
                    <option key={ch.id} value={ch.id}>
                      فصل {idx + 1}: {ch.titleFa}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder="نام بازبین (مثلاً استاد راهنما)"
                  className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                />
                <input
                  type="text"
                  value={commentExcerpt}
                  onChange={(e) => setCommentExcerpt(e.target.value)}
                  placeholder="عبارت مورد نظر (اختیاری)"
                  className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                />
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="متن نظر یا اصلاحیه..."
                  className="sm:col-span-10 rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                />
                <button
                  type="button"
                  onClick={handleAddComment}
                  className="sm:col-span-2 rounded-lg bg-[#0B1D3A] px-3 py-2 font-bold text-white hover:bg-[#173863]"
                >
                  ثبت نظر
                </button>
              </div>

              <div className="max-h-56 overflow-y-auto space-y-2">
                {comments.length === 0 ? (
                  <p className="text-center text-xs text-slate-500 py-4">هنوز نظر بازبینی ثبت نشده است.</p>
                ) : (
                  comments.map((c) => (
                    <div
                      key={c.id}
                      className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-xs ${
                        c.resolved ? 'border-emerald-200 bg-emerald-50/40 opacity-75' : 'border-amber-200 bg-amber-50/40'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-900">{c.author}</span>
                          <span className="text-[10px] text-slate-500">{c.createdAt}</span>
                        </div>
                        {c.excerpt && <p className="text-[11px] italic text-slate-600">«{c.excerpt}»</p>}
                        <p className="text-slate-800">{c.comment}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateReviewComments(
                              comments.map((x) => (x.id === c.id ? { ...x, resolved: !x.resolved } : x)),
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 font-bold text-emerald-700 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{c.resolved ? 'حل‌شده' : 'تیک حل'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateReviewComments(comments.filter((x) => x.id !== c.id))}
                          className="rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
