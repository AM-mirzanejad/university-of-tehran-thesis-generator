import { getChaptersForProfile, getFacultyProfile, UNIVERSITY_CONFIG } from './profiles.js';
import {
  extractCrossReferenceTargets,
  renderChapterDraftToLatex,
  renderCustomAcronymsTex,
  renderCustomGlossaryTex,
} from './chapter-parser.js';
import {
  renderCommandsTex,
  renderCustomBibEntries,
  renderEnTitleTex,
  renderFaTitleTex,
  renderMainTex,
  renderProjectReadme,
  renderSampleAppendix,
  renderSampleChapter,
  renderThesisPreambleTex,
} from './latex-renderer.js';
import type { AssetBundle, ThesisFormInput, VirtualFileMap } from './types.js';

export function getRequiredFontsForProfile(fontProfileId: ThesisFormInput['fontProfile']): string[] {
  const profile = UNIVERSITY_CONFIG.fontProfiles.find((f) => f.id === fontProfileId) ?? UNIVERSITY_CONFIG.fontProfiles[0];
  return profile.fonts;
}

export function buildThesisProject(input: ThesisFormInput, assets: AssetBundle): VirtualFileMap {
  const faculty = getFacultyProfile(input.facultyId);
  const chapters = getChaptersForProfile(input.degree, faculty?.degreeTrack);
  const files: VirtualFileMap = {};

  // Root files
  files['main.tex'] = renderMainTex(input);
  files['README.md'] = renderProjectReadme(input);
  files['latexmkrc'] = assets.latexmkrcText;
  files['build.sh'] = assets.buildShText;
  files['build.bat'] = assets.buildBatText;

  // Core LaTeX class and settings
  files['tex/tehran-thesis.cls'] = assets.coreClassText;
  files['tex/commands.tex'] = renderCommandsTex(input);
  files['tex/faTitle.tex'] = renderFaTitleTex(input);
  files['tex/enTitle.tex'] = renderEnTitleTex(input);
  files['tex/thesis_preamble.tex'] = renderThesisPreambleTex(input);

  const customBib = renderCustomBibEntries(input.customReferences ?? []);
  files['tex/MyReferences.bib'] = customBib
    ? `${assets.referencesBibText.trimEnd()}\n\n% --- Added via Tehran Thesis Web Generator ---\n${customBib}\n`
    : assets.referencesBibText;

  if (input.includeGlossaries || input.includeAcronyms || (input.symbolAbbreviations?.length ?? 0) > 0) {
    files['tex/glossaries-settings.tex'] = assets.glossariesSettingsText;
    const customGls = renderCustomGlossaryTex(input.glossaryTerms ?? []);
    files['tex/words.tex'] = customGls
      ? `${assets.wordsTexText.trimEnd()}\n\n% --- Added via Tehran Thesis Online Studio ---\n${customGls}\n`
      : assets.wordsTexText;
    const customAcro = renderCustomAcronymsTex(input.symbolAbbreviations ?? []);
    files['tex/acronyms.tex'] = customAcro
      ? `${assets.acronymsTexText.trimEnd()}\n\n% --- Added via Tehran Thesis Online Studio ---\n${customAcro}\n`
      : assets.acronymsTexText;
  }

  // Degree- & discipline-aware chapters (use student's online studio drafts if edited)
  const crossRefs =
    input.chapterDrafts && input.chapterDrafts.length > 0
      ? extractCrossReferenceTargets(input.chapterDrafts, input.mainLanguage)
      : {};

  if (input.chapterDrafts && input.chapterDrafts.length > 0) {
    input.chapterDrafts.forEach((draft) => {
      files[`tex/${draft.id}.tex`] = renderChapterDraftToLatex(draft, input, input.mediaAssets ?? [], crossRefs);
    });
  } else {
    chapters.forEach((chapter, index) => {
      const title = input.mainLanguage === 'en' ? chapter.titleEn : chapter.titleFa;
      files[`tex/${chapter.id}.tex`] = renderSampleChapter(index, title, input);
    });
  }

  // Embed any uploaded/generated images or charts from Online Studio into img/
  for (const media of input.mediaAssets ?? []) {
    const clean = media.dataBase64.includes(',') ? media.dataBase64.split(',')[1] : media.dataBase64;
    let bytes: Uint8Array;
    if (typeof atob === 'function') {
      const bin = atob(clean);
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } else {
      bytes = new Uint8Array(Buffer.from(clean, 'base64'));
    }
    files[`img/${media.filename}`] = bytes;
  }

  // Appendices
  if (input.includeAppendices) {
    if (input.appendixDrafts && input.appendixDrafts.length > 0) {
      input.appendixDrafts.forEach((appDraft) => {
        files[`tex/${appDraft.id}.tex`] = renderChapterDraftToLatex(appDraft, input, input.mediaAssets ?? [], crossRefs);
      });
    } else {
      files['tex/appendix1.tex'] = renderSampleAppendix(1, input);
      files['tex/appendix2.tex'] = renderSampleAppendix(2, input);
      files['tex/appendix3.tex'] = renderSampleAppendix(3, input);
    }
  }

  // Sample code
  if (input.includeCodeListings) {
    files['code/MatlabExample.m'] = assets.matlabExampleText;
  }

  // Binary assets (required fonts + essential images)
  const neededFonts = new Set(getRequiredFontsForProfile(input.fontProfile));
  for (const [relPath, bytes] of Object.entries(assets.binaryFiles)) {
    if (relPath.startsWith('font/')) {
      const fontName = relPath.slice('font/'.length);
      if (neededFonts.has(fontName)) {
        files[relPath] = bytes;
      }
    } else {
      files[relPath] = bytes;
    }
  }

  return files;
}
