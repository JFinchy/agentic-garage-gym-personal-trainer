export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return toISODate(date);
}

export function today(): string {
  return toISODate(new Date());
}

// Evenly spaces `dayNumber` (1-indexed) across a week of `daysPerWeek` sessions,
// so days_per_week doesn't need to divide evenly into 7 (e.g. 3x/week -> offsets 0, 2, 5).
export function offsetDaysForProgramDay(weekNumber: number, dayNumber: number, daysPerWeek: number): number {
  return (weekNumber - 1) * 7 + Math.round(((dayNumber - 1) * 7) / daysPerWeek);
}

export function scheduledDateFor(startDate: string, weekNumber: number, dayNumber: number, daysPerWeek: number): string {
  return addDays(startDate, offsetDaysForProgramDay(weekNumber, dayNumber, daysPerWeek));
}
