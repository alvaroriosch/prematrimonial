import type {
  ActivityWho,
  AnswersBundle,
  Questionnaire,
  QuestionnaireItem,
  QuestionnaireScale,
  QuestionnaireWho,
} from '../types/models.ts'

export type ScaleOption = {
  value: string
  label: string
}

export type GroupTally = {
  sum: number
  answered: number
  total: number
}

type ItemGroup = {
  key: string
  title: string | null
  before: string | null
  after: string | null
  items: QuestionnaireItem[]
  answerKey: (n: number) => string
  trackTop: boolean
}

export function scaleOptions(scale: QuestionnaireScale): ScaleOption[] {
  if (scale.type === 'likert') {
    const options: ScaleOption[] = []
    for (let value = scale.min; value <= scale.max; value += 1) {
      const key = String(value)
      options.push({ value: key, label: scale.labels[key] ?? key })
    }
    return options
  }
  if (scale.type === 'yes_no') {
    return [
      { value: 'sí', label: 'Sí' },
      { value: 'no', label: 'No' },
    ]
  }
  return Object.entries(scale.labels).map(([value, label]) => ({ value, label }))
}

export function respondentsFor(who: QuestionnaireWho): ActivityWho[] {
  if (who === 'couple') return ['couple']
  return ['person-a', 'person-b']
}

export function respondentLabel(who: ActivityWho, couple: { personA: string; personB: string }) {
  if (who === 'person-a') return couple.personA.trim() || 'Persona A'
  if (who === 'person-b') return couple.personB.trim() || 'Persona B'
  return 'Juntos'
}

export function readAnswer(
  bundle: AnswersBundle,
  moduleNumber: number,
  questionnaireId: string,
  respondent: ActivityWho,
  itemKey: string,
) {
  return (
    bundle.questionnaires.find(
      (item) =>
        item.moduleNumber === moduleNumber &&
        item.questionnaireId === questionnaireId &&
        item.respondent === respondent &&
        item.itemKey === itemKey,
    )?.value ?? ''
  )
}

export function latestAnswerAt(bundle: AnswersBundle, moduleNumber: number, questionnaireId: string) {
  let latest = ''
  for (const item of bundle.questionnaires) {
    if (item.moduleNumber !== moduleNumber || item.questionnaireId !== questionnaireId) continue
    if (item.updatedAt > latest) latest = item.updatedAt
  }
  return latest || null
}

export function scaleGroups(questionnaire: Questionnaire): ItemGroup[] {
  const partsWithItems = questionnaire.parts?.filter((part) => (part.items?.length ?? 0) > 0) ?? []
  if (partsWithItems.length > 0 && questionnaire.parts) {
    return questionnaire.parts.map((part, index) => ({
      key: `part-${index}`,
      title: part.name,
      before: null,
      after: part.scoring ?? null,
      items: [...(part.items ?? [])].sort((a, b) => a.n - b.n),
      answerKey: (n: number) => `part:${index}:item:${n}`,
      trackTop: false,
    }))
  }

  if (questionnaire.scale && questionnaire.sections && questionnaire.sections.length > 0) {
    return questionnaire.sections.map((section, index) => ({
      key: `section-${index}`,
      title: section.name,
      before: section.thresholdNote ?? null,
      after: null,
      items: [...section.items].sort((a, b) => a.n - b.n),
      answerKey: (n: number) => `section:${index}:item:${n}`,
      trackTop: false,
    }))
  }

  const items = [...(questionnaire.items ?? [])].sort((a, b) => a.n - b.n)
  if (questionnaire.scales && questionnaire.scales.length > 0) {
    const grouped = new Set<number>()
    const groups: ItemGroup[] = questionnaire.scales.map((scale) => {
      for (const n of scale.itemNumbers) grouped.add(n)
      return {
        key: scale.id,
        title: scale.name,
        before: null,
        after: scale.interpretation,
        items: items.filter((item) => scale.itemNumbers.includes(item.n)),
        answerKey: (n: number) => `item:${n}`,
        trackTop: true,
      }
    })
    const rest = items.filter((item) => !grouped.has(item.n))
    if (rest.length > 0) {
      groups.push({
        key: 'resto',
        title: null,
        before: null,
        after: null,
        items: rest,
        answerKey: (n: number) => `item:${n}`,
        trackTop: false,
      })
    }
    return groups.filter((group) => group.items.length > 0)
  }

  return [
    {
      key: 'items',
      title: null,
      before: null,
      after: questionnaire.scoring ?? null,
      items,
      answerKey: (n: number) => `item:${n}`,
      trackTop: false,
    },
  ]
}

export function tallyKind(scale: QuestionnaireScale): 'sum' | 'yes' | 'true' {
  if (scale.type === 'yes_no') return 'yes'
  if (scale.type === 'true_false') return 'true'
  return 'sum'
}

export function groupTally(values: string[], kind: 'sum' | 'yes' | 'true'): GroupTally {
  if (kind === 'sum') {
    let sum = 0
    let answered = 0
    for (const value of values) {
      if (value === '') continue
      const parsed = Number(value)
      if (Number.isNaN(parsed)) continue
      sum += parsed
      answered += 1
    }
    return { sum, answered, total: values.length }
  }
  const token = kind === 'yes' ? 'sí' : 'V'
  return {
    sum: values.filter((value) => value === token).length,
    answered: values.filter((value) => value !== '').length,
    total: values.length,
  }
}

export function leadingScaleIds(rows: { id: string; sum: number; complete: boolean }[]) {
  if (rows.length < 2 || rows.some((row) => !row.complete)) return new Set<string>()
  const sorted = [...rows].sort((left, right) => right.sum - left.sum)
  const cutoff = sorted[1]?.sum ?? sorted[0].sum
  return new Set(sorted.filter((row) => row.sum >= cutoff).map((row) => row.id))
}

export function tallyLabel(kind: 'sum' | 'yes' | 'true', tally: GroupTally) {
  if (tally.answered === 0) return null
  if (kind === 'yes') return `Sí: ${tally.sum} de ${tally.total}`
  if (kind === 'true') return `Verdaderas: ${tally.sum} de ${tally.total}`
  if (tally.answered < tally.total) return `Suma: ${tally.sum} (${tally.answered} de ${tally.total})`
  return `Suma: ${tally.sum}`
}

export type MatrixEntry = {
  quadrantId: number
  index: number
  text: string
}

export function matrixKey(quadrantId: number, index: number) {
  return `q${quadrantId}-${index}`
}

export function matrixPrefix(quadrantId: number) {
  return `q${quadrantId}-`
}

export function matrixEntries(
  bundle: AnswersBundle,
  moduleNumber: number,
  questionnaireId: string,
  respondent: ActivityWho,
): MatrixEntry[] {
  const entries: MatrixEntry[] = []
  for (const item of bundle.questionnaires) {
    if (
      item.moduleNumber !== moduleNumber ||
      item.questionnaireId !== questionnaireId ||
      item.respondent !== respondent
    ) {
      continue
    }
    const match = /^q(\d+)-(\d+)$/.exec(item.itemKey)
    if (!match) continue
    entries.push({ quadrantId: Number(match[1]), index: Number(match[2]), text: item.value })
  }
  entries.sort((left, right) => left.index - right.index)
  return entries
}

export function followKey(index: number) {
  return `follow:${index}`
}

export function fieldKey(partIndex: number, fieldIndex: number) {
  return `part:${partIndex}:field:${fieldIndex}`
}

export function openKey(sectionIndex: number, n: number) {
  return `section:${sectionIndex}:item:${n}`
}
