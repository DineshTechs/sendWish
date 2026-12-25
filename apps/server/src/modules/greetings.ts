import { createGreetingSchema, designSchema, personalizeSchema, type CreatedGreeting, type GreetingView, type ShareChannel } from '@sendwish/shared';
import type { z } from 'zod';
import { config } from '../lib/config';
import { day, db, Prisma } from '../lib/db';
import { HttpError, notFound } from '../lib/http';
import { newToken, sameToken, sha256 } from '../lib/security';
import { storage } from '../lib/storage';

const include = { festival: { select: { slug: true, name: true, greeting: true, scene: true, palette: true, wishesPath: true } }, template: { select: { slug: true, name: true } }, photo: true } as const;
type Row = Prisma.GreetingLinkGetPayload<{ include: typeof include }>;

export interface Creator { hash: string; userId?: string }
/** Links one network address can create in a day, counting new greetings and forwards. */
export const DAILY_LIMIT = Math.ceil(200 * config.RATE_LIMIT_SCALE);

export const greetingUrl = (token: string) => `${config.PUBLIC_URL}/g/${token}`;
const isOpen = (g: { status: string; expiresAt: Date | null }) => g.status === 'ACTIVE' && (!g.expiresAt || g.expiresAt > new Date());

async function checkAllowance(creator: Creator) {
  const since = new Date(Date.now() - 86_400_000);
  const made = await db.greetingLink.count({ where: { creatorHash: creator.hash, createdAt: { gt: since } } });
  if (made >= DAILY_LIMIT) throw new HttpError(429, 'You have reached the daily limit for new greetings. Please come back tomorrow.', 'daily_limit');
}

/** The number is kept only when the sender chose to show it. */
const phoneToStore = (d: { senderPhone?: string; showPhone: boolean }) => (d.showPhone && d.senderPhone ? d.senderPhone : null);

export async function createGreeting(input: z.output<typeof createGreetingSchema>, creator: Creator): Promise<CreatedGreeting> {
  await checkAllowance(creator);
  const festival = await db.festival.findFirst({ where: { slug: input.festival, isPublished: true } });
  if (!festival) throw notFound('Festival');
  const template = input.template ? await db.greetingTemplate.findFirst({ where: { slug: input.template, isActive: true }, include: { background: true } }) : null;
  if (input.template && !template) throw notFound('Template');
  if (input.photoId && !(await db.uploadedMedia.findFirst({ where: { id: input.photoId, kind: 'photo' } }))) throw notFound('Photo');
  const wish = input.wishId ? await db.wish.findUnique({ where: { id: input.wishId }, select: { id: true } }) : null;

  const token = newToken();
  const manageToken = newToken(24);
  await db.$transaction([
    db.greetingLink.create({
      data: {
        token, manageTokenHash: sha256(manageToken), festivalId: festival.id, templateId: template?.id, wishId: wish?.id, lang: input.lang, title: input.title, message: input.message, design: input.design, backgroundKey: template?.background?.key,
        photoId: input.photoId, senderName: input.senderName, senderPhone: phoneToStore(input), recipientName: input.recipientName, creatorHash: creator.hash, userId: creator.userId,
        expiresAt: input.expiryDays ? new Date(Date.now() + input.expiryDays * 86_400_000) : null,
      },
    }),
    ...(template ? [db.greetingTemplate.update({ where: { id: template.id }, data: { useCount: { increment: 1 } } })] : []),
    ...(wish ? [db.wish.update({ where: { id: wish.id }, data: { useCount: { increment: 1 } } })] : []),
  ]);
  return { token, url: greetingUrl(token), manageToken };
}

export async function findOpen(token: string): Promise<Row> {
  const g = await db.greetingLink.findUnique({ where: { token }, include });
  if (!g) throw notFound('Greeting');
  if (!isOpen(g)) throw new HttpError(410, 'This greeting is no longer available', 'gone');
  return g;
}

export const toView = (g: Row): GreetingView => ({
  token: g.token, lang: g.lang, title: g.title, message: g.message, design: designSchema.parse(g.design), photoUrl: g.photo ? storage.url(g.photo.key) : null, backgroundUrl: g.backgroundKey ? storage.url(g.backgroundKey) : null,
  senderName: g.senderName, senderPhone: g.senderPhone, recipientName: g.recipientName, festival: g.festival, template: g.template && { slug: g.template.slug, name: g.template.name }, createdAt: g.createdAt.toISOString(), expiresAt: g.expiresAt?.toISOString() ?? null,
});

