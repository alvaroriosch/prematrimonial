import { RichTextField } from '../ui/RichTextField.tsx'

type TextAnswerProps = {
  id: string
  label: string
  value: string
  rows?: number
  onChange: (value: string) => void
}

export function TextAnswer({ id, label, value, rows, onChange }: TextAnswerProps) {
  return <RichTextField id={id} label={label} value={value} rows={rows} onChange={onChange} />
}
