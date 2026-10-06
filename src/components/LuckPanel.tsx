import oilIcon from '../assets/items/쥬니퍼베리씨앗오일.png'
import type { SeedPlanResult } from '../utils/calculations'
import type { LuckAnalysis } from '../utils/luck'
import { formatMesos, formatProbability, formatProbabilitySentence, formatWithCommas, scientificParts } from '../utils/mesosFormatter'
import { OilDistributionChart } from './OilDistributionChart'

function TinyProbability({ log10 }: { log10: number }) {
  const { mantissa, exponent } = scientificParts(log10)
  return (
    <span className="whitespace-nowrap">
      {mantissa}×10<sup className="text-[0.8em]">{exponent}</sup>
    </span>
  )
}

const signedMesos = (value: number) => `${Math.round(value) > 0 ? '+' : ''}${formatMesos(value)}`

interface LuckPanelProps {
  /** 내 씨앗 탭이 아니면 제목 줄만 남겨 자리를 유지한다 */
  expanded: boolean
  plan: SeedPlanResult | null
  oilSuccessRate: number
  /** 시도 횟수가 너무 많아 분포 계산을 생략했으면 null */
  luck: LuckAnalysis | null
}

export function LuckPanel({ expanded, plan, oilSuccessRate, luck }: LuckPanelProps) {
  const title = (
    <h3 className="flex items-center gap-2 font-display text-lg text-maple-brown">
      <img src={oilIcon} alt="" className="h-[1.15em] w-[1.15em] shrink-0 object-contain" />
      오일 운빨 분포
    </h3>
  )

  if (!expanded || !plan) {
    return (
      <section className="maple-panel px-5 py-4" aria-label="오일 운빨 분포">
        {title}
      </section>
    )
  }

  const attempts = plan.oilAttempts
  const allSuccessIsRare = luck !== null && luck.allSuccessLog10 <= -4
  const ratePercent = Math.round(oilSuccessRate * 100)

  return (
    <section className="maple-panel flex flex-col gap-4 px-5 py-4" aria-label="오일 운빨 분포">
      <div>
        {title}
        <p className="font-body text-xs text-maple-brown/60">
          씨앗 {formatWithCommas(plan.seeds)}개 → 오일 {formatWithCommas(attempts)}회 시도 · 성공률 {ratePercent}%
        </p>
      </div>

      {!luck ? (
        <p className="rounded-xl bg-maple-brown/10 px-3 py-2 font-body text-sm text-maple-brown/80">
          시도 횟수가 너무 많아서 분포 계산은 생략했어요.
        </p>
      ) : (
        <>
          <div className="flex flex-col items-center rounded-xl border-2 border-maple-brown/20 bg-white/70 px-3 py-3 text-center">
            <span className="font-body text-xs text-maple-brown/60">이득 볼 확률</span>
            <span
              className={`font-display text-4xl ${
                luck.profitProbability >= 0.9
                  ? 'text-maple-leaf'
                  : luck.profitProbability >= 0.5
                    ? 'text-maple-orange'
                    : 'text-red-600'
              }`}
            >
              {formatProbability(luck.profitProbability)}
            </span>
            <span className="font-body text-[11px] text-maple-brown/60">
              {luck.breakEvenOils === null
                ? '전부 성공해도 손해'
                : luck.breakEvenOils === 0
                  ? '오일이 몇 개가 나와도 이득'
                  : `오일 ${formatWithCommas(luck.breakEvenOils)}개 이상이면 이득`}
              {' · '}정배 {luck.mean.toLocaleString('en-US', { maximumFractionDigits: 1 })}개 (±
              {luck.sd.toLocaleString('en-US', { maximumFractionDigits: 1 })})
            </span>
          </div>

          <OilDistributionChart luck={luck} />

          <div>
            <table className="w-full border-collapse font-body text-sm text-maple-brown">
              <thead>
                <tr className="border-b border-maple-brown/20 text-[11px] text-maple-brown/60">
                  <th scope="col" className="py-1 text-left font-medium">운</th>
                  <th scope="col" className="py-1 text-right font-medium">오일</th>
                  <th scope="col" className="py-1 text-right font-medium">소재비</th>
                  <th scope="col" className="py-1 text-right font-medium">순이익</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {luck.rows.map(({ key, label, outcome }) => (
                  <tr key={key} className={`border-b border-maple-brown/10 last:border-none ${key === 'median' ? 'font-bold' : ''}`}>
                    <th scope="row" className="py-1.5 text-left font-medium text-maple-brown/80">
                      {label}
                    </th>
                    <td className="py-1.5 text-right">{formatWithCommas(outcome.oils)}개</td>
                    <td className="py-1.5 text-right">{formatWithCommas(outcome.potions)}개</td>
                    <td className={`py-1.5 text-right ${outcome.profit < 0 ? 'text-red-600' : 'text-maple-leaf'}`}>
                      {signedMesos(outcome.profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="font-body text-[11px] text-maple-brown/55">
            {allSuccessIsRare ? (
              <>
                최대는 전부 성공한 {formatWithCommas(attempts)}개지만, 확률이 약{' '}
                <TinyProbability log10={luck.allSuccessLog10} />라 사실상 불가능해요.
              </>
            ) : (
              `전부 성공해서 ${formatWithCommas(attempts)}개가 나올 확률은 ${formatProbabilitySentence(10 ** luck.allSuccessLog10)}.`
            )}
          </p>
        </>
      )}
    </section>
  )
}
