import { useEffect, useRef, useState } from 'react'
import { useNotebook } from '../../hooks/notebookContext.ts'
import type { ImportChoice } from '../../hooks/notebookTypes.ts'

const choiceClass =
  'rounded-sm border border-border bg-surface px-4 py-2 text-left text-base outline-none focus-visible:ring-2 focus-visible:ring-marian-ink disabled:cursor-not-allowed disabled:opacity-60'

export function ImportConflictDialog() {
  const { importPending } = useNotebook()
  if (!importPending) return null
  return <ConflictPanel />
}

function ConflictPanel() {
  const { resolveImport, downloadNotebook } = useNotebook()
  const panelRef = useRef<HTMLDivElement>(null)
  const firstRef = useRef<HTMLButtonElement>(null)
  const busyRef = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exportNote, setExportNote] = useState<string | null>(null)

  useEffect(() => {
    busyRef.current = busy
  }, [busy])

  useEffect(() => {
    const node = panelRef.current
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    firstRef.current?.focus()

    function onKey(event: KeyboardEvent) {
      if (!node) return
      if (event.key === 'Escape') {
        if (busyRef.current) return
        event.preventDefault()
        void resolveImport('local')
        return
      }
      if (event.key !== 'Tab') return
      const focusable = [
        ...node.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled)'),
      ]
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      const inside = active instanceof Node && node.contains(active)
      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previous?.focus()
    }
  }, [resolveImport])

  async function choose(choice: ImportChoice) {
    if (busy) return
    setError(null)
    if (choice === 'local') {
      await resolveImport(choice)
      return
    }
    setBusy(true)
    try {
      await resolveImport(choice)
    } catch {
      setError('No se pudo guardar el cuaderno en este equipo.')
      setBusy(false)
    }
  }

  async function exportLocal() {
    if (busy) return
    setBusy(true)
    setError(null)
    const result = await downloadNotebook()
    setBusy(false)
    setExportNote(result.ok ? (result.note ?? `Listo: ${result.filename}.`) : result.message)
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#3F3A45]/40 p-4 sm:items-center print:hidden">
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="conflicto-cuaderno"
        aria-describedby="conflicto-cuaderno-texto"
        className="flex w-full max-w-lg flex-col gap-4 rounded-md border border-gold-soft bg-parchment px-6 py-6 shadow-[0_16px_40px_rgba(63,58,69,0.16)] outline-none"
      >
        <h2 id="conflicto-cuaderno" className="font-serif text-3xl leading-tight font-medium">
          Este equipo ya tiene un cuaderno
        </h2>
        <p id="conflicto-cuaderno-texto" className="text-base leading-relaxed">
          El archivo no coincide con lo guardado aquí. Elige qué conservar. Nada se borra hasta que confirmes.
        </p>
        <div className="flex flex-col gap-2">
          <button
            ref={firstRef}
            type="button"
            className={choiceClass}
            disabled={busy}
            onClick={() => void choose('local')}
          >
            Quedarme con este equipo
          </button>
          <button type="button" className={choiceClass} disabled={busy} onClick={() => void choose('imported')}>
            Cargar el archivo importado
          </button>
          <p className="text-base leading-relaxed text-text-muted">
            Cargar reemplaza textos y archivos de este equipo. Si quieres una copia, expórtala antes.
          </p>
          <button type="button" className={choiceClass} disabled={busy} onClick={() => void exportLocal()}>
            Exportar lo de este equipo
          </button>
          <button type="button" className={choiceClass} disabled={busy} onClick={() => void choose('merge')}>
            Fusionar por fecha
          </button>
          <p className="text-base leading-relaxed text-text-muted">
            En cada respuesta queda la más reciente. Si la fecha coincide, se queda la de este equipo. Los nombres
            siguen el cuaderno con la actividad más reciente.
          </p>
        </div>
        {exportNote ? (
          <p role="status" className="text-base leading-relaxed">
            {exportNote}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-base leading-relaxed">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  )
}
