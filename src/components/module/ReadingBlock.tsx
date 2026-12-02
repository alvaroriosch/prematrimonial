import { useMemo } from 'react'
import type { Resource } from '../../types/models.ts'
import { useReadAloud } from '../../hooks/readAloudContext.ts'
import { readableLines } from '../../lib/readAloud.ts'
import { ReadAloudButton, ReadAloudLine } from '../ui/ReadAloudButton.tsx'
import { SourceLink } from './SourceLink.tsx'

type ReadingBlockProps = {
  resource: Resource
}

export function ReadingBlock({ resource }: ReadingBlockProps) {
  const literary = resource.kind === 'poema' || resource.kind === 'escritura'
  const text = resource.text ?? ''
  const lines = useMemo(() => readableLines(text), [text])
  const blockId = `texto:${resource.kind}:${resource.url || resource.title}`
  const speech = useReadAloud()
  const speaking = speech.activeBlockId === blockId && speech.status !== 'idle'

  return (
    <section className="rounded-md border border-gold-soft bg-parchment px-5 py-6 sm:px-7">
      <details open className="group">
        <summary className="cursor-pointer font-serif text-2xl leading-snug font-medium outline-none focus-visible:ring-2 focus-visible:ring-marian-ink">
          {resource.title}
        </summary>
        <ReadAloudButton blockId={blockId} text={text} />
        <div
          className={`mt-4 ${literary ? 'font-serif text-xl leading-relaxed' : 'text-base leading-relaxed'}`}
        >
          {lines.map((line) =>
            line.speakIndex < 0 ? (
              <div key={line.key} className="h-[1lh]" aria-hidden="true" />
            ) : (
              <ReadAloudLine
                key={line.key}
                active={speaking && line.speakIndex === speech.paragraphIndex}
                className="whitespace-pre-wrap"
              >
                {line.display}
              </ReadAloudLine>
            ),
          )}
        </div>
        {resource.embeddedQuestions && resource.embeddedQuestions.length > 0 ? (
          <div className="mt-6">
            <h4 className="font-serif text-xl font-medium">Preguntas</h4>
            <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-base leading-relaxed">
              {resource.embeddedQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </details>
      <p className="mt-4">
        <SourceLink href={resource.url} />
      </p>
    </section>
  )
}
