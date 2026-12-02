import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useReadAloud } from '../../hooks/readAloudContext.ts'
import { SPEECH_RATES, speakableParagraphs, voiceId, voiceLabel, type SpeechRate } from '../../lib/readAloud.ts'

const controlClass =
  'rounded-sm border border-border bg-surface px-3 py-1.5 text-base leading-snug text-text outline-none focus-visible:ring-2 focus-visible:ring-marian-ink disabled:cursor-not-allowed disabled:opacity-40'

const primaryClass =
  'rounded-sm border border-marian bg-marian-soft px-3 py-1.5 text-base leading-snug text-marian-ink outline-none focus-visible:ring-2 focus-visible:ring-marian-ink disabled:cursor-not-allowed disabled:opacity-40'

const rateClass =
  'rounded-sm border border-border bg-surface px-2.5 py-1.5 text-base leading-snug text-text outline-none focus-visible:ring-2 focus-visible:ring-marian-ink'

const rateOnClass =
  'rounded-sm border border-marian bg-marian-soft px-2.5 py-1.5 text-base leading-snug text-marian-ink outline-none focus-visible:ring-2 focus-visible:ring-marian-ink'

const markClass =
  'rounded-sm bg-marian-soft px-1.5 transition-colors duration-500 motion-reduce:transition-none print:bg-transparent print:px-0'

function rateLabel(rate: SpeechRate) {
  return rate === 1 ? '1x' : `${rate}x`
}

function ReadAloudUnavailable({ supported }: { supported: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [show, setShow] = useState(false)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const scope = node.closest('[id^="momento-"]') ?? node.parentElement
    if (!scope) {
      setShow(true)
      return
    }
    const notes = scope.querySelectorAll('[data-lectura-aviso]')
    setShow(notes[0] === node)
  }, [])

  const message = supported
    ? 'No hay voces en español para leer en voz alta.'
    : 'Este navegador no admite lectura en voz alta.'

  return (
    <p
      ref={ref}
      data-lectura-aviso=""
      className={`mt-4 text-base leading-relaxed text-text-muted print:hidden ${show ? '' : 'hidden'}`}
    >
      {message}
    </p>
  )
}

export function ReadAloudLine({
  active,
  className = '',
  children,
}: {
  active: boolean
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    if (!active) return
    ref.current?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    <p
      ref={ref}
      aria-current={active ? 'true' : undefined}
      className={`scroll-mt-6 ${className} ${active ? markClass : ''}`.trim()}
    >
      {children}
    </p>
  )
}

type ReadAloudButtonProps = {
  blockId: string
  text: string
}

export function ReadAloudButton({ blockId, text }: ReadAloudButtonProps) {
  const speech = useReadAloud()
  const voiceFieldId = useId()
  const paragraphs = useMemo(() => speakableParagraphs(text), [text])

  if (paragraphs.length === 0) return null
  if (!speech.ready) return null
  if (!speech.available) return <ReadAloudUnavailable supported={speech.supported} />

  const mine = speech.activeBlockId === blockId
  const playing = mine && speech.status === 'playing'
  const paused = mine && speech.status === 'paused'
  const active = playing || paused
  const selected = speech.voices.some((voice) => voiceId(voice) === speech.voiceKey)
    ? speech.voiceKey
    : voiceId(speech.voices[0]!)

  return (
    <div
      role="group"
      aria-label="Lectura en voz alta"
      data-lectura-estado={playing ? 'playing' : paused ? 'paused' : 'idle'}
      className="mt-4 flex flex-col gap-3 print:hidden"
    >
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primaryClass} onClick={() => speech.play(blockId, paragraphs)} disabled={active}>
          Escuchar
        </button>
        <button
          type="button"
          className={controlClass}
          onClick={() => (paused ? speech.resume() : speech.pause())}
          disabled={!active}
        >
          {paused ? 'Reanudar' : 'Pausar'}
        </button>
        <button type="button" className={controlClass} onClick={() => speech.stop()} disabled={!active}>
          Detener
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="group" aria-label="Velocidad" className="flex flex-wrap items-center gap-2">
          <span className="text-base text-text-muted">Velocidad</span>
          {SPEECH_RATES.map((rate) => (
            <button
              key={rate}
              type="button"
              aria-pressed={speech.rate === rate}
              className={speech.rate === rate ? rateOnClass : rateClass}
              onClick={() => speech.setRate(rate)}
            >
              {rateLabel(rate)}
            </button>
          ))}
        </div>
        <label htmlFor={voiceFieldId} className="flex min-w-0 items-center gap-2 text-base text-text-muted">
          Voz
          <select
            id={voiceFieldId}
            value={selected}
            onChange={(event) => speech.setVoiceKey(event.target.value)}
            className="max-w-[18rem] min-w-0 rounded-sm border border-border bg-surface px-2 py-1.5 text-base text-text outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
          >
            {speech.voices.map((voice) => (
              <option key={voiceId(voice)} value={voiceId(voice)}>
                {voiceLabel(voice)}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}
