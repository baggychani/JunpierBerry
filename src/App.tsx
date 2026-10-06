import { useEffect, useMemo, useState } from 'react'
import potionIcon from './assets/items/소재비.png'
import type { BreakdownTab } from './components/BreakdownCard'
import { LuckPanel } from './components/LuckPanel'
import { PricePanel, type PriceKey } from './components/PricePanel'
import { ResultPanel } from './components/ResultPanel'
import { OIL_CRAFT_SUCCESS_RATE, PESSIMISTIC_OIL_SUCCESS_RATE } from './constants/crafting'
import { calculateAll, calculateSeedPlan } from './utils/calculations'
import { analyzeLuck, MAX_LUCK_ATTEMPTS } from './utils/luck'

const STORAGE_KEY = 'juniperberry-expert:last-prices'

/**
 * 페이지 격자. 헤더·본문·푸터가 같은 틀을 써서 결과 열 기준으로 정렬된다.
 * - lg: 시세 입력 | 결과
 * - 1440px~: 시세 입력 | 결과 | 운빨 분포. 양옆 열 너비가 같아서 결과 열이 화면 정중앙에 온다.
 *   운빨 열은 비어 있어도 자리를 차지하므로, 분포 패널이 떠도 다른 카드는 움직이지 않는다.
 */
const PAGE_GRID =
  'grid gap-5 lg:grid-cols-[22rem_minmax(0,1fr)] min-[1440px]:grid-cols-[22rem_40rem_22rem] min-[1440px]:justify-center'


interface StoredState {
  seedPrice: number | null
  crystalPrice: number | null
  potionPrice: number | null
  pessimisticMode: boolean
  seedCount: number | null
}

const DEFAULT_STATE: StoredState = {
  seedPrice: 850_000,
  crystalPrice: 300_000,
  potionPrice: 5_500_000,
  pessimisticMode: false,
  seedCount: 500,
}

const numberOr = (value: unknown, fallback: number | null) =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback

function loadStoredState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw)
    return {
      seedPrice: numberOr(parsed.seedPrice, DEFAULT_STATE.seedPrice),
      crystalPrice: numberOr(parsed.crystalPrice, DEFAULT_STATE.crystalPrice),
      potionPrice: numberOr(parsed.potionPrice, DEFAULT_STATE.potionPrice),
      pessimisticMode: parsed.pessimisticMode === true,
      seedCount: numberOr(parsed.seedCount, DEFAULT_STATE.seedCount),
    }
  } catch {
    return DEFAULT_STATE
  }
}

export default function App() {
  const [state, setState] = useState<StoredState>(loadStoredState)
  // 가격 입력을 지우는 동안 결과 영역이 잠깐 사라져도 탭이 초기화되지 않도록 여기서 들고 있는다
  const [breakdownTab, setBreakdownTab] = useState<BreakdownTab>('potion')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // localStorage를 쓸 수 없는 환경이면 그냥 무시 (계산 자체는 정상 동작)
    }
  }, [state])

  const { seedPrice, crystalPrice, potionPrice, pessimisticMode, seedCount } = state
  const oilSuccessRate = pessimisticMode ? PESSIMISTIC_OIL_SUCCESS_RATE : OIL_CRAFT_SUCCESS_RATE
  const inputs =
    seedPrice !== null && crystalPrice !== null && potionPrice !== null
      ? { seedPrice, crystalPrice, potionPrice }
      : null
  const plan =
    inputs && seedCount !== null
      ? calculateSeedPlan(seedCount, inputs.seedPrice, inputs.crystalPrice, inputs.potionPrice, oilSuccessRate)
      : null
  // 분포 계산은 내 씨앗 탭에서만 한다. 개당/6개에서는 제목 줄만 남겨 오른쪽 자리를 유지한다.
  const showLuckDetails = breakdownTab === 'seeds' && plan !== null && plan.oilAttempts > 0
  const luckAttempts = showLuckDetails ? plan.oilAttempts : 0
  const luck = useMemo(
    () =>
      luckAttempts > 0 &&
      luckAttempts <= MAX_LUCK_ATTEMPTS &&
      seedPrice !== null &&
      crystalPrice !== null &&
      potionPrice !== null
        ? analyzeLuck(luckAttempts, oilSuccessRate, { seedPrice, crystalPrice, potionPrice })
        : null,
    [luckAttempts, oilSuccessRate, seedPrice, crystalPrice, potionPrice],
  )
  const luckPanel = inputs ? (
    <LuckPanel expanded={showLuckDetails} plan={plan} oilSuccessRate={oilSuccessRate} luck={luck} />
  ) : null

  const patch = (partial: Partial<StoredState>) => setState((s) => ({ ...s, ...partial }))

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 pb-8 pt-4 sm:pb-12 sm:pt-6 lg:max-w-5xl min-[1440px]:max-w-none">
      <header className={PAGE_GRID}>
        <div className="text-center lg:col-span-2 min-[1440px]:col-span-1 min-[1440px]:col-start-2">
          <p className="font-body text-sm text-maple-brown/70">쥬니퍼베리 씨앗 → 소형 재물 획득의 비약</p>
          <h1 className="mt-2 flex items-center justify-center gap-3 font-display text-3xl text-maple-brown sm:gap-3.5 sm:text-4xl">
            <img src={potionIcon} alt="" className="h-[1.15em] w-[1.15em] shrink-0 object-contain" />
            <span className="drop-shadow-sm">소재비 제작 수익 계산기</span>
          </h1>
        </div>
      </header>

      <main className={`mt-6 ${PAGE_GRID} lg:items-start`}>
        <PricePanel
          className="lg:sticky lg:top-6"
          prices={{ seedPrice, crystalPrice, potionPrice }}
          onPriceChange={(key: PriceKey, value) => patch({ [key]: value })}
          pessimisticMode={pessimisticMode}
          onPessimisticModeChange={(value) => patch({ pessimisticMode: value })}
        />

        {inputs ? (
          <ResultPanel
            inputs={inputs}
            result={calculateAll(inputs, oilSuccessRate)}
            oilSuccessRate={oilSuccessRate}
            tab={breakdownTab}
            onTabChange={setBreakdownTab}
            plan={plan}
            seedCount={seedCount}
            onSeedCountChange={(value) => patch({ seedCount: value })}
          >
            {luckPanel && <div className="min-[1440px]:hidden">{luckPanel}</div>}
          </ResultPanel>
        ) : (
          <div className="maple-panel px-6 py-10 text-center font-body text-maple-brown/70">가격을 입력하세요</div>
        )}

        {luckPanel && (
          // 3열 화면에서는 오른쪽 열에, 그보다 좁으면 결과 열 안(손익 상세 아래)에 보인다
          <aside className="hidden min-[1440px]:sticky min-[1440px]:top-6 min-[1440px]:block">{luckPanel}</aside>
        )}
      </main>

      <footer className={`mt-auto pb-2 pt-8 ${PAGE_GRID}`}>
        <div className="flex flex-col items-center gap-0.5 text-center font-body text-[11px] text-maple-brown/50 lg:col-start-2">
          <p>© {new Date().getFullYear()} 호엥지기(엘리시움)</p>
          <a href="MAPLESTORY_FONT_LICENSE.txt" className="hover:underline">
            메이플스토리 서체 © 넥슨코리아
          </a>
        </div>
      </footer>
    </div>
  )
}
