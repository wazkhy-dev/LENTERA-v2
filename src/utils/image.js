export const MAX_IMAGE_MB = 15;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;
export const MAX_IMAGE_ERROR = `Ukuran foto maksimal ${MAX_IMAGE_MB} MB.`;

/** Kenali tipe gambar dari isi file (bukan dari nama/ekstensi). */
export function sniffImageType(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  const tag = String.fromCharCode(...bytes.slice(0, 12));
  if (tag.startsWith('RIFF') && tag.slice(8) === 'WEBP') return 'image/webp';
  return null;
}

export function dataUrlToBytes(dataUrl) {
  const b64 = String(dataUrl).split(',')[1] || '';
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

/** Validasi ukuran dan isi file, lalu kembalikan data URL dengan tipe yang benar. */
export async function readImageFile(file) {
  if (file.size > MAX_IMAGE_BYTES) throw new Error(MAX_IMAGE_ERROR);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type) throw new Error('Format foto harus JPG, PNG, atau WEBP.');
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:${type};base64,${btoa(bin)}`;
}
