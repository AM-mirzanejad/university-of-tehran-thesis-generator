import katex from 'katex';
import {
  BarChart3,
  BookMarked,
  Image as ImageIcon,
  Link2,
  MessageSquareQuote,
  Plus,
  Sigma,
  Sparkles,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  CalloutKind,
  CitationStyleId,
  CrossReferenceTarget,
  CustomReferenceItem,
  GlossaryTermItem,
  ThesisMediaAsset,
} from '@generator/index';
import { parseBibOrRisText } from '../utils/bibRisImporter';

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
  { label: 'تابع چندضابطه‌ای', tex: 'f(x) = \\begin{cases} x^2 & x \\ge 0 \\\\ 0 & x < 0 \\end{cases}' },
  { label: 'تابع خطا (ML)', tex: '\\mathcal{L}(\\theta) = \\frac{1}{N}\\sum_{i=1}^{N} (y_i - \\hat{y}_i)^2' },
  { label: 'معیار F1', tex: 'F_1 = \\frac{2 \\cdot \\text{Precision} \\cdot \\text{Recall}}{\\text{Precision} + \\text{Recall}}' },
  { label: 'فرمول کوکران', tex: 'n = \\frac{z^2 p q}{d^2}' },
  { label: 'مشتق جزئی', tex: '\\frac{\\partial f}{\\partial x} = 0' },
  { label: 'بُردار و نرم', tex: '\\|\\mathbf{w}\\|_2 \\le \\epsilon' },
  { label: 'توزیع نرمال', tex: 'p(x) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}' },
];

