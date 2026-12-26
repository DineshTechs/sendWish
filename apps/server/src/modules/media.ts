import multer from 'multer';
import sharp, { type OutputInfo } from 'sharp';
import { db } from '../lib/db';
import { HttpError } from '../lib/http';
import { inTurn } from '../lib/pictures';
import { newToken } from '../lib/security';
import { storage } from '../lib/storage';

export const uploadOne = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 5 } }).single('file');

/** Re-encodes the picture. This removes location data and anything hidden in the file, and rejects what is not an image. */
export async function saveImage(file: Express.Multer.File | undefined, kind: 'photo' | 'background' | 'festival', maxBytes = 10 * 1024 * 1024) {
  if (!file) throw new HttpError(400, 'Choose a picture', 'invalid', { file: 'Choose a picture' });
  if (file.size > maxBytes) throw new HttpError(413, `The picture is larger than ${Math.round(maxBytes / 1048576)} MB`, 'too_large');
  const side = kind === 'photo' ? 900 : 1920;
  let out: { data: Buffer; info: OutputInfo };
  try {
    const image = sharp(file.buffer, { limitInputPixels: 50_000_000, failOn: 'error' });
    const { format } = await image.metadata();
    if (!['jpeg', 'png', 'webp', 'heif'].includes(format ?? '')) throw new Error('format');
    out = await inTurn(() => image.rotate().resize(side, side, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true }));
  } catch {
    throw new HttpError(400, 'Use a JPEG, PNG, WebP or AVIF picture', 'invalid', { file: 'This file could not be read as a picture' });
  }
  const key = `${kind}s/${newToken()}.webp`;
  await storage.put(key, out.data, 'image/webp');
  const media = await db.uploadedMedia.create({ data: { key, kind, mime: 'image/webp', width: out.info.width, height: out.info.height, bytes: out.data.length } });
  return { id: media.id, url: storage.url(key) };
}
