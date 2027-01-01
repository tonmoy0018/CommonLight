# CommonLight

An offline-first mobile app that shares short teachings from many religions: one in the morning and one at night.

## Current status

The foundation is in place:

- Two tabs, **Today** and **Settings**
- A light and dark design
- A local SQLite database that remembers your appearance choice
- 380 teachings from eight religious and wisdom traditions and a range of philosophers, stored on the phone with their sources
- A saved 30-day schedule
- A Today screen with the date and a morning and a night card
- A full message screen with the quotation, source, translator, a short explanation and a favourite button
- Layouts for phones and tablets, and for large text
- Morning and night notifications, each with its own switch and time
- An interface in English and Bengali
- Settings for notifications, language and appearance, a list of favourites, every source and translator, and information about the app

Still to come: a monthly subscription for choosing which religions to hear from and how often notifications arrive.

## What you need

- **Node.js** 22.13 or newer in the 22 series, 24.3 or newer in the 24 series, or 26 and above
- **Android Studio** with an emulator, or a phone with the **Expo Go** app

An iOS simulator needs a Mac with Xcode. A real iPhone does not.

## Set up

Open a terminal in this folder and run:

```bash
npm install
```

You only need to repeat this when the packages change.

## Run on an Android emulator

1. Open Android Studio, choose **Device Manager**, and press the play button beside an emulator.
2. Wait until the emulator's home screen appears.
3. In the terminal, run:

   ```bash
   npm run android
   ```

4. If you are asked to install Expo Go, accept.

To stop, click the terminal and press `Ctrl + C`.

## Run on a real phone

1. Install **Expo Go** from the Play Store or App Store.
2. Connect the phone and computer to the same Wi-Fi.
3. Run `npm start`.
4. Scan the QR code: use Expo Go on Android, or the Camera app on iPhone.

On an iPhone, sign in to the same free Expo account in Expo Go and on the computer (`npx expo login`). This is only for development. People using the finished app will not need an account.

## Check the project

```bash
npm run typecheck
npm test
npm run doctor
```

- `typecheck` looks for coding mistakes.
- `test` checks the teachings, the database, the schedule, the notification plan, the settings and the translations. It needs Node.js 22.18 or newer, 24, or 26.
- `doctor` looks for incompatible packages and needs internet access.

## Where things are

| Path | Purpose |
|---|---|
| `src/app/` | Screens. Each file here becomes a screen |
| `src/app/_layout.tsx` | Starts the database and wraps every screen |
| `src/app/(tabs)/` | The Today and Settings tabs |
| `src/app/message/[id].tsx` | The full message screen |
| `src/app/favourites.tsx`, `sources.tsx`, `about.tsx` | The screens opened from Settings |
| `src/components/` | Reusable pieces such as cards, text and icons |
| `src/constants/theme.ts` | Colours, spacing and text sizes |
| `src/content/` | The teachings, translations and weekly plan |
| `src/i18n/` | Every word of the interface, in English and Bengali |
| `src/hooks/` | Shared screen logic, such as reading the current colours |
| `src/providers/` | Information shared with the whole app |
| `src/services/` | Database setup, and reading and saving data |
| `src/utils/` | Safe calculations with calendar dates |
| `src/types/` | TypeScript descriptions of the app's data |
| `tests/` | Automatic checks for the teachings, database, schedule, notifications and settings |
| `assets/images/` | Placeholder app icon, notification icon and splash image |
| `app.json` | App name, ID, icon and other app settings |

## Teachings and sources

Each teaching has a short message in our own words, and a full text that is marked as either a direct quotation or a paraphrase. Its verification status is one of:

| Status | Meaning |
|---|---|
| `needs_review` | Something about the text or reference is not confirmed yet |
| `text_checked` | The quotation matches the published translation |
| `reviewed` | A person with knowledge of the tradition has approved it |

`text_checked` covers only the quotation. The short messages and explanations still need a knowledgeable reader before release.

| Text | Translator or edition |
|---|---|
| Bhagavad Gita | Annie Besant |
| Upanishads | Swami Paramananda; F. Max Müller |
| Yoga Sutras of Patanjali | Charles Johnston |
| Bible (Christian teachings) | World English Bible |
| Dhammapada | F. Max Müller |
| Quran | Marmaduke Pickthall |
| Guru Granth Sahib | Max Arthur Macauliffe |
| Tao Te Ching | James Legge |
| Hebrew Bible (Jewish teachings) | Jewish Publication Society, 1917 |
| Pirkei Avot | Joseph I. Gorfinkle |
| Analects of Confucius | James Legge |
| Meditations of Marcus Aurelius | George Long |
| Enchiridion of Epictetus | Thomas Wentworth Higginson |
| Apology and Crito, by Plato (the words of Socrates) | Benjamin Jowett |
| Nicomachean Ethics, by Aristotle | D. P. Chase |
| Thus Spake Zarathustra, by Friedrich Nietzsche | Thomas Common |
| The Twilight of the Idols, by Friedrich Nietzsche | Anthony M. Ludovici |
| Beyond Good and Evil, by Friedrich Nietzsche | Helen Zimmern |
| Ethics, by Baruch Spinoza | R. H. M. Elwes |
| Fundamental Principles of the Metaphysic of Morals, by Immanuel Kant | Thomas Kingsmill Abbott |
| Pensées, by Blaise Pascal | W. F. Trotter |
| Essays, by Ralph Waldo Emerson | Original English |
| Walden, by Henry David Thoreau | Original English |
| A Vindication of the Rights of Woman, by Mary Wollstonecraft | Original English |
| Sadhana, by Rabindranath Tagore | Original English |

