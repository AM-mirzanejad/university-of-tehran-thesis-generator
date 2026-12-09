import { BookOpenCheck, Columns2, Cpu, Feather, Scale, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import type { ThesisMediaAsset } from '@generator/index';

interface TemplateBankModalProps {
  open: boolean;
  onClose: () => void;
  onInsertSnippet: (snippet: string) => void;
}

type DisciplineTab = 'engineering' | 'humanities' | 'management' | 'arts' | 'science';

const TEMPLATES: Record<DisciplineTab, { label: string; items: Array<{ title: string; desc: string; body: string }> }> = {
  engineering: {
    label: 'فنی و مهندسی',
    items: [
      {
        title: 'بیان مسئله و نوآوری پژوهش',
        desc: 'ساختار استاندارد معرفی مسئله، محدودیت روش‌های پیشین و سهم علمی (Contribution)',
        body: `## بیان مسئله و انگیزهٔ پژوهش\nبا گسترش سامانه‌های هوشمند، چالش اصلی در روش‌های موجود **دقت پایین در داده‌های نویزی** و **هزینهٔ محاسباتی بالا** است. برای رفع این خلأ، در این پژوهش رویکردی نوین پیشنهاد می‌شود.\n\n### نوآوری‌ها و دستاوردهای اصلی\n1. طراحی معماری بهینه با پیچیدگی زمانی خطی.\n2. ارزیابی جامع روی مجموعه‌داده‌های استاندارد و مقایسه با روش‌های مرجع.`,
      },
      {
        title: 'جدول معیارهای ارزیابی (Precision / Recall / F1)',
        desc: 'جدول آمادهٔ مقایسه مدل‌های مهندسی و یادگیری ماشین',
        body: `[[table:مقایسهٔ عملکرد مدل پیشنهادی با روش‌های مرجع]]\nمدل\tدقت (Accuracy)\tPrecision\tRecall\tF1-Score\nروش پایه\t84.5\t83.2\t82.9\t83.0\nروش پیشنهادی\t93.8\t93.1\t92.7\t92.9\n[[/table]]`,
      },
      {
        title: 'الگوریتم و پیچیدگی محاسباتی',
        desc: 'قالب آماده الگوریتم شماره‌دار همراه با تحلیل مرتبه زمانی',
        body: `:::algorithm الگوریتم آموزش و بهینه‌سازی مدل پیشنهادی\nورودی: مجموعه‌دادهٔ آموزشی $D$ و نرخ یادگیری $\\eta$\nمقداردهی اولیهٔ وزن‌ها $\\theta_0$\nبرای هر تکرار تا همگرایی: محاسبهٔ گرادیان و به‌روزرسانی $\\theta_{t+1} = \\theta_t - \\eta \\nabla \\mathcal{L}(\\theta_t)$\nخروجی: پارامترهای بهینهٔ $\\theta^*$\n:::\n\nتحلیل پیچیدگی زمانی نشان می‌دهد الگوریتم پیشنهادی در مرتبهٔ $O(N \\log N)$ اجرا می‌شود.`,
      },
    ],
  },
  humanities: {
    label: 'علوم انسانی و حقوق',
    items: [
      {
        title: 'طرح پژوهش و تحلیل انتقادی',
        desc: 'قالب نگارش پرسش اصلی، پرسش‌های فرعی و روش توصیفی–تحلیلی',
        body: `## پرسش‌های پژوهش\n- **پرسش اصلی:** مهم‌ترین مؤلفه‌های مؤثر بر موضوع پژوهش کدام‌اند و چه نسبتی با مبانی نظری دارند؟\n- **پرسش فرعی نخست:** رویکرد مکاتب پیشین در تبیین این پدیده چه تفاوت‌هایی دارد؟\n\n### روش پژوهش\nاین پژوهش از نظر هدف **بنیادی–کاربردی** و از حیث گردآوری داده‌ها **اسنادی–کتابخانه‌ای** با رویکرد تحلیل انتقادی است.`,
      },
      {
        title: 'استناد به ماده قانونی یا متن مرجع',
        desc: 'کادر مجزا برای مواد قانونی، آرای وحدت رویه، آیات یا اسناد تاریخی',
        body: `:::source ماده ۱۰ قانون مدنی\nقراردادهای خصوصی نسبت به کسانی که آن را منعقد نموده‌اند، در صورتی که مخالف صریح قانون نباشد، نافذ است.\n:::`,
      },
      {
        title: 'درج بیت شعر دو‌مصراعی',
        desc: 'قالب استاندارد و تراز‌شده برای ابیات فارسی و عربی',
        body: `:::poem\nتوانا بود هر که دانا بود | ز دانش دل پیر برنا بود\nز گهواره تا گور دانش بجوی | که از دانش آید به جان آبروی\n:::`,
      },
    ],
  },
  management: {
    label: 'مدیریت، اقتصاد و علوم اجتماعی',
    items: [
      {
        title: 'فرضیه‌های پژوهش و مدل مفهومی',
        desc: 'فرمول‌بندی استاندارد فرضیهٔ اصلی و فرضیه‌های فرعی',
        body: `## فرضیه‌های پژوهش\n- **فرضیهٔ اصلی:** متغیر مستقل تأثیر معناداری بر متغیر وابسته دارد ($p < 0.05$).\n- **فرضیهٔ فرعی ۱:** متغیر میانجی نقش تعدیل‌گر معناداری در این رابطه ایفا می‌کند.`,
      },
      {
        title: 'جدول آماری سبک APA (آزمون t / پایایی)',
        desc: 'جدول آماده گزارش میانگین، انحراف معیار، آلفای کرونباخ و سطح معناداری',
        body: `[[table:شاخص‌های توصیفی، پایایی و آزمون فرضیه‌ها]]\nمتغیر\tمیانگین\tانحراف معیار\tآلفای کرونباخ\tآماره t\tسطح معناداری (Sig)\nمتغیر مستقل\t3.84\t0.62\t0.87\t6.42\t0.001\nمتغیر وابسته\t3.91\t0.58\t0.89\t7.15\t0.001\n[[/table]]`,
      },
    ],
  },
  arts: {
    label: 'هنر و معماری',
    items: [
      {
        title: 'معرفی و شناسنامهٔ فنی اثر یا بنا',
        desc: 'جدول مشخصات اثر، طراح، دورهٔ تاریخی، مصالح و موقعیت',
        body: `[[table:شناسنامهٔ فنی نمونهٔ موردی]]\nمشخصه\tتوضیحات\nعنوان اثر / بنا\tنام اثر یا پروژه\nطراح / معمار\tنام طراح یا معمار\nسال احداث / خلق\tدورهٔ تاریخی\nمصالح و تکنیک\tسنگ، آجر، کاشی‌کاری یا تکنیک اجرا\n[[/table]]`,
      },
      {
        title: 'تحلیل کانسپت و مبانی طراحی',
        desc: 'ساختار تشریح ایدهٔ اولیه، هندسه، نورپردازی و سیرکولاسیون',
        body: `## تحلیل مبانی نظری و کانسپت طراحی\nایدهٔ محوری طرح بر پایهٔ **تعامل فضای درونی و بیرونی**، استفاده از **نور طبیعی کنترل‌شده** و تناسبات هندسی بومی شکل گرفته است.`,
      },
    ],
  },
  science: {
    label: 'علوم پایه، زیستی و کشاورزی',
    items: [
      {
        title: 'مواد، تجهیزات و پروتکل آزمایش',
        desc: 'ساختار گزارش دقیق مواد مصرفی، تیمارها و تکرارهای آزمایشی',
        body: `## مواد و روش کار\nآزمایش در قالب **طرح کاملاً تصادفی** با ۴ تیمار و ۳ تکرار انجام شد. تمامی نمونه‌ها پیش از اندازه‌گیری در دمای استاندارد $25^\\circ\\text{C}$ نگهداری شدند.`,
      },
      {
        title: 'جدول تحلیل واریانس (ANOVA)',
        desc: 'جدول استاندارد گزارش درجات آزادی، میانگین مربعات و آماره F',
        body: `[[table:نتایج تجزیه واریانس (ANOVA) برای صفت مورد بررسی]]\nمنبع تغییرات\tدرجه آزادی (df)\tمجموع مربعات\tمیانگین مربعات\tآماره F\tسطح احتمال\nتیمار\t3\t42.18\t14.06\t8.94\t0.002\nخطا\t8\t12.58\t1.57\t-\t-\n[[/table]]`,
      },
    ],
  },
};

export function TemplateBankModal({ open, onClose, onInsertSnippet }: TemplateBankModalProps) {
  const [tab, setTab] = useState<DisciplineTab>('engineering');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <BookOpenCheck className="h-4 w-4 text-sky-300" />
            <span>بانک الگوهای تخصصی نگارش پایان‌نامه (بر اساس رشته)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-4 pt-2 gap-1.5">
          {(Object.keys(TEMPLATES) as DisciplineTab[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-t-lg px-3 py-2 text-xs font-bold ${
                tab === k ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {TEMPLATES[k].label}
            </button>
          ))}
        </div>

        <div className="p-5 space-y-3 overflow-y-auto">
          {TEMPLATES[tab].items.map((item) => (
            <div key={item.title} className="rounded-xl border border-slate-200 p-4 space-y-2 hover:border-sky-300">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">{item.title}</h4>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onInsertSnippet(item.body);
                    onClose();
                  }}
                  className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  درج الگو
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface AcademicBlocksModalProps {
  open: boolean;
  onClose: () => void;
  mediaAssets: ThesisMediaAsset[];
  onInsertBlock: (snippet: string) => void;
}

export function AcademicBlocksModal({ open, onClose, mediaAssets, onInsertBlock }: AcademicBlocksModalProps) {
  const [tab, setTab] = useState<'poem' | 'algorithm' | 'figures' | 'source'>('poem');
  const [poemText, setPoemText] = useState('توانا بود هر که دانا بود | ز دانش دل پیر برنا بود');
  const [algoTitle, setAlgoTitle] = useState('الگوریتم پیشنهادی پژوهش');
  const [algoSteps, setAlgoSteps] = useState(
    'ورودی: داده‌های خام $X$\nپیش‌پردازش و نرمال‌سازی داده‌ها\nاجرای مدل و محاسبهٔ خروجی بهینه\nخروجی: مقادیر پیش‌بینی‌شده',
  );
  const [sourceTitle, setSourceTitle] = useState('ماده ۱۰ قانون مدنی');
  const [sourceBody, setSourceBody] = useState('متن قانون، آیه، حدیث یا سند تاریخی را اینجا وارد کنید...');

  const [figCaption, setFigCaption] = useState('مقایسهٔ تصویری خروجی‌ها');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  if (!open) return null;

  const toggleMediaId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev,
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <Sparkles className="h-4 w-4 text-sky-300" />
            <span>ابزارهای تخصصی رشته‌ای (شعر، الگوریتم، چندتصویری، متن مرجع)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-4 pt-2 gap-1.5">
          <button
            type="button"
            onClick={() => setTab('poem')}
            className={`inline-flex items-center gap-1 rounded-t-lg px-3 py-2 text-xs font-bold ${
              tab === 'poem' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'
            }`}
          >
            <Feather className="h-3.5 w-3.5" />
            <span>بیت شعر دو‌مصراعی</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('algorithm')}
            className={`inline-flex items-center gap-1 rounded-t-lg px-3 py-2 text-xs font-bold ${
              tab === 'algorithm' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>الگوریتم شماره‌دار</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('figures')}
            className={`inline-flex items-center gap-1 rounded-t-lg px-3 py-2 text-xs font-bold ${
              tab === 'figures' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>مقایسه تصاویر کنار هم</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('source')}
            className={`inline-flex items-center gap-1 rounded-t-lg px-3 py-2 text-xs font-bold ${
              tab === 'source' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            <span>ماده قانونی / آیه / سند</span>
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {tab === 'poem' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  ابیات را بنویسید (بین مصراع اول و دوم علامت <code className="rounded bg-slate-100 px-1">|</code> بگذارید):
                </label>
                <textarea
                  rows={4}
                  value={poemText}
                  onChange={(e) => setPoemText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInsertBlock(`:::poem\n${poemText.trim()}\n:::`);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white"
                >
                  درج شعر در متن
                </button>
              </div>
            </>
          )}

          {tab === 'algorithm' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان الگوریتم</label>
                <input
                  type="text"
                  value={algoTitle}
                  onChange={(e) => setAlgoTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">مراحل الگوریتم (هر خط یک گام؛ پشتیبانی از فرمول $...$):</label>
                <textarea
                  rows={5}
                  value={algoSteps}
                  onChange={(e) => setAlgoSteps(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInsertBlock(`:::algorithm ${algoTitle.trim()}\n${algoSteps.trim()}\n:::`);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white"
                >
                  درج الگوریتم در فصل
                </button>
              </div>
            </>
          )}

          {tab === 'figures' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان کلی شکل ترکیبی</label>
                <input
                  type="text"
                  value={figCaption}
                  onChange={(e) => setFigCaption(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              {mediaAssets.length === 0 ? (
                <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                  ابتدا از دکمه‌های «درج تصویر» یا «ساخت نمودار» حداقل ۲ تصویر به پروژه اضافه کنید تا بتوانید کنار هم قرارشان دهید.
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-3">
                  {mediaAssets.map((m) => {
                    const active = selectedIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMediaId(m.id)}
                        className={`rounded-xl border p-2 text-center transition ${
                          active ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-200' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <img src={m.dataBase64} alt={m.filename} className="h-20 w-full object-contain" />
                        <span className="mt-1 block truncate text-[11px] font-semibold">{m.filename}</span>
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                  انصراف
                </button>
                <button
                  type="button"
                  disabled={selectedIds.length < 2}
                  onClick={() => {
                    const lines = selectedIds.map((id, i) => `![(${['الف', 'ب', 'پ'][i] ?? i + 1})](media:${id})`).join('\n');
                    onInsertBlock(`:::figures ${figCaption.trim()}\n${lines}\n:::`);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
                >
                  درج تصاویر کنار هم
                </button>
              </div>
            </>
          )}

          {tab === 'source' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان مرجع (مثال: ماده ۱۰ قانون مدنی / سوره علق)</label>
                <input
                  type="text"
                  value={sourceTitle}
                  onChange={(e) => setSourceTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">متن مرجع:</label>
                <textarea
                  rows={4}
                  value={sourceBody}
                  onChange={(e) => setSourceBody(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInsertBlock(`:::source ${sourceTitle.trim()}\n${sourceBody.trim()}\n:::`);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white"
                >
                  درج متن مرجع
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
