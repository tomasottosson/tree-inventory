/**
 * A season is named after the year it is harvested in and starts on 1 December
 * the year before, so that a winter's pruning is not split at New Year:
 * season 2027 = 2026-12-01 to 2027-11-30.
 *
 * Keep SEASON_START_MONTH in sync with api/src/lib/season.ts.
 */
const SEASON_START_MONTH = 12

/** The first season the app was used. */
const FIRST_SEASON = 2026

export type SeasonFilter = number | 'all'

/** Today's date in local time as YYYY-MM-DD (toISOString would give the UTC date). */
export function today(): string {
  const now = new Date()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${m}-${d}`
}

/** Season for a YYYY-MM-DD date. */
export function seasonOf(date: string): number {
  const year = parseInt(date.slice(0, 4), 10)
  const month = parseInt(date.slice(5, 7), 10)
  return month >= SEASON_START_MONTH ? year + 1 : year
}

export function currentSeason(): number {
  return seasonOf(today())
}

/** First and last day (inclusive) of a season as YYYY-MM-DD. */
export function seasonRange(season: number): { from: string; to: string } {
  // Day 0 of the start month is the last day of the month before it
  const lastDay = new Date(season, SEASON_START_MONTH - 1, 0)
  const lastMonth = String(lastDay.getMonth() + 1).padStart(2, '0')
  return {
    from: `${season - 1}-${String(SEASON_START_MONTH).padStart(2, '0')}-01`,
    to: `${season}-${lastMonth}-${lastDay.getDate()}`,
  }
}

/** Seasons to choose from, newest first. Pass seasons found in data to include older ones. */
export function listSeasons(found: Iterable<number> = []): number[] {
  const seasons = new Set(found)
  for (let s = FIRST_SEASON; s <= currentSeason(); s++) seasons.add(s)
  return [...seasons].sort((a, b) => b - a)
}

/** E.g. "1 dec. 2026 – 30 nov. 2027" */
export function formatSeasonRange(season: number): string {
  const { from, to } = seasonRange(season)
  const format = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('sv-SE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  return `${format(from)} – ${format(to)}`
}
