import type { MessageContent } from '@/types/content';

export const PHILOSOPHY_MESSAGES: MessageContent[] = [
  {
    id: 'philosophy-socrates-not-knowing',
    slot: 'morning',
    concept: 'Knowing what you do not know',
    shortMessage: 'Wisdom begins with admitting what you do not know.',
    fullText: 'I neither know nor think that I know.',
    textKind: 'direct_quote',
    sourceReference: 'Socrates, in Plato’s Apology (excerpt)',
    translationId: 'jowett-apology',
    explanation:
      'Socrates wrote nothing himself. These words come from his student Plato. Socrates found that many people were sure of things they did not really know. Being honest about our limits leaves room to learn.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-nietzsche-learning-to-fly',
    slot: 'morning',
    concept: 'Step by step',
    shortMessage: 'Before you fly, learn to stand and walk.',
    fullText:
      'he who wisheth one day to fly, must first learn standing and walking and running and climbing and dancing:',
    textKind: 'direct_quote',
    sourceReference:
      'Friedrich Nietzsche, Thus Spake Zarathustra, chapter 55 (excerpt)',
    translationId: 'common-zarathustra',
    explanation:
      'Nietzsche says this through a character named Zarathustra. Big dreams are built from basic skills, learned patiently and in order.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'stoicism-rise-with-purpose',
    slot: 'morning',
    concept: 'Rising with purpose',
    shortMessage:
      'When it is hard to get up, remember that you have work worth doing.',
    fullText:
      'In the morning when thou risest unwillingly, let this thought be present,--I am rising to the work of a human being.',
    textKind: 'direct_quote',
    sourceReference: 'Marcus Aurelius, Meditations 5.1 (excerpt)',
    translationId: 'long-meditations',
    explanation:
      'Marcus Aurelius was a Roman emperor who wrote these notes to himself. Even he needed a reason to leave a warm bed.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-socrates-good-life',
    slot: 'morning',
    concept: 'Living well',
    shortMessage: 'What matters is not only to live, but to live well.',
    fullText: 'not life, but a good life, is to be chiefly valued',
    textKind: 'direct_quote',
    sourceReference: 'Socrates, in Plato’s Crito (excerpt)',
    translationId: 'jowett-crito',
    explanation:
      'Socrates wrote nothing himself. These words come from his student Plato. For Socrates, a good life meant a just and honourable one. What would make today a good day in that sense?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-nietzsche-reason-to-live',
    slot: 'morning',
    concept: 'Purpose',
    shortMessage: 'When you know your why, the how becomes easier.',
    fullText:
      'If a man knows the wherefore of his existence, then the manner of it can take care of itself.',
    textKind: 'direct_quote',
    sourceReference:
      'Friedrich Nietzsche, The Twilight of the Idols, Maxims and Missiles 12 (excerpt)',
    translationId: 'ludovici-twilight',
    explanation:
      'A clear purpose can help us through difficult days. What is your reason for getting up this morning?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'stoicism-be-good',
    slot: 'morning',
    concept: 'Living your values',
    shortMessage: 'Do not only talk about being good. Be good.',
    fullText:
      'No longer talk at all about the kind of man that a good man ought to be, but be such.',
    textKind: 'direct_quote',
    sourceReference: 'Marcus Aurelius, Meditations 10.16',
    translationId: 'long-meditations',
    explanation:
      'It is easier to discuss goodness than to practise it. This short note moves us from words to action.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-aristotle-practice',
    slot: 'morning',
    concept: 'Becoming good by practice',
    shortMessage:
      'We become fair by acting fairly, and brave by acting bravely.',
    fullText:
      'by doing just actions we come to be just; by doing the actions of self-mastery we come to be perfected in self-mastery; and by doing brave actions brave.',
    textKind: 'direct_quote',
    sourceReference:
      'Aristotle, Nicomachean Ethics, Book 2, chapter 1 (excerpt)',
    translationId: 'chase-ethics',
    explanation:
      'Aristotle compares character to a craft: builders learn by building. Each small action today is practice for the person you want to become.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-kant-respect',
    slot: 'morning',
    concept: 'Respect for every person',
    shortMessage: 'Never treat a person only as a tool, including yourself.',
    fullText:
      'So act as to treat humanity, whether in thine own person or in that of any other, in every case as an end withal, never as means only.',
    textKind: 'direct_quote',
    sourceReference:
      'Immanuel Kant, Fundamental Principles of the Metaphysic of Morals (excerpt)',
    translationId: 'abbott-kant',
    explanation:
      'Kant argues that every person has a worth of their own. We can ask for help, but we should never simply use one another.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'stoicism-what-you-can-control',
    slot: 'morning',
    concept: 'What is in our power',
    shortMessage: 'Put your effort into what you can control.',
    fullText:
      'There are things which are within our power, and there are things which are beyond our power.',
    textKind: 'direct_quote',
    sourceReference: 'Epictetus, Enchiridion 1 (excerpt)',
    translationId: 'higginson-enchiridion',
    explanation:
      'Epictetus was born into slavery and became a teacher. He says our choices are our own, while things such as fame and property are not fully in our hands.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-thoreau-dreams',
    slot: 'morning',
    concept: 'Following your dreams',
    shortMessage: 'Move with confidence towards the life you imagine.',
    fullText:
      'if one advances confidently in the direction of his dreams, and endeavors to live the life which he has imagined, he will meet with a success unexpected in common hours.',
    textKind: 'direct_quote',
    sourceReference: 'Henry David Thoreau, Walden, Conclusion (excerpt)',
    translationId: 'thoreau-walden',
    explanation:
      'Thoreau wrote this after living simply in a small house by a pond. He asks us to take steps towards our dreams, not only to have them.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-emerson-friendship',
    slot: 'morning',
    concept: 'Friendship',
    shortMessage: 'To have a friend, be a friend.',
    fullText: 'the only way to have a friend is to be one.',
    textKind: 'direct_quote',
    sourceReference: 'Ralph Waldo Emerson, Friendship (excerpt)',
    translationId: 'emerson-essays',
    explanation:
      'Emerson turns a wish into something we can do. Who would be glad to hear from you today?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'stoicism-accepting-events',
    slot: 'morning',
    concept: 'Acceptance',
    shortMessage: 'Meet the day as it comes, not only as you wish it to be.',
    fullText:
      'Demand not that events should happen as you wish; but wish them to happen as they do happen, and you will go on well.',
    textKind: 'direct_quote',
    sourceReference: 'Epictetus, Enchiridion 8',
    translationId: 'higginson-enchiridion',
    explanation:
      'This is not about giving up. It is about working with what really happens instead of fighting it.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-socrates-examined-life',
    slot: 'night',
    concept: 'The examined life',
    shortMessage: 'Take a moment to look at your life.',
    fullText: 'the unexamined life is not worth living',
    textKind: 'direct_quote',
    sourceReference: 'Socrates, in Plato’s Apology (excerpt)',
    translationId: 'jowett-apology',
    explanation:
      'Socrates wrote nothing himself. These words come from his student Plato. Socrates said this at his trial, when he refused to stop asking questions. What question is your life asking you tonight?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-nietzsche-small-things',
    slot: 'night',
    concept: 'Small joys',
    shortMessage: 'The best happiness is often made of small things.',
    fullText: 'LITTLE maketh up the BEST happiness.',
    textKind: 'direct_quote',
    sourceReference:
      'Friedrich Nietzsche, Thus Spake Zarathustra, chapter 70 (excerpt)',
    translationId: 'common-zarathustra',
    explanation:
      'Nietzsche’s character Zarathustra says this while resting quietly at noon. Which small thing made you happy today?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'stoicism-tomorrow',
    slot: 'night',
    concept: 'Trust in yourself',
    shortMessage:
      'You will meet tomorrow with the same strength you had today.',
    fullText:
      'Let not future things disturb thee, for thou wilt come to them, if it shall be necessary, having with thee the same reason which now thou usest for present things.',
    textKind: 'direct_quote',
    sourceReference: 'Marcus Aurelius, Meditations 7.8',
    translationId: 'long-meditations',
    explanation:
      'The good sense that helped you today will still be with you tomorrow. Which worry can wait until then?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-socrates-no-revenge',
    slot: 'night',
    concept: 'Not returning harm',
    shortMessage: 'Do not answer harm with harm.',
    fullText:
      'we ought not to retaliate or render evil for evil to any one, whatever evil we may have suffered from him.',
    textKind: 'direct_quote',
    sourceReference: 'Socrates, in Plato’s Crito (excerpt)',
    translationId: 'jowett-crito',
    explanation:
      'Socrates wrote nothing himself. These words come from his student Plato. He said this in prison, after being condemned to death. Is there a hurt that you could decide not to pass on?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-nietzsche-monsters',
    slot: 'night',
    concept: 'Staying true to yourself',
    shortMessage:
      'When you fight what is wrong, take care not to become like it.',
    fullText:
      'He who fights with monsters should be careful lest he thereby become a monster.',
    textKind: 'direct_quote',
    sourceReference: 'Friedrich Nietzsche, Beyond Good and Evil 146 (excerpt)',
    translationId: 'zimmern-beyond',
    explanation:
      'Anger at something bad can slowly change us. Did you stay the person you want to be today?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'stoicism-better-than-revenge',
    slot: 'night',
    concept: 'Answering wrongs',
    shortMessage: 'The best answer to a wrong is not to copy it.',
    fullText:
      'The best way of avenging thyself is not to become like [the wrong-doer].',
    textKind: 'direct_quote',
    sourceReference: 'Marcus Aurelius, Meditations 6.6',
    translationId: 'long-meditations',
    explanation:
      'When someone treats us badly, we still choose who we become. Did you keep to your own values today?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-aristotle-friends',
    slot: 'night',
    concept: 'The need for friends',
    shortMessage: 'No one would want a life with everything except friends.',
    fullText:
      'no one would choose to live without friends though he should have all the other good things in the world',
    textKind: 'direct_quote',
    sourceReference:
      'Aristotle, Nicomachean Ethics, Book 8, chapter 1 (excerpt)',
    translationId: 'chase-ethics',
    explanation:
      'Aristotle calls friendship one of the most necessary parts of life. Which friend are you grateful for tonight?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-wollstonecraft-self-rule',
    slot: 'night',
    concept: 'Freedom and self-rule',
    shortMessage: 'Real strength is power over yourself, not over others.',
    fullText:
      'I do not wish them to have power over men; but over themselves.',
    textKind: 'direct_quote',
    sourceReference:
      'Mary Wollstonecraft, A Vindication of the Rights of Woman, chapter 4 (excerpt)',
    translationId: 'wollstonecraft-vindication',
    explanation:
      'Wollstonecraft was writing about women, at a time when they had few rights. She wanted them to be free to think and decide for themselves. Where did you choose for yourself today?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'stoicism-inner-retreat',
    slot: 'night',
    concept: 'A quiet place within',
    shortMessage: 'There is a quiet place inside you. Rest there.',
    fullText:
      'For nowhere either with more quiet or more freedom from trouble does a man retire than into his own soul',
    textKind: 'direct_quote',
    sourceReference: 'Marcus Aurelius, Meditations 4.3 (excerpt)',
    translationId: 'long-meditations',
    explanation:
      'People look for peace by the sea or in the hills, Marcus writes, yet we can also find it within. Take a few quiet breaths before you sleep.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-spinoza-love-not-force',
    slot: 'night',
    concept: 'Winning people over',
    shortMessage: 'Hearts are won by love, not by force.',
    fullText: 'minds are not conquered by force, but by love',
    textKind: 'direct_quote',
    sourceReference: 'Baruch Spinoza, Ethics, Part 4, Appendix 11 (excerpt)',
    translationId: 'elwes-ethics',
    explanation:
      'Pressure may change what people do, but not what they think or feel. Was there a moment today when kindness worked better than pushing?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-tagore-love',
    slot: 'night',
    concept: 'Love and connection',
    shortMessage: 'In love, we discover that we are more than ourselves.',
    fullText:
      'love is the highest bliss that man can attain to, for through it alone he truly knows that he is more than himself',
    textKind: 'direct_quote',
    sourceReference: 'Rabindranath Tagore, Sadhana, chapter 2 (excerpt)',
    translationId: 'tagore-sadhana',
    explanation:
      'Tagore was a Bengali poet and thinker. He saw love as the way we come to understand our link with others and with the whole world. Who helped you feel that link today?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'stoicism-how-we-see-things',
    slot: 'night',
    concept: 'How we see things',
    shortMessage:
      'Often it is not the event that troubles us, but how we see it.',
    fullText:
      'Men are disturbed not by things, but by the views which they take of things.',
    textKind: 'direct_quote',
    sourceReference: 'Epictetus, Enchiridion 5 (excerpt)',
    translationId: 'higginson-enchiridion',
    explanation:
      'Two people can meet the same event and feel very differently. Is there something from today that you could look at in another way?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-nietzsche-dancing-star',
    slot: 'morning',
    concept: 'Creativity from chaos',
    shortMessage: 'Out of confusion, something bright can be born.',
    fullText:
      'one must still have chaos in one, to give birth to a dancing star.',
    textKind: 'direct_quote',
    sourceReference:
      'Friedrich Nietzsche, Thus Spake Zarathustra, Prologue 5 (excerpt)',
    translationId: 'common-zarathustra',
    explanation:
      'Nietzsche’s character Zarathustra says this to a crowd. Inner disorder is not always a problem. It can be where new ideas come from.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-emerson-enthusiasm',
    slot: 'morning',
    concept: 'Enthusiasm',
    shortMessage: 'Bring some enthusiasm to what you do today.',
    fullText: 'Nothing great was ever achieved without enthusiasm.',
    textKind: 'direct_quote',
    sourceReference: 'Ralph Waldo Emerson, Circles (excerpt)',
    translationId: 'emerson-essays',
    explanation:
      'Skill and planning help, but energy and love for the work carry it forward. What makes you feel truly alive?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-emerson-trust-yourself',
    slot: 'morning',
    concept: 'Self-trust',
    shortMessage: 'Trust yourself.',
    fullText: 'Trust thyself: every heart vibrates to that iron string.',
    textKind: 'direct_quote',
    sourceReference: 'Ralph Waldo Emerson, Self-Reliance (excerpt)',
    translationId: 'emerson-essays',
    explanation:
      'Emerson felt that people give up their own thoughts too easily. He asks us to listen to what we honestly think, even when others disagree.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-thoreau-quality-of-the-day',
    slot: 'morning',
    concept: 'Shaping the day',
    shortMessage: 'You can change the quality of this day.',
    fullText: 'To affect the quality of the day, that is the highest of arts.',
    textKind: 'direct_quote',
    sourceReference:
      'Henry David Thoreau, Walden, Where I Lived, and What I Lived For (excerpt)',
    translationId: 'thoreau-walden',
    explanation:
      'Thoreau compares living well to painting or sculpture. How we meet the day is something that we can shape.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-working-together',
    slot: 'morning',
    concept: 'Made to work together',
    shortMessage: 'We are made to help each other, like two hands.',
    fullText:
      'we are made for co-operation, like feet, like hands, like eyelids, like the rows of the upper and lower teeth.',
    textKind: 'direct_quote',
    sourceReference: 'Marcus Aurelius, Meditations 2.1 (excerpt)',
    translationId: 'long-meditations',
    explanation:
      'Marcus Aurelius was a Roman emperor and a Stoic. He reminded himself each morning that he would meet difficult people, and that they were still his relatives.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-obstacle-becomes-the-way',
    slot: 'morning',
    concept: 'Using obstacles',
    shortMessage: 'What is in your way can become your way.',
    fullText: 'that which is an obstacle on the road helps us on this road.',
    textKind: 'direct_quote',
    sourceReference: 'Marcus Aurelius, Meditations 5.20 (excerpt)',
    translationId: 'long-meditations',
    explanation:
      'Marcus Aurelius believed that the mind can turn a difficulty into material for good action. A delay, for example, can become practice in patience.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-wollstonecraft-use-your-reason',
    slot: 'morning',
    concept: 'Thinking for yourself',
    shortMessage: 'Use your own mind today.',
    fullText:
      'every being may become virtuous by the exercise of its own reason',
    textKind: 'direct_quote',
    sourceReference:
      'Mary Wollstonecraft, A Vindication of the Rights of Woman, chapter 2 (excerpt)',
    translationId: 'wollstonecraft-vindication',
    explanation:
      'Wollstonecraft argued that women and men alike become good by thinking for themselves, not by simply obeying. Education matters for this reason.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-kant-good-will',
    slot: 'morning',
    concept: 'Good will',
    shortMessage: 'Mean well. It matters more than talent.',
    fullText:
      'Nothing can possibly be conceived in the world, or even out of it, which can be called good, without qualification, except a good will.',
    textKind: 'direct_quote',
    sourceReference:
      'Immanuel Kant, Fundamental Principles of the Metaphysic of Morals (excerpt)',
    translationId: 'abbott-kant',
    explanation:
      'Kant says that intelligence, courage and even happiness can be misused. Only the will to do right is good in every situation.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-pascal-present-moment',
    slot: 'night',
    concept: 'Living in the present',
    shortMessage: 'Do not only hope to live. Live now.',
    fullText:
      'we never live, but we hope to live; and, as we are always preparing to be happy, it is inevitable we should never be so.',
    textKind: 'direct_quote',
    sourceReference: 'Blaise Pascal, Pensées 172 (excerpt)',
    translationId: 'trotter-pensees',
    explanation:
      'Pascal saw how our thoughts run to the past and the future and miss the present. Can you rest in this moment, just as it is?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-pascal-reasons-of-the-heart',
    slot: 'night',
    concept: 'Reasons of the heart',
    shortMessage: 'Your heart knows things that reason cannot explain.',
    fullText: 'The heart has its reasons, which reason does not know.',
    textKind: 'direct_quote',
    sourceReference: 'Blaise Pascal, Pensées 277 (excerpt)',
    translationId: 'trotter-pensees',
    explanation:
      'Pascal was a mathematician and a scientist, and he also wrote about faith. He thought that some truths are felt before they are understood. What does your heart know tonight?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-emerson-peace',
    slot: 'night',
    concept: 'Peace from within',
    shortMessage: 'Look for peace inside yourself.',
    fullText: 'Nothing can bring you peace but yourself.',
    textKind: 'direct_quote',
    sourceReference: 'Ralph Waldo Emerson, Self-Reliance (excerpt)',
    translationId: 'emerson-essays',
    explanation:
      'Good news can lift our mood, but Emerson says that lasting peace does not come from events. It comes from living by what we believe.',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-spinoza-hatred-and-love',
    slot: 'night',
    concept: 'Love ends hatred',
    shortMessage: 'Love can undo hatred. More hatred cannot.',
    fullText:
      'Hatred is increased by being reciprocated, and can on the other hand be destroyed by love.',
    textKind: 'direct_quote',
    sourceReference: 'Baruch Spinoza, Ethics, Part 3, Proposition 43',
    translationId: 'elwes-ethics',
    explanation:
      'Spinoza reached this by careful reasoning, and it is close to what many religions teach. Where could you answer coldness with warmth?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-fountain-of-good',
    slot: 'night',
    concept: 'The good within',
    shortMessage: 'There is good in you. Keep digging.',
    fullText:
      'Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.',
    textKind: 'direct_quote',
    sourceReference: 'Marcus Aurelius, Meditations 7.59',
    translationId: 'long-meditations',
    explanation:
      'Marcus Aurelius wrote these notes to himself, often after hard days. What good in yourself did you find today?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-thoreau-rich-in-letting-alone',
    slot: 'night',
    concept: 'Enough',
    shortMessage: 'You are rich in everything you can do without.',
    fullText:
      'a man is rich in proportion to the number of things which he can afford to let alone.',
    textKind: 'direct_quote',
    sourceReference:
      'Henry David Thoreau, Walden, Where I Lived, and What I Lived For (excerpt)',
    translationId: 'thoreau-walden',
    explanation:
      'Thoreau measured wealth by freedom and not by possessions. What can you happily live without?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-aristotle-one-swallow',
    slot: 'night',
    concept: 'A whole life',
    shortMessage: 'One day does not decide a life.',
    fullText:
      'it is not one swallow or one fine day that makes a spring, so it is not one day or a short time that makes a man blessed and happy.',
    textKind: 'direct_quote',
    sourceReference: 'Aristotle, Nicomachean Ethics, Book 1 (excerpt)',
    translationId: 'chase-ethics',
    explanation:
      'Happiness, for Aristotle, is the work of a whole life. A bad day does not ruin it, and one good day does not complete it. How does today look as one day among many?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
  {
    id: 'philosophy-socrates-no-evil',
    slot: 'night',
    concept: 'The safety of a good person',
    shortMessage: 'No one can take your goodness from you.',
    fullText:
      'no evil can happen to a good man, either in life or after death.',
    textKind: 'direct_quote',
    sourceReference: 'Socrates, in Plato’s Apology (excerpt)',
    translationId: 'jowett-apology',
    explanation:
      'Socrates wrote nothing himself. These words come from his student Plato. He says them calmly after being condemned to death. What in you can no one else take away?',
    verificationStatus: 'text_checked',
    verificationNote: null,
  },
];
