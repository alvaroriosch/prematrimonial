import { useId } from 'react'
import type { ScaleOption } from '../../lib/questionnaireForm.ts'

type ScaleChoicesProps = {
  name: string
  number: number
  text: string
  options: ScaleOption[]
  value: string
  compact: boolean
  onChange: (value: string) => void
}

function optionText(option: ScaleOption, compact: boolean) {
  if (compact) return option.value
  if (option.value.toLowerCase() === option.label.toLowerCase()) return option.label
  return `${option.value} ${option.label}`
}

export function ScaleChoices({ name, number, text, options, value, compact, onChange }: ScaleChoicesProps) {
  const labelId = useId()

  return (
    <div className="break-inside-avoid rounded-md border border-border bg-surface px-4 py-4">
      <p id={labelId} className="whitespace-pre-wrap text-base leading-relaxed">
        <span className="text-marian-ink">{number}. </span>
        {text}
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = value === option.value
          return (
            <label
              key={option.value}
              title={option.label}
              className={[
                'inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3 py-2 text-base leading-snug',
                checked ? 'border-marian bg-marian-soft' : 'border-border bg-ivory',
              ].join(' ')}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="size-4 accent-marian outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
              />
              <span>{optionText(option, compact)}</span>
              {compact ? <span className="sr-only">{option.label}</span> : null}
            </label>
          )
        })}
      </div>
    </div>
  )
}
