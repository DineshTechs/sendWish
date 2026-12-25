/** Sounds that suit many occasions. All sounds are composed in the browser while they play; there are no recordings. */
export const GENERAL_SOUNDS = ['box', 'piano', 'flute', 'bells', 'dhol', 'celebration', 'birds'] as const;
export type GeneralSoundId = (typeof GENERAL_SOUNDS)[number];

/** Sounds that belong to certain festivals: the name people see, and the days it is offered for first. */
const FESTIVAL_SOUNDS = {
  // India
  diwali: ['Temple bells and fireworks', 'diwali'],
  holi: ['Holi dhol and splashes', 'holi'],
  garba: ['Garba and dandiya', 'navratri'],
  dhak: ['Dhak drums and conch', 'durga-puja'],
  nagada: ['Nagada drums', 'dussehra hola-mohalla'],
  tasha: ['Dhol tasha', 'ganesh-chaturthi gudi-padwa shivaji-jayanti'],
  bansuri: ['Bansuri and anklet bells', 'janmashtami'],
  damru: ['Damru and conch', 'maha-shivratri'],
  aarti: ['Aarti bells and conch', 'ram-navami dhanteras guru-purnima hanuman-jayanti govardhan-puja akshaya-tritiya nag-panchami rath-yatra'],
  shehnai: ['Shehnai', 'marriage engagement karwa-chauth housewarming'],
  santoor: ['Santoor and tabla', 'raksha-bandhan bhai-dooj hindi-diwas'],
  nadaswaram: ['Nadaswaram and thavil', 'pongal puthandu ugadi'],
  chenda: ['Chenda melam', 'onam vishu'],
  bihu: ['Bihu dhol and pepa', 'bihu'],
  bhangra: ['Bhangra dhol and tumbi', 'baisakhi lohri'],
  kites: ['Kites in the wind', 'makar-sankranti'],
  kirtan: ['Harmonium and tabla', 'guru-nanak-jayanti gurpurab vaisakhi bandi-chhor-divas'],
  veena: ['Veena', 'basant-panchami'],
  ektara: ['Ektara and dhol', 'pohela-boishakh bangladesh-independence-day'],
  monsoon: ['Monsoon rain and flute', 'teej'],
  river: ['River and flute', 'chhath-puja world-water-day'],
  march: ['March and bugle', 'independence-day-india republic-day-india constitution-day-india army-day-india netaji-jayanti indian-navy-day indian-air-force-day us-independence-day veterans-day canada-day australia-day bastille-day italian-republic-day turkey-republic-day pakistan-independence-day sri-lanka-independence-day singapore-national-day philippines-independence-day vietnam-national-day'],
  // Faith and new year around the world
  daf: ['Daf and oud', 'eid-ul-fitr eid-ul-adha uae-national-day saudi-national-day'],
  oud: ['Quiet oud', 'ramadan islamic-new-year milad-un-nabi shab-e-barat shab-e-meraj laylat-al-qadr day-of-arafah'],
  sleigh: ['Jingle Bells', 'christmas'],
  carol: ['Silent Night', 'christmas-eve saint-lucys-day orthodox-christmas epiphany'],
  church: ['Church bells', 'easter palm-sunday pentecost orthodox-easter'],
  midnight: ['Midnight bells and fireworks', 'new-year new-years-eve'],
  bowls: ['Singing bowls', 'buddha-purnima losar international-yoga-day'],
  klezmer: ['Klezmer clarinet', 'hanukkah purim sukkot'],
  harp: ['Harp', 'rosh-hashanah passover'],
  santur: ['Persian santur', 'nowruz yalda-night'],
  lion: ['Lion dance drums and firecrackers', 'chinese-new-year lunar-new-year lantern-festival dragon-boat-festival china-national-day'],
  guzheng: ['Guzheng', 'mid-autumn-festival qixi'],
  gayageum: ['Gayageum', 'chuseok'],
  koto: ['Koto', 'hinamatsuri childrens-day-japan tanabata'],
  songkran: ['Thai xylophone and splashes', 'songkran'],
  gamelan: ['Gamelan', 'indonesia-independence-day malaysia-merdeka-day'],
  // Other days
  birthday: ['Birthday tune', 'birthday'],
  love: ['Heartbeat and piano', 'valentines-day rose-day propose-day chocolate-day teddy-day promise-day hug-day kiss-day white-day wedding-anniversary i-love-you'],
  lullaby: ['Lullaby', 'baby-birth good-night'],
  graduation: ['Graduation march', 'graduation'],
  applause: ['Fanfare and applause', 'congratulations national-sports-day-india'],
  jolly: ['Jolly Good Fellow', 'retirement boss-day'],
  spooky: ['Spooky night', 'halloween'],
  bonfire: ['Bonfire and fireworks', 'guy-fawkes-night'],
  guitar: ['Guitar', 'thanksgiving canadian-thanksgiving friendship-day international-friendship-day siblings-day spain-national-day day-of-the-dead'],
  samba: ['Carnival drums', 'mardi-gras brazil-independence-day'],
  mariachi: ['Mariachi trumpets', 'cinco-de-mayo mexican-independence-day'],
  whistle: ['Irish whistle', 'st-patricks-day'],
  bagpipe: ['Bagpipes', 'burns-night'],
  djembe: ['Djembe drums', 'kwanzaa nelson-mandela-day south-africa-freedom-day nigeria-independence-day ghana-independence-day kenya-jamhuri-day'],
  joy: ['Ode to Joy', 'german-unity-day'],
} as const;
export type FestivalSoundId = keyof typeof FESTIVAL_SOUNDS;
export type SoundId = GeneralSoundId | FestivalSoundId;
export const SOUNDS = [...GENERAL_SOUNDS, ...(Object.keys(FESTIVAL_SOUNDS) as FestivalSoundId[])] as const;
export const SOUND_NAMES = {
  box: 'Music box', piano: 'Piano', flute: 'Flute', bells: 'Bells', dhol: 'Dhol', celebration: 'Celebration', birds: 'Birdsong',
  ...Object.fromEntries(Object.entries(FESTIVAL_SOUNDS).map(([id, [name]]) => [id, name])),
} as Record<SoundId, string>;
export const FESTIVAL_SOUND_DAYS = Object.values(FESTIVAL_SOUNDS).flatMap(([, days]) => days.split(' '));
const OWN = Object.fromEntries(Object.entries(FESTIVAL_SOUNDS).flatMap(([id, [, days]]) => days.split(' ').map((slug) => [slug, id]))) as Record<string, FestivalSoundId>;

