export type Slot = 'morning' | 'night';

/** Whether the full text is the translator's exact words or our own wording. */
export type TextKind = 'direct_quote' | 'paraphrase';

/**
 * - needs_review: something about the text or reference is not yet confirmed.
 * - text_checked: the quotation matches the published translation word for word.
 * - reviewed: a person with knowledge of the tradition has approved it.
 */
export type VerificationStatus = 'needs_review' | 'text_checked' | 'reviewed';

/** A religion, or a philosophical tradition. */
export type Religion = {
  id: string;
  name: string;
  kind: 'religion' | 'philosophy';
};

/** A published edition of a text, usually a translation. */
export type Translation = {
  id: string;
  title: string;
  /** Empty for a work that was written in English. */
  translator: string | null;
  /** Empty when the edition has no single publication year. */
  year: number | null;
  language: string;
};

export type NewMessage = {
  id: string;
  religionId: string;
  concept: string;
  /** Our own plain-language summary. The app does not show it at the moment. */
  shortMessage: string;
  fullText: string;
  /** The full text in our own plain English. Empty when it is already easy. */
  simpleText: string | null;
  textKind: TextKind;
  sourceReference: string;
  /** Empty for a paraphrase that does not use a translation. */
  translationId: string | null;
  explanation: string;
  slot: Slot;
  verificationStatus: VerificationStatus;
  /** What still needs checking, or anything a reviewer should know. */
  verificationNote: string | null;
  /** Order of use among messages with the same religion and slot. */
  position: number;
};

/** What content files contain. The rest is added from elsewhere. */
export type MessageContent = Omit<
  NewMessage,
  'religionId' | 'simpleText' | 'position'
>;

/** A message as the app reads it back, with the details it needs to display. */
export type Message = NewMessage & {
  religionName: string;
  translationTitle: string | null;
  translatorName: string | null;
  isFavourite: boolean;
};

/** One entry in the seven-day plan. dayIndex runs from 0 to 6. */
export type WeeklyPlanEntry = {
  dayIndex: number;
  slot: Slot;
  religionId: string;
};
