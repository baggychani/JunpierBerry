import type { ReactNode } from 'react'
import seedIcon from '../assets/items/쥬니퍼베리씨앗 Item.Etc.0402.img.04022019.info.icon.png'
import crystalIcon from '../assets/items/최상결 Item.Etc.0402.img.04021016.info.icon.png'
import stoneIcon from '../assets/items/현자의돌 Item.Etc.0402.img.04021021.info.icon.png'
import { AUCTION_FEE_RATE } from '../constants/crafting'
import type { BatchResult } from '../utils/calculations'
import { formatSigned, formatWithCommas } from '../utils/mesosFormatter'
import { StatRow } from './StatRow'

/** ㄴ 뒤, 이름 앞에 아이콘. 아이콘은 글줄 밖으로 빼서 행 높이를 늘리지 않는다. */
function itemLabel(icon: string, name: string): ReactNode {
  return (
    <>
      {'ㄴ '}
      <span className="relative inline-block pl-8">
        <img
          src={icon}
          alt=""
          className="pointer-events-none absolute left-0 top-1/2 h-5 w-5 -translate-y-1/2 object-contain"
        />
        {name}
      </span>
    </>
  )
}

const FEE_PERCENT = Math.round(AUCTION_FEE_RATE * 100)

const meso = (value: number) => `${formatWithCommas(value)} 메소`

/** 어떤 수량(개당/6개/내 씨앗 기준)이든 같은 형태로 원가 → 매출 → 이익을 보여준다 */
export function BreakdownRows({ data }: { data: BatchResult }) {
  const fee = data.grossRevenue - data.netRevenue

  return (
    <div>
      <StatRow label="기대 원가" value={meso(data.totalCost)} emphasis />
      <StatRow label={itemLabel(seedIcon, '쥬니퍼베리 씨앗')} value={meso(data.seedCost)} />
      <StatRow label={itemLabel(crystalIcon, '최상급 아이템 결정')} value={meso(data.crystalCost)} />
      <StatRow label={itemLabel(stoneIcon, '현자의 돌')} value={meso(data.stoneCost)} />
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
