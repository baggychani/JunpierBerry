import shinchangsub from '../assets/shinchangsub.png'
import type { Verdict } from '../utils/calculations'
import { formatSigned, formatSignedPercent } from '../utils/mesosFormatter'

/** 이 ROI(%) 이상으로 이득일 때만 배너에 신창섭을 연하게 띄운다 */
const SHINCHANGSUB_ROI_THRESHOLD = 10

const VERDICT_TEXT: Record<Verdict, string> = {
  profit: '제작 이득',
  loss: '제작 손해',
  breakeven: '거의 손익분기',
}

const VERDICT_STYLE: Record<Verdict, string> = {
  profit: 'verdict-banner verdict-profit text-white',
  loss: 'verdict-banner verdict-loss text-white',
  breakeven: 'verdict-banner verdict-breakeven text-maple-brown',
}

export type BannerAmount =
  | { kind: 'profit'; profit: number; /** 기대이익의 기준 수량 ("개", "6개", "재획비 12개") */ unit: string }
  | { kind: 'message'; text: string }

interface VerdictBannerProps {
  verdict: Verdict
  roi: number
  amount: BannerAmount
}

export function VerdictBanner({ verdict, roi, amount }: VerdictBannerProps) {
  const showShinchangsub = verdict === 'profit' && roi >= SHINCHANGSUB_ROI_THRESHOLD

  return (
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
        {amount.kind === 'message' ? (
          <span className="font-display text-2xl">{amount.text}</span>
        ) : (
          <span className="flex flex-wrap items-baseline justify-center gap-x-2 font-display">
            <span className="text-3xl">{formatSigned(amount.profit)} 메소</span>
            <span className="text-xl">/ {amount.unit}</span>
          </span>
        )}
        <span className="font-body text-sm opacity-90">기대수익률 {formatSignedPercent(roi)}</span>
      </div>
    </div>
  )
}
