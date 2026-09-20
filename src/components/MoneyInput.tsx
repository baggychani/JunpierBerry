import { useEffect, useState, type ChangeEvent } from 'react'
import { formatManInputValue, formatWithCommas, parseManInput, sanitizeManInputText } from '../utils/mesosFormatter'

interface MoneyInputProps {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  placeholder?: string
}

/**
 * 가격 입력은 "만" 단위로 받는다 (예: 577 입력 -> 577만 = 5,770,000메소).
 * 소수점도 허용해서 천 메소 단위까지 표현할 수 있다 (예: 577.5 -> 5,775,000메소).
 * 타이핑 중에는 입력한 텍스트를 그대로 보여주고(577. 같은 중간 상태 포함),
 * 포커스를 벗어날 때만 정돈된 형태(쉼표, 불필요한 소수점 정리)로 다시 표시한다.
 */
export function MoneyInput({ label, value, onChange, placeholder }: MoneyInputProps) {
  const [text, setText] = useState(() => (value === null ? '' : formatManInputValue(value)))
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) {
      setText(value === null ? '' : formatManInputValue(value))
    }
  }, [value, focused])

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const cleaned = sanitizeManInputText(e.target.value)
    setText(cleaned)
    onChange(parseManInput(cleaned))
  }

  function handleBlur() {
    setFocused(false)
    setText(value === null ? '' : formatManInputValue(value))
  }

  return (
    <label className="flex flex-col gap-1">
      <span className="font-body text-sm font-medium text-maple-brown/80">{label}</span>
      <div className="relative">
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className="w-full rounded-xl border-2 border-maple-brown/30 bg-white/95 py-3 pl-4 pr-10 text-right font-display text-xl text-maple-brown shadow-inner outline-none transition focus:border-maple-orange focus:ring-2 focus:ring-maple-orange/40"
          value={text}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          placeholder={placeholder}
        />
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-maple-brown/50">
          만
        </span>
      </div>
      <span className="self-end text-xs text-maple-brown/50">
        {value !== null && value > 0 ? `${formatWithCommas(value)} 메소` : ' '}
      </span>
    </label>
  )
}