/** Days of mourning or reflection never get playful styles, falling decorations or loud sounds. */
export const SOLEMN = new Set(['muharram', 'good-friday', 'all-saints-day', 'human-rights-day', 'paryushan', 'get-well-soon', 'condolence', 'world-cancer-day', 'world-aids-day', 'world-mental-health-day', 'kargil-vijay-diwas', 'ash-wednesday', 'yom-kippur', 'memorial-day', 'remembrance-day', 'anzac-day']);
/** Calm occasions that are not solemn, but where a drum would be out of place. */
const CALM = new Set(['sorry', 'miss-you', 'good-night', 'farewell', 'i-love-you', 'thank-you']);

/** Which general sounds suit an occasion, best one first. The scene of the card tells what kind of day it is. */
const BY_SCENE: Record<string, GeneralSoundId[]> = {
  crescent: ['flute', 'box', 'piano'], kaaba: ['flute', 'box', 'piano'],
  tree: ['bells', 'box', 'celebration', 'piano'], cross: ['bells', 'piano', 'box'],
  candles: ['bells', 'piano', 'box', 'flute'],
  ...Object.fromEntries(['colours', 'dandiya', 'modak', 'goddess', 'wheat', 'mandap', 'trident', 'arrow', 'chariot', 'gudi', 'toran', 'pongal', 'pookalam', 'kites', 'swing'].map((s) => [s, ['dhol', 'bells', 'flute', 'celebration', 'box'] as GeneralSoundId[]])),
  ...Object.fromEntries(['lights', 'feather', 'sunriver', 'temple', 'gurdwara', 'rakhi', 'moonsieve', 'veena', 'bodhi', 'prayerflags', 'ahimsa'].map((s) => [s, ['bells', 'flute', 'dhol', 'box', 'piano'] as GeneralSoundId[]])),
  ...Object.fromEntries(['confetti', 'balloons', 'trophy', 'cap', 'tricolour', 'redlanterns'].map((s) => [s, ['celebration', 'box', 'dhol', 'piano'] as GeneralSoundId[]])),
  ...Object.fromEntries(['earth', 'teacup', 'sunrise', 'sprouts', 'yoga', 'dove'].map((s) => [s, ['birds', 'flute', 'piano', 'box'] as GeneralSoundId[]])),
};
/** The festival's own sound comes first, then the general ones that suit it. */
export function soundsFor(festival: string, scene: string): SoundId[] {
  if (SOLEMN.has(festival)) return ['piano', 'flute'];
  const own = OWN[festival] ? [OWN[festival]] : [];
  if (CALM.has(festival)) return [...own, 'piano', 'box', 'flute', 'birds'];
  // The first night of a Muslim month or a prayer night may share its picture with other nights, so it is named here.
  if (own[0] === 'oud' || own[0] === 'daf') return [...own, ...BY_SCENE.crescent!];
  return [...own, ...(BY_SCENE[scene] ?? ['box', 'piano', 'flute', 'celebration', 'birds'])];
}
