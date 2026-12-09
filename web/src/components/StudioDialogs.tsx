import katex from 'katex';
import { BarChart3, Sigma, Table2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ThesisMediaAsset } from '@generator/index';

interface MathModalProps {
  open: boolean;
  onClose: () => void;
  onInsert: (tex: string) => void;
}

const MATH_PRESETS = [
  { label: 'کسر', tex: '\\frac{a + b}{c + d}' },
  { label: 'جمع سیگما', tex: '\\sum_{i=1}^{N} x_i^2' },
  { label: 'انتگرال', tex: '\\int_{a}^{b} f(x)\\,dx' },
  { label: 'ماتریس', tex: '\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}' },
  { label: 'تابع خطا (ML)', tex: '\\mathcal{L}(\\theta) = \\frac{1}{N}\\sum_{i=1}^{N} (y_i - \\hat{y}_i)^2' },
  { label: 'مشتق جزئی', tex: '\\frac{\\partial f}{\\partial x} = 0' },
  { label: 'بُردار و نرم', tex: '\\|\\mathbf{w}\\|_2 \\le \\epsilon' },
  { label: 'توزیع نرمال', tex: 'p(x) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}' },
];

export function MathModal({ open, onClose, onInsert }: MathModalProps) {
  const [tex, setTex] = useState('\\mathcal{L}(\\theta) = \\frac{1}{N}\\sum_{i=1}^{N} \\ell(f_{\\theta}(x_i), y_i)');

  const renderedHtml = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: true, throwOnError: false });
    } catch {
      return '<span class="text-rose-600 text-xs">خطا در نگارش فرمول</span>';
    }
  }, [tex]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <Sigma className="h-4 w-4 text-sky-300" />
            <span>فرمول‌ساز ریاضی (با پیش‌نمایش زنده)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {MATH_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setTex(p.tex)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">کد فرمول (یا با کلیک از نمونه‌های بالا انتخاب کنید):</label>
            <textarea
              rows={3}
              dir="ltr"
              value={tex}
              onChange={(e) => setTex(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm font-mono"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center" dir="ltr">
            <span className="mb-2 block text-[11px] font-semibold text-slate-500">پیش‌نمایش فرمول در پایان‌نامه:</span>
            <div dangerouslySetInnerHTML={{ __html: renderedHtml }} />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
              انصراف
            </button>
            <button
              type="button"
              onClick={() => {
                onInsert(tex);
                onClose();
              }}
              className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              درج فرمول در متن
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ChartModalProps {
  open: boolean;
  onClose: () => void;
  onInsertChart: (asset: ThesisMediaAsset, caption: string) => void;
}

export function ChartModal({ open, onClose, onInsertChart }: ChartModalProps) {
  const [title, setTitle] = useState('مقایسهٔ دقت مدل‌ها (درصد)');
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const [labelsRaw, setLabelsRaw] = useState('مدل پایه, روش ۱, روش ۲, روش پیشنهادی');
  const [valuesRaw, setValuesRaw] = useState('78, 84, 88, 94.5');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const labels = labelsRaw.split(',').map((s) => s.trim()).filter(Boolean);
  const values = valuesRaw.split(',').map((s) => Number(s.trim()) || 0);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px Vazirmatn, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 34);

    const padLeft = 65;
    const padRight = 35;
    const padTop = 60;
    const padBottom = 60;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const maxVal = Math.max(10, ...values) * 1.15;

    // Grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'right';
    for (let t = 0; t <= 4; t++) {
      const y = padTop + plotH - (t / 4) * plotH;
      const val = ((t / 4) * maxVal).toFixed(0);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();
      ctx.fillText(val, padLeft - 8, y + 4);
    }

    // Axes
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + plotH);
    ctx.lineTo(padLeft + plotW, padTop + plotH);
    ctx.stroke();

    const n = Math.max(1, labels.length);
    const step = plotW / n;

    if (chartType === 'bar') {
      const barW = Math.min(54, step * 0.55);
      labels.forEach((lbl, i) => {
        const val = values[i] ?? 0;
        const barH = (val / maxVal) * plotH;
        const x = padLeft + i * step + (step - barW) / 2;
        const y = padTop + plotH - barH;
        ctx.fillStyle = i === labels.length - 1 ? '#0284c7' : '#334155';
        ctx.fillRect(x, y, barW, barH);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(val), x + barW / 2, y - 6);

        ctx.font = '12px Vazirmatn, sans-serif';
        ctx.fillText(lbl, x + barW / 2, padTop + plotH + 24);
      });
    } else {
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const pts: Array<[number, number]> = labels.map((_lbl, i) => {
        const val = values[i] ?? 0;
        const x = padLeft + i * step + step / 2;
        const y = padTop + plotH - (val / maxVal) * plotH;
        return [x, y];
      });
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      pts.forEach(([x, y], i) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(values[i] ?? 0), x, y - 10);
        ctx.font = '12px Vazirmatn, sans-serif';
        ctx.fillText(labels[i], x, padTop + plotH + 24);
      });
    }
  }, [open, title, chartType, labelsRaw, valuesRaw, labels, values]);

  if (!open) return null;

  const handleSave = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const id = `chart-${Date.now()}`;
    onInsertChart(
      {
        id,
        filename: `${id}.png`,
        mimeType: 'image/png',
        dataBase64: dataUrl,
        width: 640,
        height: 380,
      },
      title.trim() || 'نمودار نتایج',
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <BarChart3 className="h-4 w-4 text-sky-300" />
            <span>ساخت نمودار علمی و درج خودکار در پایان‌نامه</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان نمودار</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">نوع نمودار</label>
              <select
                value={chartType}
                onChange={(e) => setChartType(e.target.value as 'bar' | 'line')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="bar">میله‌ای (Bar Chart)</option>
                <option value="line">خطی (Line Chart)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">برچسب محور افقی (با کاما جدا کنید)</label>
              <input
                type="text"
                value={labelsRaw}
                onChange={(e) => setLabelsRaw(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">مقادیر عددی (با کاما جدا کنید)</label>
              <input
                type="text"
                dir="ltr"
                value={valuesRaw}
                onChange={(e) => setValuesRaw(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 flex justify-center">
            <canvas ref={canvasRef} width={640} height={360} className="max-w-full rounded-lg border border-slate-200" />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
              انصراف
            </button>
            <button type="button" onClick={handleSave} className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800">
              تبدیل به تصویر و درج در فصل
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TableModalProps {
  open: boolean;
  onClose: () => void;
  onInsertTable: (caption: string, rawData: string) => void;
}

export function TableModal({ open, onClose, onInsertTable }: TableModalProps) {
  const [caption, setCaption] = useState('مقایسهٔ نتایج آزمایش');
  const [rawData, setRawData] = useState('روش\tدقت (%)\tخطا\nمدل پایه\t85.2\t0.14\nمدل پیشنهادی\t93.8\t0.06');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <Table2 className="h-4 w-4 text-sky-300" />
            <span>ساخت و درج جدول (پشتیبانی از کپی–پیست اکسل)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان جدول</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              سلول‌های جدول را از اکسل یا ورد اینجا Paste کنید (یا با Tab / | جدا کنید):
            </label>
            <textarea
              rows={5}
              value={rawData}
              onChange={(e) => setRawData(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
              انصراف
            </button>
            <button
              type="button"
              onClick={() => {
                onInsertTable(caption, rawData);
                onClose();
              }}
              className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              درج جدول در فصل
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
