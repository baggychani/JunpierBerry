// 쥬니퍼베리 씨앗 → 소형 재물 획득의 비약 제작 레시피 고정 상수
// 패치로 제작법/수수료가 바뀌면 이 파일만 수정하면 된다.

/** 씨앗 오일 제작 1회 시도에 필요한 씨앗 개수 */
export const SEEDS_PER_OIL_ATTEMPT = 6

/** 씨앗 오일 제작 성공률 (실패해도 씨앗은 소모됨) */
export const OIL_CRAFT_SUCCESS_RATE = 0.9

/** "억까 모드" 시뮬레이션용 비관적 성공률 — 실제 확률이 아니라 최악의 경우를 미리 확인해보기 위한 값 */
export const PESSIMISTIC_OIL_SUCCESS_RATE = 0.85

/** 재획비 한 배치(6개) 제작에 필요한 오일 개수 */
export const OILS_PER_POTION_BATCH = 5

/** 재획비 한 배치(6개) 제작에 필요한 최상급 아이템 결정 개수 */
export const CRYSTALS_PER_POTION_BATCH = 2

/** 재획비 한 배치(6개) 제작에 필요한 현자의 돌 개수 */
export const STONES_PER_POTION_BATCH = 1

/** 오일 + 결정 + 현자의 돌 조합 1회로 생산되는 재획비 개수 */
export const POTIONS_PER_BATCH = 6

/** 재획비 제작(2단계) 성공률 — 항상 100% */
export const POTION_CRAFT_SUCCESS_RATE = 1

/** 현자의 돌 1개 가격 (고정) */
export const PHILOSOPHER_STONE_PRICE = 10_000

/** 경매장 판매 수수료율 */
export const AUCTION_FEE_RATE = 0.05

/** 경매장 판매 시 실수령 비율 (1 - 수수료율) */
export const AUCTION_NET_RATE = 1 - AUCTION_FEE_RATE

/** 재획비 24시간 제작 레시피권 가격 — 현재 MVP의 개당 수익 계산에는 포함하지 않음 */
export const RECIPE_LICENSE_PRICE = 7_000_000
export const RECIPE_LICENSE_DURATION_HOURS = 24

// --- 향후 확장(피로도 기반 일일 생산량 계산)을 위한 참고 상수 ---
/** 기본 일일 피로도 */
export const BASE_DAILY_FATIGUE = 500
/** 피로회복제 1개당 회복량 */
export const FATIGUE_POTION_RECOVERY = 70
/** 기본으로 가정하는 피로회복제 사용 개수 */
export const DEFAULT_FATIGUE_POTIONS_USED = 5
/** 씨앗 오일 제작 1회 시도에 소모되는 피로도 */
export const FATIGUE_PER_OIL_ATTEMPT = 1
/** 재획비 6개 제작(2단계)에 소모되는 피로도 */
export const FATIGUE_PER_POTION_BATCH_CRAFT = 5
