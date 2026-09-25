import { describe, expect, it } from 'vitest'
import { calculateOilProfit, calculateSeedPlan } from './calculations'
import { analyzeLuck, binomialDistribution, findBreakEvenOils, quantile } from './luck'

// 실제 사례: 씨앗 85만 / 결정 25만 / 재획비 548만, 씨앗 1494개 = 오일 시도 249회
const PRICES = { seedPrice: 850_000, crystalPrice: 250_000, potionPrice: 5_480_000 }
const ATTEMPTS = 249

describe('binomialDistribution', () => {
  it('확률 합은 1이고 평균은 np', () => {
    const dist = binomialDistribution(ATTEMPTS, 0.9)
    const total = dist.probs.reduce((a, b) => a + b, 0)
    const mean = dist.probs.reduce((acc, p, i) => acc + p * (dist.start + i), 0)
    expect(total).toBeCloseTo(1, 12)
    expect(mean).toBeCloseTo(224.1, 8)
  })

  it('작은 n도 정확하다 (n=2, p=0.9 → 0.01 / 0.18 / 0.81)', () => {
    const dist = binomialDistribution(2, 0.9)
    expect(dist.start).toBe(0)
    expect(dist.probs[0]).toBeCloseTo(0.01, 12)
    expect(dist.probs[1]).toBeCloseTo(0.18, 12)
    expect(dist.probs[2]).toBeCloseTo(0.81, 12)
  })

  it('시도 0회면 오일 0개가 확률 1', () => {
    expect(binomialDistribution(0, 0.9)).toEqual({ start: 0, probs: [1] })
  })

  it('시도가 아주 많아도(100만 회) 넘치지 않고 합이 1', () => {
    const dist = binomialDistribution(1_000_000, 0.9)
    expect(dist.probs.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10)
    expect(quantile(dist, 0.5)).toBe(900_000)
  })
})

describe('quantile', () => {
  it('파이썬 정확 계산과 일치한다 (249회, 90%)', () => {
    const dist = binomialDistribution(ATTEMPTS, 0.9)
    expect([0.001, 0.01, 0.1, 0.5, 0.9, 0.99, 0.999].map((q) => quantile(dist, q))).toEqual([
      208, 213, 218, 224, 230, 234, 237,
    ])
  })

  it('파이썬 정확 계산과 일치한다 (249회, 85%)', () => {
    const dist = binomialDistribution(ATTEMPTS, 0.85)
    expect([0.01, 0.1, 0.5, 0.9, 0.99].map((q) => quantile(dist, q))).toEqual([198, 204, 212, 219, 224])
  })
})

describe('analyzeLuck', () => {
  it('실제 사례: 손익분기 오일 207개, 이득 볼 확률 약 99.97% (남는 오일은 오일 원가로 이월)', () => {
    const luck = analyzeLuck(ATTEMPTS, 0.9, PRICES)
    expect(luck.breakEvenOils).toBe(207)
    expect(luck.profitProbability).toBeCloseTo(0.999709, 5)
    expect(luck.chartFrom).toBe(208)
    expect(luck.chartTo).toBe(237)
    expect(luck.allSuccessLog10).toBeCloseTo(Math.log10(4.04e-12), 2)
  })

  it('운별 결과는 오일 → 재획비(5개당 6개) → 순이익으로 이어지고 남는 오일은 오일 원가로 이월', () => {
    const luck = analyzeLuck(ATTEMPTS, 0.9, PRICES)
    const median = luck.rows.find((r) => r.key === 'median')!.outcome
    expect(median.oils).toBe(224)
    expect(median.potions).toBe(264)
    // 44회 제작 × (548만×6×0.95 − 결정 2개 − 현자의 돌) − 씨앗 1494개 + 남는 오일 4개 × (85만×6÷0.9)
    const oilCost = (850_000 * 6) / 0.9
    expect(median.profit).toBeCloseTo(44 * (5_480_000 * 6 * 0.95 - 500_000 - 5_000) - 1494 * 850_000 + 4 * oilCost, 2)
    expect(median.profit).toBeCloseTo(104_930_666.67, 1)

    const bottom1 = luck.rows.find((r) => r.key === 'bottom1')!.outcome
    expect(bottom1.oils).toBe(213)
    expect(bottom1.potions).toBe(252)
  })

  it('오일이 딱 기대값만큼 나오면 "내 씨앗" 탭 손익과 일치한다 (씨앗 1494개 = 시도 249회, 기대 오일 224.1개)', () => {
    const plan = calculateSeedPlan(1494, PRICES.seedPrice, PRICES.crystalPrice, PRICES.potionPrice, 0.9)
    const luck = analyzeLuck(plan.oilAttempts, 0.9, PRICES)
    const outcome = luck.outcomeFor(plan.expectedOils)
    expect(outcome.potions).toBe(plan.potions)
    // 실제로 224개가 나오면 기대(224.1개)보다 0.1개 모자란 만큼만 차이 난다
    const oilCost = (PRICES.seedPrice * 6) / 0.9
    expect(outcome.profit).toBeCloseTo(plan.totals.profit - 0.1 * oilCost, 2)
  })

  it('억까 모드(85%)면 이득 볼 확률이 약 82.1%로 떨어진다', () => {
    const luck = analyzeLuck(ATTEMPTS, 0.85, PRICES)
    expect(luck.breakEvenOils).toBe(207)
    expect(luck.profitProbability).toBeCloseTo(0.820643, 5)
  })

  it('전부 성공해도 손해면 손익분기는 null, 이득 확률 0', () => {
    const luck = analyzeLuck(ATTEMPTS, 0.9, { ...PRICES, potionPrice: 1_000_000 })
    expect(luck.breakEvenOils).toBeNull()
    expect(luck.profitProbability).toBe(0)
  })
})

describe('findBreakEvenOils', () => {
  it('오일을 하나씩 세는 방식과 항상 같은 답을 낸다 (가격·시도 횟수·성공률 무작위 2,000가지)', () => {
    let seed = 12345
    const rand = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31
    for (let i = 0; i < 2000; i++) {
      const attempts = Math.floor(rand() * 400)
      const rate = rand() < 0.5 ? 0.9 : 0.85
      const inputs = {
        seedPrice: Math.round(rand() * 1_500_000),
        crystalPrice: Math.round(rand() * 600_000),
        potionPrice: Math.round(rand() * 9_000_000),
      }
      const profitAt = (oils: number) => calculateOilProfit(oils, attempts, inputs, rate)
      let brute: number | null = null
      for (let x = 0; x <= attempts; x++) {
        if (profitAt(x) >= 0) {
          brute = x
          break
        }
      }
      expect(findBreakEvenOils(attempts, profitAt)).toBe(brute)
    }
  })

  it('시도 1천만 회도 즉시 계산한다', () => {
    const started = performance.now()
    const luck = analyzeLuck(10_000_000, 0.9, PRICES)
    expect(luck.breakEvenOils).not.toBeNull()
    expect(performance.now() - started).toBeLessThan(1000)
  })
})
