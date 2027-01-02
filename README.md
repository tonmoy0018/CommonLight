# CommonLight

An offline-first mobile app that shares short teachings from many religions: one in the morning and one at night.

## Current status

Version 1.0.0 is a **test version**. It has been checked on an Android emulator, but not yet on a physical phone, so it is not ready for the public. See [Testing status](#testing-status).

What it does:

- Shows a morning and a night message each day, chosen from 380 teachings from eight religious and wisdom traditions and a range of philosophers
- Opens each message in full, with the quotation, source, translator and a short explanation
- Sends a morning and a night notification, each with its own switch and time
- Keeps a list of favourites
- Offers an interface in English and Bengali, and a light and a dark design
- Works without the internet, an account or a server

Still to come: payment for the monthly subscription. Its screen, for choosing religions and up to ten messages a day, can be seen in **Settings**, but nobody can subscribe or save a choice there yet.

## Contents

- **Use it:** [Using the app](#using-the-app), [Known limitations](#known-limitations), [Testing status](#testing-status)
- **Work on it:** [What you need](#what-you-need), [Set up](#set-up), [Check the project](#check-the-project), [Where things are](#where-things-are)
- **Release it:** [Build the Android app](#build-the-android-app), [Install it on a phone](#install-it-on-a-phone), [Before publishing](#before-publishing)

## Using the app

1. Open CommonLight. **Today** shows the morning and the night message.
2. Tap a card to read what the verse means and where it comes from. Tap **Add to favourites** to keep it.
3. Open **Settings** and switch on the morning message, the night message or both. Allow notifications when the phone asks.
4. Tap a time to change it.
5. Further down in **Settings** are the language, the appearance, your favourites, the sources, information about the app, and **Send a suggestion**, which opens your email app.

Open the app at least once every four weeks, because it books notifications 28 days ahead.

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
| `assets/images/` | App icon, notification icon and splash image |
| `app.json` | App name, ID, version, icon and other app settings |
| `eas.json` | How the test and Google Play versions are built |

## Teachings and sources

The app shows the full text of each teaching, which is marked as either a direct quotation or a paraphrase. All of them are direct quotations at present.

Verses in old or difficult English also have a version in plain modern English, in `src/content/simple-english.ts`. Cards, favourites and notifications show that version, labelled “In simple English”. The message's own page shows both. These versions are our own words, so never present one as a quotation.

The data also holds a title and a short message in our own words, which the app does not show. Each teaching's verification status is one of:

| Status | Meaning |
|---|---|
| `needs_review` | Something about the text or reference is not confirmed yet |
| `text_checked` | The quotation matches the published translation |
| `reviewed` | A person with knowledge of the tradition has approved it |

`text_checked` covers only the quotation. The simple English versions and explanations still need a knowledgeable reader before release.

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
2. Copy quotations exactly, and keep each under 300 characters so that it fits in a notification. If you change one, set its status to `needs_review` until it has been compared with the source.
3. If the English is old or difficult, add a plain version to `src/content/simple-english.ts`. Keep the full meaning, and add no advice of your own.
4. Never change the `id` of an existing teaching, because favourites depend on it.
5. Raise `CONTENT_VERSION` in `src/content/index.ts` by one, so that phones load the change.
6. Run `npm test`.

Philosophers share one file, `philosophy.ts`, and one entry called Philosophy. Name the philosopher in the source reference.

To add a religion, also add it to `src/content/religions.ts` and `src/content/index.ts`. It appears in everyone's daily schedule once it is in `src/content/weekly-plan.ts`. Until then, it is used only for someone who chooses it.

## How the schedule works

- The app plans 30 days ahead and saves the plan on the phone. Opening the app adds missing days and keeps the saved ones. If an app update brings a new weekly plan, it applies from tomorrow.
- Each day has one morning and one night teaching, from two different religions. The only exception is someone who chooses a single religion.
- A seven-day plan in `src/content/weekly-plan.ts` decides the religion for each slot. It is counted from the first day the app is used. Every second week, morning and night swap places.
- The app uses new teachings first. When all have been used, it picks the one whose nearest use is furthest away.
- Days follow the phone's own date and time zone.
- If someone chooses particular religions, today stays the same. From tomorrow, only the slots that no longer fit are replaced.
- Up to eight extra messages a day can be added, each at its own time. Each one goes to the tradition heard least that day.

### The paid part

`src/app/personalise.tsx` is the screen, and `src/services/personal-choices.ts` saves the choices. They stay locked while `IS_SUBSCRIBED` in `src/services/subscription.ts` is false, which it always is until payment through Google Play is connected.

To try the paid features, set this before building, and never publish that build:

```bash
export EXPO_PUBLIC_UNLOCK_SUBSCRIPTION=yes
```

Before payment goes live, the app must also return to the free schedule when a subscription ends.

The rules are in `src/services/schedule.ts`, `src/services/schedule-planner.ts` and `src/services/extra-messages.ts`.

## How notifications work

- Both notifications are off until the user switches them on in Settings. Only then does the app ask for permission.
- Each notification carries the message that the schedule has for that day, and tapping it opens the full message.
- The app books the next 28 days with the phone. It tops them up, and corrects anything that has changed, whenever it opens.
- Nothing is sent over the internet.

### Limits set by the phone

| Limit | What it means |
|---|---|
| An iPhone is known to keep only the next 64 waiting notifications per app | The app books 28 days of two messages, which is 56. With ten a day it books 6 days, and Settings then asks the user to open the app more often |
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
- **Not translated yet:** our own simple English versions and explanations. They need a translator who knows each tradition.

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

## Build the Android app

Expo Go is only for development. To get an app that installs by itself, you build one of these:

| Build | File | Use it for |
|---|---|---|
| `preview` | APK | Installing directly on a phone for testing |
| `production` | AAB | Uploading to Google Play. It cannot be installed directly |

Both are described in `eas.json`. Run the checks in [Check the project](#check-the-project) before every build.

### Option 1: Expo's build service

This is the easier way, and the one to use for Google Play. It needs a free Expo account and uploads the project's code to Expo's computers. The free plan has a limited number of builds, listed at [expo.dev/pricing](https://expo.dev/pricing).

```bash
npm install --global eas-cli
eas login
eas build --platform android --profile preview
```

1. The first time, agree to create the project on Expo. This adds a project ID to `app.json`. It is not a secret, so commit it.
2. Agree to generate a new Android keystore. This is the signing key that proves later updates come from you. Expo stores it.
3. When the build finishes, open the link it prints. Anyone who has that link can download the app, so share it with care.

For the Google Play file, use `--profile production`. This raises `versionCode` in `app.json` by one each time, so commit that change afterwards. Building does not publish anything.

To keep your own copy of the signing key, run `eas credentials` and download it. Store it somewhere private, and never add it to this project.

### Option 2: on your own Mac

This needs no account and uploads nothing. It makes a **test APK only**, signed with a public test key that Google Play does not accept.

You need Android Studio, Java 17 and about 15 GB of free space. The first build downloads several large Android tools.

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
export ANDROID_HOME=$HOME/Library/Android/sdk
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

The app is then at `android/app/build/outputs/apk/release/app-release.apk`.

- `prebuild` creates the `android` folder from `app.json`. Git ignores that folder. Change `app.json` instead of editing it, then run `npx expo prebuild --platform android --clean`.
- `prebuild` also changes the `android` and `ios` commands in `package.json`. Change them back to `expo start --android` and `expo start --ios` if you want to keep using Expo Go.

### Release settings

| Setting in `app.json` | Value | Note |
|---|---|---|
| `name` | CommonLight | The name under the icon |
| `version` | 1.0.0 | The version people see. Change it for each release |
| `android.package` | `com.commonlight.app` | The app's permanent ID. It cannot change after the first upload to Google Play |
| `android.versionCode` | 1 | A whole number that must rise with every upload |
| `android.allowBackup` | `false` | Keeps settings and favourites out of the user's Google Drive backup |
| `android.blockedPermissions` | 3 permissions | Removes storage and "display over other apps", which Expo adds and the app never uses |

The app asks the user for one permission, notifications. The others it holds let it vibrate, rebook notifications after a restart and use the network. Android grants those without asking. The app itself sends nothing over the network.

## Install it on a phone

The APK needs Android 7 or newer.

**From a link or a file on the phone**

1. Download the APK on the phone and tap it.
2. Android warns that the app is not from the Play Store. Allow your browser or file app to install unknown apps.
3. Tap **Install**. If Play Protect shows a warning, continue only if you built the file or know who did.

**With a USB cable**

1. On the phone, open **Settings → About phone** and tap **Build number** seven times.
2. In **Developer options**, switch on **USB debugging**. Connect the phone and accept the question it shows.
3. On the computer, run this with the path to your file:

   ```bash
   ~/Library/Android/sdk/platform-tools/adb install -r path/to/app.apk
   ```

If Android says the app conflicts with one already installed, the two were signed with different keys. Uninstall the old one first. This deletes its favourites and settings.

## Before publishing

Nothing has been published. These steps remain:

- [ ] Complete the physical phone checks in [Testing status](#testing-status)
- [ ] Have a fluent speaker read the Bengali interface
- [ ] Have people who know each tradition review its messages, above all the simple English versions
- [ ] Add page references for the seven Sikh quotations that lack them
- [ ] Be certain about the ID `com.commonlight.app`, because it is permanent
- [ ] Open a Google Play developer account, which has a one-time fee
- [ ] Publish a privacy policy on a web page, and complete Google's Data safety form. Google asks for both even when an app collects nothing
- [ ] Connect the monthly subscription through Google Play, or remove its screen. Make sure no published build was made with `EXPO_PUBLIC_UNLOCK_SUBSCRIPTION`
- [ ] Prepare the store description, screenshots and content rating
- [ ] If the developer account is a new personal one, run Google's closed test with at least 12 testers for 14 days in a row

Google changes its rules, so check them again in the Play Console.

### Keep secrets out of the project

The project needs no passwords or keys. `.gitignore` blocks signing keys, `.env` files, `credentials.json` and built apps. Before each commit, read the list that `git status` shows.

## Known limitations

- **Notifications can be late.** See [Limits set by the phone](#limits-set-by-the-phone).
- **Only the interface is in Bengali.** Quotations and explanations are in English.
- **The time picker follows the phone's language,** not the language chosen in the app.
- **Nothing is backed up.** Uninstalling the app or losing the phone loses the favourites and settings.
- **Everyone receives all traditions, twice a day.** Choosing religions and extra messages can be tried in Settings, but not saved, because payment is not connected.
- **New teachings need an app update,** because they are stored inside the app.
- **Seven Sikh quotations** have no page reference yet.

## Testing status

Last updated for version 1.0.0 on 2 January 2027. That a build succeeds does not show that the app is ready for the public.

### Tested in development

"Emulator" means a release build running on an Android 17 emulator. "Automatic" means `npm test`.

| Feature | Automatic | Emulator |
|---|---|---|
| First start and use without the internet | | ✓ |
| Updating from an older build keeps favourites, settings and bookings | | ✓ |
| Database setup and loading the teachings | ✓ | ✓ |
| The morning and night schedule, and variety between traditions | ✓ | ✓ |
| Asking for notification permission, refusing it and allowing it later | | ✓ |
| Booking notifications and changing their times | ✓ | ✓ |
| Receiving a notification and opening its message with the app closed | | ✓ |
| Notifications still booked after the phone restarts | | ✓ |
| Favourites, appearance and language | ✓ | ✓ |
| Large text | | ✓ |
| Choosing religions and extra messages, in an unlocked build | ✓ | ✓ |

Both files build from a fresh copy of the project with the Option 2 tools. The `production` AAB has been built but not installed, and no build has been made with Expo's service.

### Tested on a physical Android device

Nothing yet.

### Still needs testing

- [ ] Installing and opening the app on a physical Android phone
- [ ] Notifications arriving on time over several days, including overnight and while the phone is saving battery
- [ ] Phones from brands that restrict background apps, such as Xiaomi, Oppo, Vivo, Huawei and Samsung
- [ ] Sound, vibration, and silent and Do Not Disturb modes
- [ ] An older phone, down to Android 7
- [ ] The TalkBack screen reader
- [ ] Travelling to another time zone, and a summer time change
- [ ] A build from Expo's service, and installing it through Google Play's internal testing
- [ ] Everything on an iPhone, where the app has never run

## Common problems

- **The app shows an old version:** stop the terminal, then run `npx expo start --clear`.
- **"No Android device found":** start the emulator first, then run `npm run android` again.
- **Expo Go says the project is incompatible:** this project uses Expo SDK 58, so install the matching version from [expo.dev/go](https://expo.dev/go).

## Copyright

Copyright © 2027 Tonmoy Biswas. All rights reserved.

You are welcome to read this code. Please ask before copying, changing or sharing it. Two things are not covered by this:

- **Quotations** come from the published books listed in the app under **Sources and translations**.
- **Expo's template and the packages the app uses** keep their own licences. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
