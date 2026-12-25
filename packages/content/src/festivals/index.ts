import { MAJOR } from './major';
import { MORE } from './more';
import { WORLD } from './world';

export type { FestivalSeed, SectionKey } from './types';
export const FESTIVALS = [...MAJOR, ...MORE, ...WORLD];

export const CATEGORIES = [
  { slug: 'hindu', name: 'Hindu festivals', description: 'Festivals of the Hindu calendar, from Diwali and Holi to regional new years.' },
  { slug: 'islamic', name: 'Islamic occasions', description: 'Eid, Ramadan and other days of the Hijri calendar.' },
  { slug: 'christian', name: 'Christian occasions', description: 'Christmas, Easter and the days of the church year.' },
  { slug: 'sikh', name: 'Sikh festivals', description: 'Gurpurabs, Vaisakhi and other days that honour the Gurus.' },
  { slug: 'buddhist', name: 'Buddhist festivals', description: 'Buddha Purnima, Losar and days of reflection.' },
  { slug: 'jain', name: 'Jain festivals', description: 'Mahavir Jayanti, Paryushan and the Jain meaning of Diwali.' },
  { slug: 'harvest', name: 'Harvest and regional new years', description: 'Pongal, Onam, Bihu, Baisakhi and other celebrations of the season.' },
  { slug: 'national-days', name: 'National days', description: 'Days that remember India\'s history and the people who shaped it.' },
  { slug: 'jewish', name: 'Jewish festivals', description: 'Rosh Hashanah, Passover, Hanukkah and other days of the Hebrew calendar.' },
  { slug: 'world-national-days', name: 'National days of the world', description: 'Independence days, republic days and days of remembrance in many countries.' },
  { slug: 'international', name: 'International festivals', description: 'Celebrations shared across borders.' },
  { slug: 'awareness-days', name: 'Awareness days', description: 'United Nations and other international observances.' },
  { slug: 'personal', name: 'Personal occasions', description: 'Birthdays, weddings, thank-yous and everyday wishes.' },
];
