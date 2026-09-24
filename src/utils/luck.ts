import { calculateOilOutcome, type CraftingInputs, type OilOutcome } from './calculations'

export interface BinomialDistribution {
  /** probs[i] = P(X = start + i). 확률이 사실상 0인 양쪽 꼬리는 잘라낸다 */
  start: number
  probs: number[]
}

/** 최빈값 대비 이보다 작은 확률은 잘라낸다 (합계에 주는 영향이 double 정밀도 이하) */
const TAIL_CUTOFF = 1e-16

/**
 * 이항분포 B(n, p)의 확률질량함수.
 * n이 커도 넘치지 않도록 최빈값을 1로 두고 P(k±1)/P(k) 비율을 곱해가며 바깥으로 펼친 뒤 정규화한다.
 */
export function binomialDistribution(n: number, p: number): BinomialDistribution {
  if (n <= 0 || p <= 0) return { start: 0, probs: [1] }
  if (p >= 1) return { start: n, probs: [1] }

  const mode = Math.min(n, Math.floor((n + 1) * p))
  const odds = p / (1 - p)

  const right = [1]
  for (let k = mode, v = 1; k < n; k++) {
    v *= ((n - k) / (k + 1)) * odds
    if (v < TAIL_CUTOFF) break
    right.push(v)
  }

  const left: number[] = []
  for (let k = mode, v = 1; k > 0; k--) {
    v *= k / ((n - k + 1) * odds)
    if (v < TAIL_CUTOFF) break
    left.push(v)
  }

  const relative = [...left.reverse(), ...right]
  const total = relative.reduce((sum, v) => sum + v, 0)
  return { start: mode - left.length, probs: relative.map((v) => v / total) }
}

/** 누적확률이 q 이상이 되는 가장 작은 값 */
export function quantile(dist: BinomialDistribution, q: number): number {
  let cumulative = 0
  for (let i = 0; i < dist.probs.length; i++) {
    cumulative += dist.probs[i]
    if (cumulative >= q - 1e-12) return dist.start + i
  }
  return dist.start + dist.probs.length - 1
}

export const LUCK_LEVELS = [
  { key: 'top1', label: '상위 1%', q: 0.99 },
  { key: 'top10', label: '상위 10%', q: 0.9 },
  { key: 'median', label: '중간', q: 0.5 },
  { key: 'bottom10', label: '하위 10%', q: 0.1 },
  { key: 'bottom1', label: '하위 1%', q: 0.01 },
] as const

export interface LuckRow {
  key: (typeof LUCK_LEVELS)[number]['key']
  label: string
  outcome: OilOutcome
}

export interface LuckAnalysis {
  attempts: number
  successRate: number
  dist: BinomialDistribution
  mean: number
  sd: number
  rows: LuckRow[]
  /** 그래프에 그릴 범위 (하위 0.1% ~ 상위 0.1%) */
  chartFrom: number
  chartTo: number
  /** 순이익이 0 이상이 되는 최소 오일 개수. 전부 성공해도 손해면 null */
  breakEvenOils: number | null
  profitProbability: number
  /** log10(전부 성공할 확률) — 너무 작아서 확률 그대로는 0으로 뭉개지므로 로그로 들고 있는다 */
  allSuccessLog10: number
  outcomeFor: (oils: number) => OilOutcome
}

/** 이 이상이면 분포 계산을 생략한다 (시도 1천만 회 ≈ 씨앗 6천만 개) */
export const MAX_LUCK_ATTEMPTS = 10_000_000

export function analyzeLuck(attempts: number, successRate: number, inputs: CraftingInputs): LuckAnalysis {
  const dist = binomialDistribution(attempts, successRate)
  const outcomeFor = (oils: number) =>
    calculateOilOutcome(oils, attempts, inputs.seedPrice, inputs.crystalPrice, inputs.potionPrice)

  let profitProbability = 0
  dist.probs.forEach((prob, i) => {
    if (outcomeFor(dist.start + i).profit >= 0) profitProbability += prob
  })

  let breakEvenOils: number | null = null
  for (let oils = 0; oils <= attempts; oils += 1) {
    if (outcomeFor(oils).profit >= 0) {
      breakEvenOils = oils
      break
    }
    // 재획비는 오일 5개 단위로만 늘어나므로 다음 배치 경계로 건너뛴다
    oils = Math.floor(oils / 5) * 5 + 4
  }

  return {
    attempts,
    successRate,
    dist,
    mean: attempts * successRate,
    sd: Math.sqrt(attempts * successRate * (1 - successRate)),
    rows: LUCK_LEVELS.map(({ key, label, q }) => ({ key, label, outcome: outcomeFor(quantile(dist, q)) })),
    chartFrom: quantile(dist, 0.001),
    chartTo: quantile(dist, 0.999),
    breakEvenOils,
    profitProbability,
    allSuccessLog10: attempts * Math.log10(successRate),
    outcomeFor,
  }
}
