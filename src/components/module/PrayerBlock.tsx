import { useMemo } from 'react'
import { useReadAloud } from '../../hooks/readAloudContext.ts'
import { readableLines } from '../../lib/readAloud.ts'
import { ReadAloudButton, ReadAloudLine } from '../ui/ReadAloudButton.tsx'
import { SourceLink } from './SourceLink.tsx'

type PrayerBlockProps = {
  blockId: string
  title: string
  text: string
  sourceUrl?: string
}

const rubricOnly = /^(él|ella|juntos|ambos)\s*[.:]\s*$/i
const rubricPrefix = /^(él|ella|juntos|ambos)\s*:\s*(.*)$/i

export function PrayerBlock({ blockId, title, text, sourceUrl }: PrayerBlockProps) {
  const lines = useMemo(() => readableLines(text), [text])
  const speech = useReadAloud()
  const speaking = speech.activeBlockId === blockId && speech.status !== 'idle'

  return (
    <section className="rounded-md border border-gold-soft bg-parchment px-5 py-6 sm:px-7">
      <h3 className="font-serif text-2xl leading-snug font-medium">{title}</h3>
      <ReadAloudButton blockId={blockId} text={text} />
      <div className="mt-4 font-serif text-xl leading-relaxed italic">
        {lines.map((line) => {
          if (line.speakIndex < 0) return <div key={line.key} className="h-3" aria-hidden="true" />

          const trimmed = line.display.trim()
          const active = speaking && line.speakIndex === speech.paragraphIndex

          if (rubricOnly.test(trimmed)) {
            return (
              <ReadAloudLine
                key={line.key}
                active={active}
                className="mt-3 font-sans text-base leading-normal font-normal text-marian-ink not-italic"
              >
                {trimmed}
              </ReadAloudLine>
            )
          }

          const prefix = trimmed.match(rubricPrefix)
          if (prefix) {
            return (
              <ReadAloudLine key={line.key} active={active} className="whitespace-pre-wrap">
                <span className="font-sans text-base leading-normal font-normal text-marian-ink not-italic">
                  {prefix[1]}:{' '}
                </span>
                {prefix[2]}
              </ReadAloudLine>
            )
          }

          return (
            <ReadAloudLine key={line.key} active={active} className="whitespace-pre-wrap">
              {line.display}
            </ReadAloudLine>
          )
        })}
      </div>
      {sourceUrl ? (
        <p className="mt-4">
          <SourceLink href={sourceUrl} />
        </p>
      ) : null}
    </section>
  )
}
