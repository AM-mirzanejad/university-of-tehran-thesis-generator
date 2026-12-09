import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const targetRoot = path.join(repoRoot, 'web', 'public', 'assets');

const filesToCopy = [
  ['templates/core/tehran-thesis.cls', 'templates/core/tehran-thesis.cls'],
  ['templates/core/glossaries-settings.tex', 'templates/core/glossaries-settings.tex'],
  ['templates/core/latexmkrc', 'templates/core/latexmkrc'],
  ['templates/core/build.sh', 'templates/core/build.sh'],
  ['templates/core/build.bat', 'templates/core/build.bat'],
  ['templates/shared/MyReferences.bib', 'templates/shared/MyReferences.bib'],
  ['templates/shared/words.tex', 'templates/shared/words.tex'],
  ['templates/shared/acronyms.tex', 'templates/shared/acronyms.tex'],
  ['code/MatlabExample.m', 'code/MatlabExample.m'],
  ['img/logo.png', 'img/logo.png'],
  ['img/logo-en.png', 'img/logo-en.png'],
  ['img/besm.jpg', 'img/besm.jpg'],
  ['img/lion.jpg', 'img/lion.jpg'],
];

// Also copy llms.txt to web/public/ for AI search & crawler discovery
fs.copyFileSync(path.join(repoRoot, 'llms.txt'), path.join(repoRoot, 'web', 'public', 'llms.txt'));

const utConfig = JSON.parse(fs.readFileSync(path.join(repoRoot, 'config/university/ut.json'), 'utf8'));
for (const profile of utConfig.fontProfiles) {
  for (const fontFile of profile.fonts) {
    filesToCopy.push([`font/${fontFile}`, `font/${fontFile}`]);
  }
}

fs.mkdirSync(targetRoot, { recursive: true });
for (const [srcRel, dstRel] of filesToCopy) {
  const src = path.join(repoRoot, srcRel);
  const dst = path.join(targetRoot, dstRel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

console.log(`Synced ${filesToCopy.length} asset files to web/public/assets`);
