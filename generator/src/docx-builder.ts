import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  Table,
  TableCell,
  TableOfContents,
  TableRow,
  TextRun,
  WidthType,
  convertMillimetersToTwip,
} from 'docx';
import { extractDocumentOutline, parseChapterBody, resolveChapterDrafts } from './chapter-parser.js';
import { getDegreeProfile, getFacultyProfile } from './profiles.js';
import type { AssetBundle, ThesisFormInput, ThesisMediaAsset } from './types.js';

function base64ToUint8Array(b64: string): Uint8Array {
  const clean = b64.includes(',') ? b64.split(',')[1] : b64;
  if (typeof atob === 'function') {
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  return new Uint8Array(Buffer.from(clean, 'base64'));
}

function pRtl(
  text: string,
  opts: {
    bold?: boolean;
    size?: number;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    heading?: (typeof HeadingLevel)[keyof typeof HeadingLevel];
    spacingAfter?: number;
    spacingBefore?: number;
    pageBreakBefore?: boolean;
    font?: string;
    rtl?: boolean;
  } = {},
): Paragraph {
  const isRtl = opts.rtl ?? true;
  return new Paragraph({
    bidirectional: isRtl,
    alignment: opts.align ?? (isRtl ? AlignmentType.JUSTIFIED : AlignmentType.LEFT),
    heading: opts.heading,
    pageBreakBefore: opts.pageBreakBefore,
    spacing: {
      after: opts.spacingAfter ?? 160,
      before: opts.spacingBefore ?? 0,
      line: 320,
    },
    children: [
      new TextRun({
        text,
        bold: opts.bold,
        size: opts.size ?? 26, // 13pt
        font: opts.font ?? (isRtl ? 'B Nazanin' : 'Times New Roman'),
        rightToLeft: isRtl,
      }),
    ],
  });
}

function makeImageParagraph(
  bytes: Uint8Array,
  type: 'png' | 'jpg',
  width: number,
  height: number,
): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 120 },
    children: [
      new ImageRun({
        type,
        data: bytes,
        transformation: { width, height },
      }),
    ],
  });
}

function simpleBorderedTable(rows: string[][], rtl = true): Table {
  const colCount = Math.max(1, ...rows.map((r) => r.length));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    visuallyRightToLeft: rtl,
    rows: rows.map(
      (row, rIdx) =>
        new TableRow({
          children: Array.from({ length: colCount }, (_, cIdx) => {
            const cellText = row[cIdx] ?? '';
            return new TableCell({
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: '64748b' },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: '64748b' },
                left: { style: BorderStyle.SINGLE, size: 4, color: '64748b' },
                right: { style: BorderStyle.SINGLE, size: 4, color: '64748b' },
              },
              children: [
                new Paragraph({
                  bidirectional: rtl,
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 60, after: 60 },
                  children: [
                    new TextRun({
                      text: cellText,
                      bold: rIdx === 0,
                      size: 22,
                      font: rtl ? 'B Nazanin' : 'Times New Roman',
                      rightToLeft: rtl,
                    }),
                  ],
                }),
              ],
            });
          }),
        }),
    ),
  });
}

function cleanInlineMarkersForWord(text: string): string {
  return text
    .replace(/@cite\[([a-zA-Z0-9_:.-]+)\]/g, '[$1]')
    .replace(/@gls\[([a-zA-Z0-9_:.-]+)\]/g, '$1');
}

