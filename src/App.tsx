import { useEffect, useState } from 'react'
import { MoneyInput } from './components/MoneyInput'
import { ResultPanel } from './components/ResultPanel'
import { calculateAll } from './utils/calculations'
import { OIL_CRAFT_SUCCESS_RATE, PESSIMISTIC_OIL_SUCCESS_RATE } from './constants/crafting'

const STORAGE_KEY = 'juniperberry-expert:last-prices'

const DEFAULT_PRICES = {
  seedPrice: 920_000,
  crystalPrice: 350_000,
  potionPrice: 5_800_000,
}

interface StoredState {
  seedPrice: number | null
  crystalPrice: number | null
  potionPrice: number | null
  pessimisticMode: boolean
}

function loadStoredState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_PRICES, pessimisticMode: false }
    const parsed = JSON.parse(raw)
    return {
      seedPrice: typeof parsed.seedPrice === 'number' ? parsed.seedPrice : DEFAULT_PRICES.seedPrice,
      crystalPrice: typeof parsed.crystalPrice === 'number' ? parsed.crystalPrice : DEFAULT_PRICES.crystalPrice,
      potionPrice: typeof parsed.potionPrice === 'number' ? parsed.potionPrice : DEFAULT_PRICES.potionPrice,
      pessimisticMode: parsed.pessimisticMode === true,
    }
  } catch {
    return { ...DEFAULT_PRICES, pessimisticMode: false }
  }
}

export default function App() {
  const [state, setState] = useState<StoredState>(() => loadStoredState())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // localStorage를 쓸 수 없는 환경이면 그냥 무시 (계산 자체는 정상 동작)
    }
  }, [state])

  const { seedPrice, crystalPrice, potionPrice, pessimisticMode } = state
  const hasAllPrices = seedPrice !== null && crystalPrice !== null && potionPrice !== null
  const oilSuccessRate = pessimisticMode ? PESSIMISTIC_OIL_SUCCESS_RATE : OIL_CRAFT_SUCCESS_RATE

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-8 sm:py-12">
      <header className="text-center">
        <p className="font-body text-sm text-maple-brown/70">쥬니퍼베리 씨앗 → 소형 재물 획득의 비약</p>
        <h1 className="font-display text-3xl text-maple-brown drop-shadow-sm sm:text-4xl">
          재획비 제작 수익 계산기
        </h1>
      </header>

      <section className="maple-panel flex flex-col gap-4 px-5 py-5">
        <h2 className="font-display text-lg text-maple-brown">현재 시세 입력</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MoneyInput
            label="쥬니퍼베리 씨앗"
            value={seedPrice}
            onChange={(v) => setState((s) => ({ ...s, seedPrice: v }))}
            placeholder="예: 92"
          />
          <MoneyInput
            label="최상급 아이템 결정"
            value={crystalPrice}
            onChange={(v) => setState((s) => ({ ...s, crystalPrice: v }))}
            placeholder="예: 35"
          />
          <MoneyInput
            label="소형 재물 획득의 비약"
            value={potionPrice}
            onChange={(v) => setState((s) => ({ ...s, potionPrice: v }))}
            placeholder="예: 580"
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-maple-brown/20 bg-white/70 px-4 py-3">
          <div>
            <p className="font-body text-sm font-medium text-maple-brown">억까 시뮬레이션</p>
            <p className="font-body text-xs text-maple-brown/60">
              오일 성공률을 90% 대신 85%로 깎아서 최악의 경우를 미리 계산
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={pessimisticMode}
            onClick={() => setState((s) => ({ ...s, pessimisticMode: !s.pessimisticMode }))}
            className={`relative inline-block h-8 w-14 shrink-0 rounded-full border-2 shadow-inner transition-colors ${
              pessimisticMode ? 'border-red-800 bg-red-500' : 'border-maple-brown/60 bg-maple-brown/20'
            }`}
          >
            <span
              className={`absolute left-1 top-1 h-5 w-5 rounded-full border border-black/20 shadow transition-transform duration-200 ${
                pessimisticMode ? 'translate-x-7 bg-white' : 'translate-x-0 bg-maple-gold'
              }`}
            />
          </button>
        </div>
      </section>

      {hasAllPrices ? (
        <ResultPanel
          inputs={{ seedPrice, crystalPrice, potionPrice }}
          result={calculateAll({ seedPrice, crystalPrice, potionPrice }, oilSuccessRate)}
          oilSuccessRate={oilSuccessRate}
        />
      ) : (
        <div className="maple-panel px-6 py-10 text-center font-body text-maple-brown/70">
          가격을 입력하세요
        </div>
      )}

      <footer className="pb-2 pt-4 text-center font-body text-[11px] text-maple-brown/50">
        © {new Date().getFullYear()} 호엥지기 · 엘리시움
      </footer>
    </div>
  )
}
