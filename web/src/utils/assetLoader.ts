import { getRequiredFontsForProfile, type AssetBundle, type FontProfileId } from '@generator/index';

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`خطا در دریافت فایل قالب: ${url} (${res.status})`);
  }
  return res.text();
}

async function fetchBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`خطا در دریافت فایل دارایی: ${url} (${res.status})`);
  }
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

export async function loadBrowserAssets(
  fontProfile: FontProfileId,
  onProgress?: (loaded: number, total: number) => void,
): Promise<AssetBundle> {
  const base = './assets';
  const fonts = getRequiredFontsForProfile(fontProfile);
  const images = ['logo.png', 'logo-en.png', 'besm.jpg', 'lion.jpg'];
  const total = 9 + fonts.length + images.length;
  let completed = 0;

  const track = <T,>(promise: Promise<T>): Promise<T> =>
    promise.then((val) => {
      completed += 1;
      onProgress?.(completed, total);
      return val;
    });

  const [
    coreClassText,
    glossariesSettingsText,
    latexmkrcText,
    buildShText,
    buildBatText,
    referencesBibText,
    wordsTexText,
    acronymsTexText,
    matlabExampleText,
    ...binaries
  ] = await Promise.all([
    track(fetchText(`${base}/templates/core/tehran-thesis.cls`)),
    track(fetchText(`${base}/templates/core/glossaries-settings.tex`)),
    track(fetchText(`${base}/templates/core/latexmkrc`)),
    track(fetchText(`${base}/templates/core/build.sh`)),
    track(fetchText(`${base}/templates/core/build.bat`)),
    track(fetchText(`${base}/templates/shared/MyReferences.bib`)),
    track(fetchText(`${base}/templates/shared/words.tex`)),
    track(fetchText(`${base}/templates/shared/acronyms.tex`)),
    track(fetchText(`${base}/code/MatlabExample.m`)),
    ...fonts.map((fn) =>
      track(fetchBytes(`${base}/font/${encodeURIComponent(fn)}`)).then((bytes) => [`font/${fn}`, bytes] as const),
    ),
    ...images.map((img) =>
      track(fetchBytes(`${base}/img/${encodeURIComponent(img)}`)).then((bytes) => [`img/${img}`, bytes] as const),
    ),
  ]);

  const binaryFiles: Record<string, Uint8Array> = {};
  for (const [relPath, bytes] of binaries) {
    binaryFiles[relPath] = bytes;
  }

  return {
    coreClassText,
    glossariesSettingsText,
    latexmkrcText,
    buildShText,
    buildBatText,
    referencesBibText,
    wordsTexText,
    acronymsTexText,
    matlabExampleText,
    binaryFiles,
  };
}
