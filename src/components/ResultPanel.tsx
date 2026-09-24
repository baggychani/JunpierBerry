import {
  AUCTION_FEE_RATE,
  OIL_CRAFT_SUCCESS_RATE,
  PHILOSOPHER_STONE_PRICE,
  POTIONS_PER_BATCH,
} from '../constants/crafting'
import {
  calculateSeedPlan,
  type CraftingInputs,
  type FullCalculationResult,
  type SeedPlanResult,
} from '../utils/calculations'
import { formatWithCommas } from '../utils/mesosFormatter'
import { BreakdownCard, type BreakdownTab } from './BreakdownCard'
import { KeyStats } from './KeyStats'
import { VerdictBanner } from './VerdictBanner'

interface ResultPanelProps {
  inputs: CraftingInputs
  result: FullCalculationResult
  oilSuccessRate: number
  tab: BreakdownTab
  onTabChange: (tab: BreakdownTab) => void
  seedCount: number | null
  onSeedCountChange: (value: number | null) => void
}

/** 선택한 탭에 맞춰 상단 배너에 보여줄 기대이익과 기준 수량 */
function bannerScope(
  tab: BreakdownTab,
  result: FullCalculationResult,
  plan: SeedPlanResult | null,
): { profit: number | null; unit: string } {
  switch (tab) {
    case 'potion':
      return { profit: result.perPotion.profit, unit: '개' }
    case 'batch':
      return { profit: result.batch.profit, unit: `${POTIONS_PER_BATCH}개` }
    case 'seeds':
      return plan
        ? { profit: plan.totals.profit, unit: `재획비 ${formatWithCommas(plan.potions)}개` }
        : { profit: null, unit: '' }
  }
}

export function ResultPanel({
  inputs,
  result,
  oilSuccessRate,
  tab,
  onTabChange,
  seedCount,
  onSeedCountChange,
}: ResultPanelProps) {
  const isPessimistic = oilSuccessRate < OIL_CRAFT_SUCCESS_RATE
  const plan = seedCount
    ? calculateSeedPlan(seedCount, inputs.seedPrice, inputs.crystalPrice, inputs.potionPrice, oilSuccessRate)
    : null
  const { profit, unit } = bannerScope(tab, result, plan)

  return (
    <div className="flex flex-col gap-5">
      <VerdictBanner verdict={result.verdict} roi={result.perPotion.roi} profit={profit} unit={unit} />
      <KeyStats inputs={inputs} result={result} />
      <BreakdownCard
        tab={tab}
        onTabChange={onTabChange}
        batch={result.batch}
        plan={plan}
        oilSuccessRate={oilSuccessRate}
        seedCount={seedCount}
        onSeedCountChange={onSeedCountChange}
      />

      <p className="text-balance text-center font-body text-[11px] text-maple-brown/50">
        오일 제작 성공률 {Math.round(oilSuccessRate * 100)}%
        {isPessimistic ? ` (억까 시뮬레이션, 실제는 ${Math.round(OIL_CRAFT_SUCCESS_RATE * 100)}%)` : ''} · 경매장 수수료{' '}
        {Math.round(AUCTION_FEE_RATE * 100)}% · 현자의 돌 {formatWithCommas(PHILOSOPHER_STONE_PRICE)}메소 고정 반영
      </p>
    </div>
  )
}