Socrates left no writings. His words come from the works of his student Plato.

### Changing or adding a teaching

1. Edit the religion's file in `src/content/messages/`.
2. Copy quotations exactly. If you change one, set its status to `needs_review` until it has been compared with the source.
3. Never change the `id` of an existing teaching, because favourites depend on it.
4. Raise `CONTENT_VERSION` in `src/content/index.ts` by one, so that phones load the change.
5. Run `npm test`.

Philosophers share one file, `philosophy.ts`, and one entry called Philosophy. Name the philosopher in the source reference.

To add a religion, also add it to `src/content/religions.ts` and `src/content/index.ts`. It appears in everyone's daily schedule once it is in `src/content/weekly-plan.ts`. Until then, it is used only for someone who chooses it.

## How the schedule works

- The app plans 30 days ahead and saves the plan on the phone. Opening the app adds missing days and keeps the saved ones. If an app update brings a new weekly plan, it applies from tomorrow.
- Each day has one morning and one night teaching, from two different religions. The only exception is someone who chooses a single religion.
- A seven-day plan in `src/content/weekly-plan.ts` decides the religion for each slot. It is counted from the first day the app is used. Every second week, morning and night swap places.
- The app uses new teachings first. When all have been used, it picks the one whose nearest use is furthest away.
- Days follow the phone's own date and time zone.
- If someone chooses particular religions, today stays the same. From tomorrow, only the slots that no longer fit are replaced.

Choosing religions has no screen yet, because it will be part of the paid version. `chooseReligions` in `src/services/religion-choice.ts` is ready for it: it saves the choice, updates the schedule and rebooks the notifications.

The rules are in `src/services/schedule.ts` and `src/services/schedule-planner.ts`.

## How notifications work

- Both notifications are off until the user switches them on in Settings. Only then does the app ask for permission.
- Each notification carries the message that the schedule has for that day, and tapping it opens the full message.
- The app books the next 28 days with the phone. It tops them up, and corrects anything that has changed, whenever it opens.
- Nothing is sent over the internet.

### Limits set by the phone

| Limit | What it means |
|---|---|
| An iPhone is known to keep only the next 64 waiting notifications per app | The app books 28 days, which is 56 at most |
| Booked notifications run out | Someone who does not open the app for 28 days stops receiving them until they open it again |
| Android saves battery | A message can arrive up to an hour late. Exact delivery needs a special permission, which the app does not ask for |
| Some Android brands restrict apps in the background | Messages may be late or missing unless the user lifts the restriction in the phone's battery settings |
| "Force stop" in Android's settings | Removes everything that is booked until the app is opened again |
| Travel to another time zone | The times are corrected the next time the app is opened |
| Silent and Do Not Disturb modes | The phone decides whether to show a message or play a sound |

### Expo Go on Android

Two faults in Expo Go 58.0.7 affect testing:

- Notification channels do not work, so the app uses the default channel there.
- Expo Go closes when a notification is tapped. Use a real build to test tapping.

The code is in `src/services/notifications.ts` and `src/services/notification-planner.ts`.

## Languages

The interface is in English and Bengali. Settings offers both, and "Match my phone" follows the phone's own language. If the phone uses neither, the app shows English.

- **Translated:** menus, buttons, notes, error messages, religion names, dates and times.
- **Kept in English:** quotations, source references, book titles and translators' names, exactly as published. The Bengali interface labels quotations as English.
- **Not translated yet:** our own concepts, short messages and explanations. They need a translator who knows each tradition.

Never add a machine translation of a quotation as if it were a published one. To show quotations in Bengali, use a published Bengali translation and name its translator.

The Bengali interface should be read by a fluent speaker before release.

### Changing or adding words

1. Add the English words to `src/i18n/en.ts` and the Bengali ones to `src/i18n/bn.ts`. `npm run typecheck` fails if one is missing.
2. Run `npm test`, which also checks that no English is left in the Bengali interface.

To add another language, add its code to `src/types/language.ts` and to `supportedLocales` in `app.json`. Then create its file in `src/i18n/`, and follow the errors that `npm run typecheck` shows.

## Changing the database

Table changes live in `src/services/database.ts`. Once a version of the app has been released, add a new entry to the end of the `MIGRATIONS` list instead of editing an old one. This keeps people's saved data safe.

To save several changes together, use `runTransaction` from `src/services/transactions.ts`, never `withTransactionAsync` directly. SQLite allows one group of changes at a time, and two at once can stop the app from opening.

## Adding a package

Use Expo's installer so that you get a compatible version:

```bash
npx expo install package-name
```

If npm stops with `EALLOWSCRIPTS`, a setting in your computer's own npm config is clashing with `npx`. Run this instead:

```bash
./node_modules/.bin/expo install package-name
```

## Common problems

- **The app shows an old version:** stop the terminal, then run `npx expo start --clear`.
- **"No Android device found":** start the emulator first, then run `npm run android` again.
- **Expo Go says the project is incompatible:** this project uses Expo SDK 58, so install the matching version from [expo.dev/go](https://expo.dev/go).
