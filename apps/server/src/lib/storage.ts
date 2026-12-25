import fs from 'node:fs/promises';
import path from 'node:path';
import { config, ROOT } from './config';

/** Uploaded files. Local disk in development, R2 or another S3-compatible bucket when configured. */
interface Storage {
  put(key: string, body: Buffer, mime: string): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  remove(key: string): Promise<void>;
  url(key: string): string;
}

export const UPLOAD_DIR = path.join(ROOT, 'uploads');

const disk: Storage = {
  async put(key, body) {
    const file = path.join(UPLOAD_DIR, key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, body);
  },
  get: (key) => fs.readFile(path.join(UPLOAD_DIR, key)).catch(() => null),
  remove: (key) => fs.rm(path.join(UPLOAD_DIR, key), { force: true }),
  url: (key) => `/uploads/${key}`,
};

async function bucket(): Promise<Storage> {
  const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = await import('@aws-sdk/client-s3');
  const client = new S3Client({ region: 'auto', endpoint: config.S3_ENDPOINT!, credentials: { accessKeyId: config.S3_ACCESS_KEY_ID!, secretAccessKey: config.S3_SECRET_ACCESS_KEY! } });
  const Bucket = config.S3_BUCKET!;
  return {
    put: async (Key, Body, ContentType) => void (await client.send(new PutObjectCommand({ Bucket, Key, Body, ContentType, CacheControl: 'public, max-age=31536000, immutable' }))),
    get: async (Key) => {
      try {
        const r = await client.send(new GetObjectCommand({ Bucket, Key }));
        return Buffer.from(await r.Body!.transformToByteArray());
      } catch {
        return null;
      }
    },
    remove: async (Key) => void (await client.send(new DeleteObjectCommand({ Bucket, Key }))),
    url: (key) => `${config.S3_PUBLIC_URL!.replace(/\/+$/, '')}/${key}`,
  };
}
export const storage = config.S3_BUCKET ? await bucket() : disk;
export const usesBucket = Boolean(config.S3_BUCKET);
