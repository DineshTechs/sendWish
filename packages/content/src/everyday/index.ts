import bn from './bn';
import gu from './gu';
import hi from './hi';
import kn from './kn';
import ml from './ml';
import mr from './mr';
import or from './or';
import pa from './pa';
import ta from './ta';
import te from './te';
import ur from './ur';

/** Occasions that suit any day, by language, in the format of the files in "local". A line that starts with "D " is the introduction. */
export const EVERYDAY: Record<string, string> = { bn, gu, hi, kn, ml, mr, or, pa, ta, te, ur };
/** The occasions in these files. */
export const EVERYDAY_SLUGS = [...EVERYDAY.hi!.matchAll(/^# ([a-z-]+)/gm)].map((m) => m[1]!);
