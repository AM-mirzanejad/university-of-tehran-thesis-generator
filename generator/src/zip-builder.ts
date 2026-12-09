import JSZip from 'jszip';
import type { VirtualFileMap } from './types.js';

export async function createProjectZipBytes(files: VirtualFileMap, rootFolderName = 'tehran-thesis-project'): Promise<Uint8Array> {
  const zip = new JSZip();
  const root = zip.folder(rootFolderName) ?? zip;

  for (const [path, content] of Object.entries(files)) {
    const isExecutable = path.endsWith('.sh');
    root.file(path, content, isExecutable ? { unixPermissions: '755' } : undefined);
  }

  return zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}

export async function createProjectZipBlob(files: VirtualFileMap, rootFolderName = 'tehran-thesis-project'): Promise<Blob> {
  const bytes = await createProjectZipBytes(files, rootFolderName);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: 'application/zip' });
}
