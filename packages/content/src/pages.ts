export interface PageSeed { slug: string; type: 'ARTICLE' | 'STATIC'; title: string; summary: string; body: string }

/** Markdown subset: ## headings, paragraphs, - lists, **bold**, [links](/path). */
export const PAGES: PageSeed[] = [
  { slug: 'about', type: 'STATIC', title: 'About UtsavWish', summary: 'What UtsavWish is and how it works.', body: `UtsavWish helps you find out what is being celebrated, why it matters and how to say something kind about it.

## Cards that travel

Make a card, add your name and send the link. The person who opens it can put their own name on the same card and pass it on. Your link never changes, and theirs is entirely their own. Nobody needs an account.

## Where our information comes from

Each festival page lists its sources. Dates that follow the Moon are calculated and labelled as calculated or expected, and an editor can correct them for a country or a state. If something is wrong, please [tell us](/contact).

## Artwork, music and messages

The illustrations, melodies and messages are made for UtsavWish. A few lines are traditional prayers or greetings that belong to everyone.` },
  { slug: 'contact', type: 'STATIC', title: 'Contact', summary: 'How to reach us.', body: `## A mistake on a festival page

Tell us the festival, the sentence and, if you can, a source that we can check.

## A greeting that should not be here

Open the greeting and choose **Report this greeting**. Reports go straight to our moderators.

## Your own greeting

The link you received when you created a greeting includes a private page where you can take it down at any time.` },
  { slug: 'privacy', type: 'STATIC', title: 'Privacy policy', summary: 'What UtsavWish stores, what it does not store, and your choices.', body: `This page describes how the website works. The operator should have it reviewed by a legal adviser before launch.

## What we store when you create a greeting

- The name you enter, the optional name of the person it is for, and the message and design.
- Your phone number, only if you turn on "Show my number on the greeting". If you do not, the server throws it away.
- A photo, if you add one. Location and camera details are removed from it.
- A scrambled code made from your network address. We use it to stop spam. It changes every day and cannot be turned back into your address.

## Who can see a greeting

Anyone who has the link. Greeting pages ask search engines not to list them.

## Statistics

We count page views without identifying anyone. If you agree to statistics, we also count returning visitors with a random code kept in your browser. You can say no, and everything still works.

## Your choices

You can take a greeting down from its private manage page, set an end date, or report a greeting that shares your details without permission.

## Accounts

An account is optional. If you create one, we store your name, your email address and a protected form of your password.

## Scheduled wishes

Scheduling needs an account. We store the greeting, the date and time, and your time zone.

- If you ask us to email the card, we store the address of the recipient until it is sent, cancelled or has failed, and then delete it. We keep only a scrambled code of it, so that the person can still tell us to stop.
- If you turn on reminders, we store the address that your browser gives us for notifications. The notification travels through the service of your browser's maker, such as Google, Apple, Microsoft or Mozilla, in encrypted form. Signing out on that device removes it.
- Every email that we send for someone else has a link to stop these emails.` },
  { slug: 'terms', type: 'STATIC', title: 'Terms and conditions', summary: 'The rules for using UtsavWish.', body: `This page describes the intended rules. The operator should have it reviewed by a legal adviser before launch.

## Using UtsavWish

You may create, personalize and share greetings for personal use and to greet your customers and colleagues.

## Please do not

- Harass, threaten or deceive anyone, or pretend to be someone else.
- Share another person's phone number or photo without permission.
- Send bulk unsolicited messages or use automated tools to create links.
- Upload anything that you do not have the right to use.

We can remove greetings and block accounts that break these rules.

## Content

You keep the rights to the words and photos that you add. The artwork, music and message library belong to UtsavWish.` },
  { slug: 'disclaimer', type: 'STATIC', title: 'Disclaimer', summary: 'About dates, traditions and sources.', body: `## Dates

Many festivals follow lunar or regional calendars, and communities do not always agree on the day. We label each date as exact, calculated, expected or verified. For religious observance, please follow your local temple, mosque, church, gurdwara or community authority.

## Traditions

Customs differ between families and regions. We describe common practice and name our sources. We do not speak for any religious body.` },
  { slug: 'why-festival-dates-change', type: 'ARTICLE', title: 'Why do festival dates change every year?', summary: 'Diwali wanders between October and November, and Eid moves through every season. The Moon explains both.', body: `The calendar on your wall follows the Sun. Many festivals follow the Moon, and the two do not agree on how long a year is.

## Twelve moons are not a year

Twelve lunar months last about 354 days, some eleven days less than a solar year. Each tradition deals with those missing days in its own way.

## The Hijri calendar lets them go

The Islamic calendar has twelve lunar months and adds none. That is why [Eid al-Fitr](/festivals/eid-ul-fitr) arrives about eleven days earlier each year and passes through every season in about 33 years. The month begins when the new crescent is seen, so the final date is known only the evening before.

## The Hindu calendar adds a month

Hindu lunisolar calendars insert an extra month, adhika masa, about every 32 months. So [Diwali](/festivals/diwali) moves back and forth but always stays in October or November. The day also depends on which tithi, or lunar day, is present at a certain hour: dusk for Diwali, midnight for Maha Shivratri, moonrise for Karwa Chauth.

## Some festivals follow the Sun

[Makar Sankranti](/festivals/makar-sankranti) and [Baisakhi](/festivals/baisakhi) depend on the Sun entering a sign of the sidereal zodiac, so they hardly move at all.

## How we show dates

We calculate positions of the Sun and Moon and label the result. When an authority announces a different day, an editor records it with its source.` },
  { slug: 'how-to-write-a-wish', type: 'ARTICLE', title: 'How to write a wish that sounds like you', summary: 'Three small habits that turn a forwarded message into one that people keep.', body: `The messages that people save are rarely the grand ones. They are the ones that could only have come from you.

## Name one real thing

"Thank you for everything" is kind. "Thank you for driving me to the station at five in the morning" is unforgettable.

## Match the day

[Holi](/festivals/holi) can be silly. [Good Friday](/festivals/good-friday) and [Ashura](/festivals/muharram) are days of mourning, so quiet words of respect are better than "Happy".

## Stop early

Two sentences are enough. If you feel the urge to add a third, call them instead.

Need a start? Browse the [wishes library](/wishes), choose one that is almost right and change a word.` },
  { slug: 'kinder-celebrations', type: 'ARTICLE', title: 'Celebrate with care: kinder festivals for people, animals and rivers', summary: 'Small changes that keep the joy and lose the harm.', body: `Festivals are at their best when everyone around us can enjoy them too.

## At Diwali

Lamps, lanterns and shared light displays leave the air cleaner. If you do use fireworks, follow local rules and keep pets indoors.

## At Holi

Choose skin-friendly, plant-based colours, ask before you apply them and keep them out of eyes. Do not throw colour at animals.

## At Uttarayan

Use plain cotton string. Glass-coated and nylon string cuts birds and people. Avoid the hours around sunrise and sunset, when birds are on the move.

## At Ganesh Chaturthi and Durga Puja

Unpainted clay images dissolve in water. Many families immerse them in a tub and give the water to a garden.` },
];
