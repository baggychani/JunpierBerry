import { useEffect, useState } from 'react'
import type { BreakdownTab } from './components/BreakdownCard'
import { LuckPanel } from './components/LuckPanel'
import { PricePanel, type PriceKey } from './components/PricePanel'
import { ResultPanel } from './components/ResultPanel'
import { OIL_CRAFT_SUCCESS_RATE, PESSIMISTIC_OIL_SUCCESS_RATE } from './constants/crafting'
import { calculateAll, calculateSeedPlan } from './utils/calculations'

const STORAGE_KEY = 'juniperberry-expert:last-prices'

/** 시세 입력 | 결과 2단 그리드. 푸터도 같은 틀을 써서 결과 열 기준으로 가운데 정렬한다 */
const TWO_COLUMN_GRID = 'grid gap-5 lg:grid-cols-[22rem_minmax(0,1fr)]'


interface StoredState {
  seedPrice: number | null
  crystalPrice: number | null
  potionPrice: number | null
  pessimisticMode: boolean
  seedCount: number | null
}

const DEFAULT_STATE: StoredState = {
  seedPrice: 920_000,
  crystalPrice: 350_000,
  potionPrice: 5_800_000,
  pessimisticMode: false,
  seedCount: null,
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
      seedCount: numberOr(parsed.seedCount, null),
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
  const luckPanel =
    inputs && plan && breakdownTab === 'seeds' && plan.oilAttempts > 0 ? (
      <LuckPanel plan={plan} inputs={inputs} oilSuccessRate={oilSuccessRate} />
    ) : null

  const patch = (partial: Partial<StoredState>) => setState((s) => ({ ...s, ...partial }))

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-8 sm:py-12 lg:max-w-5xl">
      <header className="text-center">
        <p className="font-body text-sm text-maple-brown/70">쥬니퍼베리 씨앗 → 소형 재물 획득의 비약</p>
        <h1 className="font-display text-3xl text-maple-brown drop-shadow-sm sm:text-4xl">
          재획비 제작 수익 계산기
        </h1>
      </header>

      <main className={`relative mt-6 ${TWO_COLUMN_GRID} lg:items-start`}>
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
            {luckPanel && <div className="min-[1660px]:hidden">{luckPanel}</div>}
          </ResultPanel>
        ) : (
          <div className="maple-panel px-6 py-10 text-center font-body text-maple-brown/70">가격을 입력하세요</div>
        )}

        {luckPanel && (
          // 넓은 화면(본문 992px 옆 여백에 18rem 이상 남는 1660px~)에서는 결과 열 오른쪽 바깥에 띄운다.
          // 그리드 흐름 밖(absolute)이라 이 패널이 생기거나 사라져도 기존 카드들의 가로 위치는 그대로다.
          // 표시 여부는 CSS 미디어쿼리로 정해서 창 크기가 바뀌어도 JS 이벤트 없이 바로 따라간다.
          <aside className="absolute inset-y-0 left-[calc(100%_+_1.25rem)] hidden w-[min(24rem,calc(50vw_-_50%_-_2.5rem))] min-[1660px]:block">
            <div className="sticky top-6">{luckPanel}</div>
          </aside>
        )}
      </main>

      <footer className={`mt-auto pb-2 pt-8 ${TWO_COLUMN_GRID}`}>
        <p className="text-center font-body text-[11px] text-maple-brown/50 lg:col-start-2">
          © {new Date().getFullYear()} 호엥지기 · 엘리시움
        </p>
      </footer>
    </div>
  )
}
