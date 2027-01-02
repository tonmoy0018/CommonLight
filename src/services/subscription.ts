/**
 * Whether this person pays for choosing religions and extra messages.
 *
 * Payment is not connected yet, so the answer is always no. Google Play will
 * give the answer here once the subscription exists. To try the paid features,
 * build the app with EXPO_PUBLIC_UNLOCK_SUBSCRIPTION=yes, and never publish
 * that build.
 */
export const IS_SUBSCRIBED =
  process.env.EXPO_PUBLIC_UNLOCK_SUBSCRIPTION === 'yes';
