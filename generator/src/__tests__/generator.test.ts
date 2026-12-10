import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import {
  buildThesisProject,
  countChapterWords,
  createDefaultFormInput,
  createProjectZipBytes,
  createThesisDocxBytes,
  escapeLatex,
  extractCrossReferenceTargets,
  extractDocumentOutline,
  FACULTY_PROFILES,
  getDefaultLatinDegreeText,
  getDegreeProfile,
  parseChapterBody,
  parseInlineTokens,
  persianTypographyFix,
  renderChapterDraftToLatex,
  serializeChapterBlocks,
  validateThesisInput,
  type AssetBundle,
} from '../index.js';

function createMockAssets(): AssetBundle {
  const repoRoot = path.resolve(import.meta.dirname, '../../..');
  const readText = (rel: string) => fs.readFileSync(path.join(repoRoot, rel), 'utf8');
  return {
    coreClassText: readText('templates/core/tehran-thesis.cls'),
    glossariesSettingsText: readText('templates/core/glossaries-settings.tex'),
    latexmkrcText: readText('templates/core/latexmkrc'),
    buildShText: readText('templates/core/build.sh'),
    buildBatText: readText('templates/core/build.bat'),
    referencesBibText: readText('templates/shared/MyReferences.bib'),
    wordsTexText: readText('templates/shared/words.tex'),
    acronymsTexText: readText('templates/shared/acronyms.tex'),
    matlabExampleText: readText('code/MatlabExample.m'),
    binaryFiles: {
      'font/IRLotusICEE.ttf': new Uint8Array([1, 2, 3]),
      'font/IRLotusICEE_Bold.ttf': new Uint8Array([1, 2, 3]),
      'font/IRLotusICEE_Iranic.ttf': new Uint8Array([1, 2, 3]),
      'font/IRLotusICEE_BoldIranic.ttf': new Uint8Array([1, 2, 3]),
      'font/IRTitr.ttf': new Uint8Array([1, 2, 3]),
      'font/LiberationSerif-Regular.ttf': new Uint8Array([1, 2, 3]),
      'font/LiberationSerif-Bold.ttf': new Uint8Array([1, 2, 3]),
      'font/LiberationSerif-Italic.ttf': new Uint8Array([1, 2, 3]),
      'font/LiberationSerif-BoldItalic.ttf': new Uint8Array([1, 2, 3]),
      'font/XB Niloofar.ttf': new Uint8Array([4, 5, 6]),
      'font/XB NiloofarBd.ttf': new Uint8Array([4, 5, 6]),
      'font/XB NiloofarIt.ttf': new Uint8Array([4, 5, 6]),
      'font/XB NiloofarBdIt.ttf': new Uint8Array([4, 5, 6]),
      'font/XB Titre.ttf': new Uint8Array([4, 5, 6]),
      'font/XB TitreIt.ttf': new Uint8Array([4, 5, 6]),
      'font/XB Titre Shadow.ttf': new Uint8Array([4, 5, 6]),
      'font/XB Titre ShadowIt.ttf': new Uint8Array([4, 5, 6]),
      'font/Junicode.ttf': new Uint8Array([4, 5, 6]),
      'font/Junicode-Bold.ttf': new Uint8Array([4, 5, 6]),
      'font/Junicode-Italic.ttf': new Uint8Array([4, 5, 6]),
      'font/Junicode-BoldItalic.ttf': new Uint8Array([4, 5, 6]),
      'img/logo.png': new Uint8Array([7, 8]),
      'img/logo-en.png': new Uint8Array([7, 8]),
      'img/besm.jpg': new Uint8Array([7, 8]),
      'img/lion.jpg': new Uint8Array([7, 8]),
    },
  };
}

