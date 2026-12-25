import type { NextFunction, Request, Response } from 'express';
import { config, isProd } from '../lib/config';
import { db } from '../lib/db';
import { HttpError } from '../lib/http';
import { mailEnabled, sendMail } from '../lib/mail';
import { hashPassword, newToken, sameCode, sha256, signed, verifyPassword } from '../lib/security';
import { getSettings } from './site';

const COOKIE = isProd ? '__Host-sw_session' : 'sw_session';
const DAYS = 30;
/** Staff sessions are short because they can change the site. */
const STAFF_HOURS = 12;

export interface SessionUser { id: string; email: string; name: string; role: string | null; permissions: string[] }
declare module 'express-serve-static-core' {
  interface Request { user?: SessionUser }
}

const withRole = { role: { include: { permissions: true } } } as const;

export async function loadUser(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE];
  if (typeof token === 'string' && token.length < 100) {
    const session = await db.session.findUnique({ where: { tokenHash: sha256(token) }, include: { user: { include: withRole } } });
    if (session && session.expiresAt > new Date() && session.user.status === 'ACTIVE') {
      const { id, email, name, role } = session.user;
      req.user = { id, email, name, role: role?.key ?? null, permissions: role?.permissions.map((p) => p.permissionKey) ?? [] };
    }
  }
  next();
}
export const requireUser = (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user) throw new HttpError(401, 'Please sign in', 'signed_out');
  next();
};
export const requirePermission = (key: string) => (req: Request, _res: Response, next: NextFunction) => {
  if (!req.user) throw new HttpError(401, 'Please sign in', 'signed_out');
  if (!req.user.permissions.includes(key)) throw new HttpError(403, 'Your role does not allow this', 'forbidden');
  next();
};

export async function startSession(res: Response, userId: string) {
  const user = await db.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });
  const maxAge = user.roleId ? STAFF_HOURS * 3_600_000 : DAYS * 86_400_000;
  const token = newToken(32);
  await db.session.create({ data: { tokenHash: sha256(token), userId, expiresAt: new Date(Date.now() + maxAge) } });
  res.cookie(COOKIE, token, { httpOnly: true, secure: isProd, sameSite: 'lax', path: '/', maxAge });
}
export async function endSession(req: Request, res: Response) {
  const token = req.cookies?.[COOKIE];
  if (typeof token === 'string') await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  res.clearCookie(COOKIE, { httpOnly: true, secure: isProd, sameSite: 'lax', path: '/' });
}

export async function signUp(input: { name: string; email: string; password: string }) {
  if (await db.user.findUnique({ where: { email: input.email } })) throw new HttpError(409, 'This email address already has an account. Sign in instead.', 'conflict', { email: 'Already registered' });
  return db.user.create({ data: { email: input.email, name: input.name, passwordHash: await hashPassword(input.password) } });
}
export async function signIn(input: { email: string; password: string }) {
  const user = await db.user.findUnique({ where: { email: input.email } });
  const ok = await verifyPassword(input.password, user?.passwordHash);
  if (!user || !ok) throw new HttpError(401, 'The email address or password is not right', 'bad_credentials');
  if (user.status === 'BANNED') throw new HttpError(403, 'This account is blocked', 'banned');
  return user;
}

// ---------- Proof that an email address belongs to the account ----------

const DAY = 86_400_000;
export async function sendVerification(userId: string) {
  const u = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (u.emailVerifiedAt || !mailEnabled) return;
  const until = Date.now() + 2 * DAY;
  const { siteName } = await getSettings();
  await sendMail({ to: u.email, subject: `Confirm your email address for ${siteName}`, title: 'Confirm your email address', lines: [`Hello ${u.name},`, `Press the button to confirm that this address is yours. You can then have ${siteName} email your scheduled wishes.`, 'If you did not create an account, ignore this message.'], button: ['Confirm my address', `${config.PUBLIC_URL}/api/v1/auth/verify?u=${u.id}&t=${until}&s=${signed('verify', u.id, u.email, String(until))}`], siteName });
}
export async function verifyEmail(q: Record<string, unknown>) {
  const [id, until, given] = [String(q.u), String(q.t), String(q.s)];
  const u = /^[0-9a-f-]{36}$/.test(id) ? await db.user.findUnique({ where: { id } }) : null;
  if (!u || !(Number(until) > Date.now()) || !sameCode(given, signed('verify', u.id, u.email, until))) return false;
  if (!u.emailVerifiedAt) await db.user.update({ where: { id }, data: { emailVerifiedAt: new Date() } });
  return true;
}

