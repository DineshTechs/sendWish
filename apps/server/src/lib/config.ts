import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

/** Repository root, both from src/lib (tsx) and from dist (bundled). */
export const ROOT = path.resolve(import.meta.dirname, import.meta.dirname.endsWith('dist') ? '../../..' : '../../../..');
dotenv.config({ path: path.join(ROOT, '.env'), quiet: true });

const blank = z.preprocess((v) => (v === '' ? undefined : v), z.string().optional());
const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().default(3000),
    HOST: z.string().default('0.0.0.0'),
    PUBLIC_URL: z.url().transform((s) => s.replace(/\/+$/, '')),
    DATABASE_URL: z.string().min(1),
    APP_SECRET: z.string().min(32, 'APP_SECRET must have at least 32 characters'),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    /** Header in which the host puts the visitor's address, such as x-real-ip on Railway. Used instead of counting proxies. */
    CLIENT_IP_HEADER: blank,
    /** Multiplies the visitor limits. Many phones share one address on Indian mobile networks. */
    RATE_LIMIT_SCALE: z.coerce.number().min(0.1).max(1000).default(5),
    LOG_LEVEL: z.string().default('info'),
    S3_ENDPOINT: blank, S3_BUCKET: blank, S3_ACCESS_KEY_ID: blank, S3_SECRET_ACCESS_KEY: blank, S3_PUBLIC_URL: blank,
    /** Example: smtps://user:password@smtp.example.com:465 */
    SMTP_URL: blank, MAIL_FROM: blank,
    VAPID_PUBLIC_KEY: blank, VAPID_PRIVATE_KEY: blank,
    GOOGLE_CLIENT_ID: blank, GOOGLE_CLIENT_SECRET: blank,
  })
  .refine((c) => !c.S3_BUCKET || (c.S3_ENDPOINT && c.S3_ACCESS_KEY_ID && c.S3_SECRET_ACCESS_KEY && c.S3_PUBLIC_URL), 'Set every S3_ variable, or none of them')
  .refine((c) => Boolean(c.SMTP_URL) === Boolean(c.MAIL_FROM), 'Set SMTP_URL and MAIL_FROM together, or neither')
  .refine((c) => Boolean(c.VAPID_PUBLIC_KEY) === Boolean(c.VAPID_PRIVATE_KEY), 'Set both VAPID_ keys, or neither')
  .refine((c) => c.NODE_ENV !== 'production' || c.PUBLIC_URL.startsWith('https://') || c.PUBLIC_URL.includes('localhost'), 'PUBLIC_URL must use https in production');

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Configuration problem:\n' + parsed.error.issues.map((i) => `- ${i.path.join('.')}: ${i.message}`).join('\n'));
  process.exit(1);
}
export const config = parsed.data;
export const isProd = config.NODE_ENV === 'production';
export const isTest = config.NODE_ENV === 'test';
/** Lets server rendering call the API without using up a visitor's rate limit. New for every process. */
export const INTERNAL_KEY = crypto.randomUUID();
