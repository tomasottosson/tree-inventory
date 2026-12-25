// Season 2027 = 2026-12-01 to 2027-11-30. Keep in sync with src/lib/season.ts.
const SEASON_START_MONTH = 12

/** Season for a YYYY-MM-DD date. */
export function seasonOf(date: string): number {
  const year = parseInt(date.slice(0, 4), 10)
  const month = parseInt(date.slice(5, 7), 10)
  return month >= SEASON_START_MONTH ? year + 1 : year
}
