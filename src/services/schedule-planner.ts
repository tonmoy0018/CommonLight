import type { WeeklyPlanEntry } from '@/types/content';

/**
 * Adapts the weekly plan to the chosen religions. Slots that already have a
 * chosen religion stay the same. Each other slot goes to the chosen religion
 * used least that week, never one that already appears on the same day. If a
 * chosen religion still has no slot, it takes one from the most frequent.
 *
 * Someone who chooses a single religion hears from it morning and night. That is
 * the only case where a religion appears twice in a day.
 */
export function planWeek(
  standardPlan: WeeklyPlanEntry[],
  chosenIds: string[] | null,
): WeeklyPlanEntry[] {
  if (!chosenIds) return standardPlan;
  if (chosenIds.length === 0) {
    throw new RangeError('At least one religion is needed');
  }
  if (chosenIds.length === 1) {
    return standardPlan.map((entry) => ({ ...entry, religionId: chosenIds[0] }));
  }

  const week: (WeeklyPlanEntry | null)[] = standardPlan.map((entry) =>
    chosenIds.includes(entry.religionId) ? entry : null,
  );
  const countUses = (id: string) =>
    week.filter((entry) => entry?.religionId === id).length;
  const countSlotUses = (id: string, slot: string) =>
    week.filter((e) => e?.religionId === id && e.slot === slot).length;

  const plan = standardPlan.map((original, index) => {
    const kept = week[index];
    if (kept) return kept;

    const { dayIndex, slot } = original;
    const [religionId] = chosenIds
      .filter(
        (id) =>
          !week.some((e) => e?.dayIndex === dayIndex && e.religionId === id),
      )
      // Sorting keeps the original order for ties, so the result never varies.
      .sort(
        (a, b) =>
          countUses(a) - countUses(b) ||
          countSlotUses(a, slot) - countSlotUses(b, slot),
      );

    const replacement = { dayIndex, slot, religionId };
    week[index] = replacement;
    return replacement;
  });

  for (const missingId of chosenIds.filter((id) => countUses(id) === 0)) {
    const mostUses = Math.max(...chosenIds.map(countUses));
    const index = plan.findLastIndex(
      (entry) => countUses(entry.religionId) === mostUses,
    );
    plan[index] = { ...plan[index], religionId: missingId };
    week[index] = plan[index];
  }
  return plan;
}
