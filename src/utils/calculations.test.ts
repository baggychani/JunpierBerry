import { describe, it, expect } from 'vitest'
import {
  calculateExpectedSeedsPerPotion,
  calculateExpectedCostPerPotion,
  calculateNetPotionSalePrice,
  calculateProfitPerPotion,
  calculateBreakEvenPotionPrice,
  calculateMaxSeedPrice,
  calculateBatchProfit,
  calculateAll,
  calculateSeedPlan,
  scaleBatchResult,
  judgeVerdict,
} from './calculations'

// 명세서 13번 섹션 예시값 (현자의 돌은 이후 10,000 → 5,000메소로 변경되어 기대값도 그에 맞춤)
const SEED_PRICE = 920_000
const CRYSTAL_PRICE = 350_000
const POTION_PRICE = 5_800_000

describe('calculateExpectedSeedsPerPotion', () => {
  it('재획비 1개당 기대 씨앗 소모량은 5/0.9', () => {
    expect(calculateExpectedSeedsPerPotion()).toBeCloseTo(5 / 0.9, 10)
  })
})

describe('calculateExpectedCostPerPotion', () => {
  it('스펙 예시값과 일치한다 (씨앗 92만/결정 35만)', () => {
    const expectedSeedCost = (SEED_PRICE * 50) / 9
    const expectedCrystalCost = CRYSTAL_PRICE / 3
    const expectedStoneCost = 5_000 / 6
    const cost = calculateExpectedCostPerPotion(SEED_PRICE, CRYSTAL_PRICE)

    expect(cost.seedCost).toBeCloseTo(expectedSeedCost, 6)
    expect(cost.crystalCost).toBeCloseTo(expectedCrystalCost, 6)
    expect(cost.stoneCost).toBeCloseTo(expectedStoneCost, 6)
    expect(cost.totalCost).toBeCloseTo(expectedSeedCost + expectedCrystalCost + expectedStoneCost, 6)

    expect(Math.round(cost.seedCost)).toBe(5_111_111)
    expect(Math.round(cost.crystalCost)).toBe(116_667)
    expect(Math.round(cost.stoneCost)).toBe(833)
    expect(Math.round(cost.totalCost)).toBe(5_228_611)
  })
})

describe('calculateNetPotionSalePrice', () => {
  it('경매장 수수료 5%를 차감한다', () => {
    expect(calculateNetPotionSalePrice(POTION_PRICE)).toBeCloseTo(5_510_000, 4)
  })
})

describe('calculateProfitPerPotion', () => {
  it('스펙 예시값 기준 기대이익/ROI', () => {
    const result = calculateProfitPerPotion(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE)

    expect(Math.round(result.auctionFee)).toBe(290_000)
    expect(Math.round(result.netSalePrice)).toBe(5_510_000)
    expect(Math.round(result.profit)).toBe(281_389)
    expect(result.roi).toBeCloseTo(5.3817, 3)
  })

  it('원가가 판매가를 넘으면 손해로 계산된다', () => {
    const result = calculateProfitPerPotion(2_000_000, CRYSTAL_PRICE, POTION_PRICE)
    expect(result.profit).toBeLessThan(0)
  })
})

describe('손익분기 계산', () => {
  it('breakEvenPotionPrice에 판매하면 이익이 0에 수렴한다', () => {
    const breakEven = calculateBreakEvenPotionPrice(SEED_PRICE, CRYSTAL_PRICE)
    expect(Math.round(breakEven)).toBe(5_503_801)

    const result = calculateProfitPerPotion(SEED_PRICE, CRYSTAL_PRICE, breakEven)
    expect(result.profit).toBeCloseTo(0, 4)
  })

  it('maxSeedPrice로 씨앗을 사면 이익이 0에 수렴한다', () => {
    const maxSeed = calculateMaxSeedPrice(CRYSTAL_PRICE, POTION_PRICE)
    expect(Math.round(maxSeed)).toBe(970_650)

    const result = calculateProfitPerPotion(maxSeed, CRYSTAL_PRICE, POTION_PRICE)
    expect(result.profit).toBeCloseTo(0, 4)
  })
})

