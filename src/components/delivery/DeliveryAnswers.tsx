import { useState } from 'react'
import { RichTextView } from '../ui/RichTextView.tsx'
import { useMediaObjectUrl } from '../../hooks/useMediaObjectUrl.ts'
import { useNotebook } from '../../hooks/notebookContext.ts'
import { deliveryModules } from '../../lib/deliveryView.ts'
import { isLinkOnly } from '../../lib/mediaFiles.ts'
import type { MediaRef } from '../../types/models.ts'

function DeliveryPhoto({ item }: { item: MediaRef }) {
  const { url, missing } = useMediaObjectUrl(item.path, true)
  const [failed, setFailed] = useState(false)

  if (!missing && !failed && !url) {
    return <p className="text-base text-text-muted">Abriendo la imagen…</p>
  }

  if (missing || failed || !url) {
    return (
      <p className="text-base leading-relaxed text-text-muted">
        Imagen: {item.name}. El archivo no está en este equipo; si se exportó, va en la carpeta media del ZIP.
      </p>
    )
  }

  return (
    <img
      src={url}
      alt={item.name}
      className="print-photo mt-2 max-h-64 max-w-full rounded-sm"
      onError={() => setFailed(true)}
    />
  )
}

function DeliveryMediaItem({ item }: { item: MediaRef }) {
  if (isLinkOnly(item) && item.externalUrl) {
    return <p className="text-base leading-relaxed">Enlace: {item.externalUrl}</p>
  }
  if (item.mime.startsWith('video/')) {
    return (
      <p className="text-base leading-relaxed">
        Video: {item.name}. No se imprime; queda en el archivo del cuaderno
        {item.externalUrl ? ` o en ${item.externalUrl}` : ''}.
      </p>
    )
  }
  return <DeliveryPhoto item={item} />
}

export function DeliveryAnswers() {
  const { bundle } = useNotebook()
  const modules = deliveryModules(bundle)

  if (modules.length === 0) {
    return <p className="text-base leading-relaxed">Todavía no hay respuestas escritas.</p>
  }

  return (
    <div className="flex flex-col gap-10">
      {modules.map((module) => (
        <section key={module.number} className="delivery-module flex flex-col gap-6">
          <h2 className="font-serif text-3xl leading-tight font-medium">
            {module.number}. {module.title}
          </h2>
          {module.activities.map((line) => (
            <article key={line.id} className="flex flex-col gap-2">
              <p className="text-base text-marian-ink">{line.who}</p>
              <p className="whitespace-pre-wrap text-base leading-relaxed">{line.prompt}</p>
              {line.value ? (
                line.formatted ? (
                  <RichTextView html={line.value} />
                ) : (
                  <p className="whitespace-pre-wrap text-base leading-relaxed">{line.value}</p>
                )
              ) : null}
              {line.media.map((item) => (
                <DeliveryMediaItem key={item.path} item={item} />
              ))}
            </article>
          ))}
          {module.questionnaires.map((questionnaire) => (
            <div key={questionnaire.id} className="flex flex-col gap-4">
              <h3 className="font-serif text-2xl leading-snug font-medium">{questionnaire.title}</h3>
              {questionnaire.lines.map((line) => (
                <article key={line.id} className="flex flex-col gap-2">
                  <p className="text-base text-marian-ink">{line.who}</p>
                  <p className="whitespace-pre-wrap text-base leading-relaxed">{line.prompt}</p>
                  {line.formatted ? (
                    <RichTextView html={line.value} />
                  ) : (
                    <p className="whitespace-pre-wrap text-base leading-relaxed">{line.value}</p>
                  )}
                </article>
              ))}
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
