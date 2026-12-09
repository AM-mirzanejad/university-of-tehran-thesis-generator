import fs from 'node:fs';
import path from 'node:path';

export function loadRepoAssets(repoRoot) {
  const readText = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf8');
  const readBin = (rel) => new Uint8Array(fs.readFileSync(path.join(repoRoot, rel)));

  const binaryFiles = {};
  const fontDir = path.join(repoRoot, 'font');
  for (const fn of fs.readdirSync(fontDir)) {
    if (fn.endsWith('.ttf') || fn.endsWith('.otf')) {
      binaryFiles[`font/${fn}`] = readBin(`font/${fn}`);
    }
  }

  for (const imgFile of ['logo.png', 'logo-en.png', 'besm.jpg', 'lion.jpg']) {
    const p = path.join(repoRoot, 'img', imgFile);
    if (fs.existsSync(p)) {
      binaryFiles[`img/${imgFile}`] = readBin(`img/${imgFile}`);
    }
  }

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
    binaryFiles,
  };
}

export function writeVirtualFiles(files, outDir) {
  for (const [relPath, content] of Object.entries(files)) {
    const absPath = path.join(outDir, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    if (typeof content === 'string') {
      fs.writeFileSync(absPath, content, 'utf8');
    } else {
      fs.writeFileSync(absPath, content);
    }
  }
}