describe('calculateBatchProfit', () => {
  it('스펙 예시값과 일치하고 개당 이익의 6배와 근사 일치한다', () => {
    const batch = calculateBatchProfit(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE)
    const perPotion = calculateProfitPerPotion(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE)

    expect(Math.round(batch.totalCost)).toBe(31_371_667)
    expect(Math.round(batch.netRevenue)).toBe(33_060_000)
    expect(Math.round(batch.profit)).toBe(1_688_333)
    expect(batch.profit).toBeCloseTo(perPotion.profit * 6, 4)
  })
})

describe('억까 모드 (오일 성공률 85%)', () => {
  it('성공률이 낮아지면 기대 씨앗 소모량과 원가가 늘어난다', () => {
    const normal = calculateExpectedSeedsPerPotion(0.9)
    const pessimistic = calculateExpectedSeedsPerPotion(0.85)
    expect(pessimistic).toBeGreaterThan(normal)
    expect(pessimistic).toBeCloseTo(5 / 0.85, 10)
  })

  it('85% 모드로 계산한 전체 결과가 기본(90%) 결과보다 이익이 낮다', () => {
    const normalResult = calculateAll(
      { seedPrice: SEED_PRICE, crystalPrice: CRYSTAL_PRICE, potionPrice: POTION_PRICE },
      0.9,
    )
    const pessimisticResult = calculateAll(
      { seedPrice: SEED_PRICE, crystalPrice: CRYSTAL_PRICE, potionPrice: POTION_PRICE },
      0.85,
    )
    expect(pessimisticResult.perPotion.profit).toBeLessThan(normalResult.perPotion.profit)
    expect(pessimisticResult.perPotion.cost.totalCost).toBeGreaterThan(normalResult.perPotion.cost.totalCost)
  })

  it('oilSuccessRate 인자를 생략하면 기존 90% 기본값과 동일하다', () => {
    const withDefault = calculateProfitPerPotion(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE)
    const explicit90 = calculateProfitPerPotion(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE, 0.9)
    expect(withDefault.profit).toBeCloseTo(explicit90.profit, 10)
  })
})

describe('scaleBatchResult', () => {
  it('개당(1/6) 값은 기존 개당 계산과 일치한다', () => {
    const batch = calculateBatchProfit(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE)
    const perPotion = calculateProfitPerPotion(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE)
    const scaled = scaleBatchResult(batch, 1 / 6)

    expect(scaled.totalCost).toBeCloseTo(perPotion.cost.totalCost, 6)
    expect(scaled.seedCost).toBeCloseTo(perPotion.cost.seedCost, 6)
    expect(scaled.netRevenue).toBeCloseTo(perPotion.netSalePrice, 6)
    expect(scaled.profit).toBeCloseTo(perPotion.profit, 6)
  })

  it('0배로 스케일하면 전부 0', () => {
    const zero = scaleBatchResult(calculateBatchProfit(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE), 0)
    expect(Object.values(zero).every((v) => v === 0)).toBe(true)
  })
})