/**
 * Makes a separate copy with new sender details. The parent row is only read.
 * Template, message, festival and design come from the parent and cannot be sent by the caller.
 */
export async function forwardGreeting(parentToken: string, input: z.output<typeof personalizeSchema>, creator: Creator): Promise<CreatedGreeting> {
  const parent = await findOpen(parentToken);
  await checkAllowance(creator);
  // The form starts with the previous sender's details. A new name with the old number means the number was overlooked.
  const leftover = input.senderPhone && input.senderPhone === parent.senderPhone && input.senderName !== parent.senderName;
  const token = newToken();
  const manageToken = newToken(24);
  await db.greetingLink.create({
    data: {
      token, manageTokenHash: sha256(manageToken), parentId: parent.id, rootId: parent.rootId ?? parent.id, depth: parent.depth + 1,
      festivalId: parent.festivalId, templateId: parent.templateId, wishId: parent.wishId, lang: parent.lang, title: parent.title, message: parent.message, design: parent.design as Prisma.InputJsonValue, backgroundKey: parent.backgroundKey, photoId: parent.photoId,
      senderName: input.senderName, senderPhone: leftover ? null : phoneToStore(input), recipientName: input.recipientName, creatorHash: creator.hash, userId: creator.userId,
      // A card with an end date keeps it, so forwarding cannot outlive the sender's choice.
      expiresAt: parent.expiresAt,
    },
  });
  return { token, url: greetingUrl(token), manageToken };
}

async function managed(token: string, manageToken: string) {
  const g = await db.greetingLink.findUnique({ where: { token }, include });
  if (!g || !manageToken || !sameToken(manageToken, g.manageTokenHash)) throw new HttpError(404, 'This manage link is not valid', 'not_found');
  return g;
}
export async function manageInfo(token: string, manageToken: string) {
  const g = await managed(token, manageToken);
  const [views, shares, forwards] = await Promise.all([db.greetingView.aggregate({ where: { greetingId: g.id }, _sum: { count: true } }), db.greetingShare.aggregate({ where: { greetingId: g.id }, _sum: { count: true } }), db.greetingLink.count({ where: { parentId: g.id } })]);
  return { status: isOpen(g) ? 'ACTIVE' : g.status === 'ACTIVE' ? 'EXPIRED' : g.status, title: g.title, senderName: g.senderName, recipientName: g.recipientName, url: greetingUrl(token), createdAt: g.createdAt, expiresAt: g.expiresAt, views: views._sum.count ?? 0, shares: shares._sum.count ?? 0, forwards };
}
/** Takes down this link only. Copies other people made carry their own details and stay with them. */
export async function revoke(token: string, manageToken: string) {
  const g = await managed(token, manageToken);
  await db.greetingLink.update({ where: { id: g.id }, data: { status: 'REVOKED', senderPhone: null } });
}
export async function setExpiry(token: string, manageToken: string, days: number) {
  const g = await managed(token, manageToken);
  await db.greetingLink.update({ where: { id: g.id }, data: { expiresAt: days ? new Date(Date.now() + days * 86_400_000) : null } });
}

export async function countView(token: string) {
  const g = await findOpen(token);
  await db.greetingView.upsert({ where: { greetingId_day: { greetingId: g.id, day: day() } }, create: { greetingId: g.id, day: day(), count: 1 }, update: { count: { increment: 1 } } });
}
export async function countShare(token: string, channel: ShareChannel) {
  const g = await findOpen(token);
  await db.greetingShare.upsert({ where: { greetingId_channel_day: { greetingId: g.id, channel, day: day() } }, create: { greetingId: g.id, channel, day: day(), count: 1 }, update: { count: { increment: 1 } } });
  if (g.wishId) await db.wish.update({ where: { id: g.wishId }, data: { shareCount: { increment: 1 } } });
}
export async function report(token: string, reason: string, details?: string) {
  const g = await findOpen(token);
  await db.report.create({ data: { greetingId: g.id, reason, details } });
}
