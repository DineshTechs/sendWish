import type { Design } from './design';

export interface SourceRef { title: string; publisher: string; url: string }
export interface DateInfo { date: string; endDate: string; daysAway: number; confidence: 'EXACT' | 'CALCULATED' | 'EXPECTED' | 'VERIFIED'; source?: string; sourceUrl?: string | null; note?: string | null }

export interface FestivalCard {
  /** Languages in which the page of this festival is complete. English is always there. */
  langs: string[];
  slug: string;
  name: string;
  greeting: string;
  summary: string;
  kind: 'FESTIVAL' | 'OBSERVANCE' | 'NATIONAL_DAY' | 'PERSONAL';
  category: { slug: string; name: string };
  tradition: string | null;
  countries: string[];
  scene: string;
  palette: string;
  image: string | null;
  wishesPath: string;
  isMajor: boolean;
  next: DateInfo | null;
}
export interface InfoSection { section: string; body: string; lang: string }
export interface RegionInfo { country: string; state: string; localName: string | null; note: string | null; dateOffset: number }
export interface FestivalDetail extends FestivalCard {
  /** Languages with enough messages for a page of their own. */
  wishLangs: string[];
  altNames: string[];
  description: string;
  calendarSystem: string;
  dateMethod: string;
  languages: string[];
  reviewStatus: string;
  reviewedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  sections: InfoSection[];
  regions: RegionInfo[];
  sources: SourceRef[];
  upcoming: (DateInfo & { year: number })[];
  templateCount: number;
  wishCount: number;
}
export interface CalendarItem extends DateInfo { festival: FestivalCard }
export interface WishItem { id: string; text: string; lang: string; festival: { slug: string; name: string; scene: string; palette: string; wishesPath: string }; categories: { slug: string; name: string; kind: string }[]; uses: number }
export interface TemplateItem {
  slug: string;
  name: string;
  type: string;
  style: { slug: string; name: string };
  festival: { slug: string; name: string; greeting: string } | null;
  design: Design;
  backgroundUrl: string | null;
  /** The words of a meme card: above the picture and below it. */
  caption: { title: string; message: string } | null;
  sample: string;
  uses: number;
}
export interface GreetingView {
  token: string;
  lang: string;
  title: string;
  message: string;
  design: Design;
  photoUrl: string | null;
  backgroundUrl: string | null;
  senderName: string;
  /** Present only when the sender chose to show it. */
  senderPhone: string | null;
  recipientName: string | null;
  festival: { slug: string; name: string; greeting: string; scene: string; palette: string; wishesPath: string };
  template: { slug: string; name: string } | null;
  createdAt: string;
  expiresAt: string | null;
}
export interface CreatedGreeting { token: string; url: string; manageToken: string }
export interface Paged<T> { items: T[]; total: number; page: number; pages: number }

export interface CategoryItem { slug: string; name: string; description: string; count: number; scene: string; palette: string }
export interface PageSummary { slug: string; title: string; summary: string }
export interface PageDetail extends PageSummary { type: 'ARTICLE' | 'STATIC'; body: string; seoTitle: string | null; seoDescription: string | null; updatedAt: string }
export interface PopularFestival extends FestivalCard { wish: string | null; wishCount: number }
export type MessageGroup = 'latest' | 'shared' | 'short' | 'emotional' | 'funny';
export interface HomeData {
  today: string;
  todays: CalendarItem[];
  upcoming: CalendarItem[];
  popular: PopularFestival[];
  templates: TemplateItem[];
  categories: CategoryItem[];
  month: { date: string; endDate: string; slug: string; name: string; palette: string }[];
  articles: PageSummary[];
  stories: { slug: string; name: string; scene: string; palette: string; text: string }[];
  messages: Record<MessageGroup, WishItem[]>;
  daily: WishItem | null;
  recent: FestivalCard[];
}
/** The messages of one occasion on the wishes page. */
export interface WishGroup { festival: FestivalCard; total: number; wishes: WishItem[] }

/** Main pages whose title and description can be changed in the admin area. */
export const SEO_PAGES = ['/', '/festivals', '/festival-calendar', '/wishes', '/greeting-templates', '/memes', '/create', '/about-festivals', '/articles'] as const;
export interface PageSeo { title: string; description: string }
export interface SiteInfo {
  siteName: string;
  tagline: string;
  contactEmail: string;
  social: { facebook: string; instagram: string; x: string; youtube: string };
  home: { id: string; visible: boolean }[];
  banner: { visible: boolean; text: string; link: string };
  defaults: { country: string; timezone: string };
  sharing: { whatsapp: boolean; telegram: boolean; facebook: boolean; x: boolean; sms: boolean; email: boolean };
  uploads: { photos: boolean; maxMegabytes: number };
  indexing: boolean;
  googleVerification: string;
  bingVerification: string;
  /** Measurement ID (G-…). Empty when Google Analytics is not used. */
  googleAnalytics: string;
  /** Titles and descriptions written by an editor, by address, in the language of this answer. */
  pageSeo: Partial<Record<string, PageSeo>>;
  languages: { code: string; nativeName: string; name: string; isReviewed: boolean; isIndexed: boolean }[];
  strings: Record<string, string>;
  /** The few words every card carries, by the language of the card. */
  cardWords: Record<string, { from: string; dear: string }>;
  google: boolean;
  /** A mail service is connected. */
  mail: boolean;
  /** Public key for browser reminders, or null when they are off. */
  pushKey: string | null;
  url: string;
}
export interface Account { id: string; name: string; email: string; role: string | null; permissions: string[]; senderName: string | null; senderPhone: string | null; hasPassword: boolean; emailVerified: boolean }
export interface ScheduledWishItem { id: string; token: string; url: string; title: string; recipientName: string | null; festival: string; channel: 'REMINDER' | 'EMAIL'; recipientEmail: string | null; sendAt: string; timezone: string; status: 'PENDING' | 'SENDING' | 'READY' | 'SENT' | 'FAILED' | 'CANCELLED'; problem: string | null; available: boolean }
export interface SavedDesignItem { id: string; name: string; festival: string; title: string; message: string; lang: string; design: Design; createdAt: string }
export interface MyGreeting { token: string; title: string; festival: string; recipientName: string | null; senderName: string; status: string; createdAt: string; expiresAt: string | null; views: number; design: Design; forwarded: boolean }
export interface ManageInfo { status: string; title: string; senderName: string; recipientName: string | null; url: string; createdAt: string; expiresAt: string | null; views: number; shares: number; forwards: number }
