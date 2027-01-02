/**
 * Every word of the interface in English. Quotations and sources are not here:
 * they are content, and stay exactly as they were published.
 */
export const en = {
  common: {
    tryAgain: 'Try again',
    dataIsSafe: 'Your saved data is still on this phone. Please try again.',
    goToToday: 'Go to today’s messages',
  },
  slots: {
    morning: 'Morning',
    night: 'Night',
  },
  slotMessages: {
    morning: 'Morning message',
    night: 'Night message',
  },
  religions: {
    hinduism: 'Hinduism',
    christianity: 'Christianity',
    buddhism: 'Buddhism',
    islam: 'Islam',
    sikhism: 'Sikhism',
    taoism: 'Taoism',
    judaism: 'Judaism',
    confucianism: 'Confucianism',
    philosophy: 'Philosophy',
  } as Record<string, string>,
  today: {
    tab: 'Today',
    greetings: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
    },
    loading: 'Loading today’s messages…',
    errorTitle: 'Today’s messages did not load',
    emptyTitle: 'No messages for today',
    emptyText: 'There is nothing planned for today yet.',
    checkAgain: 'Check again',
    openMessage: 'What it means',
    openMessageLabel: {
      morning: 'What it means, morning message',
      night: 'What it means, night message',
    },
  },
  message: {
    title: 'Message',
    loading: 'Loading the message…',
    errorTitle: 'This message did not load',
    missingTitle: 'Message not found',
    missingText: 'This message is no longer in the app.',
    quotation: 'Quotation',
    simpleEnglish: 'In simple English',
    ownWords: 'In our own words, not a quotation',
    addFavourite: 'Add to favourites',
    savedFavourite: 'Saved to favourites',
    favouriteLabel: 'Favourite',
    favouriteFailed: 'Your favourite could not be saved. Please try again.',
    meaning: 'What it means',
    source: 'Source',
    book: 'Book',
    translator: 'Translator',
    beingChecked: 'Still being checked',
    beingCheckedText:
      'The wording matches the published translation, but part of the source reference is not confirmed yet.',
    /** Shown only in languages that the messages are not written in. */
    languageNote: '',
  },
  favourites: {
    title: 'Favourites',
    loading: 'Loading your favourites…',
    errorTitle: 'Your favourites did not load',
    emptyTitle: 'No favourites yet',
    emptyText: 'Open a message and tap “Add to favourites” to keep it here.',
    read: 'Read',
    remove: 'Remove',
    addBack: 'Removed. Add back',
    readLabel: (source: string) => `Read ${source}`,
    removeLabel: (source: string) => `Remove ${source} from favourites`,
    addBackLabel: (source: string) => `Add ${source} back to favourites`,
    notSavedTitle: 'Not saved',
    notSavedText: 'Your change could not be saved.',
  },
  personalise: {
    title: 'Your choice',
    loading: 'Loading your choices…',
    errorTitle: 'Your choices did not load',
    noteTitle: 'Listening to everyone is free. You pay only to stop listening to some.',
    noteText:
      'The money is the small price. The real one is your indifference to the people you leave out.',
    religionsTitle: 'Who you hear from',
    chooseOne: 'Choose at least one.',
    extraTitle: 'More messages',
    extraText:
      'Add up to 8 messages a day to the morning and night ones, each at a time you choose.',
    extraLabel: (number: number) => `Extra message ${number}`,
    removeLabel: (number: number) => `Remove extra message ${number}`,
    addMessage: 'Add a message',
    sameTimeTitle: 'That time is taken',
    sameTimeText: 'Each extra message needs its own time.',
    save: 'Save my choice',
    savedButton: 'Saved',
    savedText:
      'Your religions change from tomorrow. Extra messages start with the next time you chose.',
    notSavedText: 'Your choice could not be saved.',
    comingSoon: 'Subscription coming soon',
    comingSoonText:
      'You can try the options, but nothing is saved or charged yet. Until then, you hear from everyone for free.',
  },
  sources: {
    title: 'Sources',
    loading: 'Loading the sources…',
    errorTitle: 'The sources did not load',
    intro:
      'Quotations are copied from the published books below. The simple English versions and the explanations are our own words. They have not been reviewed by scholars of each tradition yet.',
    translator: (name: string) => `Translator: ${name}`,
    writtenInEnglish: 'Written in English',
  },
  about: {
    title: 'About',
    version: (version: string) => `Version ${version}`,
    sections: [
      {
        title: 'What it is',
        text: 'CommonLight shares one short message each morning and one each night, from many religions and from philosophers.',
      },
      {
        title: 'How messages are chosen',
        text: 'The app plans the days ahead so that you hear from every tradition. You get new messages first, and older ones return only when all have been used.',
      },
      {
        title: 'Your privacy',
        text: 'There is no account. Your settings and favourites stay on this phone, and the messages work without the internet.',
      },
      {
        title: 'A starting point',
        text: 'A short message cannot explain a whole tradition. Every message names its source, so you can read more in the original.',
      },
    ],
  },
  settings: {
    title: 'Settings',
    messages: 'Your messages',
    personaliseLink: 'Choose religions and more messages',
    suggestLink: 'Send a suggestion',
    suggestSubject: 'Suggestion for CommonLight',
    suggestText: (email: string) => `Please write to ${email}.`,
    matchPhone: 'Match my phone',
    savedOnPhone: 'Saved on this phone only.',
    notSavedTitle: 'Not saved',
    appearance: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    appearanceNotSaved: 'Your appearance choice could not be saved.',
    language: 'Language',
    languageNote:
      'Menus and buttons change language. Messages and quotations stay in English.',
    languageNotSaved: 'Your language choice could not be saved.',
    more: 'More',
    sourcesLink: 'Sources and translations',
    aboutLink: 'About CommonLight',
  },
  notifications: {
    title: 'Notifications',
    channelName: 'Daily messages',
    blockedText:
      'Your phone is not allowing notifications from this app, so none will arrive.',
    openSettings: 'Open phone settings',
    allow: 'Allow notifications',
    time: 'Time',
    timeLabel: {
      morning: 'Morning message time',
      night: 'Night message time',
    },
    lateNote:
      'To save battery, your phone may deliver a message up to an hour late.',
    openAppNote: (days: number) =>
      `Open the app at least once every ${days} days to keep messages coming.`,
    notSavedText: 'Your notification choice could not be saved.',
    notUpdatedTitle: 'Notifications not updated',
    notUpdatedText:
      'Your choice is saved. Please close the app and open it again to finish.',
    permissionFailedTitle: 'Something went wrong',
    permissionFailedText:
      'Please allow notifications for this app in your phone’s settings.',
  },
  error: {
    title: 'Something went wrong',
    text: 'CommonLight could not open this screen. Please try again.',
  },
};

/** The shape that every other language must fill in completely. */
export type AppText = typeof en;
