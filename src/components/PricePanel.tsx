import seedIcon from '../assets/items/쥬니퍼베리씨앗 Item.Etc.0402.img.04022019.info.icon.png'
import crystalIcon from '../assets/items/최상결 Item.Etc.0402.img.04021016.info.icon.png'
import potionIcon from '../assets/items/소재비 Item.Consume.0200.img.02003611.info.icon.png'
import { OIL_CRAFT_SUCCESS_RATE, PESSIMISTIC_OIL_SUCCESS_RATE } from '../constants/crafting'
import { MoneyInput } from './MoneyInput'
import { Switch } from './Switch'

export type PriceKey = 'seedPrice' | 'crystalPrice' | 'potionPrice'

const FIELDS: { key: PriceKey; label: string; icon: string; placeholder: string }[] = [
  { key: 'seedPrice', label: '쥬니퍼베리 씨앗', icon: seedIcon, placeholder: '예: 92' },
  { key: 'crystalPrice', label: '최상급 아이템 결정', icon: crystalIcon, placeholder: '예: 35' },
  { key: 'potionPrice', label: '소형 재물 획득의 비약', icon: potionIcon, placeholder: '예: 580' },
]

const NORMAL_PERCENT = Math.round(OIL_CRAFT_SUCCESS_RATE * 100)
const PESSIMISTIC_PERCENT = Math.round(PESSIMISTIC_OIL_SUCCESS_RATE * 100)

interface PricePanelProps {
  prices: Record<PriceKey, number | null>
  onPriceChange: (key: PriceKey, value: number | null) => void
  pessimisticMode: boolean
  onPessimisticModeChange: (value: boolean) => void
  className?: string
}

export function PricePanel({
  prices,
  onPriceChange,
  pessimisticMode,
  onPessimisticModeChange,
  className = '',
}: PricePanelProps) {
  return (
    <section className={`maple-panel flex flex-col gap-4 px-5 py-5 ${className}`}>
      <h2 className="font-display text-lg text-maple-brown">현재 시세 입력</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
        {FIELDS.map(({ key, label, icon, placeholder }) => (
          <MoneyInput
            key={key}
            label={label}
            icon={icon}
            value={prices[key]}
            onChange={(value) => onPriceChange(key, value)}
            placeholder={placeholder}
          />
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-maple-brown/20 bg-white/70 px-4 py-3">
        <div>
          <p className="font-body text-sm font-medium text-maple-brown">억까 시뮬레이션</p>
          <p className="font-body text-xs text-maple-brown/60">
            오일 성공률 {NORMAL_PERCENT}% → {PESSIMISTIC_PERCENT}%
          </p>
        </div>
        <Switch checked={pessimisticMode} onChange={onPessimisticModeChange} label="억까 시뮬레이션" />
      </div>
    </section>
  )
}
