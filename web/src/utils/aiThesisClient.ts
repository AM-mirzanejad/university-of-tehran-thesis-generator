import type { ThesisFormInput } from '@generator/index';

export type AiProviderId = 'openai' | 'gemini' | 'openrouter' | 'custom';

export interface AiConfig {
  provider: AiProviderId;
  apiKey: string;
  model: string;
  baseUrl: string;
  rememberInBrowser: boolean;
}

export const DEFAULT_AI_CONFIGS: Record<AiProviderId, { label: string; baseUrl: string; defaultModel: string }> = {
  openai: {
    label: 'OpenAI (ChatGPT)',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
  },
  gemini: {
    label: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-2.5-flash',
  },
  openrouter: {
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'openai/gpt-4o-mini',
  },
  custom: {
    label: 'سرویس دلخواه سازگار با OpenAI (AvalAI / GapGPT / Groq)',
    baseUrl: 'https://api.avalai.ir/v1',
    defaultModel: 'gpt-4o-mini',
  },
};

const AI_STORAGE_KEY = 'tehran-thesis-ai-config-v1';

export function loadSavedAiConfig(): AiConfig {
  try {
    const raw = localStorage.getItem(AI_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AiConfig>;
      const provider = parsed.provider ?? 'openai';
      return {
        provider,
        apiKey: parsed.apiKey ?? '',
        model: parsed.model || DEFAULT_AI_CONFIGS[provider].defaultModel,
        baseUrl: parsed.baseUrl || DEFAULT_AI_CONFIGS[provider].baseUrl,
        rememberInBrowser: Boolean(parsed.rememberInBrowser),
      };
    }
  } catch {
    // Ignore invalid stored config
  }
  return {
    provider: 'openai',
    apiKey: '',
    model: DEFAULT_AI_CONFIGS.openai.defaultModel,
    baseUrl: DEFAULT_AI_CONFIGS.openai.baseUrl,
    rememberInBrowser: false,
  };
}

export function saveAiConfig(config: AiConfig): void {
  try {
    if (!config.rememberInBrowser) {
      localStorage.removeItem(AI_STORAGE_KEY);
      return;
    }
    localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore quota errors
  }
}

/**
 * Generates the comprehensive Tehran Thesis Studio format specification prompt
 * so any external AI (ChatGPT, Claude, Gemini) outputs 100% compatible markup.
 */
