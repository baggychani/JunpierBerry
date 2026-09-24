import { useMemo, useState } from 'react'
import { useElementWidth } from '../hooks/useElementWidth'
import type { LuckAnalysis } from '../utils/luck'
import { formatMesos, formatProbability, formatWithCommas } from '../utils/mesosFormatter'

// 크림색 패널 위에서 색각이상 구분(ΔE 10.4)을 통과한 조합. 손해는 상태색(빨강)이라 라벨/선과 함께 쓴다
const PROFIT_COLOR = '#e07b00'
const LOSS_COLOR = '#dc2626'
const INK = '#5a3921'

const MAX_BARS = 60
const LABEL_H = 38
/** 라벨 두 줄의 글자 기준선 (위쪽 줄은 손익분기 라벨이 정배와 겹칠 때만 쓴다) */
const LABEL_BASELINES = [14, 30] as const
const PLOT_H = 120
const AXIS_H = 20
const HEIGHT = LABEL_H + PLOT_H + AXIS_H
const BASELINE = LABEL_H + PLOT_H
const LABEL_ROW_GAP = 76

interface Bin {
  start: number
  end: number
  prob: number
  /** P(X >= start) */
  atLeast: number
  loss: boolean
}

function niceStep(span: number, maxTicks: number): number {
  const raw = span / maxTicks
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(raw, 1)))
  for (const factor of [1, 2, 5, 10]) {
    if (factor * magnitude >= raw) return factor * magnitude
  }
  return 10 * magnitude
}

const signedMesos = (value: number) => `${Math.round(value) > 0 ? '+' : ''}${formatMesos(value)}`

type Anchor = 'start' | 'middle' | 'end'

interface TopLabel {
  x: number
  text: string
  color: string
  row: 0 | 1
  anchor?: Anchor
}

function anchorFor(x: number, width: number): Anchor {
  if (x < 40) return 'start'
  if (x > width - 40) return 'end'
  return 'middle'
}

