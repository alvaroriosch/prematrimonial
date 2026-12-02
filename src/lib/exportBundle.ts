import JSZip from 'jszip'
import { listMedia } from '../db/repo.ts'
import { withCompletedProgress } from './progress.ts'
import {
  exportSizeNote,
  isStoredMediaPath,
  storedMediaPaths,
} from './mediaFiles.ts'
import { migrateBundleRichText } from './richText.ts'
import type { AnswersBundle } from '../types/models.ts'

export type NotebookDownload = {
  blob: Blob
  filename: string
  bytes: number
  bundle: AnswersBundle
  note: string | null
}

function missingNote(count: number) {
  if (count === 0) return null
  if (count === 1) return 'Falta 1 archivo en este equipo, así que no entra en la descarga.'
  return `Faltan ${count} archivos en este equipo, así que no entran en la descarga.`
}

function joinNotes(bytes: number, missing: number) {
  const notes = [exportSizeNote(bytes), missingNote(missing)].filter((item): item is string => Boolean(item))
  return notes.length > 0 ? notes.join(' ') : null
}

export async function createNotebookFile(bundle: AnswersBundle): Promise<NotebookDownload> {
  const exportedAt = new Date().toISOString()
  const payload = withCompletedProgress({ ...migrateBundleRichText(bundle), schemaVersion: 1, exportedAt })
  const json = JSON.stringify(payload, null, 2)
  const wanted = storedMediaPaths(payload.answers)
  const stored = await listMedia()
  const byPath = new Map(stored.map((row) => [row.path, row]))
  const files = wanted.flatMap((path) => {
    if (!isStoredMediaPath(path)) return []
    const row = byPath.get(path)
    return row ? [row] : []
  })
  const missing = wanted.length - files.length

  if (files.length === 0) {
    const blob = new Blob([json], { type: 'application/json' })
    return {
      blob,
      filename: 'respuestas.json',
      bytes: blob.size,
      bundle: payload,
      note: joinNotes(blob.size, missing),
    }
  }

  const zip = new JSZip()
  zip.file('respuestas.json', json)
  for (const row of files) zip.file(row.path, row.blob)
  const blob = await zip.generateAsync({ type: 'blob' })
  return {
    blob,
    filename: 'cuaderno.zip',
    bytes: blob.size,
    bundle: payload,
    note: joinNotes(blob.size, missing),
  }
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
