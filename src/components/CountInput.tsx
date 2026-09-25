import type { ChangeEvent } from 'react'
import { parseMesosInput } from '../utils/mesosFormatter'
import { NUMBER_INPUT_CLASS } from './inputStyles'

interface CountInputProps {
  label: string
  unit: string
  value: number | null
  onChange: (value: number | null) => void
  placeholder?: string
}

/** 개수(정수) 입력. 숫자 외 문자는 무시하고 비우면 null */
export function CountInput({ label, unit, value, onChange, placeholder }: CountInputProps) {
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    onChange(parseMesosInput(e.target.value))
  }

  return (
    <label className="flex items-center justify-between gap-3">
      <span className="font-body text-sm font-medium text-maple-brown/80">{label}</span>
      <div className="relative w-44">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={10}
          className={NUMBER_INPUT_CLASS}
          value={value === null ? '' : String(value)}
          onChange={handleChange}
          placeholder={placeholder}
        />
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-maple-brown/50">
          {unit}
        </span>
      </div>
    </label>
  )
}
