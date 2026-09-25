import {
  AUCTION_FEE_RATE,
  OIL_CRAFT_SUCCESS_RATE,
  PHILOSOPHER_STONE_PRICE,
  POTIONS_PER_BATCH,
} from '../constants/crafting'
import type { ReactNode } from 'react'
import {
  judgeVerdict,
  type CraftingInputs,
  type FullCalculationResult,
  type SeedPlanResult,
  type Verdict,
} from '../utils/calculations'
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

interface BannerContent {
  verdict: Verdict
  roi: number
  amount: BannerAmount
}

/**
 * 선택한 탭에 맞춰 상단 배너 내용을 정한다.
 * 개당/6개는 기대값 기준이라 판정·수익률이 같고, 내 씨앗은 남는 오일이 0원이라 실제 수량 기준으로 다시 판정한다.
 */
function bannerContent(tab: BreakdownTab, result: FullCalculationResult, plan: SeedPlanResult | null): BannerContent {
  const expected = { verdict: result.verdict, roi: result.perPotion.roi }
  switch (tab) {
    case 'potion':
      return { ...expected, amount: { kind: 'profit', profit: result.perPotion.profit, unit: '개' } }
    case 'batch':
      return { ...expected, amount: { kind: 'profit', profit: result.batch.profit, unit: `${POTIONS_PER_BATCH}개` } }
    case 'seeds': {
      if (!plan) return { ...expected, amount: { kind: 'message', text: '씨앗 개수를 입력하세요' } }
      if (plan.batches === 0) return { ...expected, amount: { kind: 'message', text: '씨앗이 부족해서 제작 불가' } }
      const { profit, totalCost } = plan.totals
      return {
        verdict: judgeVerdict(profit, totalCost),
        roi: (profit / totalCost) * 100,
        amount: { kind: 'profit', profit, unit: `재획비 ${formatWithCommas(plan.potions)}개` },
      }
    }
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
      <VerdictBanner {...bannerContent(tab, result, plan)} />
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
