import type { CraftingInputs, FullCalculationResult } from '../utils/calculations'
import { formatMesos, formatWithCommas } from '../utils/mesosFormatter'
import shinchangsub from '../assets/shinchangsub.png'

/** 이 ROI(%) 이상으로 이득일 때만 배너에 신창섭을 연하게 띄운다 */
const SHINCHANGSUB_ROI_THRESHOLD = 10

interface ResultPanelProps {
  inputs: CraftingInputs
  result: FullCalculationResult
  oilSuccessRate: number
}

const VERDICT_TEXT: Record<FullCalculationResult['verdict'], string> = {
  profit: '제작 이득',
  loss: '제작 손해',
  breakeven: '거의 손익분기',
}

const VERDICT_STYLE: Record<FullCalculationResult['verdict'], string> = {
  profit: 'verdict-banner verdict-profit text-white',
  loss: 'verdict-banner verdict-loss text-white',
  breakeven: 'verdict-banner verdict-breakeven text-maple-brown',
}

function signed(value: number): string {
  return value >= 0 ? `+${formatWithCommas(value)}` : formatWithCommas(value)
}

function StatRow({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div className="flex items-baseline justify-between border-b border-maple-brown/10 py-2 last:border-none">
      <span className="font-body text-sm text-maple-brown/70">{label}</span>
      <span className={`font-body ${emphasis ? 'text-base font-bold' : 'text-sm'} text-maple-brown`}>{value}</span>
    </div>
  )
}

export function ResultPanel({ inputs, result, oilSuccessRate }: ResultPanelProps) {
  const { perPotion, breakEvenPotionPrice, maxSeedPrice, seedPriceMargin, batch, verdict } = result
  const marginIsGood = seedPriceMargin >= 0
  const isPessimistic = oilSuccessRate < 0.9
  const showShinchangsub = verdict === 'profit' && perPotion.roi >= SHINCHANGSUB_ROI_THRESHOLD

  return (
    <div className="flex flex-col gap-5">
      {/* 최종 판단 배너 */}
      <div
        className={`maple-panel relative flex flex-col items-center gap-1 overflow-hidden px-6 py-5 text-center ${VERDICT_STYLE[verdict]}`}
      >
        {showShinchangsub && (
          <img
            src={shinchangsub}
            alt=""
            aria-hidden="true"
            className="animate-jiggle pointer-events-none absolute inset-y-0 right-0 h-full w-auto object-contain object-right opacity-80 mix-blend-multiply"
          />
        )}
        <div className="relative flex flex-col items-center gap-1">
          <span className="font-display text-2xl tracking-wide">{VERDICT_TEXT[verdict]}</span>
          <span className="font-display text-3xl">
            {signed(Math.round(perPotion.profit))} 메소 / 개
          </span>
          <span className="font-body text-sm opacity-90">
            기대수익률 {perPotion.roi >= 0 ? '+' : ''}
            {perPotion.roi.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* 핵심 3숫자 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="maple-panel flex flex-col items-center gap-1 px-4 py-4 text-center">
          <span className="font-body text-xs text-maple-brown/60">개당 기대이익</span>
          <span className={`font-display text-2xl ${perPotion.profit >= 0 ? 'text-maple-leaf' : 'text-red-600'}`}>
            {formatMesos(perPotion.profit)}
          </span>
          <span className="font-body text-[11px] text-maple-brown/50">{signed(Math.round(perPotion.profit))} 메소</span>
        </div>

        <div className="maple-panel flex flex-col items-center gap-1 px-4 py-4 text-center">
          <span className="font-body text-xs text-maple-brown/60">씨앗 최대 매입가</span>
          <span className="font-display text-2xl text-maple-orange">{formatMesos(maxSeedPrice)}</span>
          <span className={`font-body text-[11px] ${marginIsGood ? 'text-maple-leaf' : 'text-red-600'}`}>
            현재가 대비 {marginIsGood ? '' : '초과 '}
            {formatMesos(Math.abs(seedPriceMargin))} {marginIsGood ? '여유' : '초과'}
          </span>
        </div>

        <div className="maple-panel flex flex-col items-center gap-1 px-4 py-4 text-center">
          <span className="font-body text-xs text-maple-brown/60">재획비 손익분기점</span>
          <span className="font-display text-2xl text-maple-brown">{formatMesos(breakEvenPotionPrice)}</span>
          <span className="font-body text-[11px] text-maple-brown/50">
            현재가 {formatMesos(inputs.potionPrice)}
          </span>
        </div>
      </div>

      {/* 상세 내역 */}
      <div className="maple-panel px-5 py-4">
        <h3 className="mb-2 font-display text-lg text-maple-brown">상세 내역 (개당)</h3>
        <StatRow label="재획비 개당 기대원가" value={`${formatWithCommas(perPotion.cost.totalCost)} 메소`} emphasis />
        <StatRow label="ㄴ 씨앗 원가" value={`${formatWithCommas(perPotion.cost.seedCost)} 메소`} />
        <StatRow label="ㄴ 최상급 아이템 결정 원가" value={`${formatWithCommas(perPotion.cost.crystalCost)} 메소`} />
        <StatRow label="ㄴ 현자의 돌 원가" value={`${formatWithCommas(perPotion.cost.stoneCost)} 메소`} />
        <StatRow label="경매장 판매가격" value={`${formatWithCommas(inputs.potionPrice)} 메소`} />
        <StatRow label="경매장 수수료 (5%)" value={`-${formatWithCommas(perPotion.auctionFee)} 메소`} />
        <StatRow label="세후 실수령액" value={`${formatWithCommas(perPotion.netSalePrice)} 메소`} emphasis />
      </div>

      {/* 6개 제작 기준 */}
      <div className="maple-panel px-5 py-4">
        <h3 className="mb-2 font-display text-lg text-maple-brown">재획비 6개 제작 기준</h3>
        <StatRow label="기대 제작원가" value={`${formatWithCommas(batch.totalCost)} 메소`} />
        <StatRow label="세후 매출" value={`${formatWithCommas(batch.netRevenue)} 메소`} />
        <StatRow
          label="기대이익"
          value={`${signed(Math.round(batch.profit))} 메소`}
          emphasis
        />
      </div>

      <p className="pb-2 text-center font-body text-[11px] text-maple-brown/50">
        오일 제작 성공률 {Math.round(oilSuccessRate * 100)}%
        {isPessimistic ? ' (억까 시뮬레이션, 실제는 90%)' : ''} · 경매장 수수료 5% · 현자의 돌 10,000메소 고정 반영
      </p>
    </div>
  )
}
