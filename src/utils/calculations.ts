import {
  SEEDS_PER_OIL_ATTEMPT,
  OIL_CRAFT_SUCCESS_RATE,
  OILS_PER_POTION_BATCH,
  CRYSTALS_PER_POTION_BATCH,
  STONES_PER_POTION_BATCH,
  POTIONS_PER_BATCH,
  PHILOSOPHER_STONE_PRICE,
  AUCTION_NET_RATE,
} from '../constants/crafting'

/** 오일 1개를 얻기 위해 기대상 필요한 씨앗 개수 (기본 = 6 / 0.9, 성공률은 시뮬레이션용으로 바꿀 수 있음) */
export function calculateExpectedSeedsPerOil(oilSuccessRate: number = OIL_CRAFT_SUCCESS_RATE): number {
  return SEEDS_PER_OIL_ATTEMPT / oilSuccessRate
}

/** 재획비 1개당 기대 씨앗 소모량 (기본 = 5 / 0.9 ≈ 5.5556) */
export function calculateExpectedSeedsPerPotion(oilSuccessRate: number = OIL_CRAFT_SUCCESS_RATE): number {
  const seedsPerBatch = OILS_PER_POTION_BATCH * calculateExpectedSeedsPerOil(oilSuccessRate)
  return seedsPerBatch / POTIONS_PER_BATCH
}

/** 재획비 1개당 기대 결정 소모량 (= 2 / 6 = 1/3) */
export function calculateCrystalsPerPotion(): number {
  return CRYSTALS_PER_POTION_BATCH / POTIONS_PER_BATCH
}

/** 재획비 1개당 현자의 돌 소모량 (= 1 / 6) */
export function calculateStonesPerPotion(): number {
  return STONES_PER_POTION_BATCH / POTIONS_PER_BATCH
}

export interface CostBreakdown {
  seedCost: number
  crystalCost: number
  stoneCost: number
  totalCost: number
}

/** 재획비 1개당 기대 제작원가(씨앗/결정/현자의돌 세부 내역 포함) */
export function calculateExpectedCostPerPotion(
  seedPrice: number,
  crystalPrice: number,
  oilSuccessRate: number = OIL_CRAFT_SUCCESS_RATE,
): CostBreakdown {
  const seedCost = seedPrice * calculateExpectedSeedsPerPotion(oilSuccessRate)
  const crystalCost = crystalPrice * calculateCrystalsPerPotion()
  const stoneCost = PHILOSOPHER_STONE_PRICE * calculateStonesPerPotion()
  return {
    seedCost,
    crystalCost,
    stoneCost,
    totalCost: seedCost + crystalCost + stoneCost,
  }
}

/** 경매장 수수료 5% 차감 후 재획비 1개 실수령액 */
export function calculateNetPotionSalePrice(potionPrice: number): number {
  return potionPrice * AUCTION_NET_RATE
}

/** 경매장 수수료 금액 */
export function calculateAuctionFee(potionPrice: number): number {
  return potionPrice - calculateNetPotionSalePrice(potionPrice)
}

export interface ProfitResult {
  cost: CostBreakdown
  netSalePrice: number
  auctionFee: number
  profit: number
  roi: number
}

/** 재획비 1개당 기대이익 및 ROI */
export function calculateProfitPerPotion(
  seedPrice: number,
  crystalPrice: number,
  potionPrice: number,
  oilSuccessRate: number = OIL_CRAFT_SUCCESS_RATE,
): ProfitResult {
  const cost = calculateExpectedCostPerPotion(seedPrice, crystalPrice, oilSuccessRate)
  const netSalePrice = calculateNetPotionSalePrice(potionPrice)
  const auctionFee = calculateAuctionFee(potionPrice)
  const profit = netSalePrice - cost.totalCost
  const roi = cost.totalCost === 0 ? 0 : (profit / cost.totalCost) * 100
  return { cost, netSalePrice, auctionFee, profit, roi }
}