export function buildStandardAiPromptPack(form: ThesisFormInput, chapterTitle?: string): string {
  const isEn = form.mainLanguage === 'en';
  const refList =
    (form.customReferences?.length ?? 0) > 0
      ? form.customReferences.map((r) => `  - \`${r.key}\`: ${r.author} (${r.year}) — ${r.title}`).join('\n')
      : '  - `Khalighi87xepersian` (نمونه)، `Amintoosi09precise` (نمونه)، `Gonzalez02book` (نمونه)';
  const mediaList =
    (form.mediaAssets?.length ?? 0) > 0
      ? (form.mediaAssets ?? []).map((m) => `  - \`media:${m.id}\` (${m.filename})`).join('\n')
      : '  - هنوز تصویری آپلود نشده است (در صورت نیاز به تصویر جدید، جای‌نگه‌دار `[توضیح تصویر پیشنهادی]` بنویسید تا کاربر آن را آپلود کند).';
  const glsList =
    (form.glossaryTerms?.length ?? 0) > 0
      ? (form.glossaryTerms ?? []).map((g) => `  - \`${g.key}\` (${g.fa} / ${g.en})`).join('\n')
      : '  - نمونه: `Optimization`';

  return `# مشخصات استاندارد و راهنمای قطعی نگارش پایان‌نامه برای سامانه «تهران تز» (Tehran Thesis Studio v2.0)

شما یک پژوهشگر متخصص دانشگاهی و دستیار نگارش پایان‌نامه هستید. مأموریت شما تولید متنی علمی، دقیق و کاملاً سازگار با **پارسر سامانه «تهران تز»** است؛ به‌طوری‌که کاربر بتواند خروجی شما را مستقیماً در ویرایشگر آنلاین Paste کند و بدون هیچ خطایی خروجی **Word (\`.docx\`)، PDF و LaTeX (\`XePersian\`)** بگیرد.

---

## ۱. مشخصات پروژهٔ دانشجو (Context)
- **عنوان فارسی:** ${form.titleFa || '---'}
- **عنوان انگلیسی:** ${form.titleEn || '---'}
- **مقطع تحصیلی:** ${form.degree.toUpperCase()}
- **رشته و گرایش:** ${form.subjectFa || '---'}${form.fieldFa ? ` — گرایش ${form.fieldFa}` : ''}
- **زبان اصلی سند:** ${isEn ? 'انگلیسی (English LTR)' : 'فارسی (Persian RTL)'}
${chapterTitle ? `- **فصل یا بخش هدف فعلی:** ${chapterTitle}` : ''}

### منابع ثبت‌شدهٔ موجود در پروژه (فقط از این کلیدها در \`@cite[...]\` استفاده کنید)
${refList}

### اصطلاحات واژه‌نامه موجود (برای \`@gls[...]\`)
${glsList}

### تصاویر و نمودارهای موجود در گالری پروژه (برای \`![کپشن](media:ID)\`)
${mediaList}

---

## ۲. قواعد قطعی نشانه‌گذاری (حتماً عیناً رعایت شود)

### الف) ساختار سرفصل‌ها و متن
- **بخش اصلی:** \`## عنوان بخش\` (از \`#\` تکی استفاده **نکنید**؛ عنوان فصل جداگانه ثبت می‌شود).
- **زیربخش:** \`### عنوان زیربخش\` (از \`####\` چهارگانه استفاده **نکنید**).
- **قالب‌بندی درون‌خطی:** \`**متن پررنگ**\` و \`*متن مورب*\`.
- **رعایت نیم‌فاصلهٔ فارسی:** حتماً در واژه‌هایی مانند \`می‌شود\`، \`نمی‌تواند\`، \`کتاب‌ها\`، \`روش‌های\`، \`مهم‌ترین\` و \`آمده‌است\` از نیم‌فاصله (ZWNJ) استفاده کنید و از \`ي\` و \`ك\` عربی پرهیز کنید.

### ب) پانویس (پاورقی خودکار فارسی و انگلیسی)
- سینتکس: \`@fn[متن پانویس یا معادل انگلیسی]\`
- مثال: \`شبکه‌های عصبی عمیق@fn[Deep Neural Networks] در این بخش بررسی می‌شوند.\`
- نکتهٔ مهم: داخل براکت \`@fn[...]\` از کاراکتر \`[\` یا \`]\` استفاده نکنید. اگر متن داخل \`@fn[...]\` تماماً انگلیسی باشد، سامانه به‌صورت خودکار آن را در LaTeX با \`\\LTRfootnote\` و در Word چپ‌چین رندر می‌کند.

### ج) فرمول‌های ریاضی (KaTeX و LaTeX)
- **فرمول درون‌خطی:** \`$...$\` بدون فاصلهٔ اضافه کنار \`$\` (مثال: \`$x_i \\in \\mathbb{R}^d$\`).
- **فرمول بلوکی شماره‌دار:** حتماً \`$$\` در خط مجزا در ابتدا و انتها (با یک خط خالی قبل و بعد):
\`\`\`
$$
\\mathcal{L}(\\theta) = \\frac{1}{N} \\sum_{i=1}^{N} (y_i - \\hat{y}_i)^2 + \\lambda \\|\\theta\\|_2^2
$$
\`\`\`
- ⚠️ **ممنوع:** هرگز از \`\\(...\\)\`، \`\\[...\\]\`، یا \`\\begin{equation}...\\end{equation}\` استفاده نکنید! فقط \`$...$\` و \`$$...$$\` مجاز است.

### د) جدول‌ها (شماره‌گذاری خودکار در فهرست جداول)
- ⚠️ **ممنوع:** از جدول Markdown با خط جداکنندهٔ \`| --- | --- |\` استفاده **نکنید**!
- فقط از بلوک استاندارد زیر استفاده کنید (سطر اول به‌عنوان سربرگ پررنگ در نظر گرفته می‌شود):
\`\`\`
[[table:عنوان دقیق و کوتاه جدول]]
روش | دقت (درصد) | زمان اجرا
روش پایه | ۸۴.۵ | ۱۲.۳ ثانیه
روش پیشنهادی | ۹۳.۸ | ۷.۴ ثانیه
[[/table]]
\`\`\`

### هـ) لیست‌ها، نقل‌قول و کد/شبه‌کد
- **لیست نقطه‌ای:** خطوط متوالی با \`- مورد اول\`
- **لیست شماره‌دار:** خطوط متوالی با \`1. گام اول\` و \`2. گام دوم\`
- **نقل‌قول علمی:** \`> متن نقل‌قول\`
- **بلوک کد:** با سه backtick و نام زبان (\`\`\`python ... \`\`\`).

### و) بلوک‌های تخصصی رشته‌ای (قضیه، الگوریتم، شعر، قانون/آیه، تصاویر)
1. **قضیه / تعریف / لم / مثال / ملاحظه:**
   \`\`\`
   :::theorem عنوان اختیاری قضیه
   متن کامل قضیه (پشتیبانی از $فرمول$ و **پررنگ**).
   :::
   \`\`\`
   *(انواع مجاز: \`theorem\`, \`definition\`, \`lemma\`, \`example\`, \`remark\`)*
2. **الگوریتم شماره‌دار:**
   \`\`\`
   :::algorithm الگوریتم آموزش مدل پیشنهادی
   ورودی: مجموعه‌دادهٔ آموزشی $D$
   مقداردهی اولیهٔ پارامترها
   خروجی: مدل بهینه
   :::
   \`\`\`
3. **بیت شعر دو‌مصراعی (برای ادبیات، هنر و الهیات):**
   \`\`\`
   :::poem
   توانا بود هر که دانا بود | ز دانش دل پیر برنا بود
   :::
   \`\`\`
4. **ماده قانونی / آیه / حدیث / سند تاریخی (برای حقوق و الهیات):**
   \`\`\`
   :::source ماده ۱۰ قانون مدنی
   قراردادهای خصوصی نسبت به کسانی که آن را منعقد نموده‌اند نافذ است.
   :::
   \`\`\`
5. **تصویر تکی و مقایسهٔ چند تصویر کنار هم (فقط با IDهای موجود در بخش ۱):**
   - تصویر تکی: \`![توضیح کامل شکل](media:ID)\`
   - ۲ یا ۳ تصویر کنار هم:
   \`\`\`
   :::figures عنوان کلی مقایسه تصاویر
   ![(الف) حالت اول](media:ID1)
   ![(ب) حالت دوم](media:ID2)
   :::
   \`\`\`

### ز) ارجاع به منابع، واژه‌نامه و ارجاع متقابل
- **منبع:** \`@cite[KEY]\` (فقط با کلیدهای ثبت‌شده)
- **واژه‌نامه:** \`@gls[KEY]\`
- **ارجاع متقابل به شکل/جدول/معادله/فصل:** \`@ref[fig:1-1]\`، \`@ref[tab:1-1]\`، \`@ref[eq:1-1]\`، \`@ref[ch:2]\` (شمارهٔ اول شمارهٔ فصل و شمارهٔ دوم ترتیب عنصر در آن فصل است).

---

## ۳. کارهایی که هرگز نباید انجام دهید (Don'ts)
- ❌ تگ‌های خام LaTeX مثل \`\\section{}\`، \`\\textbf{}\`، \`\\begin{tabular}\`، \`\\footnote{}\` یا \`\\cite{}\` ننویسید (مگر دستور ریاضی داخل \`$...$\` یا \`$$...$$\`).
- ❌ تگ‌های HTML مثل \`<b>\`، \`<br>\`، \`<table>\` ننویسید.
- ❌ کلیدهای منبع جعلی یا ID تصویر ناموجود نسازید.
- ❌ دو بلوک مثل \`[[/table]]\` و متن بعدی را به هم نچسبانید؛ همیشه بین بلوک‌ها یک خط خالی بگذارید.

---

## ۴. نمونهٔ کامل یک خروجی استاندارد (الگوی مرجع)
\`\`\`markdown
## بیان مسئله و مبانی نظری

در سال‌های اخیر، استفاده از یادگیری تقویتی@fn[Reinforcement Learning] در بهینه‌سازی سامانه‌های توزیع‌شده گسترش یافته است. همان‌طور که در @ref[tab:1-1] مشاهده می‌شود، روش پیشنهادی خطای کمتری نسبت به روش‌های کلاسیک دارد.

:::definition تعریف پایداری سامانه
سامانه زمانی پایدار است که برای هر ورودی کراندار، خروجی آن محدود بماند.
:::

$$
J(\\pi) = \\mathbb{E}_{\\tau \\sim \\pi}\\left[\\sum_{t=0}^{T} \\gamma^t r_t\\right]
$$

[[table:مقایسهٔ خطای روش‌های مورد بررسی]]
روش | میانگین خطا | انحراف معیار
روش پایه | ۰.۱۸ | ۰.۰۴
روش پیشنهادی | ۰.۰۷ | ۰.۰۲
[[/table]]
\`\`\`

---

## ۵. دستور اجرا
اکنون با رعایت ۱۰۰٪ قواعد بالا، متن علمی، منسجم و آمادهٔ درج برای درخواست کاربر بنویسید (خروجی را مستقیماً و بدون توضیحات اضافی در ابتدا و انتها ارائه دهید).`;
}

