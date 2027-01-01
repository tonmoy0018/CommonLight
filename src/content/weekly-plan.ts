import type { WeeklyPlanEntry } from '@/types/content';

/**
 * Which tradition speaks each morning and night. The same pairs return every
 * week, so any seven days in a row contain the same mix. Every second week the
 * schedule swaps morning and night, so each tradition is heard at both times.
 * A tradition appears at most once a day.
 */
const WEEK = [
  { morning: 'christianity', night: 'buddhism' },
  { morning: 'hinduism', night: 'islam' },
  { morning: 'sikhism', night: 'taoism' },
  { morning: 'buddhism', night: 'hinduism' },
  { morning: 'judaism', night: 'christianity' },
  { morning: 'islam', night: 'philosophy' },
  { morning: 'confucianism', night: 'hinduism' },
];

export const WEEKLY_PLAN: WeeklyPlanEntry[] = WEEK.flatMap((day, dayIndex) => [
  { dayIndex, slot: 'morning', religionId: day.morning },
  { dayIndex, slot: 'night', religionId: day.night },
]);