export async function createThesisDocxBytes(
  input: ThesisFormInput,
  assets: Pick<AssetBundle, 'binaryFiles'>,
): Promise<Uint8Array> {
  const degree = getDegreeProfile(input.degree);
  const faculty = input.facultyId === 'custom' ? null : getFacultyProfile(input.facultyId);
  const facultyFa = (input.customFacultyFa || faculty?.displayNameFa || 'دانشکده مربوطه').trim();
  const facultyEn = (input.customFacultyEn || faculty?.nameEn || 'Faculty').trim();
  const projectLabel = (input.thesisTypeFa || degree.projectLabelFa).trim();
  const fullNameFa = [input.firstNameFa, input.lastNameFa].filter(Boolean).join(' ') || 'نام دانشجو';
  const fullNameEn = [input.firstNameEn, input.lastNameEn].filter(Boolean).join(' ') || 'Student Name';
  const chapters = resolveChapterDrafts(input);
  const outline = extractDocumentOutline(chapters, input.mainLanguage);
  const mediaById = new Map<string, ThesisMediaAsset>((input.mediaAssets ?? []).map((m) => [m.id, m]));

  const logoFaBytes = assets.binaryFiles['img/logo.png'];
  const logoEnBytes = assets.binaryFiles['img/logo-en.png'];
  const lionBytes = assets.binaryFiles['img/lion.jpg'];

  const children: Array<Paragraph | Table | TableOfContents> = [];

  // 1. Cover Page
  if (logoFaBytes) {
    children.push(makeImageParagraph(logoFaBytes, 'png', 96, 96));
  }
  children.push(
    pRtl('دانشگاه تهران', { bold: true, size: 30, align: AlignmentType.CENTER, spacingAfter: 80 }),
    ...(input.collegeFa ? [pRtl(input.collegeFa, { bold: true, size: 26, align: AlignmentType.CENTER, spacingAfter: 80 })] : []),
    pRtl(facultyFa, { bold: true, size: 28, align: AlignmentType.CENTER, spacingAfter: 300 }),
    pRtl(
      input.degree === 'bsc'
        ? `${projectLabel}ٔ ${degree.labelFa} در رشتهٔ ${input.subjectFa}${input.fieldFa ? ` گرایش ${input.fieldFa}` : ''}`
        : `${projectLabel} برای دریافت درجهٔ ${degree.labelFa}\nدر رشتهٔ ${input.subjectFa}${input.fieldFa ? ` گرایش ${input.fieldFa}` : ''}`,
      { bold: true, size: 26, align: AlignmentType.CENTER, spacingAfter: 400 },
    ),
    pRtl(input.titleFa || 'عنوان پایان‌نامه', { bold: true, size: 38, align: AlignmentType.CENTER, spacingAfter: 480 }),
    pRtl('نگارنده', { size: 24, align: AlignmentType.CENTER, spacingAfter: 60 }),
    pRtl(fullNameFa, { bold: true, size: 30, align: AlignmentType.CENTER, spacingAfter: 360 }),
    pRtl(input.secondSupervisorFa ? 'اساتید راهنما' : 'استاد راهنما', { size: 24, align: AlignmentType.CENTER, spacingAfter: 60 }),
    pRtl(input.firstSupervisorFa || '---', { bold: true, size: 28, align: AlignmentType.CENTER, spacingAfter: 80 }),
    ...(input.secondSupervisorFa ? [pRtl(input.secondSupervisorFa, { bold: true, size: 28, align: AlignmentType.CENTER, spacingAfter: 160 })] : []),
    pRtl(input.defenseDateFa || '۱۴۰۵', { bold: true, size: 26, align: AlignmentType.CENTER, spacingBefore: 400 }),
  );

  // 2. Inner Title Page
  children.push(new Paragraph({ children: [new PageBreak()] }));
  if (logoFaBytes) {
    children.push(makeImageParagraph(logoFaBytes, 'png', 90, 90));
  }
  children.push(
    pRtl('دانشگاه تهران', { bold: true, size: 28, align: AlignmentType.CENTER, spacingAfter: 60 }),
    pRtl(facultyFa, { bold: true, size: 26, align: AlignmentType.CENTER, spacingAfter: 60 }),
    ...(input.departmentFa ? [pRtl(input.departmentFa, { size: 24, align: AlignmentType.CENTER, spacingAfter: 240 })] : []),
    pRtl(input.titleFa || 'عنوان پایان‌نامه', { bold: true, size: 36, align: AlignmentType.CENTER, spacingAfter: 360 }),
    pRtl(`نگارنده: ${fullNameFa}`, { bold: true, size: 28, align: AlignmentType.CENTER, spacingAfter: 80 }),
    ...(input.studentId ? [pRtl(`شماره دانشجویی: ${input.studentId}`, { size: 24, align: AlignmentType.CENTER, spacingAfter: 240 })] : []),
    pRtl(`استاد راهنما: ${input.firstSupervisorFa || '---'}`, { bold: true, size: 26, align: AlignmentType.CENTER, spacingAfter: 80 }),
    ...(input.firstAdvisorFa ? [pRtl(`استاد مشاور: ${input.firstAdvisorFa}`, { bold: true, size: 26, align: AlignmentType.CENTER, spacingAfter: 180 })] : []),
    pRtl(input.defenseDateFa || '۱۴۰۵', { bold: true, size: 24, align: AlignmentType.CENTER, spacingBefore: 300 }),
  );

  // 3. Approval / Defense Page
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    pRtl(degree.features.approvalTitleFa, { bold: true, size: 32, align: AlignmentType.CENTER, spacingAfter: 220 }),
    pRtl(
      `${projectLabel}ٔ ${degree.labelFa} ${input.honorificFa} ${fullNameFa} به شماره دانشجویی ${input.studentId || '---'} در رشتهٔ ${input.subjectFa} با عنوان «${input.titleFa || '---'}» توسط هیأت داوران بررسی و ارزیابی گردید.`,
      { size: 24, spacingAfter: 240 },
    ),
  );
  const committeeRows: string[][] = [['ردیف', 'سمت در هیأت', 'نام و نام خانوادگی', 'مرتبهٔ علمی', 'امضا']];
  let rIdx = 1;
  const pushMember = (role: string, name: string, rank: string) => {
    if (name.trim()) committeeRows.push([String(rIdx++), role, name.trim(), rank || '--', '']);
  };
  pushMember('استاد راهنما', input.firstSupervisorFa, input.firstSupervisorRankFa);
  pushMember('استاد راهنمای دوم', input.secondSupervisorFa, input.secondSupervisorRankFa);
  pushMember('استاد مشاور', input.firstAdvisorFa, input.firstAdvisorRankFa);
  pushMember('استاد مشاور دوم', input.secondAdvisorFa, input.secondAdvisorRankFa);
  pushMember('داور داخلی', input.internalJudgeFa, input.internalJudgeRankFa);
  pushMember('داور مدعو', input.externalJudgeFa, input.externalJudgeRankFa);
  pushMember('نماینده تحصیلات تکمیلی', input.graduateDeputyFa, input.graduateDeputyRankFa);
  children.push(simpleBorderedTable(committeeRows, true));

  // 4. Originality Declaration
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    pRtl('تعهدنامهٔ اصالت اثر', { bold: true, size: 32, align: AlignmentType.CENTER, spacingAfter: 240 }),
    pRtl(
      `اینجانب ${fullNameFa} به شمارهٔ دانشجویی ${input.studentId || '---'} در رشتهٔ ${input.subjectFa} گواهی و تعهد می‌دهم که مطالب مندرج در این ${projectLabel}ٔ ${degree.labelFa} حاصل کار پژوهشی اینجانب است و به دستاوردهای پژوهشی دیگران مطابق مقررات ارجاع داده‌ام.`,
      { size: 26, spacingAfter: 220 },
    ),
    ...(input.ethicsCodeFa?.trim()
      ? [pRtl(`شناسهٔ کد اخلاق در پژوهش: ${input.ethicsCodeFa.trim()}`, { bold: true, size: 24, spacingAfter: 180 })]
      : []),
    pRtl(`نام و نام خانوادگی: ${fullNameFa}\nامضا و تاریخ:`, { size: 24, align: AlignmentType.LEFT, spacingBefore: 360 }),
  );

  // 5. Dedication & Acknowledgement
  if (input.includeDedication && input.dedicationFa.trim()) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(pRtl('تقدیم به:', { bold: true, size: 28, spacingAfter: 200 }));
    children.push(pRtl(input.dedicationFa.trim(), { size: 26, align: AlignmentType.LEFT }));
  }
  if (input.includeAcknowledgement && input.acknowledgementFa.trim()) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(pRtl('قدردانی', { bold: true, size: 32, align: AlignmentType.CENTER, spacingAfter: 220 }));
    children.push(pRtl(input.acknowledgementFa.trim(), { size: 26 }));
  }

  // 6. Persian Abstract
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    pRtl('چکیده', { bold: true, size: 32, spacingAfter: 200 }),
    pRtl(input.abstractFa, { size: 26, spacingAfter: 200 }),
    pRtl(`واژگان کلیدی: ${input.keywordsFa}`, { bold: true, size: 24 }),
  );

  // 7. Table of Contents + Lists of Figures & Tables
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(pRtl('فهرست مطالب', { bold: true, size: 32, spacingAfter: 160 }));
  children.push(new TableOfContents('فهرست مطالب', { hyperlink: true, headingStyleRange: '1-3' }));
  for (const item of outline.toc) {
    const prefix = item.level === 1 ? `فصل ${item.chapterIndex}: ` : item.level === 2 ? '   • ' : '      - ';
    children.push(pRtl(`${prefix}${item.title}`, { bold: item.level === 1, size: item.level === 1 ? 24 : 22, spacingAfter: 60 }));
  }

  if (outline.figures.length > 0) {
    children.push(pRtl('فهرست اشکال و نمودارها', { bold: true, size: 28, spacingBefore: 240, spacingAfter: 120 }));
    for (const f of outline.figures) {
      children.push(pRtl(`شکل ${f.number}: ${f.caption}`, { size: 22, spacingAfter: 60 }));
    }
  }
  if (outline.tables.length > 0) {
    children.push(pRtl('فهرست جداول', { bold: true, size: 28, spacingBefore: 240, spacingAfter: 120 }));
    for (const t of outline.tables) {
      children.push(pRtl(`جدول ${t.number}: ${t.caption}`, { size: 22, spacingAfter: 60 }));
    }
  }

  // 8. Chapters
  const isEnMain = input.mainLanguage === 'en';
  chapters.forEach((ch, chIdx) => {
    const chNum = chIdx + 1;
    const chTitle = isEnMain ? ch.titleEn || ch.titleFa : ch.titleFa || ch.titleEn;
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(
      pRtl(isEnMain ? `Chapter ${chNum}: ${chTitle}` : `فصل ${chNum}: ${chTitle}`, {
        bold: true,
        size: 34,
        heading: HeadingLevel.HEADING_1,
        spacingAfter: 240,
        rtl: !isEnMain,
      }),
    );

    let figNum = 0;
    let tabNum = 0;
    for (const block of parseChapterBody(ch.body)) {
      if (block.type === 'heading2') {
        children.push(
          pRtl(block.text, {
            bold: true,
            size: 28,
            heading: HeadingLevel.HEADING_2,
            spacingBefore: 200,
            spacingAfter: 120,
            rtl: !isEnMain,
          }),
        );
      } else if (block.type === 'heading3') {
        children.push(
          pRtl(block.text, {
            bold: true,
            size: 26,
            heading: HeadingLevel.HEADING_3,
            spacingBefore: 140,
            spacingAfter: 100,
            rtl: !isEnMain,
          }),
        );
      } else if (block.type === 'paragraph') {
        children.push(pRtl(cleanInlineMarkersForWord(block.text), { size: 26, rtl: !isEnMain }));
      } else if (block.type === 'quote') {
        children.push(
          pRtl(`«${cleanInlineMarkersForWord(block.text)}»`, {
            size: 24,
            spacingBefore: 100,
            spacingAfter: 140,
            rtl: !isEnMain,
          }),
        );
      } else if (block.type === 'list') {
        for (const item of block.items) {
          children.push(pRtl(`• ${cleanInlineMarkersForWord(item)}`, { size: 24, spacingAfter: 80, rtl: !isEnMain }));
        }
      } else if (block.type === 'math') {
        children.push(
          pRtl(block.tex, {
            size: 22,
            align: AlignmentType.CENTER,
            font: 'Cambria Math',
            rtl: false,
            spacingBefore: 120,
            spacingAfter: 120,
          }),
        );
      } else if (block.type === 'code') {
        children.push(
          pRtl(block.code, {
            size: 20,
            align: AlignmentType.LEFT,
            font: 'Courier New',
            rtl: false,
            spacingBefore: 100,
            spacingAfter: 120,
          }),
        );
      } else if (block.type === 'figure') {
        figNum += 1;
        const asset = mediaById.get(block.mediaId);
        if (asset) {
          const imgType: 'png' | 'jpg' = asset.mimeType.includes('png') ? 'png' : 'jpg';
          const bytes = base64ToUint8Array(asset.dataBase64);
          const w = Math.min(440, asset.width || 400);
          const h = Math.round(w * ((asset.height || 260) / (asset.width || 400)));
          children.push(makeImageParagraph(bytes, imgType, w, h));
        } else if (lionBytes) {
          children.push(makeImageParagraph(lionBytes, 'jpg', 220, 180));
        }
        children.push(
          pRtl(
            isEnMain ? `Figure ${chNum}-${figNum}: ${block.caption}` : `شکل ${chNum}-${figNum}: ${block.caption}`,
            { size: 22, bold: true, align: AlignmentType.CENTER, spacingAfter: 180, rtl: !isEnMain },
          ),
        );
      } else if (block.type === 'table') {
        tabNum += 1;
        children.push(
          pRtl(
            isEnMain ? `Table ${chNum}-${tabNum}: ${block.caption}` : `جدول ${chNum}-${tabNum}: ${block.caption}`,
            { size: 22, bold: true, align: AlignmentType.CENTER, spacingBefore: 120, spacingAfter: 80, rtl: !isEnMain },
          ),
        );
        children.push(simpleBorderedTable(block.rows, !isEnMain));
      }
    }
  });

  // 9. References
  if ((input.customReferences?.length ?? 0) > 0) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(pRtl('فهرست منابع و مآخذ', { bold: true, size: 32, spacingAfter: 180 }));
    input.customReferences.forEach((ref, idx) => {
      children.push(
        pRtl(`[${idx + 1}] ${ref.author} (${ref.year}). ${ref.title}. ${ref.venue}.`, {
          size: 24,
          spacingAfter: 100,
        }),
      );
    });
  }

  // 10. English Abstract & English Title Page
  children.push(new Paragraph({ children: [new PageBreak()] }));
  children.push(
    pRtl('Abstract', { bold: true, size: 32, rtl: false, spacingAfter: 180 }),
    pRtl(input.abstractEn, { size: 24, rtl: false, spacingAfter: 180 }),
    pRtl(`Keywords: ${input.keywordsEn}`, { bold: true, size: 22, rtl: false }),
  );

  children.push(new Paragraph({ children: [new PageBreak()] }));
  if (logoEnBytes) {
    children.push(makeImageParagraph(logoEnBytes, 'png', 90, 90));
  }
  children.push(
    pRtl('University of Tehran', { bold: true, size: 28, align: AlignmentType.CENTER, rtl: false, spacingAfter: 60 }),
    pRtl(facultyEn, { bold: true, size: 26, align: AlignmentType.CENTER, rtl: false, spacingAfter: 200 }),
    pRtl(
      `A ${degree.latinWorkType} Submitted for the Degree of ${input.latinDegreeText || degree.latinDegreeText} in ${input.subjectEn || input.subjectFa}`,
      { size: 24, align: AlignmentType.CENTER, rtl: false, spacingAfter: 280 },
    ),
    pRtl(input.titleEn || 'English Thesis Title', { bold: true, size: 34, align: AlignmentType.CENTER, rtl: false, spacingAfter: 320 }),
    pRtl(`by ${fullNameEn}`, { bold: true, size: 26, align: AlignmentType.CENTER, rtl: false, spacingAfter: 220 }),
    ...(input.firstSupervisorEn ? [pRtl(`Supervisor: ${input.firstSupervisorEn}`, { size: 24, align: AlignmentType.CENTER, rtl: false, spacingAfter: 80 })] : []),
    pRtl(input.defenseDateEn || '2027', { bold: true, size: 24, align: AlignmentType.CENTER, rtl: false, spacingBefore: 240 }),
  );

  const doc = new Document({
    features: { updateFields: true },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertMillimetersToTwip(210),
              height: convertMillimetersToTwip(297),
            },
            margin: {
              top: convertMillimetersToTwip(30),
              bottom: convertMillimetersToTwip(25),
              right: convertMillimetersToTwip(35),
              left: convertMillimetersToTwip(25),
            },
          },
        },
        children,
      },
    ],
  });

  const b64 = await Packer.toBase64String(doc);
  return base64ToUint8Array(b64);
}

export async function createThesisDocxBlob(
  input: ThesisFormInput,
  assets: Pick<AssetBundle, 'binaryFiles'>,
): Promise<Blob> {
  const bytes = await createThesisDocxBytes(input, assets);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}