export function OilDistributionChart({ luck }: { luck: LuckAnalysis }) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>()
  const [hovered, setHovered] = useState<number | null>(null)

  const { bins, binSize } = useMemo(() => {
    const { dist, chartFrom, chartTo, outcomeFor } = luck
    const probAt = (oils: number) => dist.probs[oils - dist.start] ?? 0
    const size = Math.ceil((chartTo - chartFrom + 1) / MAX_BARS)

    let atLeast = 0
    for (let oils = chartFrom; oils < dist.start + dist.probs.length; oils++) atLeast += probAt(oils)

    const result: Bin[] = []
    for (let start = chartFrom; start <= chartTo; start += size) {
      const end = Math.min(start + size - 1, chartTo)
      let prob = 0
      for (let oils = start; oils <= end; oils++) prob += probAt(oils)
      // 구간 안의 가장 좋은 결과(end)도 손해일 때만 손해 막대로 칠한다
      result.push({ start, end, prob, atLeast, loss: outcomeFor(end).profit < 0 })
      atLeast -= prob
    }
    return { bins: result, binSize: size }
  }, [luck])

  const slot = width / bins.length
  const barWidth = Math.max(1, Math.min(24, slot - 2))
  const maxProb = Math.max(...bins.map((b) => b.prob))
  const xOfOils = (oils: number) => ((oils - luck.chartFrom) / binSize) * slot
  const indexOf = (oils: number) => Math.floor((oils - luck.chartFrom) / binSize)

  const bandLeft = indexOf(luck.rows.find((r) => r.key === 'bottom10')!.outcome.oils) * slot
  const bandRight = (indexOf(luck.rows.find((r) => r.key === 'top10')!.outcome.oils) + 1) * slot

  const meanX = xOfOils(luck.mean + 0.5)
  const breakEven = luck.breakEvenOils
  const showBreakEven = breakEven !== null && breakEven > luck.chartFrom && breakEven <= luck.chartTo
  const breakEvenX = showBreakEven ? xOfOils(breakEven) : 0

  const labelsClose = showBreakEven && Math.abs(breakEvenX - meanX) < LABEL_ROW_GAP
  const labels: TopLabel[] = [
    {
      x: meanX,
      text: `정배 ${luck.mean.toLocaleString('en-US', { maximumFractionDigits: 1 })}개`,
      color: INK,
      row: 1,
      // 손익분기선이 바로 옆을 지나가면 정배 글자를 선 반대쪽으로 비켜서 선이 글자를 가로지르지 않게 한다
      anchor: labelsClose ? (meanX >= breakEvenX ? 'start' : 'end') : undefined,
    },
  ]
  if (showBreakEven) {
    labels.push({
      x: breakEvenX,
      text: `손익분기 ${formatWithCommas(breakEven)}개`,
      color: LOSS_COLOR,
      row: labelsClose ? 0 : 1,
    })
  }

  const tickStep = Math.max(binSize, niceStep(luck.chartTo - luck.chartFrom, width < 300 ? 4 : 6))
  const ticks: number[] = []
  for (let t = Math.ceil(luck.chartFrom / tickStep) * tickStep; t <= luck.chartTo; t += tickStep) ticks.push(t)

  const active = bins[hovered ?? indexOf(luck.rows.find((r) => r.key === 'median')!.outcome.oils)]
  const activeFrom = luck.outcomeFor(active.start)
  const activeTo = luck.outcomeFor(active.end)
  const range = (a: string, b: string) => (a === b ? a : `${a}~${b}`)

  const hasLoss = bins.some((b) => b.loss)
  const hasProfit = bins.some((b) => !b.loss)

  return (
    <div className="flex flex-col gap-2">
      <p className="min-h-[2.5rem] rounded-xl bg-white/70 px-3 py-1.5 font-body text-xs leading-relaxed text-maple-brown">
        <span className="font-bold">
          오일 {range(formatWithCommas(active.start), formatWithCommas(active.end))}개
        </span>{' '}
        · 확률 {formatProbability(active.prob)} · 이 이상 나올 확률 {formatProbability(active.atLeast)}
        <br />
        재획비 {range(formatWithCommas(activeFrom.potions), formatWithCommas(activeTo.potions))}개 · 순이익{' '}
        <span className={activeTo.profit < 0 ? 'text-red-600' : 'text-maple-leaf'}>
          {range(signedMesos(activeFrom.profit), signedMesos(activeTo.profit))}
        </span>
      </p>

      <div ref={containerRef} className="w-full">
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`오일 개수 확률분포. 정배 ${luck.mean.toFixed(1)}개${
              breakEven !== null ? `, 손익분기 ${breakEven}개` : ''
            }, 이득 볼 확률 ${formatProbability(luck.profitProbability)}`}
            onPointerLeave={() => setHovered(null)}
            className="block touch-pan-y select-none"
          >
            <rect x={bandLeft} y={LABEL_H} width={bandRight - bandLeft} height={PLOT_H} rx={6} fill={INK} opacity={0.07} />

            {bins.map((bin, i) => {
              const h = Math.max(bin.prob > 0 ? 1 : 0, (bin.prob / maxProb) * (PLOT_H - 6))
              const x = i * slot + (slot - barWidth) / 2
              const r = Math.min(3, barWidth / 2, h)
              const y = BASELINE - h
              const dimmed = hovered !== null && hovered !== i
              return (
                <path
                  key={bin.start}
                  d={`M${x},${BASELINE} V${y + r} Q${x},${y} ${x + r},${y} H${x + barWidth - r} Q${x + barWidth},${y} ${
                    x + barWidth
                  },${y + r} V${BASELINE} Z`}
                  fill={bin.loss ? LOSS_COLOR : PROFIT_COLOR}
                  opacity={dimmed ? 0.45 : 1}
                />
              )
            })}

            <line x1={0} x2={width} y1={BASELINE + 0.5} y2={BASELINE + 0.5} stroke={INK} strokeOpacity={0.25} />

            <line x1={meanX} x2={meanX} y1={LABEL_H - 4} y2={BASELINE} stroke={INK} strokeOpacity={0.55} strokeWidth={1} />
            {showBreakEven && (
              <line
                x1={breakEvenX}
                x2={breakEvenX}
                y1={labels[1].row === 0 ? LABEL_BASELINES[0] + 4 : LABEL_H - 4}
                y2={BASELINE}
                stroke={LOSS_COLOR}
                strokeWidth={2}
              />
            )}

            {labels.map((label) => {
              const anchor = label.anchor ?? anchorFor(label.x, width)
              // 비켜 세운 라벨은 선에서 4px 띄운다
              const nudge = label.anchor === 'start' ? 4 : label.anchor === 'end' ? -4 : 0
              return (
              <text
                key={label.text}
                x={Math.min(Math.max(label.x + nudge, 2), width - 2)}
                y={LABEL_BASELINES[label.row]}
                textAnchor={anchor}
                fill={label.color}
                fontSize={11}
                fontWeight={700}
                className="font-body"
              >
                {label.text}
              </text>
              )
            })}

            {ticks.map((t) => (
              <text
                key={t}
                x={Math.min(Math.max(xOfOils(t + 0.5), 12), width - 12)}
                y={BASELINE + 14}
                textAnchor="middle"
                fill={INK}
                fillOpacity={0.6}
                fontSize={10}
                className="font-body tabular-nums"
              >
                {formatWithCommas(t)}
              </text>
            ))}

            {bins.map((bin, i) => (
              <rect
                key={`hit-${bin.start}`}
                x={i * slot}
                y={LABEL_H}
                width={slot}
                height={PLOT_H}
                fill="transparent"
                onPointerEnter={() => setHovered(i)}
                onPointerDown={() => setHovered(i)}
              />
            ))}
          </svg>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-body text-[11px] text-maple-brown/70">
        {hasProfit && (
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: PROFIT_COLOR }} />
            이득
          </span>
        )}
        {hasLoss && (
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: LOSS_COLOR }} />
            손해
          </span>
        )}
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-4 rounded-sm bg-maple-brown/10" />
          가운데 80% (하위 10% ~ 상위 10%)
        </span>
        <span>· 가로축: 오일 개수</span>
      </div>
    </div>
  )
}
