import type { CraftingInputs, FullCalculationResult } from '../utils/calculations'
import { formatMesos, formatSigned } from '../utils/mesosFormatter'

interface KeyStatsProps {
  inputs: CraftingInputs
  result: FullCalculationResult
}

export function KeyStats({ inputs, result }: KeyStatsProps) {
  const { perPotion, breakEvenPotionPrice, maxSeedPrice, seedPriceMargin } = result
  const marginIsGood = seedPriceMargin >= 0
  // 재획비가 결정+현자의 돌 값보다도 싸면 씨앗을 공짜로 받아도 손해라 매입가가 음수가 된다
  const seedBuyable = maxSeedPrice > 0

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="maple-panel flex flex-col items-center gap-1 px-4 py-4 text-center">
        <span className="font-body text-xs text-maple-brown/60">개당 기대이익</span>
        <span className={`font-display text-2xl ${perPotion.profit >= 0 ? 'text-maple-leaf' : 'text-red-600'}`}>
          {formatMesos(perPotion.profit)}
        </span>
        <span className="font-body text-[11px] text-maple-brown/50">{formatSigned(perPotion.profit)} 메소</span>
      </div>

      <div className="maple-panel flex flex-col items-center gap-1 px-4 py-4 text-center">
        <span className="font-body text-xs text-maple-brown/60">씨앗 최대 매입가</span>
        {seedBuyable ? (
          <>
            <span className="font-display text-2xl text-maple-orange">{formatMesos(maxSeedPrice)}</span>
            <span className={`font-body text-[11px] ${marginIsGood ? 'text-maple-leaf' : 'text-red-600'}`}>
              현재가 대비 {formatMesos(Math.abs(seedPriceMargin))} {marginIsGood ? '여유' : '초과'}
            </span>
          </>
        ) : (
          <>
            <span className="font-display text-2xl text-red-600">매입 불가</span>
            <span className="font-body text-[11px] text-red-600">씨앗이 공짜여도 손해</span>
          </>
        )}
      </div>

      <div className="maple-panel flex flex-col items-center gap-1 px-4 py-4 text-center">
        <span className="font-body text-xs text-maple-brown/60">재획비 손익분기점</span>
        <span className="font-display text-2xl text-maple-brown">{formatMesos(breakEvenPotionPrice)}</span>
        <span className="font-body text-[11px] text-maple-brown/50">현재가 {formatMesos(inputs.potionPrice)}</span>
      </div>
    </div>
  )
}
