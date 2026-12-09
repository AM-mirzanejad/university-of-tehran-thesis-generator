import katex from 'katex';
import { useMemo } from 'react';
import {
  extractDocumentOutline,
  getDegreeProfile,
  getFacultyProfile,
  parseChapterBody,
  resolveChapterDrafts,
  type ThesisFormInput,
} from '@generator/index';

interface ThesisDocumentViewProps {
  form: ThesisFormInput;
  fontLoaded?: boolean;
}

function renderInlineText(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .replace(/@cite\[([a-zA-Z0-9_:.-]+)\]/g, '<span class="text-sky-700 font-semibold">[$1]</span>')
    .replace(/@gls\[([a-zA-Z0-9_:.-]+)\]/g, '<span class="underline decoration-dotted">$1</span>')
    .replace(/\$([^$\n]+)\$/g, (_m, tex) => {
      try {
        return `<span dir="ltr" class="inline-block px-0.5">${katex.renderToString(tex, {
          displayMode: false,
          throwOnError: false,
        })}</span>`;
      } catch {
        return tex;
      }
    });
}

export function ThesisDocumentView({ form, fontLoaded }: ThesisDocumentViewProps) {
  const degree = getDegreeProfile(form.degree);
  const faculty = form.facultyId === 'custom' ? null : getFacultyProfile(form.facultyId);
  const facultyFa = (form.customFacultyFa || faculty?.displayNameFa || 'دانشکده مربوطه').trim();
  const facultyEn = (form.customFacultyEn || faculty?.nameEn || 'Faculty').trim();
  const projectLabel = (form.thesisTypeFa || degree.projectLabelFa).trim();
  const fullNameFa = [form.firstNameFa, form.lastNameFa].filter(Boolean).join(' ') || 'نام و نام خانوادگی دانشجو';
  const fullNameEn = [form.firstNameEn, form.lastNameEn].filter(Boolean).join(' ') || 'Student Name';
  const chapters = useMemo(() => resolveChapterDrafts(form), [form]);
  const outline = useMemo(() => extractDocumentOutline(chapters, form.mainLanguage), [chapters, form.mainLanguage]);
  const mediaById = useMemo(
    () => new Map((form.mediaAssets ?? []).map((m) => [m.id, m])),
    [form.mediaAssets],
  );

  const docFont = fontLoaded
    ? form.fontProfile === 'irfonts'
      ? '"ThesisIRLotus", "Vazirmatn", serif'
      : '"ThesisXBNiloofar", "Vazirmatn", serif'
    : '"Vazirmatn", serif';

  const isEnMain = form.mainLanguage === 'en';

  return (
    <div
      className="print-document-root mx-auto max-w-3xl space-y-6 text-slate-900"
      style={{ fontFamily: docFont }}
    >
      {/* 1. Cover / Title Page */}
      <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs text-center space-y-6">
        <img src="./assets/img/logo.png" alt="آرم دانشگاه تهران" className="mx-auto h-20 w-auto object-contain" />
        <div className="space-y-1">
          <div className="text-base font-bold">دانشگاه تهران</div>
          {form.collegeFa && <div className="text-sm font-semibold text-slate-700">{form.collegeFa}</div>}
          <div className="text-base font-bold">{facultyFa}</div>
          {form.departmentFa && <div className="text-sm text-slate-600">{form.departmentFa}</div>}
        </div>

        <div className="text-sm font-bold text-slate-800">
          {form.degree === 'bsc'
            ? `${projectLabel}ٔ ${degree.labelFa} در رشتهٔ ${form.subjectFa || '---'}${form.fieldFa ? ` گرایش ${form.fieldFa}` : ''}`
            : `${projectLabel} برای دریافت درجهٔ ${degree.labelFa} در رشتهٔ ${form.subjectFa || '---'}${form.fieldFa ? ` گرایش ${form.fieldFa}` : ''}`}
        </div>

        <h1 className="py-4 text-2xl font-extrabold leading-relaxed text-slate-950">
          {form.titleFa || 'عنوان پایان‌نامه / رساله'}
        </h1>

        <div className="space-y-1">
          <p className="text-xs text-slate-500">نگارنده</p>
          <p className="text-base font-bold">{fullNameFa}</p>
          {form.studentId && <p className="text-xs text-slate-600">شماره دانشجویی: {form.studentId}</p>}
        </div>

        <div className="space-y-2 text-sm">
          <div>
            <p className="text-xs text-slate-500">{form.secondSupervisorFa ? 'اساتید راهنما' : 'استاد راهنما'}</p>
            <p className="font-bold">{form.firstSupervisorFa || '---'}</p>
            {form.secondSupervisorFa && <p className="font-bold">{form.secondSupervisorFa}</p>}
          </div>
          {form.firstAdvisorFa && (
            <div>
              <p className="text-xs text-slate-500">استاد مشاور</p>
              <p className="font-bold">{form.firstAdvisorFa}</p>
            </div>
          )}
        </div>

        <div className="pt-4 text-sm font-bold">{form.defenseDateFa || '۱۴۰۵'}</div>
      </section>

      {/* 2. Approval & Originality */}
      <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-5">
        <h2 className="text-center text-lg font-extrabold">{degree.features.approvalTitleFa}</h2>
        <p className="text-sm leading-7 text-justify">
          {projectLabel}ٔ {degree.labelFa} {form.honorificFa} <strong>{fullNameFa}</strong> به شماره دانشجویی{' '}
          {form.studentId || '---'} در رشتهٔ {form.subjectFa} با عنوان «{form.titleFa || '---'}» توسط هیأت داوران بررسی و ارزیابی گردید.
        </p>

        <div className="border-t border-slate-200 pt-4 space-y-2">
          <h3 className="text-center text-base font-bold">تعهدنامهٔ اصالت اثر</h3>
          <p className="text-sm leading-7 text-justify">
            اینجانب {fullNameFa} گواهی و تعهد می‌دهم که مطالب مندرج در این {projectLabel}ٔ {degree.labelFa} حاصل کار پژوهشی اینجانب است و به دستاوردهای پژوهشی دیگران مطابق مقررات ارجاع داده‌ام.
          </p>
          {form.ethicsCodeFa && (
            <p className="text-xs font-bold text-slate-700">شناسهٔ کد اخلاق در پژوهش: {form.ethicsCodeFa}</p>
          )}
        </div>
      </section>

      {/* 3. Persian Abstract & Auto-Generated TOC / LoF / LoT */}
      <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
        <div className="space-y-2">
          <h2 className="text-lg font-extrabold">چکیده</h2>
          <p className="text-sm leading-7 text-justify">{form.abstractFa}</p>
          <p className="text-xs font-bold text-slate-700">واژگان کلیدی: {form.keywordsFa}</p>
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-2">
          <h2 className="text-lg font-extrabold">فهرست مطالب (تولید خودکار)</h2>
          <ul className="space-y-1 text-sm">
            {outline.toc.map((item, idx) => (
              <li
                key={idx}
                className={
                  item.level === 1
                    ? 'font-bold text-slate-900 pt-1'
                    : item.level === 2
                      ? 'pr-5 text-slate-700'
                      : 'pr-9 text-xs text-slate-600'
                }
              >
                {item.level === 1 ? `فصل ${item.chapterIndex}: ` : ''}
                {item.title}
              </li>
            ))}
          </ul>
        </div>

        {outline.figures.length > 0 && (
          <div className="border-t border-slate-200 pt-4 space-y-1.5">
            <h3 className="text-base font-bold">فهرست اشکال و نمودارها</h3>
            <ul className="space-y-1 text-xs text-slate-700">
              {outline.figures.map((f, idx) => (
                <li key={idx}>
                  شکل {f.number}: {f.caption}
                </li>
              ))}
            </ul>
          </div>
        )}

        {outline.tables.length > 0 && (
          <div className="border-t border-slate-200 pt-4 space-y-1.5">
            <h3 className="text-base font-bold">فهرست جداول</h3>
            <ul className="space-y-1 text-xs text-slate-700">
              {outline.tables.map((t, idx) => (
                <li key={idx}>
                  جدول {t.number}: {t.caption}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 4. Chapters */}
      {chapters.map((ch, chIdx) => {
        const chNum = chIdx + 1;
        const chTitle = isEnMain ? ch.titleEn || ch.titleFa : ch.titleFa || ch.titleEn;
        const blocks = parseChapterBody(ch.body);
        let figNum = 0;
        let tabNum = 0;

        return (
          <section
            key={ch.id}
            dir={isEnMain ? 'ltr' : 'rtl'}
            className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-4"
          >
            <h2 className="border-b border-slate-200 pb-2 text-xl font-extrabold text-slate-950">
              {isEnMain ? `Chapter ${chNum}: ${chTitle}` : `فصل ${chNum}: ${chTitle}`}
            </h2>

            {blocks.map((block, bIdx) => {
              if (block.type === 'heading2') {
                return (
                  <h3 key={bIdx} className="pt-2 text-lg font-bold text-slate-900">
                    {block.text}
                  </h3>
                );
              }
              if (block.type === 'heading3') {
                return (
                  <h4 key={bIdx} className="pt-1 text-base font-bold text-slate-800">
                    {block.text}
                  </h4>
                );
              }
              if (block.type === 'paragraph') {
                return (
                  <p
                    key={bIdx}
                    className="text-sm leading-8 text-justify text-slate-800"
                    dangerouslySetInnerHTML={{ __html: renderInlineText(block.text) }}
                  />
                );
              }
              if (block.type === 'quote') {
                return (
                  <blockquote
                    key={bIdx}
                    className="border-r-4 border-sky-600 bg-slate-50 px-4 py-2 text-sm italic text-slate-700"
                    dangerouslySetInnerHTML={{ __html: renderInlineText(block.text) }}
                  />
                );
              }
              if (block.type === 'list') {
                return (
                  <ul key={bIdx} className="list-disc space-y-1 pr-6 text-sm text-slate-800">
                    {block.items.map((item, i) => (
                      <li key={i} dangerouslySetInnerHTML={{ __html: renderInlineText(item) }} />
                    ))}
                  </ul>
                );
              }
              if (block.type === 'math') {
                let html = '';
                try {
                  html = katex.renderToString(block.tex, { displayMode: true, throwOnError: false });
                } catch {
                  html = block.tex;
                }
                return (
                  <div
                    key={bIdx}
                    dir="ltr"
                    className="my-3 overflow-x-auto rounded-xl bg-slate-50/70 py-2 text-center"
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                );
              }
              if (block.type === 'code') {
                return (
                  <pre
                    key={bIdx}
                    dir="ltr"
                    className="overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs text-slate-100"
                  >
                    {block.code}
                  </pre>
                );
              }
              if (block.type === 'figure') {
                figNum += 1;
                const asset = mediaById.get(block.mediaId);
                const src = asset ? asset.dataBase64 : './assets/img/lion.jpg';
                return (
                  <figure key={bIdx} className="my-4 text-center space-y-2">
                    <img src={src} alt={block.caption} className="mx-auto max-h-72 rounded-lg object-contain" />
                    <figcaption className="text-xs font-bold text-slate-700">
                      {isEnMain ? `Figure ${chNum}-${figNum}: ` : `شکل ${chNum}-${figNum}: `}
                      {block.caption}
                    </figcaption>
                  </figure>
                );
              }
              if (block.type === 'table') {
                tabNum += 1;
                return (
                  <div key={bIdx} className="my-4 space-y-2 overflow-x-auto">
                    <p className="text-center text-xs font-bold text-slate-700">
                      {isEnMain ? `Table ${chNum}-${tabNum}: ` : `جدول ${chNum}-${tabNum}: `}
                      {block.caption}
                    </p>
                    <table className="w-full border-collapse text-xs">
                      <tbody>
                        {block.rows.map((row, rIdx) => (
                          <tr key={rIdx} className={rIdx === 0 ? 'bg-slate-100 font-bold' : ''}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="border border-slate-300 px-3 py-2 text-center">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              }
              return null;
            })}
          </section>
        );
      })}

      {/* 5. References & English Title Page */}
      {(form.customReferences?.length ?? 0) > 0 && (
        <section className="print-page-break rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-3">
          <h2 className="text-lg font-extrabold">فهرست منابع و مآخذ</h2>
          <ol className="list-decimal pr-6 space-y-2 text-sm">
            {form.customReferences.map((ref) => (
              <li key={ref.id}>
                {ref.author} ({ref.year}). <strong>{ref.title}</strong>. {ref.venue}.
              </li>
            ))}
          </ol>
        </section>
      )}

      <section dir="ltr" className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs text-center space-y-5">
        <img src="./assets/img/logo-en.png" alt="University of Tehran Logo" className="mx-auto h-16 w-auto object-contain" />
        <div className="space-y-1">
          <div className="text-sm font-bold">University of Tehran</div>
          <div className="text-sm font-bold">{facultyEn}</div>
        </div>
        <p className="text-xs text-slate-700">
          A {degree.latinWorkType} Submitted for the Degree of {form.latinDegreeText || degree.latinDegreeText} in{' '}
          {form.subjectEn || form.subjectFa}
        </p>
        <h2 className="py-3 text-xl font-extrabold text-slate-950">{form.titleEn || 'English Thesis Title'}</h2>
        <p className="text-sm font-bold">by {fullNameEn}</p>
        {form.firstSupervisorEn && <p className="text-xs">Supervisor: {form.firstSupervisorEn}</p>}
        <p className="pt-2 text-xs font-semibold">{form.defenseDateEn || '2027'}</p>
      </section>
    </div>
  );
}
