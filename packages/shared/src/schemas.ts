import { z } from 'zod';
import { designSchema } from './design';
import { LANGUAGE_CODES } from './languages';

/** Removes control and invisible direction characters that are used to spoof text; keeps joiners that Indian scripts need. */
export const cleanText = (s: string) =>
  s
    .normalize('NFC')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org)\b)/i;
// Lower case only, so a missing space after a full stop ("with you.In our hearts") is not mistaken for an address.
const SHORT_LINK = /\b[a-z0-9-]+\.(in|io|xyz|top|ru|cn|info|biz|site|online|shop|link|click|co|me|ly|gl|app)\b/;
export const containsLink = (s: string) => LINK.test(s) || SHORT_LINK.test(s);
const noLink = [(s: string) => !containsLink(s), 'Links are not allowed here'] as const;

const name = (label: string, max: number) =>
  z.string().transform(cleanText).pipe(z.string().min(1, `${label} is required`).max(max, `${label} can be up to ${max} characters`).refine(...noLink)).transform((s) => s.replace(/\n/g, ' '));
const optional = <T extends z.ZodType>(schema: T) => z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? undefined : (v ?? undefined)), schema.optional());

export const phoneSchema = z
  .string()
  .transform((s) => s.replace(/[\s().-]/g, ''))
  .pipe(z.string().regex(/^\+?\d{7,15}$/, 'Enter a valid phone number, 7 to 15 digits'));
export const langSchema = z.enum(LANGUAGE_CODES as [string, ...string[]]);
export const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{22}$/);
const slug = z.string().regex(/^[a-z0-9-]{1,80}$/);

export const EXPIRY_DAYS = [0, 7, 30, 90] as const;

/** Only these fields can change when a greeting is forwarded. */
export const personalizeSchema = z.object({
  senderName: name('Your name', 60),
  senderPhone: optional(phoneSchema),
  showPhone: z.boolean().default(false),
  recipientName: optional(name('Recipient name', 60)),
});
export type PersonalizeInput = z.input<typeof personalizeSchema>;

export const createGreetingSchema = personalizeSchema.extend({
  festival: slug,
  template: optional(slug),
  wishId: optional(z.uuid()),
  lang: langSchema.default('en'),
  title: name('Heading', 80),
  message: z.string().transform(cleanText).pipe(z.string().min(1, 'Write or choose a message').max(700, 'The message can be up to 700 characters').refine(...noLink)),
  design: designSchema,
  photoId: optional(z.uuid()),
  expiryDays: z.union(EXPIRY_DAYS.map((d) => z.literal(d)) as any).default(0) as z.ZodDefault<z.ZodType<number>>,
});
export type CreateGreetingInput = z.input<typeof createGreetingSchema>;

export const REPORT_REASONS = ['abusive', 'spam', 'impersonation', 'privacy', 'other'] as const;
export const reportSchema = z.object({ reason: z.enum(REPORT_REASONS), details: optional(z.string().transform(cleanText).pipe(z.string().max(500))) });

export const SHARE_CHANNELS = ['whatsapp', 'telegram', 'facebook', 'x', 'sms', 'email', 'native', 'copy', 'qr', 'image', 'pdf', 'print'] as const;
export type ShareChannel = (typeof SHARE_CHANNELS)[number];
export const shareEventSchema = z.object({ channel: z.enum(SHARE_CHANNELS) });

export const signUpSchema = z.object({
  name: name('Name', 60),
  email: z.email('Enter a valid email address').max(200).transform((s) => s.toLowerCase()),
  password: z.string().min(10, 'Use at least 10 characters').max(200),
});
export const signInSchema = z.object({ email: z.string().max(200).transform((s) => s.trim().toLowerCase()), password: z.string().min(1).max(200) });

export const profileSchema = z.object({ name: name('Name', 60), senderName: optional(name('Sender name', 60)), senderPhone: optional(phoneSchema) });
export const passwordChangeSchema = z.object({ current: z.string().max(200).default(''), password: z.string().min(10, 'Use at least 10 characters').max(200) });
const isZone = (z: string) => {
  try {
    return Boolean(new Intl.DateTimeFormat('en', { timeZone: z }));
  } catch {
    return false;
  }
};
/** The time as the sender reads it on their own clock. */
export const whenSchema = z.object({
  date: z.iso.date('Choose a date'),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a time'),
  timezone: z.string().max(60).refine(isZone, 'Unknown time zone'),
});
export const scheduleSchema = whenSchema.extend({
  token: z.string().max(40),
  channel: z.enum(['REMINDER', 'EMAIL']),
  email: optional(z.email('Enter a valid email address').max(200).transform((s) => s.toLowerCase())),
}).refine((d) => d.channel === 'REMINDER' || d.email, { path: ['email'], message: 'Enter the email address of the recipient' });
export type ScheduleInput = z.input<typeof scheduleSchema>;

export const savedDesignSchema = z.object({ name: name('Name', 60), festival: slug, title: name('Heading', 80), message: createGreetingSchema.shape.message, lang: langSchema, design: designSchema });
export const FAVORITE_KINDS = ['wish', 'template', 'greeting'] as const;
