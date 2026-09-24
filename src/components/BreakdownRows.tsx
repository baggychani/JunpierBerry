import { AUCTION_FEE_RATE } from '../constants/crafting'
import type { BatchResult } from '../utils/calculations'
import { formatSigned, formatWithCommas } from '../utils/mesosFormatter'
import { StatRow } from './StatRow'

const FEE_PERCENT = Math.round(AUCTION_FEE_RATE * 100)

const meso = (value: number) => `${formatWithCommas(value)} 메소`

/** 어떤 수량(개당/6개/내 씨앗 기준)이든 같은 형태로 원가 → 매출 → 이익을 보여준다 */
export function BreakdownRows({ data }: { data: BatchResult }) {
  const fee = data.grossRevenue - data.netRevenue

  return (
    <div>
      <StatRow label="기대 원가" value={meso(data.totalCost)} emphasis />
      <StatRow label="ㄴ 씨앗" value={meso(data.seedCost)} />
      <StatRow label="ㄴ 최상급 아이템 결정" value={meso(data.crystalCost)} />
      <StatRow label="ㄴ 현자의 돌" value={meso(data.stoneCost)} />
      <StatRow label="경매장 판매가" value={meso(data.grossRevenue)} />
      <StatRow
        label={`경매장 수수료 (${FEE_PERCENT}%)`}
        value={fee > 0 ? `-${meso(fee)}` : meso(fee)}
      />
      <StatRow label="세후 실수령액" value={meso(data.netRevenue)} emphasis />
      <StatRow
        label="기대이익"
        value={`${formatSigned(data.profit)} 메소`}
        emphasis
        tone={data.profit >= 0 ? 'good' : 'bad'}
      />
    </div>
  )
}
