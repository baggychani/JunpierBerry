import {
  AUCTION_FEE_RATE,
  OIL_CRAFT_SUCCESS_RATE,
  PHILOSOPHER_STONE_PRICE,
  POTIONS_PER_BATCH,
} from '../constants/crafting'
import type { ReactNode } from 'react'
import type { CraftingInputs, FullCalculationResult, SeedPlanResult } from '../utils/calculations'
import { formatWithCommas } from '../utils/mesosFormatter'
import { BreakdownCard, type BreakdownTab } from './BreakdownCard'
import { KeyStats } from './KeyStats'
import { VerdictBanner, type BannerAmount } from './VerdictBanner'

interface ResultPanelProps {
  inputs: CraftingInputs
  result: FullCalculationResult
  oilSuccessRate: number
  tab: BreakdownTab
  onTabChange: (tab: BreakdownTab) => void
  plan: SeedPlanResult | null
  seedCount: number | null
  onSeedCountChange: (value: number | null) => void
  /** 손익 상세 카드 바로 아래에 붙일 내용 (좁은 화면의 운빨 분포 패널) */
  children?: ReactNode
}

/** 선택한 탭에 맞춰 상단 배너에 보여줄 기대이익과 기준 수량 */
function bannerAmount(tab: BreakdownTab, result: FullCalculationResult, plan: SeedPlanResult | null): BannerAmount {
  switch (tab) {
    case 'potion':
      return { kind: 'profit', profit: result.perPotion.profit, unit: '개' }
    case 'batch':
      return { kind: 'profit', profit: result.batch.profit, unit: `${POTIONS_PER_BATCH}개` }
    case 'seeds':
      if (!plan) return { kind: 'message', text: '씨앗 개수를 입력하세요' }
      if (plan.batches === 0) return { kind: 'message', text: '씨앗이 부족해서 제작 불가' }
      return { kind: 'profit', profit: plan.totals.profit, unit: `재획비 ${formatWithCommas(plan.potions)}개` }
  }
}

export function ResultPanel({
  inputs,
  result,
  oilSuccessRate,
  tab,
  onTabChange,
  plan,
  seedCount,
  onSeedCountChange,
  children,
}: ResultPanelProps) {
  const isPessimistic = oilSuccessRate < OIL_CRAFT_SUCCESS_RATE

  return (
    <div className="flex flex-col gap-5">
      <VerdictBanner verdict={result.verdict} roi={result.perPotion.roi} amount={bannerAmount(tab, result, plan)} />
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
      {children}

      <p className="text-balance text-center font-body text-[11px] text-maple-brown/50">
        오일 제작 성공률 {Math.round(oilSuccessRate * 100)}%
        {isPessimistic ? ` (억까 시뮬레이션, 실제는 ${Math.round(OIL_CRAFT_SUCCESS_RATE * 100)}%)` : ''} · 경매장 수수료{' '}
        {Math.round(AUCTION_FEE_RATE * 100)}% · 현자의 돌 {formatWithCommas(PHILOSOPHER_STONE_PRICE)}메소 고정 반영
      </p>
    </div>
  )
}
