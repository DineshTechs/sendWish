import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { NextFunction, Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { config, INTERNAL_KEY, isTest } from './config';
import { HttpError } from './http';

const scryptAsync = promisify(scrypt) as (p: string, s: Buffer, l: number, o: object) => Promise<Buffer>;
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 128 * 1024 * 1024 };

/** 128 random bits as 22 URL-safe characters. */
export const newToken = (bytes = 16) => randomBytes(bytes).toString('base64url');
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('base64url')}$${(await scryptAsync(password.normalize('NFKC'), salt, 32, COST)).toString('base64url')}`;
}
export async function verifyPassword(password: string, stored: string | null | undefined) {
  // Spend the same time when the account does not exist.
  const [, salt = 'AAAAAAAAAAAAAAAAAAAAAA', hash = 'A'.repeat(43)] = stored?.split('$') ?? [];
  const expected = Buffer.from(hash, 'base64url');
  const actual = await scryptAsync(password.normalize('NFKC'), Buffer.from(salt, 'base64url'), 32, COST);
  return Boolean(stored) && expected.length === actual.length && timingSafeEqual(expected, actual);
}
export const sameToken = (raw: string, hash: string) => timingSafeEqual(Buffer.from(sha256(raw)), Buffer.from(hash));

/** A code that only this server can make, for links in email. */
export const signed = (purpose: string, ...parts: string[]) => createHmac('sha256', config.APP_SECRET).update([purpose, ...parts].join('|')).digest('base64url');
export const sameCode = (a: string, b: string) => timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

/** Same visitor, same day, same code; not reversible and not linkable across days. */
export const dailyHash = (ip: string) => createHmac('sha256', config.APP_SECRET).update(`${new Date().toISOString().slice(0, 10)}|${ip}`).digest('base64url').slice(0, 22);
export const monthlyHash = (id: string) => createHmac('sha256', config.APP_SECRET).update(`${new Date().toISOString().slice(0, 7)}|${id}`).digest('base64url').slice(0, 22);

/** Limits one network address. `strict` limits, such as password attempts, are never scaled up. */
export const limit = (max: number, minutes: number, message = 'Too many requests. Please wait a moment and try again.', strict = false) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit: strict ? max : Math.ceil(max * config.RATE_LIMIT_SCALE),
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: (req) => isTest ? req.get('x-test-limits') !== 'on' : req.get('x-internal') === INTERNAL_KEY,
    handler: (_req, _res, next) => next(new HttpError(429, message, 'rate_limited')),
  });

/** Blocks cross-site form posts: browsers always send Origin or Sec-Fetch-Site on them. */
export function sameOrigin(req: Request, _res: Response, next: NextFunction) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  const site = req.get('sec-fetch-site');
  const origin = req.get('origin');
  if (site && site !== 'same-origin' && site !== 'none') throw new HttpError(403, 'Cross-site request refused', 'forbidden');
  if (origin && origin !== config.PUBLIC_URL && origin !== `${req.protocol}://${req.get('host')}`) throw new HttpError(403, 'Cross-site request refused', 'forbidden');
  next();
}
