# Roadmap

All nine phases are built. What was checked, and how, on 24 December 2026:

| Phase | Scope | Checked by |
| --- | --- | --- |
| 1, 2 | Homepage, 91 festivals and occasions, date engine, calendar | Unit tests against published dates; browser screenshots |
| 3 | 645 messages, filters, favourites | API tests |
| 4, 5 | Creator, greeting page, personalise and forward | The User A, B, C story in Chrome at desktop, Android, iPhone and tablet sizes |
| 6 | Sharing, previews, QR, picture, PDF, print | API tests and visual checks in 4 scripts |
| 7 | Admin area, roles, import and export | API tests; browser test of sign-in, messages and reports |
| 8 | SEO, consent-based statistics, offline, speed | Crawl of all 256 sitemap addresses; slow-phone measurement |
| 9 | Security, backup, production build | Probes of the production build; restore into a new database |

## Known limits

- Eleven languages have the interface, the 16 main festivals and Valentine's week, with at least 4 messages each. Other occasions have English messages, and many have a Hindi name. In other languages their names, stories and messages appear in English. Articles are English only.
- No native speaker has reviewed the translations, and no editor has reviewed the festival texts.
- Many phones in India report English first, so those visitors see English until they change the language.
- Search engines can list the site only when it is on a public address. They decide the position themselves.
- There is no "forgot password" email, because no mail service is connected. A Super Admin cannot reset passwords either.
- Losar has no rule. Its dates are entered by hand for 2026 and 2027.
- Emoji are left out of generated pictures.
- The real Safari engine was not tested, only iPhone and iPad sizes in Chrome. Real WhatsApp and Telegram previews need the public address.
- Notifications were tested with Edge on Windows. In Chrome on the development computer the connection to Google's notification service got no answer. They were not tested on a real Android phone or iPhone.
- Email was tested with a mail server on the development computer, not with a real mail service.
- Google sign-in and R2 storage are built but were not tested with real accounts.
- The Eid, Ramadan and other moon-dependent dates are expected dates until corrected.
