import oilIcon from '../assets/items/쥬니퍼베리씨앗오일.png'
import potionIcon from '../assets/items/소재비.png'
import seedIcon from '../assets/items/쥬니퍼베리씨앗.png'
import { OILS_PER_POTION_BATCH, SEEDS_PER_OIL_ATTEMPT } from '../constants/crafting'
import type { SeedPlanResult } from '../utils/calculations'
import { formatWithCommas } from '../utils/mesosFormatter'
import { BreakdownRows } from './BreakdownRows'
import { CountInput } from './CountInput'
import { StatRow } from './StatRow'

interface FlowStepProps {
  icon: string
  label: string
  value: string
  caption: string
}

function FlowStep({ icon, label, value, caption }: FlowStepProps) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-1 rounded-xl border-2 border-maple-brown/20 bg-white/70 py-2 pl-1.5 pr-1 sm:gap-1.5 sm:pl-2 sm:pr-1.5">
      <img src={icon} alt="" className="h-6 w-6 shrink-0 object-contain sm:h-8 sm:w-8" />
      <div className="flex min-w-0 flex-1 flex-col items-center text-center">
        <span className="font-body text-[11px] text-maple-brown/60">{label}</span>
        <span className="font-display text-lg leading-tight text-maple-brown sm:text-xl">
          {value}
          <span className="ml-0.5 font-body text-xs text-maple-brown/60">개</span>
        </span>
        <span className="whitespace-nowrap font-body text-[11px] text-maple-brown/50">{caption}</span>
      </div>
    </div>
  )
}

function Arrow() {
  return (
    <span aria-hidden="true" className="shrink-0 font-body text-sm text-maple-brown/40">
      →
    </span>
  )
}

function leftoverText(plan: SeedPlanResult): string {
  const parts: string[] = []
  if (plan.seedsLeft > 0) parts.push(`씨앗 ${formatWithCommas(plan.seedsLeft)}개`)
  if (plan.oilsLeft > 0) parts.push(`오일 ${formatWithCommas(plan.oilsLeft)}개`)
  return parts.join(' · ')
}

function shortageNotice(plan: SeedPlanResult): string {
  if (plan.oilAttempts === 0) {
    return `씨앗이 ${SEEDS_PER_OIL_ATTEMPT}개 이상 있어야 오일을 만들 수 있어요.`
  }
  return `예상 오일이 ${OILS_PER_POTION_BATCH}개 이상 모여야 소재비를 만들 수 있어요. (지금 ${formatWithCommas(plan.expectedOils)}개)`
}

interface SeedPlanViewProps {
  plan: SeedPlanResult | null
  oilSuccessRate: number
  seedCount: number | null
  onSeedCountChange: (value: number | null) => void
}

export function SeedPlanView({ plan, oilSuccessRate, seedCount, onSeedCountChange }: SeedPlanViewProps) {
  const ratePercent = Math.round(oilSuccessRate * 100)
  const leftover = plan ? leftoverText(plan) : ''

  return (
    <div className="flex flex-col gap-3">
      <CountInput label="보유 씨앗" unit="개" value={seedCount} onChange={onSeedCountChange} placeholder="예: 300" />

      {plan && (
        <>
          <div className="flex items-center gap-1.5">
            <FlowStep
              icon={seedIcon}
              label="씨앗"
              value={formatWithCommas(plan.seeds)}
              caption={`${formatWithCommas(plan.oilAttempts)}회 시도`}
            />
            <Arrow />
            <FlowStep
              icon={oilIcon}
              label="예상 오일"
              value={formatWithCommas(plan.expectedOils)}
              caption={`성공률 ${ratePercent}%`}
            />
            <Arrow />
            <FlowStep
              icon={potionIcon}
              label="소재비"
              value={formatWithCommas(plan.potions)}
              caption={`${formatWithCommas(plan.batches)}회 제작`}
            />
          </div>

          <div>
            {plan.batches > 0 && (
              <StatRow
                label="필요한 재료"
                value={`최상급 결정 ${formatWithCommas(plan.crystalsNeeded)}개 · 현자의 돌 ${formatWithCommas(plan.stonesNeeded)}개`}
              />
            )}
            {leftover && <StatRow label="남는 재료" value={leftover} />}
            {plan.batches > 0 ? (
              <BreakdownRows data={plan.totals} />
            ) : (
              <p className="mt-2 rounded-xl bg-maple-brown/10 px-3 py-2 font-body text-sm text-maple-brown/80">
                {shortageNotice(plan)}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
