import DOMPurify from 'dompurify'
import { itinerary } from '../data/loadItinerary.ts'
import type { AnswersBundle } from '../types/models.ts'

const ALLOWED_TAGS = ['p', 'br', 'strong', 'em', 'u', 'b', 'i', 'ul', 'ol', 'li']

const HTML_TAG = /<\/?[a-z][a-z0-9]*\b[^>]*>/i

export function looksLikeHtml(value: string) {
  return HTML_TAG.test(value)
}

function escapeText(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export function plainTextToParagraphs(text: string) {
  return text
    .replaceAll('\r\n', '\n')
    .replaceAll('\r', '\n')
    .split('\n')
    .map((line) => `<p>${escapeText(line) || '<br>'}</p>`)
    .join('')
}

export function sanitizeRichText(html: string) {
  return String(
    DOMPurify.sanitize(html, {
      ALLOWED_TAGS,
      ALLOWED_ATTR: [],
    }),
  ).trim()
}

function withoutTrailingEmptyParagraphs(html: string) {
  return html.replace(/(?:<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>)+$/gi, '')
}

function textOfHtml(html: string) {
  const clean = sanitizeRichText(html)
  if (typeof document === 'undefined') {
    return clean
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#160;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
  }
  const template = document.createElement('template')
  template.innerHTML = clean
  return (template.content.textContent ?? '').replace(/\u00a0/g, ' ')
}

export function richTextIsEmpty(html: string) {
  return textOfHtml(html).trim() === ''
}

export function answerHasText(value: string) {
  if (value.trim() === '') return false
  if (!looksLikeHtml(value)) return true
  return !richTextIsEmpty(value)
}

/** HTML listo para TipTap. Un valor vacío abre un párrafo en blanco. */
export function editorContent(value: string) {
  if (value.trim() === '') return '<p></p>'
  const html = looksLikeHtml(value) ? value : plainTextToParagraphs(value)
  return sanitizeRichText(html) || '<p></p>'
}

/** Lo que se guarda al escribir. Conserva una lista recién creada aunque aún no tenga texto. */
export function fromEditorHtml(html: string, isEmpty: boolean) {
  if (isEmpty) return ''
  return withoutTrailingEmptyParagraphs(sanitizeRichText(html))
}

/** Texto plano → párrafos. HTML → etiquetas permitidas. Sin texto visible → cadena vacía. */
export function toStoredRichText(value: string) {
  if (value.trim() === '') return ''
  const html = looksLikeHtml(value) ? value : plainTextToParagraphs(value)
  const clean = withoutTrailingEmptyParagraphs(sanitizeRichText(html))
  return richTextIsEmpty(clean) ? '' : clean
}

function plainFromHtml(value: string) {
  return textOfHtml(value).trim()
}

export function isRichActivityValue(moduleNumber: number, fieldId: string) {
  const module = itinerary.modules.find((item) => item.number === moduleNumber)
  if (!module) return false
  for (const moment of module.moments) {
    const activity = moment.activities.find((item) => item.id === fieldId)
    if (activity) return activity.type === 'textarea' || activity.type === 'phrase_completion'
  }
  return false
}

export function isRichQuestionnaireValue(questionnaireId: string, itemKey: string) {
  if (itemKey.startsWith('follow:')) return true
  const questionnaire = itinerary.questionnaires[questionnaireId]
  if (!questionnaire) return false
  if (questionnaire.type === 'matrix-exercise') return /^q\d+-\d+$/.test(itemKey)
  if (questionnaire.type === 'guided-dynamic') return /^part:\d+:field:\d+$/.test(itemKey)
  const open =
    questionnaire.type === 'open-questionnaire' ||
    (!questionnaire.scale && (questionnaire.sections?.length ?? 0) > 0)
  if (open) return /^section:\d+:item:\d+$/.test(itemKey)
  return false
}

function storedValue(value: string, rich: boolean) {
  if (!rich) return looksLikeHtml(value) ? plainFromHtml(value) : value
  return toStoredRichText(value)
}

export function migrateBundleRichText(bundle: AnswersBundle): AnswersBundle {
  let changed = false
  const answers = bundle.answers.map((item) => {
    const value = storedValue(item.value, isRichActivityValue(item.moduleNumber, item.fieldId))
    if (value === item.value) return item
    changed = true
    return { ...item, value }
  })
  const questionnaires = bundle.questionnaires.map((item) => {
    const value = storedValue(item.value, isRichQuestionnaireValue(item.questionnaireId, item.itemKey))
    if (value === item.value) return item
    changed = true
    return { ...item, value }
  })
  if (!changed) return bundle
  return { ...bundle, answers, questionnaires }
}
