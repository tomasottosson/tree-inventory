import { formatSeasonRange } from '../../lib/season'
import type { SeasonFilter } from '../../lib/season'

interface Props {
  seasons: number[]
  value: SeasonFilter | null
  onChange: (value: SeasonFilter) => void
  /** Offer "Alla" as the last choice */
  showAll?: boolean
}

export function SeasonPicker({ seasons, value, onChange, showAll = true }: Props) {
  const options: SeasonFilter[] = showAll ? [...seasons, 'all'] : seasons

  return (
    <div className="mb-3">
      <div className="flex items-center gap-3 overflow-x-auto">
        <span className="text-xs text-stone-500 shrink-0">Säsong</span>
        {options.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={value === s}
            onClick={() => onChange(s)}
            className={`text-xs px-2 py-1 border-b-2 shrink-0 transition-colors ${
              value === s
                ? 'border-stone-800 font-medium text-stone-800'
                : 'border-transparent text-stone-500'
            }`}
          >
            {s === 'all' ? 'Alla' : s}
          </button>
        ))}
      </div>
      {typeof value === 'number' && (
        <p className="text-xs text-stone-500 mt-1">{formatSeasonRange(value)}</p>
      )}
    </div>
  )
}
