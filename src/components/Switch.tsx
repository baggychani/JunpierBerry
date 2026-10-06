interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}

export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 p-1 shadow-inner transition-colors ${
        checked ? 'border-red-800 bg-red-500' : 'border-maple-brown/60 bg-maple-brown/20'
      }`}
    >
      {/* 트랙 56px − 테두리 4px − 패딩 8px − 손잡이 20px = 24px. 이만큼만 움직여야 양쪽 여백이 4px로 같다. */}
      <span
        className={`h-5 w-5 rounded-full border border-black/20 shadow transition-transform duration-200 ${
          checked ? 'translate-x-6 bg-white' : 'translate-x-0 bg-maple-gold'
        }`}
      />
    </button>
  )
}