/** 재획비 손익분기 표시가격 (경매장 등록가 기준) */
export function calculateBreakEvenPotionPrice(
  seedPrice: number,
  crystalPrice: number,
  oilSuccessRate: number = OIL_CRAFT_SUCCESS_RATE,
): number {
  const cost = calculateExpectedCostPerPotion(seedPrice, crystalPrice, oilSuccessRate)
  return cost.totalCost / AUCTION_NET_RATE
}

/** 현재 재획비/결정 가격 기준, 기대값상 손해가 아닌 씨앗 최대 매입가격 */
export function calculateMaxSeedPrice(
  crystalPrice: number,
  potionPrice: number,
  oilSuccessRate: number = OIL_CRAFT_SUCCESS_RATE,
): number {
  const crystalCost = crystalPrice * calculateCrystalsPerPotion()
  const stoneCost = PHILOSOPHER_STONE_PRICE * calculateStonesPerPotion()
  const netSalePrice = calculateNetPotionSalePrice(potionPrice)
  const remaining = netSalePrice - crystalCost - stoneCost
  return remaining / calculateExpectedSeedsPerPotion(oilSuccessRate)
}

export interface BatchResult {
  seedCost: number
  crystalCost: number
  stoneCost: number
  totalCost: number
  grossRevenue: number
  netRevenue: number
  profit: number
}

/** 재획비 6개(한 배치) 기준 기대손익 */
export function calculateBatchProfit(
  seedPrice: number,
  crystalPrice: number,
  potionPrice: number,
  oilSuccessRate: number = OIL_CRAFT_SUCCESS_RATE,
): BatchResult {
  const seedCost = seedPrice * OILS_PER_POTION_BATCH * calculateExpectedSeedsPerOil(oilSuccessRate)
  const crystalCost = crystalPrice * CRYSTALS_PER_POTION_BATCH
  const stoneCost = PHILOSOPHER_STONE_PRICE * STONES_PER_POTION_BATCH
  const totalCost = seedCost + crystalCost + stoneCost
  const grossRevenue = potionPrice * POTIONS_PER_BATCH
  const netRevenue = grossRevenue * AUCTION_NET_RATE
  const profit = netRevenue - totalCost
  return { seedCost, crystalCost, stoneCost, totalCost, grossRevenue, netRevenue, profit }
}

export type Verdict = 'profit' | 'loss' | 'breakeven'

/** 결과가 이득/손해/손익분기 중 무엇인지 판정 (0에 아주 가까우면 breakeven) */
export function judgeVerdict(profit: number, cost: number): Verdict {
  if (cost === 0) return 'breakeven'
  const ratio = Math.abs(profit) / cost
  if (ratio < 0.001) return 'breakeven'
  return profit > 0 ? 'profit' : 'loss'
}

export interface CraftingInputs {
  seedPrice: number
  crystalPrice: number
  potionPrice: number
}

export interface FullCalculationResult {
  perPotion: ProfitResult
  breakEvenPotionPrice: number
  maxSeedPrice: number
  seedPriceMargin: number
  batch: BatchResult
  verdict: Verdict
}

/** 입력값 3개로부터 화면에 필요한 모든 결과를 한 번에 계산. oilSuccessRate로 성공률 시뮬레이션(예: 억까 모드 85%) 가능 */
export function calculateAll(
  inputs: CraftingInputs,
  oilSuccessRate: number = OIL_CRAFT_SUCCESS_RATE,
): FullCalculationResult {
  const { seedPrice, crystalPrice, potionPrice } = inputs
  const perPotion = calculateProfitPerPotion(seedPrice, crystalPrice, potionPrice, oilSuccessRate)
  const breakEvenPotionPrice = calculateBreakEvenPotionPrice(seedPrice, crystalPrice, oilSuccessRate)
  const maxSeedPrice = calculateMaxSeedPrice(crystalPrice, potionPrice, oilSuccessRate)
  const batch = calculateBatchProfit(seedPrice, crystalPrice, potionPrice, oilSuccessRate)
  const verdict = judgeVerdict(perPotion.profit, perPotion.cost.totalCost)

  return {
    perPotion,
    breakEvenPotionPrice,
    maxSeedPrice,
    seedPriceMargin: maxSeedPrice - seedPrice,
    batch,
    verdict,
  }
}
