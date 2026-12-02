import JSZip from 'jszip'
import type { AnswersBundle, MediaRef, ModuleProgress } from '../types/models.ts'
import { isStoredMediaPath, mimeForMediaPath } from './mediaFiles.ts'
import { migrateBundleRichText } from './richText.ts'

function isProgress(value: unknown): value is ModuleProgress {
  if (!value || typeof value !== 'object') return false
  const row = value as ModuleProgress
  return typeof row.moduleNumber === 'number' && typeof row.completed === 'boolean' && typeof row.updatedAt === 'string'
}

export function parseAnswersBundle(value: unknown): AnswersBundle | null {
  if (!value || typeof value !== 'object') return null
  const bundle = value as AnswersBundle
  if (bundle.schemaVersion !== 1) return null
  if (!bundle.couple || typeof bundle.couple.personA !== 'string' || typeof bundle.couple.personB !== 'string') {
    return null
  }
  if (!Array.isArray(bundle.progress) || !bundle.progress.every(isProgress)) return null
  if (!Array.isArray(bundle.answers) || !Array.isArray(bundle.questionnaires)) return null
  if (bundle.exportedAt !== null && typeof bundle.exportedAt !== 'string') return null
  if (bundle.basedOnExportedAt !== null && typeof bundle.basedOnExportedAt !== 'string') return null
  return bundle
}

export type ImportedMedia = {
  path: string
  blob: Blob
  name: string
  mime: string
  size: number
}

export type NotebookFile = {
  bundle: AnswersBundle
  media: ImportedMedia[]
  source: 'json' | 'zip'
}

function isZipFile(file: File) {
  const name = file.name.toLowerCase()
  return name.endsWith('.zip') || file.type === 'application/zip' || file.type === 'application/x-zip-compressed'
}

function normalizeZipPath(path: string) {
  return path.replaceAll('\\', '/').replace(/^\.\//, '').replace(/^\/+/, '')
}

function mediaByPath(bundle: AnswersBundle) {
  const map = new Map<string, MediaRef>()
  for (const answer of bundle.answers) {
    for (const item of answer.media ?? []) {
      if (item?.path) map.set(item.path, item)
    }
  }
  return map
}

async function bundleFromZip(file: File): Promise<NotebookFile | null> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  const entry = zip.file('respuestas.json')
  if (!entry || entry.dir) return null
  const bundle = parseAnswersBundle(JSON.parse(await entry.async('string')) as unknown)
  if (!bundle) return null
  const listed = mediaByPath(bundle)
  const media: ImportedMedia[] = []
  const seen = new Set<string>()

  for (const [rawPath, zipEntry] of Object.entries(zip.files)) {
    if (zipEntry.dir) continue
    const path = normalizeZipPath(rawPath)
    if (!isStoredMediaPath(path) || seen.has(path) || !listed.has(path)) continue
    seen.add(path)
    const ref = listed.get(path)
    const bytes = await zipEntry.async('uint8array')
    const mime = ref?.mime && ref.mime !== 'application/octet-stream' ? ref.mime : mimeForMediaPath(path)
    const copy = new ArrayBuffer(bytes.byteLength)
    new Uint8Array(copy).set(bytes)
    const blob = new Blob([copy], { type: mime })
    media.push({
      path,
      blob,
      name: ref?.name || path.split('/').pop() || path,
      mime,
      size: blob.size,
    })
  }

  return { bundle, media, source: 'zip' }
}

export async function readNotebookFile(file: File): Promise<NotebookFile | null> {
  try {
    const notebook = isZipFile(file) ? await bundleFromZip(file) : await bundleFromJson(file)
    if (!notebook) return null
    return { ...notebook, bundle: migrateBundleRichText(notebook.bundle) }
  } catch {
    return null
  }
}

async function bundleFromJson(file: File): Promise<NotebookFile | null> {
  const bundle = parseAnswersBundle(JSON.parse(await file.text()) as unknown)
  if (!bundle) return null
  return { bundle, media: [], source: 'json' }
}
