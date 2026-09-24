import { POTIONS_PER_BATCH } from '../constants/crafting'
import { scaleBatchResult, type BatchResult, type SeedPlanResult } from '../utils/calculations'
import { BreakdownRows } from './BreakdownRows'
import { SeedPlanView } from './SeedPlanView'

export type BreakdownTab = 'potion' | 'batch' | 'seeds'

const TABS: { id: BreakdownTab; label: string }[] = [
  { id: 'potion', label: '개당' },
  { id: 'batch', label: `${POTIONS_PER_BATCH}개` },
  { id: 'seeds', label: '내 씨앗' },
]

interface BreakdownCardProps {
  tab: BreakdownTab
  onTabChange: (tab: BreakdownTab) => void
  batch: BatchResult
  plan: SeedPlanResult | null
  oilSuccessRate: number
  seedCount: number | null
  onSeedCountChange: (value: number | null) => void
}

export function BreakdownCard({
  tab,
  onTabChange,
  batch,
  plan,
  oilSuccessRate,
  seedCount,
  onSeedCountChange,
}: BreakdownCardProps) {
  return (
    <div className="maple-panel px-5 py-4">
      <h3 className="mb-3 font-display text-lg text-maple-brown">손익 상세</h3>

      <div
        role="tablist"
        aria-label="손익 상세 기준"
        className="mb-3 flex gap-1 rounded-full border-2 border-maple-brown/30 bg-maple-brown/10 p-1"
      >
        {TABS.map(({ id, label }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(id)}
              className={`flex-1 rounded-full border px-3 py-1.5 font-body text-sm font-medium transition-colors ${
                active
                  ? 'border-maple-brown/40 bg-maple-gold text-maple-brown shadow-sm'
                  : 'border-transparent text-maple-brown/60 hover:text-maple-brown'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div role="tabpanel">
        {tab === 'potion' && <BreakdownRows data={scaleBatchResult(batch, 1 / POTIONS_PER_BATCH)} />}
        {tab === 'batch' && <BreakdownRows data={batch} />}
        {tab === 'seeds' && (
          <SeedPlanView
            plan={plan}
            oilSuccessRate={oilSuccessRate}
            seedCount={seedCount}
            onSeedCountChange={onSeedCountChange}
          />
        )}
      </div>
    </div>
  )
}
