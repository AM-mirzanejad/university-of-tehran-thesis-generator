import {
  getDegreeProfile,
  getFacultyProfile,
  parseChapterBody,
  resolveChapterDrafts,
  type ThesisFormInput,
} from '@generator/index';

export interface DefenseSlide {
  id: string;
  badge: string;
  title: string;
  bullets: string[];
  tableRows?: string[][];
  imageDataBase64?: string;
  imageCaption?: string;
}

export function buildDefenseSlides(form: ThesisFormInput): DefenseSlide[] {
  const degree = getDegreeProfile(form.degree);
  const faculty = form.facultyId === 'custom' ? null : getFacultyProfile(form.facultyId);
  const facultyFa = (form.customFacultyFa || faculty?.displayNameFa || 'دانشکده مربوطه').trim();
  const fullNameFa = [form.firstNameFa, form.lastNameFa].filter(Boolean).join(' ') || 'نام دانشجو';
  const chapters = resolveChapterDrafts(form);
  const mediaById = new Map((form.mediaAssets ?? []).map((m) => [m.id, m]));

  const slides: DefenseSlide[] = [
    {
      id: 'slide_title',
      badge: `دانشگاه تهران • ${facultyFa}`,
      title: form.titleFa || 'عنوان پایان‌نامه / رساله',
      bullets: [
        `ارائه‌دهنده: ${fullNameFa} (${degree.labelFa} — ${form.subjectFa || 'رشته تخصصی'})`,
        `استاد راهنما: ${form.firstSupervisorFa || '---'}${form.secondSupervisorFa ? ` | ${form.secondSupervisorFa}` : ''}`,
        ...(form.firstAdvisorFa ? [`استاد مشاور: ${form.firstAdvisorFa}`] : []),
        `تاریخ جلسه دفاع: ${form.defenseDateFa || '۱۴۰۵'}`,
      ],
    },
    {
      id: 'slide_outline',
      badge: 'فهرست ارائه',
      title: 'رئوس مطالب و ساختار پژوهش',
      bullets: chapters.map((ch, idx) => `بخش ${idx + 1}: ${ch.titleFa}`),
    },
  ];

  if (form.abstractFa.trim()) {
    const absSentences = form.abstractFa
      .split(/[.؟!]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15)
      .slice(0, 4);
    slides.push({
      id: 'slide_abstract',
      badge: 'خلاصه پژوهش',
      title: 'چکیده و نمای کلی مسئله',
      bullets: absSentences.length > 0 ? absSentences : [form.abstractFa.slice(0, 260)],
    });
  }

  chapters.forEach((ch, chIdx) => {
    const blocks = parseChapterBody(ch.body);
    const headings = blocks
      .filter((b) => b.type === 'heading2' || b.type === 'heading3')
      .map((b) => (b as { text: string }).text);
    const listItems = blocks
      .filter((b) => b.type === 'list' || b.type === 'orderedList')
      .flatMap((b) => (b as { items: string[] }).items);
    const paraSnippets = blocks
      .filter((b) => b.type === 'paragraph')
      .map((b) => (b as { text: string }).text.replace(/[@$*`]/g, '').slice(0, 140))
      .slice(0, 3);
    const firstTable = blocks.find((b) => b.type === 'table') as { caption: string; rows: string[][] } | undefined;
    const firstFig = blocks.find((b) => b.type === 'figure') as { mediaId: string; caption: string } | undefined;
    const figAsset = firstFig ? mediaById.get(firstFig.mediaId) : undefined;

    const bullets =
      listItems.length > 0
        ? listItems.slice(0, 5)
        : headings.length > 0
          ? headings.slice(0, 5)
          : paraSnippets;

    slides.push({
      id: `slide_ch_${chIdx + 1}`,
      badge: `فصل ${chIdx + 1}`,
      title: ch.titleFa,
      bullets: bullets.length > 0 ? bullets : ['نکات کلیدی و دستاوردهای این فصل'],
      ...(firstTable ? { tableRows: firstTable.rows.slice(0, 5) } : {}),
      ...(figAsset ? { imageDataBase64: figAsset.dataBase64, imageCaption: firstFig?.caption } : {}),
    });
  });

  slides.push({
    id: 'slide_qa',
    badge: 'جمع‌بندی و پرسش و پاسخ',
    title: 'سپاس از توجه هیأت محترم داوران و حاضران',
    bullets: [
      `پژوهشگر: ${fullNameFa}`,
      `اساتید راهنما: ${form.firstSupervisorFa || '---'}`,
      'آمادهٔ پاسخگویی به پرسش‌ها و دریافت نظرات علمی شما هستم.',
    ],
  });

  return slides;
}

export function buildDefenseDeckHtml(
  form: ThesisFormInput,
  theme: 'navy' | 'light' = 'navy',
): string {
  const slides = buildDefenseSlides(form);
  const isNavy = theme === 'navy';

  const slideHtml = slides
    .map(
      (s, idx) => `
      <section class="slide ${idx === 0 ? 'title-slide' : ''}">
        <header class="slide-head">
          <span class="badge">${s.badge}</span>
          <span class="num">${idx + 1} / ${slides.length}</span>
        </header>
        <h2>${s.title}</h2>
        <div class="slide-body">
          <ul>
            ${s.bullets.map((b) => `<li>${b}</li>`).join('\n')}
          </ul>
          ${
            s.tableRows
              ? `<table><tbody>${s.tableRows
                  .map(
                    (row, rIdx) =>
                      `<tr class="${rIdx === 0 ? 'hdr' : ''}">${row.map((c) => `<td>${c}</td>`).join('')}</tr>`,
                  )
                  .join('')}</tbody></table>`
              : ''
          }
          ${
            s.imageDataBase64
              ? `<figure><img src="${s.imageDataBase64}" alt="${s.imageCaption ?? ''}" /><figcaption>${s.imageCaption ?? ''}</figcaption></figure>`
              : ''
          }
        </div>
        <footer>دانشگاه تهران — سامانهٔ تهران تز</footer>
      </section>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>ارائه دفاع — ${form.titleFa || 'پایان‌نامه'}</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; font-family: Vazirmatn, Tahoma, sans-serif; }
    body { margin: 0; padding: 20px; background: #e2e8f0; color: #0f172a; }
    .toolbar { position: sticky; top: 12px; z-index: 20; display: flex; justify-content: center; margin-bottom: 16px; }
    .toolbar button { background: #0b1d3a; color: #fff; border: 0; border-radius: 10px; padding: 10px 22px; font-weight: 800; cursor: pointer; }
    .slide {
      width: 277mm; min-height: 185mm; margin: 0 auto 20px; padding: 24px 32px;
      border-radius: 16px; display: flex; flex-direction: column; justify-content: space-between;
      page-break-after: always; break-after: page;
      background: ${isNavy ? 'linear-gradient(135deg, #081428 0%, #0f294a 55%, #1e3a8a 100%)' : '#ffffff'};
      color: ${isNavy ? '#f8fafc' : '#0f172a'};
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);
    }
    .slide-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; opacity: 0.9; }
    .badge { background: ${isNavy ? 'rgba(56,189,248,0.2)' : '#e0f2fe'}; color: ${isNavy ? '#7dd3fc' : '#0369a1'}; padding: 4px 12px; border-radius: 999px; font-weight: 700; }
    h2 { font-size: 26px; margin: 14px 0; color: ${isNavy ? '#ffffff' : '#0b1d3a'}; }
    .slide-body { flex: 1; display: flex; flex-direction: column; gap: 14px; justify-content: center; }
    ul { margin: 0; padding-right: 22px; line-height: 2; font-size: 17px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; background: ${isNavy ? 'rgba(255,255,255,0.08)' : '#f8fafc'}; }
    td { border: 1px solid ${isNavy ? 'rgba(255,255,255,0.2)' : '#cbd5e1'}; padding: 6px 10px; text-align: center; }
    tr.hdr td { font-weight: 800; background: ${isNavy ? 'rgba(255,255,255,0.14)' : '#e2e8f0'}; }
    figure { margin: 0; text-align: center; }
    figure img { max-height: 70mm; max-width: 100%; border-radius: 8px; }
    figcaption { font-size: 12px; margin-top: 4px; opacity: 0.85; }
    footer { font-size: 11px; opacity: 0.7; text-align: left; }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .slide { margin: 0; border-radius: 0; box-shadow: none; height: 185mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar"><button onclick="window.print()">چاپ یا ذخیره اسلایدها به صورت PDF</button></div>
  ${slideHtml}
</body>
</html>`;
}
