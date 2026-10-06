import type { ReactNode } from 'react'

const TONE_CLASS = {
  good: 'text-maple-leaf',
  bad: 'text-red-600',
}

interface StatRowProps {
  label: ReactNode
  value: string
  emphasis?: boolean
  tone?: keyof typeof TONE_CLASS
}

export function StatRow({ label, value, emphasis, tone }: StatRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-maple-brown/10 py-2 last:border-none">
      <span className="font-body text-sm text-maple-brown/70">{label}</span>
      <span
        className={`text-right font-body ${emphasis ? 'text-base font-bold' : 'text-sm'} ${
          tone ? TONE_CLASS[tone] : 'text-maple-brown'
        }`}
      >
        {value}
      </span>
    </div>
  )
}