const MATH_SYMBOLS = [
  '\\alpha', '\\beta', '\\gamma', '\\theta', '\\lambda', '\\mu', '\\sigma',
  '\\Sigma', '\\Pi', '\\pm', '\\le', '\\ge', '\\neq', '\\approx', '\\in', '\\forall', '\\infty', '\\rightarrow',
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

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5" dir="ltr">
            <span className="text-[10px] font-bold text-slate-500 mr-1">Symbols:</span>
            {MATH_SYMBOLS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => setTex((prev) => `${prev}${prev.endsWith(' ') || !prev ? '' : ' '}${sym}`)}
                className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-mono text-slate-800 hover:bg-sky-50"
                title={sym}
              >
                {sym}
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
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie' | 'scatter'>('bar');
  const [labelsRaw, setLabelsRaw] = useState('آزمایش ۱, آزمایش ۲, آزمایش ۳, آزمایش ۴');
  const [valuesRaw, setValuesRaw] = useState('78, 84, 88, 94.5');
  const [values2Raw, setValues2Raw] = useState('');
  const [series1Name, setSeries1Name] = useState('روش پیشنهادی');
  const [series2Name, setSeries2Name] = useState('روش پایه');
  const [xAxisLabel, setXAxisLabel] = useState('');
  const [yAxisLabel, setYAxisLabel] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const labels = useMemo(() => labelsRaw.split(',').map((s) => s.trim()).filter(Boolean), [labelsRaw]);
  const values = useMemo(() => valuesRaw.split(',').map((s) => Number(s.trim()) || 0), [valuesRaw]);
  const values2 = useMemo(
    () => (values2Raw.trim() ? values2Raw.split(',').map((s) => Number(s.trim()) || 0) : []),
    [values2Raw],
  );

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
    ctx.font = 'bold 17px Vazirmatn, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 30);

    const hasSecond = values2.length > 0 && chartType !== 'pie';
    if (hasSecond) {
      ctx.font = '12px Vazirmatn, sans-serif';
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(w / 2 - 130, 42, 12, 12);
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.fillText(series1Name || 'سری ۱', w / 2 - 112, 52);

      ctx.fillStyle = '#64748b';
      ctx.fillRect(w / 2 + 20, 42, 12, 12);
      ctx.fillStyle = '#0f172a';
      ctx.fillText(series2Name || 'سری ۲', w / 2 + 38, 52);
    }

    const padLeft = 68;
    const padRight = 35;
    const padTop = hasSecond ? 72 : 55;
    const padBottom = xAxisLabel ? 72 : 55;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const maxVal = Math.max(10, ...values, ...values2) * 1.15;

    if (chartType === 'pie') {
      const palette = ['#0284c7', '#0f172a', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];
      const total = values.reduce((acc, v) => acc + Math.max(0, v), 0) || 1;
      const cx = w * 0.36;
      const cy = h * 0.54;
      const radius = Math.min(w, h) * 0.32;
      let startAngle = -Math.PI / 2;
      labels.forEach((lbl, i) => {
        const val = Math.max(0, values[i] ?? 0);
        const slice = (val / total) * Math.PI * 2;
        ctx.fillStyle = palette[i % palette.length];
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
        ctx.closePath();
        ctx.fill();
        startAngle += slice;

        const ly = 85 + i * 28;
        ctx.fillRect(w * 0.68, ly - 10, 14, 14);
        ctx.fillStyle = '#0f172a';
        ctx.font = '12px Vazirmatn, sans-serif';
        ctx.textAlign = 'left';
        const pct = ((val / total) * 100).toFixed(1);
        ctx.fillText(`${lbl} (${pct}%)`, w * 0.68 + 22, ly + 1);
      });
      return;
    }

    // Grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.font = '11px sans-serif';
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

    if (yAxisLabel) {
      ctx.save();
      ctx.translate(18, padTop + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.font = 'bold 12px Vazirmatn, sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText(yAxisLabel, 0, 0);
      ctx.restore();
    }
    if (xAxisLabel) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 12px Vazirmatn, sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText(xAxisLabel, padLeft + plotW / 2, h - 12);
    }

    const n = Math.max(1, labels.length);
    const step = plotW / n;

    if (chartType === 'bar') {
      const barW = hasSecond ? Math.min(34, step * 0.34) : Math.min(54, step * 0.55);
      labels.forEach((lbl, i) => {
        const val = values[i] ?? 0;
        const barH = (val / maxVal) * plotH;
        const baseX = padLeft + i * step + step / 2;
        const x1 = hasSecond ? baseX - barW - 2 : baseX - barW / 2;
        const y1 = padTop + plotH - barH;
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(x1, y1, barW, barH);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(val), x1 + barW / 2, y1 - 5);

        if (hasSecond) {
          const val2 = values2[i] ?? 0;
          const barH2 = (val2 / maxVal) * plotH;
          const x2 = baseX + 2;
          const y2 = padTop + plotH - barH2;
          ctx.fillStyle = '#64748b';
          ctx.fillRect(x2, y2, barW, barH2);
          ctx.fillStyle = '#334155';
          ctx.fillText(String(val2), x2 + barW / 2, y2 - 5);
        }

        ctx.fillStyle = '#0f172a';
        ctx.font = '12px Vazirmatn, sans-serif';
        ctx.fillText(lbl, baseX, padTop + plotH + 22);
      });
    } else {
      const drawSeries = (vals: number[], stroke: string, dotColor: string, connect: boolean) => {
        const pts: Array<[number, number]> = labels.map((_lbl, i) => {
          const val = vals[i] ?? 0;
          return [padLeft + i * step + step / 2, padTop + plotH - (val / maxVal) * plotH];
        });
        if (connect) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 3;
          ctx.beginPath();
          pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
          ctx.stroke();
        }
        pts.forEach(([x, y], i) => {
          ctx.fillStyle = dotColor;
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(vals[i] ?? 0), x, y - 9);
        });
      };

      drawSeries(values, '#0284c7', '#0284c7', chartType === 'line');
      if (hasSecond) {
        drawSeries(values2, '#64748b', '#475569', chartType === 'line');
      }
      labels.forEach((lbl, i) => {
        ctx.fillStyle = '#0f172a';
        ctx.font = '12px Vazirmatn, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, padLeft + i * step + step / 2, padTop + plotH + 22);
      });
    }
  }, [open, title, chartType, labels, values, values2, series1Name, series2Name, xAxisLabel, yAxisLabel]);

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
        height: 360,
      },
      title.trim() || 'نمودار نتایج',
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <BarChart3 className="h-4 w-4 text-sky-300" />
            <span>نمودارساز علمی پیشرفته (مقایسه‌ای + محورها)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 overflow-y-auto">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان نمودار</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">نوع نمودار</label>
              <select
                value={chartType}
                onChange={(e) => setChartType(e.target.value as 'bar' | 'line' | 'pie' | 'scatter')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="bar">میله‌ای (Bar Chart)</option>
                <option value="line">خطی (Line Chart)</option>
                <option value="pie">دایره‌ای (Pie Chart)</option>
                <option value="scatter">نقطه‌ای / پراکندگی (Scatter)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">برچسب محور افقی (با کاما)</label>
              <input
                type="text"
                value={labelsRaw}
                onChange={(e) => setLabelsRaw(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">مقادیر سری ۱ ({series1Name})</label>
              <input
                type="text"
                dir="ltr"
                value={valuesRaw}
                onChange={(e) => setValuesRaw(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            {chartType !== 'pie' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">نام و مقادیر سری ۲ (اختیاری، برای مقایسه)</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={series2Name}
                      onChange={(e) => setSeries2Name(e.target.value)}
                      placeholder="روش پایه"
                      className="w-24 rounded-xl border border-slate-300 px-2 py-2 text-xs"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={values2Raw}
                      onChange={(e) => setValues2Raw(e.target.value)}
                      placeholder="70, 76, 81, 86"
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان محور X</label>
                    <input
                      type="text"
                      value={xAxisLabel}
                      onChange={(e) => setXAxisLabel(e.target.value)}
                      placeholder="مثال: مراحل آزمایش"
                      className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان محور Y</label>
                    <input
                      type="text"
                      value={yAxisLabel}
                      onChange={(e) => setYAxisLabel(e.target.value)}
                      placeholder="مثال: دقت (%)"
                      className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>
              </>
            )}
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
  const [grid, setGrid] = useState<string[][]>([
    ['روش', 'دقت (%)', 'خطا'],
    ['مدل پایه', '85.2', '0.14'],
    ['مدل پیشنهادی', '93.8', '0.06'],
  ]);
  const [pasteBox, setPasteBox] = useState('');
  const [showPaste, setShowPaste] = useState(false);

  if (!open) return null;

  const updateCell = (r: number, c: number, val: string) => {
    setGrid((prev) => prev.map((row, rIdx) => (rIdx === r ? row.map((cell, cIdx) => (cIdx === c ? val : cell)) : row)));
  };

  const addRow = () => setGrid((prev) => [...prev, Array(prev[0]?.length ?? 3).fill('')]);
  const removeRow = () => setGrid((prev) => (prev.length > 2 ? prev.slice(0, -1) : prev));
  const addCol = () => setGrid((prev) => prev.map((row, idx) => [...row, idx === 0 ? `ستون ${row.length + 1}` : '']));
  const removeCol = () => setGrid((prev) => (prev[0].length > 2 ? prev.map((r) => r.slice(0, -1)) : prev));

  const applyPaste = (raw: string) => {
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const delimiter = lines.some((l) => l.includes('\t')) ? '\t' : '|';
    const parsed = lines.map((l) =>
      l
        .split(delimiter)
        .map((c) => c.trim())
        .filter((c, idx, arr) => !(delimiter === '|' && (idx === 0 || idx === arr.length - 1) && c === '')),
    );
    const colCount = Math.max(1, ...parsed.map((r) => r.length));
    setGrid(parsed.map((r) => Array.from({ length: colCount }, (_, i) => r[i] ?? '')));
    setPasteBox('');
    setShowPaste(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <Table2 className="h-4 w-4 text-sky-300" />
            <span>ویرایشگر جدول صفحه‌گسترده (همراه با Paste از اکسل)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="flex-1 min-w-[200px]">
              <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان جدول</label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowPaste((v) => !v)}
              className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100"
            >
              {showPaste ? 'بستن کادر Paste اکسل' : 'وارد کردن سریع از اکسل/ورد'}
            </button>
          </div>

          {showPaste && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-3 space-y-2">
              <textarea
                rows={4}
                value={pasteBox}
                onChange={(e) => setPasteBox(e.target.value)}
                placeholder="جدول را از Excel یا Word کپی و اینجا Paste کنید..."
                className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-mono"
              />
              <button
                type="button"
                onClick={() => applyPaste(pasteBox)}
                className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-bold text-white"
              >
                تبدیل به جدول قابل ویرایش
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500">قالب آماده جدول:</span>
            {[
              {
                label: 'ماتریس درهم‌ریختگی',
                caption: 'ماتریس درهم‌ریختگی (Confusion Matrix)',
                rows: [
                  ['واقعی / پیش‌بینی', 'مثبت (پیش‌بینی)', 'منفی (پیش‌بینی)'],
                  ['مثبت (واقعی)', 'TP = ۲۸۴', 'FN = ۱۴'],
                  ['منفی (واقعی)', 'FP = ۹', 'TN = ۲۹۳'],
                ],
              },
              {
                label: 'مقایسه روش‌ها',
                caption: 'مقایسهٔ عملکرد روش‌های مرجع و پیشنهادی',
                rows: [
                  ['مدل / روش', 'Accuracy (%)', 'Precision (%)', 'Recall (%)', 'F1-Score (%)'],
                  ['روش پایه', '۸۶.۴', '۸۵.۱', '۸۴.۷', '۸۴.۹'],
                  ['روش پیشنهادی', '۹۴.۸', '۹۴.۳', '۹۳.۹', '۹۴.۱'],
                ],
              },
              {
                label: 'جدول آماری APA',
                caption: 'شاخص‌های توصیفی و آزمون فرضیه (APA)',
                rows: [
                  ['متغیر', 'میانگین', 'انحراف معیار', 'آماره t', 'سطح معناداری (p)'],
                  ['متغیر مستقل', '۳.۸۴', '۰.۶۲', '۶.۴۲', '۰.۰۰۱'],
                  ['متغیر وابسته', '۳.۹۱', '۰.۵۸', '۷.۱۵', '۰.۰۰۱'],
                ],
              },
              {
                label: 'جدول ANOVA',
                caption: 'نتایج تجزیه واریانس (ANOVA)',
                rows: [
                  ['منبع تغییرات', 'df', 'مجموع مربعات', 'میانگین مربعات', 'آماره F', 'P-value'],
                  ['تیمار', '۳', '۴۲.۱۸', '۱۴.۰۶', '۸.۹۴', '۰.۰۰۲'],
                  ['خطا', '۸', '۱۲.۵۸', '۱.۵۷', '-', '-'],
                ],
              },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setCaption(preset.caption);
                  setGrid(preset.rows);
                }}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-100"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={addRow} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold hover:bg-slate-200">
              + سطر جدید
            </button>
            <button type="button" onClick={addCol} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold hover:bg-slate-200">
              + ستون جدید
            </button>
            <button type="button" onClick={removeRow} className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100">
              - حذف سطر آخر
            </button>
            <button type="button" onClick={removeCol} className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100">
              - حذف ستون آخر
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-xs">
              <tbody>
                {grid.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx === 0 ? 'bg-slate-100' : 'bg-white'}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="border border-slate-200 p-1">
                        <input
                          type="text"
                          value={cell}
                          onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                          className={`w-full min-w-[80px] rounded px-2 py-1 text-center focus:bg-sky-50 focus:outline-none ${
                            rIdx === 0 ? 'font-bold bg-transparent' : 'bg-transparent'
                          }`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
              انصراف
            </button>
            <button
              type="button"
              onClick={() => {
                const tsv = grid.map((r) => r.map((c) => c.trim() || '-').join('\t')).join('\n');
                onInsertTable(caption, tsv);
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

interface FootnoteModalProps {
  open: boolean;
  onClose: () => void;
  onInsertFootnote: (text: string) => void;
}

export function FootnoteModal({ open, onClose, onInsertFootnote }: FootnoteModalProps) {
  const [text, setText] = useState('');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <MessageSquareQuote className="h-4 w-4 text-sky-300" />
            <span>درج پانویس (پاورقی خودکار)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              متن پانویس (توضیح فارسی یا معادل انگلیسی اصطلاح):
            </label>
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="مثال: Deep Learning یا توضیح تکمیلی برای خواننده"
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              در فایل Word به پانویس واقعی، در PDF به پاورقی شماره‌دار و در LaTeX به \footnote یا \LTRfootnote تبدیل می‌شود.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
              انصراف
            </button>
            <button
              type="button"
              disabled={!text.trim()}
              onClick={() => {
                onInsertFootnote(text.trim().replace(/[\[\]]/g, ''));
                setText('');
                onClose();
              }}
              className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              درج پانویس در متن
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CiteGlossaryModalProps {
  open: boolean;
  onClose: () => void;
  references: CustomReferenceItem[];
  glossaryTerms: GlossaryTermItem[];
  citationStyle?: CitationStyleId;
  onChangeCitationStyle?: (style: CitationStyleId) => void;
  onAddReference: (ref: CustomReferenceItem) => void;
  onImportBatchReferences?: (refs: CustomReferenceItem[]) => void;
  onAddGlossaryTerm: (term: GlossaryTermItem) => void;
  onInsertCite: (key: string) => void;
  onInsertGlossary: (termKey: string) => void;
}

const BUILTIN_REF_KEYS = [
  { key: 'Khalighi87xepersian', label: 'خلیقی (۱۳۸۷) — بستهٔ زی‌پرشین' },
  { key: 'Amintoosi09precise', label: 'امین‌طوسی و همکاران — مقاله نمونه' },
  { key: 'Gonzalez02book', label: 'Gonzalez & Woods — کتاب مرجع پردازش تصویر' },
];

export function CiteGlossaryModal({
  open,
  onClose,
  references,
  glossaryTerms,
  citationStyle = 'ieeetr-fa',
  onChangeCitationStyle,
  onAddReference,
  onImportBatchReferences,
  onAddGlossaryTerm,
  onInsertCite,
  onInsertGlossary,
}: CiteGlossaryModalProps) {
  const [tab, setTab] = useState<'cite' | 'gls'>('cite');
  const [author, setAuthor] = useState('');
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [year, setYear] = useState('۱۴۰۴');
  const [bibNotice, setBibNotice] = useState<string | null>(null);
  const [glsKey, setGlsKey] = useState('Optimization');
  const [glsFa, setGlsFa] = useState('بهینه‌سازی');
  const [glsEn, setGlsEn] = useState('Optimization');
  const bibFileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleQuickAdd = () => {
    if (!author.trim() || !title.trim()) return;
    const key = `ref${Date.now().toString(36)}`;
    onAddReference({
      id: key,
      key,
      type: 'article',
      author: author.trim(),
      title: title.trim(),
      venue: venue.trim() || 'منبع پژوهشی',
      year: year.trim() || '۱۴۰۴',
    });
    onInsertCite(key);
    setAuthor('');
    setTitle('');
    setVenue('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <BookMarked className="h-4 w-4 text-sky-300" />
            <span>درج ارجاع به منبع و واژه‌نامه</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex border-b border-slate-200 bg-slate-50 px-5 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setTab('cite')}
            className={`rounded-t-lg px-3 py-2 text-xs font-bold ${tab === 'cite' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'}`}
          >
            ارجاع به منبع (@cite)
          </button>
          <button
            type="button"
            onClick={() => setTab('gls')}
            className={`rounded-t-lg px-3 py-2 text-xs font-bold ${tab === 'gls' ? 'bg-white border border-b-0 border-slate-200 text-slate-900' : 'text-slate-500'}`}
          >
            واژه‌نامه انتهای پایان‌نامه (@gls)
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {tab === 'cite' ? (
            <>
              {onChangeCitationStyle && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 text-xs">
                  <span className="font-bold text-indigo-950">سبک استناددهی پایان‌نامه:</span>
                  <select
                    value={citationStyle}
                    onChange={(e) => onChangeCitationStyle(e.target.value as CitationStyleId)}
                    className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 font-semibold text-slate-800"
                  >
                    <option value="ieeetr-fa">عددی IEEE / ونکوور ([1])</option>
                    <option value="plainnat-fa">نویسنده–سال APA (رضایی، ۱۴۰۲)</option>
                    <option value="chicago-fa">شیکاگو (Chicago)</option>
                    <option value="plain-fa">استاندارد فارسی (plain-fa)</option>
                  </select>
                </div>
              )}

              {onImportBatchReferences && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs">
                  <span className="font-semibold text-emerald-950">
                    ورود دسته‌ای از Zotero / Mendeley / EndNote (`.bib` یا `.ris`):
                  </span>
                  <button
                    type="button"
                    onClick={() => bibFileRef.current?.click()}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
                  >
                    آپلود فایل .bib / .ris
                  </button>
                  <input
                    ref={bibFileRef}
                    type="file"
                    accept=".bib,.ris,.txt"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (!f) return;
                      const parsed = parseBibOrRisText(await f.text());
                      if (parsed.length > 0) {
                        onImportBatchReferences(parsed);
                        setBibNotice(`${parsed.length} منبع با موفقیت از فایل وارد شد.`);
                      } else {
                        setBibNotice('هیچ منبع معتبری در این فایل پیدا نشد.');
                      }
                    }}
                  />
                </div>
              )}
              {bibNotice && <p className="text-xs font-bold text-emerald-700">{bibNotice}</p>}

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">منابع ثبت‌شده (برای درج کلیک کنید):</p>
                <div className="max-h-40 space-y-1.5 overflow-y-auto">
                  {references.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        onInsertCite(r.key);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-right text-xs hover:bg-sky-50 hover:border-sky-300"
                    >
                      <span className="font-semibold text-slate-800">
                        {r.author} ({r.year}) — {r.title}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] text-sky-700 border border-slate-200">
                        {r.key}
                      </span>
                    </button>
                  ))}
                  {BUILTIN_REF_KEYS.map((b) => (
                    <button
                      key={b.key}
                      type="button"
                      onClick={() => {
                        onInsertCite(b.key);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-right text-xs hover:bg-sky-50"
                    >
                      <span className="text-slate-700">{b.label}</span>
                      <span className="font-mono text-[10px] text-slate-500">{b.key}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3 space-y-2.5">
                <p className="text-xs font-bold text-slate-800">یا افزودن منبع جدید و درج فوری:</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="نویسنده (مثال: دکتر رضایی)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="سال انتشار (مثال: ۱۴۰۴)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="عنوان کتاب یا مقاله"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="ناشر یا ژورنال (اختیاری)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-2"
                  />
                </div>
                <button
                  type="button"
                  disabled={!author.trim() || !title.trim()}
                  onClick={handleQuickAdd}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>ثبت منبع و درج ارجاع در متن</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {glossaryTerms.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-700">واژه‌های ثبت‌شده (برای درج کلیک کنید):</p>
                  <div className="max-h-32 space-y-1 overflow-y-auto">
                    {glossaryTerms.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          onInsertGlossary(g.key);
                          onClose();
                        }}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs hover:bg-sky-50"
                      >
                        <span>
                          <strong>{g.fa}</strong> — {g.en}
                        </span>
                        <span className="font-mono text-[10px] text-sky-700">{g.key}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-2 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">شناسه (انگلیسی بدون فاصله)</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={glsKey}
                    onChange={(e) => setGlsKey(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">واژه فارسی</label>
                  <input
                    type="text"
                    value={glsFa}
                    onChange={(e) => setGlsFa(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">معادل انگلیسی</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={glsEn}
                    onChange={(e) => setGlsEn(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
                  انصراف
                </button>
                <button
                  type="button"
                  disabled={!glsKey.trim()}
                  onClick={() => {
                    const cleanKey = glsKey.trim().replace(/[^a-zA-Z0-9_:-]/g, '') || 'Term';
                    if (glsFa.trim() && glsEn.trim()) {
                      onAddGlossaryTerm({ id: cleanKey, key: cleanKey, fa: glsFa.trim(), en: glsEn.trim() });
                    }
                    onInsertGlossary(cleanKey);
                    onClose();
                  }}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  ثبت در واژه‌نامه و درج در متن
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface CalloutModalProps {
  open: boolean;
  onClose: () => void;
  onInsertCallout: (kind: CalloutKind, title: string, body: string) => void;
}

export function CalloutModal({ open, onClose, onInsertCallout }: CalloutModalProps) {
  const [kind, setKind] = useState<CalloutKind>('theorem');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <Sparkles className="h-4 w-4 text-sky-300" />
            <span>درج کادر علمی (قضیه، تعریف، لم، مثال، ملاحظه)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">نوع کادر علمی</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as CalloutKind)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="theorem">قضیه (Theorem)</option>
                <option value="definition">تعریف (Definition)</option>
                <option value="lemma">لم (Lemma)</option>
                <option value="example">مثال (Example)</option>
                <option value="remark">ملاحظه / نکته (Remark)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">عنوان (اختیاری)</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: همگرایی الگوریتم"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">متن قضیه / تعریف / مثال:</label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="متن کامل را بنویسید (پشتیبانی از فرمول $...$ و متن پررنگ)..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold">
              انصراف
            </button>
            <button
              type="button"
              disabled={!body.trim()}
              onClick={() => {
                onInsertCallout(kind, title.trim(), body.trim());
                setTitle('');
                setBody('');
                onClose();
              }}
              className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              درج در فصل
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CrossRefModalProps {
  open: boolean;
  onClose: () => void;
  targets: CrossReferenceTarget[];
  onInsertRef: (targetKey: string) => void;
}

export function CrossRefModal({ open, onClose, targets, onInsertRef }: CrossRefModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <Link2 className="h-4 w-4 text-sky-300" />
            <span>ارجاع متقابل هوشمند (شکل، جدول، معادله، فصل)</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-2 overflow-y-auto">
          {targets.length === 0 ? (
            <p className="text-xs text-slate-500">هنوز شکل، جدول یا معادله‌ای در فصل‌ها وجود ندارد.</p>
          ) : (
            targets.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  onInsertRef(t.key);
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-right text-xs hover:bg-sky-50 hover:border-sky-300"
              >
                <span className="font-bold text-slate-900">{t.label}</span>
                <span className="max-w-[60%] truncate text-slate-600">{t.caption}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface MediaManagerModalProps {
  open: boolean;
  onClose: () => void;
  mediaAssets: ThesisMediaAsset[];
  onInsertMedia: (asset: ThesisMediaAsset) => void;
  onDeleteMedia: (id: string) => void;
}

export function MediaManagerModal({ open, onClose, mediaAssets, onInsertMedia, onDeleteMedia }: MediaManagerModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between bg-slate-900 px-5 py-3.5 text-white">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <ImageIcon className="h-4 w-4 text-sky-300" />
            <span>گالری تصاویر و نمودارهای پروژه ({mediaAssets.length})</span>
          </span>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">
          {mediaAssets.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              هنوز تصویر یا نموداری در این پروژه اضافه نشده است. از دکمه‌های «درج تصویر» یا «ساخت نمودار» استفاده کنید.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {mediaAssets.map((m) => (
                <div key={m.id} className="rounded-xl border border-slate-200 p-3 space-y-2">
                  <img src={m.dataBase64} alt={m.filename} className="h-32 w-full rounded-lg bg-slate-50 object-contain" />
                  <div className="flex items-center justify-between text-[11px] text-slate-600">
                    <span className="truncate font-mono">{m.filename}</span>
                    <span>
                      {m.width ?? '?'}×{m.height ?? '?'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onInsertMedia(m);
                        onClose();
                      }}
                      className="flex-1 rounded-lg bg-slate-900 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      درج در فصل جاری
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMedia(m.id)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50"
                      title="حذف از پروژه"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
