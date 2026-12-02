import { looksLikeHtml, sanitizeRichText } from './richText.ts'

const VOICE_STORAGE_KEY = 'itinerario.lectura.voz'
const RATE_STORAGE_KEY = 'itinerario.lectura.velocidad'

const PREFERRED_LANGS = ['es-co', 'es-mx', 'es-es']
const MAX_CHUNK = 180

export const SPEECH_RATES = [0.8, 1, 1.2] as const
export type SpeechRate = (typeof SPEECH_RATES)[number]

export type ReadableLine = {
  key: string
  display: string
  speak: string | null
  speakIndex: number
}

const AUDIBLE = /[\p{L}\p{N}]/u

export function speechSynthesisSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  )
}

function storageGet(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function storageSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    return
  }
}

export function readStoredVoice() {
  return storageGet(VOICE_STORAGE_KEY) ?? ''
}

export function storeVoice(voiceKey: string) {
  storageSet(VOICE_STORAGE_KEY, voiceKey)
}

export function readStoredRate(): SpeechRate {
  const stored = storageGet(RATE_STORAGE_KEY)
  if (stored === '0.8') return 0.8
  if (stored === '1.2') return 1.2
  return 1
}

export function storeRate(rate: SpeechRate) {
  storageSet(RATE_STORAGE_KEY, String(rate))
}

export function voiceId(voice: SpeechSynthesisVoice) {
  return voice.voiceURI || `${voice.lang}::${voice.name}`
}

export function voiceLabel(voice: SpeechSynthesisVoice) {
  const lang = voice.lang.replaceAll('_', '-')
  const name = voice.name
  if (name.toLowerCase().includes(lang.toLowerCase()) || /spanish|español|espanol/i.test(name)) return name
  return `${name} · ${lang}`
}

function languageTag(voice: SpeechSynthesisVoice) {
  return voice.lang.toLowerCase().replaceAll('_', '-')
}

export function isSpanishVoice(voice: SpeechSynthesisVoice) {
  const lang = languageTag(voice)
  return lang === 'es' || lang.startsWith('es-')
}

function voiceRank(voice: SpeechSynthesisVoice) {
  const lang = languageTag(voice)
  const index = PREFERRED_LANGS.findIndex((prefix) => lang === prefix || lang.startsWith(`${prefix}-`))
  return index === -1 ? PREFERRED_LANGS.length : index
}

function isLocalVoice(voice: SpeechSynthesisVoice) {
  return Boolean((voice as { local?: boolean }).local)
}

export function spanishVoices(voices: SpeechSynthesisVoice[]) {
  return voices.filter(isSpanishVoice).sort((left, right) => {
    const rank = voiceRank(left) - voiceRank(right)
    if (rank !== 0) return rank
    if (isLocalVoice(left) !== isLocalVoice(right)) return isLocalVoice(left) ? -1 : 1
    return left.name.localeCompare(right.name, 'es')
  })
}

export function preferredVoiceId(voices: SpeechSynthesisVoice[], stored: string) {
  if (stored && voices.some((voice) => voiceId(voice) === stored)) return stored
  return voices[0] ? voiceId(voices[0]) : ''
}

function decodeHtml(value: string) {
  if (typeof document === 'undefined') {
    return value
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#160;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/g, "'")
  }
  const node = document.createElement('textarea')
  node.innerHTML = value
  return node.value
}

function linesFromHtml(html: string) {
  const clean = sanitizeRichText(html)
  const marked = clean
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|li|ul|ol)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
  return decodeHtml(marked)
    .replaceAll('\r\n', '\n')
    .replaceAll('\r', '\n')
    .split('\n')
    .map((line) => line.replace(/\u00a0/g, ' ').trim())
}

function isBlank(line: string) {
  return line.replace(/\u00a0/g, ' ').trim() === ''
}

export function readableLines(source: string): ReadableLine[] {
  const split = looksLikeHtml(source)
    ? linesFromHtml(source)
    : source.replaceAll('\r\n', '\n').replaceAll('\r', '\n').split('\n')
  const raw: string[] = []
  for (const line of split) {
    if (isBlank(line) && (raw.length === 0 || isBlank(raw[raw.length - 1] ?? ''))) continue
    raw.push(line)
  }
  while (raw.length > 0 && isBlank(raw[raw.length - 1] ?? '')) raw.pop()

  let speakIndex = 0
  return raw.map((display, index) => {
    const collapsed = display.replace(/\u00a0/g, ' ').replace(/[ \t\f\v]+/g, ' ').trim()
    const speak = AUDIBLE.test(collapsed) ? collapsed : null
    const line: ReadableLine = {
      key: String(index),
      display,
      speak,
      speakIndex: speak ? speakIndex : -1,
    }
    if (speak) speakIndex += 1
    return line
  })
}

export function speakableParagraphs(source: string) {
  return readableLines(source).flatMap((line) => (line.speak ? [line.speak] : []))
}

function chunkBreak(windowText: string) {
  const sentence = /[.!?…][»"”']?\s+/g
  let last = -1
  for (const match of windowText.matchAll(sentence)) {
    const at = (match.index ?? 0) + match[0].length
    if (at >= 48) last = at
  }
  if (last >= 48) return last
  for (const mark of ['; ', ': ', ', ', ' ']) {
    const at = windowText.lastIndexOf(mark)
    if (at >= 48) return at + mark.length
  }
  return -1
}

export function utteranceChunks(paragraph: string) {
  const text = paragraph.replace(/\s+/g, ' ').trim()
  if (!text) return []
  if (text.length <= MAX_CHUNK) return [text]

  const chunks: string[] = []
  let rest = text
  while (rest.length > MAX_CHUNK) {
    const slice = rest.slice(0, MAX_CHUNK)
    const sentence = chunkBreak(slice)
    const space = slice.lastIndexOf(' ')
    const at = sentence > 0 ? sentence : space > 24 ? space + 1 : slice.length
    if (at <= 0) break
    const piece = rest.slice(0, at).trim()
    if (!piece) break
    chunks.push(piece)
    rest = rest.slice(at).trim()
  }
  if (rest) chunks.push(rest)
  return chunks
}
