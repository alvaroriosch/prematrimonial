import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { deleteMedia, putMedia } from '../../db/repo.ts'
import {
  acceptForSlot,
  chooseLabel,
  exportSizeNote,
  extensionForFile,
  heavyFileNote,
  isLinkOnly,
  manyVideosNote,
  mediaFileProblem,
  mediaHelp,
  mediaStoragePath,
  nextMediaSeq,
  parseExternalUrl,
  slotForActivity,
  storedMime,
} from '../../lib/mediaFiles.ts'
import type { MediaRef } from '../../types/models.ts'
import { MediaPreview } from './MediaPreview.tsx'

type MediaUploaderProps = {
  moduleNumber: number
  fieldId: string
  prompt: string
  mediaKinds?: string[]
  media: MediaRef[]
  notebookBytes: number
  notebookVideoCount: number
  onChange: (media: MediaRef[]) => void
}

const actionClass =
  'cursor-pointer rounded-sm border border-border bg-surface px-4 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-marian-ink disabled:cursor-not-allowed disabled:opacity-60'

const controlClass =
  'min-w-0 flex-1 rounded-sm border border-border bg-surface px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-marian-ink'

function hasFiles(event: DragEvent) {
  return Array.from(event.dataTransfer.types).includes('Files')
}

export function MediaUploader({
  moduleNumber,
  fieldId,
  prompt,
  mediaKinds,
  media,
  notebookBytes,
  notebookVideoCount,
  onChange,
}: MediaUploaderProps) {
  const slot = slotForActivity(mediaKinds)
  const fileRef = useRef<HTMLInputElement>(null)
  const mediaRef = useRef(media)
  const busyRef = useRef(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    mediaRef.current = media
  }, [media])
  const [dragOver, setDragOver] = useState(false)
  const [urlDraft, setUrlDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const labelId = `${fieldId}-label`
  const helpId = `${fieldId}-help`
  const fileId = `${fieldId}-file`
  const urlId = `${fieldId}-url`
  const sizeNote = exportSizeNote(notebookBytes)
  const videoNote = slot === 'video' ? manyVideosNote(notebookVideoCount) : null

  async function addFiles(list: FileList | File[]) {
    const files = Array.from(list)
    if (files.length === 0 || busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setError(null)
    let current = mediaRef.current
    let seq = nextMediaSeq(
      current.map((item) => item.path),
      moduleNumber,
      fieldId,
    )
    const problems: string[] = []
    try {
      for (const file of files) {
        const problem = mediaFileProblem(file, slot)
        if (problem) {
          problems.push(problem)
          continue
        }
        const ext = extensionForFile(file, slot)
        if (!ext) {
          problems.push('No se reconoce el tipo de archivo.')
          continue
        }
        const path = mediaStoragePath(moduleNumber, fieldId, seq, ext)
        const mime = storedMime(file, ext)
        try {
          await putMedia({
            path,
            blob: file,
            name: file.name,
            mime,
            size: file.size,
          })
        } catch {
          problems.push('No se pudo guardar el archivo en este equipo.')
          continue
        }
        seq += 1
        current = [
          ...current,
          {
            path,
            name: file.name,
            mime,
            size: file.size,
          },
        ]
      }
      if (current !== mediaRef.current) {
        mediaRef.current = current
        onChange(current)
      }
      setError(problems[0] ?? null)
    } finally {
      busyRef.current = false
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function addLink(event: FormEvent) {
    event.preventDefault()
    if (busyRef.current) return
    const url = parseExternalUrl(urlDraft)
    if (!url) {
      setError('Escribe un enlace que empiece por http:// o https://.')
      return
    }
    const current = mediaRef.current
    if (current.some((item) => item.externalUrl === url)) {
      setError('Ese enlace ya está en este campo.')
      return
    }
    const seq = nextMediaSeq(
      current.map((item) => item.path),
      moduleNumber,
      fieldId,
    )
    const next = [
      ...current,
      {
        path: mediaStoragePath(moduleNumber, fieldId, seq, 'link'),
        name: url,
        mime: 'text/uri-list',
        externalUrl: url,
      },
    ]
    mediaRef.current = next
    onChange(next)
    setUrlDraft('')
    setError(null)
  }

  async function remove(item: MediaRef) {
    if (busyRef.current) return
    const next = mediaRef.current.filter((entry) => entry.path !== item.path)
    mediaRef.current = next
    onChange(next)
    if (isLinkOnly(item)) return
    try {
      await deleteMedia(item.path)
    } catch {
      setError('No se pudo quitar el archivo de este equipo.')
    }
  }

  function onDragOver(event: DragEvent<HTMLDivElement>) {
    if (!hasFiles(event)) return
    event.preventDefault()
    setDragOver(true)
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    setDragOver(false)
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    if (!hasFiles(event)) return
    event.preventDefault()
    setDragOver(false)
    void addFiles(event.dataTransfer.files)
  }

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={helpId}
      aria-busy={busy}
      className={`rounded-sm border ${dragOver ? 'border-marian bg-marian-soft px-2 py-2' : 'border-transparent'}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <p id={labelId} className="text-base leading-relaxed">
        {prompt}
      </p>
      <p id={helpId} className="mt-2 text-base leading-relaxed text-text-muted">
        {mediaHelp(slot)}
      </p>
      <div className="mt-3 flex flex-col gap-3 print:hidden">
        <label className={`${actionClass} inline-flex w-fit focus-within:ring-2 focus-within:ring-marian-ink ${busy ? 'opacity-60' : ''}`}>
          {busy ? 'Guardando…' : chooseLabel(slot)}
          <input
            ref={fileRef}
            id={fileId}
            name={fieldId}
            type="file"
            accept={acceptForSlot(slot)}
            multiple={slot !== 'video'}
            disabled={busy}
            className="sr-only"
            onChange={(event) => {
              if (event.target.files) void addFiles(event.target.files)
            }}
          />
        </label>
        <form className="flex flex-col gap-2 sm:flex-row sm:items-center" noValidate onSubmit={addLink}>
          <label className="text-base" htmlFor={urlId}>
            Enlace
          </label>
          <input
            id={urlId}
            name={`${fieldId}-url`}
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://"
            className={`${controlClass} placeholder:text-text-muted`}
            value={urlDraft}
            disabled={busy}
            onChange={(event) => setUrlDraft(event.target.value)}
          />
          <button type="submit" className={actionClass} disabled={busy}>
            Añadir enlace
          </button>
        </form>
      </div>
      {media.length === 0 ? (
        <p className="mt-3 text-base leading-relaxed text-text-muted">Todavía no hay archivos ni enlaces.</p>
      ) : null}
      {sizeNote ? (
        <p role="status" className="mt-3 rounded-sm border border-gold bg-gold-soft px-3 py-2 text-base leading-relaxed">
          {sizeNote}
        </p>
      ) : null}
      {videoNote ? (
        <p role="status" className="mt-3 text-base leading-relaxed text-text-muted">
          {videoNote}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 text-base leading-relaxed">
          {error}
        </p>
      ) : null}
      {media.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-4">
          {media.map((item) => {
            const heavy = heavyFileNote(item.size ?? 0)
            return (
              <li key={item.path} className="flex flex-col gap-2">
                <MediaPreview item={item} />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  {isLinkOnly(item) ? null : (
                    <p className="min-w-0 text-base leading-snug break-all">{item.name}</p>
                  )}
                  <button
                    type="button"
                    className={`${actionClass} print:hidden`}
                    disabled={busy}
                    aria-label={`Quitar ${item.name}`}
                    onClick={() => void remove(item)}
                  >
                    Quitar
                  </button>
                </div>
                {heavy ? <p className="text-base leading-relaxed text-text-muted">{heavy}</p> : null}
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
