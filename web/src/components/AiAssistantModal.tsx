import { Bot, Check, Copy, Download, KeyRound, Loader2, Sparkles, Wand2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ThesisFormInput } from '@generator/index';
import {
  buildStandardAiPromptPack,
  DEFAULT_AI_CONFIGS,
  loadSavedAiConfig,
  runAiCompletion,
  saveAiConfig,
  type AiConfig,
  type AiProviderId,
} from '../utils/aiThesisClient';

interface AiAssistantModalProps {
  open: boolean;
  onClose: () => void;
  form: ThesisFormInput;
  activeChapterTitle: string;
  activeChapterBody: string;
  onInsertIntoChapter: (text: string) => void;
  onReplaceChapter: (text: string) => void;
}

type AiTaskKind = 'write_section' | 'polish_chapter' | 'outline' | 'abstract';

export function AiAssistantModal({
  open,
  onClose,
  form,
  activeChapterTitle,
  activeChapterBody,
  onInsertIntoChapter,
  onReplaceChapter,
}: AiAssistantModalProps) {
  const [tab, setTab] = useState<'api' | 'standard'>('api');
  const [config, setConfig] = useState<AiConfig>(() => loadSavedAiConfig());
  const [task, setTask] = useState<AiTaskKind>('write_section');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const standardPack = useMemo(
    () => buildStandardAiPromptPack(form, activeChapterTitle),
    [form, activeChapterTitle],
  );

  if (!open) return null;

  const updateConfig = (patch: Partial<AiConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      saveAiConfig(next);
      return next;
    });
  };

  const handleProviderChange = (provider: AiProviderId) => {
    const preset = DEFAULT_AI_CONFIGS[provider];
    updateConfig({
      provider,
      baseUrl: preset.baseUrl,
      model: preset.defaultModel,
    });
  };

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    setResult('');
    try {
      let userPrompt = '';
      if (task === 'write_section') {
        userPrompt = `برای فصل «${activeChapterTitle}» یک بخش کامل و علمی دربارهٔ موضوع زیر بنویس. در صورت نیاز از فرمول ریاضی، جدول مقایسه، پانویس (@fn[...]) و لیست شماره‌دار با قواعد سیستم استفاده کن:\n\nموضوع: ${topic.trim() || activeChapterTitle}`;
      } else if (task === 'polish_chapter') {
        userPrompt = `متن زیر را از نظر علمی، نگارشی، نیم‌فاصله‌های فارسی و ساختار پایان‌نامهٔ دانشگاه تهران بازنویسی و تقویت کن (تمام قواعد فرمت استودیو مثل ##، $$، [[table:...]] و @fn[...] را حفظ کن):\n\n${activeChapterBody}`;
      } else if (task === 'outline') {
        userPrompt = `برای فصل «${activeChapterTitle}» یک ساختار پیشنهادی شامل بخش‌ها (##) و زیربخش‌ها (###) و نکات کلیدی هر بخش بنویس.`;
      } else {
        userPrompt = `بر اساس عنوان «${form.titleFa}» و محتوای فعلی زیر، یک چکیدهٔ فارسی استاندارد (حداکثر ۲۵۰ واژه) و یک Abstract انگلیسی متناظر بنویس:\n\n${activeChapterBody.slice(0, 3000)}`;
      }
      const out = await runAiCompletion(config, standardPack, userPrompt);
      setResult(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ارتباط با سرویس هوش مصنوعی');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPack = async () => {
    try {
      await navigator.clipboard.writeText(standardPack);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadPack = () => {
    const blob = new Blob([standardPack], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tehran-thesis-ai-standard.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <Sparkles className="h-4 w-4 text-violet-300" />
            <span>دستیار نگارش هوش مصنوعی و استاندارد ChatGPT</span>
          </span>
          <button type="button" aria-label="بستن" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex border-b border-slate-200 bg-slate-50 px-5 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setTab('api')}
            className={`inline-flex items-center gap-1.5 rounded-t-lg px-4 py-2 text-xs font-bold ${
              tab === 'api'
                ? 'bg-white border border-b-0 border-slate-200 text-slate-900'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            <span>اتصال مستقیم به API (تولید داخل استودیو)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('standard')}
            className={`inline-flex items-center gap-1.5 rounded-t-lg px-4 py-2 text-xs font-bold ${
              tab === 'standard'
                ? 'bg-white border border-b-0 border-slate-200 text-slate-900'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>پرامپت و فایل استاندارد ChatGPT / Claude (بدون API)</span>
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {tab === 'api' ? (
            <>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                    <KeyRound className="h-3.5 w-3.5 text-violet-700" />
                    <span>تنظیمات کلید API شخصی (مستقیم در مرورگر شما؛ بدون سرور واسط)</span>
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.rememberInBrowser}
                      onChange={(e) => updateConfig({ rememberInBrowser: e.target.checked })}
                      className="rounded"
                    />
                    <span>ذخیره در مرورگر خودم</span>
                  </label>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">سرویس هوش مصنوعی</label>
                    <select
                      value={config.provider}
                      onChange={(e) => handleProviderChange(e.target.value as AiProviderId)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    >
                      {(Object.keys(DEFAULT_AI_CONFIGS) as AiProviderId[]).map((p) => (
                        <option key={p} value={p}>
                          {DEFAULT_AI_CONFIGS[p].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">نام مدل (Model)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={config.model}
                      onChange={(e) => updateConfig({ model: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">API Key</label>
                    <input
                      type="password"
                      dir="ltr"
                      value={config.apiKey}
                      onChange={(e) => updateConfig({ apiKey: e.target.value })}
                      placeholder="sk-... یا AIza..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                {config.provider === 'custom' && (
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">آدرس پایه (Base URL)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={config.baseUrl}
                      onChange={(e) => updateConfig({ baseUrl: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-800">چه کمکی از دستیار می‌خواهید؟</label>
                <div className="grid gap-2 sm:grid-cols-4">
                  {[
                    { id: 'write_section', label: 'نگارش بخش جدید' },
                    { id: 'polish_chapter', label: 'بازنویسی علمی فصل' },
                    { id: 'outline', label: 'پیشنهاد ساختار فصل' },
                    { id: 'abstract', label: 'تولید چکیده و Abstract' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTask(item.id as AiTaskKind)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        task === item.id
                          ? 'border-violet-600 bg-violet-50 text-violet-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {task === 'write_section' && (
                  <textarea
                    rows={2}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="توضیح دهید چه بخشی بنویسد (مثال: مقایسه الگوریتم‌های یادگیری عمیق در پردازش تصویر همراه با جدول مقایسه و فرمول تابع خطا)"
                    className="w-full rounded-xl border border-slate-300 p-3 text-xs"
                  />
                )}

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleRun}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-violet-800 disabled:opacity-60"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                  <span>{loading ? 'در حال نگارش...' : 'تولید متن استاندارد با هوش مصنوعی'}</span>
                </button>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</div>
              )}

              {result && (
                <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">خروجی تولیدشده (آمادهٔ درج در استودیو):</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onInsertIntoChapter(result);
                          onClose();
                        }}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                      >
                        افزودن به فصل جاری
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onReplaceChapter(result);
                          onClose();
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                      >
                        جایگزینی کل فصل
                      </button>
                    </div>
                  </div>
                  <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 text-xs leading-6">
                    {result}
                  </pre>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-6 text-emerald-950">
                <strong>اگر API ندارید:</strong> این فایل راهنمای استاندارد را دانلود کنید (یا کپی بزنید) و به{' '}
                <strong>ChatGPT، Claude یا Gemini</strong> بدهید. مدل با توجه به مشخصات پایان‌نامهٔ شما، دقیقاً با فرمتی خروجی می‌دهد که با یک Paste داخل این استودیو تبدیل به Word، PDF و LaTeX شود!
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyPack}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  {copiedPrompt ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedPrompt ? 'کپی شد!' : 'کپی پرامپت استاندارد'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPack}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  <Download className="h-4 w-4" />
                  <span>دانلود فایل استاندارد برای ChatGPT (.md)</span>
                </button>
              </div>

              <textarea
                readOnly
                rows={13}
                value={standardPack}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-6 font-mono text-slate-800"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
