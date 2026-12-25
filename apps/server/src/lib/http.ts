import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodType } from 'zod';
import { log } from './log';

export class HttpError extends Error {
  constructor(public status: number, message: string, public code = 'error', public fields?: Record<string, string>) {
    super(message);
  }
}
export const notFound = (what = 'Page') => new HttpError(404, `${what} not found`, 'not_found');

export function parse<T>(schema: ZodType<T>, value: unknown): T {
  const r = schema.safeParse(value);
  if (r.success) return r.data;
  throw validationError(r.error);
}
function validationError(e: ZodError) {
  const fields: Record<string, string> = {};
  for (const i of e.issues) fields[i.path.join('.') || 'form'] ??= i.message;
  return new HttpError(400, Object.values(fields)[0] ?? 'Check the form', 'invalid', fields);
}

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) return next(err);
  res.removeHeader('Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (err instanceof ZodError) err = validationError(err);
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, fields: err.fields } });
    return;
  }
  const status = Number(err?.status ?? err?.statusCode);
  if (status >= 400 && status < 500) {
    res.status(status).json({ error: { code: 'bad_request', message: status === 413 ? 'That is too large' : 'The request could not be read' } });
    return;
  }
  if (err?.code === 'P2002') return void res.status(409).json({ error: { code: 'conflict', message: 'An entry with this value already exists' } });
  if (err?.code === 'P2025') return void res.status(404).json({ error: { code: 'not_found', message: 'Entry not found' } });
  if (err?.code === 'P2003') return void res.status(409).json({ error: { code: 'in_use', message: 'This entry is used elsewhere, or refers to something that does not exist' } });
  if (err?.code === 'P2023') return void res.status(400).json({ error: { code: 'invalid', message: 'Invalid identifier' } });
  log.error({ err, path: req.path }, 'Unhandled error');
  res.status(500).json({ error: { code: 'server', message: 'Something went wrong. Please try again.' } });
}

export const pageOf = (q: any, size: number) => {
  const page = Math.min(500, Math.max(1, Number.parseInt(String(q.page ?? '1'), 10) || 1));
  return { page, take: size, skip: (page - 1) * size };
};
/** First value of a query parameter as a short string. */
export const str = (v: unknown, max = 80) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
