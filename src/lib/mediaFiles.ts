import type { FieldAnswer, MediaRef } from '../types/models.ts'

export const MEDIA_HEAVY_BYTES = 8 * 1024 * 1024
export const MEDIA_EXPORT_NEAR_BYTES = 20 * 1024 * 1024
export const MEDIA_FILE_MAX_BYTES = 25 * 1024 * 1024

const IMAGE_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'image/heif': 'heif',
}

const VIDEO_MIME: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/ogg': 'ogv',
  'video/x-m4v': 'm4v',
}

const IMAGE_EXT: Record<string, string> = {
  jpg: 'jpg',
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif',
  heic: 'heic',
  heif: 'heif',
}

const VIDEO_EXT: Record<string, string> = {
  mp4: 'mp4',
  webm: 'webm',
  mov: 'mov',
  ogv: 'ogv',
  m4v: 'm4v',
}

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  heic: 'image/heic',
  heif: 'image/heif',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  ogv: 'video/ogg',
  m4v: 'video/x-m4v',
}

export type MediaSlot = 'image' | 'video' | 'either'

export function slotForActivity(kinds: string[] | undefined): MediaSlot {
  const video = kinds?.includes('video') ?? false
  const image = !kinds || kinds.length === 0 || kinds.some((kind) => kind === 'image' || kind === 'photo')
  if (video && image) return 'either'
  if (video) return 'video'
  return 'image'
}

export function moduleFolder(moduleNumber: number) {
  return String(moduleNumber).padStart(2, '0')
}

export function mediaStoragePath(moduleNumber: number, fieldId: string, seq: number, ext: string) {
  const sequence = String(seq).padStart(2, '0')
  return `media/${moduleFolder(moduleNumber)}/${fieldId}-${sequence}.${ext}`
}

export function nextMediaSeq(paths: string[], moduleNumber: number, fieldId: string) {
  const prefix = `media/${moduleFolder(moduleNumber)}/${fieldId}-`
  let max = 0
  for (const path of paths) {
    if (!path.startsWith(prefix)) continue
    const match = /^(\d+)\./.exec(path.slice(prefix.length))
    if (!match) continue
    const seq = Number(match[1])
    if (seq > max) max = seq
  }
  return max + 1
}

export function formatMegabytes(bytes: number) {
  const mb = bytes / (1024 * 1024)
  const digits = Number.isInteger(mb) || mb >= 10 ? 0 : 1
  return new Intl.NumberFormat('es', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(mb)
}

export function extensionForFile(file: File, slot: MediaSlot): string | null {
  if (slot === 'either') return extensionForFile(file, 'image') ?? extensionForFile(file, 'video')
  const fromMime = (slot === 'video' ? VIDEO_MIME : IMAGE_MIME)[file.type]
  if (fromMime) return fromMime
  const match = /\.([a-z0-9]+)$/i.exec(file.name)
  if (!match) return null
  return (slot === 'video' ? VIDEO_EXT : IMAGE_EXT)[match[1].toLowerCase()] ?? null
}

export function storedMime(file: File, ext: string) {
  if (file.type && file.type !== 'application/octet-stream') return file.type
  return MIME_BY_EXT[ext] ?? 'application/octet-stream'
}

export function mediaFileProblem(file: File, slot: MediaSlot): string | null {
  if (file.size >= MEDIA_FILE_MAX_BYTES) {
    return `Pesa ${formatMegabytes(file.size)} MB. Un correo admite unos 25 MB en total, así que este archivo no se guarda aquí. Déjalo como enlace.`
  }
  if (file.size === 0) return 'El archivo está vacío.'
  if (extensionForFile(file, slot)) return null
  if (slot === 'video') return 'Elige un video (mp4, webm o mov) o pega un enlace.'
  if (slot === 'image') return 'Elige una imagen (jpg, png o webp). Si es un video, déjalo como enlace.'
  return 'Elige una imagen o un video, o pega un enlace.'
}

export function heavyFileNote(bytes: number) {
  if (bytes < MEDIA_HEAVY_BYTES) return null
  return `Pesa ${formatMegabytes(bytes)} MB. A partir de unos 8 MB el correo se llena rápido. Si puedes, comprime el archivo o deja un enlace.`
}

export function exportSizeNote(bytes: number) {
  if (bytes < MEDIA_EXPORT_NEAR_BYTES) return null
  return `Los archivos del cuaderno suman ${formatMegabytes(bytes)} MB. A partir de unos 20 MB el correo puede rechazar el envío (Gmail admite unos 25 MB). Quita algún video, comprímelo o déjalo como enlace.`
}

export function manyVideosNote(count: number) {
  if (count < 2) return null
  return 'Conviene pocos videos en el cuaderno. Los demás pueden ir como enlace.'
}

export function parseExternalUrl(raw: string) {
  const trimmed = raw.trim()
  if (!trimmed) return null
  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
  return url.toString()
}

const STORED_MEDIA_PATH =
  /^media\/(?:0[1-9]|1[0-8])\/[A-Za-z0-9][A-Za-z0-9_-]*-\d{2}\.(?:jpg|png|webp|gif|heic|heif|mp4|webm|mov|ogv|m4v)$/

export function isLinkOnly(item: MediaRef) {
  return Boolean(item.externalUrl) && !(item.size && item.size > 0)
}

export function isStoredMediaPath(path: string) {
  return STORED_MEDIA_PATH.test(path)
}

export function mimeForMediaPath(path: string) {
  const match = /\.([a-z0-9]+)$/i.exec(path)
  if (!match) return 'application/octet-stream'
  return MIME_BY_EXT[match[1].toLowerCase()] ?? 'application/octet-stream'
}

export function storedMediaPaths(answers: FieldAnswer[]) {
  const paths: string[] = []
  for (const answer of answers) {
    for (const item of answer.media ?? []) {
      if (isLinkOnly(item) || !isStoredMediaPath(item.path)) continue
      paths.push(item.path)
    }
  }
  return paths
}

export function totalMediaBytes(answers: FieldAnswer[]) {
  return answers.reduce((sum, answer) => {
    const media = answer.media ?? []
    return sum + media.reduce((inner, item) => inner + (item.size ?? 0), 0)
  }, 0)
}

export function videoFileCount(answers: FieldAnswer[]) {
  return answers.reduce((sum, answer) => {
    const media = answer.media ?? []
    return sum + media.filter((item) => item.mime.startsWith('video/') && (item.size ?? 0) > 0).length
  }, 0)
}

export function acceptForSlot(slot: MediaSlot) {
  if (slot === 'video') return 'video/*'
  if (slot === 'image') return 'image/*'
  return 'image/*,video/*'
}

export function chooseLabel(slot: MediaSlot) {
  if (slot === 'video') return 'Elegir video'
  if (slot === 'image') return 'Elegir imagen'
  return 'Elegir archivo'
}

export function mediaHelp(slot: MediaSlot) {
  if (slot === 'video') {
    return 'Puedes adjuntar el archivo o pegar un enlace (por ejemplo un video de YouTube no listado).'
  }
  if (slot === 'either') {
    return 'Puedes adjuntar una imagen o un video. Si pesa, pega un enlace.'
  }
  return 'Si la imagen pesa, pega un enlace en lugar del archivo.'
}
