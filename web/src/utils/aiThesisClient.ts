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
 * Generates the official Tehran Thesis Studio format specification prompt
 * so any external AI (ChatGPT, Claude, Gemini) outputs 100% compatible markup.
 */
export function buildStandardAiPromptPack(form: ThesisFormInput, chapterTitle?: string): string {
  const isEn = form.mainLanguage === 'en';
  return `# راهنمای استاندارد نگارش پایان‌نامه برای سامانه «تهران تز» (Tehran Thesis Studio)

شما یک دستیار پژوهشگر دانشگاهی هستید. لطفاً متن علمی زیر را دقیقاً مطابق **قواعد نشانه‌گذاری سامانه تهران تز** بنویسید تا کاربر بتواند بدون هیچ ویرایشی مستقیماً در ویرایشگر آنلاین Paste کند و خروجی Word، PDF و LaTeX بگیرد.

## مشخصات پایان‌نامه کاربر
- **عنوان فارسی:** ${form.titleFa || '---'}
- **عنوان انگلیسی:** ${form.titleEn || '---'}
- **مقطع:** ${form.degree.toUpperCase()}
- **رشته / گرایش:** ${form.subjectFa || '---'} ${form.fieldFa ? `(${form.fieldFa})` : ''}
- **زبان اصلی سند:** ${isEn ? 'انگلیسی (English)' : 'فارسی (Persian)'}
${chapterTitle ? `- **فصل هدف:** ${chapterTitle}` : ''}

## قواعد دقیق خروجی (بسیار مهم — دقیقاً رعایت کنید)
1. **تیتر بخش و زیربخش:**
   - بخش اصلی: \`## عنوان بخش\`
   - زیربخش: \`### عنوان زیربخش\`
   - هرگز از \`#\` تکی برای عنوان فصل استفاده نکنید (عنوان فصل جداگانه ثبت می‌شود).
2. **قالب‌بندی متن و پانویس:**
   - پررنگ: \`**متن پررنگ**\` و مورب: \`*متن مورب*\`
   - پانویس / معادل انگلیسی اصطلاحات تخصصی: \`@fn[متن پانویس یا معادل انگلیسی]\` (نمونه: یادگیری عمیق@fn[Deep Learning])
   - رعایت دقیق نیم‌فاصله فارسی (\`می‌شود\`، \`کتاب‌ها\`، \`مهم‌ترین\`).
3. **فرمول‌های ریاضی (با سینتکس LaTeX استاندارد):**
   - فرمول درون‌خطی: \`$E = mc^2$\`
   - فرمول بلوکی شماره‌دار (در خط‌های مجزا):
     \`$$\`
     \`\\mathcal{L}(\\theta) = \\frac{1}{N}\\sum_{i=1}^{N}(y_i - \\hat{y}_i)^2\`
     \`$$\`
4. **جدول (با جداکننده Tab یا |):**
   \`\`\`
   [[table:عنوان جدول]]
   ستون اول | ستون دوم | ستون سوم
   داده ۱ | ۸۹.۵ | ۰.۱۲
   [[/table]]
   \`\`\`
5. **لیست، نقل‌قول، کد، قضیه، شعر، الگوریتم و متن مرجع:**
   - لیست نقطه‌ای: \`- مورد اول\` | لیست شماره‌دار: \`1. گام اول\`
   - نقل‌قول: \`> متن نقل‌قول\`
   - قضیه / تعریف / لم / مثال / ملاحظه:
     \`:::theorem عنوان قضیه\`
     \`متن قضیه...\`
     \`:::\`
   - الگوریتم شماره‌دار:
     \`:::algorithm عنوان الگوریتم\`
     \`ورودی: ...\`
     \`گام ۱: ...\`
     \`:::\`
   - بیت شعر دو‌مصراعی (برای ادبیات و علوم انسانی):
     \`:::poem\`
     \`مصراع اول | مصراع دوم\`
     \`:::\`
   - ماده قانون / آیه / سند تاریخی:
     \`:::source عنوان مرجع\`
     \`متن مرجع...\`
     \`:::\`
6. **ارجاع به منابع ثبت‌شده:**
   - از \`@cite[کلید_منبع]\` استفاده کنید (فقط اگر کاربر کلید منبع داده است، وگرنه در متن توضیح دهید یا با \`@fn[...]\` ارجاع دهید).

## دستور اجرا
متن نهایی را مستقیماً در قالب یک بلوک آمادهٔ کپی تحویل بده تا کاربر بتواند در استودیو بچسباند.`;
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
