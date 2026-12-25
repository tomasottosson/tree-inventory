import { app, type HttpResponseInit } from '@azure/functions'
import { getContainer } from '../lib/cosmos.js'
import { seasonOf } from '../lib/season.js'

interface EventRow {
  positionId: string
  type: string
  date: string
  duration_hours?: number
}

function summarize(events: EventRow[]) {
  const coverage: Record<string, Set<string>> = {}
  let workHours = 0
  for (const e of events) {
    if (e.type === 'work_session') {
      workHours += e.duration_hours ?? 0
      continue
    }
    if (!coverage[e.type]) coverage[e.type] = new Set()
    coverage[e.type].add(e.positionId)
  }
  const eventStats = Object.fromEntries(
    Object.entries(coverage).map(([type, ids]) => [type, ids.size])
  )
  return { eventStats, workHours }
}

app.http('getStats', {
  methods: ['GET'],
  route: 'stats',
  handler: async (): Promise<HttpResponseInit> => {
    const container = getContainer('positions')

    const { resources } = await container.items
      .query('SELECT c.quarterId, c.type, c.condition, c.inventoriedAt FROM c')
      .fetchAll()

    const quarterMap = new Map<string, {
      quarterId: string; total: number; inventoried: number
      trees: number; empty: number; stumps: number
      healthy: number; weak: number; dead: number
    }>()

    for (const p of resources) {
      let q = quarterMap.get(p.quarterId)
      if (!q) {
        q = {
          quarterId: p.quarterId,
          total: 0, inventoried: 0,
          trees: 0, empty: 0, stumps: 0,
          healthy: 0, weak: 0, dead: 0,
        }
        quarterMap.set(p.quarterId, q)
      }

      q.total++
      if (p.inventoriedAt) q.inventoried++
      if (p.type === 'tree') q.trees++
      if (p.type === 'empty') q.empty++
      if (p.type === 'stump') q.stumps++
      if (p.condition === 'healthy') q.healthy++
      if (p.condition === 'weak') q.weak++
      if (p.condition === 'dead') q.dead++
    }

    const quarters = Array.from(quarterMap.values())
    const totalPositions = quarters.reduce((s, q) => s + q.total, 0)
    const totalInventoried = quarters.reduce((s, q) => s + q.inventoried, 0)

    // Distinct positions per event type and hours worked, in total and per season
    const eventsContainer = getContainer('events')
    const { resources: events } = await eventsContainer.items
      .query<EventRow>('SELECT c.positionId, c.type, c.date, c.duration_hours FROM c')
      .fetchAll()

    const bySeason = new Map<number, EventRow[]>()
    for (const e of events) {
      const season = seasonOf(e.date)
      const rows = bySeason.get(season)
      if (rows) rows.push(e)
      else bySeason.set(season, [e])
    }
    const seasons = Array.from(bySeason, ([season, rows]) => ({ season, ...summarize(rows) }))
      .sort((a, b) => b.season - a.season)

    return { jsonBody: { quarters, totalPositions, totalInventoried, ...summarize(events), seasons } }
  },
})
