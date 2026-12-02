import { itinerary } from '../data/loadItinerary.ts'
import {
  followKey,
  matrixKey,
  openKey,
  respondentLabel,
  scaleGroups,
  scaleOptions,
  fieldKey,
} from './questionnaireForm.ts'
import { isRichQuestionnaireValue, toStoredRichText } from './richText.ts'
import type { AnswersBundle, CoupleProfile, MediaRef, Questionnaire, QuestionnaireAnswer } from '../types/models.ts'

export type DeliveryLine = {
  id: string
  who: string
  prompt: string
  value: string
  formatted: boolean
  media: MediaRef[]
}

export type DeliveryQuestionnaire = {
  id: string
  title: string
  lines: DeliveryLine[]
}

export type DeliveryModule = {
  number: number
  title: string
  activities: DeliveryLine[]
  questionnaires: DeliveryQuestionnaire[]
}

function promptsFor(questionnaire: Questionnaire) {
  const prompts = new Map<string, string>()

  if (questionnaire.type === 'matrix-exercise') {
    for (const quadrant of questionnaire.quadrants ?? []) {
      prompts.set(matrixKey(quadrant.id, 0), `${quadrant.name} — ${quadrant.label}`)
    }
  } else if (questionnaire.type === 'guided-dynamic') {
    for (const [partIndex, part] of (questionnaire.parts ?? []).entries()) {
      for (const [fieldIndex, field] of (part.fields ?? []).entries()) {
        prompts.set(fieldKey(partIndex, fieldIndex), `${part.name} — ${field}`)
      }
    }
  } else if (questionnaire.type === 'open-questionnaire' || (!questionnaire.scale && questionnaire.sections)) {
    for (const [sectionIndex, section] of (questionnaire.sections ?? []).entries()) {
      for (const item of section.items) {
        const text = `${item.n}. ${item.text}`
        prompts.set(openKey(sectionIndex, item.n), section.name ? `${section.name} — ${text}` : text)
      }
    }
  } else {
    for (const group of scaleGroups(questionnaire)) {
      for (const item of group.items) {
        const text = `${item.n}. ${item.text}`
        prompts.set(group.answerKey(item.n), group.title ? `${group.title} — ${text}` : text)
      }
    }
  }

  for (const [index, prompt] of (questionnaire.followUp ?? []).entries()) {
    prompts.set(followKey(index), prompt)
  }

  return prompts
}

function scaleLabel(questionnaire: Questionnaire, value: string) {
  if (!questionnaire.scale) return value
  const option = scaleOptions(questionnaire.scale).find((item) => item.value === value)
  if (!option || option.label === value) return value
  return `${value} — ${option.label}`
}

function matrixPrompt(questionnaire: Questionnaire, itemKey: string) {
  const match = /^q(\d+)-\d+$/.exec(itemKey)
  if (!match) return null
  const quadrant = questionnaire.quadrants?.find((item) => item.id === Number(match[1]))
  if (!quadrant) return null
  return `${quadrant.name} — ${quadrant.label}`
}

function linesForQuestionnaire(
  questionnaire: Questionnaire,
  answers: QuestionnaireAnswer[],
  couple: CoupleProfile,
) {
  const prompts = promptsFor(questionnaire)
  const lines: DeliveryLine[] = []
  for (const answer of answers) {
    const formatted = isRichQuestionnaireValue(answer.questionnaireId, answer.itemKey)
    const value = formatted ? toStoredRichText(answer.value) : answer.value.trim()
    if (!value) continue
    const prompt = prompts.get(answer.itemKey) ?? matrixPrompt(questionnaire, answer.itemKey) ?? answer.itemKey
    lines.push({
      id: `${answer.respondent}-${answer.itemKey}`,
      who: respondentLabel(answer.respondent, couple),
      prompt,
      value: formatted ? value : scaleLabel(questionnaire, value),
      formatted,
      media: [],
    })
  }
  return lines
}

function activityValue(type: string, value: string) {
  if (type === 'checkbox') return value === 'sí' ? 'Sí' : ''
  if (type === 'textarea' || type === 'phrase_completion') return toStoredRichText(value)
  return value.trim()
}

export function deliveryModules(bundle: AnswersBundle): DeliveryModule[] {
  const modules: DeliveryModule[] = []

  for (const module of itinerary.modules) {
    const activities: DeliveryLine[] = []
    for (const moment of module.moments) {
      for (const activity of moment.activities) {
        const answer = bundle.answers.find(
          (item) => item.moduleNumber === module.number && item.fieldId === activity.id,
        )
        const formatted = activity.type === 'textarea' || activity.type === 'phrase_completion'
        const value = activityValue(activity.type, answer?.value ?? '')
        const media = answer?.media ?? []
        if (!value && media.length === 0) continue
        activities.push({
          id: activity.id,
          who: respondentLabel(activity.who, bundle.couple),
          prompt: activity.prompt,
          value,
          formatted,
          media,
        })
      }
    }

    const questionnaireIds: string[] = []
    const seen = new Set<string>()
    for (const moment of module.moments) {
      for (const id of moment.questionnaireIds ?? []) {
        if (seen.has(id)) continue
        seen.add(id)
        questionnaireIds.push(id)
      }
    }
    for (const answer of bundle.questionnaires) {
      if (answer.moduleNumber !== module.number || seen.has(answer.questionnaireId)) continue
      seen.add(answer.questionnaireId)
      questionnaireIds.push(answer.questionnaireId)
    }

    const questionnaires: DeliveryQuestionnaire[] = []
    for (const id of questionnaireIds) {
      const questionnaire = itinerary.questionnaires[id]
      if (!questionnaire) continue
      const answers = bundle.questionnaires.filter(
        (item) => item.moduleNumber === module.number && item.questionnaireId === id,
      )
      const lines = linesForQuestionnaire(questionnaire, answers, bundle.couple)
      if (lines.length === 0) continue
      questionnaires.push({ id, title: questionnaire.title, lines })
    }

    if (activities.length === 0 && questionnaires.length === 0) continue
    modules.push({
      number: module.number,
      title: module.title,
      activities,
      questionnaires,
    })
  }

  return modules
}

export function coupleNames(couple: CoupleProfile) {
  const names = [couple.personA, couple.personB].map((name) => name.trim()).filter((name) => name !== '')
  if (names.length === 0) return 'Aún sin nombres'
  return names.join(' y ')
}