describe('LaTeX escaping & validation', () => {
  it('escapes special LaTeX characters while keeping Persian text intact', () => {
    const out = escapeLatex('تحلیل داده & درصد % خطا #1_2 {test}');
    expect(out).toBe('تحلیل داده \\& درصد \\% خطا \\#1\\_2 \\{test\\}');
  });

  it('rejects missing required fields in Persian', () => {
    const empty = createDefaultFormInput('msc', 'fnst');
    const result = validateThesisInput(empty);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'firstNameFa')).toBe(true);
    expect(result.errors.some((e) => e.field === 'titleFa')).toBe(true);
    expect(result.errors.some((e) => e.field === 'firstSupervisorFa')).toBe(true);
  });

  it('requires English title and name when mainLanguage is en', () => {
    const input = {
      ...createDefaultFormInput('msc', 'fnst'),
      mainLanguage: 'en' as const,
      firstNameFa: 'سارا',
      lastNameFa: 'احمدی',
      studentId: '810101234',
      titleFa: 'عنوان فارسی',
      firstSupervisorFa: 'دکتر رضایی',
    };
    const result = validateThesisInput(input);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.field === 'titleEn')).toBe(true);
    expect(result.errors.some((e) => e.field === 'firstNameEn')).toBe(true);
  });
});

