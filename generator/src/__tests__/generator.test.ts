import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import {
  buildThesisProject,
  createDefaultFormInput,
  createProjectZipBytes,
  escapeLatex,
  FACULTY_PROFILES,
  getDefaultLatinDegreeText,
  getDegreeProfile,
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
