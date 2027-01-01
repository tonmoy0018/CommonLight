import type { WeeklyPlanEntry } from '@/types/content';

/**
 * Which religion speaks each morning and night. The week repeats, so any seven
 * days in a row contain the same mix. A religion appears at most once a day.
 */
const WEEK = [
  { morning: 'christianity', night: 'buddhism' },
  { morning: 'hinduism', night: 'islam' },
  { morning: 'sikhism', night: 'hinduism' },
  { morning: 'buddhism', night: 'christianity' },
  { morning: 'hinduism', night: 'sikhism' },
  { morning: 'islam', night: 'buddhism' },
  { morning: 'christianity', night: 'hinduism' },
];

export const WEEKLY_PLAN: WeeklyPlanEntry[] = WEEK.flatMap((day, dayIndex) => [
  { dayIndex, slot: 'morning', religionId: day.morning },
  { dayIndex, slot: 'night', religionId: day.night },
]);
