interface Props {
  checked: boolean
  onChange: () => void
  labelOn: string
  labelOff: string
}

export default function Switch({ checked, onChange, labelOn, labelOff }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-ink"
    >
      <span
        aria-hidden="true"
        className={`relative h-[26px] w-11 shrink-0 rounded-full transition-colors after:absolute after:top-[3px] after:size-5 after:rounded-full after:bg-white after:content-[''] ${
          checked ? 'bg-brand after:left-[21px]' : 'bg-[#86efac] after:left-[3px]'
        }`}
      />
      {checked ? labelOn : labelOff}
    </button>
  )
}