describe('Degree profiles & project generation', () => {
  const assets = createMockAssets();

  it.each(['bsc', 'msc', 'phd'] as const)('generates valid project structure for %s', async (degree) => {
    const profile = getDegreeProfile(degree);
    const input = {
      ...createDefaultFormInput(degree, 'fnst'),
      firstNameFa: 'آرش',
      lastNameFa: 'کیانی',
      studentId: '810199001',
      titleFa: 'بررسی مدل‌های یادگیری ماشین',
      firstSupervisorFa: 'دکتر نادری',
      fieldFa: '',
    };

    const files = buildThesisProject(input, assets);
    expect(files['main.tex']).toContain(degree);
    expect(files['tex/faTitle.tex']).toContain(`\\degree{${profile.labelFa}}`);
    expect(files['tex/faTitle.tex']).toContain('\\name{آرش}');
    expect(files['tex/faTitle.tex']).not.toMatch(/^\\field\{/m);

    for (let i = 1; i <= profile.features.defaultChapterCount; i++) {
      expect(files[`tex/chapter${i}.tex`]).toBeDefined();
    }

    if (degree === 'phd') {
      expect(files['tex/thesis_preamble.tex']).toContain('\\publicationsPage');
    } else {
      expect(files['tex/thesis_preamble.tex']).not.toContain('\\publicationsPage');
    }

    // Verify ZIP archive integrity
    const zipBytes = await createProjectZipBytes(files, `ut-${degree}`);
    const loaded = await JSZip.loadAsync(zipBytes);
    expect(loaded.file(`ut-${degree}/main.tex`)).not.toBeNull();
    expect(loaded.file(`ut-${degree}/tex/tehran-thesis.cls`)).not.toBeNull();
    expect(loaded.file(`ut-${degree}/font/IRLotusICEE.ttf`)).not.toBeNull();
    expect(loaded.file(`ut-${degree}/font/XB Niloofar.ttf`)).toBeNull();
    expect(loaded.file(`ut-${degree}/img/logo.png`)).not.toBeNull();
  });

  it('supports English primary language and mixed RTL/LTR metadata', () => {
    const input = {
      ...createDefaultFormInput('msc', 'engineering'),
      mainLanguage: 'en' as const,
      firstNameFa: 'مهسا',
      lastNameFa: 'رحیمی',
      firstNameEn: 'Mahsa',
      lastNameEn: 'Rahimi',
      studentId: '810198444',
      titleFa: 'بهینه‌سازی مصرف انرژی در شبکه‌های حسگر',
      titleEn: 'Energy Optimization in Wireless Sensor Networks using Deep RL',
      firstSupervisorFa: 'دکتر کریمی',
      firstSupervisorEn: 'Dr. Karimi',
      citationStyle: 'plainnat-fa' as const,
      fontProfile: 'xseries2' as const,
    };

    const files = buildThesisProject(input, assets);
    expect(files['main.tex']).toContain('enmain');
    expect(files['tex/commands.tex']).toContain('\\usepackage{polyglossia}');
    expect(files['tex/commands.tex']).toContain('\\usepackage{natbib}');
    expect(files['tex/commands.tex']).toContain('XB Niloofar.ttf');
    expect(files['tex/enTitle.tex']).toContain('Energy Optimization in Wireless Sensor Networks');
    expect(files['font/XB Niloofar.ttf']).toBeDefined();
    expect(files['font/IRLotusICEE.ttf']).toBeUndefined();
  });

  it('covers all 29 University of Tehran colleges, faculties, and campuses with track-aware Latin degrees', () => {
    expect(FACULTY_PROFILES.length).toBeGreaterThanOrEqual(29);
    for (const fac of FACULTY_PROFILES) {
      expect(fac.officialUrl).toMatch(/^https:\/\//);
      expect(fac.displayNameFa.length).toBeGreaterThan(2);
    }

    const lawInput = createDefaultFormInput('msc', 'lawpol');
    expect(lawInput.latinDegreeText).toBe('Master of Laws');
    expect(lawInput.citationStyle).toBe('chicago-fa');

    const artsInput = createDefaultFormInput('msc', 'literature');
    expect(artsInput.latinDegreeText).toBe('Master of Arts');

    const archInput = createDefaultFormInput('msc', 'finearts');
    expect(archInput.latinDegreeText).toBe('Master of Architecture');

    expect(getDefaultLatinDegreeText('phd', 'arts')).toBe('Doctor of Philosophy');
  });

  it('adapts chapter presets per discipline track and appends custom BibTeX references', () => {
    const vetInput = createDefaultFormInput('msc', 'vetmed');
    const vetFiles = buildThesisProject(vetInput, assets);
    expect(vetFiles['tex/chapter3.tex']).toContain('مواد و روش کار');

    const refInput = {
      ...createDefaultFormInput('msc', 'literature'),
      ethicsCodeFa: 'IR.UT.LIT.REC.1404.012',
      customReferences: [
        {
          id: '1',
          key: 'shafiei1402',
          type: 'book' as const,
          author: 'شفیعی کدکنی، محمدرضا',
          title: 'موسیقی شعر',
          venue: 'نشر آگاه',
          year: '۱۴۰۲',
        },
      ],
    };
    const refFiles = buildThesisProject(refInput, assets);
    expect(refFiles['tex/chapter1.tex']).toContain('کلیات و طرح پژوهش');
    expect(refFiles['tex/faTitle.tex']).toContain('\\ethicscode{IR.UT.LIT.REC.1404.012}');
    expect(refFiles['tex/MyReferences.bib']).toContain('@book{shafiei1402,');
    expect(refFiles['tex/MyReferences.bib']).toContain('language = {Persian}');
  });
});

describe('Online Studio chapter parser & Word (.docx) builder', () => {
  it('parses headings, math blocks, figures, tables, lists, and quotes and extracts ToC/LoF/LoT', () => {
    const body = [
      '## پیشینه پژوهش',
      'این متن یک @cite[shafiei1402] و فرمول $x^2 + y^2$ دارد.',
      '### مدل ریاضی',
      '$$E = mc^2$$',
      '![نمودار دقت مدل](media:m_acc)',
      '[[table:نتایج نهایی پژوهش]]',
      'مدل | دقت',
      'پایه | 92%',
      'پیشنهادی | 98.4%',
      '[[/table]]',
      '- مورد اول',
      '- مورد دوم',
      '> نقل قول علمی مهم',
    ].join('\n');

    const blocks = parseChapterBody(body);
    expect(blocks.some((b) => b.type === 'heading2' && b.text === 'پیشینه پژوهش')).toBe(true);
    expect(blocks.some((b) => b.type === 'heading3' && b.text === 'مدل ریاضی')).toBe(true);
    expect(blocks.some((b) => b.type === 'math' && b.tex === 'E = mc^2')).toBe(true);
    expect(blocks.some((b) => b.type === 'figure' && b.mediaId === 'm_acc' && b.caption === 'نمودار دقت مدل')).toBe(true);
    expect(blocks.some((b) => b.type === 'table' && b.caption === 'نتایج نهایی پژوهش' && b.rows.length === 3)).toBe(true);
    expect(blocks.some((b) => b.type === 'list' && b.items.length === 2)).toBe(true);
    expect(blocks.some((b) => b.type === 'quote' && b.text === 'نقل قول علمی مهم')).toBe(true);

    const outline = extractDocumentOutline(
      [
        {
          id: 'ch1',
          titleFa: 'مقدمه و کلیات',
          titleEn: 'Introduction',
          body,
        },
      ],
      'fa',
    );
    expect(outline.toc).toHaveLength(3);
    expect(outline.toc[0]).toMatchObject({ level: 1, title: 'مقدمه و کلیات', chapterIndex: 1 });
    expect(outline.toc[1]).toMatchObject({ level: 2, title: 'پیشینه پژوهش', chapterIndex: 1 });
    expect(outline.toc[2]).toMatchObject({ level: 3, title: 'مدل ریاضی', chapterIndex: 1 });
    expect(outline.figures).toHaveLength(1);
    expect(outline.figures[0]).toMatchObject({ number: '1-1', caption: 'نمودار دقت مدل', mediaId: 'm_acc' });
    expect(outline.tables).toHaveLength(1);
    expect(outline.tables[0]).toMatchObject({ number: '1-1', caption: 'نتایج نهایی پژوهش' });
  });

  it('renders custom chapterDrafts and mediaAssets into LaTeX files and ZIP bytes', async () => {
    const assets = createMockAssets();
    const tinyPngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    const input = {
      ...createDefaultFormInput('msc', 'ece'),
      chapterDrafts: [
        {
          id: 'ch1',
          titleFa: 'فصل سفارشی تست',
          titleEn: 'Custom Chapter',
          body: [
            '## بخش اول تست',
            'متن فارسی همراه با @cite[ref1]',
            '$$a^2 + b^2 = c^2$$',
            '![تصویر نمونه](media:m1)',
            '[[table:جدول نتایج]]',
            'شاخص | مقدار',
            'دقت | 95%',
            '[[/table]]',
          ].join('\n'),
        },
      ],
      mediaAssets: [
        {
          id: 'm1',
          filename: 'sample_chart.png',
          mimeType: 'image/png',
          dataBase64: tinyPngBase64,
        },
      ],
    };

    const latex = renderChapterDraftToLatex(input.chapterDrafts[0], input, input.mediaAssets);
    expect(latex).toContain('\\chapter{فصل سفارشی تست}');
    expect(latex).toContain('\\section{بخش اول تست}');
    expect(latex).toContain('\\cite{ref1}');
    expect(latex).toContain('\\includegraphics');
    expect(latex).toContain('sample_chart');
    expect(latex).toContain('\\begin{table}');

    const files = buildThesisProject(input, assets);
    const zipBytes = await createProjectZipBytes(files);
    const loadedZip = await JSZip.loadAsync(zipBytes);
    expect(loadedZip.file('tehran-thesis-project/img/sample_chart.png')).not.toBeNull();
    const ch1Text = await loadedZip.file('tehran-thesis-project/tex/ch1.tex')?.async('string');
    expect(ch1Text).toContain('\\chapter{فصل سفارشی تست}');
  });

  it('builds a valid Word (.docx) package containing UT logo and thesis chapters', async () => {
    const repoRoot = path.resolve(import.meta.dirname, '../../..');
    const assets = createMockAssets();
    assets.binaryFiles['img/logo.png'] = new Uint8Array(fs.readFileSync(path.join(repoRoot, 'img/logo.png')));
    assets.binaryFiles['img/logo-en.png'] = new Uint8Array(fs.readFileSync(path.join(repoRoot, 'img/logo-en.png')));

    const tinyPngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    const input = {
      ...createDefaultFormInput('msc', 'ece'),
      titleFa: 'طراحی سامانه آزمون آنلاین پایان‌نامه',
      firstNameFa: 'امیرحسین',
      lastNameFa: 'میرزانژاد',
      ethicsCodeFa: 'IR.UT.ECE.REC.1404.099',
      chapterDrafts: [
        {
          id: 'ch1',
          titleFa: 'مقدمه سامانه',
          titleEn: 'Introduction',
          body: [
            '## بیان مسئله',
            'محتوای **پررنگ** و *مورب* همراه با پانویس@fn[یادداشت آزمایشی ورد] و معادل@fn[Machine Learning].',
            '1. گام اول آزمایش',
            '2. گام دوم آزمایش',
            '![شکل تست](media:m1)',
          ].join('\n'),
        },
      ],
      mediaAssets: [
        {
          id: 'm1',
          filename: 'tiny.png',
          mimeType: 'image/png',
          dataBase64: tinyPngBase64,
        },
      ],
    };

    const latexOut = renderChapterDraftToLatex(input.chapterDrafts[0], input, input.mediaAssets);
    expect(latexOut).toContain('\\textbf{پررنگ}');
    expect(latexOut).toContain('\\textit{مورب}');
    expect(latexOut).toContain('\\footnote{یادداشت آزمایشی ورد}');
    expect(latexOut).toContain('\\LTRfootnote{Machine Learning}');
    expect(latexOut).toContain('\\begin{enumerate}');

    const toks = parseInlineTokens('سلام **دنیا** با @fn[پانویس] و $x^2$');
    expect(toks.some((t) => t.type === 'bold' && t.value === 'دنیا')).toBe(true);
    expect(toks.some((t) => t.type === 'fn' && t.text === 'پانویس')).toBe(true);
    expect(toks.some((t) => t.type === 'math' && t.tex === 'x^2')).toBe(true);
    expect(countChapterWords('سلام دنیا **تست** @fn[پانویس واحد]')).toBe(5);

    const docxBytes = await createThesisDocxBytes(input, assets);
    expect(docxBytes.byteLength).toBeGreaterThan(5000);

    const docxZip = await JSZip.loadAsync(docxBytes);
    const docXml = await docxZip.file('word/document.xml')?.async('string');
    expect(docXml).toBeDefined();
    expect(docXml).toContain('طراحی سامانه آزمون آنلاین پایان‌نامه');
    expect(docXml).toContain('امیرحسین میرزانژاد');
    expect(docXml).toContain('مقدمه سامانه');
    expect(docXml).toContain('IR.UT.ECE.REC.1404.099');

    const footnotesXml = await docxZip.file('word/footnotes.xml')?.async('string');
    expect(footnotesXml).toBeDefined();
    expect(footnotesXml).toContain('یادداشت آزمایشی ورد');
    expect(footnotesXml).toContain('Machine Learning');

    const mediaFiles = Object.keys(docxZip.files).filter((f) => f.startsWith('word/media/'));
    expect(mediaFiles.length).toBeGreaterThanOrEqual(2);
  });

  it('supports theorems/callouts, cross-references, custom appendices, and glossary entries across LaTeX and Word', async () => {
    const assets = createMockAssets();
    const input = {
      ...createDefaultFormInput('msc', 'ece'),
      includeAppendices: true,
      chapterDrafts: [
        {
          id: 'ch1',
          titleFa: 'فصل اول تست',
          titleEn: 'Chapter One',
          body: [
            '## بیان قضیه',
            'مطابق @ref[fig:1-1] همگرایی برقرار است.',
            ':::theorem همگرایی مدل',
            'برای هر ورودی کراندار، خطا به صفر میل می‌کند.',
            ':::',
            '![نمودار همگرایی](media:m1)',
          ].join('\n'),
        },
      ],
      appendixDrafts: [
        {
          id: 'app1',
          titleFa: 'کدهای تکمیلی',
          titleEn: 'Extra Code',
          body: '## الگوریتم کامل\nمتن پیوست اختصاصی دانشجو.',
        },
      ],
      glossaryTerms: [
        {
          id: 'g1',
          key: 'GradientDescent',
          fa: 'گرادیان کاهشی',
          en: 'Gradient Descent',
        },
      ],
    };

    const crossRefs = extractCrossReferenceTargets(input.chapterDrafts, 'fa');
    expect(crossRefs['fig:1-1']?.latexLabel).toBe('fig:ch1-1');
    expect(crossRefs['fig:1-1']?.label).toBe('شکل 1-1');

    const files = buildThesisProject(input, assets);
    expect(files['tex/ch1.tex']).toContain('\\ref{fig:ch1-1}');
    expect(files['tex/ch1.tex']).toContain('\\begin{theorem}[همگرایی مدل]');
    expect(files['tex/app1.tex']).toContain('\\chapter{کدهای تکمیلی}');
    expect(files['main.tex']).toContain('\\include{./tex/app1}');
    expect(files['tex/words.tex']).toContain('\\newglossaryentry{GradientDescent}');

    const docxBytes = await createThesisDocxBytes(input, assets);
    const docxZip = await JSZip.loadAsync(docxBytes);
    const docXml = await docxZip.file('word/document.xml')?.async('string');
    expect(docXml).toContain('شکل 1-1');
    expect(docXml).toContain('قضیه (همگرایی مدل)');
    expect(docXml).toContain('کدهای تکمیلی');
    expect(docXml).toContain('گرادیان کاهشی');
  });

  it('supports Persian ZWNJ typography fixer, two-column poems, algorithms, legal sources, and side-by-side subfigures', async () => {
    const rawText = 'این روش مي شود در کتاب ها به كار رود $x_1 + y_2$ و @cite[Ref2026].';
    const fixed = persianTypographyFix(rawText, false);
    expect(fixed).toContain('می\u200cشود');
    expect(fixed).toContain('کتاب\u200cها');
    expect(fixed).toContain('کار');
    expect(fixed).toContain('$x_1 + y_2$');
    expect(fixed).toContain('@cite[Ref2026]');

    const assets = createMockAssets();
    const tinyPngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    const input = {
      ...createDefaultFormInput('msc', 'ece'),
      chapterDrafts: [
        {
          id: 'ch1',
          titleFa: 'فصل بین‌رشته‌ای',
          titleEn: 'Interdisciplinary',
          body: [
            ':::poem',
            'توانا بود هر که دانا بود | ز دانش دل پیر برنا بود',
            ':::',
            ':::algorithm الگوریتم آموزش',
            'ورودی داده خام',
            'خروجی مدل بهینه',
            ':::',
            ':::source ماده ۱۰ قانون مدنی',
            'قراردادهای خصوصی نافذ است.',
            ':::',
            ':::figures مقایسه دو تصویر',
            '![(الف) تصویر پایه](media:m1)',
            '![(ب) تصویر خروجی](media:m2)',
            ':::',
          ].join('\n'),
        },
      ],
      mediaAssets: [
        { id: 'm1', filename: 'img1.png', mimeType: 'image/png', dataBase64: tinyPngBase64 },
        { id: 'm2', filename: 'img2.png', mimeType: 'image/png', dataBase64: tinyPngBase64 },
      ],
    };

    const files = buildThesisProject(input, assets);
    expect(files['tex/ch1.tex']).toContain('توانا بود هر که دانا بود');
    expect(files['tex/ch1.tex']).toContain('\\begin{framed}');
    expect(files['tex/ch1.tex']).toContain('\\begin{minipage}');

    const docxBytes = await createThesisDocxBytes(input, assets);
    const docxZip = await JSZip.loadAsync(docxBytes);
    const docXml = await docxZip.file('word/document.xml')?.async('string');
    expect(docXml).toContain('توانا بود هر که دانا بود');
    expect(docXml).toContain('الگوریتم آموزش');
    expect(docXml).toContain('ماده ۱۰ قانون مدنی');
    expect(docXml).toContain('مقایسه دو تصویر');
  });

  it('supports aligned and LTR paragraph blocks across parser, serializer, LaTeX, and Word', async () => {
    const assets = createMockAssets();
    const md = [
      '## بخش ترازبندی',
      '',
      ':::align center',
      'متن وسط‌چین نمونه',
      ':::',
      '',
      ':::ltr',
      'This English paragraph is left-to-right inside a Persian thesis.',
      ':::',
      '',
      ':::align left rtl',
      'متن چپ‌چین فارسی',
      ':::',
      '',
      ':::pagebreak',
    ].join('\n');

    const blocks = parseChapterBody(md);
    expect(blocks).toHaveLength(5);
    expect(blocks[4]).toEqual({ type: 'pagebreak' });
    expect(blocks[1]).toEqual({ type: 'paragraph', text: 'متن وسط‌چین نمونه', align: 'center' });
    expect(blocks[2]).toEqual({
      type: 'paragraph',
      text: 'This English paragraph is left-to-right inside a Persian thesis.',
      align: 'left',
      dir: 'ltr',
    });
    expect(blocks[3]).toEqual({ type: 'paragraph', text: 'متن چپ‌چین فارسی', align: 'left', dir: 'rtl' });

    const roundTripped = serializeChapterBlocks(blocks);
    expect(parseChapterBody(roundTripped)).toEqual(blocks);

    const input = {
      ...createDefaultFormInput('msc', 'ece'),
      chapterDrafts: [{ id: 'ch1', titleFa: 'فصل اول', titleEn: 'Chapter 1', body: md }],
    };
    const files = buildThesisProject(input, assets);
    expect(files['tex/ch1.tex']).toContain('\\begin{center}\nمتن وسط‌چین نمونه\n\\end{center}');
    expect(files['tex/ch1.tex']).toContain('\\begin{flushleft}\n\\begin{latin}\nThis English paragraph is left-to-right inside a Persian thesis.\n\\end{latin}\n\\end{flushleft}');

    const docxBytes = await createThesisDocxBytes(input, assets);
    const docxZip = await JSZip.loadAsync(docxBytes);
    const docXml = await docxZip.file('word/document.xml')?.async('string');
    expect(docXml).toContain('متن وسط‌چین نمونه');
    expect(docXml).toContain('This English paragraph is left-to-right inside a Persian thesis.');
  });

  it('supports citation styles, symbol/abbreviation list, and Irandoc clean Word export', async () => {
    const assets = createMockAssets();
    const input = {
      ...createDefaultFormInput('msc', 'ece'),
      citationStyle: 'plainnat-fa' as const,
      customReferences: [
        {
          id: 'r1',
          key: 'Rezaei1402',
          type: 'article' as const,
          author: 'علی رضایی',
          title: 'یادگیری عمیق در شبکه‌های هوشمند',
          venue: 'فصلنامه علمی مهندسی',
          year: '1402',
        },
      ],
      symbolAbbreviations: [
        { id: 's1', symbol: 'MLP', meaning: 'پرسپترون چندلایه (Multi-Layer Perceptron)' },
      ],
      chapterDrafts: [
        {
          id: 'ch1',
          titleFa: 'فصل اول',
          titleEn: 'Chapter 1',
          body: 'این روش بر اساس پژوهش @cite[Rezaei1402] طراحی شده است.',
          notes: 'یادداشت موقت فصل که نباید چاپ شود.',
        },
      ],
    };

    const files = buildThesisProject(input, assets);
    expect(files['tex/acronyms.tex']).toContain('\\newacronym{MLP}{MLP}{پرسپترون چندلایه');
    expect(files['tex/ch1.tex']).not.toContain('یادداشت موقت فصل');

    const docxBytes = await createThesisDocxBytes(input, assets);
    const docxZip = await JSZip.loadAsync(docxBytes);
    const docXml = await docxZip.file('word/document.xml')?.async('string');
    expect(docXml).toContain('(علی رضایی، 1402)');
    expect(docXml).toContain('فهرست علائم و اختصارات');
    expect(docXml).toContain('پرسپترون چندلایه');

    const irandocBytes = await createThesisDocxBytes(input, assets, { irandocClean: true });
    const irandocZip = await JSZip.loadAsync(irandocBytes);
    const irandocXml = await irandocZip.file('word/document.xml')?.async('string');
    expect(irandocXml).toContain('طراحی شده است');
    expect(irandocXml).not.toContain('فهرست منابع و مآخذ');
  });
});