describe('calculateSeedPlan', () => {
  const plan = (seeds: number, rate?: number) =>
    calculateSeedPlan(seeds, SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE, rate)

  it('씨앗 8개면 오일은 1회만 시도하고 씨앗 2개가 남는다 (예상 오일 0.9개는 내림해서 0개)', () => {
    const result = plan(8)
    expect(result.oilAttempts).toBe(1)
    expect(result.seedsLeft).toBe(2)
    expect(result.expectedOils).toBe(0)
    expect(result.oilsLeft).toBe(0)
    expect(result.batches).toBe(0)
    expect(result.potions).toBe(0)
    // 재획비를 못 만들면 쓴 씨앗은 오일 재고로 이월되므로 손익 0
    expect(result.totals.profit).toBe(0)
  })

  it('오일 14개(성공률 100% 가정)면 제작 2회 = 재획비 12개, 오일 4개가 남는다', () => {
    const result = plan(14 * 6, 1)
    expect(result.expectedOils).toBe(14)
    expect(result.batches).toBe(2)
    expect(result.potions).toBe(12)
    expect(result.oilsLeft).toBe(4)
    expect(result.crystalsNeeded).toBe(4)
    expect(result.stonesNeeded).toBe(2)
  })

  it('씨앗 300개(90%)는 오일 45개 → 재획비 54개, 이익은 배치 이익의 9배', () => {
    const result = plan(300)
    const batch = calculateBatchProfit(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE)

    expect(result.oilAttempts).toBe(50)
    expect(result.expectedOils).toBe(45)
    expect(result.batches).toBe(9)
    expect(result.potions).toBe(54)
    expect(result.oilsLeft).toBe(0)
    expect(result.seedsLeft).toBe(0)
    expect(result.totals.profit).toBeCloseTo(batch.profit * 9, 4)
    expect(Math.round(result.totals.profit)).toBe(15_195_000)
  })

  it('억까 모드(85%)면 같은 씨앗으로 만들 수 있는 재획비가 줄어든다', () => {
    const result = plan(300, 0.85)
    expect(result.expectedOils).toBe(42) // 42.5를 내림
    expect(result.batches).toBe(8)
    expect(result.potions).toBe(48)
    expect(result.oilsLeft).toBe(2)
  })

  it('예상 오일 개수는 항상 정수다 (씨앗 2000개: 299.7 → 299개, 남는 오일 4개)', () => {
    const result = plan(2000)
    expect(result.oilAttempts).toBe(333)
    expect(result.seedsLeft).toBe(2)
    expect(result.expectedOils).toBe(299)
    expect(result.batches).toBe(59)
    expect(result.potions).toBe(354)
    expect(result.oilsLeft).toBe(4)
    expect(result.crystalsNeeded).toBe(118)
    expect(result.stonesNeeded).toBe(59)
  })

  it('손익은 재획비 개수 × 개당 기대이익 (남는 오일·오일 끝수는 이월)', () => {
    // 씨앗 100개(90%): 시도 16회 → 예상 오일 14.4 → 14개 → 제작 2회, 씨앗 4개/오일 4개 남음
    const result = plan(100)
    const perPotion = calculateProfitPerPotion(SEED_PRICE, CRYSTAL_PRICE, POTION_PRICE)

    expect(result.seedsLeft).toBe(4)
    expect(result.expectedOils).toBe(14)
    expect(result.batches).toBe(2)
    expect(result.oilsLeft).toBe(4)
    expect(result.totals.profit).toBeCloseTo(12 * perPotion.profit, 4)
    expect(result.totals.seedCost).toBeCloseTo(2 * 5 * (6 / 0.9) * SEED_PRICE, 4)
  })

  it('억까 모드 실제 사례(85만/30만/542만, 씨앗 531개): 기대 오일 74.8개를 74개로 내려도 손해로 뒤집히지 않는다', () => {
    const result = calculateSeedPlan(531, 850_000, 300_000, 5_420_000, 0.85)
    const perPotion = calculateProfitPerPotion(850_000, 300_000, 5_420_000, 0.85)
    expect(result.oilAttempts).toBe(88)
    expect(result.expectedOils).toBe(74)
    expect(result.potions).toBe(84)
    expect(result.oilsLeft).toBe(4)
    expect(Math.round(perPotion.profit)).toBe(48_167)
    expect(Math.round(result.totals.profit)).toBe(4_046_000)
  })

  it('씨앗 60개(85만/30만/550만)는 오일 4개가 남아도 이득 (+241만)', () => {
    const result = calculateSeedPlan(60, 850_000, 300_000, 5_500_000)
    expect(result.batches).toBe(1)
    expect(result.oilsLeft).toBe(4)
    expect(Math.round(result.totals.profit)).toBe(2_411_667)
  })

  it('0개, 음수, 소수 입력도 안전하게 처리한다', () => {
    expect(plan(0).potions).toBe(0)
    expect(plan(-5).oilAttempts).toBe(0)
    expect(plan(8.9).seeds).toBe(8)
  })
})

describe('judgeVerdict', () => {
  it('이익/손해/손익분기를 올바르게 판정한다', () => {
    expect(judgeVerdict(100_000, 5_000_000)).toBe('profit')
    expect(judgeVerdict(-100_000, 5_000_000)).toBe('loss')
    expect(judgeVerdict(100, 5_000_000)).toBe('breakeven')
    expect(judgeVerdict(0, 5_000_000)).toBe('breakeven')
  })
})