// ---------- Google sign-in (OpenID Connect, authorization code flow) ----------

export const googleEnabled = Boolean(config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET);
const callback = `${config.PUBLIC_URL}/api/v1/auth/google/callback`;
const STATE = 'sw_oauth';

/** Pages of this site only, so that a sign-in link cannot lead somewhere else. */
const safeNext = (v: unknown) => (typeof v === 'string' && /^\/(?![/\\])[\w\-/?=&%#.]{0,200}$/.test(v) ? v : null);
const NEXT = 'sw_next';

export function googleStart(res: Response, next?: unknown) {
  if (!googleEnabled) throw new HttpError(404, 'Google sign-in is not set up', 'not_found');
  const state = newToken();
  res.cookie(STATE, state, { httpOnly: true, secure: isProd, sameSite: 'lax', path: '/api/v1/auth', maxAge: 600_000 });
  const to = safeNext(next);
  if (to) res.cookie(NEXT, to, { httpOnly: true, secure: isProd, sameSite: 'lax', path: '/api/v1/auth', maxAge: 600_000 });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: config.GOOGLE_CLIENT_ID!, redirect_uri: callback, response_type: 'code', scope: 'openid email profile', state, prompt: 'select_account' })}`);
}
export async function googleFinish(req: Request, res: Response) {
  const { code, state } = req.query;
  const expected = req.cookies?.[STATE];
  res.clearCookie(STATE, { path: '/api/v1/auth' });
  if (!googleEnabled || typeof code !== 'string' || !expected || state !== expected) throw new HttpError(400, 'Google sign-in did not finish. Please try again.', 'oauth');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ code, client_id: config.GOOGLE_CLIENT_ID!, client_secret: config.GOOGLE_CLIENT_SECRET!, redirect_uri: callback, grant_type: 'authorization_code' }), signal: AbortSignal.timeout(10_000) });
  const { id_token } = (await r.json()) as { id_token?: string };
  if (!r.ok || !id_token) throw new HttpError(502, 'Google did not answer as expected', 'oauth');
  // Received straight from Google over TLS, so the claims can be read without checking the signature (OIDC Core 3.1.3.7).
  const claims = JSON.parse(Buffer.from(id_token.split('.')[1]!, 'base64url').toString()) as { sub: string; email?: string; email_verified?: boolean; name?: string; aud: string; iss: string };
  if (claims.aud !== config.GOOGLE_CLIENT_ID || !/^(https:\/\/)?accounts\.google\.com$/.test(claims.iss) || !claims.email || !claims.email_verified) throw new HttpError(400, 'This Google account cannot be used', 'oauth');

  const email = claims.email.toLowerCase();
  let user = await db.user.findUnique({ where: { googleId: claims.sub, emailVerifiedAt: new Date() } });
  if (!user) {
    const existing = await db.user.findUnique({ where: { email } });
    if (existing?.roleId) throw new HttpError(403, 'Staff accounts sign in with a password', 'forbidden');
    if (existing) {
      // Google proved who owns the address. A password set before that may belong to somebody else, so it is dropped.
      await db.session.deleteMany({ where: { userId: existing.id } });
      user = await db.user.update({ where: { id: existing.id }, data: { googleId: claims.sub, passwordHash: null, emailVerifiedAt: new Date() } });
    } else {
      user = await db.user.create({ data: { email, name: (claims.name ?? email.split('@')[0]!).slice(0, 60), googleId: claims.sub } });
    }
  }
  if (user.status === 'BANNED') throw new HttpError(403, 'This account is blocked', 'banned');
  await startSession(res, user.id);
  res.clearCookie(NEXT, { path: '/api/v1/auth' });
  res.redirect(safeNext(req.cookies?.[NEXT]) ?? '/saved');
}
