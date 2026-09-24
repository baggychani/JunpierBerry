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
      className={`relative inline-block h-8 w-14 shrink-0 rounded-full border-2 shadow-inner transition-colors ${
        checked ? 'border-red-800 bg-red-500' : 'border-maple-brown/60 bg-maple-brown/20'
      }`}
    >
      <span
        className={`absolute left-1 top-1 h-5 w-5 rounded-full border border-black/20 shadow transition-transform duration-200 ${
          checked ? 'translate-x-7 bg-white' : 'translate-x-0 bg-maple-gold'
        }`}
      />
    </button>
  )
}