export async function runAiCompletion(
  config: AiConfig,
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  const key = config.apiKey.trim();
  if (!key) {
    throw new Error('لطفاً ابتدا کلید API خود را وارد کنید.');
  }

  if (config.provider === 'gemini') {
    const model = config.model.trim() || DEFAULT_AI_CONFIGS.gemini.defaultModel;
    const base = (config.baseUrl || DEFAULT_AI_CONFIGS.gemini.baseUrl).replace(/\/$/, '');
    const url = `${base}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.4 },
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`خطای Gemini (${res.status}): ${errText.slice(0, 180) || res.statusText}`);
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const out = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    if (!out.trim()) throw new Error('پاسخی از Gemini دریافت نشد.');
    return out.trim();
  }

  // OpenAI-compatible endpoint (OpenAI, OpenRouter, AvalAI, GapGPT, Groq, etc.)
  const base = (config.baseUrl || DEFAULT_AI_CONFIGS[config.provider].baseUrl).replace(/\/$/, '');
  const url = `${base}/chat/completions`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: config.model.trim() || DEFAULT_AI_CONFIGS[config.provider].defaultModel,
      temperature: 0.4,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`خطای سرویس هوش مصنوعی (${res.status}): ${errText.slice(0, 180) || res.statusText}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const out = data.choices?.[0]?.message?.content ?? '';
  if (!out.trim()) throw new Error('پاسخی از سرویس هوش مصنوعی دریافت نشد.');
  return out.trim();
}
