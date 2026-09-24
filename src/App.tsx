import { useEffect, useState } from 'react'
import type { BreakdownTab } from './components/BreakdownCard'
import { PricePanel, type PriceKey } from './components/PricePanel'
import { ResultPanel } from './components/ResultPanel'
import { OIL_CRAFT_SUCCESS_RATE, PESSIMISTIC_OIL_SUCCESS_RATE } from './constants/crafting'
import { calculateAll } from './utils/calculations'

const STORAGE_KEY = 'juniperberry-expert:last-prices'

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

  const patch = (partial: Partial<StoredState>) => setState((s) => ({ ...s, ...partial }))

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-8 sm:py-12 lg:max-w-5xl">
      <header className="text-center">
        <p className="font-body text-sm text-maple-brown/70">쥬니퍼베리 씨앗 → 소형 재물 획득의 비약</p>
        <h1 className="font-display text-3xl text-maple-brown drop-shadow-sm sm:text-4xl">
          재획비 제작 수익 계산기
        </h1>
      </header>

      <main className="mt-6 grid gap-5 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <PricePanel
          className="lg:sticky lg:top-6"
          prices={{ seedPrice, crystalPrice, potionPrice }}
          onPriceChange={(key: PriceKey, value) => patch({ [key]: value })}
          pessimisticMode={pessimisticMode}
          onPessimisticModeChange={(value) => patch({ pessimisticMode: value })}
        />

        {seedPrice !== null && crystalPrice !== null && potionPrice !== null ? (
          <ResultPanel
            inputs={{ seedPrice, crystalPrice, potionPrice }}
            result={calculateAll({ seedPrice, crystalPrice, potionPrice }, oilSuccessRate)}
            oilSuccessRate={oilSuccessRate}
            tab={breakdownTab}
            onTabChange={setBreakdownTab}
            seedCount={seedCount}
            onSeedCountChange={(value) => patch({ seedCount: value })}
          />
        ) : (
          <div className="maple-panel px-6 py-10 text-center font-body text-maple-brown/70">가격을 입력하세요</div>
        )}
      </main>

      <footer className="mt-auto pb-2 pt-8 text-center font-body text-[11px] text-maple-brown/50">
        © {new Date().getFullYear()} 호엥지기 · 엘리시움
      </footer>
    </div>
  )
}
